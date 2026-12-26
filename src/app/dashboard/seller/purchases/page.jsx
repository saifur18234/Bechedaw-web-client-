"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api, formatBDT } from "../../../lib/api";
import { PageHeader, StatusBadge, EmptyState, btnGhost } from "../../../components/shared";

export default function SellerPurchasesPage() {
  const [orders, setOrders] = useState(null);
  useEffect(() => {
    api.get("/api/orders/purchases?limit=50").then((r) => setOrders(r.items || [])).catch(() => setOrders([]));
  }, []);
  return (
    <div>
      <PageHeader title="My Purchases" subtitle="As a seller you can also buy — these are your orders as a buyer." />
      {orders === null ? <div className="h-40 animate-pulse rounded-2xl bg-stone-200" />
        : orders.length ? (
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o.id} className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{o.listingTitle}</p>
                <p className="text-xs text-stone-400">Seller: {o.seller?.name || o.sellerId}</p>
                <div className="mt-1 flex gap-2"><StatusBadge value={o.status} /><StatusBadge value={o.paymentStatus} /><span className="text-sm font-bold">{formatBDT(o.amount)}</span></div>
              </div>
              <Link href={`/dashboard/user/orders/${o.id}`} className={`${btnGhost} px-4 py-2 text-sm`}>Details</Link>
            </div>
          ))}
        </div>
      ) : <EmptyState title="No purchases yet" body="Browse the marketplace and buy like any other user." actionLabel="Browse listings" actionHref="/listings" />}
    </div>
  );
}
