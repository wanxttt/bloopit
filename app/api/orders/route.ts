import { NextResponse } from "next/server";
import { db } from "@/src/prisma/db";

interface CheckoutItem {
  slug: string;
  quantity: number;
}

interface ShippingDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
}

interface CheckoutBody {
  items: CheckoutItem[];
  shippingDetails: ShippingDetails;
}

class OrderError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "OrderError";
    this.status = status;
  }
}

function clean(value: unknown, maxLength: number): string {
  return typeof value === "string"
    ? value.trim().slice(0, maxLength)
    : "";
}

function validateShippingDetails(value: unknown): ShippingDetails {
  if (!value || typeof value !== "object") {
    throw new OrderError("Shipping details are required.");
  }

  const data = value as Record<string, unknown>;

  const details: ShippingDetails = {
    firstName: clean(data.firstName, 50),
    lastName: clean(data.lastName, 50),
    email: clean(data.email, 100).toLowerCase(),
    phone: clean(data.phone, 10),
    address: clean(data.address, 150),
    landmark: clean(data.landmark, 100),
    city: clean(data.city, 60),
    state: clean(data.state, 60),
    pincode: clean(data.pincode, 6),
  };

  if (
    details.firstName.length < 2 ||
    details.lastName.length < 2 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email) ||
    !/^[6-9]\d{9}$/.test(details.phone) ||
    details.address.length < 5 ||
    details.city.length < 2 ||
    details.state.length < 2 ||
    !/^\d{6}$/.test(details.pincode)
  ) {
    throw new OrderError("Please provide valid delivery details.");
  }

  return details;
}

function validateItems(value: unknown): CheckoutItem[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > 20) {
    throw new OrderError("Your cart is empty or contains too many items.");
  }

  const quantities = new Map<string, number>();

  for (const item of value) {
    if (!item || typeof item !== "object") {
      throw new OrderError("Invalid cart item.");
    }

    const slug = clean(item.slug, 150);
    const quantity = Number(item.quantity);

    if (
      !slug ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > 20
    ) {
      throw new OrderError("Invalid product or quantity.");
    }

    const updatedQuantity = (quantities.get(slug) ?? 0) + quantity;

    if (updatedQuantity > 20) {
      throw new OrderError("Maximum quantity per product is 20.");
    }

    quantities.set(slug, updatedQuantity);
  }

  return Array.from(quantities, ([slug, quantity]) => ({
    slug,
    quantity,
  }));
}

export async function POST(request: Request) {
  try {
    let body: CheckoutBody;

    try {
      body = (await request.json()) as CheckoutBody;
    } catch {
      throw new OrderError("Invalid request body.");
    }

    const items = validateItems(body?.items);
    const shippingDetails = validateShippingDetails(
      body?.shippingDetails
    );

    const order = await db.transaction(async (tx) => {
      let subtotal = 0;

      const purchasedItems: {
        productId: string;
        name: string;
        price: number;
        image: string;
        quantity: number;
      }[] = [];

      // Lock products in a consistent order to reduce transaction conflicts.
      const sortedItems = [...items].sort((a, b) =>
        a.slug.localeCompare(b.slug)
      );

      for (const item of sortedItems) {
        const product = await tx.orm.public.Product
          .where({ slug: item.slug })
          .forUpdate()
          .first();

        if (!product || !product.isActive) {
          throw new OrderError(
            "One or more products are no longer available.",
            409
          );
        }

        if (product.stock < item.quantity) {
          throw new OrderError(
            `Insufficient stock for ${product.name}. Available stock: ${product.stock}.`,
            409
          );
        }

        if (
          !Number.isSafeInteger(product.price) ||
          product.price <= 0
        ) {
          throw new OrderError(
            `Invalid price for ${product.name}.`,
            409
          );
        }

        const lineTotal = product.price * item.quantity;

        if (!Number.isSafeInteger(lineTotal)) {
          throw new OrderError("Order amount is too large.");
        }

        subtotal += lineTotal;

        if (!Number.isSafeInteger(subtotal)) {
          throw new OrderError("Order amount is too large.");
        }

        purchasedItems.push({
          productId: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          quantity: item.quantity,
        });

        await tx.orm.public.Product
          .where({ id: product.id })
          .update({
            stock: product.stock - item.quantity,
          });
      }

      const storeSettings =
        await tx.orm.public.StoreSetting.all();

      const settings = storeSettings[0];

      const freeShippingThreshold =
        settings &&
        Number.isSafeInteger(settings.freeShippingThreshold) &&
        settings.freeShippingThreshold >= 0
          ? settings.freeShippingThreshold
          : 999;

      const shippingCharge =
        settings &&
        Number.isSafeInteger(settings.shippingCharge) &&
        settings.shippingCharge >= 0
          ? settings.shippingCharge
          : 49;

      const shipping =
        subtotal === 0 || subtotal >= freeShippingThreshold
          ? 0
          : shippingCharge;

      const total = subtotal + shipping;

      if (!Number.isSafeInteger(total)) {
        throw new OrderError("Order total is invalid.");
      }

      const orderNumber = `BLP-${Date.now()}-${crypto
        .randomUUID()
        .slice(0, 8)
        .toUpperCase()}`;

      const createdOrder = await tx.orm.public.Order.create({
        orderNumber,
        firstName: shippingDetails.firstName,
        lastName: shippingDetails.lastName,
        email: shippingDetails.email,
        phone: shippingDetails.phone,
        address: shippingDetails.address,
        landmark: shippingDetails.landmark || null,
        city: shippingDetails.city,
        state: shippingDetails.state,
        pincode: shippingDetails.pincode,
        subtotal,
        shipping,
        total,
        paymentMethod: "Cash on Delivery",
        status: "Placed",
        cancellationReason: null,
      });

      const createdItems = [];

      for (const item of purchasedItems) {
        const createdItem = await tx.orm.public.OrderItem.create({
          orderId: createdOrder.id,
          productId: item.productId,
          name: item.name,
          price: item.price,
          image: item.image,
          quantity: item.quantity,
        });

        createdItems.push(createdItem);
      }

      return {
        id: String(createdOrder.id),
        orderNumber: createdOrder.orderNumber,
        items: createdItems.map((item) => ({
          id: String(item.id),
          name: item.name,
          price: item.price,
          image: item.image,
          quantity: item.quantity,
        })),
        shippingDetails,
        subtotal,
        shipping,
        total,
        paymentMethod: createdOrder.paymentMethod,
        status: createdOrder.status,
        createdAt: createdOrder.createdAt,
      };
    });

    return NextResponse.json(
      {
        message: "Order placed successfully.",
        order,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof OrderError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }

    console.error("Order creation failed:", error);

    return NextResponse.json(
      { error: "Unable to place your order. Please try again." },
      { status: 500 }
    );
  }
}
