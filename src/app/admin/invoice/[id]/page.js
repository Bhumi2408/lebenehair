import { Suspense } from "react";
import Invoice from "./Invoice";

export const metadata = { title: "Invoice" };

async function Loader({ params }) {
  const { id } = await params;
  return <Invoice id={id} />;
}

export default function InvoicePage({ params }) {
  return (
    <Suspense fallback={null}>
      <Loader params={params} />
    </Suspense>
  );
}
