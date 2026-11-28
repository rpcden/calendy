import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";
import { createClient } from "@supabase/supabase-js";
import type { CartLine } from "./pricing";

export type OrderStatus = "placed" | "confirmed" | "printing" | "shipped" | "delivered" | "cancelled";

export type Customer = {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
};

export type Order = {
  id: string;
  checkout_key?: string | null;
  created_at: string;
  status: OrderStatus;
  payment_method: "cod" | "online";
  payment_status: "pending" | "paid" | "failed";
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  customer: Customer;
  items: CartLine[];
  subtotal: number;
  shipping: number;
  cod_fee: number;
  total: number;
  booking_amount?: number;
  remaining_cod?: number;
  preorder_discount?: number;
  dispatch_status?: string;
  cancellation?: { quantity: number; charge: number; refund: number; status: "requested" | "approved" | "refund_processing" | "refunded" | "rejected"; line_key?: string; payment_confirmed?: boolean; remaining_cod?: number } | null;
  refund_history?: { id: string; amount: number; status: string; transaction_id: string | null; created_at: string }[];
  courier: string | null;
  tracking_number: string | null;
};

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export function newOrderId() {
  const bytes = randomBytes(10);
  return "CAL-" + Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

function supabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

// Local fallback so the shop works before Supabase is connected. Not for production hosting.
const FILE = path.join(process.cwd(), ".data", "orders.json");

async function readFileStore(): Promise<Record<string, Order>> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    return {};
  }
}

async function writeFileStore(data: Record<string, Order>) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(data, null, 2));
}

export async function createOrder(order: Order) {
  const db = supabase();
  if (db) {
    const { error } = await db.from("orders").insert(order);
    if (error) throw new Error(error.message);
    return;
  }
  const all = await readFileStore();
  if (order.checkout_key && Object.values(all).some((entry) => entry.checkout_key === order.checkout_key)) return "duplicate" as const;
  all[order.id] = order;
  await writeFileStore(all);
  return "created" as const;
}

export async function getOrderByCheckoutKey(key: string): Promise<Order | null> {
  const db = supabase();
  if (db) {
    const { data, error } = await db.from("orders").select("*").eq("checkout_key", key).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as Order) ?? null;
  }
  return Object.values(await readFileStore()).find((order) => order.checkout_key === key) ?? null;
}

export async function getOrder(id: string): Promise<Order | null> {
  if (!/^CAL-[A-Z0-9]{10}$/.test(id)) return null;
  const db = supabase();
  if (db) {
    const { data, error } = await db.from("orders").select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as Order) ?? null;
  }
  const all = await readFileStore();
  return all[id] ?? null;
}

export async function updateOrder(id: string, patch: Partial<Order>) {
  const db = supabase();
  if (db) {
    const { error } = await db.from("orders").update(patch).eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const all = await readFileStore();
  if (all[id]) {
    all[id] = { ...all[id], ...patch };
    await writeFileStore(all);
  }
}

export async function listOrders(): Promise<Order[]> {
  const db = supabase();
  if (db) {
    const { data, error } = await db.from("orders").select("*").order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as Order[];
  }
  return Object.values(await readFileStore()).sort((a, b) => b.created_at.localeCompare(a.created_at));
}
