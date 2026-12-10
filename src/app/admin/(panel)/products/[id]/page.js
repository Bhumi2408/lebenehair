import { Suspense } from "react";
import { Spinner } from "@/components/admin/ui";
import ProductForm from "../ProductForm";

export const metadata = { title: "Edit Product" };

async function Editor({ params }) {
  const { id } = await params;
  return <ProductForm key={id} id={id} />;
}

export default function EditProductPage({ params }) {
  return (
    <Suspense fallback={<Spinner />}>
      <Editor params={params} />
    </Suspense>
  );
}
