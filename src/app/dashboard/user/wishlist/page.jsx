"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../../../lib/api";
import ListingCard from "../../../components/ListingCard";
import { PageHeader, EmptyState, SkeletonCard } from "../../../components/shared";

export default function WishlistPage() {
  const [items, setItems] = useState(null);
  const load = () => api.get("/api/users/me/wishlist").then((r) => setItems(r.data || [])).catch(() => setItems([]));
  useEffect(() => { load(); }, []);
  async function toggle(listing) {
    try { await api.delete(`/api/users/me/wishlist/${listing.id}`); toast.success("Removed from wishlist"); load(); }
    catch (e) { toast.error(e.message); }
  }
  return (
    <div>
      <PageHeader title="My Wishlist" subtitle="Items you saved for later." />
      {items === null ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map((i) => <SkeletonCard key={i} />)}</div>
      ) : items.length ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((l) => <ListingCard key={l.id} listing={l} wishlisted onToggleWishlist={toggle} />)}
        </div>
      ) : <EmptyState title="Your wishlist is empty" body="Tap the heart on any listing to save it here." actionLabel="Browse listings" actionHref="/listings" />}
    </div>
  );
}
