// Runs once when the Next.js server starts.
export async function register() {
  // Background jobs only in the Node.js server – not in the Edge runtime and not during `next build`.
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NEXT_PHASE === "phase-production-build") return;
  if (!process.env.MONGODB_URI) return;
  const { startReturnMediaCleanup } = await import("./lib/returnsCleanup");
  // Deletes return / refund photos & videos 2 days after the request is approved or rejected.
  startReturnMediaCleanup();
}
