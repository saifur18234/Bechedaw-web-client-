/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount sets loading/data state */
"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import toast from "react-hot-toast";
import { api, formatBDT } from "../../../lib/api";
import {
  PageHeader,
  StatusBadge,
  EmptyState,
  inputCls,
} from "../../../components/shared";

export default function AdminOrdersPage() {
  const [data, setData] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");

  const load = useCallback(async () => {
    const qs = new URLSearchParams({ limit: "50" });
    if (search) qs.set("search", search);
    if (status) qs.set("status", status);
    if (paymentStatus) qs.set("paymentStatus", paymentStatus);
    try {
      const r = await api.get(`/api/orders/admin/all?${qs.toString()}`);
      setData(r.items || []);
    } catch {
      setData([]);
    }
  }, [search, status, paymentStatus]);
  useEffect(() => {
    load();
  }, [load]);

  async function refund(o) {
    if (
      !window.confirm(
        "Mark this order as refunded? (Gateway refund itself is handled in Stripe/an admin decision.)",
      )
    )
      return;
    try {
      await api.patch(`/api/orders/${o.id}/status`, { status: "refunded" });
      toast.success("Order marked refunded");
      load();
    } catch (e) {
      toast.error(e.message);
    }
  }

  return (
    <div>
      <PageHeader
        title="Manage Orders"
        subtitle="All orders on the platform."
      />
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID or item title…"
            className={`${inputCls} pl-9`}
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className={`${inputCls} sm:w-44`}
        >
          <option value="">Order status</option>
          {[
            "pending",
            "confirmed",
            "shipped",
            "delivered",
            "cancelled",
            "refunded",
          ].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value)}
          className={`${inputCls} sm:w-44`}
        >
          <option value="">Payment status</option>
          {["unpaid", "paid", "failed", "refunded"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      {data === null ? (
        <div className="h-40 animate-pulse rounded-2xl bg-stone-200" />
      ) : data.length ? (
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-stone-100 text-xs text-stone-400">
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3">Buyer → Seller</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Statuses</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {data.map((o) => (
                <tr
                  key={o.id}
                  className="border-b border-stone-50 last:border-0"
                >
                  <td className="px-4 py-3 font-mono text-xs">
                    {o.id.slice(0, 8)}…
                    <p className="font-sans text-[11px] text-stone-400">
                      {new Date(o.createdAt).toLocaleDateString()}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-medium">{o.listingTitle}</td>
                  <td className="px-4 py-3 text-xs">
                    {o.buyer?.name}
                    <br />
                    <span className="text-stone-400">→ {o.seller?.name}</span>
                  </td>
                  <td className="px-4 py-3 font-bold">{formatBDT(o.amount)}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      <StatusBadge value={o.status} />
                      <StatusBadge value={o.paymentStatus} />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1.5">
                      <Link
                        href={`/dashboard/admin/orders/${o.id}`}
                        className="rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-semibold hover:border-brand hover:text-brand"
                      >
                        Details
                      </Link>
                      {o.paymentStatus === "paid" &&
                        o.status !== "refunded" && (
                          <button
                            onClick={() => refund(o)}
                            className="rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:border-red-300"
                          >
                            Refund
                          </button>
                        )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          title="No orders match"
          body="Try clearing the search/filters."
        />
      )}
    </div>
  );
}
