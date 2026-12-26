"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Store, Loader2, CheckCircle2, Clock, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../lib/api";
import { authClient } from "../lib/auth-client";
import { inputCls, labelCls, btnPrimary } from "./shared";

export default function BecomeSellerForm() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const [appData, setAppData] = useState(undefined);
  const [form, setForm] = useState({ businessName: "", businessDescription: "", nidOrDocument: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    api.get("/api/seller-applications/mine").then((r) => setAppData(r.data)).catch(() => setAppData(null));
  }, [user]);

  if (isPending) return <div className="h-40 animate-pulse rounded-2xl bg-stone-200" />;
  if (!user) return (
    <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center">
      <Store className="mx-auto h-10 w-10 text-brand" />
      <h1 className="mt-3 font-display text-2xl font-bold">Become a seller</h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-stone-500">You need a Bechedaw account first. Register as a seller, or apply below after logging in as a buyer.</p>
      <div className="mt-5 flex justify-center gap-3">
        <Link href="/register?intent=sell" className={btnPrimary}>Create seller account</Link>
        <Link href="/login" className="inline-flex items-center rounded-lg border border-stone-300 px-5 py-2.5 text-sm font-semibold">Login</Link>
      </div>
    </div>
  );

  const status = appData?.status || (user.sellerStatus && user.sellerStatus !== "none" ? user.sellerStatus : null);
  const isApproved = user.role === "seller" && (user.sellerStatus === "approved" || status === "approved");

  async function submit(e) {
    e.preventDefault();
    if (!form.businessName.trim() || !form.businessDescription.trim()) return toast.error("Business name and description are required");
    setBusy(true);
    try {
      const r = await api.post("/api/seller-applications", form);
      setAppData(r.data);
      toast.success("Application submitted — pending admin review");
    } catch (err) { toast.error(err.message); }
    finally { setBusy(false); }
  }

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
      <h1 className="flex items-center gap-2 font-display text-2xl font-bold"><Store className="h-6 w-6 text-brand" />Become a Seller</h1>
      <p className="mt-2 text-sm leading-relaxed text-stone-500">Tell us about your business. An admin reviews every application — approved sellers can then create listings. You can keep buying like any user meanwhile.</p>

      {isApproved ? (
        <div className="mt-6 flex items-start gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          <div>You are an <b>approved seller</b>. <Link href="/dashboard/seller" className="font-semibold underline">Open your seller dashboard</Link> to create listings.</div>
        </div>
      ) : status === "pending" ? (
        <div className="mt-6 flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
          <Clock className="mt-0.5 h-5 w-5 shrink-0" />
          <div><b>Application pending review.</b> {appData?.businessName && <>Business: {appData.businessName}. </>}We&apos;ll notify you here and in your dashboard once an admin decides.</div>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4">
          {status === "rejected" && (
            <div className="flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700"><XCircle className="mt-0.5 h-5 w-5 shrink-0" />Your previous application was rejected. You are still a buyer — you can submit a new application below.</div>
          )}
          <div><label className={labelCls}>Business name *</label><input value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} placeholder="e.g. Dhaka Electronics" className={inputCls} required /></div>
          <div><label className={labelCls}>Business description *</label><textarea rows={3} value={form.businessDescription} onChange={(e) => setForm({ ...form, businessDescription: e.target.value })} placeholder="What do you sell, and where?" className={inputCls} required /></div>
          <div><label className={labelCls}>NID / document URL</label><input value={form.nidOrDocument} onChange={(e) => setForm({ ...form, nidOrDocument: e.target.value })} placeholder="Link to your uploaded NID/document (ImgBB, Drive…)" className={inputCls} /><p className="mt-1 text-xs text-stone-400">Upload the scan anywhere you can get a public link, then paste it here.</p></div>
          <button disabled={busy} className={btnPrimary}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Submit application</button>
          <button type="button" onClick={() => router.push("/dashboard/user")} className="ml-3 text-sm font-semibold text-stone-500 hover:text-brand">Continue as buyer</button>
        </form>
      )}
    </div>
  );
}
