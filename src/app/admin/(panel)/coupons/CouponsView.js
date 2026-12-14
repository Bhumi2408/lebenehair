"use client";

import { useState } from "react";
import { Pencil, Plus, Save } from "lucide-react";
import { api, useApi } from "@/components/admin/api";
import { Badge, Button, Card, ConfirmDelete, Empty, Field, Input, Modal, PageHeader, SearchBox, Select, Spinner, Table, Toggle } from "@/components/admin/ui";
import { useToast } from "@/components/admin/Toast";
import { formatDate, formatPrice } from "@/lib/utils";

const EMPTY = { code: "", description: "", type: "percent", value: 10, minOrder: 0, maxDiscount: "", startsAt: "", expiresAt: "", usageLimit: "", isActive: true, firstOrderOnly: false, oncePerCustomer: false };
// Local calendar date (not UTC): in India, midnight local time is the previous day in UTC.
const day = (d) => {
  if (!d) return "";
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
};

function couponState(c) {
  const now = new Date();
  if (!c.isActive) return ["Off", "gray"];
  if (c.startsAt && new Date(c.startsAt) > now) return ["Scheduled", "blue"];
  if (c.expiresAt && new Date(c.expiresAt) < now) return ["Expired", "red"];
  if (c.usageLimit && c.usedCount >= c.usageLimit) return ["Used up", "yellow"];
  return ["Active", "green"];
}

