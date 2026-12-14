"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Ban, Check, CreditCard, MapPin, Printer, RotateCcw, Save, Truck, User, X } from "lucide-react";
import { api } from "@/components/admin/api";
import { Badge, Button, Card, Field, Input, Modal, PageHeader, Select, Spinner, StatusBadge, Textarea, Toggle } from "@/components/admin/ui";
import { useToast } from "@/components/admin/Toast";
import { ORDER_STATUSES, PAYMENT_STATUSES, RETURN_KINDS, formatPrice, returnDeadline } from "@/lib/utils";

/* eslint-disable @next/next/no-img-element */

function fmt(d) {
  return d ? new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
}

export default function OrderView({ id }) {
  const toast = useToast();
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);
  const [refundAmount, setRefundAmount] = useState("");
  const [decision, setDecision] = useState(null); // { action, note, refund, refundAmount }

  function apply(item) {
    setOrder(item);
    setForm({
      status: item.status,
      paymentStatus: item.paymentStatus,
      courier: item.courier || "",
      trackingNumber: item.trackingNumber || "",
      trackingUrl: item.trackingUrl || "",
      adminNotes: item.adminNotes || "",
      note: "",
      notifyCustomer: true,
    });
  }

  useEffect(() => {
    api(`/api/admin/orders/${id}`)
      .then(({ item }) => apply(item))
      .catch((e) => {
        toast(e.message, "error");
        router.push("/admin/orders");
      });
  }, [id, router, toast]);

  if (!order) return <Spinner />;
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }));
  const a = order.shippingAddress || {};

  async function save(extra = {}) {
    setSaving(true);
    try {
      const { item } = await api(`/api/admin/orders/${id}`, { method: "PUT", body: { ...form, ...extra } });
      apply(item);
      toast(extra.refund ? "Refund initiated" : "Order updated");
      return true;
    } catch (e) {
      toast(e.message, "error");
      return false;
    } finally {
      setSaving(false);
    }
  }

  const canRefund = order.paymentMethod === "razorpay" && order.paymentStatus === "paid" && order.razorpay?.paymentId;
  const rr = order.returnRequest;

  async function decide() {
    setSaving(true);
    try {
      const { item } = await api(`/api/admin/orders/${id}`, {
        method: "PUT",
        body: {
          returnDecision: {
            action: decision.action,
            note: decision.note,
            refund: decision.action === "approve" && decision.refund,
            refundAmount: decision.refundAmount || undefined,
          },
        },
      });
      apply(item);
      setDecision(null);
      toast(decision.action === "approve" ? "Request approved" : "Request rejected");
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        back="/admin/orders"
        title={`Order #${order.orderNumber}`}
        subtitle={`Placed ${fmt(order.createdAt)}`}
        actions={
          <>
            <Button variant="outline" onClick={() => window.open(`/admin/invoice/${order._id}`, "_blank")}>
              <Printer className="h-4 w-4" /> Invoice
            </Button>
            {canRefund && (
              <Button variant="danger" onClick={() => setRefundOpen(true)}>
                <RotateCcw className="h-4 w-4" /> Refund
              </Button>
            )}
          </>
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <StatusBadge status={order.status} />
        <StatusBadge status={order.paymentStatus} />
        <Badge color="blue">{order.paymentMethod === "cod" ? "Cash on Delivery" : "Razorpay"}</Badge>
        {order.couponCode && <Badge color="pink">Coupon {order.couponCode}</Badge>}
      </div>

      {order.status === "cancelled" && order.cancellation?.by && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl bg-red-50 p-4 text-sm text-red-700 ring-1 ring-red-600/10">
          <Ban className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <b>Cancelled by {order.cancellation.by === "customer" ? "the customer" : "the store"}</b> on {fmt(order.cancellation.at)}
            {order.cancellation.reason ? ` – ${order.cancellation.reason}` : ""}
            {canRefund && " · Payment is still marked paid – use Refund if the automatic refund failed."}
          </p>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-6">
          {rr?.status && (
            <Card
              title={`${RETURN_KINDS[rr.kind] || "Return"} request`}
              subtitle={`Requested ${fmt(rr.requestedAt)}${returnDeadline(order) ? ` · return window ends ${fmt(returnDeadline(order))}` : ""}`}
              actions={<StatusBadge status={rr.status} />}
              className={rr.status === "pending" ? "ring-2 ring-amber-300" : ""}
            >
              <dl className="grid gap-3 text-sm sm:grid-cols-[140px_1fr]">
                <dt className="text-slate-400">Customer wants</dt>
                <dd className="font-semibold">{rr.kind === "refund" ? "Refund (money back)" : "Return (send product back)"}</dd>
                <dt className="text-slate-400">Reason</dt>
                <dd className="font-semibold">{rr.reason}</dd>
                {rr.details && (
                  <>
                    <dt className="text-slate-400">Details</dt>
                    <dd className="whitespace-pre-line text-slate-700">{rr.details}</dd>
                  </>
                )}
                {rr.adminNote && (
                  <>
                    <dt className="text-slate-400">Your note</dt>
                    <dd className="text-slate-700">{rr.adminNote}</dd>
                  </>
                )}
                {rr.refundAmount > 0 && (
                  <>
                    <dt className="text-slate-400">Refunded</dt>
                    <dd className="font-semibold text-green-700">{formatPrice(rr.refundAmount)}</dd>
                  </>
                )}
              </dl>
              {rr.media?.length > 0 && (
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {rr.media.map((m, i) =>
                    m.mediaType === "video" ? (
                      <video key={i} src={m.url} controls preload="metadata" playsInline className="aspect-square w-full rounded-xl bg-black object-contain" />
                    ) : (
                      <a key={i} href={m.url} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-xl border border-slate-100">
                        <img src={m.url} alt={m.name || "Customer photo"} className="aspect-square w-full object-cover transition hover:scale-105" />
                      </a>
                    )
                  )}
                </div>
              )}
              {rr.mediaDeletedAt ? (
                <p className="mt-4 text-xs text-slate-400">Customer photos/videos were deleted on {fmt(rr.mediaDeletedAt)} to save space.</p>
              ) : (
                rr.resolvedAt &&
                rr.media?.length > 0 && (
                  <p className="mt-4 text-xs text-slate-400">
                    These photos/videos will be deleted automatically around {fmt(new Date(new Date(rr.resolvedAt).getTime() + 2 * 86400000))}.
                  </p>
                )
              )}
              {rr.status === "pending" && (
                <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-5">
                  <Button variant="outline" onClick={() => setDecision({ action: "reject", note: "" })}>
                    <X className="h-4 w-4" /> Reject
                  </Button>
                  <Button onClick={() => setDecision({ action: "approve", note: "", refund: rr.kind === "refund", refundAmount: "" })}>
                    <Check className="h-4 w-4" /> Approve
                  </Button>
                </div>
              )}
            </Card>
          )}

          <Card title="Items" padded={false}>
            <ul className="divide-y divide-slate-100">
              {order.items.map((i, idx) => (
                <li key={idx} className="flex items-center gap-4 px-6 py-4">
                  <img src={i.image || "/c1-1.jpg"} alt="" className="h-14 w-14 rounded-xl border border-slate-100 object-cover" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/product/${i.slug}`} target="_blank" className="font-semibold text-slate-800 hover:text-pink">
                      {i.name}
                    </Link>
                    <p className="text-xs text-slate-400">
                      {[i.variant, i.sku && `SKU ${i.sku}`].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <span className="text-sm text-slate-500">
                    {formatPrice(i.price)} × {i.qty}
                  </span>
                  <span className="w-24 text-right font-semibold">{formatPrice(i.total)}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-2 border-t border-slate-100 px-6 py-5 text-sm">
              {[
                ["Subtotal", order.subtotal],
                order.discount ? [`Discount${order.couponCode ? ` (${order.couponCode})` : ""}`, -order.discount] : null,
                ["Shipping", order.shipping],
                order.codCharge ? ["COD charge", order.codCharge] : null,
                order.tax ? ["Tax", order.tax] : null,
              ]
                .filter(Boolean)
                .map(([k, v]) => (
                  <div key={k} className="flex justify-between text-slate-600">
                    <dt>{k}</dt>
                    <dd>{v < 0 ? `− ${formatPrice(-v)}` : v ? formatPrice(v) : "Free"}</dd>
                  </div>
                ))}
              <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold text-navy-deep">
                <dt>Total</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </Card>

          <Card title="Update order">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Order status">
                <Select value={form.status} onChange={set("status")}>
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s[0].toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Payment status">
                <Select value={form.paymentStatus} onChange={set("paymentStatus")}>
                  {PAYMENT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s[0].toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Courier">
                <Input value={form.courier} onChange={set("courier")} placeholder="Delhivery, Blue Dart…" />
              </Field>
              <Field label="Tracking number">
                <Input value={form.trackingNumber} onChange={set("trackingNumber")} />
              </Field>
              <Field label="Tracking URL" className="sm:col-span-2">
                <Input value={form.trackingUrl} onChange={set("trackingUrl")} placeholder="https://" />
              </Field>
              <Field label="Note for history" hint="Added to the order timeline (visible to the customer when tracking)." className="sm:col-span-2">
                <Input value={form.note} onChange={set("note")} placeholder="e.g. Packed and handed to courier" />
              </Field>
              <Field label="Private admin notes" className="sm:col-span-2">
                <Textarea rows={3} value={form.adminNotes} onChange={set("adminNotes")} />
              </Field>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
              <Toggle checked={form.notifyCustomer} onChange={set("notifyCustomer")} label="Email customer" description="Sends an update when the status changes (needs SMTP)." />
              <Button loading={saving} onClick={() => save()}>
                <Save className="h-4 w-4" /> Save changes
              </Button>
            </div>
          </Card>

          <Card title="Timeline">
            <ol className="relative space-y-5 border-l-2 border-slate-100 pl-6">
              {[...(order.history || [])].reverse().map((h, i) => (
                <li key={i} className="relative">
                  <span className={`absolute top-1 -left-[31px] h-3.5 w-3.5 rounded-full border-2 border-white ${i === 0 ? "bg-pink" : "bg-slate-300"}`} />
                  <p className="flex flex-wrap items-center gap-2 text-sm font-semibold capitalize">
                    <StatusBadge status={h.status} /> <span className="text-xs font-normal text-slate-400 normal-case">{fmt(h.at)}</span>
                  </p>
                  {h.note && <p className="mt-1 text-sm text-slate-600">{h.note}</p>}
                </li>
              ))}
              {!order.history?.length && <p className="text-sm text-slate-400">No history yet.</p>}
            </ol>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Customer">
            <div className="space-y-2 text-sm">
              <p className="flex items-center gap-2 font-semibold text-slate-800">
                <User className="h-4 w-4 text-pink" /> {order.customer?.name}
              </p>
              <p>
                <a href={`mailto:${order.customer?.email}`} className="text-navy hover:text-pink">
                  {order.customer?.email}
                </a>
              </p>
              <p>
                <a href={`tel:${order.customer?.phone}`} className="text-navy hover:text-pink">
                  {order.customer?.phone}
                </a>
              </p>
              {order.user?._id ? (
                <Link href={`/admin/customers/${order.user._id}`} className="inline-block text-xs font-semibold text-pink">
                  View customer profile →
                </Link>
              ) : (
                <p className="text-xs text-slate-400">Guest checkout</p>
              )}
            </div>
          </Card>

          <Card title="Shipping address">
            <p className="flex gap-2 text-sm leading-relaxed text-slate-600">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-pink" />
              <span>
                <b className="text-slate-800">{a.name}</b>
                <br />
                {a.line1}
                {a.line2 && (
                  <>
                    <br />
                    {a.line2}
                  </>
                )}
                <br />
                {a.city}, {a.state} – {a.pincode}
                <br />
                {a.country} · {a.phone}
              </span>
            </p>
            {order.notes && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Customer note: {order.notes}</p>}
          </Card>

          <Card title="Payment">
            <div className="space-y-2 text-sm text-slate-600">
              <p className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-pink" /> {order.paymentMethod === "cod" ? "Cash on Delivery" : "Razorpay (online)"}
              </p>
              {order.razorpay?.orderId && (
                <p className="break-all">
                  <span className="text-slate-400">Razorpay order:</span> {order.razorpay.orderId}
                </p>
              )}
              {order.razorpay?.paymentId && (
                <p className="break-all">
                  <span className="text-slate-400">Payment ID:</span> {order.razorpay.paymentId}
                </p>
              )}
            </div>
          </Card>

          {(order.courier || order.trackingNumber) && (
            <Card title="Shipment">
              <p className="flex items-center gap-2 text-sm text-slate-600">
                <Truck className="h-4 w-4 text-pink" /> {order.courier} {order.trackingNumber}
              </p>
              {order.trackingUrl && (
                <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs font-semibold text-pink">
                  Open tracking page →
                </a>
              )}
            </Card>
          )}
        </div>
      </div>

      <Modal
        open={Boolean(decision)}
        onClose={() => setDecision(null)}
        title={decision?.action === "approve" ? `Approve ${(RETURN_KINDS[rr?.kind] || "return").toLowerCase()} request` : "Reject request"}
        size="max-w-md"
        footer={
          <>
            <Button variant="outline" onClick={() => setDecision(null)}>
              Back
            </Button>
            <Button variant={decision?.action === "approve" ? "primary" : "danger"} loading={saving} onClick={decide}>
              {decision?.action === "approve" ? "Approve request" : "Reject request"}
            </Button>
          </>
        }
      >
        {decision && (
          <div className="space-y-4">
            {decision.action === "approve" ? (
              <>
                <p className="text-sm text-slate-600">
                  {rr?.kind === "return"
                    ? "The order will be marked Returned and the stock will be added back."
                    : "The order stays Delivered; choose below whether to refund now."}
                </p>
                <Toggle
                  checked={Boolean(decision.refund)}
                  onChange={(v) => setDecision((d) => ({ ...d, refund: v }))}
                  label={canRefund ? "Refund via Razorpay now" : "Mark as refunded"}
                  description={
                    canRefund
                      ? "Money goes back to the customer's original payment method."
                      : "For COD / manual payments: pay the customer yourself (UPI / bank), then mark it here."
                  }
                />
                {decision.refund && (
                  <Field label="Refund amount (₹)" hint={`Leave empty for the full ${formatPrice(order.total)}.`}>
                    <Input
                      type="number"
                      min="1"
                      max={order.total}
                      value={decision.refundAmount}
                      onChange={(e) => setDecision((d) => ({ ...d, refundAmount: e.target.value }))}
                    />
                  </Field>
                )}
              </>
            ) : (
              <p className="text-sm text-slate-600">The customer will see your message. This decision is final – they cannot submit another request for this order.</p>
            )}
            <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
              The customer&apos;s photos/videos are deleted automatically 2 days after this decision. Download anything you need to keep.
            </p>
            <Field label="Message to the customer" hint="Shown on their order page and sent by email.">
              <Textarea
                rows={3}
                value={decision.note}
                onChange={(e) => setDecision((d) => ({ ...d, note: e.target.value }))}
                placeholder={decision.action === "approve" ? "e.g. Our courier will pick up the parcel within 2 days." : "e.g. The product shows signs of use."}
              />
            </Field>
          </div>
        )}
      </Modal>

      <Modal
        open={refundOpen}
        onClose={() => setRefundOpen(false)}
        title="Refund via Razorpay"
        size="max-w-md"
        footer={
          <>
            <Button variant="outline" onClick={() => setRefundOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={saving}
              onClick={async () => {
                if (await save({ refund: true, refundAmount: refundAmount || undefined })) setRefundOpen(false);
              }}
            >
              Refund {refundAmount ? formatPrice(refundAmount) : formatPrice(order.total)}
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">The amount is returned to the customer&apos;s original payment method by Razorpay.</p>
        <Field label="Amount (₹)" hint="Leave empty for a full refund." className="mt-4">
          <Input type="number" min="1" max={order.total} value={refundAmount} onChange={(e) => setRefundAmount(e.target.value)} />
        </Field>
      </Modal>
    </>
  );
}
