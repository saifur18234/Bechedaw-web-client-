/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount sets loading/data state */
"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Eye, Pencil, Trash2, PlusCircle } from "lucide-react";
import toast from "react-hot-toast";
import { api, formatBDT } from "../../../lib/api";
import { authClient } from "../../../lib/auth-client";
import { PageHeader, StatusBadge, EmptyState, btnPrimary } from "../../../components/shared";
import BecomeSellerForm from "../../../components/BecomeSellerForm";

export default function MyListingsPage() {
  const { data: session } = authClient.useSession();
  const approved = session?.user?.sellerStatus === "approved";
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("");

  const load = useCallback(async () => {
    try {
      const r = await api.get(`/api/listings/mine?limit=50${status ? `&status=${status}` : ""}`);
      setData(r);
    } catch { setData({ items: [] }); }
  }, [status]);
  useEffect(() => { if (approved) load(); }, [approved, load]);

  async function remove(l) {
    if (!window.confirm(`Delete "${l.title}"? Past orders for it are kept for your records.`)) return;
    try { await api.delete(`/api/listings/${l.id}`); toast.success("Listing deleted"); load(); }
    catch (e) { toast.error(e.message); }
  }

  if (session?.user && !approved) {
    return <div><PageHeader title="My Listings" /><BecomeSellerForm /></div>;
  }
  return (
    <div>
      <PageHeader title="My Listings" subtitle={data ? `${data.total} listing(s)` : ""}>
        <Link href="/dashboard/seller/listings/create" className={btnPrimary}><PlusCircle className="h-4 w-4" /> Create listing</Link>
      </PageHeader>
      <div className="mb-4 flex flex-wrap gap-2">
        {["", "pending", "approved", "rejected", "sold"].map((s) => (
          <button key={s || "all"} onClick={() => setStatus(s)} className={`rounded-full border px-3.5 py-1.5 text-sm font-medium capitalize ${status === s ? "border-brand bg-brand text-white" : "border-stone-300 bg-white text-stone-600 hover:border-brand"}`}>{s || "All"}</button>
        ))}
      </div>
      {data === null ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-stone-200" />)}</div>
      ) : data.items?.length ? (
        <div className="space-y-3">
          {data.items.map((l) => (
            <div key={l.id} className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:flex-row sm:items-center">
              {l.images?.[0] ? <img src={l.images[0]} alt="" className="h-16 w-20 rounded-xl border border-stone-100 object-cover" /> : <div className="grid h-16 w-20 place-items-center rounded-xl bg-stone-100 font-display font-bold text-stone-400">৳</div>}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{l.title}</p>
                <p className="text-xs text-stone-400">{l.categoryName} · {l.location} · <span className="inline-flex items-center gap-1"><Eye className="h-3 w-3" />{l.views || 0}</span></p>
                <div className="mt-1.5 flex items-center gap-2"><StatusBadge value={l.status} />{l.isFeatured && <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold">Featured</span>}<span className="font-display font-bold text-brand-dark">{formatBDT(l.price)}</span></div>
              </div>
              <div className="flex shrink-0 gap-2">
                <Link href={`/listings/${l.id}`} className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-medium hover:border-brand hover:text-brand">View</Link>
                <Link href={`/dashboard/seller/listings/${l.id}/edit`} className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-3 py-2 text-sm font-medium hover:border-brand hover:text-brand"><Pencil className="h-3.5 w-3.5" /> Edit</Link>
                <button onClick={() => remove(l)} className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      ) : <EmptyState title="No listings here yet" body="Create your first listing — it goes live after admin approval." actionLabel="Create a listing" actionHref="/dashboard/seller/listings/create" />}
    </div>
  );
}
