"use client";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, AlertTriangle, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { verifyPayment, syncPaymentStatus } from "../../lib/payment";
import { btnPrimary, btnGhost } from "../../components/shared";

function SuccessInner() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const orderId = params.get("orderId");
  const [state, setState] = useState("checking"); // checking | paid | pending | failed
  const [message, setMessage] = useState("Verifying your payment with Stripe…");
  const [order, setOrder] = useState(null);
  const tries = useRef(0);
  const startedRef = useRef(null); // auto-verify already started for this session (StrictMode/remount guard)
  const runningRef = useRef(false); // a verify call is already in flight
  const notifiedRef = useRef(null); // success toast already shown for this session

  const markPaid = useCallback((orderData, msg) => {
    setState("paid"); setOrder(orderData); setMessage(msg);
    if (notifiedRef.current !== sessionId) {
      notifiedRef.current = sessionId;
      toast.success("Payment successful");
    }
  }, [sessionId]);

  async function run() {
    if (runningRef.current) return;
    runningRef.current = true;
    setState("checking"); setMessage("Verifying your payment with Stripe…");
    try {
      if (!sessionId) throw new Error("Missing Stripe session. If you paid, open the order from My Orders — it will sync automatically.");
      const r = await verifyPayment(sessionId);
      if (r.paid) { markPaid(r.data?.order, "Payment verified. Your order is confirmed and the seller can see it now."); return; }
      // Not paid yet (or incomplete): keep polling status a few times, never assume.
      setState("pending"); setMessage("Stripe hasn't confirmed this payment as paid yet. We'll keep checking…");
    } catch (e) {
      setMessage(e.message);
      if (orderId) {
        try {
          const s = await syncPaymentStatus(orderId);
          if (s.paid) { markPaid(s.data, "Payment verified. Your order is confirmed."); return; }
        } catch {}
      }
      setState("failed");
    } finally {
      runningRef.current = false;
    }
  }

  useEffect(() => {
    const key = sessionId || orderId || "session";
    if (startedRef.current === key) return;
    startedRef.current = key;
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (state !== "pending") return;
    const t = setInterval(async () => {
      tries.current += 1;
      if (tries.current > 6) { clearInterval(t); setMessage("Still pending with Stripe. Your order stays unpaid until Stripe confirms — check My Orders later, it syncs automatically."); return; }
      try {
        const s = orderId ? await syncPaymentStatus(orderId) : null;
        if (s?.paid) { clearInterval(t); markPaid(s.data, "Payment verified. Your order is confirmed."); }
      } catch {}
    }, 3000);
    return () => clearInterval(t);
  }, [state, orderId, markPaid]);

  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <div className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
        {state === "checking" && <><Loader2 className="mx-auto h-14 w-14 animate-spin text-brand" /><h1 className="mt-4 font-display text-2xl font-bold">Verifying payment…</h1><p className="mt-2 text-sm text-stone-500">{message}</p></>}
        {state === "paid" && <><CheckCircle2 className="mx-auto h-14 w-14 text-brand" /><h1 className="mt-4 font-display text-2xl font-bold">Payment successful</h1><p className="mt-2 text-sm text-stone-500">{message}</p>{order && <p className="mt-3 text-sm">Order <b>{order.listingTitle}</b> · status: <b className="capitalize">{order.status}</b></p>}<div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center"><Link href="/dashboard/user/orders" className={btnPrimary}>View My Orders</Link><Link href="/listings" className={btnGhost}>Continue browsing</Link></div></>}
        {(state === "pending" || state === "failed") && (
          <>
            <AlertTriangle className={`mx-auto h-14 w-14 ${state === "pending" ? "text-amber-500" : "text-red-500"}`} />
            <h1 className="mt-4 font-display text-2xl font-bold">{state === "pending" ? "Payment still pending" : "We couldn't verify that payment yet"}</h1>
            <p className="mt-2 text-sm text-stone-500">{message}</p>
            <p className="mt-2 text-xs text-stone-400">Your login and session are untouched — nothing was logged out.</p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <button onClick={run} className={btnPrimary}><RefreshCw className="h-4 w-4" /> Check again</button>
              <Link href="/dashboard/user/orders" className={btnGhost}>Go to My Orders</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
export default function PaymentSuccessPage() {
  return <Suspense fallback={<div className="mx-auto max-w-xl px-4 py-16"><div className="h-64 animate-pulse rounded-2xl bg-stone-200" /></div>}><SuccessInner /></Suspense>;
}
