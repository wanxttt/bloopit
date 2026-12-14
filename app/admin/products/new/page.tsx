
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

export default function NewProductPage() {
  const router = useRouter();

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
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const trimmedName = name.trim();

    if (!trimmedName || !price || !image.trim() || !description.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    const numericPrice = Number(price);
    const numericStock = Number(stock);

    if (!Number.isSafeInteger(numericPrice) || numericPrice <= 0) {
      setError("Please enter a valid whole-number product price.");
      return;
    }

    if (!Number.isSafeInteger(numericStock) || numericStock < 0) {
      setError("Stock must be a whole number of 0 or more.");
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: trimmedName,
          category,
          price: numericPrice,
          image: image.trim(),
          description: description.trim(),
          stock: numericStock,
          color,
          tag: tag.trim(),
          isActive,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Failed to save product.");
        return;
      }

      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      console.error("Create product error:", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-[#E5DED3] bg-[#FFFCF7] px-4 py-3 text-sm text-[#33312F] outline-none transition focus:border-[#6D5A8D]";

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
            Add New Product
          </h1>
          <p className="mt-2 text-[#716D66]">
            Give your next little creation a place in Bloopit.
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
              {isSaving ? "Saving..." : "Save Product"}
            </Button>

            <Link href="/admin/products">
              <Button type="button" variant="secondary" size="lg">
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}
