"use client";

import { useEffect, useMemo, useState } from "react";
import { Ban, CheckCircle2, Clock, ImagePlus, RotateCcw, Video, X, XCircle } from "lucide-react";
import {
  CANCEL_REASONS,
  RETURN_KINDS,
  RETURN_REASONS,
  RETURN_WINDOW_DAYS,
  canCancelOrder,
  canRequestReturn,
  formatDate,
  formatPrice,
  returnDeadline,
} from "@/lib/utils";

/* eslint-disable @next/next/no-img-element */

const MAX_FILES = 6;
const ACCEPT = "image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm";

/**
 * Customer self-service under an order: cancel (until shipped) and
 * return / refund requests with photo & video proof (within 7 days of delivery).
 * `auth` = { contact } or { token } for guests; logged-in customers need nothing.
 */
export default function OrderActions({ order, auth = {}, onUpdate }) {
  const [mode, setMode] = useState(null); // "cancel" | "return"
  const rr = order.returnRequest;

  return (
    <div className="space-y-4">
      {order.status === "cancelled" && order.cancellation?.by && (
        <p className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">
          Cancelled by {order.cancellation.by === "customer" ? "you" : "the store"}
          {order.cancellation.at ? ` on ${formatDate(order.cancellation.at)}` : ""}
          {order.cancellation.reason ? ` – ${order.cancellation.reason}` : ""}.
          {order.paymentStatus === "refunded" && " Your refund has been initiated and usually reaches you in 5–7 working days."}
        </p>
      )}

      {rr?.status && <RequestStatus rr={rr} />}

      {mode === null && <Buttons order={order} onPick={setMode} />}
      {mode === "cancel" && <CancelForm order={order} auth={auth} onClose={() => setMode(null)} onUpdate={onUpdate} />}
      {mode === "return" && <ReturnForm order={order} auth={auth} onClose={() => setMode(null)} onUpdate={onUpdate} />}
    </div>
  );
}

function Buttons({ order, onPick }) {
  const cancel = canCancelOrder(order);
  const ret = canRequestReturn(order);
  const deadline = returnDeadline(order);
  const delivered = order.status === "delivered";
  if (!cancel && !delivered) return null;
  // Only one return / refund request per order – once submitted, its status card is all we show.
  if (!cancel && order.returnRequest?.status) return null;

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line p-4">
      {cancel && (
        <>
          <button type="button" onClick={() => onPick("cancel")} className="btn-outline border-red-300! text-red-600! hover:bg-red-50! hover:text-red-700!">
            <Ban className="h-4 w-4" /> Cancel Order
          </button>
          <span className="text-xs text-muted">You can cancel until the order is shipped.</span>
        </>
      )}
      {delivered && ret && (
        <>
          <button type="button" onClick={() => onPick("return")} className="btn-primary">
            <RotateCcw className="h-4 w-4" /> Request Return / Refund
          </button>
          <span className="text-xs text-muted">Available until {formatDate(deadline)}</span>
        </>
      )}
      {delivered && !ret && !order.returnRequest?.status && (
        <span className="text-sm text-muted">
          The {RETURN_WINDOW_DAYS}-day return window {deadline ? `closed on ${formatDate(deadline)}` : "has closed"}.
        </span>
      )}
    </div>
  );
}

function RequestStatus({ rr }) {
  const label = RETURN_KINDS[rr.kind] || "Return";
  const cfg = {
    pending: { Icon: Clock, cls: "bg-amber-50 text-amber-800", title: `${label} request under review`, text: "Our team is checking your photos/videos. You will get an update here and by email." },
    approved: { Icon: CheckCircle2, cls: "bg-green-50 text-green-800", title: `${label} request approved`, text: rr.refundAmount ? `Refund of ${formatPrice(rr.refundAmount)} initiated – it usually reaches you in 5–7 working days.` : "" },
    rejected: { Icon: XCircle, cls: "bg-red-50 text-red-700", title: `${label} request not approved`, text: "" },
  }[rr.status];
  if (!cfg) return null;
  const { Icon } = cfg;
  return (
    <div className={`rounded-2xl p-4 text-sm ${cfg.cls}`}>
      <p className="flex items-center gap-2 font-bold">
        <Icon className="h-4 w-4" /> {cfg.title}
      </p>
      <p className="mt-1">
        Requested on {formatDate(rr.requestedAt)} · Reason: {rr.reason}
      </p>
      {cfg.text && <p className="mt-1">{cfg.text}</p>}
      {rr.adminNote && <p className="mt-1">Message from Lebene: {rr.adminNote}</p>}
    </div>
  );
}

