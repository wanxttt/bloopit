
"use client";

import { useState } from "react";
import Link from "next/link";

import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/Button";
import { getProducts } from "@/lib/product-storage";

export default function CartDrawer() {
  const [isOpen, setIsOpen] = useState(false);

  const {
    items,
    itemCount,
    subtotal,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);

  const getStockInfo = (slug: string) => {
    const product = getProducts().find(
      (product) => product.slug === slug
    );

    if (!product || !product.isActive || product.stock <= 0) {
      return {
        stock: 0,
        available: false,
        message: "Currently unavailable",
      };
    }

    return {
      stock: product.stock,
      available: true,
      message: "In stock",
    };
  };

  return (
    <>
      {/* Bag Button */}
      <button
        onClick={() => setIsOpen(true)}
        aria-label={`Open shopping bag with ${itemCount} items`}
        className="rounded-full bg-[#6D5A8D] px-5 py-2.5 text-sm text-white transition hover:bg-[#5B4979]"
      >
        Bag ({itemCount})
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[100]">
          {/* Overlay */}
          <button
            aria-label="Close cart"
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
          />

          {/* Drawer */}
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-[#FFFCF7] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E5DED3] px-6 py-5">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#8B78AA]">
                  Your little collection
                </p>

                <h2 className="mt-1 text-2xl font-semibold text-[#33312F]">
                  Your bag ({itemCount})
                </h2>
              </div>

              <button
                onClick={() => setIsOpen(false)}
                aria-label="Close cart"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5DED3] text-xl transition hover:bg-[#E8DDF5]"
              >
                ×
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#E8DDF5] text-4xl">
                    ♡
                  </div>

                  <h3 className="text-xl font-semibold text-[#33312F]">
                    Your bag feels lonely.
                  </h3>

                  <p className="mt-2 max-w-xs text-sm leading-6 text-[#716D66]">
                    Let's find something lovely to put in it.
                  </p>

                  <Button
                    className="mt-6"
                    onClick={() => setIsOpen(false)}
                  >
                    Explore the collection
                  </Button>
                </div>
              ) : (
                <div className="space-y-5">
                  {items.map((item) => {
                    const stockInfo = getStockInfo(item.id);
                    const isOverStock =
                      !stockInfo.available ||
                      item.quantity > stockInfo.stock;

                    const isMaxStock =
                      stockInfo.available &&
                      item.quantity >= stockInfo.stock;

                    return (
                      <div
                        key={item.id}
                        className="flex gap-4 border-b border-[#E5DED3] pb-5"
                      >
                        {/* Product Image */}
                        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#E8DDF5]">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        </div>

                        {/* Product Details */}
                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div>
                            <h3 className="font-medium text-[#33312F]">
                              {item.name}
                            </h3>

                            <p className="mt-1 text-sm text-[#716D66]">
                              {formatPrice(item.price)}
                            </p>

                            {/* Stock Status */}
                            <p
                              className={`mt-1 text-xs ${
                                isOverStock
                                  ? "text-red-600"
                                  : "text-green-700"
                              }`}
                            >
                              {isOverStock
                                ? stockInfo.available
                                  ? `Only ${stockInfo.stock} available. Please reduce quantity.`
                                  : stockInfo.message
                                : stockInfo.message}
                            </p>
                          </div>

                          {/* Quantity Controls */}
                          <div className="mt-3 flex items-center gap-3">
                            <div className="flex items-center overflow-hidden rounded-full border border-[#E5DED3]">
                              <button
                                onClick={() => decreaseQuantity(item.id)}
                                aria-label={`Decrease ${item.name} quantity`}
                                className="flex h-8 w-8 items-center justify-center text-[#33312F] transition hover:bg-[#E8DDF5]"
                              >
                                −
                              </button>

                              <span className="min-w-8 text-center text-sm font-medium text-[#33312F]">
                                {item.quantity}
                              </span>

                              <button
                                onClick={() => increaseQuantity(item.id)}
                                disabled={
                                  !stockInfo.available || isMaxStock
                                }
                                aria-label={`Increase ${item.name} quantity`}
                                className="flex h-8 w-8 items-center justify-center text-[#33312F] transition hover:bg-[#E8DDF5] disabled:cursor-not-allowed disabled:opacity-30"
                              >
                                +
                              </button>
                            </div>

                            <button
                              onClick={() => removeFromCart(item.id)}
                              className="text-xs text-[#8B78AA] underline underline-offset-4 transition hover:text-[#5B4979]"
                            >
                              Remove
                            </button>
                          </div>

                          {isMaxStock && !isOverStock && (
                            <p className="mt-2 text-xs text-[#8B78AA]">
                              Maximum available stock reached.
                            </p>
                          )}
                        </div>

                        {/* Item Total */}
                        <p className="text-sm font-semibold text-[#33312F]">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-[#E5DED3] bg-[#F7F3EA] px-6 py-6">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm text-[#716D66]">
                    Subtotal
                  </span>

                  <span className="text-xl font-semibold text-[#33312F]">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <p className="mb-5 text-xs text-[#716D66]">
                  Shipping and taxes calculated at checkout.
                </p>

                <Link
                  href="/checkout"
                  onClick={() => setIsOpen(false)}
                  className="block"
                >
                  <Button className="w-full">
                    Continue to checkout ↗
                  </Button>
                </Link>

                <button
                  onClick={clearCart}
                  className="mt-4 w-full text-center text-xs text-[#716D66] underline underline-offset-4 transition hover:text-[#5B4979]"
                >
                  Clear bag
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
