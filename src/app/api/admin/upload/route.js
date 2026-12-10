import { dbConnect } from "@/lib/db";
import { Media } from "@/lib/models";
import { requireAdmin } from "@/lib/auth";
import { saveUpload } from "@/lib/storage";
import { bad, json } from "@/lib/api";

export async function POST(request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  try {
    const form = await request.formData();
    const files = form.getAll("files").filter((f) => typeof f === "object" && f.size);
    if (!files.length) return bad("No files uploaded");
    await dbConnect();
    const out = [];
    for (const f of files) {
      const saved = await saveUpload(f);
      await Media.create(saved);
      out.push(saved);
    }
    return json({ files: out }, 201);
  } catch (e) {
    return bad(e.message || "Upload failed", 400);
  }
}
