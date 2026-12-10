import { Suspense } from "react";
import { Spinner } from "@/components/admin/ui";
import OrderView from "./OrderView";

export const metadata = { title: "Order" };

async function Loader({ params }) {
  const { id } = await params;
  return <OrderView key={id} id={id} />;
}

export default function OrderPage({ params }) {
  return (
    <Suspense fallback={<Spinner />}>
      <Loader params={params} />
    </Suspense>
  );
}
