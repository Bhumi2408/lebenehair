import "server-only";
import mongoose from "mongoose";
import { revalidateTag } from "next/cache";
import { dbConnect, toPlain } from "./db";
import { requireAdmin } from "./auth";
import { slugify } from "./utils";

export function json(data, status = 200) {
  return Response.json(data, { status });
}

export function bad(message, status = 400) {
  return Response.json({ error: message }, { status });
}

/** Immediately expire cached public data for the given tags. */
export function invalidate(...tags) {
  for (const t of tags.flat().filter(Boolean)) revalidateTag(t, { expire: 0 });
}

export function handleError(e) {
  console.error("[api]", e);
  if (e?.code === 11000) {
    const field = Object.keys(e.keyPattern || {})[0] || "value";
    return bad(`This ${field} already exists. Please use a unique ${field}.`, 409);
  }
  if (e?.name === "ValidationError") {
    return bad(Object.values(e.errors).map((x) => x.message).join(", "), 422);
  }
  return bad(e?.message || "Something went wrong", 500);
}

export const isId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * Generic admin CRUD route-handler factory.
 * Usage in route.js:  export const { GET, POST } = collectionHandlers(Model, opts)
 */
export function collectionHandlers(Model, opts = {}) {
  const { tags = [], searchFields = ["name"], populate, defaultSort = { createdAt: -1 }, prepare, filters } = opts;

  async function GET(request) {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;
    try {
      await dbConnect();
      const sp = new URL(request.url).searchParams;
      const page = Math.max(Number(sp.get("page")) || 1, 1);
      const limit = Math.min(Number(sp.get("limit")) || 20, 500);
      const q = sp.get("q");
      const query = {};
      if (q) {
        const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        query.$or = searchFields.map((f) => ({ [f]: rx }));
      }
      if (filters) {
        const f = filters(sp) || {};
        // Combine $or / $and clauses instead of letting filters overwrite the search clause.
        const and = [];
        if (f.$or && query.$or) {
          and.push({ $or: query.$or }, { $or: f.$or });
          delete query.$or;
          delete f.$or;
        }
        if (f.$and) {
          and.push(...f.$and);
          delete f.$and;
        }
        Object.assign(query, f);
        if (and.length) query.$and = and;
      }
      let cursor = Model.find(query).sort(defaultSort).skip((page - 1) * limit).limit(limit);
      if (populate) cursor = cursor.populate(populate);
      const [items, total] = await Promise.all([cursor.lean(), Model.countDocuments(query)]);
      return json({ items: toPlain(items), total, page, pages: Math.ceil(total / limit) });
    } catch (e) {
      return handleError(e);
    }
  }

  async function POST(request) {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;
    try {
      await dbConnect();
      let body = await request.json();
      if (prepare) body = await prepare(body, null);
      const doc = await Model.create(body);
      invalidate(tags);
      return json({ item: toPlain(doc) }, 201);
    } catch (e) {
      return handleError(e);
    }
  }

  return { GET, POST };
}

export function itemHandlers(Model, opts = {}) {
  const { tags = [], populate, prepare, extraTags, onDelete } = opts;

  async function GET(_req, { params }) {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;
    try {
      await dbConnect();
      const { id } = await params;
      if (!isId(id)) return bad("Invalid id", 404);
      let q = Model.findById(id);
      if (populate) q = q.populate(populate);
      const item = await q.lean();
      if (!item) return bad("Not found", 404);
      return json({ item: toPlain(item) });
    } catch (e) {
      return handleError(e);
    }
  }

  async function PUT(request, { params }) {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;
    try {
      await dbConnect();
      const { id } = await params;
      if (!isId(id)) return bad("Invalid id", 404);
      const prev = await Model.findById(id).lean();
      if (!prev) return bad("Not found", 404);
      let body = await request.json();
      delete body._id;
      delete body.createdAt;
      delete body.updatedAt;
      if (prepare) body = await prepare(body, prev);
      const item = await Model.findByIdAndUpdate(id, body, { returnDocument: "after", runValidators: true }).lean();
      invalidate(tags, extraTags?.(prev), extraTags?.(item));
      return json({ item: toPlain(item) });
    } catch (e) {
      return handleError(e);
    }
  }

  async function DELETE(_req, { params }) {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;
    try {
      await dbConnect();
      const { id } = await params;
      if (!isId(id)) return bad("Invalid id", 404);
      const item = await Model.findByIdAndDelete(id).lean();
      if (onDelete && item) await onDelete(item);
      invalidate(tags, extraTags?.(item));
      return json({ ok: true });
    } catch (e) {
      return handleError(e);
    }
  }

  return { GET, PUT, DELETE };
}

/** Ensures a unique slug for a model (appends -2, -3 … when taken). */
export async function uniqueSlug(Model, base, excludeId) {
  const root = slugify(base) || "item";
  let slug = root;
  let i = 2;
  while (await Model.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    slug = `${root}-${i++}`;
  }
  return slug;
}
