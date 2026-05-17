import { NextResponse } from "next/server";
import { expirePendingOrders } from "@/lib/data/orders";

// Vercel Cron calls this every hour as a belt-and-suspenders fallback.
// The same logic also runs on every admin orders/dashboard page load.
export async function GET(req: Request) {
  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await expirePendingOrders();

  console.log(`[cron] expire-pending-orders: cancelled ${result.count} order(s)`);

  return NextResponse.json({ cancelled: result.count });
}
