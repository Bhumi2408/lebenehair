import crypto from "node:crypto";
import { dbConnect } from "@/lib/db";
import { User } from "@/lib/models";
import { bad, handleError, json } from "@/lib/api";
import { escapeHtml, isMailConfigured, sendMail } from "@/lib/mail";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { publicOrigin } from "@/lib/oauth";

const TTL_MINUTES = 30;
// Same answer whether or not the email exists, so nobody can probe which emails have accounts.
const DONE = "If an account exists for this email, a password reset link has been sent. Please check your inbox (and spam folder).";

/** Body: { email } – emails a one-time link to /reset-password, valid for 30 minutes. */
export async function POST(request) {
  try {
    const { email } = await request.json();
    const addr = String(email || "").toLowerCase().trim();
    if (!/^\S+@\S+\.\S+$/.test(addr)) return bad("Please enter a valid email address");
    if (!isMailConfigured())
      return bad("Password reset by email is not available right now. Please contact us for help.", 503);

    const ip = clientIp(request);
    if (!rateLimit(`forgot:${ip}`, { limit: 10, windowMs: 15 * 60 * 1000 }).ok || !rateLimit(`forgot:${addr}`, { limit: 3, windowMs: 15 * 60 * 1000 }).ok)
      return bad("Too many requests. Please try again in a few minutes.", 429);

    await dbConnect();
    const user = await User.findOne({ email: addr }).select("name email isBlocked").lean();
    if (!user || user.isBlocked) return json({ ok: true, message: DONE });

    const token = crypto.randomBytes(32).toString("hex");
    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          resetTokenHash: crypto.createHash("sha256").update(token).digest("hex"),
          resetTokenExpires: new Date(Date.now() + TTL_MINUTES * 60 * 1000),
        },
      }
    );

    const origin = await publicOrigin(request);
    const link = `${origin}/reset-password?token=${token}&email=${encodeURIComponent(addr)}`;
    const sent = await sendMail({
      to: addr,
      subject: "Reset your Lebene password",
      html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#222">
<h2 style="color:#004996">Reset your password</h2>
<p>Hi ${escapeHtml(user.name || "")},</p>
<p>We received a request to reset the password for your Lebene account. Click the button below to choose a new password. This link is valid for ${TTL_MINUTES} minutes and can be used once.</p>
<p style="margin:28px 0"><a href="${link}" style="background:#e736a1;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:bold">Reset password</a></p>
<p style="font-size:13px;color:#777">Or copy this link into your browser:<br>${link}</p>
<p style="font-size:13px;color:#777">If you didn't ask for this, you can ignore this email – your password will not change.</p></div>`,
    });
    if (!sent) return bad("We could not send the email right now. Please try again later.", 502);
    return json({ ok: true, message: DONE });
  } catch (e) {
    return handleError(e);
  }
}
