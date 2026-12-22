export const COMMON_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];

export interface SizeInput {
  label: string;
  price: number | null;
  stock: number;
  sortOrder: number;
}

export function normalizeLabel(label: string): string {
  return label.trim().toUpperCase();
}

/**
 * Clean the sizes an admin sends: trims and upper-cases labels, drops blanks
 * and duplicates, treats a missing/zero price as "use the product price".
 * Accepts the legacy string[] shape too. Returns null when `raw` is not a list
 * (meaning "sizes not provided, leave them alone").
 */
export function normalizeSizes(raw: unknown): SizeInput[] | null {
  if (!Array.isArray(raw)) return null;
  const seen = new Set<string>();
  const out: SizeInput[] = [];
  for (const item of raw) {
    const obj = typeof item === "string" ? { label: item } : (item ?? {});
    const label = normalizeLabel(String((obj as { label?: unknown }).label ?? ""));
    if (!label || seen.has(label)) continue;
    seen.add(label);
    const price = Number((obj as { price?: unknown }).price);
    const stock = Math.floor(Number((obj as { stock?: unknown }).stock));
    out.push({
      label,
      price: Number.isFinite(price) && price > 0 ? price : null,
      stock: Number.isFinite(stock) && stock > 0 ? stock : 0,
      sortOrder: out.length,
    });
  }
  return out;
}

export function sumStock(sizes: { stock: number }[]): number {
  return sizes.reduce((n, s) => n + s.stock, 0);
}
