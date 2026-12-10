import { Suspense } from "react";
import AdminShell from "@/components/admin/AdminShell";

export default function PanelLayout({ children }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f7fb]" />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
