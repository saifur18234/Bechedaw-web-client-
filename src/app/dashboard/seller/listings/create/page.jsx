"use client";
import { authClient } from "../../../../lib/auth-client";
import ListingForm from "../../../../components/ListingForm";
import { PageHeader } from "../../../../components/shared";
import BecomeSellerForm from "../../../../components/BecomeSellerForm";

export default function CreateListingPage() {
  const { data: session } = authClient.useSession();
  if (session?.user && session.user.sellerStatus !== "approved") {
    return <div><PageHeader title="Create Listing" /><BecomeSellerForm /></div>;
  }
  return (
    <div>
      <PageHeader title="Create Listing" subtitle="Submitted listings stay pending until an admin approves them." />
      <ListingForm submitLabel="Submit for approval" />
    </div>
  );
}
