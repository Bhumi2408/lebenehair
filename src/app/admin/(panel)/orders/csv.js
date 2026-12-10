function csvCell(v) {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const HEAD = ["Order", "Date", "Customer", "Email", "Phone", "City", "State", "Pincode", "Items", "Subtotal", "Discount", "Coupon", "Shipping", "COD", "Tax", "Total", "Method", "Payment", "Status", "Courier", "Tracking"];

function row(o) {
  const a = o.shippingAddress || {};
  const items = (o.items || []).map((i) => `${i.name}${i.variant ? ` (${i.variant})` : ""} x${i.qty}`).join("; ");
  return [o.orderNumber, new Date(o.createdAt).toISOString(), o.customer?.name, o.customer?.email, o.customer?.phone, a.city, a.state, a.pincode, items, o.subtotal, o.discount, o.couponCode, o.shipping, o.codCharge, o.tax, o.total, o.paymentMethod, o.paymentStatus, o.status, o.courier, o.trackingNumber];
}

/** Builds a CSV string and triggers a browser download. */
export function downloadCsv(filename, head, rows) {
  const csv = [head, ...rows].map((r) => r.map(csvCell).join(",")).join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv" }));
  link.download = filename;
  link.click();
}

export function downloadOrdersCsv(orders) {
  downloadCsv(`orders-${new Date().toISOString().slice(0, 10)}.csv`, HEAD, orders.map(row));
}
