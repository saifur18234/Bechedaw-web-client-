/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount sets loading/data state */
"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Search, CheckCircle2, XCircle, Star, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { api, formatBDT } from "../../../lib/api";
import { PageHeader, StatusBadge, EmptyState, inputCls } from "../../../components/shared";

export default function AdminListingsPage() {
  const [data, setData] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    const qs = new URLSearchParams({ page: String(page), limit: "20", sort });
    if (search) qs.set("search", search);
    if (status) qs.set("status", status);
    try { const r = await api.get(`/api/listings/admin/all?${qs.toString()}`); setData(r); }
    catch { setData({ items: [], total: 0, totalPages: 1 }); }
  }, [search, status, sort, page]);
  useEffect(() => { load(); }, [load]);

  async function act(id, action, msg) {
    try { await api.patch(`/api/listings/${id}/moderate`, { action }); toast.success(msg); load(); }
    catch (e) { toast.error(e.message); }
  }
  async function remove(l) {
    if (!window.confirm(`Remove "${l.title}" permanently?`)) return;
    try { await api.delete(`/api/listings/${l.id}`); toast.success("Listing removed"); load(); }
    catch (e) { toast.error(e.message); }
  }

  return (
    <div>
      <PageHeader title="Manage Listings" subtitle={data ? `${data.total} listing(s) across all sellers` : ""} />
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search title/description…" className={`${inputCls} pl-9`} />
        </div>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={`${inputCls} sm:w-44`}>
          <option value="">All statuses</option>{["pending", "approved", "rejected", "sold", "active"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className={`${inputCls} sm:w-44`}>
          <option value="newest">Newest</option><option value="price-asc">Price ↑</option><option value="price-desc">Price ↓</option><option value="popular">Most viewed</option>
        </select>
      </div>

      {data === null ? <div className="h-40 animate-pulse rounded-2xl bg-stone-200" /> : data.items?.length ? (
        <>
          <div className="space-y-3">
            {data.items.map((l) => (
              <div key={l.id} className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:flex-row sm:items-center">
                {l.images?.[0] ? <img src={l.images[0]} alt="" className="h-16 w-20 rounded-xl border border-stone-100 object-cover" /> : <div className="grid h-16 w-20 place-items-center rounded-xl bg-stone-100 font-display font-bold text-stone-400">৳</div>}
                <div className="min-w-0 flex-1">
                  <Link href={`/listings/${l.id}`} className="truncate font-semibold hover:text-brand">{l.title}</Link>
                  <p className="text-xs text-stone-400">{l.categoryName} · {l.location} · seller {l.seller?.name || l.sellerId?.slice(0, 8)} · {l.views || 0} views</p>
                  <div className="mt-1 flex items-center gap-2"><StatusBadge value={l.status} />{l.isFeatured && <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold">Featured</span>}<span className="font-bold">{formatBDT(l.price)}</span></div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {l.status === "pending" && <><button onClick={() => act(l.id, "approve", "Listing approved")} className="inline-flex items-center gap-1 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white"><CheckCircle2 className="h-3.5 w-3.5" /> Approve</button><button onClick={() => act(l.id, "reject", "Listing rejected")} className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600"><XCircle className="h-3.5 w-3.5" /> Reject</button></>}
                  <button onClick={() => act(l.id, l.isFeatured ? "unfeature" : "feature", l.isFeatured ? "Unfeatured" : "Featured")} className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-semibold hover:border-brand hover:text-brand"><Star className="h-3.5 w-3.5" /> {l.isFeatured ? "Unfeature" : "Feature"}</button>
                  <button onClick={() => remove(l)} className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" /> Remove</button>
                </div>
              </div>
            ))}
          </div>
          {data.totalPages > 1 && (
            <div className="mt-5 flex items-center justify-center gap-3 text-sm">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-stone-300 px-4 py-2 font-medium disabled:opacity-40">Previous</button>
              <span>Page {data.page} of {data.totalPages}</span>
              <button disabled={page >= data.totalPages} onClick={() => setPage(page + 1)} className="rounded-lg border border-stone-300 px-4 py-2 font-medium disabled:opacity-40">Next</button>
            </div>
          )}
        </>
      ) : <EmptyState title="No listings match" body="Try another search or status filter." />}
    </div>
  );
}
