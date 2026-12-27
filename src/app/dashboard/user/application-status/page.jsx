"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, XCircle, Store } from "lucide-react";
import { api } from "../../../lib/api";
import { PageHeader, StatusBadge, btnPrimary, btnGhost } from "../../../components/shared";

function fmt(d) { return d ? new Date(d).toLocaleString() : "—"; }

export default function ApplicationStatusPage() {
  const [me, setMe] = useState(null);
  const [appData, setAppData] = useState(undefined); // undefined = loading, null = no application

  useEffect(() => {
    api.get("/api/users/me").then((r) => setMe(r.data)).catch(() => setMe(null));
    api.get("/api/seller-applications/mine").then((r) => setAppData(r.data)).catch(() => setAppData(null));
  }, []);

  if (!me || appData === undefined) return <div className="h-64 animate-pulse rounded-2xl bg-stone-200" />;

  const status = appData?.status || (me.sellerStatus && me.sellerStatus !== "none" ? me.sellerStatus : null);

  return (
    <div className="max-w-2xl">
      <PageHeader title="Application Status" subtitle="Your seller application — you stay a buyer until an admin approves it." />
      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-stone-500">Account role: <b className="capitalize">{me.role}</b></span>
        {status && <StatusBadge value={status} />}
      </div>

      {!status && (
        <div className="rounded-2xl border border-stone-200 bg-white p-6 text-center">
          <Store className="mx-auto h-10 w-10 text-brand" />
          <h2 className="mt-3 font-display text-xl font-bold">No seller application yet</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-stone-500">Apply to become a seller and an admin will review your business. Until then you keep full buyer access — orders, wishlist, reviews and profile settings.</p>
          <Link href="/dashboard/user/become-seller" className={`${btnPrimary} mt-4`}>Become a Seller</Link>
        </div>
      )}

      {status === "pending" && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <Clock className="h-8 w-8 text-amber-600" />
          <h2 className="mt-3 font-display text-xl font-bold">Application pending review</h2>
          <p className="mt-1 max-w-lg text-sm text-amber-800">An admin is reviewing your application. You&apos;ll be notified when it&apos;s approved — until then you remain a buyer with full buyer access.</p>
          <dl className="mt-4 space-y-1.5 text-sm text-amber-900">
            {appData?.businessName && <div><dt className="inline font-semibold">Business: </dt><dd className="inline">{appData.businessName}</dd></div>}
            {appData?.businessDescription && <div><dt className="inline font-semibold">Description: </dt><dd className="inline">{appData.businessDescription}</dd></div>}
            {appData?.createdAt && <div><dt className="inline font-semibold">Submitted: </dt><dd className="inline">{fmt(appData.createdAt)}</dd></div>}
          </dl>
          <Link href="/dashboard/user/become-seller" className={`${btnGhost} mt-4`}>View application</Link>
        </div>
      )}

      {status === "approved" && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
          <CheckCircle2 className="h-8 w-8 text-emerald-600" />
          <h2 className="mt-3 font-display text-xl font-bold">You are an approved seller</h2>
          <p className="mt-1 max-w-lg text-sm text-emerald-800">Your seller application was approved{appData?.reviewedAt ? ` on ${fmt(appData.reviewedAt)}` : ""}. Open your seller dashboard to create listings and manage sales.</p>
          <Link href="/dashboard/seller" className={`${btnPrimary} mt-4`}>Open Seller Dashboard</Link>
        </div>
      )}

      {status === "rejected" && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <XCircle className="h-8 w-8 text-red-600" />
          <h2 className="mt-3 font-display text-xl font-bold">Application rejected</h2>
          <p className="mt-1 max-w-lg text-sm text-red-800">Your seller application was rejected{appData?.reviewedAt ? ` on ${fmt(appData.reviewedAt)}` : ""}. You remain a buyer — you can submit a new application with updated business details.</p>
          {appData?.businessName && <p className="mt-3 text-sm text-red-900"><span className="font-semibold">Business:</span> {appData.businessName}</p>}
          <Link href="/dashboard/user/become-seller" className={`${btnPrimary} mt-4`}>Submit a new application</Link>
        </div>
      )}
    </div>
  );
}
