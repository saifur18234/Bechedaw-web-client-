"use client";
import { use, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Eye, Heart, ShieldCheck, Star, ShoppingBag, BadgeCheck, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { api, formatBDT } from "../../lib/api";
import { authClient } from "../../lib/auth-client";
import { createCheckout } from "../../lib/payment";
import { CONDITION_LABEL, StatusBadge, inputCls, labelCls, btnPrimary, btnGhost } from "../../components/shared";

export default function ListingDetailPage({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState("");
  const [wishlisted, setWishlisted] = useState(false);
  const [buying, setBuying] = useState(false);
  const buyingRef = useRef(false); // synchronous guard against rapid double-clicks
  const [address, setAddress] = useState({ name: "", phone: "", address: "", note: "" });

  // The backend increments views on GET /api/listings/:id; guard the mount
  // fetch so React StrictMode's double-effect (dev) can't double-count a
  // single visit. A genuine later visit remounts with a fresh ref.
  const viewCountedRef = useRef(null);
  useEffect(() => {
    if (viewCountedRef.current === id) return;
    viewCountedRef.current = id;
    api.get(`/api/listings/${id}`, { auth: false }).then((r) => setListing(r.data)).catch((e) => setError(e.message));
    api.get(`/api/reviews/listing/${id}`, { auth: false }).then((r) => setReviews(r.data || [])).catch(() => {});
  }, [id]);
  // Purchase is buyer-only; DB-derived role from /api/users/me wins over session.
  const [dbRole, setDbRole] = useState(null);
  const sessionRole = user?.role === "admin" ? "admin" : user?.role === "seller" && user?.sellerStatus === "approved" ? "seller" : "user";
  const accountRole = dbRole || (user ? sessionRole : "user");
  useEffect(() => {
    if (!user) return;
    api.get("/api/users/me").then((r) => { setWishlisted((r.data?.wishlist || []).includes(id)); if (r.data?.role) setDbRole(r.data.role); }).catch(() => {});
  }, [user, id]);

  async function toggleWishlist() {
    if (!user) { toast.error("Login to use your wishlist"); router.push(`/login?callbackUrl=${encodeURIComponent(`/listings/${id}`)}`); return; }
    try {
      if (wishlisted) { await api.delete(`/api/users/me/wishlist/${id}`); toast.success("Removed from wishlist"); }
      else { await api.post(`/api/users/me/wishlist/${id}`, {}); toast.success("Saved to wishlist"); }
      setWishlisted(!wishlisted);
    } catch (e) { toast.error(e.message); }
  }

  async function buyNow() {
    if (!user) { toast.error("Login to buy this item"); router.push(`/login?callbackUrl=${encodeURIComponent(`/listings/${id}`)}`); return; }
    if (accountRole !== "user") { toast.error("Only buyers can purchase products"); return; }
    if (!address.address.trim() || !address.phone.trim()) { toast.error("Please add a delivery phone and address first"); return; }
    if (buyingRef.current) return;
    buyingRef.current = true;
    setBuying(true);
    try {
      // Price is derived on the server from this listing — never sent from here.
      const r = await createCheckout(id, address);
      window.location.href = r.url;
    } catch (e) { toast.error(e.message); buyingRef.current = false; setBuying(false); }
  }

  if (error) return <div className="mx-auto max-w-3xl px-4 py-16 text-center"><h1 className="font-display text-2xl font-bold">Listing unavailable</h1><p className="mt-2 text-sm text-stone-500">{error}</p><Link href="/listings" className={`${btnPrimary} mt-5`}>Browse listings</Link></div>;
  if (!listing) return <div className="mx-auto max-w-7xl px-4 py-10"><div className="aspect-[4/3] max-h-96 w-full animate-pulse rounded-2xl bg-stone-200" /></div>;

  const isOwner = user && String(listing.sellerId) === String(user.id);
  const img = listing.images?.[0];
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/listings" className="text-sm font-semibold text-brand hover:underline">← Back to listings</Link>
      <div className="mt-5 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
            {img ? <img src={img} alt={listing.title} className="aspect-[4/3] w-full object-cover" /> : <div className="grid aspect-[4/3] place-items-center bg-stone-100 font-display text-4xl font-bold text-stone-300">{listing.title.slice(0, 2).toUpperCase()}</div>}
          </div>
          {listing.images?.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {listing.images.slice(1, 5).map((src, i) => (
                <img key={i} src={src} alt="" className="aspect-[4/3] w-full rounded-xl border border-stone-200 object-cover" />
              ))}
            </div>
          )}
          <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="font-display text-xl font-bold">Description</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-stone-600">{listing.description}</p>
          </div>
          <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="font-display text-xl font-bold">Reviews for this item</h2>
            {reviews.length ? (
              <div className="mt-4 space-y-4">
                {reviews.map((rev) => (
                  <div key={rev.id} className="border-b border-stone-100 pb-4 last:border-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">{rev.reviewer?.name || "Buyer"}</span>
                      <span className="flex text-amber-500">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-3.5 w-3.5 ${i < rev.rating ? "fill-current" : "text-stone-300"}`} />)}</span>
                    </div>
                    <p className="mt-1 text-sm text-stone-600">{rev.comment}</p>
                  </div>
                ))}
              </div>
            ) : <p className="mt-2 text-sm text-stone-500">No reviews yet. Reviews appear here after a delivered order.</p>}
          </div>
        </div>

        <aside className="h-fit rounded-2xl border border-stone-200 bg-white p-6 lg:sticky lg:top-24">
          <div className="flex items-start justify-between gap-3">
            <p className="font-display text-3xl font-bold tracking-tight text-brand-dark">{formatBDT(listing.price)}</p>
            <StatusBadge value={listing.status} />
          </div>
          <h1 className="mt-2 font-display text-xl font-bold leading-snug">{listing.title}</h1>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-stone-100 px-2.5 py-1 font-medium">{CONDITION_LABEL[listing.condition] || listing.condition}</span>
            {listing.categoryName && <span className="rounded-full bg-brand/10 px-2.5 py-1 font-medium text-brand-dark">{listing.categoryName}</span>}
            <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-1 font-medium"><MapPin className="h-3 w-3" />{listing.location}</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-1 font-medium"><Eye className="h-3 w-3" />{listing.views || 0} views</span>
          </div>
          {listing.seller && (
            <p className="mt-4 flex items-center gap-2 text-sm text-stone-600">
              <BadgeCheck className="h-4 w-4 text-brand" /> Sold by <span className="font-semibold text-stone-900">{listing.seller.name}</span> · verified seller
            </p>
          )}
          {!isOwner && accountRole !== "user" ? (
            <div className="mt-6 rounded-xl bg-stone-50 p-4 text-sm text-stone-600">
              Only buyers can purchase products. {accountRole === "admin" ? "Admins manage the marketplace instead of buying." : "Sellers sell from their seller dashboard."}
            </div>
          ) : !isOwner ? (
            <div className="mt-6 space-y-3">
              <div>
                <label className={labelCls}>Delivery name</label>
                <input value={address.name} onChange={(e) => setAddress({ ...address, name: e.target.value })} placeholder="Your full name" className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Phone</label>
                <input value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} placeholder="01XXXXXXXXX" className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Delivery address</label>
                <textarea value={address.address} onChange={(e) => setAddress({ ...address, address: e.target.value })} placeholder="House, road, area, city" rows={2} className={inputCls} />
              </div>
              <button onClick={buyNow} disabled={buying || !["approved", "active"].includes(listing.status)} className={`${btnPrimary} w-full disabled:opacity-50`}>
                {buying ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingBag className="h-4 w-4" />}
                {["approved", "active"].includes(listing.status) ? "Buy Now — pay securely with Stripe" : "Not available for purchase"}
              </button>
              <button onClick={toggleWishlist} className={`${btnGhost} w-full`}>
                <Heart className={`h-4 w-4 ${wishlisted ? "fill-red-500 text-red-500" : ""}`} /> {wishlisted ? "Saved in wishlist" : "Add to wishlist"}
              </button>
              <p className="flex items-start gap-2 pt-1 text-xs leading-relaxed text-stone-400"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" /> Price is confirmed from our database at checkout. Payment is verified server-side with Stripe before your order is confirmed.</p>
            </div>
          ) : (
            <div className="mt-6 rounded-xl bg-stone-50 p-4 text-sm text-stone-600">
              This is your listing. <Link className="font-semibold text-brand hover:underline" href={`/dashboard/seller/listings/${listing.id}/edit`}>Edit it</Link> or view it in <Link className="font-semibold text-brand hover:underline" href="/dashboard/seller/listings">My Listings</Link>.
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
