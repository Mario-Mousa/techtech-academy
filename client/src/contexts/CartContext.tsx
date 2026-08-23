import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = {
  id: string;
  kind: "course" | "diploma";
  title: string;
  icon: string;
  accent: string;
  price: number;
  quantity: number;
};

type AddableCartItem = Omit<CartItem, "quantity">;

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  addItem: (item: AddableCartItem) => void;
  removeItem: (id: string, kind: CartItem["kind"]) => void;
  updateQuantity: (id: string, kind: CartItem["kind"], change: number) => void;
  clearCart: () => void;
  hasItem: (id: string, kind: CartItem["kind"]) => boolean;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "techtech-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const parsed = stored ? JSON.parse(stored) as CartItem[] : [];
      return parsed.reduce<CartItem[]>((normalized, item) => {
        if (normalized.some((existing) => existing.id === item.id && existing.kind === item.kind)) return normalized;
        normalized.push({ ...item, quantity: 1 });
        return normalized;
      }, []);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo<CartContextValue>(() => ({
    items,
    itemCount: items.reduce((total, item) => total + item.quantity, 0),
    subtotal: items.reduce((total, item) => total + item.price * item.quantity, 0),
    addItem: (item) => setItems((current) => {
      const found = current.find((existing) => existing.id === item.id && existing.kind === item.kind);
      if (found) return current;
      return [...current, { ...item, quantity: 1 }];
    }),
    removeItem: (id, kind) => setItems((current) => current.filter((item) => item.id !== id || item.kind !== kind)),
    updateQuantity: (id, kind, change) => setItems((current) => current.flatMap((item) => {
      if (item.id !== id || item.kind !== kind) return [item];
      return change < 0 ? [] : [{ ...item, quantity: 1 }];
    })),
    clearCart: () => setItems([]),
    hasItem: (id, kind) => items.some((item) => item.id === id && item.kind === kind),
  }), [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
