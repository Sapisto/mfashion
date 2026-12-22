"use client";

import { useState } from "react";
import { Star, Loader2 } from "lucide-react";
import { toast } from "sonner";

export function ReviewForm({ productId }: { productId: string }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0) {
      toast.error("Please choose a star rating");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, name, rating, comment, website }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Could not send review");
      setSent(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send review");
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="bg-white border border-brand-border rounded-sm p-6 text-center">
        <p className="font-semibold text-brand-charcoal">Thank you for your review!</p>
        <p className="text-sm text-brand-muted mt-1">It will appear here once it has been approved.</p>
      </div>
    );
  }

  const shown = hover || rating;

  return (
    <form onSubmit={submit} className="bg-white border border-brand-border rounded-sm p-6 space-y-4">
      <h3 className="font-semibold text-brand-charcoal">Write a review</h3>

      <div>
        <p className="text-xs font-semibold text-brand-charcoal uppercase tracking-wider mb-2">Your rating</p>
        <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => setRating(i)}
              onMouseEnter={() => setHover(i)}
              aria-label={`${i} star${i > 1 ? "s" : ""}`}
              aria-pressed={rating === i}
              className="p-0.5"
            >
              <Star
                className={`h-6 w-6 transition-colors ${
                  i <= shown ? "fill-brand-gold text-brand-gold" : "text-brand-border"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="review-name" className="text-xs font-semibold text-brand-charcoal uppercase tracking-wider">
          Name
        </label>
        <input
          id="review-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          minLength={2}
          maxLength={60}
          className="mt-1.5 w-full border border-brand-border rounded-sm px-3 py-2.5 text-sm focus:outline-none focus:border-brand-terracotta"
          placeholder="e.g. Amaka"
        />
      </div>

      <div>
        <label htmlFor="review-comment" className="text-xs font-semibold text-brand-charcoal uppercase tracking-wider">
          Your review
        </label>
        <textarea
          id="review-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          required
          minLength={5}
          maxLength={1000}
          rows={4}
          className="mt-1.5 w-full border border-brand-border rounded-sm px-3 py-2.5 text-sm resize-none focus:outline-none focus:border-brand-terracotta"
          placeholder="How was the fit, fabric and delivery?"
        />
      </div>

      {/* Honeypot: hidden from people, filled in by spam bots */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        className="hidden"
      />

      <button
        type="submit"
        disabled={sending}
        className="inline-flex items-center gap-2 bg-brand-charcoal hover:bg-brand-terracotta disabled:opacity-60 text-white px-6 py-3 rounded-sm text-sm font-semibold transition-colors"
      >
        {sending && <Loader2 className="h-4 w-4 animate-spin" />}
        {sending ? "Sending…" : "Submit review"}
      </button>
    </form>
  );
}
