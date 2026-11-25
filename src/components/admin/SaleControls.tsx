"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Tag } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { MAX_DISCOUNT_PERCENT } from "@/lib/pricing";

export function SaleControls() {
  const router = useRouter();
  const [percent, setPercent] = useState(20);
  const [pending, setPending] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  async function apply(value: number) {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/products/discount", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ percent: value }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed");
      toast.success(
        value > 0
          ? `${value}% off applied to ${json.count} products`
          : `Sale ended on ${json.count} products`
      );
      setPending(null);
      router.refresh();
    } catch {
      toast.error("Could not update the sale");
    } finally {
      setLoading(false);
    }
  }

  const valid = percent > 0 && percent <= MAX_DISCOUNT_PERCENT;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6 flex flex-wrap items-center gap-3">
      <Tag className="h-4 w-4 text-brand-terracotta" />
      <span className="text-sm font-semibold text-gray-900">Store-wide sale</span>
      <input
        type="number"
        min={1}
        max={MAX_DISCOUNT_PERCENT}
        value={percent}
        onChange={(e) => setPercent(Number(e.target.value))}
        className="admin-input w-20"
        aria-label="Discount percent"
      />
      <span className="text-sm text-gray-500">% off</span>
      <button
        type="button"
        disabled={!valid}
        onClick={() => setPending(percent)}
        className="bg-brand-terracotta hover:bg-brand-terracotta-dark disabled:opacity-50 text-white px-4 py-2 rounded-sm text-sm font-semibold transition-colors"
      >
        Apply to all products
      </button>
      <button
        type="button"
        onClick={() => setPending(0)}
        className="text-sm text-gray-500 hover:text-red-500 transition-colors"
      >
        End sale
      </button>

      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(o) => !o && setPending(null)}
        title={pending ? `Put every product at ${pending}% off?` : "End the sale?"}
        description={
          pending
            ? "This replaces any discount already set on individual products."
            : "All products go back to their normal price."
        }
        confirmLabel={pending ? "Start sale" : "End sale"}
        loading={loading}
        onConfirm={() => pending !== null && apply(pending)}
      />
    </div>
  );
}
