import { StarRating } from "./StarRating";
import { ReviewForm } from "./ReviewForm";
import type { Review } from "@/types";

interface Props {
  productId: string;
  reviews: Pick<Review, "id" | "name" | "rating" | "comment" | "createdAt">[];
  average: number;
  count: number;
}

const dateFmt = new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric" });

export function ProductReviews({ productId, reviews, average, count }: Props) {
  return (
    <section id="reviews" className="mt-20 scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-8">
        <h2 className="font-heading text-2xl font-bold text-brand-charcoal">Customer Reviews</h2>
        {count > 0 && (
          <div className="flex items-center gap-2 text-sm text-brand-muted">
            <StarRating rating={average} />
            <span>
              <span className="font-semibold text-brand-charcoal">{average.toFixed(1)}</span> · {count} review
              {count > 1 ? "s" : ""}
            </span>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-[1fr_380px] gap-8 items-start">
        <div>
          {count === 0 ? (
            <p className="text-brand-muted text-sm">No reviews yet. Be the first to share your thoughts.</p>
          ) : (
            <ul className="space-y-6">
              {reviews.map((r) => (
                <li key={r.id} className="border-b border-brand-border pb-6 last:border-0">
                  <div className="flex items-center justify-between gap-3">
                    <StarRating rating={r.rating} size="h-3.5 w-3.5" />
                    <time className="text-xs text-brand-muted" dateTime={new Date(r.createdAt).toISOString()}>
                      {dateFmt.format(new Date(r.createdAt))}
                    </time>
                  </div>
                  <p className="mt-2 text-sm text-brand-charcoal leading-relaxed whitespace-pre-line">{r.comment}</p>
                  <p className="mt-2 text-xs font-semibold text-brand-muted">{r.name}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
        <ReviewForm productId={productId} />
      </div>
    </section>
  );
}
