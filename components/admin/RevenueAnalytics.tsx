
"use client";

import { useMemo, useState } from "react";
import type { Order } from "@/types/order";

type ViewMode = "Daily Revenue" | "Monthly Revenue" | "Orders Trend";

interface Props {
  orders: Order[];
}

export default function RevenueAnalytics({ orders }: Props) {
  const [view, setView] = useState<ViewMode>("Daily Revenue");

  const chartData = useMemo(() => {
    const now = new Date();
    const data: {
      label: string;
      revenue: number;
      orders: number;
    }[] = [];

    if (view === "Monthly Revenue") {
      for (let i = 5; i >= 0; i--) {
        const date = new Date(
          now.getFullYear(),
          now.getMonth() - i,
          1
        );

        const year = date.getFullYear();
        const month = date.getMonth();

        const matching = orders.filter((order) => {
          const orderDate = new Date(order.createdAt);

          return (
            order.status !== "Cancelled" &&
            orderDate.getFullYear() === year &&
            orderDate.getMonth() === month
          );
        });

        data.push({
          label: date.toLocaleDateString("en-IN", {
            month: "short",
          }),
          revenue: matching.reduce(
            (sum, order) => sum + order.total,
            0
          ),
          orders: matching.length,
        });
      }
    } else {
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(now.getDate() - i);
        date.setHours(0, 0, 0, 0);

        const nextDate = new Date(date);
        nextDate.setDate(date.getDate() + 1);

        const matching = orders.filter((order) => {
          const orderDate = new Date(order.createdAt);

          return (
            orderDate >= date &&
            orderDate < nextDate &&
            (view === "Orders Trend" ||
              order.status !== "Cancelled")
          );
        });

        data.push({
          label: date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
          }),
          revenue:
            view === "Orders Trend"
              ? matching.length
              : matching.reduce(
                  (sum, order) => sum + order.total,
                  0
                ),
          orders: matching.length,
        });
      }
    }

    return data;
  }, [orders, view]);

  const maxValue = Math.max(
    ...chartData.map((item) => item.revenue),
    1
  );

  const total = chartData.reduce(
    (sum, item) => sum + item.revenue,
    0
  );

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);

  const isOrders = view === "Orders Trend";

  return (
    <section className="mt-10 rounded-3xl border border-[#E5DED3] bg-[#FFFCF7] p-6 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold text-[#33312F]">
            Performance Analytics
          </h2>
          <p className="mt-1 text-sm text-[#716D66]">
            Track your store revenue and order activity.
          </p>
        </div>

        <select
          value={view}
          onChange={(event) =>
            setView(event.target.value as ViewMode)
          }
          className="rounded-xl border border-[#E5DED3] bg-white px-4 py-3 text-sm text-[#33312F] outline-none focus:border-[#8B78AA]"
        >
          <option>Daily Revenue</option>
          <option>Monthly Revenue</option>
          <option>Orders Trend</option>
        </select>
      </div>

      <div className="mt-7 rounded-2xl bg-[#F7F3EA] p-5">
        <p className="text-sm text-[#716D66]">
          {view === "Monthly Revenue"
            ? "Revenue across the last 6 months"
            : view === "Orders Trend"
              ? "Orders received in the last 7 days"
              : "Revenue across the last 7 days"}
        </p>

        <h3 className="mt-2 text-3xl font-semibold text-[#33312F]">
          {isOrders
            ? `${total} Orders`
            : formatPrice(total)}
        </h3>
      </div>

      <div className="mt-8 flex h-64 items-end gap-3 sm:gap-5">
        {chartData.map((item) => {
          const height = Math.max(
            (item.revenue / maxValue) * 100,
            item.revenue > 0 ? 5 : 0
          );

          return (
            <div
              key={item.label}
              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
            >
              <span className="mb-2 text-center text-[10px] font-medium text-[#716D66] sm:text-xs">
                {isOrders
                  ? item.orders
                  : item.revenue > 0
                    ? formatPrice(item.revenue)
                    : "—"}
              </span>

              <div className="flex h-[75%] w-full items-end justify-center">
                <div
                  title={
                    isOrders
                      ? `${item.orders} orders`
                      : formatPrice(item.revenue)
                  }
                  className="w-full max-w-12 rounded-t-xl bg-[#8B78AA] transition-all duration-300 hover:bg-[#6D5A8D]"
                  style={{ height: `${height}%` }}
                />
              </div>

              <span className="mt-3 whitespace-nowrap text-[10px] text-[#716D66] sm:text-xs">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex items-center gap-2 text-xs text-[#8A857D]">
        <span className="h-2.5 w-2.5 rounded-sm bg-[#8B78AA]" />
        {isOrders ? "Number of orders" : "Revenue"}
      </div>
    </section>
  );
}
