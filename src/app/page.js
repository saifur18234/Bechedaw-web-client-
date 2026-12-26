"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, CreditCard, Star, Bot, Search, UserPlus, ShoppingBag, Truck, BadgeCheck, Quote } from "lucide-react";
import { api } from "./lib/api";
import ListingCard from "./components/ListingCard";
import { SkeletonCard, EmptyState } from "./components/shared";

const STEPS = [
  { icon: UserPlus, title: "Create an account", text: "Sign up as a buyer instantly, or register to sell and get approved by our team." },
  { icon: ShoppingBag, title: "Browse or list a product", text: "Search thousands of moderated listings, or post yours with photos and a fair price." },
  { icon: CreditCard, title: "Complete a secure transaction", text: "Pay through Stripe Checkout. We verify every payment on the server before confirming your order." },
  { icon: Truck, title: "Receive it and leave a review", text: "The seller ships your item. Mark it delivered, then rate your experience for the community." },
];
const WHY = [
  { icon: BadgeCheck, title: "Verified sellers", text: "Every seller is approved by an admin before they can list anything." },
  { icon: ShieldCheck, title: "Moderated listings", text: "Nothing goes live until a human checks it. No scams, no junk posts." },
  { icon: CreditCard, title: "Secure payments", text: "Server-verified Stripe payments tied to your actual order — no fake receipts." },
  { icon: Star, title: "Community reviews", text: "Real reviews from delivered orders keep sellers honest." },
  { icon: Bot, title: "AI shopping assistant", text: "Describe what you need and get matches from real listings, not invented ones." },
];
const CAT_ICONS = ["📱", "🛋️", "🚗", "📚", "👕", "🔌"];

export default function HomePage() {
  const [featured, setFeatured] = useState(null);
  const [categories, setCategories] = useState([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    api.get("/api/listings/featured", { auth: false }).then((r) => setFeatured(r.data || [])).catch(() => setFeatured([]));
    api.get("/api/categories", { auth: false }).then((r) => setCategories(r.data || [])).catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="bg-brand-deep text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:px-8 lg:py-20">
          <div>
            <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Good stuff deserves a second owner.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-emerald-50/85 sm:text-lg">
              Bechedaw is Bangladesh&apos;s community marketplace for pre-loved goods — phones, furniture, bikes, books and more, sold by verified neighbours and checked by our team before they go live.
            </p>
            <form className="mt-7 flex max-w-lg overflow-hidden rounded-xl bg-white shadow-lg" onSubmit={(e) => { e.preventDefault(); location.href = `/listings?search=${encodeURIComponent(q)}`; }}>
              <span className="grid place-items-center pl-4 text-stone-400"><Search className="h-5 w-5" /></span>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “iPhone”, “sofa”, “bike”…" className="w-full px-3 py-3.5 text-sm text-stone-900 outline-none placeholder:text-stone-400 sm:text-base" />
              <button className="shrink-0 bg-accent px-5 font-semibold text-stone-900 transition hover:brightness-110">Search</button>
            </form>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/register?intent=sell" className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-brand-deep transition hover:bg-stone-100">Start Selling <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/listings" className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-6 py-3 font-semibold text-white transition hover:bg-white/10">Explore Listings</Link>
            </div>
          </div>
          <div className="relative hidden lg:block">
            <div className="grid grid-cols-2 gap-4">
              {(featured?.slice(0, 4) || []).map((l, i) => (
                <Link key={l.id} href={`/listings/${l.id}`} className={`overflow-hidden rounded-2xl bg-white text-stone-900 shadow-xl ${i % 2 ? "translate-y-6" : ""}`}>
                  {l.images?.[0] ? <img src={l.images[0]} alt={l.title} className="aspect-[4/3] w-full object-cover" /> : <div className="grid aspect-[4/3] place-items-center bg-stone-100 font-display text-xl font-bold text-stone-400">{l.title.slice(0, 2)}</div>}
                  <div className="p-3">
                    <p className="truncate text-sm font-semibold">{l.title}</p>
                    <p className="font-display font-bold text-brand-dark">৳{Number(l.price).toLocaleString("en-IN")}</p>
                    <p className="text-xs text-stone-500">{l.location}</p>
                  </div>
                </Link>
              ))}
              {!featured?.length && <div className="col-span-2 rounded-2xl bg-white/10 p-8 text-center text-emerald-50/80">Fresh listings from verified sellers appear here.</div>}
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Popular categories</h2>
          <Link href="/categories" className="text-sm font-semibold text-brand hover:underline">All categories</Link>
        </div>
        {categories.length ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {categories.slice(0, 6).map((c, i) => (
              <Link key={c.id} href={`/listings?categoryId=${c.id}`} className="rounded-2xl border border-stone-200 bg-white p-5 text-center transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md">
                {c.image ? <img src={c.image} alt={c.name} className="mx-auto h-12 w-12 rounded-full object-cover" /> : <span className="text-3xl">{CAT_ICONS[i % CAT_ICONS.length]}</span>}
                <p className="mt-2 font-display font-bold text-stone-900">{c.name}</p>
                {c.description && <p className="mt-0.5 line-clamp-1 text-xs text-stone-500">{c.description}</p>}
              </Link>
            ))}
          </div>
        ) : <div className="mt-6 grid grid-cols-3 gap-3">{[1, 2, 3].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-stone-200" />)}</div>}
      </section>

      {/* Featured */}
      <section className="border-y border-stone-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Featured listings</h2>
              <p className="mt-1 text-sm text-stone-500">Hand-picked by admins from approved, available listings.</p>
            </div>
            <Link href="/listings" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">Browse all <ArrowRight className="h-4 w-4" /></Link>
          </div>
          {featured === null ? (
            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[1, 2, 3, 4].map((i) => <SkeletonCard key={i} />)}</div>
          ) : featured.length ? (
            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{featured.slice(0, 4).map((l) => <ListingCard key={l.id} listing={l} />)}</div>
          ) : (
            <div className="mt-7"><EmptyState title="No featured listings yet" body="Admins feature standout approved listings here. Browse all available items instead." actionLabel="Browse Listings" actionHref="/listings" /></div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">How Bechedaw works</h2>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <div key={s.title} className="rounded-2xl border border-stone-200 bg-white p-6">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand/10 text-brand"><s.icon className="h-5 w-5" /></span>
              <p className="mt-4 text-xs font-bold uppercase tracking-wide text-stone-400">Step {i + 1}</p>
              <h3 className="mt-1 font-display font-bold text-stone-900">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-500">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why */}
      <section className="bg-brand-deep text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Why choose Bechedaw?</h2>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {WHY.map((w) => (
              <div key={w.title} className="rounded-2xl bg-white/[0.07] p-5 ring-1 ring-white/10">
                <w.icon className="h-6 w-6 text-accent" />
                <h3 className="mt-3 font-display font-bold">{w.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-emerald-50/75">{w.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-2xl bg-white/[0.07] p-6 ring-1 ring-white/10 sm:flex-row sm:items-center">
            <div className="flex gap-3">
              <Quote className="mt-1 h-6 w-6 shrink-0 text-accent" />
              <div>
                <p className="font-display text-lg font-semibold leading-snug">“Sold my old phone in two days and bought a sofa for my new flat — both through Bechedaw.”</p>
                <p className="mt-1 text-sm text-emerald-50/70">Verified buyer &amp; seller, Dhaka</p>
              </div>
            </div>
            <Link href="/register?intent=sell" className="shrink-0 rounded-xl bg-accent px-6 py-3 font-semibold text-stone-900 transition hover:brightness-110">Sell something today</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
