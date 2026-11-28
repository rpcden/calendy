import { lineUnitPrice, VK_CANCELLATION_PER_CALENDAR, type CartLine } from "./pricing";

type VkLine = Extract<CartLine, { kind: "vk-edition" }>;

/** The order fields a cancellation quote depends on. Contains no customer details. */
export type CancellableOrder = {
  payment_method: "cod" | "online";
  payment_status: "pending" | "paid" | "failed";
  items: CartLine[];
  total: number;
  booking_amount?: number;
  remaining_cod?: number;
};

export const vkLines = (items: CartLine[]) => items.filter((line): line is VkLine => line.kind === "vk-edition");

/**
 * Used by both the cancellation form and the API, so the estimate always matches the record.
 *
 * Refund = what was paid for the cancelled calendars, minus the charge per cancelled calendar.
 * Delivery is refunded only when the whole order is cancelled. With no confirmed payment,
 * nothing is charged and nothing is refunded.
 */
export function quoteCancellation(order: CancellableOrder, quantity: number, lineKey?: string) {
  const lines = vkLines(order.items);
  const vkQty = lines.reduce((sum, line) => sum + line.qty, 0);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > vkQty) return { error: "Enter a valid cancellation quantity." } as const;

  let line: VkLine | undefined;
  if (lineKey) {
    line = lines.find((entry) => entry.key === lineKey);
    if (!line || quantity > line.qty) return { error: "Enter a valid cancellation quantity." } as const;
  } else if (quantity < vkQty) {
    // Sizes are priced differently, so a partial cancellation must say which calendar.
    if (lines.length > 1) return { error: "Choose which calendar to cancel." } as const;
    line = lines[0];
  }

  const allVk = quantity === vkQty;
  const wholeOrder = allVk && order.items.length === lines.length;
  const value = allVk
    ? lines.reduce((sum, entry) => sum + lineUnitPrice(entry) * entry.qty, 0)
    : lineUnitPrice(line!) * quantity;
  const cod = order.payment_method === "cod";
  const bookingForCancelled = cod ? ((order.booking_amount ?? 0) / vkQty) * quantity : 0;

  const paymentConfirmed = order.payment_status === "paid";
  // A partly cancelled unpaid order could never be paid, so it is cancelled as a whole.
  if (!paymentConfirmed && !allVk) return { error: "No payment is confirmed on this order, so only the whole order can be cancelled. You can then place a new one." } as const;
  let paid = 0;
  if (paymentConfirmed) {
    if (wholeOrder) paid = cod ? order.booking_amount ?? 0 : order.total;
    else paid = cod ? bookingForCancelled : value;
  }
  const charge = paymentConfirmed ? quantity * VK_CANCELLATION_PER_CALENDAR : 0;
  const refund = Math.max(0, paid - charge);
  const remainingCod = cod && !wholeOrder ? Math.max(0, (order.remaining_cod ?? 0) - (value - bookingForCancelled)) : 0;

  return { quantity, lineKey: line?.key, wholeOrder, paymentConfirmed, paid, charge, refund, remainingCod };
}
