
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/Button";
import { getStoreSettings } from "@/lib/store-settings";
import type { Product } from "@/data/products";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lowStockLimit, setLowStockLimit] = useState(5);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [stockInputs, setStockInputs] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState<string | null>(null);

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch("/api/products", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to load products");
        }

        const data: Product[] = await response.json();
        setProducts(data);
      } catch (error) {
        console.error(error);
        window.alert("Unable to load products from database.");
      } finally {
        setIsLoading(false);
      }
    }

    loadProducts();
    setLowStockLimit(getStoreSettings().lowStockLimit);
  }, []);

  const handleDelete = async (product: Product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    setIsSaving(product.id);

    try {
      const response = await fetch(
        `/api/products?id=${encodeURIComponent(product.id)}`,
        { method: "DELETE" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to delete product");
      }

      setProducts((current) =>
        current.filter((item) => item.id !== product.id)
      );
    } catch (error) {
      console.error(error);
      window.alert(
        error instanceof Error ? error.message : "Unable to delete product."
      );
    } finally {
      setIsSaving(null);
    }
  };

  const toggleAvailability = async (product: Product) => {
    setIsSaving(product.id);

    try {
      const response = await fetch("/api/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: product.id,
          isActive: !product.isActive,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to update availability");
      }

      setProducts((current) =>
        current.map((item) =>
          item.id === product.id
            ? { ...item, isActive: !product.isActive }
            : item
        )
      );
    } catch (error) {
      console.error(error);
      window.alert(
        error instanceof Error ? error.message : "Unable to update product."
      );
    } finally {
      setIsSaving(null);
    }
  };

  const handleStockUpdate = async (product: Product) => {
    const inputValue = stockInputs[product.id];

    if (inputValue === undefined || inputValue.trim() === "") {
      window.alert("Please enter a stock quantity.");
      return;
    }

    const newStock = Number(inputValue);

    if (!Number.isInteger(newStock) || newStock < 0) {
      window.alert(
        "Stock must be a whole number greater than or equal to 0."
      );
      return;
    }

    setIsSaving(product.id);

    try {
      const response = await fetch("/api/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: product.id,
          stock: newStock,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to update stock");
      }

      setProducts((current) =>
        current.map((item) =>
          item.id === product.id
            ? { ...item, stock: newStock }
            : item
        )
      );

      setStockInputs((current) => {
        const updated = { ...current };
        delete updated[product.id];
        return updated;
      });
    } catch (error) {
      console.error(error);
      window.alert(
        error instanceof Error ? error.message : "Unable to update stock."
      );
    } finally {
      setIsSaving(null);
    }
  };

  const activeCount = products.filter(
    (product) => product.isActive && product.stock > 0
  ).length;

  const inactiveCount = products.filter(
    (product) => !product.isActive
  ).length;

  const outOfStockCount = products.filter(
    (product) => product.stock <= 0
  ).length;

  const lowStockProducts = products.filter(
    (product) =>
      product.stock > 0 && product.stock <= lowStockLimit
  );

  const totalUnits = products.reduce(
    (total, product) => total + product.stock,
    0
  );

  const categories = [
    "All",
    ...Array.from(new Set(products.map((product) => product.category))),
  ];

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const query = searchTerm.trim().toLowerCase();

      const matchesSearch =
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.slug.toLowerCase().includes(query);

      const matchesCategory =
        categoryFilter === "All" ||
        product.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" &&
          product.isActive &&
          product.stock > 0) ||
        (statusFilter === "Inactive" && !product.isActive) ||
        (statusFilter === "Out of Stock" && product.stock <= 0) ||
        (statusFilter === "Low Stock" &&
          product.stock > 0 &&
          product.stock <= lowStockLimit);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [
    products,
    searchTerm,
    categoryFilter,
    statusFilter,
    lowStockLimit,
  ]);

  const clearFilters = () => {
    setSearchTerm("");
    setCategoryFilter("All");
    setStatusFilter("All");
  };

  return (
    <main className="min-h-screen bg-[#F7F3EA] px-5 py-10 md:px-10">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/admin"
          className="text-sm text-[#716D66] hover:text-[#6D5A8D]"
        >
          ← Back to Admin Dashboard
        </Link>

        <div className="mt-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-[#8B7A9F]">
              Store Management
            </p>

            <h1 className="mt-2 text-3xl font-semibold text-[#33312F] md:text-4xl">
              Your Products
            </h1>

            <p className="mt-2 text-[#716D66]">
              Manage your little collection of lovely things.
            </p>
          </div>

          <Link href="/admin/products/new">
            <Button size="lg">+ Add New Product</Button>
          </Link>
        </div>

        {/* Statistics */}
        <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-6">
            <p className="text-sm text-[#716D66]">Total Products</p>
            <p className="mt-2 text-3xl font-semibold text-[#33312F]">
              {products.length}
            </p>
          </div>

          <div className="rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-6">
            <p className="text-sm text-[#716D66]">Active Products</p>
            <p className="mt-2 text-3xl font-semibold text-[#45634A]">
              {activeCount}
            </p>
          </div>

          <div className="rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-6">
            <p className="text-sm text-[#716D66]">Low Stock</p>
            <p className="mt-2 text-3xl font-semibold text-[#A47732]">
              {lowStockProducts.length}
            </p>
            <p className="mt-1 text-xs text-[#8A857D]">
              1–{lowStockLimit} units remaining
            </p>
          </div>

          <div className="rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-6">
            <p className="text-sm text-[#716D66]">Out of Stock</p>
            <p className="mt-2 text-3xl font-semibold text-[#9B4940]">
              {outOfStockCount}
            </p>
          </div>
        </section>

        {/* Inventory Overview */}
        <section className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-6">
            <p className="text-sm text-[#716D66]">Total Inventory Units</p>
            <p className="mt-2 text-2xl font-semibold text-[#33312F]">
              {totalUnits}
            </p>
          </div>

          <div className="rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-6">
            <p className="text-sm text-[#716D66]">Inactive Products</p>
            <p className="mt-2 text-2xl font-semibold text-[#33312F]">
              {inactiveCount}
            </p>
          </div>
        </section>

        {/* Low Stock Alert */}
        {!isLoading && lowStockProducts.length > 0 && (
          <section className="mt-8 rounded-3xl border border-[#E8D5AD] bg-[#FFF8E9] p-6">
            <div className="flex items-start gap-3">
              <span className="text-2xl">⚠️</span>
              <div>
                <h2 className="font-semibold text-[#795C28]">
                  Low Stock Alert
                </h2>
                <p className="mt-1 text-sm text-[#8A7046]">
                  {lowStockProducts.length} product(s) have{" "}
                  {lowStockLimit} or fewer units remaining.
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {lowStockProducts.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => {
                    setSearchTerm(product.name);
                    setCategoryFilter("All");
                    setStatusFilter("Low Stock");
                  }}
                  className="rounded-full border border-[#E8D5AD] bg-white px-3 py-2 text-sm text-[#795C28] transition hover:bg-[#FFF1D2]"
                >
                  {product.name} · {product.stock} left
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Inventory */}
        <section className="mt-8 overflow-hidden rounded-3xl border border-[#E5DED3] bg-[#FFFCF7]">
          <div className="border-b border-[#E5DED3] px-6 py-5">
            <h2 className="text-lg font-semibold text-[#33312F]">
              Product Inventory
            </h2>
            <p className="mt-1 text-sm text-[#716D66]">
              Search, filter and manage your store products.
            </p>
          </div>

          {/* Search and Filters */}
          <div className="grid gap-4 border-b border-[#E5DED3] p-5 md:grid-cols-3">
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search products..."
              className="w-full rounded-xl border border-[#E5DED3] bg-white px-4 py-3 text-sm text-[#33312F] outline-none focus:border-[#6D5A8D]"
            />

            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="w-full rounded-xl border border-[#E5DED3] bg-white px-4 py-3 text-sm text-[#33312F] outline-none focus:border-[#6D5A8D]"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category === "All" ? "All Categories" : category}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="w-full rounded-xl border border-[#E5DED3] bg-white px-4 py-3 text-sm text-[#33312F] outline-none focus:border-[#6D5A8D]"
            >
              <option value="All">All Products</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>

            <div className="flex items-center justify-between md:col-span-3">
              <p className="text-sm text-[#716D66]">
                Showing {filteredProducts.length} of {products.length} products
              </p>

              {(searchTerm ||
                categoryFilter !== "All" ||
                statusFilter !== "All") && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-sm font-medium text-[#6D5A8D] hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          {/* Product List */}
          {isLoading ? (
            <p className="p-8 text-center text-[#716D66]">
              Loading products...
            </p>
          ) : products.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-lg font-medium text-[#33312F]">
                No products yet.
              </p>
              <p className="mt-2 text-sm text-[#716D66]">
                Add your first product to get started.
              </p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-lg font-medium text-[#33312F]">
                No matching products found.
              </p>
              <p className="mt-2 text-sm text-[#716D66]">
                Try changing your search or filters.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 text-sm font-medium text-[#6D5A8D] hover:underline"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E5DED3]">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex flex-col gap-5 p-5 md:flex-row md:items-center"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-24 w-24 rounded-2xl bg-[#F7F3EA] object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-[#33312F]">
                      {product.name}
                    </h3>
                    <p className="mt-1 text-sm text-[#716D66]">
                      {product.category}
                    </p>
                    <p className="mt-2 font-medium text-[#6D5A8D]">
                      ₹{product.price}
                    </p>
                  </div>

                  {/* Stock Status */}
                  <div className="min-w-[110px]">
                    <p className="text-xs text-[#716D66]">Stock</p>
                    <p className="mt-1 font-semibold text-[#33312F]">
                      {product.stock} units
                    </p>

                    {product.stock <= 0 ? (
                      <p className="mt-1 text-xs font-medium text-[#9B4940]">
                        Out of stock
                      </p>
                    ) : product.stock <= lowStockLimit ? (
                      <p className="mt-1 text-xs font-medium text-[#A47732]">
                        Low stock
                      </p>
                    ) : (
                      <p className="mt-1 text-xs text-[#45634A]">
                        In stock
                      </p>
                    )}
                  </div>

                  {/* Availability */}
                  <div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        product.stock <= 0
                          ? "bg-red-100 text-red-700"
                          : product.isActive
                            ? "bg-[#DCEBDD] text-[#426747]"
                            : "bg-[#F3D8C8] text-[#89543E]"
                      }`}
                    >
                      {product.stock <= 0
                        ? "Out of Stock"
                        : product.isActive
                          ? "Active"
                          : "Inactive"}
                    </span>
                  </div>

                  {/* Quick Stock Update */}
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      step="1"
                      aria-label={`New stock for ${product.name}`}
                      placeholder={String(product.stock)}
                      value={stockInputs[product.id] ?? ""}
                      onChange={(event) =>
                        setStockInputs((current) => ({
                          ...current,
                          [product.id]: event.target.value,
                        }))
                      }
                      className="w-24 rounded-xl border border-[#E5DED3] bg-white px-3 py-2 text-sm text-[#33312F] outline-none focus:border-[#6D5A8D]"
                    />

                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleStockUpdate(product)}
                      disabled={
                        isSaving === product.id ||
                        stockInputs[product.id] === undefined ||
                        stockInputs[product.id].trim() === ""
                      }
                    >
                      Update Stock
                    </Button>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/admin/products/${encodeURIComponent(product.id)}/edit`}
                    >
                      <Button size="sm" variant="secondary">
                        Edit
                      </Button>
                    </Link>

                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={isSaving === product.id}
                      onClick={() => toggleAvailability(product)}
                    >
                      {isSaving === product.id
                        ? "Saving..."
                        : product.isActive
                          ? "Deactivate"
                          : "Activate"}
                    </Button>

                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={isSaving === product.id}
                      onClick={() => handleDelete(product)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
