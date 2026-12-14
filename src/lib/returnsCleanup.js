// Deletes customers' return / refund photos & videos a while after the request was decided,
// so they don't fill up the disk (or Cloudinary). No "server-only" import on purpose:
// this module is also loaded from instrumentation.js, outside the React server layer.
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { dbConnect } from "./db";
import { Order } from "./models";

/** Photos / videos are kept this many days after the request is approved or rejected. */
export const RETURN_MEDIA_KEEP_DAYS = 2;

const RETURNS_DIR = path.join(process.cwd(), "uploads", "returns");

/**
 * Deletes one return-proof file. Only files inside the "returns" folder are ever touched
 * (local ./uploads/returns or the Cloudinary ".../returns/..." folder) – never product images.
 * Returns true when the file is gone (also when it was already missing), false when deleting
 * failed (retried next run), or "skipped" for a URL that is not a return-proof file.
 */
export async function deleteReturnFile(url) {
  if (!url) return true;

  if (url.startsWith("/uploads/returns/")) {
    const full = path.join(process.cwd(), "uploads", ...url.replace(/^\/uploads\//, "").split("/"));
    if (!full.startsWith(RETURNS_DIR + path.sep)) return "skipped";
    try {
      await fs.unlink(full);
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
    return true;
  }

  // https://res.cloudinary.com/<cloud>/<image|video>/upload/v123/<folder>/returns/<name>.<ext>
  const m = /^https:\/\/res\.cloudinary\.com\/([^/]+)\/(image|video)\/upload\/(?:v\d+\/)?(.+)\.[a-z0-9]+$/i.exec(url);
  if (m && /(^|\/)returns\//.test(m[3])) {
    const [, cloud, resource, publicId] = m;
    const key = process.env.CLOUDINARY_API_KEY;
    const secret = process.env.CLOUDINARY_API_SECRET;
    if (!key || !secret || cloud !== process.env.CLOUDINARY_CLOUD_NAME) return false;
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = crypto.createHash("sha1").update(`public_id=${publicId}&timestamp=${timestamp}${secret}`).digest("hex");
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/${resource}/destroy`, {
      method: "POST",
      body: new URLSearchParams({ public_id: publicId, timestamp: String(timestamp), api_key: key, signature }),
    });
    const data = await res.json().catch(() => ({}));
    return res.ok && (data.result === "ok" || data.result === "not found");
  }

  return "skipped"; // not a return-proof file – never delete it
}

/**
 * Finds decided requests older than RETURN_MEDIA_KEEP_DAYS and removes their photos / videos.
 * Safe to run any number of times. Returns { orders, files, failed }.
 */
export async function cleanupReturnMedia(now = Date.now()) {
  await dbConnect();
  const cutoff = new Date(now - RETURN_MEDIA_KEEP_DAYS * 86400000);
  const orders = await Order.find({
    "returnRequest.status": { $in: ["approved", "rejected"] },
    "returnRequest.resolvedAt": { $lte: cutoff },
    "returnRequest.media.0": { $exists: true },
  })
    .select("orderNumber returnRequest.media")
    .limit(200)
    .lean();

  let files = 0;
  let failed = 0;
  let skipped = 0;
  for (const o of orders) {
    const keep = [];
    for (const m of o.returnRequest.media || []) {
      let gone = false;
      try {
        gone = await deleteReturnFile(m.url);
      } catch (e) {
        console.error(`[returns-cleanup] ${o.orderNumber}: could not delete ${m.url}:`, e.message);
      }
      if (gone === "skipped") skipped++; // forget the reference, keep the file
      else if (gone) files++;
      else {
        failed++;
        keep.push(m);
      }
    }
    await Order.updateOne(
      { _id: o._id },
      { $set: { "returnRequest.media": keep, ...(keep.length ? {} : { "returnRequest.mediaDeletedAt": new Date(now) }) } }
    );
  }
  if (orders.length) console.log(`[returns-cleanup] removed ${files} file(s) from ${orders.length} order(s)${failed ? `, ${failed} failed` : ""}${skipped ? `, ${skipped} skipped` : ""}`);
  return { orders: orders.length, files, failed, skipped };
}

/** Runs the cleanup every hour inside a long-running server (VPS / `next start`). */
export function startReturnMediaCleanup() {
  if (globalThis.__returnsCleanupTimer) return;
  const run = () => cleanupReturnMedia().catch((e) => console.error("[returns-cleanup]", e.message));
  const first = setTimeout(run, 60 * 1000); // shortly after start-up
  const every = setInterval(run, 60 * 60 * 1000);
  first.unref?.();
  every.unref?.();
  globalThis.__returnsCleanupTimer = every;
}