function CancelForm({ order, auth, onClose, onUpdate }) {
  const [reason, setReason] = useState(CANCEL_REASONS[0]);
  const [other, setOther] = useState("");
  const [state, setState] = useState({});
  const paidOnline = order.paymentMethod === "razorpay" && order.paymentStatus === "paid";

  async function submit(e) {
    e.preventDefault();
    setState({ loading: true });
    try {
      const res = await fetch("/api/orders/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber: order.orderNumber,
          ...auth,
          reason: reason === "Other" ? other || "Other" : other ? `${reason} – ${other}` : reason,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setState({ error: data.error || "Could not cancel the order" });
      onUpdate?.(data.order);
      onClose();
    } catch {
      setState({ error: "Network error. Please try again." });
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-red-200 bg-red-50/40 p-5">
      <p className="font-bold text-ink">Cancel order #{order.orderNumber}?</p>
      <div>
        <label className="label">Reason</label>
        <select className="input" value={reason} onChange={(e) => setReason(e.target.value)}>
          {CANCEL_REASONS.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </div>
      <textarea
        className="input min-h-20"
        maxLength={400}
        placeholder={reason === "Other" ? "Please tell us why" : "Anything else? (optional)"}
        required={reason === "Other"}
        value={other}
        onChange={(e) => setOther(e.target.value)}
      />
      {paidOnline && (
        <p className="text-sm text-muted">
          You paid online – the full amount of {formatPrice(order.total)} will be refunded to your original payment method.
        </p>
      )}
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      <div className="flex flex-wrap gap-3">
        <button disabled={state.loading} className="btn-primary bg-red-600! hover:bg-red-700!">
          {state.loading ? "Cancelling…" : "Yes, cancel order"}
        </button>
        <button type="button" onClick={onClose} className="btn-outline">
          Keep order
        </button>
      </div>
    </form>
  );
}

function ReturnForm({ order, auth, onClose, onUpdate }) {
  const [kind, setKind] = useState("return");
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [files, setFiles] = useState([]);
  const [state, setState] = useState({});
  const previews = useMemo(() => files.map((f) => ({ f, url: URL.createObjectURL(f), video: f.type.startsWith("video/") })), [files]);

  useEffect(() => () => previews.forEach((p) => URL.revokeObjectURL(p.url)), [previews]);

  function addFiles(list) {
    const picked = [...list];
    const bad = picked.find((f) => !ACCEPT.split(",").includes(f.type));
    const big = picked.find((f) => f.size > (f.type.startsWith("video/") ? 50 : 8) * 1024 * 1024);
    if (bad) return setState({ error: `"${bad.name}" is not supported. Use JPG, PNG, WEBP photos or MP4 / MOV / WEBM videos.` });
    if (big) return setState({ error: `"${big.name}" is too large (photos max 8MB, videos max 50MB).` });
    const next = [...files, ...picked].slice(0, MAX_FILES);
    setFiles(next);
    setState(picked.length + files.length > MAX_FILES ? { error: `Only ${MAX_FILES} files can be attached.` } : {});
  }

  function submit(e) {
    e.preventDefault();
    if (!reason) return setState({ error: "Please select a reason." });
    if (!files.length) return setState({ error: "Please add at least one photo or video of the product." });
    const fd = new FormData();
    fd.append("orderNumber", order.orderNumber);
    for (const [k, v] of Object.entries(auth)) if (v) fd.append(k, v);
    fd.append("kind", kind);
    fd.append("reason", reason);
    fd.append("details", details);
    files.forEach((f) => fd.append("files", f));

    // XHR instead of fetch so we can show upload progress for videos.
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/orders/return");
    xhr.upload.onprogress = (ev) => ev.lengthComputable && setState({ loading: true, progress: Math.round((ev.loaded / ev.total) * 100) });
    xhr.onload = () => {
      let data = {};
      try {
        data = JSON.parse(xhr.responseText);
      } catch {}
      if (xhr.status >= 200 && xhr.status < 300) {
        onUpdate?.(data.order);
        onClose();
      } else {
        setState({ error: data.error || (xhr.status === 413 ? "Files are too large to upload." : "Could not send the request. Please try again.") });
      }
    };
    xhr.onerror = () => setState({ error: "Network error. Please try again." });
    setState({ loading: true, progress: 0 });
    xhr.send(fd);
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-2xl border border-line bg-cream/50 p-5">
      <div>
        <p className="font-bold text-ink">Return / Refund request</p>
        <p className="text-sm text-muted">
          Your request goes to our team for review. Once approved, we will arrange the return or refund. Only one request
          can be submitted per order, so please add clear photos/videos.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {Object.entries(RETURN_KINDS).map(([k, l]) => (
          <label key={k} className={`cursor-pointer rounded-2xl border p-4 text-sm transition ${kind === k ? "border-pink bg-white ring-2 ring-pink/30" : "border-line bg-white"}`}>
            <input type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} className="sr-only" />
            <span className="block font-bold text-ink">{l}</span>
            <span className="text-muted">{k === "return" ? "Send the product back" : "Get your money back"}</span>
          </label>
        ))}
      </div>

      <div>
        <label className="label">Reason</label>
        <select className="input" required value={reason} onChange={(e) => setReason(e.target.value)}>
          <option value="">Select a reason</option>
          {RETURN_REASONS.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="label">Describe the problem</label>
        <textarea className="input min-h-24" maxLength={2000} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Tell us what is wrong with the product" />
      </div>

      <div>
        <label className="label">Photos / videos of the product *</label>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {previews.map((p, i) => (
            <div key={p.url} className="relative aspect-square overflow-hidden rounded-xl bg-white ring-1 ring-line">
              {p.video ? <video src={p.url} className="h-full w-full object-cover" muted playsInline /> : <img src={p.url} alt="" className="h-full w-full object-cover" />}
              {p.video && (
                <span className="absolute bottom-1 left-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] text-white">
                  <Video className="inline h-3 w-3" /> video
                </span>
              )}
              <button
                type="button"
                onClick={() => setFiles(files.filter((_, k) => k !== i))}
                className="absolute top-1 right-1 rounded-full bg-white/90 p-1 text-ink shadow"
                aria-label="Remove file"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          {files.length < MAX_FILES && (
            <label className="grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed border-line bg-white text-center text-xs text-muted hover:border-pink">
              <span>
                <ImagePlus className="mx-auto mb-1 h-6 w-6 text-pink" />
                Add photo / video
              </span>
              <input
                type="file"
                accept={ACCEPT}
                multiple
                className="sr-only"
                onChange={(e) => {
                  addFiles(e.target.files || []);
                  e.target.value = "";
                }}
              />
            </label>
          )}
        </div>
        <p className="mt-2 text-xs text-muted">Up to {MAX_FILES} files · photos max 8MB · videos max 50MB (MP4, MOV, WEBM)</p>
      </div>

      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.loading && (
        <div className="h-2 overflow-hidden rounded-full bg-white">
          <div className="h-full bg-pink transition-all" style={{ width: `${state.progress || 0}%` }} />
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <button disabled={state.loading} className="btn-primary">
          {state.loading ? `Uploading… ${state.progress || 0}%` : "Submit Request"}
        </button>
        <button type="button" disabled={state.loading} onClick={onClose} className="btn-outline">
          Cancel
        </button>
      </div>
    </form>
  );
}
