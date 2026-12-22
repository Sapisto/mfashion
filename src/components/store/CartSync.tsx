"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useCartStore } from "@/store/cart";

/** Refreshes cart prices and stock from the server once when mounted. */
export function CartSync() {
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    done.current = true;
    const { items, applyQuotes } = useCartStore.getState();
    if (items.length === 0) return;

    fetch("/api/cart/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: items.map((i) => ({ productId: i.productId, size: i.size })) }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.quotes && applyQuotes(json.quotes)) {
          toast.info("Your cart was updated with the latest prices and stock.");
        }
      })
      .catch(() => {});
  }, []);

  return null;
}
