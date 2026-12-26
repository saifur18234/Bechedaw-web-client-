"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../lib/api";
import { inputCls, labelCls, btnPrimary, btnGhost } from "./shared";

const CONDITIONS = [
  { v: "new", label: "New — never used" },
  { v: "like-new", label: "Like new — barely used" },
  { v: "used", label: "Used — normal wear" },
  { v: "refurbished", label: "Refurbished — restored & tested" },
];

export default function ListingForm({ initial, submitLabel }) {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({
    title: initial?.title || "", description: initial?.description || "",
    categoryId: initial?.categoryId || "", condition: initial?.condition || "used",
    price: initial?.price || "", location: initial?.location || "",
    images: (initial?.images || []).join("\n"),
  });
  useEffect(() => { api.get("/api/categories", { auth: false }).then((r) => setCategories(r.data || [])).catch(() => {}); }, []);

  async function submit(e) {
    e.preventDefault();
    if (!f.title.trim() || !f.description.trim() || !f.categoryId || !f.price || !f.location.trim())
      return toast.error("Please fill title, description, category, price and location");
    if (Number(f.price) <= 0) return toast.error("Price must be greater than 0");
    setBusy(true);
    const payload = { ...f, price: Number(f.price), images: f.images.split("\n").map((s) => s.trim()).filter(Boolean) };
    try {
      if (initial?.id) await api.put(`/api/listings/${initial.id}`, payload);
      else await api.post("/api/listings", payload);
      toast.success(initial?.id ? "Listing updated" : "Listing submitted — pending admin approval");
      router.push("/dashboard/seller/listings"); router.refresh();
    } catch (err) { toast.error(err.message); setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="max-w-2xl space-y-4 rounded-2xl border border-stone-200 bg-white p-6">
      <div><label className={labelCls}>Title *</label><input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="e.g. iPhone 12 (128GB) — battery 89%" className={inputCls} required /></div>
      <div><label className={labelCls}>Description *</label><textarea value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} rows={4} placeholder="Condition details, what's included, reason for selling…" className={inputCls} required /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className={labelCls}>Category *</label>
          <select value={f.categoryId} onChange={(e) => setF({ ...f, categoryId: e.target.value })} className={inputCls} required>
            <option value="">Select category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div><label className={labelCls}>Condition *</label>
          <select value={f.condition} onChange={(e) => setF({ ...f, condition: e.target.value })} className={inputCls}>
            {CONDITIONS.map((c) => <option key={c.v} value={c.v}>{c.label}</option>)}
          </select>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className={labelCls}>Price (৳) *</label><input type="number" min="1" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} placeholder="e.g. 28500" className={inputCls} required /></div>
        <div><label className={labelCls}>Location *</label><input value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} placeholder="e.g. Dhaka" className={inputCls} required /></div>
      </div>
      <div>
        <label className={labelCls}>Image URLs (one per line)</label>
        <textarea value={f.images} onChange={(e) => setF({ ...f, images: e.target.value })} rows={3} placeholder={"https://…/photo1.jpg"} className={inputCls} />
        <p className="mt-1 text-xs text-stone-400">Upload photos to ImgBB or any host and paste the links. The first image is the cover.</p>
      </div>
      <div className="flex gap-2">
        <button disabled={busy} className={btnPrimary}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{submitLabel}</button>
        <button type="button" onClick={() => router.back()} className={btnGhost}>Cancel</button>
      </div>
      {!initial && <p className="text-xs text-stone-400">New listings start as <b>pending</b> and go public only after an admin approves them.</p>}
    </form>
  );
}
