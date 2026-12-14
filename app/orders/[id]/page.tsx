
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { cancelOrder, getOrderById } from "@/lib/orders";
import type { Order } from "@/types/order";

const statusSteps = [
  "Placed",
  "Processing",
  "Shipped",
  "Delivered",
] as const;

function OrderDetailsContent() {
  const params = useParams();
  const orderId = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [cancellationReason, setCancellationReason] = useState("");
  const [showCancelForm, setShowCancelForm] = useState(false);
  const [cancelMessage, setCancelMessage] = useState("");

  useEffect(() => {
    const savedOrder = getOrderById(orderId);
    setOrder(savedOrder ?? null);
    setIsLoading(false);
  }, [orderId]);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const handleCancelOrder = () => {
    if (!order || order.status !== "Placed") return;

    const reason = cancellationReason.trim();

    if (!reason) {
      setCancelMessage("Please enter a cancellation reason.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmed) return;

    const updatedOrder = cancelOrder(order.id, reason);

    if (!updatedOrder) {
      setCancelMessage(
        "Unable to cancel this order. Its status may have changed."
      );
      return;
    }

    setOrder(updatedOrder);
    setShowCancelForm(false);
    setCancelMessage("Your order has been cancelled successfully.");
  };

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F3EA]">
        <p className="text-[#716D66]">Loading order details...</p>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F3EA] px-5">
        <div className="max-w-md rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-10 text-center">
          <div className="text-5xl">📦</div>

          <h1 className="mt-5 text-2xl font-semibold text-[#33312F]">
            Order not found
          </h1>

          <p className="mt-3 text-sm text-[#716D66]">
            We couldn't find this order. Please check your order ID.
          </p>

          <Link
            href="/orders"
            className="mt-7 inline-block rounded-full bg-[#6D5A8D] px-6 py-3 text-sm font-medium text-white"
          >
            Back to My Orders
          </Link>
        </div>
      </main>
    );
  }

  const currentStep = statusSteps.indexOf(
    order.status as (typeof statusSteps)[number]
  );

  return (
    <main className="min-h-screen bg-[#F7F3EA] px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/orders"
          className="text-sm text-[#716D66] transition hover:text-[#6D5A8D]"
        >
          ← Back to My Orders
        </Link>

        <div className="mt-10">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#8B78AA]">
            Order details
          </p>

          <h1 className="mt-3 text-3xl font-semibold text-[#33312F] sm:text-4xl">
            {order.status === "Cancelled"
              ? "Your order has been cancelled."
              : "Your little things are on their way."}
          </h1>

          <p className="mt-3 break-all text-sm text-[#716D66]">
            Order ID: {order.id}
          </p>

          <p className="mt-1 text-sm text-[#716D66]">
            Placed on {formatDate(order.createdAt)}
          </p>
        </div>

        <section className="mt-8 rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-[#33312F]">
              Order progress
            </h2>

            <span
              className={`rounded-full px-4 py-2 text-xs font-medium ${
                order.status === "Cancelled"
                  ? "bg-[#F5DEDA] text-[#9B4940]"
                  : "bg-[#DCEBDD] text-[#45634A]"
              }`}
            >
              {order.status}
            </span>
          </div>

          {order.status === "Cancelled" ? (
            <div className="mt-6 rounded-2xl bg-[#F8EDEA] p-5">
              <p className="font-semibold text-[#9B4940]">
                This order has been cancelled.
              </p>

              {order.cancellationReason && (
                <p className="mt-2 text-sm text-[#716D66]">
                  Reason: {order.cancellationReason}
                </p>
              )}
            </div>
          ) : (
            <div className="mt-8 space-y-6">
              {statusSteps.map((step, index) => {
                const completed = currentStep >= index;
                const active = currentStep === index;

                return (
                  <div key={step} className="flex items-start gap-4">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                        completed
                          ? "bg-[#6D5A8D] text-white"
                          : "bg-[#F0EBE3] text-[#8A857D]"
                      }`}
                    >
                      {completed ? "✓" : index + 1}
                    </div>

                    <div className="pt-1">
                      <p
                        className={`font-medium ${
                          active ? "text-[#6D5A8D]" : "text-[#33312F]"
                        }`}
                      >
                        {step}
                      </p>

                      <p className="mt-1 text-sm text-[#716D66]">
                        {index === 0 && "Your order has been placed."}
                        {index === 1 && "Your order is being prepared."}
                        {index === 2 && "Your order has been shipped."}
                        {index === 3 && "Your order has been delivered."}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {order.status === "Placed" && (
          <section className="mt-6 rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-[#33312F]">
              Need to cancel?
            </h2>

            <p className="mt-2 text-sm text-[#716D66]">
              You can cancel your order while it is still in the placed stage.
            </p>

            {!showCancelForm ? (
              <button
                type="button"
                onClick={() => {
                  setShowCancelForm(true);
                  setCancelMessage("");
                }}
                className="mt-5 rounded-full border border-[#C77A70] px-6 py-3 text-sm font-medium text-[#A34E45] transition hover:bg-[#F8EDEA]"
              >
                Cancel Order
              </button>
            ) : (
              <div className="mt-5">
                <label
                  htmlFor="cancellationReason"
                  className="text-sm font-medium text-[#33312F]"
                >
                  Why are you cancelling this order?
                </label>

                <textarea
                  id="cancellationReason"
                  value={cancellationReason}
                  onChange={(event) =>
                    setCancellationReason(event.target.value)
                  }
                  placeholder="Please tell us your reason..."
                  rows={4}
                  maxLength={300}
                  className="mt-3 w-full resize-none rounded-2xl border border-[#E5DED3] bg-[#F7F3EA] p-4 text-sm text-[#33312F] outline-none transition focus:border-[#8B78AA]"
                />

                <p className="mt-1 text-right text-xs text-[#8A857D]">
                  {cancellationReason.length}/300
                </p>

                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleCancelOrder}
                    disabled={!cancellationReason.trim()}
                    className="rounded-full bg-[#A65349] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#8F433B] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Confirm Cancellation
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowCancelForm(false);
                      setCancellationReason("");
                      setCancelMessage("");
                    }}
                    className="rounded-full border border-[#E5DED3] px-6 py-3 text-sm font-medium text-[#716D66] transition hover:bg-[#F7F3EA]"
                  >
                    Keep My Order
                  </button>
                </div>
              </div>
            )}

            {cancelMessage && (
              <p className="mt-4 text-sm text-[#A65349]">
                {cancelMessage}
              </p>
            )}
          </section>
        )}

        {order.status !== "Placed" && cancelMessage && (
          <p className="mt-4 text-sm text-[#45634A]">
            {cancelMessage}
          </p>
        )}

        <section className="mt-6 rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-[#33312F]">
            Items in your order
          </h2>

          <div className="mt-6 space-y-5">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center gap-4">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-20 w-20 rounded-2xl bg-[#F7F3EA] object-cover"
                />

                <div className="min-w-0 flex-1">
                  <h3 className="font-medium text-[#33312F]">
                    {item.name}
                  </h3>

                  <p className="mt-1 text-sm text-[#716D66]">
                    Quantity: {item.quantity}
                  </p>

                  <p className="mt-1 text-sm font-medium text-[#33312F]">
                    {formatPrice(item.price)}
                  </p>
                </div>

                <p className="shrink-0 font-semibold text-[#33312F]">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6 rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-[#33312F]">
            Delivery address
          </h2>

          <div className="mt-5 space-y-2 text-sm leading-6 text-[#716D66]">
            <p className="font-semibold text-[#33312F]">
              {order.shippingDetails.firstName}{" "}
              {order.shippingDetails.lastName}
            </p>

            <p>{order.shippingDetails.address}</p>

            {order.shippingDetails.landmark && (
              <p>{order.shippingDetails.landmark}</p>
            )}

            <p>
              {order.shippingDetails.city},{" "}
              {order.shippingDetails.state} -{" "}
              {order.shippingDetails.pincode}
            </p>

            <p>Phone: {order.shippingDetails.phone}</p>
            <p>Email: {order.shippingDetails.email}</p>
          </div>
        </section>

        <section className="mt-6 rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-[#33312F]">
            Payment summary
          </h2>

          <div className="mt-5 space-y-3 text-sm text-[#716D66]">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>

            <div className="flex justify-between">
              <span>Shipping</span>
              <span>
                {order.shipping === 0
                  ? "FREE"
                  : formatPrice(order.shipping)}
              </span>
            </div>

            <div className="border-t border-[#E5DED3] pt-4">
              <div className="flex justify-between text-base font-semibold text-[#33312F]">
                <span>Total payable at delivery</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>

            <p className="pt-2">
              Payment method: {order.paymentMethod}
            </p>
          </div>
        </section>

        <div className="py-10 text-center">
          <p className="handwritten text-2xl text-[#8B78AA]">
            Thanks for choosing Bloopit. ♡
          </p>

          <Link
            href="/"
            className="mt-5 inline-block text-sm font-medium text-[#6D5A8D] hover:underline"
          >
            Continue shopping →
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function OrderDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F7F3EA]">
          <p className="text-[#716D66]">Loading order details...</p>
        </main>
      }
    >
      <OrderDetailsContent />
    </Suspense>
  );
}
