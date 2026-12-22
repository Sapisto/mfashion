export const MAX_DISCOUNT_PERCENT = 90;

type Priced = { price: number; discountPercent?: number | null };

export function clampDiscount(value: unknown): number {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(n, MAX_DISCOUNT_PERCENT);
}

export function isOnSale(product: Priced): boolean {
  return clampDiscount(product.discountPercent) > 0;
}

/** The price the customer actually pays, rounded to the nearest naira. */
export function getSalePrice(product: Priced): number {
  const pct = clampDiscount(product.discountPercent);
  if (pct === 0) return product.price;
  return Math.round(product.price * (1 - pct / 100));
}

type SizePriced = { price?: number | null; stock: number };
type WithSizes = Priced & { stock: number; sizeOptions?: SizePriced[] | null };

/** Price before discount for one size (falls back to the product price). */
export function getBasePrice(product: Priced, size?: { price?: number | null } | null): number {
  return size?.price ?? product.price;
}

/** What the customer pays for one unit of this size. */
export function getSizeSalePrice(product: Priced, size?: { price?: number | null } | null): number {
  return getSalePrice({ price: getBasePrice(product, size), discountPercent: product.discountPercent });
}

/** Cheapest and dearest unit price across sizes, before and after discount. */
export function getPriceRange(product: WithSizes) {
  const sizes = product.sizeOptions ?? [];
  const bases = sizes.length ? sizes.map((s) => getBasePrice(product, s)) : [product.price];
  const min = Math.min(...bases);
  const max = Math.max(...bases);
  return {
    min,
    max,
    saleMin: getSalePrice({ price: min, discountPercent: product.discountPercent }),
    saleMax: getSalePrice({ price: max, discountPercent: product.discountPercent }),
    varies: min !== max,
  };
}

/** Units available: the sum of size stock when the product has sizes. */
export function getTotalStock(product: WithSizes): number {
  const sizes = product.sizeOptions ?? [];
  return sizes.length ? sizes.reduce((n, s) => n + Math.max(0, s.stock), 0) : product.stock;
}
