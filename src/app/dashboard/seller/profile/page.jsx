"use client";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../../../lib/api";
import { PageHeader, StatusBadge, inputCls, labelCls, btnPrimary } from "../../../components/shared";

export default function SellerProfilePage() {
  const [me, setMe] = useState(null);
  const [form, setForm] = useState({ name: "", image: "", phone: "", address: "", businessName: "", businessDescription: "" });
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    api.get("/api/users/me").then((r) => { setMe(r.data); setForm({ name: r.data.name || "", image: r.data.image || "", phone: r.data.phone || "", address: r.data.address || "", businessName: r.data.businessName || "", businessDescription: r.data.businessDescription || "" }); }).catch(() => {});
  }, []);
  async function save(e) {
    e.preventDefault(); setBusy(true);
    try { const r = await api.patch("/api/users/me", form); setMe(r.data); toast.success("Seller profile saved"); }
    catch (err) { toast.error(err.message); } finally { setBusy(false); }
  }
  if (!me) return <div className="h-64 animate-pulse rounded-2xl bg-stone-200" />;
  return (
    <div className="max-w-xl">
      <PageHeader title="Seller Profile" subtitle={me.businessName || me.name}>
        <StatusBadge value={me.sellerStatus} />
      </PageHeader>
      <form onSubmit={save} className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6">
        <div className="flex items-center gap-4">
          {form.image ? <img src={form.image} alt="" className="h-16 w-16 rounded-full border border-stone-200 object-cover" onError={(e) => { e.currentTarget.style.display = "none"; }} /> : <span className="grid h-16 w-16 place-items-center rounded-full bg-brand font-display text-2xl font-bold text-white">{form.name?.charAt(0) || "U"}</span>}
          <p className="text-xs text-stone-400">Paste an image URL below to update your photo.</p>
        </div>
        <div><label className={labelCls}>Business name</label><input value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} className={inputCls} /></div>
        <div><label className={labelCls}>Business description</label><textarea value={form.businessDescription} onChange={(e) => setForm({ ...form, businessDescription: e.target.value })} rows={3} className={inputCls} /></div>
        <div><label className={labelCls}>Contact name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} /></div>
        <div><label className={labelCls}>Phone</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} /></div>
        <div><label className={labelCls}>Profile image URL</label><input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className={inputCls} placeholder="https://…" /></div>
        <div><label className={labelCls}>Address</label><textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={2} className={inputCls} /></div>
        <button disabled={busy} className={btnPrimary}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} Save changes</button>
        <p className="text-xs text-stone-400">{me.email}</p>
      </form>
    </div>
  );
}
