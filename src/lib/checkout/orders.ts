import type { Order } from "@/lib/checkout/types";

/**
 * Process memory, for the demo only. A restart clears it.
 * Replace save/get/mark with your database before taking real orders.
 */
const orders = new Map<string, Order>();

export function saveOrder(order: Order) {
  orders.set(order.id, order);
  return order;
}

export function getOrder(id: string) {
  return orders.get(id) ?? null;
}

export function markOrderPaid(id: string, providerRef: string) {
  const current = orders.get(id);
  if (!current) return null;
  const next: Order = { ...current, status: "paid", providerRef };
  orders.set(id, next);
  return next;
}

export function createOrderId() {
  return `ord_${crypto.randomUUID().replaceAll("-", "").slice(0, 10)}`;
}
