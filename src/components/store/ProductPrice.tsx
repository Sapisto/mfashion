import { formatPrice } from "@/lib/format";
import { getSalePrice, isOnSale } from "@/lib/pricing";
import type { Product } from "@/types";

interface Props {
  product: Pick<Product, "price" | "discountPercent">;
  className?: string;
}

/** Shows the sale price with the original struck through when on sale. */
export function ProductPrice({ product, className = "" }: Props) {
  if (!isOnSale(product)) {
    return <p className={className}>{formatPrice(product.price)}</p>;
  }

  return (
    <p className={`flex flex-wrap items-baseline gap-x-2 ${className}`}>
      <span>{formatPrice(getSalePrice(product))}</span>
      <span className="text-[0.8em] font-normal text-brand-muted line-through">
        {formatPrice(product.price)}
      </span>
    </p>
  );
}
