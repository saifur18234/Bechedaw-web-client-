/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount sets loading/data state */
"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Tag, Menu, X, ChevronDown, Search, LogOut, LayoutDashboard, Package, Heart, Settings, Store, List, Tags, PlusCircle, Star, Clock, Sun, Moon } from "lucide-react";
import { authClient } from "../lib/auth-client";
import { api, clearTokenCache } from "../lib/api";
import toast from "react-hot-toast";

const links = [
  { name: "Home", href: "/" },
  { name: "Browse Listings", href: "/listings" },
  { name: "Categories", href: "/categories" },
  { name: "About Us", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null); // profile button + dropdown container (outside-click close)

  // Close the profile dropdown on any outside click/tap or Escape. Listeners
  // attach only while open and are always removed on close/unmount. Clicks
  // inside the container (button, header, items) are ignored here — item
  // clicks close via their own onClick, the button toggles via its onClick.
  useEffect(() => {
    if (!profileOpen) return;
    const onPointerDown = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    const onKeyDown = (e) => { if (e.key === "Escape") setProfileOpen(false); };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [profileOpen]);
  const [q, setQ] = useState("");
  const [imgErr, setImgErr] = useState(false);

  useEffect(() => { setImgErr(false); }, [user?.image]);

  // Light/dark theme: class on <html> (set pre-paint by layout script),
  // persisted in localStorage; defaults to system preference.
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.classList.contains("dark")); }, []);
  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("bechedaw-theme", next ? "dark" : "light"); } catch {}
  }
  const logout = async () => {
    clearTokenCache();
    await authClient.signOut();
    setProfileOpen(false);
    toast.success("Logged out");
    router.replace("/login"); router.refresh();
  };
  // Menu is built from the DB-authoritative profile (role/sellerStatus from
  // /api/users/me) because the session cookie-cache can be stale after an
  // admin approves/rejects a seller application. Falls back to session data.
  const [me, setMe] = useState(null);
  useEffect(() => {
    if (!user) { setMe(null); return; }
    let cancelled = false;
    api.get("/api/users/me").then((r) => { if (!cancelled) setMe(r.data); }).catch(() => {});
    return () => { cancelled = true; };
  }, [user?.id, user?.email, profileOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const effRole = me?.role || user?.role;
  const effStatus = me?.sellerStatus || user?.sellerStatus;
  const isApprovedSeller = effRole === "seller" && effStatus === "approved";
  // Pending/rejected applicants are still buyers (role stays "user" until
  // approval), so they fall through to the buyer menu below.

  let menuItems = [];
  if (effRole === "admin") {
    menuItems = [
      { icon: LayoutDashboard, label: "Admin Dashboard", href: "/dashboard/admin" },
      { icon: Settings, label: "Profile Settings", href: "/dashboard/user/profile" },
    ];
  } else if (isApprovedSeller) {
    // Sell-only menu: no buyer items (Wishlist/My Purchases/My Orders).
    menuItems = [
      { icon: LayoutDashboard, label: "Seller Dashboard", href: "/dashboard/seller" },
      { icon: List, label: "My Listings", href: "/dashboard/seller/listings" },
      { icon: PlusCircle, label: "Create Listing", href: "/dashboard/seller/listings/create" },
      { icon: Tags, label: "My Sales", href: "/dashboard/seller/sales" },
      { icon: Settings, label: "Profile Settings", href: "/dashboard/seller/profile" },
    ];
  } else {
    menuItems = [
      { icon: LayoutDashboard, label: "Buyer Dashboard", href: "/dashboard/user" },
      { icon: Package, label: "My Orders", href: "/dashboard/user/orders" },
      { icon: Heart, label: "Wishlist", href: "/dashboard/user/wishlist" },
      { icon: Star, label: "My Reviews", href: "/dashboard/user/reviews" },
      { icon: Clock, label: "Application Status", href: "/dashboard/user/application-status" },
      { icon: Store, label: "Become a Seller", href: "/become-a-seller" },
      { icon: Settings, label: "Profile Settings", href: "/dashboard/user/profile" },
    ];
  }

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white"><Tag className="h-5 w-5" /></span>
          <span className="font-display text-xl font-bold tracking-tight text-stone-900">Bechedaw<span className="text-brand">.com</span></span>
        </Link>

        <nav className="ml-4 hidden items-center gap-6 lg:flex">
          {links.map((l) => <Link key={l.name} href={l.href} className="text-sm font-medium text-stone-600 transition hover:text-brand">{l.name}</Link>)}
        </nav>

        <form className="relative ml-auto hidden w-56 md:block xl:w-72" onSubmit={(e) => { e.preventDefault(); router.push(`/listings?search=${encodeURIComponent(q)}`); }}>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="w-full rounded-full border border-stone-300 bg-stone-50 py-2 pl-9 pr-3 text-sm outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20" />
        </form>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <button onClick={toggleTheme} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"} title={dark ? "Light theme" : "Dark theme"} className="grid h-9 w-9 place-items-center rounded-full border border-stone-200 bg-white text-stone-600 transition hover:border-brand/40 hover:text-brand">
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          {isPending ? <div className="h-9 w-24 animate-pulse rounded-lg bg-stone-200" /> : user ? (
            <div className="relative" ref={profileRef}>
              <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-2 rounded-full border border-stone-200 bg-white py-1.5 pl-1.5 pr-2.5 transition hover:border-brand/40" aria-expanded={profileOpen} aria-haspopup="menu">
                <span className="grid h-7 w-7 place-items-center overflow-hidden rounded-full bg-brand text-xs font-bold text-white">
                  {user.image && !imgErr ? <img src={user.image} alt="" onError={() => setImgErr(true)} className="h-full w-full object-cover" /> : (user.name?.charAt(0) || "U").toUpperCase()}
                </span>
                <span className="hidden max-w-24 truncate text-sm font-medium text-stone-700 sm:block">{user.name?.split(" ")[0]}</span>
                <ChevronDown className="h-4 w-4 text-stone-400" />
              </button>
              {profileOpen && (
                <div className="absolute right-0 top-12 w-64 overflow-hidden rounded-xl border border-stone-200 bg-white shadow-xl">
                  <div className="border-b border-stone-100 px-4 py-3">
                    <p className="truncate text-sm font-semibold text-stone-900">{user.name}</p>
                    <p className="truncate text-xs text-stone-500">{user.email}</p>
                    <span className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${effStatus === "approved" ? "bg-emerald-100 text-emerald-800" : effStatus === "pending" ? "bg-blue-100 text-blue-800" : effStatus === "rejected" ? "bg-red-100 text-red-800" : "bg-brand/10 text-brand-dark"}`}>{effRole === "seller" || effStatus === "pending" ? "seller" : effRole}{effStatus && effStatus !== "none" ? ` · ${effStatus}` : ""}</span>
                  </div>
                  <div className="p-1.5">
                    {menuItems.map((m) => (
                      <Link key={m.label} href={m.href} onClick={() => setProfileOpen(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-50 focus-visible:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50">
                        <m.icon className="h-4 w-4 text-stone-400" />{m.label}
                      </Link>
                    ))}
                    <button onClick={() => { setProfileOpen(false); logout(); }} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 focus-visible:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50">
                      <LogOut className="h-4 w-4" />Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/login" className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100 sm:block">Login</Link>
              <Link href="/register" className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-dark">Register</Link>
            </>
          )}
          <button className="rounded-lg p-2 text-stone-700 hover:bg-stone-100 lg:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </div>
      </div>
      {open && (
        <div className="border-t border-stone-100 bg-white px-4 py-3 lg:hidden">
          <form className="relative mb-3 md:hidden" onSubmit={(e) => { e.preventDefault(); setOpen(false); router.push(`/listings?search=${encodeURIComponent(q)}`); }}>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="w-full rounded-full border border-stone-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-brand" />
          </form>
          <div className="space-y-1">
            {links.map((l) => <Link key={l.name} href={l.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50">{l.name}</Link>)}
            {user && menuItems.map((m) => <Link key={m.label} href={m.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-50">{m.label}</Link>)}
            {user && <button onClick={logout} className="block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50">Logout</button>}
          </div>
        </div>
      )}
    </header>
  );
}
