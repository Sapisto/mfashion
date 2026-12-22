import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSalePrice, getBasePrice } from "@/lib/pricing";
import { normalizeLabel } from "@/lib/sizes";

export interface CartQuote {
  productId: string;
  /** size as sent by the cart */
  size?: string;
  /** normalized size label, if the product has sizes */
  label?: string;
  available: boolean;
  price: number;
  stock: number;
}

/** Current price and stock for the items in a cart (carts store prices from when items were added). */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const items: { productId: string; size?: string }[] = Array.isArray(body?.items) ? body.items.slice(0, 100) : [];
  if (items.length === 0) return NextResponse.json({ quotes: [] });

  const products = await db.product.findMany({
    where: { id: { in: [...new Set(items.map((i) => String(i.productId)))] } },
    include: { sizeOptions: true },
  });
  const byId = new Map(products.map((p) => [p.id, p]));

  const quotes: CartQuote[] = items.map((item) => {
    const product = byId.get(String(item.productId));
    if (!product || !product.isActive) {
      return { productId: item.productId, size: item.size, available: false, price: 0, stock: 0 };
    }
    if (product.sizeOptions.length === 0) {
      return {
        productId: product.id,
        size: item.size,
        available: product.stock > 0,
        price: getSalePrice(product),
        stock: product.stock,
      };
    }
    const label = item.size ? normalizeLabel(item.size) : "";
    const size = product.sizeOptions.find((s) => s.label === label);
    if (!size) return { productId: product.id, size: item.size, available: false, price: 0, stock: 0 };
    return {
      productId: product.id,
      size: item.size,
      label: size.label,
      available: size.stock > 0,
      price: getSalePrice({ price: getBasePrice(product, size), discountPercent: product.discountPercent }),
      stock: size.stock,
    };
  });

  return NextResponse.json({ quotes });
}
