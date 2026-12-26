import Link from "next/link";
import { ShieldCheck, BadgeCheck, CreditCard, Users } from "lucide-react";

export const metadata = { title: "About Us — Bechedaw.com" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">About Bechedaw.com</h1>
      <p className="mt-4 leading-relaxed text-stone-600">
        Bechedaw — from the Bengali word for <em>বেচা</em> (to sell) — is a community buy &amp; sell marketplace for Bangladesh. We believe good products should live a second life: the phone you upgraded from still works perfectly for a student; the dining table that no longer fits your flat is exactly what a newlywed couple needs.
      </p>
      <p className="mt-3 leading-relaxed text-stone-600">
        Unlike open classifieds, every seller on Bechedaw is reviewed and approved by our admin team before listing, and every listing is moderated before it becomes public. Payments run through Stripe and are verified on our server against your actual order, so what you see is what you pay.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {[
          { icon: BadgeCheck, t: "Verified sellers", d: "Business details and NID are reviewed before a seller can list." },
          { icon: ShieldCheck, t: "Moderated listings", d: "Admins approve every listing and can feature the best finds." },
          { icon: CreditCard, t: "Secure payments", d: "Stripe Checkout with server-side verification — no webhooks, no fake confirmations." },
          { icon: Users, t: "Community reviews", d: "Only delivered orders can be reviewed, once each. Real feedback only." },
        ].map((x) => (
          <div key={x.t} className="rounded-2xl border border-stone-200 bg-white p-6">
            <x.icon className="h-6 w-6 text-brand" />
            <h2 className="mt-3 font-display font-bold">{x.t}</h2>
            <p className="mt-1 text-sm leading-relaxed text-stone-500">{x.d}</p>
          </div>
        ))}
      </div>
      <div id="terms" className="mt-10 rounded-2xl border border-stone-200 bg-white p-6">
        <h2 className="font-display text-xl font-bold">Terms &amp; Conditions</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-stone-600">
          <li>Sellers must own the items they list and describe condition honestly (new / like-new / used / refurbished).</li>
          <li>Listings become public only after admin approval; admins may reject or remove inappropriate listings.</li>
          <li>Orders are confirmed only after Stripe payment is verified on our server. Prices are taken from the listing at checkout.</li>
          <li>Reviews may only be left on delivered orders, once per order, with a rating of 1–5.</li>
          <li>Accounts that misuse the platform may be banned by admins.</li>
        </ul>
      </div>
      <div id="privacy" className="mt-4 rounded-2xl border border-stone-200 bg-white p-6">
        <h2 className="font-display text-xl font-bold">Privacy</h2>
        <p className="mt-3 text-sm leading-relaxed text-stone-600">We store only what this marketplace needs to run: your account, listings, orders and payments metadata. Payment card details are handled by Stripe and never touch our servers. Private information is never shown to other users except the name/contact needed to complete an order you placed.</p>
      </div>
      <p className="mt-8 text-sm text-stone-500">Questions? <Link href="/contact" className="font-semibold text-brand hover:underline">Contact us</Link> or start <Link href="/listings" className="font-semibold text-brand hover:underline">browsing listings</Link>.</p>
    </div>
  );
}
