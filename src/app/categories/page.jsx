"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { api } from "../lib/api";
import { EmptyState } from "../components/shared";

export default function CategoriesPage() {
  const [cats, setCats] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get("/api/categories", { auth: false }).then((r) => setCats(r.data || [])).catch((e) => { setError(e.message); setCats([]); });
  }, []);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold tracking-tight">Categories</h1>
      <p className="mt-1 text-sm text-stone-500">Browse approved listings by category.</p>
      {error && <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {cats === null ? (
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="h-36 animate-pulse rounded-2xl bg-stone-200" />)}</div>
      ) : cats.length ? (
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cats.map((c) => (
            <Link key={c.id} href={`/listings?categoryId=${c.id}`} className="group overflow-hidden rounded-2xl border border-stone-200 bg-white transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md">
              {c.image && <img src={c.image} alt={c.name} className="h-40 w-full object-cover" />}
              <div className="p-5">
                <h2 className="font-display text-lg font-bold group-hover:text-brand">{c.name}</h2>
                <p className="mt-1 text-sm text-stone-500">{c.description || "Explore listings in this category."}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand">View listings <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" /></span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-7"><EmptyState title="No categories yet" body="Categories are managed by admins and will appear here soon." /></div>
      )}
    </div>
  );
}
