"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { useCartStore } from "@/store/cart";
import { formatPrice } from "@/lib/format";
import { getBasePrice, getSizeSalePrice, isOnSale } from "@/lib/pricing";
import { AddToCartButton, CartButton } from "./AddToCartButton";
import type { Product } from "@/types";

interface Props {
  product: Product;
}

export function ProductOptions({ product }: Props) {
  const sizes = product.sizeOptions ?? [];
  const addItem = useCartStore((s) => s.addItem);

  const [selectedColor, setSelectedColor] = useState<string | undefined>(
    product.colors.length === 1 ? product.colors[0] : undefined
  );
  const [qty, setQty] = useState<Record<string, number>>({});
  const [added, setAdded] = useState(false);

  const totalQty = Object.values(qty).reduce((n, q) => n + q, 0);
  const allSoldOut = sizes.length > 0 && sizes.every((s) => s.stock <= 0);
  const onSale = isOnSale(product);

  function change(label: string, delta: number, max: number) {
    setQty((prev) => {
      const next = Math.min(max, Math.max(0, (prev[label] ?? 0) + delta));
      return { ...prev, [label]: next };
    });
  }

  function addSelected() {
    if (totalQty === 0) {
      toast.error("Choose at least one size");
      return;
    }
    if (product.colors.length > 1 && !selectedColor) {
      toast.error("Please select a color");
      return;
    }
    for (const size of sizes) {
      const q = qty[size.label] ?? 0;
      if (q <= 0) continue;
      addItem({
        id: `${product.id}:${size.label}:${selectedColor ?? ""}`,
        productId: product.id,
        name: product.name,
        price: getSizeSalePrice(product, size),
        image: product.images[0] ?? "",
        size: size.label,
        color: selectedColor,
        slug: product.slug,
        stock: size.stock,
        quantity: q,
      });
    }
    toast.success(`${totalQty} item${totalQty > 1 ? "s" : ""} added to cart`);
    setQty({});
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div className="space-y-6">
      {/* Color */}
      {product.colors.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-brand-charcoal uppercase tracking-wider">
              Color
            </p>
            {selectedColor && (
              <span className="text-xs text-brand-muted">{selectedColor}</span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {product.colors.map((c) => (
              <button
                key={c}
                onClick={() => setSelectedColor(c)}
                className={`px-4 py-2 text-sm border rounded-sm transition-all ${
                  selectedColor === c
                    ? "border-brand-charcoal bg-brand-charcoal text-white"
                    : "border-brand-border text-brand-charcoal hover:border-brand-terracotta"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      {sizes.length > 0 ? (
        <>
          {/* Size grid: choose a quantity for each size */}
          <div>
            <p className="text-sm font-semibold text-brand-charcoal uppercase tracking-wider mb-3">
              Sizes &amp; quantity
            </p>
            <ul className="border border-brand-border rounded-sm divide-y divide-brand-border bg-white">
              {sizes.map((size) => {
                const q = qty[size.label] ?? 0;
                const soldOut = size.stock <= 0;
                return (
                  <li
                    key={size.id}
                    className={`flex items-center gap-4 px-4 py-3 ${soldOut ? "opacity-50" : ""}`}
                  >
                    <span className="w-12 font-semibold text-sm text-brand-charcoal">
                      {size.label}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-brand-charcoal">
                        {formatPrice(getSizeSalePrice(product, size))}
                        {onSale && (
                          <span className="ml-1.5 text-xs text-brand-muted line-through">
                            {formatPrice(getBasePrice(product, size))}
                          </span>
                        )}
                      </p>
                      <p
                        className={`text-[11px] ${
                          soldOut
                            ? "text-brand-muted"
                            : size.stock <= 5
                            ? "text-amber-600 font-semibold"
                            : "text-brand-muted"
                        }`}
                      >
                        {soldOut ? "Sold out" : size.stock <= 5 ? `Only ${size.stock} left` : "In stock"}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => change(size.label, -1, size.stock)}
                        disabled={soldOut || q === 0}
                        className="w-8 h-8 rounded-full border border-brand-border flex items-center justify-center hover:border-brand-terracotta hover:text-brand-terracotta transition-colors disabled:opacity-40 disabled:hover:border-brand-border disabled:hover:text-inherit"
                        aria-label={`Fewer ${size.label}`}
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-5 text-center text-sm font-medium tabular-nums">{q}</span>
                      <button
                        type="button"
                        onClick={() => change(size.label, 1, size.stock)}
                        disabled={soldOut || q >= size.stock}
                        className="w-8 h-8 rounded-full border border-brand-border flex items-center justify-center hover:border-brand-terracotta hover:text-brand-terracotta transition-colors disabled:opacity-40 disabled:hover:border-brand-border disabled:hover:text-inherit"
                        aria-label={`More ${size.label}`}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <CartButton
            onClick={addSelected}
            disabled={allSoldOut}
            added={added}
            label={
              allSoldOut
                ? "Sold Out"
                : totalQty > 0
                ? `Add ${totalQty} item${totalQty > 1 ? "s" : ""} to Cart`
                : "Add to Cart"
            }
          />
        </>
      ) : (
        <>
          {product.stock > 0 && product.stock <= 5 && (
            <p className="text-xs font-semibold text-amber-600">
              Only {product.stock} left in stock!
            </p>
          )}
          <AddToCartButton product={product} selectedColor={selectedColor} />
        </>
      )}
    </div>
  );
}
