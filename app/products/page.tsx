
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/context/CartContext";
import { getProducts } from "@/lib/product-storage";
import type { Product } from "@/data/products";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addToCart } = useCart();

  const slug = params.slug as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const allProducts = getProducts();
    const foundProduct = allProducts.find(
      (item) => item.slug === slug
    );

    setProduct(foundProduct || null);
    setQuantity(1);
    setAdded(false);
    setIsLoading(false);
  }, [slug]);

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F3EA]">
        <p className="text-sm text-[#716D66]">
          Loading your little find...
        </p>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F3EA] px-6 text-center">
        <p className="handwritten text-3xl text-[#8B78AA]">
          oops, little detour!
        </p>

        <h1 className="mt-4 text-3xl font-semibold">
          Product not found
        </h1>

        <p className="mt-3 text-[#716D66]">
          This little thing may have moved.
        </p>

        <Button className="mt-6" onClick={() => router.push("/")}>
          Back to Bloopit
        </Button>
      </main>
    );
  }

  const isAvailable = product.isActive && product.stock > 0;

  const handleAddToCart = () => {
    if (!isAvailable || quantity > product.stock) return;

    for (let i = 0; i < quantity; i++) {
      addToCart({
        id: product.slug,
        name: product.name,
        price: product.price,
        image: product.image,
      });
    }

    setAdded(true);
  };

  return (
    <main className="min-h-screen bg-[#F7F3EA] text-[#33312F]">
      {/* Navigation */}
      <header className="border-b border-[#E5DED3] bg-[#F7F3EA]">
        <nav className="mx-auto flex max-w-[1320px] items-center justify-between px-6 py-5 md:px-10">
          <Link href="/" className="text-2xl font-extrabold tracking-tight">
            bloopit<span className="text-[#8B78AA]">.</span>
          </Link>

          <Link
            href="/"
            className="text-sm text-[#716D66] transition hover:text-[#8B78AA]"
          >
            ← Back to collection
          </Link>
        </nav>
      </header>

      {/* Product */}
      <section className="mx-auto grid max-w-[1200px] gap-10 px-6 py-12 md:grid-cols-2 md:items-center md:gap-16 md:py-20">
        {/* Image */}
        <div
          className="overflow-hidden rounded-[32px] p-5 md:rounded-[40px] md:p-8"
          style={{ backgroundColor: product.color }}
        >
          <img
            src={product.image}
            alt={product.name}
            className="h-[380px] w-full rounded-[24px] object-cover md:h-[560px]"
          />
        </div>

        {/* Details */}
        <div>
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.18em] text-[#8B78AA]">
            {product.category}
          </p>

          {product.tag && (
            <span className="mb-4 inline-block rounded-full bg-[#E8DDF5] px-3 py-1.5 text-[10px] font-semibold tracking-wider text-[#6D5A8D]">
              {product.tag}
            </span>
          )}

          <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-6xl">
            {product.name}
          </h1>

          <p className="mt-5 text-2xl font-medium">
            ₹{product.price}
          </p>

          <p className="mt-6 max-w-lg text-base leading-8 text-[#716D66]">
            {product.description}
          </p>

          {/* Availability */}
          <div className="mt-5">
            {isAvailable ? (
              <p className="text-sm font-medium text-[#426747]">
                ✓ In Stock ({product.stock} available)
              </p>
            ) : (
              <p className="text-sm font-medium text-red-600">
                {product.isActive
                  ? "Currently out of stock"
                  : "Currently unavailable"}
              </p>
            )}
          </div>

          {/* Quantity */}
          {isAvailable && (
            <div className="mt-8 flex items-center gap-4">
              <span className="text-sm font-medium">Quantity</span>

              <div className="flex items-center rounded-full border border-[#D9D1C5] bg-[#FFFCF7]">
                <button
                  onClick={() =>
                    setQuantity((q) => Math.max(1, q - 1))
                  }
                  disabled={quantity <= 1}
                  className="px-4 py-2.5 text-lg transition hover:text-[#8B78AA] disabled:opacity-40"
                  aria-label="Decrease quantity"
                >
                  −
                </button>

                <span className="min-w-8 text-center text-sm">
                  {quantity}
                </span>

                <button
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(product.stock, 10, q + 1)
                    )
                  }
                  disabled={quantity >= Math.min(product.stock, 10)}
                  className="px-4 py-2.5 text-lg transition hover:text-[#8B78AA] disabled:opacity-40"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>
          )}

          {/* Add to Cart */}
          <Button
            size="lg"
            className="mt-8 w-full"
            disabled={!isAvailable}
            onClick={handleAddToCart}
          >
            {!isAvailable
              ? "Currently Unavailable"
              : added
                ? "Added to your bag ✓"
                : "Add to bag"}
          </Button>

          <p className="mt-4 text-xs leading-6 text-[#716D66]">
            ✳ Free shipping on orders above ₹999
            <br />
            Made with a little joy.
          </p>
        </div>
      </section>
    </main>
  );
}
