"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartLine, CustomConfig } from "./pricing";
import { assertCartLineInStock } from "./products";
import { SALES_ENABLED } from "./site";

type NewLine =
  | { kind: "ready"; slug: string; qty: number; key?: string }
  | { kind: "vk-edition"; size: "large" | "small"; finish: "matte" | "glossy"; qty: number; key?: string }
  | { kind: "custom"; config: CustomConfig; qty: number; key?: string };

type CartCtx = {
  lines: CartLine[];
  count: number;
  ready: boolean;
  add: (line: NewLine) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

const Ctx = createContext<CartCtx | null>(null);
const STORAGE_KEY = "cart.v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setLines(JSON.parse(raw));
    } catch {
      /* ignore corrupt storage */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* storage may be blocked */
    }
  }, [lines, ready]);

  const add: CartCtx["add"] = useCallback((line) => {
    // VK Edition has its own pre-order lifecycle and remains purchasable while
    // the legacy ready-made/personalised catalogue is disabled.
    if (line.kind !== "vk-edition" && !SALES_ENABLED) return;
    if (line.kind !== "vk-edition" && assertCartLineInStock(line)) return;
    setLines((prev) => {
      if (line.kind === "ready") {
        const existing = prev.find((l) => l.kind === "ready" && l.slug === line.slug);
        if (existing) {
          return prev.map((l) => (l.key === existing.key ? { ...l, qty: Math.min(l.qty + line.qty, 20) } : l));
        }
      }
      if (line.kind === "vk-edition") {
        const existing = prev.find((l) => l.kind === "vk-edition" && l.size === line.size && l.finish === line.finish);
        if (existing) return prev.map((l) => l.key === existing.key ? { ...l, qty: Math.min(l.qty + line.qty, 20) } : l);
      }
      const key = line.key ?? Math.random().toString(36).slice(2, 10);
      return [...prev, { ...line, key } as CartLine];
    });
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) =>
      prev.map((l) => (l.key === key ? { ...l, qty: Math.max(1, Math.min(20, qty)) } : l)),
    );
  }, []);

  const remove = useCallback((key: string) => setLines((prev) => prev.filter((l) => l.key !== key)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(
    () => ({
      lines,
      ready,
      count: lines.reduce((n, l) => n + l.qty, 0),
      add,
      setQty,
      remove,
      clear,
    }),
    [lines, ready, add, setQty, remove, clear],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCart must be used inside CartProvider");
  return v;
}
