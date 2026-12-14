import { cleanupReturnMedia } from "@/lib/returnsCleanup";

/**
 * Deletes return / refund photos & videos 2 days after the request was decided.
 * On a normal server this already runs every hour by itself (see src/instrumentation.js).
 * On serverless hosts (e.g. Vercel Cron) call it with:  Authorization: Bearer <CRON_SECRET>
 */
export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    return Response.json({ ok: true, ...(await cleanupReturnMedia()) });
  } catch (e) {
    return Response.json({ error: e.message || "Cleanup failed" }, { status: 500 });
  }
}
