"use client";

import { useState } from "react";
import { ShoppingBag, Check } from "lucide-react";
import { toast } from "sonner";
import { useCartStore } from "@/store/cart";
import { getSalePrice } from "@/lib/pricing";
import type { Product } from "@/types";

interface Props {
  product: Product;
  selectedColor?: string;
}

/** Add-to-cart for products without sizes. Sized products use the size grid in ProductOptions. */
export function AddToCartButton({ product, selectedColor }: Props) {
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const outOfStock = product.stock <= 0;

  function handleAdd() {
    if (outOfStock) return;
    addItem({
      id: `${product.id}::${selectedColor ?? ""}`,
      productId: product.id,
      name: product.name,
      price: getSalePrice(product),
      image: product.images[0] ?? "",
      color: selectedColor,
      slug: product.slug,
      stock: product.stock,
    });
    setAdded(true);
    toast.success(`${product.name} added to cart`);
    setTimeout(() => setAdded(false), 2000);
  }

  return <CartButton onClick={handleAdd} disabled={outOfStock} added={added} label={outOfStock ? "Sold Out" : "Add to Cart"} />;
}

export function CartButton({
  onClick,
  disabled,
  added,
  label,
}: {
  onClick: () => void;
  disabled: boolean;
  added: boolean;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full flex items-center justify-center gap-3 py-4 px-8 font-semibold text-sm tracking-wide transition-all rounded-sm ${
        disabled
          ? "bg-gray-200 text-gray-400 cursor-not-allowed"
          : added
          ? "bg-green-600 text-white"
          : "bg-brand-charcoal hover:bg-brand-terracotta text-white"
      }`}
    >
      {added ? (
        <>
          <Check className="h-4 w-4" /> Added to Cart
        </>
      ) : (
        <>
          {!disabled && <ShoppingBag className="h-4 w-4" />} {label}
        </>
      )}
    </button>
  );
}
