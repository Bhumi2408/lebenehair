import { Coupon } from "@/lib/models";
import { collectionHandlers } from "@/lib/api";
import { prepareCoupon } from "./prepare";

export const { GET, POST } = collectionHandlers(Coupon, {
  searchFields: ["code", "description"],
  prepare: async (b) => prepareCoupon(b),
});
