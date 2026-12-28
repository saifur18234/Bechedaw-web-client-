"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, ShoppingBag, Store } from "lucide-react";
import toast from "react-hot-toast";
import { authClient } from "../lib/auth-client";
import { api, passwordOk, clearTokenCache } from "../lib/api";
import { inputCls, labelCls, btnPrimary } from "../components/shared";
import GoogleIcon from "../components/GoogleIcon";

function RegisterInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [intent, setIntent] = useState(params.get("intent") === "sell" ? "sell" : "buy");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [error, setError] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  async function onSubmit(e) {
    e.preventDefault(); setError("");
    const f = e.target;
    const name = f.name.value.trim(), email = f.email.value.trim().toLowerCase(), password = f.password.value;
    if (!passwordOk(password)) { setError("Password must be at least 6 characters with one uppercase and one lowercase letter."); return; }
    setBusy(true);
    const { error } = await authClient.signUp.email({ name, email, password, image: imageUrl || undefined });
    if (error) { setError(error.message || "Registration failed"); setBusy(false); return; }
    clearTokenCache();
    if (intent === "sell") {
      // Creates the seller application (sellerStatus=pending; role stays "user") via backend.
      try {
        await api.post("/api/seller-applications", {
          businessName: f.businessName?.value || `${name}'s shop`,
          businessDescription: f.businessDescription?.value || "New Bechedaw seller",
          nidOrDocument: f.nid?.value || "",
        });
        toast.success("Seller account created — application pending admin approval");
      } catch (err) {
        toast.success("Account created. You can finish your seller application from Become a Seller.");
      }
      // Still a buyer while pending — land on the buyer Application Status page.
      router.replace("/dashboard/user/application-status"); router.refresh();
    } else {
      toast.success("Account created — happy buying!");
      router.replace("/"); router.refresh();
    }
  }

  async function google() {
    setGoogleBusy(true);
    // Same BetterAuth Google flow as Login; sell intent lands on buyer Application Status.
    await authClient.signIn.social({ provider: "google", callbackURL: intent === "sell" ? "/dashboard/user/application-status" : "/" });
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <div className="rounded-2xl border border-stone-200 bg-white p-7 shadow-sm">
        <h1 className="font-display text-2xl font-bold">Create your account</h1>
        <p className="mt-1 text-sm text-stone-500">Buy immediately, or register to sell (admin approval required).</p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          {[
            { id: "buy", label: "I want to Buy", icon: ShoppingBag, desc: "Active right away" },
            { id: "sell", label: "I want to Sell", icon: Store, desc: "Needs admin approval" },
          ].map((o) => (
            <button key={o.id} type="button" onClick={() => setIntent(o.id)} className={`rounded-xl border p-4 text-left transition ${intent === o.id ? "border-brand bg-brand/5 ring-2 ring-brand/20" : "border-stone-200 hover:border-stone-300"}`}>
              <o.icon className={`h-5 w-5 ${intent === o.id ? "text-brand" : "text-stone-400"}`} />
              <p className="mt-2 text-sm font-bold">{o.label}</p>
              <p className="text-xs text-stone-500">{o.desc}</p>
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div><label className={labelCls}>Full name *</label><input name="name" required className={inputCls} placeholder="Your name" /></div>
          <div><label className={labelCls}>Email *</label><input type="email" name="email" required autoComplete="email" className={inputCls} placeholder="you@example.com" /></div>
          <div>
            <label className={labelCls}>Password *</label>
            <div className="relative">
              <input type={show ? "text" : "password"} name="password" required autoComplete="new-password" className={`${inputCls} pr-16`} />
              <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-brand">{show ? "Hide" : "Show"}</button>
            </div>
            <p className="mt-1 text-xs text-stone-400">Minimum 6 characters, with one uppercase and one lowercase letter.</p>
          </div>
          <div>
            <label className={labelCls}>Profile image URL (optional)</label>
            <input type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className={inputCls} placeholder="https://… (paste an image link)" />
            {imageUrl && <img src={imageUrl} alt="Preview" className="mt-2 h-16 w-16 rounded-full border border-stone-200 object-cover" onError={(e) => { e.currentTarget.style.display = "none"; }} />}
          </div>
          {intent === "sell" && (
            <div className="space-y-4 rounded-xl bg-stone-50 p-4">
              <div><label className={labelCls}>Business name</label><input name="businessName" className={inputCls} placeholder="e.g. Dhaka Electronics" /></div>
              <div><label className={labelCls}>Business description</label><textarea name="businessDescription" rows={2} className={inputCls} placeholder="What will you sell?" /></div>
              <div><label className={labelCls}>NID / document URL</label><input name="nid" className={inputCls} placeholder="Public link to your NID/document" /></div>
              <p className="text-xs text-stone-400">You can log in right after registering, but you cannot create listings until an admin approves your application.</p>
            </div>
          )}
          {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
          <button disabled={busy} className={`${btnPrimary} w-full`}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} {intent === "sell" ? "Create seller account" : "Create account"}</button>
        </form>
        <div className="my-5 flex items-center gap-3 text-xs text-stone-400"><span className="h-px flex-1 bg-stone-200" />or<span className="h-px flex-1 bg-stone-200" /></div>
        <button onClick={google} disabled={googleBusy} className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-stone-300 py-2.5 text-sm font-semibold transition hover:bg-stone-50">
          <GoogleIcon className="h-4 w-4" />
          {googleBusy ? "Redirecting…" : "Continue with Google"}
        </button>
        <p className="mt-6 text-center text-sm text-stone-500">Already have an account? <Link href="/login" className="font-semibold text-brand hover:underline">Login</Link></p>
      </div>
    </div>
  );
}
export default function RegisterPage() {
  return <Suspense fallback={<div className="mx-auto max-w-lg px-4 py-12"><div className="h-96 animate-pulse rounded-2xl bg-stone-200" /></div>}><RegisterInner /></Suspense>;
}
