import { Suspense } from "react";
import SuccessView from "./SuccessView";

export const metadata = { title: "Order Confirmed", robots: { index: false, follow: false } };

export default function OrderSuccessPage() {
  return (
    <div className="bg-cream py-14">
      <div className="container-x max-w-3xl">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-white" />}>
          <SuccessView />
        </Suspense>
      </div>
    </div>
  );
}
