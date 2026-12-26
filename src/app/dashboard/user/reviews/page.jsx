"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Star, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../../../lib/api";
import { PageHeader, EmptyState, btnGhost } from "../../../components/shared";

export default function MyReviewsPage() {
  const [reviews, setReviews] = useState(null);
  const load = () => api.get("/api/reviews/mine").then((r) => setReviews(r.data || [])).catch(() => setReviews([]));
  useEffect(() => { load(); }, []);
  async function remove(id) {
    if (!window.confirm("Delete this review?")) return;
    try { await api.delete(`/api/reviews/${id}`); toast.success("Review deleted"); load(); } catch (e) { toast.error(e.message); }
  }
  return (
    <div>
      <PageHeader title="My Reviews" subtitle="Reviews you left on delivered orders. One per order." />
      {reviews === null ? <div className="h-40 animate-pulse rounded-2xl bg-stone-200" /> : reviews.length ? (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="flex items-start justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-5">
              <div>
                <span className="flex text-amber-500">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-4 w-4 ${i < r.rating ? "fill-current" : "text-stone-300"}`} />)}</span>
                <p className="mt-2 text-sm text-stone-700">{r.comment || "No comment"}</p>
                <p className="mt-1 text-xs text-stone-400">{new Date(r.createdAt).toLocaleDateString()} · <Link href={`/listings/${r.listingId}`} className="text-brand hover:underline">view item</Link></p>
              </div>
              <button onClick={() => remove(r.id)} className="rounded-lg p-2 text-stone-400 hover:bg-red-50 hover:text-red-600" aria-label="Delete review"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      ) : <EmptyState title="No reviews yet" body="After an order is delivered you can rate the seller here in your order details." actionLabel="View my orders" actionHref="/dashboard/user/orders" />}
    </div>
  );
}
