import { Order } from "@/lib/models";
import { collectionHandlers } from "@/lib/api";

const base = collectionHandlers(Order, {
  searchFields: ["orderNumber", "customer.name", "customer.email", "customer.phone", "trackingNumber"],
  filters: (sp) => {
    const f = {};
    if (sp.get("status")) f.status = sp.get("status");
    if (sp.get("payment")) f.paymentStatus = sp.get("payment");
    if (sp.get("method")) f.paymentMethod = sp.get("method");
    if (["pending", "approved", "rejected"].includes(sp.get("returns"))) f["returnRequest.status"] = sp.get("returns");
    const from = sp.get("from");
    const to = sp.get("to");
    if (from || to) {
      f.createdAt = {};
      if (from) f.createdAt.$gte = new Date(from);
      if (to) f.createdAt.$lte = new Date(new Date(to).getTime() + 86400000 - 1);
    }
    return f;
  },
});

export const GET = base.GET;
