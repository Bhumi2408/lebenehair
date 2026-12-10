import PageBanner from "@/components/site/PageBanner";
import WishlistView from "./WishlistView";
import { systemPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return systemPageMetadata("wishlist", "/wishlist");
}

export default function WishlistPage() {
  return (
    <>
      <PageBanner title="My Wishlist" crumbs={[{ label: "Wishlist" }]} />
      <WishlistView />
    </>
  );
}
