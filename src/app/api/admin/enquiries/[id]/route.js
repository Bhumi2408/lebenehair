import { Enquiry } from "@/lib/models";
import { itemHandlers } from "@/lib/api";

export const { GET, PUT, DELETE } = itemHandlers(Enquiry);
