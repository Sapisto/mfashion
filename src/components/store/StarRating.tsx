import { Star } from "lucide-react";

interface Props {
  rating: number;
  size?: string;
  className?: string;
}

/** Read-only 5-star display; supports halves by rounding to the nearest star. */
export function StarRating({ rating, size = "h-4 w-4", className = "" }: Props) {
  const filled = Math.round(rating);
  return (
    <span
      className={`inline-flex items-center gap-0.5 ${className}`}
      role="img"
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`${size} ${i <= filled ? "fill-brand-gold text-brand-gold" : "text-brand-border"}`}
          aria-hidden
        />
      ))}
    </span>
  );
}
