import { dbConnect } from "@/lib/db";
import { Enquiry } from "@/lib/models";
import { sendMail, adminNotifyEmail, escapeHtml } from "@/lib/mail";
import { bad, handleError, json } from "@/lib/api";

export async function POST(request) {
  try {
    const { name, email, phone, subject, message, source, website } = await request.json();
    if (website) return json({ ok: true }); // honeypot
    if (!name || !email) return bad("Name and email are required");
    if (!/^\S+@\S+\.\S+$/.test(email)) return bad("Please enter a valid email");
    await dbConnect();
    await Enquiry.create({
      name: String(name).slice(0, 100),
      email,
      phone,
      subject,
      message: String(message || "").slice(0, 5000),
      source,
    });
    const adminTo = await adminNotifyEmail();
    if (adminTo) {
      sendMail({
        to: adminTo,
        subject: `New enquiry from ${String(name).slice(0, 80)}`,
        html: `<p><b>${escapeHtml(name)}</b> (${escapeHtml(email)}${phone ? ", " + escapeHtml(phone) : ""})</p><p>${escapeHtml(message || "")}</p>`,
      });
    }
    return json({ ok: true, message: "Thank you! We'll get back to you shortly." }, 201);
  } catch (e) {
    return handleError(e);
  }
}
