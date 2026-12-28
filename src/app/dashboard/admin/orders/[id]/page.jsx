/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount sets loading/data state */
"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Printer, Loader2, RotateCcw } from "lucide-react";
import toast from "react-hot-toast";

import { api, formatBDT } from "../../../../lib/api";
import {
  PageHeader,
  StatusBadge,
  btnGhost,
} from "../../../../components/shared";

const TIMELINE = ["pending", "confirmed", "shipped", "delivered"];

export default function AdminOrderDetailPage({ params }) {
  const { id } = use(params);

  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setError("");
      const r = await api.get(`/api/orders/${id}`);
      setOrder(r.data);
    } catch (e) {
      setError(e.message || "Unable to load order details.");
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function refund() {
    if (
      !window.confirm(
        "Mark this order as refunded? Actual gateway refund must be handled separately.",
      )
    ) {
      return;
    }

    setBusy(true);

    try {
      await api.patch(`/api/orders/${id}/status`, {
        status: "refunded",
      });

      toast.success("Order marked as refunded.");
      await load();
    } catch (e) {
      toast.error(e.message || "Unable to update refund status.");
    } finally {
      setBusy(false);
    }
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error}
        <Link
          href="/dashboard/admin/orders"
          className="ml-2 font-semibold underline"
        >
          Back to orders
        </Link>
      </div>
    );
  }

  if (!order) {
    return <div className="h-64 animate-pulse rounded-2xl bg-stone-200" />;
  }

  const stage = TIMELINE.indexOf(order.status);

  const canRefund =
    order.paymentStatus === "paid" && order.status !== "refunded";

  return (
    <div>
      <PageHeader
        title="Order Details"
        subtitle={`Order #${order.id.slice(0, 8)} · placed ${new Date(
          order.createdAt,
        ).toLocaleString()}`}
      >
        <Link href="/dashboard/admin/orders" className={btnGhost}>
          All orders
        </Link>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          {/* Product Information */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <h2 className="mb-4 font-display font-bold">Product Information</h2>

            <div className="flex flex-wrap gap-4">
              {order.listing?.images?.[0] ? (
                <img
                  src={order.listing.images[0]}
                  alt={order.listingTitle || "Product"}
                  className="h-24 w-28 rounded-xl border border-stone-100 object-cover"
                />
              ) : (
                <div className="grid h-24 w-28 place-items-center rounded-xl bg-stone-100 font-display font-bold text-stone-400">
                  ৳
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-bold">
                  {order.listingTitle || order.listing?.title || "Product"}
                </p>

                <p className="mt-1 text-sm text-stone-500">
                  {order.listing?.condition || "—"} ·{" "}
                  {order.listing?.location || "—"}
                </p>

                {order.listingId && (
                  <Link
                    href={`/listings/${order.listingId}`}
                    className="text-sm font-semibold text-brand hover:underline"
                  >
                    View listing
                  </Link>
                )}
              </div>

              <p className="font-display text-xl font-bold text-brand-dark">
                {formatBDT(order.amount)}
              </p>
            </div>
          </div>

          {/* Buyer and Seller Information */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <h2 className="mb-4 font-display font-bold">
              Buyer & Seller Information
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase text-stone-400">
                  Buyer
                </p>
                <p className="font-semibold">{order.buyer?.name || "—"}</p>
                <p className="break-all text-sm text-stone-500">
                  {order.buyer?.email || "—"}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase text-stone-400">
                  Seller
                </p>
                <p className="font-semibold">{order.seller?.name || "—"}</p>
                <p className="break-all text-sm text-stone-500">
                  {order.seller?.email || "—"}
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-stone-100 pt-4">
              <p className="mb-1 text-xs font-semibold uppercase text-stone-400">
                Shipping Address
              </p>
              <p className="text-sm">
                {order.shippingAddress?.address
                  ? `${order.shippingAddress.name || ""} · ${
                      order.shippingAddress.phone || ""
                    } · ${order.shippingAddress.address}`
                  : "—"}
              </p>
            </div>
          </div>

          {/* Payment Information */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <h2 className="mb-4 font-display font-bold">Payment Information</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-stone-400">Order Amount</p>
                <p className="font-bold">{formatBDT(order.amount)}</p>
              </div>

              <div>
                <p className="text-xs text-stone-400">Order Status</p>
                <StatusBadge value={order.status} />
              </div>

              <div>
                <p className="text-xs text-stone-400">Payment Status</p>
                <StatusBadge value={order.paymentStatus} />
              </div>

              <div>
                <p className="text-xs text-stone-400">Transaction ID</p>
                <p className="break-all text-sm">
                  {order.transactionId || "—"}
                </p>
              </div>
            </div>
          </div>

          {/* Order Progress */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <h2 className="font-display font-bold">Order Progress</h2>

            <ol className="mt-4 flex items-center">
              {TIMELINE.map((s, i) => (
                <li key={s} className="flex flex-1 items-center last:flex-none">
                  <div className="flex flex-col items-center">
                    <span
                      className={`grid h-8 w-8 place-items-center rounded-full border-2 text-xs font-bold ${
                        i <= stage && stage >= 0
                          ? "border-brand bg-brand text-white"
                          : "border-stone-200 bg-white text-stone-400"
                      }`}
                    >
                      {i <= stage && stage >= 0 ? "✓" : i + 1}
                    </span>

                    <span className="mt-1 text-[11px] font-medium capitalize text-stone-500">
                      {s}
                    </span>
                  </div>

                  {i < TIMELINE.length - 1 && (
                    <span
                      className={`mx-1 mb-5 h-0.5 flex-1 ${
                        i < stage ? "bg-brand" : "bg-stone-200"
                      }`}
                    />
                  )}
                </li>
              ))}
            </ol>

            {["cancelled", "refunded"].includes(order.status) && (
              <p className="mt-3 text-sm text-stone-500">
                This order is {order.status} and can no longer progress.
              </p>
            )}
          </div>
        </div>

        {/* Admin Actions */}
        <aside className="h-fit space-y-3 rounded-2xl border border-stone-200 bg-white p-5">
          <h2 className="font-display font-bold">Admin Actions</h2>

          <button
            onClick={() => window.print()}
            className={`${btnGhost} w-full`}
          >
            <Printer className="h-4 w-4" />
            Print Order
          </button>

          {canRefund && (
            <button
              onClick={refund}
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RotateCcw className="h-4 w-4" />
              )}
              Mark as Refunded
            </button>
          )}

          {order.status === "refunded" && <StatusBadge value="refunded" />}

          <p className="pt-2 text-xs leading-relaxed text-stone-400">
            Admin can monitor order progress and handle refund status. Actual
            payment gateway refunds must be processed separately.
          </p>
        </aside>
      </div>
    </div>
  );
}
