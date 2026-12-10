import { Media } from "@/lib/models";
import { collectionHandlers } from "@/lib/api";

const base = collectionHandlers(Media, { searchFields: ["name", "url", "alt"] });

export const GET = base.GET;
