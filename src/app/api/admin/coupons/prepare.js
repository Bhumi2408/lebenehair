export function prepareCoupon(b) {
  const out = { ...b };
  if (out.code) out.code = String(out.code).toUpperCase().replace(/\s+/g, "");
  for (const k of ["value", "minOrder", "maxDiscount", "usageLimit"]) {
    // Empty = "no limit". null (not undefined) so that clearing a field while editing really removes the old value.
    if (out[k] === "" || out[k] === null) out[k] = k === "value" ? undefined : null;
    else if (out[k] !== undefined) out[k] = Number(out[k]);
  }
  // A maximum-discount cap only applies to percentage coupons.
  if (out.type === "flat") out.maxDiscount = null;
  for (const k of ["startsAt", "expiresAt"]) if (out[k] === "") out[k] = null;
  for (const k of ["isActive", "firstOrderOnly", "oncePerCustomer"]) if (out[k] !== undefined) out[k] = Boolean(out[k]);
  return out;
}
