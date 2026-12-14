
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/Button";

interface OrderItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

interface Order {
  id: string;
  items: OrderItem[];
  shippingDetails: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    landmark?: string;
    city: string;
    state: string;
    pincode: string;
  };
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
}

export default function OrderSuccessPage() {
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const savedOrder = sessionStorage.getItem("bloopit-last-order");

      if (savedOrder) {
        const parsedOrder = JSON.parse(savedOrder) as Order;

        if (
          parsedOrder.id &&
          Array.isArray(parsedOrder.items) &&
          parsedOrder.shippingDetails
        ) {
          setOrder(parsedOrder);
        }
      }
    } catch (error) {
      console.error("Failed to load order:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F3EA]">
        <p className="text-[#716D66]">
          Preparing your order details...
        </p>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F3EA] px-5 py-16">
        <div className="w-full max-w-lg rounded-[32px] border border-[#E5DED3] bg-[#FFFCF7] p-10 text-center">
          <div className="text-5xl">🛍️</div>

          <h1 className="mt-6 text-3xl font-semibold text-[#33312F]">
            No order found.
          </h1>

          <p className="mt-4 text-[#716D66]">
            We couldn't find a recent order. Explore Bloopit and find
            something lovely.
          </p>

          <Link href="/" className="mt-8 inline-block">
            <Button>Explore Bloopit</Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F3EA] px-5 py-14 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <section className="rounded-[32px] border border-[#E5DED3] bg-[#FFFCF7] px-6 py-12 text-center sm:px-12">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#DCEBDD] text-5xl text-[#54765A]">
            ✓
          </div>

          <p className="mt-8 text-xs uppercase tracking-[0.25em] text-[#8B78AA]">
            Bloopit · Order received
          </p>

          <h1 className="mt-4 text-4xl font-semibold leading-tight text-[#33312F] sm:text-5xl">
            Something lovely is on its way.
          </h1>

          <p className="mx-auto mt-5 max-w-md text-base leading-7 text-[#716D66]">
            Thank you, {order.shippingDetails.firstName}! Your order
            has been successfully placed.
          </p>

          <div className="mx-auto mt-9 max-w-sm rounded-2xl bg-[#F7F3EA] p-5">
            <p className="text-sm text-[#716D66]">Order status</p>

            <p className="mt-2 font-semibold text-[#54765A]">
              {order.status}
            </p>

            <p className="mt-3 text-xs text-[#716D66]">Order ID</p>

            <p className="mt-1 break-all font-semibold text-[#33312F]">
              {order.id}
            </p>

            <p className="mt-3 text-xs text-[#716D66]">
              {new Date(order.createdAt).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
          </div>
        </section>

        <section className="mt-7 rounded-[28px] border border-[#E5DED3] bg-[#FFFCF7] p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-[#33312F]">
            Your lovely picks
          </h2>

          <div className="mt-6 space-y-5">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center gap-4">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#F7F3EA]">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-medium text-[#33312F]">
                    {item.name}
                  </h3>

                  <p className="mt-1 text-sm text-[#716D66]">
                    Quantity: {item.quantity}
                  </p>

                  <p className="mt-1 text-sm font-medium text-[#33312F]">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-7 space-y-3 border-t border-[#E5DED3] pt-6 text-sm">
            <div className="flex justify-between text-[#716D66]">
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>

            <div className="flex justify-between text-[#716D66]">
              <span>Shipping</span>
              <span>
                {order.shipping === 0
                  ? "Free"
                  : formatPrice(order.shipping)}
              </span>
            </div>

            <div className="flex justify-between border-t border-[#E5DED3] pt-4 text-base font-semibold text-[#33312F]">
              <span>Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>
        </section>

        <section className="mt-7 rounded-[28px] border border-[#E5DED3] bg-[#FFFCF7] p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-[#33312F]">
            Delivery details
          </h2>

          <div className="mt-5 space-y-4 text-sm">
            <div>
              <p className="text-[#716D66]">Customer</p>
              <p className="mt-1 font-medium text-[#33312F]">
                {order.shippingDetails.firstName}{" "}
                {order.shippingDetails.lastName}
              </p>
            </div>

            <div>
              <p className="text-[#716D66]">Email</p>
              <p className="mt-1 font-medium text-[#33312F]">
                {order.shippingDetails.email}
              </p>
            </div>

            <div>
              <p className="text-[#716D66]">Phone</p>
              <p className="mt-1 font-medium text-[#33312F]">
                {order.shippingDetails.phone}
              </p>
            </div>

            <div>
              <p className="text-[#716D66]">Shipping address</p>

              <p className="mt-1 font-medium leading-6 text-[#33312F]">
                {order.shippingDetails.address}
                {order.shippingDetails.landmark
                  ? `, ${order.shippingDetails.landmark}`
                  : ""}
                <br />
                {order.shippingDetails.city},{" "}
                {order.shippingDetails.state}
                <br />
                PIN: {order.shippingDetails.pincode}
              </p>
            </div>
          </div>
        </section>

        <section className="mt-7 rounded-[28px] border border-[#E5DED3] bg-[#FFFCF7] p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-[#33312F]">
            Payment information
          </h2>

          <div className="mt-5 flex items-center gap-4 rounded-2xl bg-[#F7F3EA] p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl">
              💵
            </div>

            <div>
              <p className="font-medium text-[#33312F]">
                {order.paymentMethod}
              </p>

              <p className="mt-1 text-sm text-[#716D66]">
                Payment when your order arrives.
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs leading-5 text-[#716D66]">
            Cash on Delivery demo. Payment gateway integration is
            not enabled yet.
          </p>
        </section>

        <div className="py-10 text-center">
          <Link href="/" className="inline-block">
            <Button size="lg">Continue exploring ↗</Button>
          </Link>

          <p className="mt-7 text-sm text-[#716D66]">
            Little things. Lovely details.
          </p>
        </div>
      </div>
    </main>
  );
}
