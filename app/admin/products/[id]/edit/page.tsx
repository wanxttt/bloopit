
"use client";

import {
  Suspense,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import { Button } from "@/components/ui/Button";
import type { Product } from "@/data/products";

function EditProductContent() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const productId = params.id;

  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("Desk Buddies");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState("");
  const [description, setDescription] = useState("");
  const [stock, setStock] = useState("10");
  const [color, setColor] = useState("#E9E1F3");
  const [tag, setTag] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadProduct() {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetch("/api/products", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load products.");
        }

        if (!Array.isArray(data)) {
          throw new Error("Invalid products response.");
        }

        const existingProduct = data.find(
          (item: Product) => item.id === productId
        );

        if (!existingProduct) {
          if (!cancelled) setProduct(null);
          return;
        }

        if (!cancelled) {
          setProduct(existingProduct);
          setName(existingProduct.name);
          setCategory(existingProduct.category);
          setPrice(String(existingProduct.price));
          setImage(existingProduct.image);
          setDescription(existingProduct.description);
          setStock(String(existingProduct.stock));
          setColor(existingProduct.color);
          setTag(existingProduct.tag || "");
          setIsActive(existingProduct.isActive);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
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
  }, [productId]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!product) return;

    const trimmedName = name.trim();
    const numericPrice = Number(price);
    const numericStock = Number(stock);

    if (
      !trimmedName ||
      !category.trim() ||
      !price ||
      !image.trim() ||
      !description.trim()
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!Number.isSafeInteger(numericPrice) || numericPrice <= 0) {
      setError("Please enter a valid product price.");
      return;
    }

    if (!Number.isSafeInteger(numericStock) || numericStock < 0) {
      setError("Stock must be a whole number of 0 or more.");
      return;
    }

    if (!/^#[0-9A-Fa-f]{6}$/.test(color)) {
      setError("Please select a valid product colour.");
      return;
    }

    try {
      setIsSaving(true);

      const response = await fetch("/api/products", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: product.id,
          name: trimmedName,
          category,
          price: numericPrice,
          image: image.trim(),
          description: description.trim(),
          stock: numericStock,
          color,
          tag: tag.trim().toUpperCase(),
          isActive,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to update product.");
      }

      if (!data.product) {
        throw new Error("Product update response was invalid.");
      }

      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while updating the product."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-[#E5DED3] bg-[#FFFCF7] px-4 py-3 text-sm text-[#33312F] outline-none transition focus:border-[#6D5A8D]";

  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#F7F3EA] px-5 py-20 text-center">
        <p className="text-[#716D66]">Loading product...</p>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="min-h-screen bg-[#F7F3EA] px-5 py-20">
        <div className="mx-auto max-w-xl text-center">
          <h1 className="text-2xl font-semibold text-[#33312F]">
            Product not found
          </h1>

          <p className="mt-3 text-[#716D66]">
            {error || "This product may have been deleted."}
          </p>

          <Link href="/admin/products" className="mt-6 inline-block">
            <Button>Back to Products</Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F3EA] px-5 py-10 md:px-10">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/admin/products"
          className="text-sm text-[#716D66] hover:text-[#6D5A8D]"
        >
          ← Back to Products
        </Link>

        <div className="mt-8">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-[#8B7A9F]">
            Store Management
          </p>

          <h1 className="mt-2 text-3xl font-semibold text-[#33312F] md:text-4xl">
            Edit Product
          </h1>

          <p className="mt-2 text-[#716D66]">
            Update the details of your Bloopit creation.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-6 rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-6 md:p-8"
        >
          <div>
            <label className="text-sm font-medium text-[#33312F]">
              Product Name *
            </label>

            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. The Little Dino"
              className={inputClass}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-[#33312F]">
                Category *
              </label>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClass}
              >
                <option>Desk Buddies</option>
                <option>Home Objects</option>
                <option>Fidgets & Toys</option>
                <option>Accessories</option>
                <option>3D Printing Supplies</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-[#33312F]">
                Price (₹) *
              </label>

              <input
                required
                type="number"
                min="1"
                step="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="349"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-[#33312F]">
              Product Image URL *
            </label>

            <input
              required
              type="url"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://example.com/product-image.jpg"
              className={inputClass}
            />

            <p className="mt-2 text-xs text-[#8A857D]">
              Paste a publicly accessible image URL.
            </p>

            {image && (
              <img
                src={image}
                alt="Product preview"
                className="mt-4 h-36 w-36 rounded-2xl border border-[#E5DED3] bg-[#F7F3EA] object-cover"
              />
            )}
          </div>

          <div>
            <label className="text-sm font-medium text-[#33312F]">
              Description *
            </label>

            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell customers what makes this product special..."
              className={inputClass}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-[#33312F]">
                Stock Quantity *
              </label>

              <input
                required
                type="number"
                min="0"
                step="1"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="text-sm font-medium text-[#33312F]">
                Product Tag
              </label>

              <input
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                placeholder="e.g. BESTSELLER"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-[#33312F]">
              Product Background Colour
            </label>

            <div className="mt-2 flex items-center gap-4">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-12 w-16 cursor-pointer rounded-lg border border-[#E5DED3] bg-transparent"
              />

              <span className="text-sm text-[#716D66]">{color}</span>
            </div>
          </div>

          <label className="flex items-center gap-3 text-sm text-[#33312F]">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-[#6D5A8D]"
            />
            Make this product active
          </label>

          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="flex flex-col gap-3 border-t border-[#E5DED3] pt-6 sm:flex-row">
            <Button type="submit" size="lg" disabled={isSaving}>
              {isSaving ? "Saving Changes..." : "Save Changes"}
            </Button>

            <Link href="/admin/products">
              <Button
                type="button"
                variant="secondary"
                size="lg"
                disabled={isSaving}
              >
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}

export default function EditProductPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#F7F3EA] px-5 py-20 text-center">
          <p className="text-[#716D66]">Loading editor...</p>
        </main>
      }
    >
      <EditProductContent />
    </Suspense>
  );
}
