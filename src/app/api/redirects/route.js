import { connection } from "next/server";
import { dbConnect } from "@/lib/db";
import { Redirect } from "@/lib/models";

// Used by proxy.js to apply admin-managed 301/302 redirects.
export async function GET() {
  await connection();
  if (!process.env.MONGODB_URI) return Response.json({ items: [] });
  try {
    await dbConnect();
    const items = await Redirect.find({ isActive: true }).select("from to type -_id").lean();
    return Response.json({ items });
  } catch {
    return Response.json({ items: [] });
  }
}
