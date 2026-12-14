
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  getOrders,
  updateOrderStatus,
} from "@/lib/orders";
import RevenueAnalytics from "@/components/admin/RevenueAnalytics";
import type { Order } from "@/types/order";

const STATUS_FLOW: Order["status"][] = [
  "Placed",
  "Processing",
  "Shipped",
  "Delivered",
];

const FILTER_STATUSES = [
  "All",
  "Placed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
] as const;

type StatusFilter = (typeof FILTER_STATUSES)[number];

type DateRange =
  | "All Time"
  | "Today"
  | "Last 7 Days"
  | "Last 30 Days"
  | "This Month";

const DATE_RANGES: DateRange[] = [
  "All Time",
  "Today",
  "Last 7 Days",
  "Last 30 Days",
  "This Month",
];

const quickLinks = [
  {
    title: "Manage Products",
    description: "View, edit and manage your store products.",
    icon: "🛍️",
    href: "/admin/products",
    color: "bg-[#E8DDF5]",
  },
  {
    title: "Add New Product",
    description: "Add a new 3D printed product to your store.",
    icon: "＋",
    href: "/admin/products/new",
    color: "bg-[#DCEBDD]",
  },
  {
    title: "Store Settings",
    description: "Manage store details, shipping and inventory.",
    icon: "⚙️",
    href: "/admin/settings",
    color: "bg-[#D9E8F5]",
  },
  {
    title: "Manage Orders",
    description: "Review customer orders and update their status.",
    icon: "📦",
    href: "#order-management",
    color: "bg-[#F3E8CB]",
  },
];

