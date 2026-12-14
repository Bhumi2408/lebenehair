"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import OrderActions from "@/components/site/OrderActions";
import OrderDetails from "@/components/site/OrderDetails";

export default function SuccessView() {
  const sp = useSearchParams();
  const orderNumber = sp.get("order");
  const token = sp.get("token");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!orderNumber) return;
    fetch("/api/track-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber, token }),
    })
      .then((r) => r.json())
      .then((d) => (d.order ? setOrder(d.order) : setError(d.error)))
      .catch(() => setError("Could not load order"));
  }, [orderNumber, token]);

  return (
    <div className="rounded-3xl bg-white p-6 sm:p-10">
      <div className="text-center">
        <CheckCircle2 className="mx-auto h-16 w-16 text-green-500" />
        <h1 className="mt-4 font-serif text-3xl font-bold text-ink sm:text-4xl">Thank you for your order!</h1>
        <p className="mt-2 text-muted">
          {order?.paymentMethod === "cod"
            ? "Your order has been placed. Please keep cash ready at delivery."
            : "Your payment was successful and your order is confirmed."}{" "}
          A confirmation has been sent to your email.
        </p>
      </div>
      <div className="mt-10">
        {order ? (
          <div className="space-y-6">
            <OrderDetails order={order} />
            <OrderActions order={order} auth={{ token }} onUpdate={(u) => u && setOrder(u)} />
          </div>
        ) : error ? <p className="text-center text-red-500">{error}</p> : <div className="h-60 animate-pulse rounded-2xl bg-cream" />}
      </div>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/shop" className="btn-primary">
          Continue Shopping
        </Link>
        <Link href="/account" className="btn-outline">
          My Orders
        </Link>
      </div>
    </div>
  );
}
