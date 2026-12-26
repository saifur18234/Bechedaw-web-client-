/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount sets loading/data state */
"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, formatBDT } from "../../../lib/api";
import { retryCheckout } from "../../../lib/payment";
import { PageHeader, StatusBadge, EmptyState, btnPrimary, btnGhost } from "../../../components/shared";
import toast from "react-hot-toast";

export default function MyOrdersPage() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  const [retrying, setRetrying] = useState("");

  const load = useCallback(async () => {
    try { const r = await api.get("/api/orders/mine?limit=50"); setOrders(r.items || []); }
    catch (e) { setError(e.message); setOrders([]); }
    // Sync any pending payments with Stripe (safe, idempotent)
    try {
      const r = await api.get("/api/orders/mine?limit=50");
      const pend = (r.items || []).filter((o) => o.paymentStatus !== "paid");
      for (const o of pend.slice(0, 3)) await api.get(`/api/payments/status/${o.id}`).catch(() => {});
    } catch {}
  }, []);
  useEffect(() => { load(); }, [load]);

  async function retry(o) {
    setRetrying(o.id);
    try { const r = await retryCheckout(o.id); window.location.href = r.url; } // eslint-disable-line react-hooks/immutability -- intentional redirect to Stripe
    catch (e) { toast.error(e.message); setRetrying(""); }
  }

  return (
    <div>
      <PageHeader title="My Orders" subtitle="Track payment and delivery for everything you've bought." />
      {error && <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {orders === null ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-stone-200" />)}</div>
      ) : orders.length ? (
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o.id} className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:flex-row sm:items-center">
              {o.listing?.images?.[0] ? <img src={o.listing.images[0]} alt="" className="h-16 w-20 rounded-xl border border-stone-100 object-cover" /> : <div className="grid h-16 w-20 place-items-center rounded-xl bg-stone-100 font-display font-bold text-stone-400">৳</div>}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{o.listingTitle || o.listing?.title}</p>
                <p className="text-xs text-stone-400">Order #{o.id.slice(0, 8)} · {new Date(o.createdAt).toLocaleString()}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <StatusBadge value={o.status} /><StatusBadge value={o.paymentStatus} />
                  <span className="text-sm font-bold">{formatBDT(o.amount)}</span>
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                {o.paymentStatus !== "paid" && !["cancelled", "refunded"].includes(o.status) && (
                  <button onClick={() => retry(o)} disabled={retrying === o.id} className={`${btnPrimary} px-4 py-2 text-sm`}>{retrying === o.id ? "Opening Stripe…" : "Pay now"}</button>
                )}
                <Link href={`/dashboard/user/orders/${o.id}`} className={`${btnGhost} px-4 py-2 text-sm`}>Details</Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="No orders yet" body="When you buy something, it shows up here with payment and delivery tracking." actionLabel="Browse listings" actionHref="/listings" />
      )}
    </div>
  );
}
