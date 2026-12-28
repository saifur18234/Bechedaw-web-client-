/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount sets loading/data state */
"use client";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../../../lib/api";
import { PageHeader, StatusBadge, EmptyState, btnPrimary } from "../../../components/shared";

function SellersInner() {
  const params = useSearchParams();
  const init = params.get("status") || "";
  const [apps, setApps] = useState(null);
  const [sellers, setSellers] = useState([]);
  const [filter, setFilter] = useState(init);
  const [loadError, setLoadError] = useState(false);
  const loadSeq = useRef(0);

  // Decoupled fetches: a seller-users failure must never erase successfully
  // loaded applications (and vice versa). The sequence guard drops stale
  // responses so an older tab request cannot overwrite the latest filter.
  const load = useCallback(async () => {
    const seq = ++loadSeq.current;
    setApps(null);
    setLoadError(false);
    const [aRes, uRes] = await Promise.allSettled([
      api.get(`/api/seller-applications${filter ? `?status=${filter}` : ""}`),
      api.get("/api/users?role=seller&limit=100"),
    ]);
    if (seq !== loadSeq.current) return;
    if (aRes.status === "fulfilled") setApps(aRes.value.data || []);
    else { setApps([]); setLoadError(true); }
    if (uRes.status === "fulfilled") setSellers(uRes.value.items || []);
  }, [filter]);
  useEffect(() => { load(); }, [load]);

  async function review(id, decision) {
    try { await api.patch(`/api/seller-applications/${id}/review`, { decision }); toast.success(`Application ${decision}`); load(); }
    catch (e) { toast.error(e.message); }
  }
  async function setSellerStatus(id, sellerStatus, role) {
    try { await api.patch(`/api/users/${id}/admin`, { sellerStatus, ...(role ? { role } : {}) }); toast.success("Seller updated"); load(); }
    catch (e) { toast.error(e.message); }
  }

  return (
    <div>
      <PageHeader title="Manage Sellers" subtitle="Review applications and manage seller accounts." />
      <div className="mb-4 flex flex-wrap gap-2">
        {["", "pending", "approved", "rejected"].map((s) => (
          <button key={s || "all"} onClick={() => setFilter(s)} className={`rounded-full border px-3.5 py-1.5 text-sm font-medium capitalize ${filter === s ? "border-brand bg-brand text-white" : "border-stone-300 bg-white text-stone-600 hover:border-brand"}`}>{s || "All applications"}</button>
        ))}
      </div>

      <h2 className="font-display text-lg font-bold">Seller applications</h2>
      {apps === null ? <div className="mt-3 h-32 animate-pulse rounded-2xl bg-stone-200" /> : loadError ? (
        <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>Couldn&apos;t load seller applications. Please try again.</p>
          <button onClick={load} className={`${btnPrimary} mt-3`}>Retry</button>
        </div>
      ) : apps.length ? (
        <div className="mt-3 space-y-3">
          {apps.map((a) => (
            <div key={a.id} className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-display font-bold">{a.businessName} <StatusBadge value={a.status} /></p>
                <p className="text-xs text-stone-400">{new Date(a.createdAt).toLocaleString()}</p>
              </div>
              <div className="mt-3 rounded-lg bg-stone-50 px-3 py-2.5 text-sm">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-400">Applicant Information</p>
                <p className="mt-1"><span className="text-stone-500">Applicant Name:</span> <span className="font-medium text-stone-800">{a.applicant?.name || "Unknown applicant"}</span></p>
                <p><span className="text-stone-500">Applicant Email:</span> <span className="break-all font-medium text-stone-800">{a.applicant?.email || "—"}</span></p>
              </div>
              <p className="mt-2 text-sm text-stone-600">{a.businessDescription}</p>
              {a.nidOrDocument && <p className="mt-1 text-sm">NID/document: <a href={a.nidOrDocument} target="_blank" rel="noreferrer" className="break-all font-medium text-brand hover:underline">{a.nidOrDocument}</a></p>}
              {a.status === "pending" && (
                <div className="mt-3 flex gap-2">
                  <button onClick={() => review(a.id, "approved")} className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark"><CheckCircle2 className="h-4 w-4" /> Approve</button>
                  <button onClick={() => review(a.id, "rejected")} className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"><XCircle className="h-4 w-4" /> Reject</button>
                </div>
              )}
              {a.reviewedAt && <p className="mt-2 text-xs text-stone-400">Reviewed {new Date(a.reviewedAt).toLocaleString()} by {a.reviewedBy?.slice(0, 8)}…</p>}
            </div>
          ))}
        </div>
      ) : <div className="mt-3"><EmptyState title="No applications in this filter" body="New seller applications will appear here." /></div>}

      <h2 className="mt-8 font-display text-lg font-bold">Seller accounts</h2>
      {sellers.length ? (
        <div className="mt-3 overflow-x-auto rounded-2xl border border-stone-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b border-stone-100 text-xs text-stone-400"><th className="px-4 py-3">Seller</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Banned</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
            <tbody>
              {sellers.map((s) => (
                <tr key={s.id} className="border-b border-stone-50 last:border-0">
                  <td className="px-4 py-3"><p className="font-semibold">{s.businessName || s.name}</p><p className="text-xs text-stone-400">{s.email}</p></td>
                  <td className="px-4 py-3"><StatusBadge value={s.sellerStatus} /></td>
                  <td className="px-4 py-3">{s.isBanned ? "Yes" : "No"}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <Link href={`/listings?sellerId=`} className="hidden" />
                      {s.sellerStatus !== "approved" && <button onClick={() => setSellerStatus(s.id, "approved")} className="rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-semibold hover:border-brand hover:text-brand">Approve</button>}
                      {s.sellerStatus === "approved" && <button onClick={() => setSellerStatus(s.id, "rejected")} className="rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:border-red-300">Suspend</button>}
                      <button onClick={() => setSellerStatus(s.id, s.sellerStatus, s.isBanned ? undefined : undefined) || api.patch(`/api/users/${s.id}/admin`, { isBanned: !s.isBanned }).then(() => { toast.success(s.isBanned ? "Unbanned" : "Banned"); load(); })} className="rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-semibold hover:border-red-300 hover:text-red-600">{s.isBanned ? "Unban" : "Ban"}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="mt-2 text-sm text-stone-500">No seller accounts yet.</p>}
    </div>
  );
}
export default function AdminSellersPage() {
  return <Suspense><SellersInner /></Suspense>;
}
