"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, EyeOff, Trash2, Loader2 } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

interface Props {
  id: string;
  status: "PENDING" | "APPROVED";
}

export function ReviewActions({ id, status }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function call(method: "PATCH" | "DELETE", body?: object) {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      if (!res.ok) throw new Error();
      toast.success(
        method === "DELETE" ? "Review deleted" : body && "status" in body && body.status === "APPROVED" ? "Review approved" : "Review hidden"
      );
      setConfirmDelete(false);
      router.refresh();
    } catch {
      toast.error("Could not update review");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-2 shrink-0">
      {status === "PENDING" ? (
        <button
          onClick={() => call("PATCH", { status: "APPROVED" })}
          disabled={busy}
          className="inline-flex items-center gap-1.5 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white px-3 py-1.5 rounded-sm text-xs font-semibold transition-colors"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
          Approve
        </button>
      ) : (
        <button
          onClick={() => call("PATCH", { status: "PENDING" })}
          disabled={busy}
          className="inline-flex items-center gap-1.5 border border-gray-200 hover:border-gray-400 disabled:opacity-60 text-gray-600 px-3 py-1.5 rounded-sm text-xs font-semibold transition-colors"
        >
          <EyeOff className="h-3.5 w-3.5" /> Hide
        </button>
      )}
      <button
        onClick={() => setConfirmDelete(true)}
        disabled={busy}
        className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
        aria-label="Delete review"
      >
        <Trash2 className="h-4 w-4" />
      </button>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete this review?"
        description="It will be removed permanently."
        confirmLabel="Delete review"
        loading={busy}
        onConfirm={() => call("DELETE")}
      />
    </div>
  );
}
