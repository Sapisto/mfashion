import Link from "next/link";
import { getAdminReviews } from "@/lib/data/reviews";
import { StarRating } from "@/components/store/StarRating";
import { ReviewActions } from "@/components/admin/ReviewActions";

export const dynamic = "force-dynamic";

const dateFmt = new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric" });

export default async function AdminReviewsPage() {
  const reviews = await getAdminReviews();
  const pending = reviews.filter((r) => r.status === "PENDING").length;

  return (
    <div>
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-gray-900">Reviews</h1>
        <p className="text-gray-500 text-sm mt-0.5">
          {pending > 0
            ? `${pending} waiting for approval. Reviews only appear in the store once approved.`
            : "Reviews only appear in the store once approved."}
        </p>
      </div>

      {reviews.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 py-16 text-center text-gray-400">
          No reviews yet.
        </div>
      ) : (
        <ul className="space-y-3">
          {reviews.map((r) => (
            <li
              key={r.id}
              className={`bg-white rounded-lg border p-4 flex flex-col sm:flex-row sm:items-start gap-4 ${
                r.status === "PENDING" ? "border-amber-300" : "border-gray-200"
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <StarRating rating={r.rating} size="h-3.5 w-3.5" />
                  <span className="text-sm font-semibold text-gray-900">{r.name}</span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      r.status === "PENDING" ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"
                    }`}
                  >
                    {r.status === "PENDING" ? "Waiting" : "Live"}
                  </span>
                  <span className="text-xs text-gray-400">{dateFmt.format(r.createdAt)}</span>
                </div>
                <p className="mt-2 text-sm text-gray-700 whitespace-pre-line break-words">{r.comment}</p>
                <Link
                  href={`/shop/${r.product.slug}#reviews`}
                  target="_blank"
                  className="mt-2 inline-block text-xs text-brand-terracotta hover:underline"
                >
                  {r.product.name}
                </Link>
              </div>
              <ReviewActions id={r.id} status={r.status} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
