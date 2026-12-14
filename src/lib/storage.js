import "server-only";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

export const UPLOAD_DIR = path.join(process.cwd(), "uploads");
// SVG is deliberately not allowed: it can contain scripts that would run on the store domain.
const IMAGE_EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/avif": "avif" };
const VIDEO_EXT = { "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" };
const MAX_SIZE = 8 * 1024 * 1024;
export const MAX_VIDEO_SIZE = 50 * 1024 * 1024;

/**
 * Stores an uploaded File. Uses Cloudinary when CLOUDINARY_* env vars are set
 * (recommended for Vercel/serverless), otherwise the local ./uploads folder
 * which is served by /uploads/[...path].
 */
export async function saveUpload(file) {
  if (!file || typeof file.arrayBuffer !== "function") throw new Error("No file");
  if (!IMAGE_EXT[file.type]) throw new Error(`Unsupported file type: ${file.type}`);
  if (file.size > MAX_SIZE) throw new Error("File too large (max 8MB)");
  return store(file, { ext: IMAGE_EXT[file.type], resource: "image" });
}

/**
 * Photo / video proof attached by a customer to a return or refund request.
 * Images up to 8MB, videos (mp4, webm, mov) up to 50MB.
 */
export async function saveReturnMedia(file) {
  if (!file || typeof file.arrayBuffer !== "function") throw new Error("No file");
  const isImage = Boolean(IMAGE_EXT[file.type]);
  const isVideo = Boolean(VIDEO_EXT[file.type]);
  if (!isImage && !isVideo) throw new Error(`"${file.name}" is not a supported photo or video (use JPG, PNG, WEBP, MP4, MOV or WEBM).`);
  if (isImage && file.size > MAX_SIZE) throw new Error(`"${file.name}" is too large (photos max 8MB).`);
  if (isVideo && file.size > MAX_VIDEO_SIZE) throw new Error(`"${file.name}" is too large (videos max 50MB).`);
  const saved = await store(file, {
    ext: isImage ? IMAGE_EXT[file.type] : VIDEO_EXT[file.type],
    resource: isImage ? "image" : "video",
    folder: "returns",
  });
  return { url: saved.url, mediaType: isImage ? "image" : "video", name: String(file.name || "").slice(0, 120) };
}

async function store(file, { ext, resource, folder = "" }) {
  const buf = Buffer.from(await file.arrayBuffer());

  if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY) {
    return uploadToCloudinary(buf, file, resource, folder);
  }

  // never trust the uploaded file name for the extension
  const base = (file.name || resource)
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50);
  const now = new Date();
  const sub = [folder, String(now.getFullYear()), String(now.getMonth() + 1).padStart(2, "0")].filter(Boolean).join("/");
  const name = `${base || resource}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
  const dir = path.join(UPLOAD_DIR, ...sub.split("/"));
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), buf);
  return { url: `/uploads/${sub}/${name}`, size: file.size, type: file.type, name: file.name };
}

async function uploadToCloudinary(buf, file, resource = "image", sub = "") {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = [process.env.CLOUDINARY_FOLDER || "lebene", sub].filter(Boolean).join("/");
  const signature = crypto
    .createHash("sha1")
    .update(`folder=${folder}&timestamp=${timestamp}${secret}`)
    .digest("hex");
  const form = new FormData();
  form.append("file", new Blob([buf], { type: file.type }), file.name || "upload");
  form.append("api_key", key);
  form.append("timestamp", String(timestamp));
  form.append("folder", folder);
  form.append("signature", signature);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/${resource}/upload`, {
    method: "POST",
    body: form,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message || "Cloudinary upload failed");
  return { url: data.secure_url, size: data.bytes, type: file.type, name: file.name };
}

export async function deleteLocalUpload(url) {
  if (!url?.startsWith("/uploads/")) return;
  const rel = url.replace(/^\/uploads\//, "");
  const full = path.join(UPLOAD_DIR, rel);
  if (!full.startsWith(UPLOAD_DIR)) return;
  await fs.unlink(full).catch(() => {});
}
