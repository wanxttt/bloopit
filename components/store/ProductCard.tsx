
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/context/CartContext";

interface ProductCardProps {
  name: string;
  slug: string;
  category: string;
  price: string;
  image: string;
  color: string;
  tag?: string;
}

export default function ProductCard({
  name,
  slug,
  category,
  price,
  image,
  color,
  tag,
}: ProductCardProps) {
  const { addToCart } = useCart();

  const numericPrice = Number(price.replace(/[^\d]/g, ""));

  const handleAddToCart = () => {
    addToCart({
      id: slug,
      name,
      price: numericPrice,
      image,
    });
  };

  return (
    <article className="group">
      {/* Product Image */}
      <Link
        href={`/products/${slug}`}
        className="relative block overflow-hidden rounded-[24px] md:rounded-[32px]"
        style={{ backgroundColor: color }}
      >
        {tag && (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-[#FFFCF7]/90 px-3 py-1.5 text-[9px] font-semibold tracking-wider text-[#6D5A8D] backdrop-blur-sm md:left-4 md:top-4">
            {tag}
          </span>
        )}

        <img
          src={image}
          alt={name}
          className="h-[190px] w-full object-cover transition duration-500 group-hover:scale-105 sm:h-[240px] md:h-[300px]"
        />
      </Link>

      {/* Product Information */}
      <div className="pt-4">
        <p className="text-[10px] uppercase tracking-[0.15em] text-[#8B78AA] md:text-xs">
          {category}
        </p>

        <div className="mt-1 flex items-start justify-between gap-2">
          <Link
            href={`/products/${slug}`}
            className="text-sm font-medium transition hover:text-[#8B78AA] md:text-base"
          >
            {name}
          </Link>

          <span className="shrink-0 text-sm font-semibold">
            {price}
          </span>
        </div>

        {/* Add to Bag */}
        <Button
          variant="secondary"
          size="sm"
          className="mt-4 w-full"
          onClick={handleAddToCart}
        >
          <span className="mr-2">+</span>
          Add to bag
        </Button>
      </div>
    </article>
  );
}
