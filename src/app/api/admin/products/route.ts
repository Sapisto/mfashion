import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { slugify } from "@/lib/format";
import { clampDiscount } from "@/lib/pricing";
import { normalizeSizes, sumStock } from "@/lib/sizes";

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { name, description, price, discountPercent, stock, categoryId, isFeatured, isActive, images, sizes, colors } = body;

  if (!name || !description || !price) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const sizeList = normalizeSizes(sizes) ?? [];

  let slug = slugify(name);
  const existing = await db.product.findUnique({ where: { slug } });
  if (existing) slug = `${slug}-${Date.now()}`;

  const product = await db.product.create({
    data: {
      name,
      slug,
      description,
      price,
      discountPercent: clampDiscount(discountPercent),
      // With sizes, product stock is the total across sizes
      stock: sizeList.length ? sumStock(sizeList) : stock ?? 0,
      categoryId: categoryId || null,
      isFeatured: isFeatured ?? false,
      isActive: isActive ?? true,
      images: images ?? [],
      sizes: sizeList.map((s) => s.label),
      sizeOptions: { create: sizeList },
      colors: colors ?? [],
    },
  });

  return NextResponse.json(product, { status: 201 });
}
