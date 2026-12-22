import { formatPrice } from "@/lib/format";
import { getPriceRange, isOnSale } from "@/lib/pricing";
import type { Product } from "@/types";

interface Props {
  product: Pick<Product, "price" | "discountPercent" | "stock" | "sizeOptions">;
  className?: string;
}

/** Shows the sale price (with the original struck through) and "From" when sizes vary in price. */
export function ProductPrice({ product, className = "" }: Props) {
  const range = getPriceRange(product);
  const onSale = isOnSale(product);
  const prefix = range.varies ? <span className="text-[0.75em] font-normal">From</span> : null;

  return (
    <p className={`flex flex-wrap items-baseline gap-x-1.5 ${className}`}>
      {prefix}
      <span>{formatPrice(onSale ? range.saleMin : range.min)}</span>
      {onSale && (
        <span className="text-[0.8em] font-normal text-brand-muted line-through">
          {formatPrice(range.min)}
        </span>
      )}
    </p>
  );
}
