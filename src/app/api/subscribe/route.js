import { dbConnect } from "@/lib/db";
import { Subscriber } from "@/lib/models";
import { bad, handleError, json } from "@/lib/api";

export async function POST(request) {
  try {
    const { email } = await request.json();
    if (!/^\S+@\S+\.\S+$/.test(email || "")) return bad("Please enter a valid email");
    await dbConnect();
    await Subscriber.updateOne({ email: email.toLowerCase() }, { $setOnInsert: { email } }, { upsert: true });
    return json({ ok: true, message: "You're subscribed! 💖" });
  } catch (e) {
    return handleError(e);
  }
}
