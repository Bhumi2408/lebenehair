import { dbConnect } from "@/lib/db";
import { Setting } from "@/lib/models";
import { requireAdmin } from "@/lib/auth";
import { bad, handleError, invalidate, json } from "@/lib/api";
import { DEFAULT_SETTINGS } from "@/lib/defaults";
import { deepMerge } from "@/lib/utils";

const KEYS = Object.keys(DEFAULT_SETTINGS);
const SECRET_FIELDS = { payment: ["razorpayKeySecret", "razorpayWebhookSecret"] };
const MASK = "••••••••";
// Payment keys, tracking/custom scripts and shipping/tax rules can only be changed by the store admin.
const ADMIN_ONLY = ["payment", "seo", "shipping"];

export async function GET(_req, { params }) {
  const { key } = await params;
  const auth = await requireAdmin({ adminOnly: key === "payment" });
  if (auth.error) return auth.error;
  try {
    if (!KEYS.includes(key)) return bad("Unknown settings key", 404);
    await dbConnect();
    const doc = await Setting.findOne({ key }).lean();
    const value = deepMerge(DEFAULT_SETTINGS[key], doc?.value || {});
    for (const f of SECRET_FIELDS[key] || []) if (value[f]) value[f] = MASK;
    return json({ value, env: key === "payment" ? envInfo() : undefined });
  } catch (e) {
    return handleError(e);
  }
}

export async function PUT(request, { params }) {
  const { key } = await params;
  const auth = await requireAdmin({ adminOnly: ADMIN_ONLY.includes(key) });
  if (auth.error) return auth.error;
  try {
    if (!KEYS.includes(key)) return bad("Unknown settings key", 404);
    const { value } = await request.json();
    await dbConnect();
    const prev = (await Setting.findOne({ key }).lean())?.value || {};
    const next = { ...value };
    for (const f of SECRET_FIELDS[key] || []) {
      if (next[f] === MASK) next[f] = prev[f]; // unchanged
    }
    if (key === "seo" && next.siteUrl) next.siteUrl = String(next.siteUrl).trim().replace(/\/+$/, "");
    await Setting.findOneAndUpdate({ key }, { $set: { value: next } }, { upsert: true });
    invalidate("settings", `settings:${key}`);
    return json({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}

function envInfo() {
  return {
    RAZORPAY_KEY_ID: Boolean(process.env.RAZORPAY_KEY_ID),
    RAZORPAY_KEY_SECRET: Boolean(process.env.RAZORPAY_KEY_SECRET),
    RAZORPAY_WEBHOOK_SECRET: Boolean(process.env.RAZORPAY_WEBHOOK_SECRET),
  };
}
