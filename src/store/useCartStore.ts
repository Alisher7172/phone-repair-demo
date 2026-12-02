"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  variant?: string;
  model?: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  toggleOpen: () => void;
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  removeItem: (id: string, variant?: string, model?: string) => void;
  updateQuantity: (
    id: string,
    quantity: number,
    variant?: string,
    model?: string
  ) => void;
  clearCart: () => void;
  totalItems: () => number;
  subtotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      setOpen: (open) => set({ isOpen: open }),
      toggleOpen: () => set((state) => ({ isOpen: !state.isOpen })),
      addItem: (newItem) =>
        set((state) => {
          const qty = newItem.quantity ?? 1;
          const existingIndex = state.items.findIndex(
            (i) =>
              i.id === newItem.id &&
              i.variant === newItem.variant &&
              i.model === newItem.model
          );
          if (existingIndex > -1) {
            const updated = [...state.items];
            updated[existingIndex] = {
              ...updated[existingIndex],
              quantity: updated[existingIndex].quantity + qty,
            };
            return { items: updated };
          }
          return {
            items: [...state.items, { ...newItem, quantity: qty }],
          };
        }),
      removeItem: (id, variant, model) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.id === id && i.variant === variant && i.model === model)
          ),
        })),
      updateQuantity: (id, quantity, variant, model) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter(
                (i) =>
                  !(i.id === id && i.variant === variant && i.model === model)
              ),
            };
          }
          return {
            items: state.items.map((i) =>
              i.id === id && i.variant === variant && i.model === model
                ? { ...i, quantity }
                : i
            ),
          };
        }),
      clearCart: () => set({ items: [] }),
      totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    }),
    {
      name: "voltfix-cart-storage",
      partialize: (state) => ({ items: state.items }),
    }
  )
);
