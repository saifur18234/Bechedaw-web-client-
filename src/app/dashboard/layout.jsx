"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Package, Heart, Star, User, Store, List, PlusCircle, ShoppingBag, Tag, Users, ShieldCheck, CreditCard, FolderTree, Bell, ArrowLeft, Loader2,
} from "lucide-react";
import { authClient } from "../lib/auth-client";
import { api } from "../lib/api";

const MENUS = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/user/orders", label: "My Orders", icon: Package },
    { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart },
    { href: "/dashboard/user/reviews", label: "My Reviews", icon: Star },
    { href: "/dashboard/user/become-seller", label: "Become a Seller", icon: Store },
    { href: "/dashboard/user/profile", label: "Profile Settings", icon: User },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/seller/listings", label: "My Listings", icon: List },
    { href: "/dashboard/seller/listings/create", label: "Create Listing", icon: PlusCircle },
    { href: "/dashboard/seller/sales", label: "My Sales", icon: Tag },
    { href: "/dashboard/seller/purchases", label: "My Purchases", icon: ShoppingBag },
    { href: "/dashboard/seller/profile", label: "Profile Settings", icon: User },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/sellers", label: "Manage Sellers", icon: Store },
    { href: "/dashboard/admin/listings", label: "Manage Listings", icon: List },
    { href: "/dashboard/admin/categories", label: "Categories", icon: FolderTree },
    { href: "/dashboard/admin/orders", label: "Orders", icon: Package },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
    { href: "/dashboard/admin/reviews", label: "Reviews", icon: Star },
  ],
};

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const [notes, setNotes] = useState([]);
  const [unread, setUnread] = useState(0);

  const section = pathname.includes("/dashboard/admin") ? "admin" : pathname.includes("/dashboard/seller") ? "seller" : pathname.startsWith("/dashboard/user") ? "user" : null;

  const loadNotes = () => api.get("/api/notifications/mine").then((r) => { setNotes(r.data || []); setUnread(r.unread || 0); }).catch(() => {});
  useEffect(() => { if (user) loadNotes(); }, [user?.id]); // eslint-disable-line

  useEffect(() => {
    if (isPending || !user) return;
    if (section === "admin" && user.role !== "admin") router.replace("/unauthorized");
    if (section === "seller" && user.role !== "seller") router.replace("/become-a-seller");
  }, [isPending, user, section, router]);

  if (isPending || !user) {
    return <div className="mx-auto max-w-7xl px-4 py-16"><div className="flex items-center gap-3 text-stone-500"><Loader2 className="h-5 w-5 animate-spin" /> Loading your dashboard…</div><div className="mt-6 grid gap-4 sm:grid-cols-3">{[1, 2, 3].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-stone-200" />)}</div></div>;
  }
  // Role mismatch → redirect running; avoid flashing the wrong dashboard.
  if (section === "admin" && user.role !== "admin") return null;
  if (section === "seller" && user.role !== "seller") return null;

  const menuSection = section || (user.role === "admin" ? "admin" : user.role === "seller" ? "seller" : "user");
  const menu = MENUS[menuSection];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
      <aside className="h-fit shrink-0 rounded-2xl border border-stone-200 bg-white p-4 lg:sticky lg:top-24 lg:w-64">
        <div className="flex items-center gap-3 border-b border-stone-100 pb-4">
          <span className="grid h-11 w-11 place-items-center overflow-hidden rounded-full bg-brand font-display text-lg font-bold text-white">
            {user.image ? <img src={user.image} alt="" className="h-full w-full object-cover" /> : (user.name?.charAt(0) || "U").toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{user.name}</p>
            <p className="truncate text-xs text-stone-500">{user.email}</p>
            <span className="mt-0.5 inline-block rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-semibold capitalize text-brand-dark">
              {user.role}{user.role === "seller" ? ` · ${user.sellerStatus || "pending"}` : ""}
            </span>
          </div>
        </div>
        <nav className="mt-3 flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
          {menu.map((m) => {
            const active = pathname === m.href || (m.href !== `/dashboard/${menuSection}` && pathname.startsWith(m.href));
            return (
              <Link key={m.href} href={m.href} className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${active ? "bg-brand text-white" : "text-stone-600 hover:bg-stone-50 hover:text-brand"}`}>
                <m.icon className="h-4 w-4 shrink-0" />{m.label}
              </Link>
            );
          })}
        </nav>
        <Link href="/" className="mt-3 hidden items-center gap-2 px-3 py-2 text-sm text-stone-500 hover:text-brand lg:flex"><ArrowLeft className="h-4 w-4" /> Back to marketplace</Link>

        <div className="mt-4 hidden border-t border-stone-100 pt-4 lg:block">
          <p className="flex items-center gap-2 text-sm font-bold"><Bell className="h-4 w-4 text-brand" /> Notifications {unread > 0 && <span className="rounded-full bg-red-500 px-2 py-0.5 text-[11px] font-bold text-white">{unread}</span>}</p>
          <div className="mt-2 max-h-56 space-y-2 overflow-y-auto pr-1">
            {notes.length ? notes.slice(0, 8).map((n) => (
              <button key={n.id} onClick={async () => { await api.patch(`/api/notifications/${n.id}/read`, {}).catch(() => {}); loadNotes(); if (n.link) router.push(n.link); }} className={`block w-full rounded-lg p-2.5 text-left text-xs ${n.isRead ? "bg-stone-50 text-stone-500" : "bg-brand/5 text-stone-700"}`}>
                <p className="font-semibold text-stone-800">{n.title}</p><p className="mt-0.5 leading-relaxed">{n.message}</p>
              </button>
            )) : <p className="text-xs text-stone-400">No notifications yet.</p>}
          </div>
          {notes.length > 0 && <button onClick={async () => { await api.patch("/api/notifications/read-all", {}).catch(() => {}); setUnread(0); setNotes((ns) => ns.map((n) => ({ ...n, isRead: true }))); }} className="mt-2 text-xs font-semibold text-brand hover:underline">Mark all read</button>}
        </div>
        {user.role === "admin" && <p className="mt-3 flex items-center gap-1.5 px-3 text-[11px] text-stone-400"><ShieldCheck className="h-3.5 w-3.5" /> Admin area — actions are server-enforced</p>}
      </aside>
      <section className="min-w-0 flex-1">{children}</section>
    </div>
  );
}
