import { NextResponse } from "next/server";
import { expirePendingOrders } from "@/lib/data/orders";

// Vercel Cron calls this daily at 2am.
// The same logic also runs on every admin orders/dashboard page load.
export async function GET(req: Request) {
  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Ping Supabase REST API so the free-tier project doesn't get paused
  // (Supabase tracks API gateway activity, not raw DB connections).
  await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/`, {
    method: "HEAD",
    headers: {
      apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    },
  }).catch(() => {});

  const result = await expirePendingOrders();

  console.log(`[cron] expire-pending-orders: cancelled ${result.count} order(s)`);

  return NextResponse.json({ cancelled: result.count });
}