export default function CouponsView() {
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState(null);
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const { data, loading, reload } = useApi(`/api/admin/coupons?limit=200&q=${encodeURIComponent(q)}`);
  const set = (k) => (v) => setEdit((e) => ({ ...e, [k]: v?.target ? v.target.value : v }));

  async function save() {
    if (!edit.code.trim()) return toast("Coupon code is required", "error");
    if (!(Number(edit.value) > 0)) return toast("Discount value must be more than 0", "error");
    if (edit.type === "percent" && Number(edit.value) > 100) return toast("Percentage cannot be more than 100", "error");
    setSaving(true);
    try {
      const body = { ...edit, expiresAt: edit.expiresAt ? new Date(`${edit.expiresAt}T23:59:59`).toISOString() : "", startsAt: edit.startsAt ? new Date(`${edit.startsAt}T00:00:00`).toISOString() : "" };
      if (edit._id) await api(`/api/admin/coupons/${edit._id}`, { method: "PUT", body });
      else await api("/api/admin/coupons", { method: "POST", body });
      toast("Coupon saved");
      setEdit(null);
      reload();
    } catch (e) {
      toast(e.message, "error");
    }
    setSaving(false);
  }

  return (
    <>
      <PageHeader
        title="Coupons"
        subtitle="Discount codes customers can apply in the cart and checkout."
        actions={
          <Button onClick={() => setEdit({ ...EMPTY })}>
            <Plus className="h-4 w-4" /> New Coupon
          </Button>
        }
      />
      <Card padded={false}>
        <div className="border-b border-slate-100 p-4">
          <SearchBox value={q} onChange={setQ} placeholder="Search codes…" />
        </div>
        {loading && !data ? (
          <Spinner />
        ) : !data?.items?.length ? (
          <Empty title="No coupons yet" action={<Button onClick={() => setEdit({ ...EMPTY })}>Create a coupon</Button>} />
        ) : (
          <Table head={["Code", "Discount", "Min. order", "Usage", "Valid till", "Status", ""]}>
            {data.items.map((c) => {
              const [label, color] = couponState(c);
              return (
                <tr key={c._id} className="hover:bg-slate-50/60">
                  <td className="px-6 py-3">
                    <span className="rounded-lg border border-dashed border-pink bg-pink-soft px-2.5 py-1 font-mono text-sm font-bold text-pink">{c.code}</span>
                    {c.description && <p className="mt-1 text-xs text-slate-400">{c.description}</p>}
                    {(c.firstOrderOnly || c.oncePerCustomer) && (
                      <p className="mt-1 flex flex-wrap gap-1">
                        {c.firstOrderOnly && <Badge color="purple">First order only</Badge>}
                        {c.oncePerCustomer && <Badge color="blue">Once per customer</Badge>}
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-3 font-semibold">
                    {c.type === "percent" ? `${c.value}%` : formatPrice(c.value)}
                    {c.type === "percent" && c.maxDiscount ? <span className="block text-xs font-normal text-slate-400">max {formatPrice(c.maxDiscount)}</span> : null}
                  </td>
                  <td className="px-6 py-3 text-slate-600">{c.minOrder ? formatPrice(c.minOrder) : "—"}</td>
                  <td className="px-6 py-3 text-slate-600">
                    {c.usedCount || 0}
                    {c.usageLimit ? ` / ${c.usageLimit}` : ""}
                  </td>
                  <td className="px-6 py-3 text-slate-600">{c.expiresAt ? formatDate(c.expiresAt) : "No expiry"}</td>
                  <td className="px-6 py-3">
                    <Badge color={color}>{label}</Badge>
                  </td>
                  <td className="px-6 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => setEdit({ ...EMPTY, ...c, maxDiscount: c.maxDiscount ?? "", usageLimit: c.usageLimit ?? "", startsAt: day(c.startsAt), expiresAt: day(c.expiresAt) })}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-navy"
                        aria-label="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <ConfirmDelete
                        message={`Delete coupon ${c.code}?`}
                        onConfirm={async () => {
                          await api(`/api/admin/coupons/${c._id}`, { method: "DELETE" });
                          toast("Coupon deleted");
                          reload();
                        }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>

      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        title={edit?._id ? `Edit ${edit.code}` : "New coupon"}
        footer={
          <>
            <Button variant="outline" onClick={() => setEdit(null)}>
              Cancel
            </Button>
            <Button loading={saving} onClick={save}>
              <Save className="h-4 w-4" /> Save coupon
            </Button>
          </>
        }
      >
        {edit && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Code" required hint="Customers type this at checkout">
              <Input value={edit.code} onChange={(e) => set("code")(e.target.value.toUpperCase().replace(/\s+/g, ""))} className="font-mono font-bold" />
            </Field>
            <Field label="Description (internal)">
              <Input value={edit.description || ""} onChange={set("description")} />
            </Field>
            <Field label="Discount type">
              <Select value={edit.type} onChange={set("type")}>
                <option value="percent">Percentage (%)</option>
                <option value="flat">Fixed amount (₹)</option>
              </Select>
            </Field>
            <Field label={edit.type === "percent" ? "Discount %" : "Discount ₹"}>
              <Input type="number" min="1" value={edit.value} onChange={set("value")} />
            </Field>
            <Field label="Minimum order (₹)" hint="0 = no minimum">
              <Input type="number" min="0" value={edit.minOrder} onChange={set("minOrder")} />
            </Field>
            {edit.type === "percent" && (
              <Field label="Maximum discount (₹)" hint="Empty = no cap">
                <Input type="number" min="0" value={edit.maxDiscount} onChange={set("maxDiscount")} />
              </Field>
            )}
            <Field label="Starts on" hint="Empty = immediately">
              <Input type="date" value={edit.startsAt} onChange={set("startsAt")} />
            </Field>
            <Field label="Expires on" hint="Empty = never">
              <Input type="date" value={edit.expiresAt} onChange={set("expiresAt")} />
            </Field>
            <Field label="Total usage limit" hint="Empty = unlimited">
              <Input type="number" min="1" value={edit.usageLimit} onChange={set("usageLimit")} />
            </Field>
            <div className="flex items-end">
              <Toggle checked={edit.isActive} onChange={set("isActive")} label="Active" />
            </div>
            <div className="space-y-4 rounded-2xl bg-slate-50 p-4 sm:col-span-2">
              <Toggle
                checked={Boolean(edit.firstOrderOnly)}
                onChange={set("firstOrderOnly")}
                label="First order only"
                description="Only customers who have never placed an order before (checked by account, email and phone). Cancelled orders don't count."
              />
              <Toggle
                checked={Boolean(edit.oncePerCustomer)}
                onChange={set("oncePerCustomer")}
                label="Once per customer"
                description="Each customer can use this code only one time."
              />
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