export default function AdminDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("All");
  const [dateRange, setDateRange] =
    useState<DateRange>("All Time");

  useEffect(() => {
    const savedOrders = getOrders();

    savedOrders.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    );

    setOrders(savedOrders);
    setIsLoading(false);
  }, []);

  const handleStatusChange = (
    orderId: string,
    newStatus: Order["status"]
  ) => {
    const updatedOrder = updateOrderStatus(orderId, newStatus);

    if (!updatedOrder) {
      window.alert("Unable to update this order status.");
      return;
    }

    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === orderId ? updatedOrder : order
      )
    );
  };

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

  // Apply date range to orders
  const dateFilteredOrders = useMemo(() => {
    if (dateRange === "All Time") {
      return orders;
    }

    const now = new Date();
    const startDate = new Date(now);

    startDate.setHours(0, 0, 0, 0);

    if (dateRange === "Last 7 Days") {
      startDate.setDate(startDate.getDate() - 6);
    }

    if (dateRange === "Last 30 Days") {
      startDate.setDate(startDate.getDate() - 29);
    }

    if (dateRange === "This Month") {
      startDate.setDate(1);
    }

    return orders.filter((order) => {
      const orderDate = new Date(order.createdAt);

      return (
        !Number.isNaN(orderDate.getTime()) &&
        orderDate >= startDate &&
        orderDate <= now
      );
    });
  }, [orders, dateRange]);

  // Export date-filtered orders as CSV
  const handleExportOrders = () => {
    if (dateFilteredOrders.length === 0) {
      window.alert(
        "No orders available to export for this date range."
      );
      return;
    }

    const headers = [
      "Order ID",
      "Date",
      "Customer Name",
      "Email",
      "Phone",
      "Address",
      "Products",
      "Subtotal",
      "Shipping",
      "Total",
      "Payment Method",
      "Status",
    ];

    const escapeCSV = (value: string | number) => {
      let text = String(value ?? "");

      if (/^[=+\-@\t\r]/.test(text)) {
        text = `'${text}`;
      }

      return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = dateFilteredOrders.map((order) => {
      const customer = order.shippingDetails;

      const address = [
        customer.address,
        customer.landmark,
        customer.city,
        customer.state,
        customer.pincode,
      ]
        .filter(Boolean)
        .join(", ");

      const products = order.items
        .map(
          (item) => `${item.name} x ${item.quantity}`
        )
        .join("; ");

      return [
        order.id,
        formatDate(order.createdAt),
        `${customer.firstName} ${customer.lastName}`,
        customer.email,
        customer.phone,
        address,
        products,
        order.subtotal,
        order.shipping,
        order.total,
        order.paymentMethod,
        order.status,
      ]
        .map(escapeCSV)
        .join(",");
    });

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows,
    ].join("\r\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `bloopit-orders-${dateRange
      .toLowerCase()
      .replace(/\s+/g, "-")}-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  const totalRevenue = dateFilteredOrders
    .filter((order) => order.status !== "Cancelled")
    .reduce((total, order) => total + order.total, 0);

  const placedOrders = dateFilteredOrders.filter(
    (order) => order.status === "Placed"
  ).length;

  const deliveredOrders = dateFilteredOrders.filter(
    (order) => order.status === "Delivered"
  ).length;

  const cancelledOrders = dateFilteredOrders.filter(
    (order) => order.status === "Cancelled"
  ).length;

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

  const filteredOrders = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return dateFilteredOrders.filter((order) => {
      const customerName =
        `${order.shippingDetails.firstName} ${order.shippingDetails.lastName}`;

      const matchesSearch =
        !query ||
        order.id.toLowerCase().includes(query) ||
        customerName.toLowerCase().includes(query) ||
        order.shippingDetails.email.toLowerCase().includes(query) ||
        order.shippingDetails.phone.includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        order.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [dateFilteredOrders, searchTerm, statusFilter]);

  const stats = [
    {
      label: "Total Orders",
      value: dateFilteredOrders.length,
      icon: "📦",
      color: "bg-[#E8DDF5]",
    },
    {
      label: "Revenue",
      value: formatPrice(totalRevenue),
      icon: "₹",
      color: "bg-[#DCEBDD]",
    },
    {
      label: "Pending Orders",
      value: placedOrders,
      icon: "🕒",
      color: "bg-[#F3E8CB]",
    },
    {
      label: "Delivered",
      value: deliveredOrders,
      icon: "✓",
      color: "bg-[#D9E8F5]",
    },
  ];

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setDateRange("All Time");
  };

  return (
    <main className="min-h-screen bg-[#F7F3EA] px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/"
              className="text-sm text-[#716D66] hover:text-[#6D5A8D]"
            >
              ← Back to Store
            </Link>

            <p className="mt-8 text-sm font-medium uppercase tracking-[0.2em] text-[#8B78AA]">
              Bloopit Management
            </p>

            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#33312F]">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-[#716D66]">
              A little overview of your store.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5DED3] bg-[#FFFCF7] px-5 py-3">
            <p className="text-xs uppercase tracking-wider text-[#8A857D]">
              Store status
            </p>
            <p className="mt-1 font-medium text-[#45634A]">
              ● Demo Dashboard
            </p>
          </div>
        </div>

        {/* Quick Navigation */}
        <section className="mt-10">
          <div className="mb-5">
            <h2 className="text-xl font-semibold text-[#33312F]">
              Quick Access
            </h2>
            <p className="mt-1 text-sm text-[#716D66]">
              Everything you need to manage your store.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {quickLinks.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="group rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-6 transition duration-200 hover:-translate-y-1 hover:border-[#CFC1DF] hover:shadow-md"
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl text-xl ${item.color}`}
                >
                  {item.icon}
                </div>

                <h3 className="mt-5 font-semibold text-[#33312F]">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-[#716D66]">
                  {item.description}
                </p>

                <p className="mt-4 text-sm font-medium text-[#6D5A8D] transition group-hover:translate-x-1">
                  Open section →
                </p>
              </Link>
            ))}
          </div>
        </section>

        {isLoading ? (
          <div className="mt-10 rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-10 text-center text-[#716D66]">
            Loading dashboard...
          </div>
        ) : (
          <>
            {/* Statistics */}
            <section className="mt-10">
              <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-semibold text-[#33312F]">
                    Store Overview
                  </h2>
                  <p className="mt-1 text-sm text-[#716D66]">
                    Statistics for {dateRange.toLowerCase()}.
                  </p>
                </div>

                <select
                  value={dateRange}
                  onChange={(event) =>
                    setDateRange(event.target.value as DateRange)
                  }
                  className="rounded-xl border border-[#E5DED3] bg-[#FFFCF7] px-4 py-3 text-sm text-[#33312F] outline-none focus:border-[#8B78AA]"
                >
                  {DATE_RANGES.map((range) => (
                    <option key={range} value={range}>
                      {range}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-6"
                  >
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl text-xl ${stat.color}`}
                    >
                      {stat.icon}
                    </div>

                    <p className="mt-5 text-sm text-[#716D66]">
                      {stat.label}
                    </p>

                    <h2 className="mt-1 break-words text-2xl font-semibold text-[#33312F]">
                      {stat.value}
                    </h2>
                  </div>
                ))}
              </div>
            </section>

            {/* Revenue Analytics */}
            <RevenueAnalytics orders={dateFilteredOrders} />

            {/* Orders Management */}
            <section
              id="order-management"
              className="mt-10 scroll-mt-8 overflow-hidden rounded-3xl border border-[#E5DED3] bg-[#FFFCF7]"
            >
              <div className="flex flex-col justify-between gap-4 border-b border-[#E5DED3] p-6 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-semibold text-[#33312F]">
                    Order Management
                  </h2>

                  <p className="mt-1 text-sm text-[#716D66]">
                    Search, filter and manage customer purchases.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/orders"
                    className="text-sm font-medium text-[#6D5A8D] hover:underline"
                  >
                    View customer orders →
                  </Link>

                  <button
                    type="button"
                    onClick={handleExportOrders}
                    disabled={dateFilteredOrders.length === 0}
                    className="rounded-xl bg-[#6D5A8D] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#594775] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    ↓ Export Orders CSV
                  </button>
                </div>
              </div>

              {/* Search and Filters */}
              <div className="grid gap-4 border-b border-[#E5DED3] p-6 md:grid-cols-[1fr_200px_200px_auto]">
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) =>
                    setSearchTerm(event.target.value)
                  }
                  placeholder="Search order ID, customer, email or phone..."
                  className="w-full rounded-xl border border-[#E5DED3] bg-white px-4 py-3 text-sm text-[#33312F] outline-none transition focus:border-[#8B78AA]"
                />

                <select
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(
                      event.target.value as StatusFilter
                    )
                  }
                  className="rounded-xl border border-[#E5DED3] bg-white px-4 py-3 text-sm text-[#33312F] outline-none focus:border-[#8B78AA]"
                >
                  {FILTER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status === "All" ? "All Statuses" : status}
                    </option>
                  ))}
                </select>

                <select
                  value={dateRange}
                  onChange={(event) =>
                    setDateRange(event.target.value as DateRange)
                  }
                  className="rounded-xl border border-[#E5DED3] bg-white px-4 py-3 text-sm text-[#33312F] outline-none focus:border-[#8B78AA]"
                >
                  {DATE_RANGES.map((range) => (
                    <option key={range} value={range}>
                      {range}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-xl border border-[#E5DED3] px-5 py-3 text-sm font-medium text-[#716D66] transition hover:bg-[#F7F3EA]"
                >
                  Clear Filters
                </button>
              </div>

              {/* Results Count */}
              <div className="px-6 py-4">
                <p className="text-sm text-[#716D66]">
                  Showing{" "}
                  <span className="font-semibold text-[#33312F]">
                    {filteredOrders.length}
                  </span>{" "}
                  of {dateFilteredOrders.length} orders in this date range
                </p>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <p className="text-4xl">📦</p>

                  <h3 className="mt-4 text-lg font-semibold text-[#33312F]">
                    No orders found
                  </h3>

                  <p className="mt-2 text-sm text-[#716D66]">
                    Try changing your search or filters.
                  </p>

                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-5 text-sm font-medium text-[#6D5A8D] hover:underline"
                  >
                    Clear all filters
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[950px] text-left">
                    <thead className="bg-[#F7F3EA] text-xs uppercase tracking-wider text-[#8A857D]">
                      <tr>
                        <th className="px-6 py-4 font-medium">
                          Order ID
                        </th>
                        <th className="px-6 py-4 font-medium">
                          Customer
                        </th>
                        <th className="px-6 py-4 font-medium">
                          Date
                        </th>
                        <th className="px-6 py-4 font-medium">
                          Amount
                        </th>
                        <th className="px-6 py-4 font-medium">
                          Status
                        </th>
                        <th className="px-6 py-4 font-medium">
                          Update Status
                        </th>
                        <th className="px-6 py-4 font-medium">
                          Action
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#E5DED3]">
                      {filteredOrders.map((order) => {
                        const currentStatusIndex =
                          STATUS_FLOW.indexOf(order.status);

                        const canUpdate =
                          currentStatusIndex !== -1 &&
                          currentStatusIndex <
                            STATUS_FLOW.length - 1;

                        return (
                          <tr
                            key={order.id}
                            className="transition hover:bg-[#F7F3EA]/60"
                          >
                            <td className="px-6 py-5">
                              <span className="font-medium text-[#33312F]">
                                {order.id}
                              </span>
                            </td>

                            <td className="px-6 py-5">
                              <p className="font-medium text-[#33312F]">
                                {order.shippingDetails.firstName}{" "}
                                {order.shippingDetails.lastName}
                              </p>

                              <p className="mt-1 text-xs text-[#8A857D]">
                                {order.shippingDetails.email}
                              </p>

                              <p className="mt-1 text-xs text-[#8A857D]">
                                {order.shippingDetails.phone}
                              </p>
                            </td>

                            <td className="px-6 py-5 text-sm text-[#716D66]">
                              {formatDate(order.createdAt)}
                            </td>

                            <td className="px-6 py-5 font-medium text-[#33312F]">
                              {formatPrice(order.total)}
                            </td>

                            <td className="px-6 py-5">
                              <span
                                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${getStatusStyle(
                                  order.status
                                )}`}
                              >
                                {order.status}
                              </span>
                            </td>

                            <td className="px-6 py-5">
                              {canUpdate ? (
                                <select
                                  value={order.status}
                                  onChange={(event) =>
                                    handleStatusChange(
                                      order.id,
                                      event.target.value as Order["status"]
                                    )
                                  }
                                  className="rounded-xl border border-[#E5DED3] bg-[#F7F3EA] px-3 py-2 text-sm text-[#33312F] outline-none focus:border-[#8B78AA]"
                                >
                                  {STATUS_FLOW.map((status, index) => (
                                    <option
                                      key={status}
                                      value={status}
                                      disabled={index < currentStatusIndex}
                                    >
                                      {status}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <span className="text-sm text-[#8A857D]">
                                  {order.status === "Delivered"
                                    ? "Completed"
                                    : "Not editable"}
                                </span>
                              )}
                            </td>

                            <td className="px-6 py-5">
                              <Link
                                href={`/orders/${encodeURIComponent(order.id)}`}
                                className="whitespace-nowrap text-sm font-medium text-[#6D5A8D] hover:underline"
                              >
                                View →
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Additional Overview */}
            <section className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-6">
                <p className="text-sm text-[#716D66]">
                  Cancelled Orders
                </p>

                <h3 className="mt-2 text-3xl font-semibold text-[#9B4940]">
                  {cancelledOrders}
                </h3>
              </div>

              <div className="rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-6">
                <p className="text-sm text-[#716D66]">
                  Average Order Value
                </p>

                <h3 className="mt-2 text-3xl font-semibold text-[#33312F]">
                  {formatPrice(
                    dateFilteredOrders.length > 0
                      ? totalRevenue /
                          Math.max(
                            dateFilteredOrders.filter(
                              (order) => order.status !== "Cancelled"
                            ).length,
                            1
                          )
                      : 0
                  )}
                </h3>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
