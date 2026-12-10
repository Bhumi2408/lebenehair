import { Subscriber } from "@/lib/models";
import { itemHandlers } from "@/lib/api";

export const { GET, DELETE } = itemHandlers(Subscriber);
