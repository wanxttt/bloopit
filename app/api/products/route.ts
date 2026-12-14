import { NextResponse } from "next/server";
import { db } from "@/src/prisma/db";

interface ProductInput {
  id?: string;
  name?: string;
  category?: string;
  price?: number;
  image?: string;
  color?: string;
  tag?: string;
  description?: string;
  stock?: number;
  isActive?: boolean;
}

function clean(value: unknown, maxLength: number): string {
  return typeof value === "string"
    ? value.trim().slice(0, maxLength)
    : "";
}

function validateProduct(body: ProductInput) {
  const name = clean(body.name, 120);
  const category = clean(body.category, 80);
  const image = clean(body.image, 1000);
  const color = clean(body.color, 30);
  const description = clean(body.description, 2000);
  const tag = clean(body.tag, 40);

  const price = Number(body.price);
  const stock = Number(body.stock);

  if (!name || !category || !image || !description) {
    return { error: "Please fill in all required fields." };
  }

  if (!Number.isSafeInteger(price) || price <= 0) {
    return { error: "Please enter a valid product price." };
  }

  if (!Number.isSafeInteger(stock) || stock < 0) {
    return { error: "Stock must be a whole number of 0 or more." };
  }

  if (!/^#[0-9A-Fa-f]{6}$/.test(color)) {
    return { error: "Please provide a valid hexadecimal colour." };
  }

  try {
    const parsedUrl = new URL(image);

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return { error: "Please provide a valid image URL." };
    }
  } catch {
    return { error: "Please provide a valid image URL." };
  }

  if (typeof body.isActive !== "boolean") {
    return { error: "Please specify whether the product is active." };
  }

  return {
    data: {
      name,
      category,
      price,
      image,
      color,
      description,
      stock,
      isActive: body.isActive,
      tag: tag || null,
    },
  };
}

function createSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// GET: Fetch all products
export async function GET() {
  try {
    const products = await db.orm.public.Product.all();
    return NextResponse.json(products);
  } catch (error) {
    console.error("Products fetch failed:", error);
    return NextResponse.json(
      { error: "Unable to fetch products." },
      { status: 500 }
    );
  }
}

// POST: Create a product
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ProductInput;
    const validation = validateProduct(body);

    if ("error" in validation) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    const slug = createSlug(validation.data.name);

    if (!slug) {
      return NextResponse.json(
        { error: "Please provide a valid product name." },
        { status: 400 }
      );
    }

    const products = await db.orm.public.Product.all();

    if (products.some((product) => product.slug === slug)) {
      return NextResponse.json(
        { error: "A product with this name already exists." },
        { status: 409 }
      );
    }

    const product = await db.orm.public.Product.create({
      id: `product-${crypto.randomUUID()}`,
      slug,
      ...validation.data,
    });

    return NextResponse.json(
      {
        message: "Product created successfully.",
        product,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Product creation failed:", error);
    return NextResponse.json(
      { error: "Unable to create product." },
      { status: 500 }
    );
  }
}

// PATCH: Supports partial updates
export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as ProductInput;
    const id = clean(body.id, 150);

    if (!id) {
      return NextResponse.json(
        { error: "Product ID is required." },
        { status: 400 }
      );
    }

    const existingProduct = await db.orm.public.Product
      .where({ id })
      .first();

    if (!existingProduct) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    const updateData: Record<string, unknown> = {};

    // Update only fields provided in the request.
    if (body.name !== undefined) {
      const name = clean(body.name, 120);

      if (!name) {
        return NextResponse.json(
          { error: "Product name is required." },
          { status: 400 }
        );
      }

      const slug = createSlug(name);

      if (!slug) {
        return NextResponse.json(
          { error: "Please provide a valid product name." },
          { status: 400 }
        );
      }

      const products = await db.orm.public.Product.all();

      if (products.some((product) => product.id !== id && product.slug === slug)) {
        return NextResponse.json(
          { error: "Another product already uses this name." },
          { status: 409 }
        );
      }

      updateData.name = name;
      updateData.slug = slug;
    }

    if (body.category !== undefined) {
      const category = clean(body.category, 80);
      if (!category) {
        return NextResponse.json(
          { error: "Category is required." },
          { status: 400 }
        );
      }
      updateData.category = category;
    }

    if (body.price !== undefined) {
      const price = Number(body.price);
      if (!Number.isSafeInteger(price) || price <= 0) {
        return NextResponse.json(
          { error: "Please enter a valid product price." },
          { status: 400 }
        );
      }
      updateData.price = price;
    }

    if (body.image !== undefined) {
      const image = clean(body.image, 1000);

      try {
        const parsedUrl = new URL(image);
        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          throw new Error("Invalid URL");
        }
      } catch {
        return NextResponse.json(
          { error: "Please provide a valid image URL." },
          { status: 400 }
        );
      }

      updateData.image = image;
    }

    if (body.color !== undefined) {
      const color = clean(body.color, 30);
      if (!/^#[0-9A-Fa-f]{6}$/.test(color)) {
        return NextResponse.json(
          { error: "Please provide a valid hexadecimal colour." },
          { status: 400 }
        );
      }
      updateData.color = color;
    }

    if (body.description !== undefined) {
      const description = clean(body.description, 2000);
      if (!description) {
        return NextResponse.json(
          { error: "Description is required." },
          { status: 400 }
        );
      }
      updateData.description = description;
    }

    if (body.tag !== undefined) {
      updateData.tag = clean(body.tag, 40) || null;
    }

    if (body.stock !== undefined) {
      const stock = Number(body.stock);
      if (!Number.isSafeInteger(stock) || stock < 0) {
        return NextResponse.json(
          { error: "Stock must be a whole number of 0 or more." },
          { status: 400 }
        );
      }
      updateData.stock = stock;
    }

    if (body.isActive !== undefined) {
      if (typeof body.isActive !== "boolean") {
        return NextResponse.json(
          { error: "Invalid product availability." },
          { status: 400 }
        );
      }
      updateData.isActive = body.isActive;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: "No fields provided for update." },
        { status: 400 }
      );
    }

    await db.orm.public.Product
      .where({ id })
      .update(updateData);

    const updatedProduct = await db.orm.public.Product
      .where({ id })
      .first();

    return NextResponse.json({
      message: "Product updated successfully.",
      product: updatedProduct,
    });
  } catch (error) {
    console.error("Product update failed:", error);
    return NextResponse.json(
      { error: "Unable to update product." },
      { status: 500 }
    );
  }
}

// DELETE: Delete a product
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = clean(searchParams.get("id"), 150);

    if (!id) {
      return NextResponse.json(
        { error: "Product ID is required." },
        { status: 400 }
      );
    }

    const existingProduct = await db.orm.public.Product
      .where({ id })
      .first();

    if (!existingProduct) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    await db.orm.public.Product
      .where({ id })
      .delete();

    return NextResponse.json({
      message: "Product deleted successfully.",
    });
  } catch (error) {
    console.error("Product deletion failed:", error);
    return NextResponse.json(
      { error: "Unable to delete product." },
      { status: 500 }
    );
  }
}