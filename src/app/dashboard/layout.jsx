"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Heart,
  Star,
  User,
  Store,
  List,
  PlusCircle,
  Tag,
  Users,
  ShieldCheck,
  CreditCard,
  FolderTree,
  Bell,
  ArrowLeft,
  Loader2,
  Clock,
} from "lucide-react";
import { authClient } from "../lib/auth-client";
import { api } from "../lib/api";

const MENUS = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/user/orders", label: "My Orders", icon: Package },
    { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart },
    { href: "/dashboard/user/reviews", label: "My Reviews", icon: Star },
    {
      href: "/dashboard/user/become-seller",
      label: "Become a Seller",
      icon: Store,
    },
    {
      href: "/dashboard/user/application-status",
      label: "Application Status",
      icon: Clock,
    },
    { href: "/dashboard/user/profile", label: "Profile Settings", icon: User },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/seller/listings", label: "My Listings", icon: List },
    {
      href: "/dashboard/seller/listings/create",
      label: "Create Listing",
      icon: PlusCircle,
    },
    { href: "/dashboard/seller/sales", label: "My Sales", icon: Tag },
    {
      href: "/dashboard/seller/profile",
      label: "Profile Settings",
      icon: User,
    },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/sellers", label: "Manage Sellers", icon: Store },
    { href: "/dashboard/admin/listings", label: "Manage Listings", icon: List },
    {
      href: "/dashboard/admin/categories",
      label: "Categories",
      icon: FolderTree,
    },
    { href: "/dashboard/admin/orders", label: "Orders", icon: Package },
    {
      href: "/dashboard/admin/transactions",
      label: "Transactions",
      icon: CreditCard,
    },
    { href: "/dashboard/admin/reviews", label: "Reviews", icon: Star },

    // Profile Settings
    { href: "/dashboard/user/profile", label: "Profile Settings", icon: User },
  ],
};

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const [notes, setNotes] = useState([]);
  const [unread, setUnread] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);
  useEffect(() => {
    if (!notifOpen) return;
    const onDown = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target))
        setNotifOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
    };
  }, [notifOpen]);

  const section = pathname.includes("/dashboard/admin")
    ? "admin"
    : pathname.includes("/dashboard/seller")
      ? "seller"
      : pathname.startsWith("/dashboard/user")
        ? "user"
        : null;

  const loadNotes = () =>
    api
      .get("/api/notifications/mine")
      .then((r) => {
        setNotes(r.data || []);
        setUnread(r.unread || 0);
      })
      .catch(() => {});
  useEffect(() => {
    if (user) loadNotes();
  }, [user?.id]); // eslint-disable-line

  // Role authority: the session cookie-cache can be stale because seller
  // application approve/reject and admin promotion update role/sellerStatus
  // directly in MongoDB. Gate cross-section access on the DB role
  // (/api/users/me); the actual role takes priority over sellerStatus
  // (e.g. role=user + sellerStatus=rejected is a Buyer, not a Seller).
  const [me, setMe] = useState(null);
  const [meResolved, setMeResolved] = useState(false);
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    api
      .get("/api/users/me")
      .then((r) => {
        if (!cancelled) setMe(r.data);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setMeResolved(true);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const effRole = me?.role || user?.role;
  const badgeStatus = me?.sellerStatus || user?.sellerStatus || "none";
  const badgeRoleLabel =
    effRole === "seller" || badgeStatus === "pending" ? "seller" : effRole;

  // Genuine cross-section exceptions inside /dashboard/user/*: the shared
  // order-details page (seller/admin viewers) and admin's own profile page.
  const isOrderDetail = /^\/dashboard\/user\/orders\/[^/]+$/.test(
    pathname || "",
  );
  const isUserProfile = pathname === "/dashboard/user/profile";
  const userSectionAllowed =
    effRole === "user" ||
    isOrderDetail ||
    (effRole === "admin" && isUserProfile);

  useEffect(() => {
    if (isPending || !user || !meResolved) return;
    if (section === "admin" && effRole !== "admin")
      router.replace("/unauthorized");
    if (section === "seller" && effRole !== "seller")
      router.replace(
        effRole === "admin" ? "/dashboard/admin" : "/dashboard/user",
      );
    if (section === "user" && !userSectionAllowed)
      router.replace(
        effRole === "admin" ? "/dashboard/admin" : "/dashboard/seller",
      );
  }, [
    isPending,
    user,
    meResolved,
    effRole,
    section,
    router,
    userSectionAllowed,
  ]);

  // Also wait for the DB-authoritative role (/api/users/me) so a stale
  // session-cookie role can never flash the wrong dashboard before redirect.
  if (isPending || !user || !meResolved) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16">
        <div className="flex items-center gap-3 text-stone-500">
          <Loader2 className="h-5 w-5 animate-spin" /> Loading your dashboard…
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl bg-stone-200"
            />
          ))}
        </div>
      </div>
    );
  }
  // Role mismatch → redirect running; avoid flashing the wrong dashboard.
  if (section === "admin" && effRole !== "admin") return null;
  if (section === "seller" && effRole !== "seller") return null;
  if (section === "user" && effRole && !userSectionAllowed) return null;

  // The menu follows the DB-derived role, so cross-section pages that are
  // legitimately shared (order details, admin profile) still show the
  // viewer's own role sidebar instead of the URL section's sidebar.
  const menuSection =
    effRole === "admin"
      ? "admin"
      : effRole === "seller"
        ? "seller"
        : effRole === "user"
          ? "user"
          : section || "user";
  const menu = MENUS[menuSection];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
      <aside className="h-fit shrink-0 rounded-2xl border border-stone-200 bg-white p-4 lg:sticky lg:top-24 lg:w-64">
        <div className="flex items-center gap-3 border-b border-stone-100 pb-4">
          <span className="grid h-11 w-11 place-items-center overflow-hidden rounded-full bg-brand font-display text-lg font-bold text-white">
            {user.image ? (
              <img
                src={user.image}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              (user.name?.charAt(0) || "U").toUpperCase()
            )}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{user.name}</p>
            <p className="truncate text-xs text-stone-500">{user.email}</p>
            <span
              className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${badgeStatus === "approved" ? "bg-emerald-100 text-emerald-800" : badgeStatus === "rejected" ? "bg-red-100 text-red-800" : badgeStatus === "pending" || badgeRoleLabel === "seller" ? "bg-blue-100 text-blue-800" : "bg-brand/10 text-brand-dark"}`}
            >
              {badgeRoleLabel}
              {badgeStatus && badgeStatus !== "none" ? ` · ${badgeStatus}` : ""}
            </span>
          </div>
        </div>
        <nav className="mt-3 flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
          {menu.map((m) => {
            // Longest-match-wins: exactly one item active per route. A nested
            // route (e.g. listings/create, listings/[id]/edit) activates its
            // most specific menu item, never also its parent section.
            const candidates = menu.filter(
              (x) => pathname === x.href || pathname.startsWith(`${x.href}/`),
            );
            const activeItem = candidates.sort(
              (a, b) => b.href.length - a.href.length,
            )[0];
            const active = activeItem?.href === m.href;
            return (
              <Link
                key={m.href}
                href={m.href}
                className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${active ? "bg-brand text-white" : "text-stone-600 hover:bg-stone-50 hover:text-brand"}`}
              >
                <m.icon className="h-4 w-4 shrink-0" />
                {m.label}
              </Link>
            );
          })}
        </nav>
        <Link
          href="/"
          className="mt-3 hidden items-center gap-2 px-3 py-2 text-sm text-stone-500 hover:text-brand lg:flex"
        >
          <ArrowLeft className="h-4 w-4" /> Back to marketplace
        </Link>

        {user.role === "admin" && (
          <p className="mt-3 flex items-center gap-1.5 px-3 text-[11px] text-stone-400">
            <ShieldCheck className="h-3.5 w-3.5" /> Admin area — actions are
            server-enforced
          </p>
        )}
      </aside>
      <section className="min-w-0 flex-1">
        <div className="relative mb-4 flex justify-end" ref={notifRef}>
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            aria-label="Notifications"
            aria-expanded={notifOpen}
            className="relative grid h-10 w-10 place-items-center rounded-full border border-stone-200 bg-white text-stone-600 transition hover:border-brand/40 hover:text-brand"
          >
            <Bell className="h-4 w-4" />
            {unread > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                {unread}
              </span>
            )}
          </button>
          {notifOpen && (
            <div className="absolute right-0 top-12 z-30 w-80 max-w-[90vw] overflow-hidden rounded-xl border border-stone-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-stone-100 px-4 py-3">
                <p className="text-sm font-bold">Notifications</p>
                {notes.length > 0 && (
                  <button
                    onClick={async () => {
                      await api
                        .patch("/api/notifications/read-all", {})
                        .catch(() => {});
                      setUnread(0);
                      setNotes((ns) => ns.map((n) => ({ ...n, isRead: true })));
                    }}
                    className="text-xs font-semibold text-brand hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 space-y-2 overflow-y-auto p-2">
                {notes.length ? (
                  notes.slice(0, 8).map((n) => (
                    <button
                      key={n.id}
                      onClick={async () => {
                        setNotifOpen(false);
                        await api
                          .patch(`/api/notifications/${n.id}/read`, {})
                          .catch(() => {});
                        loadNotes();
                        if (n.link) router.push(n.link);
                      }}
                      className={`block w-full rounded-lg p-2.5 text-left text-xs ${n.isRead ? "bg-stone-50 text-stone-500" : "bg-brand/5 text-stone-700"}`}
                    >
                      <p className="font-semibold text-stone-800">{n.title}</p>
                      <p className="mt-0.5 leading-relaxed">{n.message}</p>
                    </button>
                  ))
                ) : (
                  <p className="px-2 py-3 text-xs text-stone-400">
                    No notifications yet.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
        {children}
      </section>
    </div>
  );
}
