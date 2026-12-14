
import type { Order } from "@/types/order";

const ORDERS_STORAGE_KEY = "bloopit-orders";

export function getOrders(): Order[] {
  try {
    const savedOrders = localStorage.getItem(ORDERS_STORAGE_KEY);
    return savedOrders ? (JSON.parse(savedOrders) as Order[]) : [];
  } catch (error) {
    console.error("Failed to load orders:", error);
    return [];
  }
}

export function saveOrder(order: Order): void {
  const existingOrders = getOrders();
  const updatedOrders = [order, ...existingOrders];

  localStorage.setItem(
    ORDERS_STORAGE_KEY,
    JSON.stringify(updatedOrders)
  );
}

export function getOrderById(orderId: string): Order | undefined {
  const orders = getOrders();
  return orders.find((order) => order.id === orderId);
}

export function cancelOrder(
  orderId: string,
  reason: string
): Order | undefined {
  const orders = getOrders();

  const orderIndex = orders.findIndex(
    (order) => order.id === orderId
  );

  if (orderIndex === -1) return undefined;

  const order = orders[orderIndex];

  if (order.status !== "Placed") return undefined;

  const updatedOrder: Order = {
    ...order,
    status: "Cancelled",
    cancellationReason: reason,
  };

  orders[orderIndex] = updatedOrder;

  localStorage.setItem(
    ORDERS_STORAGE_KEY,
    JSON.stringify(orders)
  );

  return updatedOrder;
}

// Update order status from Admin Dashboard
export function updateOrderStatus(
  orderId: string,
  newStatus: Order["status"]
): Order | undefined {
  const orders = getOrders();

  const orderIndex = orders.findIndex(
    (order) => order.id === orderId
  );

  if (orderIndex === -1) return undefined;

  const order = orders[orderIndex];

  // Cancelled orders cannot be updated
  if (order.status === "Cancelled") return undefined;

  // Delivered orders cannot be moved backwards
  const statusFlow: Order["status"][] = [
    "Placed",
    "Processing",
    "Shipped",
    "Delivered",
  ];

  const currentIndex = statusFlow.indexOf(order.status);
  const newIndex = statusFlow.indexOf(newStatus);

  if (newIndex === -1 || newIndex < currentIndex) {
    return undefined;
  }

  const updatedOrder: Order = {
    ...order,
    status: newStatus,
  };

  orders[orderIndex] = updatedOrder;

  localStorage.setItem(
    ORDERS_STORAGE_KEY,
    JSON.stringify(orders)
  );

  return updatedOrder;
}
