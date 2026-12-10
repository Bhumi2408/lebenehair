import { getSession } from "@/lib/auth";
import { dbConnect, toPlain } from "@/lib/db";
import { User } from "@/lib/models";

export async function GET() {
  const session = await getSession();
  if (!session) return Response.json({ user: null });
  try {
    await dbConnect();
    const user = await User.findById(session.sub).select("name email phone role addresses").lean();
    return Response.json({ user: toPlain(user) });
  } catch {
    return Response.json({ user: null });
  }
}
