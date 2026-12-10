import CheckoutView from "./CheckoutView";
import { systemPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return systemPageMetadata("checkout", "/checkout");
}

export default function CheckoutPage() {
  return (
    <div className="bg-cream">
      <div className="container-x py-10">
        <h1 className="font-serif text-3xl font-bold text-ink sm:text-4xl">Checkout</h1>
      </div>
      <CheckoutView />
    </div>
  );
}
