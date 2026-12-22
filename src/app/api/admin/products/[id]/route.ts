import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { clampDiscount } from "@/lib/pricing";
import { normalizeSizes, sumStock } from "@/lib/sizes";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  await db.product.update({
    where: { id },
    data: { isActive: false },
  });

  return NextResponse.json({ success: true });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();

  // Only accept known fields (the body used to be passed to Prisma as-is)
  const data: Prisma.ProductUncheckedUpdateInput = {};
  if (typeof body.name === "string") data.name = body.name;
  if (typeof body.description === "string") data.description = body.description;
  if (typeof body.price === "number") data.price = body.price;
  if (typeof body.stock === "number") data.stock = Math.max(0, Math.floor(body.stock));
  if ("discountPercent" in body) data.discountPercent = clampDiscount(body.discountPercent);
  if ("categoryId" in body) data.categoryId = body.categoryId || null;
  if (typeof body.isFeatured === "boolean") data.isFeatured = body.isFeatured;
  if (typeof body.isActive === "boolean") data.isActive = body.isActive;
  if (Array.isArray(body.images)) data.images = body.images.filter((x: unknown) => typeof x === "string");
  if (Array.isArray(body.colors)) data.colors = body.colors.filter((x: unknown) => typeof x === "string");

  const sizeList = normalizeSizes(body.sizes);
  if (sizeList) {
    const labels = sizeList.map((s) => s.label);
    data.sizes = labels; // legacy mirror
    if (sizeList.length) data.stock = sumStock(sizeList);
  }

  const product = await db.$transaction(async (tx) => {
    if (sizeList) {
      const labels = sizeList.map((s) => s.label);
      await tx.productSize.deleteMany({ where: { productId: id, label: { notIn: labels } } });
      for (const s of sizeList) {
        await tx.productSize.upsert({
          where: { productId_label: { productId: id, label: s.label } },
          create: { ...s, productId: id },
          update: { price: s.price, stock: s.stock, sortOrder: s.sortOrder },
        });
      }
    }
    return tx.product.update({ where: { id }, data });
  });

  return NextResponse.json(product);
}
