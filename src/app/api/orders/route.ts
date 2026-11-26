import { NextResponse } from "next/server";
import { createOrder, getOrderByCheckoutKey, newOrderId, type Customer, type Order } from "@/lib/orders-store";
import { totals, vkPricing, type CartLine, type CustomConfig } from "@/lib/pricing";
import { assertCartLineInStock, getProduct } from "@/lib/products";
import { THEMES } from "@/lib/themes";

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

function parseCustomer(raw: any): Customer | string {
  const c: Customer = {
    name: clean(raw?.name, 80),
    phone: clean(raw?.phone, 15).replace(/[^\d]/g, "").replace(/^(91|0)(?=\d{10}$)/, ""),
    email: clean(raw?.email, 120),
    address: clean(raw?.address, 240),
    city: clean(raw?.city, 60),
    state: clean(raw?.state, 60),
    pincode: clean(raw?.pincode, 6),
  };
  if (c.name.length < 2) return "Enter your full name.";
  if (!/^[6-9]\d{9}$/.test(c.phone)) return "Enter a 10-digit mobile number.";
  if (c.email && !/^\S+@\S+\.\S+$/.test(c.email)) return "Check your email address.";
  if (c.address.length < 8) return "Enter your full delivery address.";
  if (!c.city || !c.state) return "Enter your city and state.";
  if (!/^\d{6}$/.test(c.pincode)) return "Enter a 6-digit pincode.";
  return c;
}

function parseLines(raw: any): CartLine[] | string {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 30) return "Your cart is empty.";
  const out: CartLine[] = [];
  for (const r of raw) {
    const qty = Math.max(1, Math.min(20, Math.floor(Number(r?.qty) || 1)));
    const key = clean(r?.key, 16) || Math.random().toString(36).slice(2, 10);
    if (r?.kind === "ready") {
      if (!getProduct(r.slug)) return "A calendar in your cart is no longer available.";
      const stockErr = assertCartLineInStock({ kind: "ready", slug: r.slug });
      if (stockErr) return stockErr;
      out.push({ key, kind: "ready", slug: r.slug, qty });
    } else if (r?.kind === "vk-edition") {
      if (r.size !== "large" && r.size !== "small") return "Select a valid VK Edition size.";
      const size = r.size as "large" | "small";
      if (r.finish !== "matte" && r.finish !== "glossy") return "Select a valid finish.";
      const current = vkPricing().prices[size];
      out.push({ key, kind: "vk-edition", size, finish: r.finish, qty, unit_price: current.price, regular_price: current.regular });
    } else if (r?.kind === "custom") {
      const stockErr = assertCartLineInStock({ kind: "custom" });
      if (stockErr) return stockErr;
      const c = r.config ?? {};
      const config: CustomConfig = {
        size: c.size === "desk" ? "desk" : "wall",
        themeId: THEMES.some((t) => t.id === c.themeId) ? c.themeId : THEMES[0].id,
        startMonth: Math.max(0, Math.min(11, Math.floor(Number(c.startMonth) || 0))),
        title: clean(c.title, 26),
        subtitle: clean(c.subtitle, 40),
        finish: c.finish === "soft" ? "soft" : "matte",
        notes: clean(c.notes, 400),
      };
      if (!config.title) return "Add a cover title to your personalised calendar.";
      out.push({ key, kind: "custom", config, qty });
    } else {
      return "Invalid item in cart.";
    }
  }
  return out;
}

export async function POST(req: Request) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const customer = parseCustomer(body.customer);
  if (typeof customer === "string") return NextResponse.json({ error: customer }, { status: 400 });
  const items = parseLines(body.items);
  if (typeof items === "string") return NextResponse.json({ error: items }, { status: 400 });
  const isVk = items.some((line) => line.kind === "vk-edition");
  const method = body.paymentMethod === "cod" ? "cod" : "online";
  const checkoutKey = clean(body.checkoutKey, 80);
  if (!/^[A-Za-z0-9-]{16,80}$/.test(checkoutKey)) return NextResponse.json({ error: "Invalid checkout reference. Refresh and try again." }, { status: 400 });
  const duplicate = await getOrderByCheckoutKey(checkoutKey);
  if (duplicate) return NextResponse.json({ id: duplicate.id, total: duplicate.total, amountDueNow: duplicate.payment_method === "cod" && duplicate.booking_amount ? duplicate.booking_amount : duplicate.total });

  // Prices are always recalculated here, never trusted from the browser.
  const t = totals(items, method);
  const bookingAmount = isVk && method === "cod" ? t.bookingAmount : 0;
  if (isVk && method === "cod" && bookingAmount > t.total) return NextResponse.json({ error: "COD booking amount exceeds the order total." }, { status: 400 });
  const vkDiscount = items.reduce((sum, line) => line.kind === "vk-edition" ? sum + (((line.regular_price ?? 0) - (line.unit_price ?? 0)) * line.qty) : sum, 0);
  const amountDueNow = isVk && method === "cod" ? bookingAmount : t.total;
  const order: Order = {
    id: newOrderId(),
    checkout_key: checkoutKey,
    created_at: new Date().toISOString(),
    status: "placed",
    payment_method: method,
    payment_status: "pending",
    razorpay_order_id: null,
    razorpay_payment_id: null,
    customer,
    items,
    subtotal: t.subtotal,
    shipping: t.shipping,
    cod_fee: t.codFee,
    total: t.total,
    booking_amount: bookingAmount,
    remaining_cod: isVk && method === "cod" ? t.total - bookingAmount : 0,
    preorder_discount: vkDiscount,
    dispatch_status: "not_dispatched",
    cancellation: null,
    refund_history: [],
    courier: null,
    tracking_number: null,
  };

  try {
    const result = await createOrder(order);
    if (result === "duplicate") {
      const existing = await getOrderByCheckoutKey(checkoutKey);
      if (existing) return NextResponse.json({ id: existing.id, total: existing.total, amountDueNow: existing.payment_method === "cod" && existing.booking_amount ? existing.booking_amount : existing.total });
      return NextResponse.json({ error: "This checkout is already being processed. Please refresh." }, { status: 409 });
    }
  } catch (e) {
    console.error("createOrder failed", e);
    return NextResponse.json({ error: "We could not save your order. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ id: order.id, total: order.total, amountDueNow });
}
