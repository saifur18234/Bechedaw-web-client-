"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Users, Store, Clock, List, Package, Wallet } from "lucide-react";
import { api, formatBDT } from "../../lib/api";
import { PageHeader } from "../../components/shared";

function Stat({ icon: Icon, label, value, href }) {
  const inner = (
    <>
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/10 text-brand"><Icon className="h-5 w-5" /></span>
      <p className="mt-3 font-display text-2xl font-bold">{value}</p>
      <p className="text-sm text-stone-500">{label}</p>
    </>
  );
  return href ? <Link href={href} className="rounded-2xl border border-stone-200 bg-white p-5 transition hover:border-brand/40">{inner}</Link> : <div className="rounded-2xl border border-stone-200 bg-white p-5">{inner}</div>;
}
function Bars({ data, k, label }) {
  const max = Math.max(1, ...(data || []).map((d) => d[k]));
  return (
    <div>
      <div className="flex h-32 items-end gap-2">
        {(data || []).map((d) => (
          <div key={d.month} className="flex flex-1 flex-col items-center gap-1">
            <span className="text-[10px] text-stone-500">{k === "revenue" ? formatBDT(d[k]) : d[k]}</span>
            <div className="w-full rounded-t-md bg-brand/80" style={{ height: `${Math.max(5, (d[k] / max) * 84)}px` }} />
            <span className="text-[10px] text-stone-400">{d.month}</span>
          </div>
        ))}
      </div>
      {(!data || !data.length) && <p className="text-sm text-stone-400">No data yet.</p>}
      <p className="sr-only">{label}</p>
    </div>
  );
}

export default function AdminOverview() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api.get("/api/dashboard/admin").then((r) => setData(r.data)).catch((e) => setError(e.message)); }, []);
  if (error) return <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>;
  if (!data) return <div className="grid gap-4 sm:grid-cols-3">{[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-stone-200" />)}</div>;

  return (
    <div>
      <PageHeader title="Admin Overview" subtitle="Platform-wide analytics, calculated with MongoDB aggregations." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Stat icon={Users} label="Total users" value={data.totalUsers} href="/dashboard/admin/users" />
        <Stat icon={Store} label="Total sellers" value={data.totalSellers} href="/dashboard/admin/sellers" />
        <Stat icon={Clock} label={`Pending sellers (${data.pendingApplications ?? 0} applications)`} value={data.pendingSellers} href="/dashboard/admin/sellers?status=pending" />
        <Stat icon={List} label="Total listings" value={data.totalListings} href="/dashboard/admin/listings" />
        <Stat icon={Package} label="Total orders" value={data.totalOrders} href="/dashboard/admin/orders" />
        <Stat icon={Wallet} label="Total revenue (paid)" value={formatBDT(data.revenue)} href="/dashboard/admin/transactions" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-stone-200 bg-white p-5"><h2 className="font-display font-bold">Order &amp; revenue trend (6 months)</h2><div className="mt-4"><Bars data={data.monthlyOrders} k="orders" label="orders" /></div></div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5"><h2 className="font-display font-bold">Listing trend (6 months)</h2><div className="mt-4"><Bars data={data.monthlyListings} k="listings" label="listings" /></div></div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <h2 className="font-display font-bold">Listing status distribution</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {Object.entries(data.listingsByStatus || {}).map(([k, v]) => <li key={k} className="flex justify-between capitalize"><span>{k}</span><b>{v}</b></li>)}
            {!Object.keys(data.listingsByStatus || {}).length && <li className="text-stone-400">No listings yet.</li>}
          </ul>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <h2 className="font-display font-bold">Popular categories</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {(data.popularCategories || []).map((c) => <li key={c.categoryId} className="flex justify-between"><span>{c.categoryName || "Unknown"}</span><b>{c.count} listings · {c.views} views</b></li>)}
            {!data.popularCategories?.length && <li className="text-stone-400">No category data yet.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
