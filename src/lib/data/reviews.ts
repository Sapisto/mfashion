import { db } from "@/lib/db";

/** Approved reviews for the product page, with the average rating. */
export async function getProductReviews(productId: string) {
  const where = { productId, status: "APPROVED" as const };
  const [reviews, agg] = await Promise.all([
    db.review.findMany({ where, orderBy: { createdAt: "desc" }, take: 50 }),
    db.review.aggregate({ where, _avg: { rating: true }, _count: { _all: true } }),
  ]);
  return { reviews, average: agg._avg.rating ?? 0, count: agg._count._all };
}

/** Reviews for the admin page: waiting-for-approval first, newest first. */
export async function getAdminReviews() {
  return db.review.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: { product: { select: { name: true, slug: true } } },
    take: 200,
  });
}

export async function getPendingReviewCount() {
  return db.review.count({ where: { status: "PENDING" } });
}
