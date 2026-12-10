export function normalizeRedirect(b) {
  const out = { ...b };
  if (out.from) {
    let f = String(out.from).trim();
    try {
      if (/^https?:\/\//i.test(f)) f = new URL(f).pathname;
    } catch {}
    if (!f.startsWith("/")) f = "/" + f;
    if (f.length > 1) f = f.replace(/\/+$/, "");
    out.from = f;
  }
  if (out.from && /^\/(admin|api|_next)(\/|$)/.test(out.from)) throw new Error("This path cannot be redirected");
  if (out.to) out.to = String(out.to).trim();
  if (out.to && !/^(\/|https?:\/\/)/i.test(out.to)) out.to = "/" + out.to;
  if (out.type) out.type = Number(out.type);
  return out;
}
