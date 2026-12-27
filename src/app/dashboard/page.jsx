"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { authClient } from "../lib/auth-client";
import { api, dashboardFor } from "../lib/api";

export default function DashboardIndex() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  useEffect(() => {
    if (isPending) return;
    if (!session?.user) { router.replace("/login?callbackUrl=/dashboard"); return; }
    // DB role wins over the (possibly stale) session cache role.
    let cancelled = false;
    api.get("/api/users/me")
      .then((r) => { if (!cancelled) router.replace(dashboardFor(r.data)); })
      .catch(() => { if (!cancelled) router.replace(dashboardFor(session.user)); });
    return () => { cancelled = true; };
  }, [isPending, session, router]);
  return <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-16 text-stone-500"><Loader2 className="h-5 w-5 animate-spin" /> Opening your dashboard…</div>;
}
