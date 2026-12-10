import { Media } from "@/lib/models";
import { itemHandlers } from "@/lib/api";
import { deleteLocalUpload } from "@/lib/storage";

export const { GET, PUT, DELETE } = itemHandlers(Media, {
  onDelete: async (m) => deleteLocalUpload(m.url),
});
