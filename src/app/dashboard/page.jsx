"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { authClient } from "../lib/auth-client";
import { dashboardFor } from "../lib/api";

export default function DashboardIndex() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  useEffect(() => {
    if (isPending) return;
    if (!session?.user) router.replace("/login?callbackUrl=/dashboard");
    else router.replace(dashboardFor(session.user));
  }, [isPending, session, router]);
  return <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-16 text-stone-500"><Loader2 className="h-5 w-5 animate-spin" /> Opening your dashboard…</div>;
}
