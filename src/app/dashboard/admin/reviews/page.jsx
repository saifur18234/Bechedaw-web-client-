"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Star, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../../../lib/api";
import { PageHeader, EmptyState } from "../../../components/shared";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState(null);
  const load = useCallback(async () => {
    api.get("/api/reviews").then((r) => setReviews(r.data || [])).catch(() => setReviews([]));
  }, []);
  useEffect(() => { load(); }, [load]);

  async function remove(r) {
    if (!window.confirm("Remove this review?")) return;
    try { await api.delete(`/api/reviews/${r.id}`); toast.success("Review removed"); load(); }
    catch (e) { toast.error(e.message); }
  }
  return (
    <div>
      <PageHeader title="Manage Reviews" subtitle="Remove abusive or fraudulent reviews." />
      {reviews === null ? <div className="h-40 animate-pulse rounded-2xl bg-stone-200" /> : reviews.length ? (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="flex items-start justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-5">
              <div>
                <p className="text-sm font-semibold">{r.reviewer?.name || "Reviewer"} <span className="font-normal text-stone-400">· {new Date(r.createdAt).toLocaleDateString()}</span></p>
                <span className="mt-1 flex text-amber-500">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-4 w-4 ${i < r.rating ? "fill-current" : "text-stone-300"}`} />)}</span>
                <p className="mt-1.5 text-sm text-stone-600">{r.comment || "No comment"}</p>
                <Link href={`/listings/${r.listingId}`} className="text-xs font-semibold text-brand hover:underline">View item</Link>
              </div>
              <button onClick={() => remove(r)} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50">Remove</button>
            </div>
          ))}
        </div>
      ) : <EmptyState title="No reviews yet" body="Reviews from delivered orders will appear here for moderation." />}
    </div>
  );
}
