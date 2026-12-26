"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { List, CheckCircle2, Clock, XCircle, Wallet, Package, Truck } from "lucide-react";
import { api, formatBDT } from "../../lib/api";
import { authClient } from "../../lib/auth-client";
import { PageHeader, EmptyState, btnPrimary } from "../../components/shared";

export default function SellerOverview() {
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const approved = user?.sellerStatus === "approved";
  useEffect(() => {
    if (!approved) return;
    api.get("/api/dashboard/seller").then((r) => setData(r.data)).catch((e) => setError(e.message));
  }, [approved]);

  if (!user) return <div className="h-40 animate-pulse rounded-2xl bg-stone-200" />;

  if (!approved) {
    return (
      <div>
        <PageHeader title="Seller Dashboard" subtitle="Your seller application status" />
        {user.sellerStatus === "pending" ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
            <Clock className="h-8 w-8 text-amber-600" />
            <h2 className="mt-3 font-display text-xl font-bold">Application pending</h2>
            <p className="mt-1 max-w-lg text-sm text-amber-800">An admin is reviewing {user.businessName ? <b>{user.businessName}</b> : "your business"}. You&apos;ll be notified here when it&apos;s approved — until then, listing creation stays locked, but you can still buy like any user.</p>
            <Link href="/dashboard/seller/purchases" className={`${btnPrimary} mt-4`}>View my purchases</Link>
          </div>
        ) : user.sellerStatus === "rejected" ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <XCircle className="h-8 w-8 text-red-600" />
            <h2 className="mt-3 font-display text-xl font-bold">Application rejected</h2>
            <p className="mt-1 max-w-lg text-sm text-red-800">You remain a buyer. You can submit a new application with updated business details.</p>
            <Link href="/become-a-seller" className={`${btnPrimary} mt-4`}>Re-apply as seller</Link>
          </div>
        ) : (
          <EmptyState title="Seller access pending" body="Complete your seller application to unlock the seller dashboard." actionLabel="Apply to become a seller" actionHref="/become-a-seller" />
        )}
      </div>
    );
  }

  if (error) return <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>;
  if (!data) return <div className="grid gap-4 sm:grid-cols-3">{[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-stone-200" />)}</div>;

  const stats = [
    { icon: List, label: "Total listings", value: data.totalListings },
    { icon: CheckCircle2, label: "Active listings", value: data.activeListings },
    { icon: Clock, label: "Pending listings", value: data.pendingListings },
    { icon: Package, label: "Sold listings", value: data.soldListings },
    { icon: Wallet, label: "Total revenue", value: formatBDT(data.revenue) },
    { icon: Truck, label: "Pending shipments", value: data.pendingShipments },
  ];
  const maxRev = Math.max(1, ...(data.monthlySales || []).map((m) => m.revenue));

  return (
    <div>
      <PageHeader title="Seller Overview" subtitle={`${user.businessName || user.name} · approved seller`}>
        <Link href="/dashboard/seller/listings/create" className={btnPrimary}>+ New listing</Link>
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-stone-200 bg-white p-5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/10 text-brand"><s.icon className="h-5 w-5" /></span>
            <p className="mt-3 font-display text-2xl font-bold">{s.value}</p>
            <p className="text-sm text-stone-500">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <h2 className="font-display font-bold">Monthly sales</h2>
          {data.monthlySales?.length ? (
            <div className="mt-4 flex h-36 items-end gap-2">
              {data.monthlySales.map((m) => (
                <div key={m.month} className="flex flex-1 flex-col items-center gap-1">
                  <span className="text-[11px] font-medium text-stone-500">{formatBDT(m.revenue)}</span>
                  <div className="w-full rounded-t-md bg-brand/80" style={{ height: `${Math.max(6, (m.revenue / maxRev) * 96)}px` }} />
                  <span className="text-[11px] text-stone-400">{m.month}</span>
                </div>
              ))}
            </div>
          ) : <p className="mt-2 text-sm text-stone-500">No paid sales yet this period.</p>}
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between"><h2 className="font-display font-bold">Recent orders received</h2><Link href="/dashboard/seller/sales" className="text-sm font-semibold text-brand hover:underline">All sales</Link></div>
          {data.recentOrders?.length ? (
            <ul className="mt-2 divide-y divide-stone-100">
              {data.recentOrders.map((o) => (
                <li key={o.id} className="flex items-center justify-between py-2.5 text-sm">
                  <Link href={`/dashboard/user/orders/${o.id}`} className="truncate font-medium hover:text-brand">{o.listingTitle}</Link>
                  <span className="font-bold">{formatBDT(o.amount)}</span>
                </li>
              ))}
            </ul>
          ) : <p className="mt-2 text-sm text-stone-500">Orders from buyers will appear here.</p>}
        </div>
      </div>
    </div>
  );
}
