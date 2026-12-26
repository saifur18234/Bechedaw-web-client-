import Link from "next/link";
import { SearchX } from "lucide-react";

export function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
      <div className="aspect-[4/3] animate-pulse bg-stone-200" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-3/4 animate-pulse rounded bg-stone-200" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-stone-200" />
        <div className="h-6 w-1/3 animate-pulse rounded bg-stone-200" />
      </div>
    </div>
  );
}
export function EmptyState({ title, body, actionLabel, actionHref }) {
  return (
    <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
      <SearchX className="mx-auto h-8 w-8 text-stone-400" />
      <h3 className="mt-3 font-display text-lg font-bold text-stone-900">{title}</h3>
      {body && <p className="mx-auto mt-1 max-w-sm text-sm text-stone-500">{body}</p>}
      {actionLabel && (
        <Link href={actionHref || "#"} className="mt-5 inline-block rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
const COLORS = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  sold: "bg-stone-100 text-stone-600 border-stone-300",
  confirmed: "bg-sky-50 text-sky-700 border-sky-200",
  shipped: "bg-violet-50 text-violet-700 border-violet-200",
  delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled: "bg-stone-100 text-stone-500 border-stone-300",
  refunded: "bg-stone-100 text-stone-600 border-stone-300",
  paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
  unpaid: "bg-amber-50 text-amber-700 border-amber-200",
  failed: "bg-red-50 text-red-700 border-red-200",
};
export function StatusBadge({ value }) {
  const v = String(value || "").toLowerCase();
  return <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${COLORS[v] || "bg-stone-50 text-stone-600 border-stone-200"}`}>{v}</span>;
}
export const CONDITION_LABEL = { "new": "New", "like-new": "Like new", "used": "Used", "refurbished": "Refurbished" };
export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-stone-500">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}
export const inputCls = "w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20 placeholder:text-stone-400";
export const labelCls = "mb-1.5 block text-sm font-medium text-stone-700";
export const btnPrimary = "inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:opacity-60";
export const btnGhost = "inline-flex items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:border-brand hover:text-brand disabled:opacity-60";
