import { Coupon } from "@/lib/models";
import { itemHandlers } from "@/lib/api";
import { prepareCoupon } from "../prepare";

export const { GET, PUT, DELETE } = itemHandlers(Coupon, {
  prepare: async (b) => prepareCoupon(b),
});
