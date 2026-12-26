"use client";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../../../lib/api";
import { authClient } from "../../../lib/auth-client";
import { PageHeader, StatusBadge, inputCls, labelCls, btnPrimary } from "../../../components/shared";

export default function ProfilePage() {
  const { data: session } = authClient.useSession();
  const [me, setMe] = useState(null);
  const [form, setForm] = useState({ name: "", image: "", phone: "", address: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get("/api/users/me").then((r) => {
      setMe(r.data);
      setForm({ name: r.data.name || "", image: r.data.image || "", phone: r.data.phone || "", address: r.data.address || "" });
    }).catch(() => {});
  }, []);

  async function save(e) {
    e.preventDefault(); setBusy(true);
    try {
      const r = await api.patch("/api/users/me", form);
      setMe(r.data);
      toast.success("Profile saved");
    } catch (err) { toast.error(err.message); }
    finally { setBusy(false); }
  }

  if (!me) return <div className="h-64 animate-pulse rounded-2xl bg-stone-200" />;
  return (
    <div className="max-w-xl">
      <PageHeader title="Profile Settings" subtitle="Your name, photo and contact details." />
      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-stone-500">{me.email}</span>
        <StatusBadge value={me.role === "seller" ? `seller · ${me.sellerStatus}` : me.role} />
      </div>
      <form onSubmit={save} className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6">
        <div className="flex items-center gap-4">
          {form.image ? <img src={form.image} alt="" className="h-16 w-16 rounded-full border border-stone-200 object-cover" onError={(e) => { e.currentTarget.style.display = "none"; }} /> : <span className="grid h-16 w-16 place-items-center rounded-full bg-brand font-display text-2xl font-bold text-white">{form.name?.charAt(0) || "U"}</span>}
          <p className="text-xs text-stone-400">Paste an image URL below to update your photo.</p>
        </div>
        <div><label className={labelCls}>Full name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} /></div>
        <div><label className={labelCls}>Profile image URL</label><input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className={inputCls} placeholder="https://…" /></div>
        <div><label className={labelCls}>Phone</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} placeholder="01XXXXXXXXX" /></div>
        <div><label className={labelCls}>Address</label><textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={2} className={inputCls} /></div>
        <button disabled={busy} className={btnPrimary}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} Save changes</button>
        <p className="text-xs text-stone-400">Role: {me.role}{me.role === "seller" ? ` (${me.sellerStatus})` : ""}. Role changes happen through seller applications or an admin.</p>
      </form>
      {session?.user && <p className="mt-3 text-xs text-stone-400">Signed in as {session.user.email}</p>}
    </div>
  );
}
