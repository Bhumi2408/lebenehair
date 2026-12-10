import { Redirect } from "@/lib/models";
import { collectionHandlers } from "@/lib/api";
import { normalizeRedirect } from "./prepare";

export const { GET, POST } = collectionHandlers(Redirect, {
  searchFields: ["from", "to"],
  prepare: async (b) => normalizeRedirect(b),
});
