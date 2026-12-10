import bcrypt from "bcryptjs";
import { dbConnect, toPlain } from "@/lib/db";
import { User } from "@/lib/models";
import { requireUser } from "@/lib/auth";
import { bad, handleError, json } from "@/lib/api";

export async function PUT(request) {
  const auth = await requireUser();
  if (auth.error) return auth.error;
  try {
    const { name, phone, address, currentPassword, newPassword } = await request.json();
    await dbConnect();
    const user = await User.findById(auth.session.sub).select("+password");
    if (!user) return bad("User not found", 404);
    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (address) user.addresses = [address];
    if (newPassword) {
      if (newPassword.length < 6) return bad("New password must be at least 6 characters");
      if (!(await bcrypt.compare(currentPassword || "", user.password)))
        return bad("Current password is incorrect");
      user.password = await bcrypt.hash(newPassword, 10);
    }
    await user.save();
    const { password, ...rest } = user.toObject();
    return json({ user: toPlain(rest) });
  } catch (e) {
    return handleError(e);
  }
}
