export function prepareCoupon(b) {
  const out = { ...b };
  if (out.code) out.code = String(out.code).toUpperCase().replace(/\s+/g, "");
  for (const k of ["value", "minOrder", "maxDiscount", "usageLimit"]) {
    if (out[k] === "" || out[k] === null) out[k] = undefined;
    else if (out[k] !== undefined) out[k] = Number(out[k]);
  }
  for (const k of ["startsAt", "expiresAt"]) if (out[k] === "") out[k] = null;
  return out;
}
