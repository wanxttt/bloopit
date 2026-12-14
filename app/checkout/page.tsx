
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/Button";
import { useCart } from "@/context/CartContext";
import {
  defaultStoreSettings,
  getStoreSettings,
  type StoreSettings,
} from "@/lib/store-settings";

interface PlacedOrder {
  id: string;
  items: {
    id: string;
    name: string;
    price: number;
    image: string;
    quantity: number;
  }[];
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

export default function CheckoutPage() {
  const {
    items,
    subtotal,
    clearCart,
    updateQuantity,
    removeFromCart,
  } = useCart();

  const router = useRouter();

  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [settings, setSettings] = useState<StoreSettings>(
    defaultStoreSettings
  );

  useEffect(() => {
    setSettings(getStoreSettings());
  }, []);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);

  const shipping =
    subtotal === 0 || subtotal >= settings.freeShippingThreshold
      ? 0
      : settings.shippingCharge;

  const total = subtotal + shipping;

  async function handlePlaceOrder(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (items.length === 0 || isPlacingOrder) return;

    const form = event.currentTarget;

    if (!form.reportValidity()) return;

    const formData = new FormData(form);

    const phone = String(formData.get("phone") || "").trim();
    const pincode = String(formData.get("pincode") || "").trim();

    if (!/^[6-9]\d{9}$/.test(phone)) {
      alert("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (!/^\d{6}$/.test(pincode)) {
      alert("Please enter a valid 6-digit PIN code.");
      return;
    }

    const shippingDetails = {
      firstName: String(formData.get("firstName") || "").trim(),
      lastName: String(formData.get("lastName") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      phone,
      address: String(formData.get("address") || "").trim(),
      landmark: String(formData.get("landmark") || "").trim(),
      city: String(formData.get("city") || "").trim(),
      state: String(formData.get("state") || "").trim(),
      pincode,
    };

    setIsPlacingOrder(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: items.map((item) => ({
            slug: item.id,
            quantity: item.quantity,
          })),
          shippingDetails,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to place your order."
        );
      }

      const order = result.order as PlacedOrder;

      if (!order?.id || !Array.isArray(order.items)) {
        throw new Error("Invalid order response from server.");
      }

      // Keep the server-created order for the success page.
      sessionStorage.setItem(
        "bloopit-last-order",
        JSON.stringify(order)
      );

      clearCart();

      router.push("/order-success");
    } catch (error) {
      console.error("Order placement failed:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Something went wrong while placing your order."
      );

      setIsPlacingOrder(false);
    }
  }

  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-[#F7F3EA] px-6 py-20">
        <div className="mx-auto max-w-xl text-center">
          <div className="mb-6 text-5xl">🛍️</div>

          <h1 className="text-3xl font-semibold text-[#33312F]">
            Your bag is feeling lonely.
          </h1>

          <p className="mt-4 text-[#716D66]">
            Add something lovely before checking out.
          </p>

          <Link href="/" className="mt-8 inline-block">
            <Button>Explore Bloopit</Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F3EA] px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="text-sm text-[#716D66] transition hover:text-[#6D5A8D]"
        >
          ← Back to Bloopit
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.3fr_0.7fr]">
          <section>
            <p className="text-sm uppercase tracking-[0.2em] text-[#716D66]">
              Almost yours
            </p>

            <h1 className="mt-3 text-4xl font-semibold text-[#33312F]">
              Checkout
            </h1>

            <form
              onSubmit={handlePlaceOrder}
              className="mt-8 space-y-8 rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-6 sm:p-8"
            >
              <div>
                <h2 className="text-xl font-semibold text-[#33312F]">
                  Your details
                </h2>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <input
                    required
                    name="firstName"
                    type="text"
                    autoComplete="given-name"
                    placeholder="First name"
                    minLength={2}
                    maxLength={50}
                    className="checkout-input"
                  />

                  <input
                    required
                    name="lastName"
                    type="text"
                    autoComplete="family-name"
                    placeholder="Last name"
                    minLength={2}
                    maxLength={50}
                    className="checkout-input"
                  />

                  <input
                    required
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="Email address"
                    maxLength={100}
                    className="checkout-input sm:col-span-2"
                  />

                  <input
                    required
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    inputMode="numeric"
                    pattern="[6-9][0-9]{9}"
                    maxLength={10}
                    placeholder="10-digit mobile number"
                    title="Enter a valid 10-digit Indian mobile number."
                    className="checkout-input sm:col-span-2"
                  />
                </div>
              </div>

              <div>
                <h2 className="text-xl font-semibold text-[#33312F]">
                  Delivery address
                </h2>

                <div className="mt-5 grid gap-4">
                  <input
                    required
                    name="address"
                    type="text"
                    autoComplete="street-address"
                    placeholder="House number, street, area"
                    minLength={5}
                    maxLength={150}
                    className="checkout-input"
                  />

                  <input
                    name="landmark"
                    type="text"
                    placeholder="Landmark (optional)"
                    maxLength={100}
                    className="checkout-input"
                  />

                  <input
                    required
                    name="city"
                    type="text"
                    autoComplete="address-level2"
                    placeholder="City"
                    minLength={2}
                    maxLength={60}
                    className="checkout-input"
                  />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <input
                      required
                      name="state"
                      type="text"
                      autoComplete="address-level1"
                      placeholder="State"
                      minLength={2}
                      maxLength={60}
                      className="checkout-input"
                    />

                    <input
                      required
                      name="pincode"
                      type="text"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      placeholder="PIN code"
                      title="Enter a valid 6-digit PIN code."
                      className="checkout-input"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-xl font-semibold text-[#33312F]">
                  Payment method
                </h2>

                <div className="mt-4 rounded-2xl border border-[#E5DED3] bg-[#F7F3EA] p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-xl">
                      💵
                    </div>

                    <div>
                      <p className="font-medium text-[#33312F]">
                        Cash on Delivery
                      </p>

                      <p className="mt-1 text-sm text-[#716D66]">
                        Pay when your order arrives.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isPlacingOrder}
                className="w-full"
              >
                {isPlacingOrder
                  ? "Processing..."
                  : `Place Order · ${formatPrice(total)}`}
              </Button>

              <p className="text-center text-xs text-[#716D66]">
                Cash on Delivery demo. No online payment is processed.
              </p>
            </form>
          </section>

          <aside className="h-fit rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-[#33312F]">
              Order summary
            </h2>

            <div className="mt-6 space-y-5">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#F7F3EA]">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-[#33312F]">
                      {item.name}
                    </p>

                    <p className="mt-1 text-sm text-[#716D66]">
                      Qty: {item.quantity}
                    </p>

                    <p className="mt-2 font-medium text-[#33312F]">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-7 space-y-3 border-t border-[#E5DED3] pt-5 text-sm">
              <div className="flex justify-between text-[#716D66]">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>

              <div className="flex justify-between text-[#716D66]">
                <span>Shipping</span>
                <span>
                  {shipping === 0 ? "Free" : formatPrice(shipping)}
                </span>
              </div>

              {subtotal < settings.freeShippingThreshold && (
                <p className="rounded-xl bg-[#F7F3EA] p-3 text-xs text-[#716D66]">
                  Add{" "}
                  {formatPrice(
                    settings.freeShippingThreshold - subtotal
                  )}{" "}
                  more to unlock free shipping.
                </p>
              )}

              <div className="flex justify-between border-t border-[#E5DED3] pt-4 text-base font-semibold text-[#33312F]">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <div className="mt-7 border-t border-[#E5DED3] pt-5">
              <div className="flex items-center gap-2 text-sm text-[#716D66]">
                <span>🔒</span>
                <span>Secure checkout experience</span>
              </div>

              <div className="mt-3 flex items-center gap-2 text-sm text-[#716D66]">
                <span>🚚</span>
                <span>
                  Free shipping on orders above{" "}
                  {formatPrice(settings.freeShippingThreshold)}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <style jsx>{`
        .checkout-input {
          width: 100%;
          border: 1px solid #e5ded3;
          border-radius: 12px;
          background: white;
          padding: 13px 16px;
          color: #33312f;
          outline: none;
          transition: border-color 0.2s ease;
        }

        .checkout-input:focus {
          border-color: #6d5a8d;
        }

        .checkout-input::placeholder {
          color: #a39b90;
        }

        .checkout-input:invalid:not(:placeholder-shown) {
          border-color: #c87878;
        }
      `}</style>
    </main>
  );
}
