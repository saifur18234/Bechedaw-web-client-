import Link from "next/link";
import { btnPrimary } from "./components/shared";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <p className="font-display text-6xl font-bold text-brand">404</p>
      <h1 className="mt-3 font-display text-2xl font-bold">This page has been sold</h1>
      <p className="mt-2 text-sm text-stone-500">The page you&apos;re looking for doesn&apos;t exist — or a lucky buyer already grabbed it.</p>
      <Link href="/" className={`${btnPrimary} mt-6`}>Back to homepage</Link>
    </div>
  );
}
