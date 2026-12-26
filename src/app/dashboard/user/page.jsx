"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, Wallet, Heart, Star } from "lucide-react";
import { api, formatBDT } from "../../lib/api";
import { PageHeader, StatusBadge, EmptyState } from "../../components/shared";

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/10 text-brand"><Icon className="h-5 w-5" /></span>
      <p className="mt-3 font-display text-2xl font-bold">{value}</p>
      <p className="text-sm text-stone-500">{label}</p>
    </div>
  );
}

export default function UserOverview() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api.get("/api/dashboard/user").then((r) => setData(r.data)).catch((e) => setError(e.message)); }, []);

  if (error) return <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>;
  if (!data) return <div className="grid gap-4 sm:grid-cols-3">{[1, 2, 3].map((i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-stone-200" />)}</div>;

  return (
    <div>
      <PageHeader title="My Dashboard" subtitle="Your orders, spending and saved items at a glance." />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat icon={Package} label="Total orders" value={data.totalOrders} />
        <Stat icon={Wallet} label="Total spent" value={formatBDT(data.totalSpent)} />
        <Stat icon={Heart} label="Wishlist items" value={data.wishlistCount} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between"><h2 className="font-display font-bold">Recent orders</h2><Link href="/dashboard/user/orders" className="text-sm font-semibold text-brand hover:underline">View all</Link></div>
          {data.recentOrders?.length ? (
            <ul className="mt-3 divide-y divide-stone-100">
              {data.recentOrders.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 py-3">
                  <Link href={`/dashboard/user/orders/${o.id}`} className="min-w-0">
                    <p className="truncate text-sm font-semibold hover:text-brand">{o.listingTitle}</p>
                    <p className="text-xs text-stone-400">{new Date(o.createdAt).toLocaleDateString()}</p>
                  </Link>
                  <div className="flex shrink-0 items-center gap-2"><span className="text-sm font-bold">{formatBDT(o.amount)}</span><StatusBadge value={o.paymentStatus} /></div>
                </li>
              ))}
            </ul>
          ) : <p className="mt-3 text-sm text-stone-500">No orders yet. <Link href="/listings" className="font-semibold text-brand hover:underline">Browse listings</Link></p>}
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between"><h2 className="font-display font-bold">Recent reviews</h2><Link href="/dashboard/user/reviews" className="text-sm font-semibold text-brand hover:underline">View all</Link></div>
          {data.recentReviews?.length ? (
            <ul className="mt-3 divide-y divide-stone-100">
              {data.recentReviews.map((r) => (
                <li key={r.id} className="py-3">
                  <span className="flex text-amber-500">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-4 w-4 ${i < r.rating ? "fill-current" : "text-stone-300"}`} />)}</span>
                  <p className="mt-1 text-sm text-stone-600">{r.comment || "No comment"}</p>
                </li>
              ))}
            </ul>
          ) : <p className="mt-3 text-sm text-stone-500">You haven&apos;t reviewed anything yet. Reviews unlock after delivery.</p>}
        </div>
      </div>
    </div>
  );
}
