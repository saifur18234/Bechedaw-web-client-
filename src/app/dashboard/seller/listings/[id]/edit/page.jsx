"use client";
import { use, useEffect, useState } from "react";
import { api } from "../../../../../lib/api";
import ListingForm from "../../../../../components/ListingForm";
import { PageHeader } from "../../../../../components/shared";

export default function EditListingPage({ params }) {
  const { id } = use(params);
  const [listing, setListing] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get(`/api/listings/${id}`).then((r) => setListing(r.data)).catch((e) => setError(e.message));
  }, [id]);
  if (error) return <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>;
  if (!listing) return <div className="h-64 animate-pulse rounded-2xl bg-stone-200" />;
  return (
    <div>
      <PageHeader title="Edit Listing" subtitle={listing.title} />
      <ListingForm initial={listing} submitLabel="Save changes" />
    </div>
  );
}
