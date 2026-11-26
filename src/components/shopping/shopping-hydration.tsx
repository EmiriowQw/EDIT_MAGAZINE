"use client";

import { useEffect } from "react";
import { shoppingStorageKey, useShopping } from "@/features/shopping/store";

export function ShoppingHydration() {
  useEffect(() => {
    async function hydrate() {
      await useShopping.persist.rehydrate();
      if (!useShopping.getState().ready) useShopping.setState({ ready: true });
    }
    void hydrate();
    function sync(event: StorageEvent) {
      if (event.key === shoppingStorageKey || event.key === null) void hydrate();
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  return null;
}
