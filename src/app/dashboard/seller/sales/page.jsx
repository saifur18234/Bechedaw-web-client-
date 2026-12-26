/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount sets loading/data state */
"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Truck } from "lucide-react";
import toast from "react-hot-toast";
import { api, formatBDT } from "../../../lib/api";
import { PageHeader, StatusBadge, EmptyState, btnPrimary } from "../../../components/shared";

export default function SellerSalesPage() {
  const [orders, setOrders] = useState(null);
  const load = useCallback(async () => {
    try { const r = await api.get("/api/orders/sales?limit=50"); setOrders(r.items || []); }
    catch { setOrders([]); }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function ship(o) {
    try { await api.patch(`/api/orders/${o.id}/status`, { status: "shipped" }); toast.success("Marked as shipped — buyer notified"); load(); }
    catch (e) { toast.error(e.message); }
  }

  return (
    <div>
      <PageHeader title="My Sales" subtitle="Orders buyers placed on your listings." />
      {orders === null ? <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-stone-200" />)}</div>
        : orders.length ? (
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o.id} className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{o.listingTitle}</p>
                <p className="text-xs text-stone-400">Buyer: {o.buyer?.name || o.buyerId} ({o.buyer?.email}) · {new Date(o.createdAt).toLocaleDateString()}</p>
                <div className="mt-1.5 flex flex-wrap gap-2"><StatusBadge value={o.status} /><StatusBadge value={o.paymentStatus} /><span className="text-sm font-bold">{formatBDT(o.amount)}</span></div>
              </div>
              <div className="flex shrink-0 gap-2">
                {o.status === "confirmed" && <button onClick={() => ship(o)} className={`${btnPrimary} px-4 py-2 text-sm`}><Truck className="h-4 w-4" /> Mark shipped</button>}
                <Link href={`/dashboard/user/orders/${o.id}`} className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-semibold hover:border-brand hover:text-brand">Details</Link>
              </div>
            </div>
          ))}
        </div>
      ) : <EmptyState title="No sales yet" body="When a buyer pays for your listing, the order appears here for shipping." actionLabel="View my listings" actionHref="/dashboard/seller/listings" />}
    </div>
  );
}
