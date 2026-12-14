
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import type { Product } from "@/data/products";
import { useCart } from "@/context/CartContext";

function ProductDetailContent() {
  const params = useParams<{ slug: string }>();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadProduct() {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetch("/api/products", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to load products.");
        }

        const products: Product[] = await response.json();

        const found = products.find(
          (item) => item.slug === params.slug && item.isActive
        );

        if (!cancelled) {
          setProduct(found ?? null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadProduct();

    return () => {
      cancelled = true;
    };
  }, [params.slug]);

  const handleAddToCart = () => {
    if (!product || product.stock <= 0) return;

    addToCart({
      id: product.slug,
      name: product.name,
      price: product.price,
      image: product.image,
    });

    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#F7F3EA] flex items-center justify-center px-6">
        <p className="text-[#716D66]">Loading product...</p>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="min-h-screen bg-[#F7F3EA] flex flex-col items-center justify-center px-6 text-center">
        <h1 className="text-3xl font-semibold text-[#33312F]">
          {error ? "Something went wrong" : "Product not found"}
        </h1>
        <p className="mt-3 text-[#716D66]">
          {error || "This product may no longer be available."}
        </p>
        <Link
          href="/"
          className="mt-7 rounded-full bg-[#6D5A8D] px-7 py-3 text-white hover:opacity-90"
        >
          Back to home
        </Link>
      </main>
    );
  }

  const isOutOfStock = product.stock <= 0;

  return (
    <main className="min-h-screen bg-[#F7F3EA] text-[#33312F]">
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-12">
        <nav className="mb-8 flex items-center gap-2 text-sm text-[#716D66]">
          <Link href="/" className="hover:text-[#6D5A8D]">
            Home
          </Link>
          <span>/</span>
          <span>{product.category}</span>
          <span>/</span>
          <span className="text-[#33312F]">{product.name}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="flex min-h-[350px] items-center justify-center overflow-hidden rounded-[28px] bg-[#E8DDF5] p-8 sm:min-h-[520px]">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="max-h-[480px] w-full rounded-2xl object-contain"
              />
            ) : (
              <span className="text-[#716D66]">No image available</span>
            )}
          </div>

          <div className="flex flex-col justify-center py-2">
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#8A789F]">
              {product.category}
            </p>

            {product.tag && (
              <span className="mt-4 w-fit rounded-full bg-[#DCEBDD] px-4 py-1.5 text-xs font-medium text-[#526B55]">
                {product.tag}
              </span>
            )}

            <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
              {product.name}
            </h1>

            <p className="mt-5 text-3xl font-semibold text-[#6D5A8D]">
              ₹{product.price.toLocaleString("en-IN")}
            </p>

            <p className="mt-7 leading-8 text-[#716D66]">
              {product.description}
            </p>

            <div className="mt-8 flex items-center gap-3">
              <span
                className="h-6 w-6 rounded-full border border-black/10"
                style={{ backgroundColor: product.color }}
              />
              <span className="text-sm text-[#716D66]">
                Product colour
              </span>
            </div>

            <div className="mt-8">
              {isOutOfStock ? (
                <span className="inline-block rounded-full bg-[#F3D8C8] px-5 py-2 text-sm text-[#8B5542]">
                  Currently out of stock
                </span>
              ) : (
                <p className="text-sm text-[#526B55]">
                  {product.stock <= 5
                    ? `Only ${product.stock} left in stock`
                    : "In stock and ready to ship"}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className="mt-6 w-full rounded-full bg-[#6D5A8D] px-8 py-4 font-medium text-white transition hover:bg-[#594777] disabled:cursor-not-allowed disabled:opacity-50 sm:w-fit sm:min-w-[220px]"
            >
              {isOutOfStock
                ? "Out of Stock"
                : added
                  ? "Added to Cart ✓"
                  : "Add to Cart"}
            </button>

            <div className="mt-8 border-t border-[#E5DED3] pt-6">
              <p className="text-sm text-[#716D66]">
                Thoughtfully made, uniquely yours.
              </p>
              <p className="mt-2 text-sm text-[#716D66]">
                Little things. Lovely details.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-16 border-t border-[#E5DED3] pt-8">
          <Link
            href="/"
            className="text-sm font-medium text-[#6D5A8D] hover:underline"
          >
            ← Continue shopping
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#F7F3EA] flex items-center justify-center px-6">
          <p className="text-[#716D66]">Loading product...</p>
        </main>
      }
    >
      <ProductDetailContent />
    </Suspense>
  );
}
