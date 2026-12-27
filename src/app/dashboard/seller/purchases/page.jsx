"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Sellers are sell-only and have no buyer purchases (role separation);
// send any direct visit back to the seller overview.
export default function SellerPurchasesPage() {
  const router = useRouter();
  useEffect(() => { router.replace("/dashboard/seller"); }, [router]);
  return <div className="h-40 animate-pulse rounded-2xl bg-stone-200" />;
}
