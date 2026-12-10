import { Suspense } from "react";
import { Spinner } from "@/components/admin/ui";
import CustomerView from "./CustomerView";

export const metadata = { title: "Customer" };

async function Loader({ params }) {
  const { id } = await params;
  return <CustomerView key={id} id={id} />;
}

export default function CustomerPage({ params }) {
  return (
    <Suspense fallback={<Spinner />}>
      <Loader params={params} />
    </Suspense>
  );
}
