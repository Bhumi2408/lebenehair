import { Suspense } from "react";
import PageBanner from "@/components/site/PageBanner";
import ResetView from "./ResetView";

export const metadata = { title: "Reset Password", robots: { index: false, follow: false } };

export default function ResetPasswordPage() {
  return (
    <>
      <PageBanner title="Reset Password" crumbs={[{ label: "My Account", href: "/account" }, { label: "Reset Password" }]} />
      <div className="container-x py-14">
        <Suspense fallback={<div className="mx-auto h-72 max-w-md animate-pulse rounded-3xl bg-cream" />}>
          <ResetView />
        </Suspense>
      </div>
    </>
  );
}
