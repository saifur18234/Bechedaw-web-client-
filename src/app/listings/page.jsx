/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount sets loading/data state */
"use client";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, Heart } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../lib/api";
import { authClient } from "../lib/auth-client";
import ListingCard from "../components/ListingCard";
import { SkeletonCard, EmptyState, inputCls, btnGhost, btnPrimary } from "../components/shared";

const CONDITIONS = ["new", "like-new", "used", "refurbished"];
const SORTS = [
  { v: "newest", label: "Newest first" },
  { v: "price-asc", label: "Price: low to high" },
  { v: "price-desc", label: "Price: high to low" },
  { v: "popular", label: "Most popular" },
];

function BrowseInner() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { data: session } = authClient.useSession();
  const user = session?.user;

  const [categories, setCategories] = useState([]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [wishlist, setWishlist] = useState(new Set());
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [draft, setDraft] = useState({ minPrice: "", maxPrice: "", location: "" });

  const query = useMemo(() => ({
    search: params.get("search") || "",
    categoryId: params.get("categoryId") || "",
    condition: params.get("condition") || "",
    minPrice: params.get("minPrice") || "",
    maxPrice: params.get("maxPrice") || "",
    location: params.get("location") || "",
    sort: params.get("sort") || "newest",
    page: params.get("page") || "1",
  }), [params]);

  const push = useCallback((patch, resetPage = true) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === "" || v == null) next.delete(k); else next.set(k, String(v));
    }
    if (resetPage) next.delete("page");
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }, [params, pathname, router]);

  useEffect(() => { api.get("/api/categories", { auth: false }).then((r) => setCategories(r.data || [])).catch(() => {}); }, []);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) if (v) qs.set(k, v);
    qs.set("limit", "12");
    try {
      const r = await api.get(`/api/listings?${qs.toString()}`, { auth: false });
      setData(r);
    } catch (e) { setError(e.message); setData(null); }
    finally { setLoading(false); }
  }, [query]);
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!user) return;
    api.get("/api/users/me").then((r) => setWishlist(new Set(r.data?.wishlist || []))).catch(() => {});
  }, [user]);

  async function toggleWishlist(listing) {
    if (!user) { toast.error("Login to save items to your wishlist"); router.push("/login"); return; }
    const has = wishlist.has(listing.id);
    setWishlist((w) => { const n = new Set(w); has ? n.delete(listing.id) : n.add(listing.id); return n; });
    try {
      if (has) await api.delete(`/api/users/me/wishlist/${listing.id}`);
      else await api.post(`/api/users/me/wishlist/${listing.id}`, {});
      toast.success(has ? "Removed from wishlist" : "Saved to wishlist");
    } catch (e) { toast.error(e.message); setWishlist((w) => { const n = new Set(w); has ? n.add(listing.id) : n.delete(listing.id); return n; }); }
  }

  const items = data?.items || [];
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold tracking-tight">Browse listings</h1>
      <p className="mt-1 text-sm text-stone-500">
        {data ? `${data.total} approved listing${data.total === 1 ? "" : "s"} found` : "Approved, available listings from verified sellers"}
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className={`${filtersOpen ? "block" : "hidden"} h-fit rounded-2xl border border-stone-200 bg-white p-5 lg:sticky lg:top-24 lg:block`}>
          <h2 className="flex items-center gap-2 font-display font-bold"><SlidersHorizontal className="h-4 w-4" /> Filters</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-600">Category</label>
              <select value={query.categoryId} onChange={(e) => push({ categoryId: e.target.value })} className={inputCls}>
                <option value="">All categories</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-600">Condition</label>
              <select value={query.condition} onChange={(e) => push({ condition: e.target.value })} className={inputCls}>
                <option value="">Any condition</option>
                {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div><label className="mb-1.5 block text-xs font-semibold text-stone-600">Min ৳</label><input type="number" min="0" value={draft.minPrice} placeholder={query.minPrice || "0"} onChange={(e) => setDraft({ ...draft, minPrice: e.target.value })} className={inputCls} /></div>
              <div><label className="mb-1.5 block text-xs font-semibold text-stone-600">Max ৳</label><input type="number" min="0" value={draft.maxPrice} placeholder={query.maxPrice || "Any"} onChange={(e) => setDraft({ ...draft, maxPrice: e.target.value })} className={inputCls} /></div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-600">Location</label>
              <input value={draft.location} placeholder={query.location || "e.g. Dhaka"} onChange={(e) => setDraft({ ...draft, location: e.target.value })} className={inputCls} />
            </div>
            <button className={`${btnPrimary} w-full`} onClick={() => push({ minPrice: draft.minPrice, maxPrice: draft.maxPrice, location: draft.location })}>Apply filters</button>
            <button className={`${btnGhost} w-full`} onClick={() => { setDraft({ minPrice: "", maxPrice: "", location: "" }); router.replace(pathname); }}>Clear all</button>
          </div>
        </aside>

        <div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <form className="relative flex-1" onSubmit={(e) => { e.preventDefault(); push({ search: e.target.search.value.trim() }); }}>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input name="search" key={query.search} defaultValue={query.search} placeholder="Search by title or description…" className={`${inputCls} pl-9`} />
            </form>
            <select value={query.sort} onChange={(e) => push({ sort: e.target.value })} className={`${inputCls} sm:w-52`} aria-label="Sort by">
              {SORTS.map((s) => <option key={s.v} value={s.v}>{s.label}</option>)}
            </select>
            <button className={`${btnGhost} lg:hidden`} onClick={() => setFiltersOpen(!filtersOpen)}><SlidersHorizontal className="h-4 w-4" /> Filters</button>
          </div>

          {error ? (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error} <button className="font-semibold underline" onClick={load}>Retry</button></div>
          ) : loading ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}</div>
          ) : items.length ? (
            <>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((l) => <ListingCard key={l.id} listing={l} wishlisted={wishlist.has(l.id)} onToggleWishlist={toggleWishlist} />)}
              </div>
              {data.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <button disabled={Number(query.page) <= 1} onClick={() => push({ page: Number(query.page) - 1 }, false)} className={`${btnGhost} disabled:opacity-40`}>Previous</button>
                  <span className="text-sm text-stone-600">Page {data.page} of {data.totalPages}</span>
                  <button disabled={Number(query.page) >= data.totalPages} onClick={() => push({ page: Number(query.page) + 1 }, false)} className={`${btnGhost} disabled:opacity-40`}>Next</button>
                </div>
              )}
            </>
          ) : (
            <div className="mt-6"><EmptyState title="No listings match those filters" body="Try a different search term, widen the price range, or clear the filters." actionLabel="Clear filters" actionHref="/listings" /></div>
          )}
          {user && <p className="mt-4 flex items-center gap-1.5 text-xs text-stone-400"><Heart className="h-3.5 w-3.5" /> Tap the heart on any card to save it to your wishlist.</p>}
        </div>
      </div>
    </div>
  );
}

export default function BrowsePage() {
  return <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10"><div className="h-8 w-64 animate-pulse rounded bg-stone-200" /></div>}><BrowseInner /></Suspense>;
}
