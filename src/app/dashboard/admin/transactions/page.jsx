"use client";
import { useEffect, useState } from "react";
import { api, formatBDT } from "../../../lib/api";
import { PageHeader, StatusBadge, EmptyState } from "../../../components/shared";

export default function AdminTransactionsPage() {
  const [rows, setRows] = useState(null);
  useEffect(() => { api.get("/api/payments").then((r) => setRows(r.data || [])).catch(() => setRows([])); }, []);
  return (
    <div>
      <PageHeader title="Transactions" subtitle="Stripe payments recorded by the backend (verified server-side, no webhooks)." />
      {rows === null ? <div className="h-40 animate-pulse rounded-2xl bg-stone-200" /> : rows.length ? (
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b border-stone-100 text-xs text-stone-400"><th className="px-4 py-3">Transaction</th><th className="px-4 py-3">Order</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Method</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Date</th></tr></thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className="border-b border-stone-50 last:border-0">
                  <td className="max-w-44 truncate px-4 py-3 font-mono text-xs">{p.transactionId || p.sessionId || "—"}</td>
                  <td className="px-4 py-3 font-mono text-xs">{p.orderId?.slice(0, 8)}…</td>
                  <td className="px-4 py-3 font-bold">{formatBDT(p.amount)}</td>
                  <td className="px-4 py-3 capitalize">{p.method}</td>
                  <td className="px-4 py-3"><StatusBadge value={p.status} /></td>
                  <td className="px-4 py-3 text-xs text-stone-400">{new Date(p.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <EmptyState title="No transactions yet" body="Completed Stripe checkouts will be listed here." />}
    </div>
  );
}
