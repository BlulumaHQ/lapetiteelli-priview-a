import * as React from "react";

import { coffees } from "@/data/coffees";
import { MAX_QTY_PER_ITEM, PRICE_CENTS } from "@/lib/shop-config";

export type CartItem = { slug: string; qty: number };

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotalCents: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  add: (slug: string, qty?: number) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
};

const STORAGE_KEY = "lpe-cart-v1";
const CartContext = React.createContext<CartContextValue | null>(null);

function sanitize(items: unknown): CartItem[] {
  if (!Array.isArray(items)) return [];
  return items
    .map((i) => ({ slug: String(i?.slug ?? ""), qty: Math.floor(Number(i?.qty)) }))
    .filter((i) => coffees.some((c) => c.slug === i.slug) && i.qty > 0)
    .map((i) => ({ ...i, qty: Math.min(i.qty, MAX_QTY_PER_ITEM) }));
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<CartItem[]>([]);
  const [open, setOpen] = React.useState(false);
  const loaded = React.useRef(false);

  // Load after mount (keeps prerendered HTML and first render identical).
  React.useEffect(() => {
    try {
      setItems(sanitize(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]")));
    } catch {
      /* storage unavailable — cart lives in memory */
    }
    loaded.current = true;
    const params = new URLSearchParams(window.location.search);
    if (params.get("cart") === "open") setOpen(true);
  }, []);

  React.useEffect(() => {
    if (!loaded.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, [items]);

  const value = React.useMemo<CartContextValue>(() => {
    const count = items.reduce((n, i) => n + i.qty, 0);
    return {
      items,
      count,
      subtotalCents: count * PRICE_CENTS,
      open,
      setOpen,
      add: (slug, qty = 1) => {
        setItems((prev) => {
          const existing = prev.find((i) => i.slug === slug);
          if (existing) return prev.map((i) => (i.slug === slug ? { ...i, qty: Math.min(i.qty + qty, MAX_QTY_PER_ITEM) } : i));
          return [...prev, { slug, qty: Math.min(qty, MAX_QTY_PER_ITEM) }];
        });
        setOpen(true);
      },
      setQty: (slug, qty) =>
        setItems((prev) =>
          qty <= 0 ? prev.filter((i) => i.slug !== slug) : prev.map((i) => (i.slug === slug ? { ...i, qty: Math.min(qty, MAX_QTY_PER_ITEM) } : i)),
        ),
      remove: (slug) => setItems((prev) => prev.filter((i) => i.slug !== slug)),
      clear: () => setItems([]),
    };
  }, [items, open]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = React.useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
