"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { lineKey, selectionLimit, selectionSchema, type CartLine } from "./selection";

type Shopping = {
  cart: CartLine[];
  wishlist: string[];
  ready: boolean;
  add: (slug: string, variantId: string, stock: number) => "added" | "stock" | "limit";
  setQuantity: (line: CartLine, quantity: number, stock: number) => void;
  toggleFavorite: (slug: string) => boolean;
};

const empty = { cart: [], wishlist: [] };
export const shoppingStorageKey = "edit-shopping";

export const useShopping = create<Shopping>()(
  persist(
    (set, get) => ({
      ...empty,
      ready: false,
      add(slug, variantId, stock) {
        const { cart, setQuantity } = get();
        const line = cart.find((item) => item.slug === slug && item.variantId === variantId);
        if (stock <= (line?.quantity ?? 0)) return "stock";
        if (line) setQuantity(line, line.quantity + 1, stock);
        else {
          if (cart.length >= selectionLimit) return "limit";
          set({ cart: [...cart, { slug, variantId, quantity: 1 }] });
        }
        return "added";
      },
      setQuantity(line, quantity, stock) {
        set(({ cart }) => ({
          cart: cart.flatMap((item) => {
            if (lineKey(item) !== lineKey(line)) return [item];
            if (quantity <= 0) return [];
            return [{ ...item, quantity: Math.min(quantity, Math.max(1, stock)) }];
          }),
        }));
      },
      toggleFavorite(slug) {
        const { wishlist } = get();
        if (wishlist.includes(slug)) set({ wishlist: wishlist.filter((item) => item !== slug) });
        else {
          if (wishlist.length >= selectionLimit) return false;
          set({ wishlist: [...wishlist, slug] });
        }
        return true;
      },
    }),
    {
      name: shoppingStorageKey,
      storage: createJSONStorage(() => ({
        getItem: (name) => {
          try {
            return localStorage.getItem(name);
          } catch {
            return null;
          }
        },
        setItem: (name, value) => {
          try {
            localStorage.setItem(name, value);
          } catch {
            // The selection remains usable in memory when storage is unavailable.
          }
        },
        removeItem: (name) => {
          try {
            localStorage.removeItem(name);
          } catch {
            // The browser may disable site storage.
          }
        },
      })),
      skipHydration: true,
      partialize: ({ cart, wishlist }) => ({ cart, wishlist }),
      merge: (saved, current) => {
        const parsed = selectionSchema.safeParse(saved);
        if (!parsed.success) return { ...current, ...empty };
        return {
          ...current,
          cart: [...new Map(parsed.data.cart.map((line) => [lineKey(line), line])).values()],
          wishlist: [...new Set(parsed.data.wishlist)],
        };
      },
    },
  ),
);
