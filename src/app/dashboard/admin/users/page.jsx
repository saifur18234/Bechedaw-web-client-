/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount sets loading/data state */
"use client";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, Ban, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../../../lib/api";
import { PageHeader, StatusBadge, EmptyState, inputCls } from "../../../components/shared";

function UsersInner() {
  const params = useSearchParams();
  const [data, setData] = useState(null);
  const [q, setQ] = useState(params.get("search") || "");
  const [role, setRole] = useState(params.get("role") || "");

  const load = useCallback(async () => {
    const qs = new URLSearchParams({ limit: "50" });
    if (q) qs.set("search", q);
    if (role) qs.set("role", role);
    try { const r = await api.get(`/api/users?${qs.toString()}`); setData(r.items || []); }
    catch { setData([]); }
  }, [q, role]);
  useEffect(() => { load(); }, [load]);

  async function patch(id, body, msg) {
    try { await api.patch(`/api/users/${id}/admin`, body); toast.success(msg); load(); }
    catch (e) { toast.error(e.message); }
  }

  return (
    <div>
      <PageHeader title="Manage Users" subtitle="Search, ban/unban and promote users. Actions are enforced on the server." />
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or email…" className={`${inputCls} pl-9`} />
        </div>
        <select value={role} onChange={(e) => setRole(e.target.value)} className={`${inputCls} sm:w-44`}>
          <option value="">All roles</option><option value="user">Buyer</option><option value="seller">Seller</option><option value="admin">Admin</option>
        </select>
      </div>
      {data === null ? <div className="h-40 animate-pulse rounded-2xl bg-stone-200" /> : data.length ? (
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b border-stone-100 text-xs uppercase tracking-wide text-stone-400"><th className="px-4 py-3">User</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Seller status</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
            <tbody>
              {data.map((u) => (
                <tr key={u.id} className="border-b border-stone-50 last:border-0">
                  <td className="px-4 py-3"><p className="font-semibold">{u.name}</p><p className="text-xs text-stone-400">{u.email}</p></td>
                  <td className="px-4 py-3 capitalize">{u.role}</td>
                  <td className="px-4 py-3">{u.sellerStatus && u.sellerStatus !== "none" ? <StatusBadge value={u.sellerStatus} /> : "—"}</td>
                  <td className="px-4 py-3">{u.isBanned ? <span className="font-semibold text-red-600">Banned</span> : <span className="text-emerald-600 font-medium">Active</span>}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      {u.role === "user" && !u.isBanned && u.sellerStatus !== "pending" && <button onClick={() => patch(u.id, { role: "seller", sellerStatus: "approved" }, "Promoted to approved seller")} className="rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-semibold hover:border-brand hover:text-brand">Make seller</button>}
                      {u.role === "user" && u.sellerStatus === "pending" && <span className="px-2 text-xs text-stone-400">Review application in Manage Sellers</span>}
                      {u.isBanned
                        ? <button onClick={() => patch(u.id, { isBanned: false }, "User unbanned")} className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"><CheckCircle2 className="h-3.5 w-3.5" /> Unban</button>
                        : <button disabled={u.role === "admin"} onClick={() => patch(u.id, { isBanned: true }, "User banned")} className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-40"><Ban className="h-3.5 w-3.5" /> Ban</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <EmptyState title="No users found" body="Try a different search or role filter." />}
    </div>
  );
}
export default function AdminUsersPage() {
  return <Suspense><UsersInner /></Suspense>;
}
