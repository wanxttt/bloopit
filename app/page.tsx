
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProductCard from "@/components/store/ProductCard";
import CartDrawer from "@/components/store/CartDrawer";
import { Button } from "@/components/ui/Button";
import type { Product } from "@/data/products";

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchProducts() {
      try {
        const response = await fetch("/api/products", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to fetch products.");
        }

        const data: Product[] = await response.json();

        if (cancelled) return;

        const availableProducts = data.filter(
          (product) => product.isActive && product.stock > 0
        );

        setProducts(availableProducts);
      } catch (error) {
        console.error("Homepage products error:", error);

        if (!cancelled) {
          setLoadError("Unable to load products. Please try again later.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  const scrollToShop = () => {
    document.getElementById("shop")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <main className="min-h-screen bg-[#F7F3EA] text-[#33312F]">
      {/* Announcement */}
      <div className="bg-[#E8DDF5] px-4 py-2 text-center text-xs tracking-wide">
        Little things, lovely details. ✳ Free shipping on orders above ₹999
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-[#E5DED3] bg-[#F7F3EA]/90 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-[1320px] items-center justify-between px-6 py-5 md:px-10">
          <Link
            href="/"
            className="text-2xl font-extrabold tracking-tight"
          >
            bloopit<span className="text-[#8B78AA]">.</span>
          </Link>

          <div className="hidden items-center gap-8 text-sm md:flex">
            <a href="#shop" className="transition hover:text-[#8B78AA]">
              Shop all
            </a>

            <a
              href="#collections"
              className="transition hover:text-[#8B78AA]"
            >
              Collections
            </a>

            <a href="#about" className="transition hover:text-[#8B78AA]">
              Our little world
            </a>
          </div>

          <div className="flex items-center gap-3 text-sm sm:gap-5">
            <Link
              href="/orders"
              className="whitespace-nowrap font-medium transition hover:text-[#8B78AA]"
            >
              My Orders
            </Link>

            <button
              aria-label="Search"
              className="hidden transition hover:text-[#8B78AA] sm:block"
            >
              Search
            </button>

            <CartDrawer />
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-[1320px] gap-10 px-6 py-12 md:grid-cols-2 md:items-center md:px-10 md:py-20">
        <div className="max-w-xl">
          <p className="handwritten mb-3 text-3xl text-[#8B78AA]">
            oh, hello!
          </p>

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#E5DED3] bg-[#FFFCF7] px-4 py-2 text-xs">
            <span className="text-[#8B78AA]">✳</span>
            Objects with a little personality
          </div>

          <h1 className="text-5xl font-semibold leading-[1.08] tracking-[-0.055em] md:text-7xl">
            Small things.
            <br />
            <span className="text-[#8B78AA]">Big happy.</span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-7 text-[#716D66] md:text-lg">
            Meet your new favourite little things. Thoughtfully made,
            delightfully different, and ready to brighten up your everyday.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Button size="lg" onClick={scrollToShop}>
              Explore the collection ↗
            </Button>

            <a
              href="#about"
              className="rounded-full border border-[#D9D1C5] px-7 py-3.5 text-sm transition hover:bg-[#FFFCF7]"
            >
              What is Bloopit?
            </a>
          </div>

          <div className="mt-10 flex items-center gap-3 text-xs text-[#716D66]">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#DCEBDD]">
              ♡
            </span>
            Made to make you smile.
          </div>
        </div>

        <div className="relative">
          <div className="absolute -left-4 top-10 h-24 w-24 rounded-full bg-[#E8DDF5] blur-2xl" />

          <div className="absolute -right-4 bottom-8 h-28 w-28 rounded-full bg-[#F3D8C8] blur-2xl" />

          <div className="relative overflow-hidden rounded-[32px] bg-[#E8DDF5] p-4 md:rounded-[40px] md:p-6">
            <img
              src="https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1200&q=90"
              alt="A thoughtfully styled collection of playful home objects"
              className="h-[350px] w-full rounded-[24px] object-cover md:h-[480px] md:rounded-[32px]"
            />

            <div className="absolute bottom-8 left-8 rounded-2xl bg-[#FFFCF7]/90 px-5 py-4 backdrop-blur-md">
              <p className="text-xs text-[#716D66]">
                Your space, but happier
              </p>

              <p className="mt-1 text-sm font-semibold">
                A little more you. ✳
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section
        id="collections"
        className="border-y border-[#E5DED3] bg-[#FFFCF7]"
      >
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-center gap-3 px-6 py-6 md:gap-5">
          {[
            "Everything",
            "Desk buddies",
            "Home objects",
            "Fidgets",
            "Gifts",
          ].map((item) => (
            <a
              key={item}
              href="#shop"
              className="rounded-full border border-[#E5DED3] px-5 py-2.5 text-sm transition hover:border-[#8B78AA] hover:bg-[#E8DDF5]"
            >
              {item}
            </a>
          ))}
        </div>
      </section>

      {/* Dynamic Products */}
      <section
        id="shop"
        className="mx-auto max-w-[1320px] px-6 py-16 md:px-10 md:py-24"
      >
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-[#8B78AA]">
              The good stuff
            </p>

            <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">
              Little things you'll love.
            </h2>
          </div>

          <a
            href="#shop"
            className="hidden text-sm underline underline-offset-4 md:block"
          >
            View everything →
          </a>
        </div>

        {isLoading ? (
          <p className="py-12 text-center text-sm text-[#716D66]">
            Loading lovely things...
          </p>
        ) : loadError ? (
          <div className="rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] px-6 py-16 text-center">
            <p className="text-sm text-[#716D66]">{loadError}</p>
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                name={product.name}
                slug={product.slug}
                category={product.category}
                price={`₹${product.price}`}
                image={product.image}
                color={product.color}
                tag={product.tag || ""}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] px-6 py-16 text-center">
            <p className="text-xl font-semibold">
              Something lovely is coming soon. ♡
            </p>
            <p className="mt-2 text-sm text-[#716D66]">
              We're preparing our next little collection.
            </p>
          </div>
        )}
      </section>

      {/* Brand Story */}
      <section id="about" className="px-6 pb-16 md:px-10 md:pb-24">
        <div className="mx-auto max-w-[1320px] rounded-[32px] bg-[#DCEBDD] px-8 py-14 text-center md:rounded-[40px] md:px-20 md:py-20">
          <p className="handwritten mb-3 text-3xl text-[#6D5A8D]">
            made with a little joy ♡
          </p>

          <p className="mb-4 text-xs font-medium uppercase tracking-[0.18em] text-[#657B65]">
            A tiny introduction
          </p>

          <h2 className="mx-auto max-w-3xl text-3xl font-semibold leading-tight tracking-tight md:text-5xl">
            Life is serious enough.
            <br />
            Your objects don't have to be.
          </h2>

          <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-[#596B59] md:text-base">
            Bloopit is a little corner for curious objects, playful designs,
            and everyday things that make you pause and smile.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E5DED3] bg-[#FFFCF7]">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-8 px-6 py-10 md:flex-row md:items-center md:justify-between md:px-10">
          <div>
            <Link
              href="/"
              className="text-2xl font-extrabold tracking-tight"
            >
              bloopit<span className="text-[#8B78AA]">.</span>
            </Link>

            <p className="handwritten mt-2 text-2xl text-[#8B78AA]">
              Little things. Lovely details.
            </p>
          </div>

          <div className="flex flex-wrap gap-5 text-xs text-[#716D66]">
            <a href="#shop" className="hover:text-[#33312F]">
              Shop
            </a>

            <a href="#about" className="hover:text-[#33312F]">
              About
            </a>

            <Link href="/orders" className="hover:text-[#33312F]">
              My Orders
            </Link>

            <a
              href="mailto:hello@bloopit.in"
              className="hover:text-[#33312F]"
            >
              Contact
            </a>
          </div>

          <p className="text-xs text-[#716D66]">
            © 2026 Bloopit. Made with a little joy.
          </p>
        </div>
      </footer>
    </main>
  );
}
