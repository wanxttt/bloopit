
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { getOrders } from "@/lib/orders";
import type { Order } from "@/types/order";

type OrderFilter =
  | "All"
  | "Placed"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] =
    useState<OrderFilter>("All");

  useEffect(() => {
    const savedOrders = getOrders();

    // Latest orders first
    savedOrders.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    );

    setOrders(savedOrders);
    setIsLoading(false);
  }, []);

  const filteredOrders = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesSearch =
        order.id.toLowerCase().includes(query);

      const matchesStatus =
        selectedFilter === "All" ||
        order.status === selectedFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, searchQuery, selectedFilter]);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const getStatusStyle = (status: Order["status"]) => {
    switch (status) {
      case "Placed":
        return "bg-[#DCEBDD] text-[#45634A]";
      case "Processing":
        return "bg-[#F3E8CB] text-[#8A6728]";
      case "Shipped":
        return "bg-[#D9E8F5] text-[#456783]";
      case "Delivered":
        return "bg-[#E8DDF5] text-[#6D5A8D]";
      case "Cancelled":
        return "bg-[#F5DEDA] text-[#9B4940]";
      default:
        return "bg-[#F0EBE3] text-[#716D66]";
    }
  };

  const filters: OrderFilter[] = [
    "All",
    "Placed",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
  ];

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedFilter("All");
  };

  return (
    <main className="min-h-screen bg-[#F7F3EA] px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="text-sm text-[#716D66] transition hover:text-[#6D5A8D]"
        >
          ← Back to Bloopit
        </Link>

        <div className="mb-8 mt-10">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-[#8B78AA]">
            Your account
          </p>

          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#33312F]">
            My Orders
          </h1>

          <p className="mt-3 text-[#716D66]">
            All your lovely little purchases, in one place.
          </p>
        </div>

        {isLoading ? (
          <div className="rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-10 text-center text-[#716D66]">
            Loading your orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] px-6 py-16 text-center">
            <div className="text-5xl">📦</div>

            <h2 className="mt-5 text-2xl font-semibold text-[#33312F]">
              No orders yet!
            </h2>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#716D66]">
              Your next favourite little thing might be waiting for you.
            </p>

            <Link href="/" className="mt-7 inline-block">
              <Button variant="primary" size="lg">
                Explore the collection
              </Button>
            </Link>
          </div>
        ) : (
          <>
            {/* Search and Filters */}
            <section className="mb-7 rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-5 sm:p-6">
              <label
                htmlFor="order-search"
                className="mb-2 block text-sm font-medium text-[#33312F]"
              >
                Search your orders
              </label>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A857D]">
                  🔍
                </span>

                <input
                  id="order-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Enter your Order ID..."
                  className="w-full rounded-2xl border border-[#E5DED3] bg-[#F7F3EA] py-3 pl-11 pr-4 text-sm text-[#33312F] outline-none transition placeholder:text-[#A39C92] focus:border-[#8B78AA] focus:ring-2 focus:ring-[#E8DDF5]"
                />
              </div>

              <div className="mt-5">
                <p className="mb-3 text-sm font-medium text-[#33312F]">
                  Filter by status
                </p>

                <div className="flex flex-wrap gap-2">
                  {filters.map((filter) => {
                    const isActive =
                      selectedFilter === filter;

                    return (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => setSelectedFilter(filter)}
                        className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                          isActive
                            ? "border-[#6D5A8D] bg-[#6D5A8D] text-white"
                            : "border-[#E5DED3] bg-white text-[#716D66] hover:border-[#8B78AA] hover:text-[#6D5A8D]"
                        }`}
                      >
                        {filter}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5DED3] pt-4">
                <p className="text-sm text-[#716D66]">
                  Showing{" "}
                  <span className="font-semibold text-[#33312F]">
                    {filteredOrders.length}
                  </span>{" "}
                  of {orders.length} orders
                </p>

                {(searchQuery || selectedFilter !== "All") && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-sm font-medium text-[#6D5A8D] hover:underline"
                  >
                    Clear filters ✕
                  </button>
                )}
              </div>
            </section>

            {/* Order List */}
            {filteredOrders.length === 0 ? (
              <div className="rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] px-6 py-14 text-center">
                <div className="text-4xl">🔎</div>

                <h2 className="mt-4 text-xl font-semibold text-[#33312F]">
                  No matching orders found
                </h2>

                <p className="mt-2 text-sm text-[#716D66]">
                  Try another Order ID or change the status filter.
                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 font-medium text-[#6D5A8D] hover:underline"
                >
                  Clear search and filters
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {filteredOrders.map((order) => (
                  <article
                    key={order.id}
                    className="rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-5 sm:p-7"
                  >
                    {/* Order Header */}
                    <div className="flex flex-col justify-between gap-4 border-b border-[#E5DED3] pb-5 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-[#8A857D]">
                          Order ID
                        </p>

                        <p className="mt-1 break-all font-semibold text-[#33312F]">
                          {order.id}
                        </p>

                        <p className="mt-2 text-sm text-[#716D66]">
                          Placed on {formatDate(order.createdAt)}
                        </p>
                      </div>

                      <span
                        className={`w-fit rounded-full px-4 py-2 text-sm font-medium ${getStatusStyle(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </div>

                    {/* Products */}
                    <div className="space-y-4 py-5">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-4"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-16 w-16 rounded-2xl bg-[#F7F3EA] object-cover"
                          />

                          <div className="min-w-0 flex-1">
                            <h3 className="font-medium text-[#33312F]">
                              {item.name}
                            </h3>

                            <p className="mt-1 text-sm text-[#716D66]">
                              Qty: {item.quantity}
                            </p>
                          </div>

                          <p className="shrink-0 font-medium text-[#33312F]">
                            {formatPrice(item.price * item.quantity)}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Cancellation Reason */}
                    {order.status === "Cancelled" &&
                      order.cancellationReason && (
                        <div className="mb-5 rounded-2xl bg-[#F8EDEA] p-4">
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#9B4940]">
                            Cancellation reason
                          </p>

                          <p className="mt-2 text-sm text-[#716D66]">
                            {order.cancellationReason}
                          </p>
                        </div>
                      )}

                    {/* Order Footer */}
                    <div className="flex flex-col gap-4 border-t border-[#E5DED3] pt-5 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm text-[#716D66]">
                          Payment: {order.paymentMethod}
                        </p>

                        <p className="mt-1 text-lg font-semibold text-[#33312F]">
                          Total: {formatPrice(order.total)}
                        </p>
                      </div>

                      <Link
                        href={`/orders/${encodeURIComponent(order.id)}`}
                        className="inline-flex items-center justify-center rounded-full bg-[#6D5A8D] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#5B4979]"
                      >
                        View Details →
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        <div className="mt-10 text-center">
          <Link
            href="/"
            className="text-sm font-medium text-[#6D5A8D] hover:underline"
          >
            Continue shopping →
          </Link>
        </div>
      </div>
    </main>
  );
}
