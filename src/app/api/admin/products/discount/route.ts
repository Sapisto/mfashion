import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { clampDiscount } from "@/lib/pricing";

/** Apply one discount to every product (0 ends the sale). */
export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { percent } = await req.json();
  const discountPercent = clampDiscount(percent);

  const { count } = await db.product.updateMany({ data: { discountPercent } });

  return NextResponse.json({ count, discountPercent });
}
