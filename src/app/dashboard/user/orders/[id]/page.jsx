/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount sets loading/data state */
"use client";
import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Star, Download, Truck, CheckCircle2, Loader2, Printer } from "lucide-react";
import toast from "react-hot-toast";
import { api, formatBDT } from "../../../../lib/api";
import { authClient } from "../../../../lib/auth-client";
import { retryCheckout } from "../../../../lib/payment";
import { buildReceiptPdf } from "../../../../lib/receiptPdf";
import { PageHeader, StatusBadge, btnPrimary, btnGhost, inputCls, labelCls } from "../../../../components/shared";

const TIMELINE = ["pending", "confirmed", "shipped", "delivered"];

export default function OrderDetailPage({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [hasReview, setHasReview] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await api.get(`/api/orders/${id}`);
      setOrder(r.data);
      const revs = await api.get("/api/reviews/mine").catch(() => ({ data: [] }));
      setHasReview((revs.data || []).some((x) => x.orderId === id));
    } catch (e) { setError(e.message); }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  async function act(status, msg) {
    setBusy(true);
    try { await api.patch(`/api/orders/${id}/status`, { status }); toast.success(msg); load(); }
    catch (e) { toast.error(e.message); }
    finally { setBusy(false); }
  }
  async function submitReview(e) {
    e.preventDefault(); setBusy(true);
    try { await api.post("/api/reviews", { orderId: id, rating, comment }); toast.success("Review published — thank you!"); setHasReview(true); }
    catch (err) { toast.error(err.message); }
    finally { setBusy(false); }
  }
  async function sync() {
    setBusy(true);
    try { const r = await api.get(`/api/payments/status/${id}`); toast.success(r.paid ? "Payment verified ✔" : "Still pending with Stripe"); load(); }
    catch (e) { toast.error(e.message); } finally { setBusy(false); }
  }
  async function pay() {
    setBusy(true);
    try { const r = await retryCheckout(id); window.location.href = r.url; }
    catch (e) { toast.error(e.message); setBusy(false); }
  }
  function downloadReceipt() {
    if (!isBuyer) return; // receipts contain buyer/seller details — buyer only
    const pdf = buildReceiptPdf(order);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([pdf], { type: "application/pdf" }));
    a.download = `bechedaw-receipt-${order.id.slice(0, 8)}.pdf`; a.click();
    URL.revokeObjectURL(a.href);
  }

  if (error) return <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error} <button className="font-semibold underline" onClick={() => router.push(session?.user?.role === "admin" ? "/dashboard/admin/orders" : session?.user?.role === "seller" ? "/dashboard/seller/sales" : "/dashboard/user/orders")}>Back to orders</button></p>;
  if (!order) return <div className="h-64 animate-pulse rounded-2xl bg-stone-200" />;

  const stage = TIMELINE.indexOf(order.status);
  // Only the buyer who owns this order may pay for it — sellers/admins viewing
  // a received order never see payment initiation (backend enforces this too).
  const isBuyer = !!session?.user && String(session.user.id) === String(order.buyer?.id || order.buyerId);
  // Back link stays in the viewer's own dashboard context.
  const backHref = session?.user?.role === "admin" ? "/dashboard/admin/orders" : session?.user?.role === "seller" ? "/dashboard/seller/sales" : "/dashboard/user/orders";
  return (
    <div>
      <PageHeader title="Order Details" subtitle={`Order #${order.id.slice(0, 8)} · placed ${new Date(order.createdAt).toLocaleString()}`}>
        <Link href={backHref} className={btnGhost}>All orders</Link>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <div className="flex gap-4">
              {order.listing?.images?.[0] ? <img src={order.listing.images[0]} alt="" className="h-24 w-28 rounded-xl border border-stone-100 object-cover" /> : <div className="grid h-24 w-28 place-items-center rounded-xl bg-stone-100 font-display font-bold text-stone-400">৳</div>}
              <div>
                <p className="font-display text-lg font-bold">{order.listingTitle || order.listing?.title}</p>
                <p className="text-sm text-stone-500">{order.listing?.condition} · {order.listing?.location}</p>
                {order.listingId && <Link href={`/listings/${order.listingId}`} className="text-sm font-semibold text-brand hover:underline">View listing</Link>}
              </div>
              <p className="ml-auto font-display text-xl font-bold text-brand-dark">{formatBDT(order.amount)}</p>
            </div>
            <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
              <p><span className="text-stone-400">Seller: </span><b>{order.seller?.name || "-"}</b> <span className="text-stone-500">({order.seller?.email})</span></p>
              <p><span className="text-stone-400">Payment: </span><StatusBadge value={order.paymentStatus} /></p>
              <p><span className="text-stone-400">Order status: </span><StatusBadge value={order.status} /></p>
              <p><span className="text-stone-400">Transaction: </span><span className="break-all text-stone-600">{order.transactionId || "—"}</span></p>
              <p className="sm:col-span-2"><span className="text-stone-400">Shipping address: </span>{order.shippingAddress?.address ? `${order.shippingAddress.name || ""} · ${order.shippingAddress.phone || ""} · ${order.shippingAddress.address}` : "—"}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <h2 className="font-display font-bold">Progress</h2>
            <ol className="mt-4 flex items-center">
              {TIMELINE.map((s, i) => (
                <li key={s} className="flex flex-1 items-center last:flex-none">
                  <div className="flex flex-col items-center">
                    <span className={`grid h-8 w-8 place-items-center rounded-full border-2 text-xs font-bold ${i <= stage && stage >= 0 ? "border-brand bg-brand text-white" : "border-stone-200 bg-white text-stone-400"}`}>{i <= stage && stage >= 0 ? "✓" : i + 1}</span>
                    <span className="mt-1 text-[11px] font-medium capitalize text-stone-500">{s}</span>
                  </div>
                  {i < TIMELINE.length - 1 && <span className={`mx-1 mb-5 h-0.5 flex-1 ${i < stage ? "bg-brand" : "bg-stone-200"}`} />}
                </li>
              ))}
            </ol>
            {["cancelled", "refunded"].includes(order.status) && <p className="mt-3 text-sm text-stone-500">This order is {order.status} and can no longer progress.</p>}
          </div>

          {order.status === "delivered" && !hasReview && isBuyer && (
            <form onSubmit={submitReview} className="rounded-2xl border border-stone-200 bg-white p-5">
              <h2 className="font-display font-bold">Leave a review</h2>
              <div className="mt-3 flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n} stars`} className="text-amber-500 transition hover:scale-110">
                    <Star className={`h-7 w-7 ${n <= rating ? "fill-current" : "text-stone-300"}`} />
                  </button>
                ))}
              </div>
              <div className="mt-3"><label className={labelCls}>Your experience</label><textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={3} placeholder="How was the item and seller?" className={inputCls} /></div>
              <button disabled={busy} className={`${btnPrimary} mt-4`}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} Publish review</button>
            </form>
          )}
          {hasReview && <p className="flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700"><CheckCircle2 className="h-5 w-5" /> You reviewed this order. Thanks for helping the community.</p>}
        </div>

        <aside className="h-fit space-y-3 rounded-2xl border border-stone-200 bg-white p-5">
          <h2 className="font-display font-bold">Actions</h2>
          {order.paymentStatus !== "paid" && !["cancelled", "refunded"].includes(order.status) && (
            <>
              {isBuyer && <button onClick={pay} disabled={busy} className={`${btnPrimary} w-full`}>Pay now with Stripe</button>}
              <button onClick={sync} disabled={busy} className={`${btnGhost} w-full`}><RefreshIcon /> Check payment status</button>
            </>
          )}
          {order.status === "shipped" && isBuyer && (
            <button onClick={() => act("delivered", "Marked as delivered — you can now leave a review")} disabled={busy} className={`${btnPrimary} w-full`}><Truck className="h-4 w-4" /> Mark as Delivered</button>
          )}
          {order.paymentStatus === "paid" && (
            <>
              {isBuyer && <button onClick={downloadReceipt} className={`${btnGhost} w-full`}><Download className="h-4 w-4" /> Download receipt</button>}
              <button onClick={() => window.print()} className={`${btnGhost} w-full`}><Printer className="h-4 w-4" /> Print order</button>
            </>
          )}
          {["pending", "confirmed"].includes(order.status) && (
            <button onClick={() => act("cancelled", "Order cancelled")} disabled={busy} className="w-full rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50">Cancel order</button>
          )}
          <p className="pt-1 text-xs leading-relaxed text-stone-400">Status changes are validated on the server. The seller ships first; you confirm delivery when it arrives.</p>
        </aside>
      </div>
    </div>
  );
}
function RefreshIcon() { return <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12a9 9 0 1 1-2.6-6.4M21 4v5h-5" strokeLinecap="round" strokeLinejoin="round" /></svg>; }
