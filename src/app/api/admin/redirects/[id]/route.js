import { Redirect } from "@/lib/models";
import { itemHandlers } from "@/lib/api";
import { normalizeRedirect } from "../prepare";

export const { GET, PUT, DELETE } = itemHandlers(Redirect, {
  prepare: async (b) => normalizeRedirect(b),
});
