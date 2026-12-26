"use client";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { XCircle } from "lucide-react";
import { btnPrimary, btnGhost } from "../../components/shared";

function CancelInner() {
  const params = useSearchParams();
  const orderId = params.get("orderId");
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <div className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
        <XCircle className="mx-auto h-14 w-14 text-stone-400" />
        <h1 className="mt-4 font-display text-2xl font-bold">Checkout cancelled</h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-500">
          No payment was taken. You&apos;re still logged in — your session is safe. Your order (if created) stays <b>unpaid</b> and you can retry payment from My Orders without creating a duplicate.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          {orderId ? <Link href={`/dashboard/user/orders/${orderId}`} className={btnPrimary}>Review order &amp; retry</Link> : <Link href="/dashboard/user/orders" className={btnPrimary}>Go to My Orders</Link>}
          <Link href="/listings" className={btnGhost}>Continue browsing</Link>
        </div>
      </div>
    </div>
  );
}
export default function PaymentCancelPage() {
  return <Suspense><CancelInner /></Suspense>;
}
