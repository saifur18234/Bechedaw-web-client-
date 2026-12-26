import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { btnPrimary, btnGhost } from "../components/shared";

export default function UnauthorizedPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <ShieldAlert className="mx-auto h-12 w-12 text-amber-500" />
      <h1 className="mt-3 font-display text-2xl font-bold">Unauthorized access</h1>
      <p className="mt-2 text-sm text-stone-500">Your account role doesn&apos;t allow this page. If you&apos;re a seller awaiting approval, check Become a Seller for your application status.</p>
      <div className="mt-6 flex justify-center gap-2">
        <Link href="/dashboard" className={btnPrimary}>Go to my dashboard</Link>
        <Link href="/" className={btnGhost}>Home</Link>
      </div>
    </div>
  );
}
