import { Order } from "@/lib/models";
import { collectionHandlers } from "@/lib/api";
import { PLACED_ORDER_FILTER, UNPAID_ONLINE_FILTER } from "@/lib/utils";

const base = collectionHandlers(Order, {
  searchFields: ["orderNumber", "customer.name", "customer.email", "customer.phone", "trackingNumber"],
  filters: (sp) => {
    const f = {};
    if (sp.get("status")) f.status = sp.get("status");
    // Unpaid online orders (payment window closed / failed) are not real orders: hidden unless asked for.
    const unpaid = sp.get("payment") === "unpaid";
    if (unpaid) Object.assign(f, UNPAID_ONLINE_FILTER);
    else {
      f.$and = [PLACED_ORDER_FILTER];
      if (sp.get("payment")) f.paymentStatus = sp.get("payment");
    }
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
