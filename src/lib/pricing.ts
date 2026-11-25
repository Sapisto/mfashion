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
