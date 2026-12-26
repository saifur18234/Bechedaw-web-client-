"use client";
import { useCallback, useEffect, useState } from "react";
import { PlusCircle, Pencil, Trash2, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../../../lib/api";
import { PageHeader, EmptyState, inputCls, labelCls, btnPrimary, btnGhost } from "../../../components/shared";

export default function AdminCategoriesPage() {
  const [cats, setCats] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", image: "" });
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    api.get("/api/categories", { auth: false }).then((r) => setCats(r.data || [])).catch(() => setCats([]));
  }, []);
  useEffect(() => { load(); }, [load]);

  async function submit(e) {
    e.preventDefault(); setBusy(true);
    try {
      if (editing) { await api.patch(`/api/categories/${editing}`, form); toast.success("Category updated"); }
      else { await api.post("/api/categories", form); toast.success("Category created"); }
      setForm({ name: "", description: "", image: "" }); setEditing(null); load();
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  }
  async function remove(c) {
    if (!window.confirm(`Delete category "${c.name}"? Listings referencing it will block deletion.`)) return;
    try { await api.delete(`/api/categories/${c.id}`); toast.success("Category deleted"); load(); }
    catch (err) { toast.error(err.message); }
  }

  return (
    <div>
      <PageHeader title="Manage Categories" subtitle="Categories referenced by listings cannot be deleted." />
      <form onSubmit={submit} className="mb-6 grid gap-3 rounded-2xl border border-stone-200 bg-white p-5 sm:grid-cols-[1fr_1fr_1fr_auto]">
        <div><label className={labelCls}>Name *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className={inputCls} /></div>
        <div><label className={labelCls}>Description</label><input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} /></div>
        <div><label className={labelCls}>Image URL</label><input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className={inputCls} /></div>
        <div className="flex items-end gap-2">
          <button disabled={busy} className={btnPrimary}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />} {editing ? "Save" : "Add"}</button>
          {editing && <button type="button" onClick={() => { setEditing(null); setForm({ name: "", description: "", image: "" }); }} className={btnGhost}>Cancel</button>}
        </div>
      </form>

      {cats === null ? <div className="h-32 animate-pulse rounded-2xl bg-stone-200" /> : cats.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {cats.map((c) => (
            <div key={c.id} className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4">
              {c.image ? <img src={c.image} alt="" className="h-12 w-12 rounded-xl object-cover" /> : <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand/10 font-display font-bold text-brand">{c.name.slice(0, 2).toUpperCase()}</span>}
              <div className="min-w-0 flex-1"><p className="font-semibold">{c.name}</p><p className="truncate text-xs text-stone-400">{c.description || "—"}</p></div>
              <button onClick={() => { setEditing(c.id); setForm({ name: c.name, description: c.description || "", image: c.image || "" }); }} className="rounded-lg border border-stone-200 p-2 hover:border-brand hover:text-brand" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => remove(c)} className="rounded-lg border border-stone-200 p-2 hover:border-red-300 hover:text-red-600" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      ) : <EmptyState title="No categories yet" body="Add Electronics, Furniture, Vehicles, Books, Fashion, Home Appliances to get started." />}
    </div>
  );
}
