import { NextResponse } from "next/server";
import crypto from "crypto";
import { markOrderPaid } from "@/lib/services/order.service";

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("x-paystack-signature");

  const expected = crypto
    .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY!)
    .update(body)
    .digest("hex");

  if (signature !== expected) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(body);


  if (event.event === "charge.success") {
    const reference = event.data.reference as string;
    await markOrderPaid(reference).catch((err) =>
      console.error("[webhook] markOrderPaid failed:", err)
    );
  }

  return NextResponse.json({ received: true });
}
