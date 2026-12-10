import { Suspense } from "react";
import { Spinner } from "@/components/admin/ui";
import BlogForm from "../BlogForm";

export const metadata = { title: "Edit Blog Post" };

async function Editor({ params }) {
  const { id } = await params;
  return <BlogForm key={id} id={id} />;
}

export default function EditBlogPage({ params }) {
  return (
    <Suspense fallback={<Spinner />}>
      <Editor params={params} />
    </Suspense>
  );
}
