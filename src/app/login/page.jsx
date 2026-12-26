"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { authClient } from "../lib/auth-client";
import { api, dashboardFor, clearTokenCache } from "../lib/api";
import { inputCls, labelCls, btnPrimary } from "../components/shared";

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") || "";
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault(); setBusy(true); setError("");
    const f = e.target;
    const { error } = await authClient.signIn.email({ email: f.email.value.trim(), password: f.password.value });
    if (error) { setError(error.message || "Login failed"); setBusy(false); return; }
    clearTokenCache();
    let dest = callbackUrl || "/";
    try {
      const me = await api.get("/api/users/me");
      dest = callbackUrl || dashboardFor(me.data);
      // Send freshly logged-in buyers home unless a deep link was requested.
      if (!callbackUrl) dest = "/";
      if (me.data?.role === "admin" && !callbackUrl) dest = "/dashboard/admin";
    } catch {}
    toast.success("Welcome back to Bechedaw");
    router.replace(dest); router.refresh();
  }
  async function google() {
    setGoogleBusy(true);
    await authClient.signIn.social({ provider: "google", callbackURL: callbackUrl || "/" });
  }
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-2xl border border-stone-200 bg-white p-7 shadow-sm">
        <h1 className="font-display text-2xl font-bold">Welcome back</h1>
        <p className="mt-1 text-sm text-stone-500">Login to buy, sell and manage your orders.</p>
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div><label className={labelCls}>Email address</label><input type="email" name="email" required autoComplete="email" className={inputCls} placeholder="you@example.com" /></div>
          <div>
            <label className={labelCls}>Password</label>
            <div className="relative">
              <input type={show ? "text" : "password"} name="password" required autoComplete="current-password" className={`${inputCls} pr-16`} />
              <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-brand">{show ? "Hide" : "Show"}</button>
            </div>
          </div>
          {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
          <button disabled={busy} className={`${btnPrimary} w-full`}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} Login</button>
        </form>
        <div className="my-5 flex items-center gap-3 text-xs text-stone-400"><span className="h-px flex-1 bg-stone-200" />or<span className="h-px flex-1 bg-stone-200" /></div>
        <button onClick={google} disabled={googleBusy} className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-stone-300 py-2.5 text-sm font-semibold transition hover:bg-stone-50">
          <svg className="h-4 w-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-.91 2.3-1.97 2.72.12.26.19.58.19.95 0 .82-.36 1.51-.98 1.93-.63.4-1.4.62-2.32.62-2.77 0-5.06-2.3-5.06-5.12 0-2.82 2.29-5.13 5.06-5.13 1.28 0 2.43.46 3.35 1.36l1.48-1.44C20.9 4.55 18.93 3.5 16.5 3.5 11.9 3.5 8.08 7.3 8.08 11.9c0 4.6 3.82 8.4 8.42 8.4 4.78 0 7.87-3.27 7.87-7.9 0-.53-.06-1.04-.18-1.52Z" transform="scale(0.85) translate(1.8 1.8)"/></svg>
          {googleBusy ? "Redirecting…" : "Continue with Google"}
        </button>
        <p className="mt-6 text-center text-sm text-stone-500">No account? <Link href="/register" className="font-semibold text-brand hover:underline">Create one</Link></p>
        <div className="mt-5 rounded-xl bg-stone-50 p-3 text-xs leading-relaxed text-stone-500">
          Demo accounts (after seed): admin@bechedaw.test · buyer@bechedaw.test · seller@bechedaw.test
        </div>
      </div>
    </div>
  );
}
export default function LoginPage() {
  return <Suspense fallback={<div className="mx-auto max-w-md px-4 py-14"><div className="h-80 animate-pulse rounded-2xl bg-stone-200" /></div>}><LoginInner /></Suspense>;
}
