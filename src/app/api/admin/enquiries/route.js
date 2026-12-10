import { Enquiry } from "@/lib/models";
import { collectionHandlers } from "@/lib/api";

const base = collectionHandlers(Enquiry, {
  searchFields: ["name", "email", "phone", "message"],
  filters: (sp) => (sp.get("status") ? { status: sp.get("status") } : {}),
});

export const GET = base.GET;
