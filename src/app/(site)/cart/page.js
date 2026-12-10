import PageBanner from "@/components/site/PageBanner";
import CartView from "./CartView";
import { systemPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return systemPageMetadata("cart", "/cart");
}

export default function CartPage() {
  return (
    <>
      <PageBanner title="Shopping Cart" crumbs={[{ label: "Cart" }]} />
      <CartView />
    </>
  );
}
