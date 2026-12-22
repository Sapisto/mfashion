import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const schema = z.object({
  productId: z.string().min(1),
  name: z.string().trim().min(2, "Please enter your name").max(60),
  rating: z.number().int().min(1, "Please choose a rating").max(5, "Rating must be 1 to 5 stars"),
  comment: z.string().trim().min(5, "Please write a few words").max(1000),
  website: z.string().optional(), // honeypot: real visitors never fill this in
});

/** Public: submit a review. It stays hidden until an admin approves it. */
export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid review" },
      { status: 400 }
    );
  }
  const { productId, name, rating, comment, website } = parsed.data;

  // Bots fill every field; pretend it worked and drop it.
  if (website) return NextResponse.json({ ok: true }, { status: 201 });

  const product = await db.product.findFirst({
    where: { id: productId, isActive: true },
    select: { id: true },
  });
  if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });

  await db.review.create({ data: { productId, name, rating, comment } });
  return NextResponse.json({ ok: true }, { status: 201 });
}
