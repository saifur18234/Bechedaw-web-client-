"use client";
import Link from "next/link";
import { MapPin, Eye, Heart } from "lucide-react";
import { CONDITION_LABEL } from "./shared";
import { formatBDT } from "../lib/api";

export default function ListingCard({ listing, wishlisted, onToggleWishlist }) {
  const img = listing.images?.[0];
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lg hover:shadow-brand/5">
      <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={listing.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" loading="lazy" />
        ) : (
          <div className="grid h-full place-items-center font-display text-2xl font-bold text-stone-300">{listing.title?.slice(0, 2).toUpperCase()}</div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-brand-dark shadow-sm">
          {CONDITION_LABEL[listing.condition] || listing.condition}
        </span>
        {listing.isFeatured && (
          <span className="absolute bottom-3 left-3 rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold text-stone-900">Featured</span>
        )}
        {onToggleWishlist && (
          <button
            onClick={() => onToggleWishlist(listing)}
            aria-label="Toggle wishlist"
            className={`absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full shadow-sm transition ${wishlisted ? "bg-red-500 text-white" : "bg-white/95 text-stone-600 hover:text-red-500"}`}
          >
            <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
          </button>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="font-display text-xl font-bold tracking-tight text-brand-dark">{formatBDT(listing.price)}</p>
        <h3 className="mt-1 line-clamp-1 font-semibold text-stone-900 group-hover:text-brand">{listing.title}</h3>
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-stone-500">{listing.description}</p>
        <div className="mt-3 flex items-center gap-3 text-xs text-stone-500">
          {listing.categoryName && <span className="rounded bg-stone-100 px-2 py-0.5 font-medium">{listing.categoryName}</span>}
          <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{listing.location}</span>
          <span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5" />{listing.views || 0}</span>
        </div>
        <Link href={`/listings/${listing.id}`} className="mt-4 inline-flex items-center justify-center rounded-lg border border-brand px-4 py-2 text-sm font-semibold text-brand transition hover:bg-brand hover:text-white">
          View Details
        </Link>
      </div>
    </article>
  );
}
