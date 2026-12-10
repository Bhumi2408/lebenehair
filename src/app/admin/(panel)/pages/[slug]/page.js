import { Suspense } from "react";
import { Spinner } from "@/components/admin/ui";
import PageEditor from "./PageEditor";

export const metadata = { title: "Edit Page" };

async function Editor({ params }) {
  const { slug } = await params;
  return <PageEditor key={slug} slug={slug} />;
}

export default function EditPage({ params }) {
  return (
    <Suspense fallback={<Spinner />}>
      <Editor params={params} />
    </Suspense>
  );
}
