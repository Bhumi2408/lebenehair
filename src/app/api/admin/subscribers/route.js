import { Subscriber } from "@/lib/models";
import { collectionHandlers } from "@/lib/api";

const base = collectionHandlers(Subscriber, { searchFields: ["email"] });

export const GET = base.GET;
