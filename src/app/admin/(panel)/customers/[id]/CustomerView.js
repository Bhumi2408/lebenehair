"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Mail, MapPin, Phone, Save } from "lucide-react";
import { api, useApi } from "@/components/admin/api";
import { Badge, Button, Card, ConfirmDelete, Empty, Field, Input, PageHeader, Select, Spinner, StatusBadge, Table, Toggle, PasswordField } from "@/components/admin/ui";
import { useToast } from "@/components/admin/Toast";
import { formatDate, formatPrice } from "@/lib/utils";
import { ROLE_COLORS } from "../CustomersView";

export default function CustomerView({ id }) {
  const toast = useToast();
  const router = useRouter();
  const me = useApi("/api/auth/me");
  const [data, setData] = useState(null);
  const [form, setForm] = useState(null);
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api(`/api/admin/customers/${id}`)
      .then((d) => {
        setData(d);
        setForm({ name: d.item.name, phone: d.item.phone || "", role: d.item.role, isBlocked: !!d.item.isBlocked });
      })
      .catch((e) => {
        toast(e.message, "error");
        router.push("/admin/customers");
      });
  }, [id, router, toast]);

  if (!data || !form) return <Spinner />;
  const u = data.item;
  const myRole = me.data?.user?.role;
  const isSelf = me.data?.user?._id === u._id;
  const isStaff = u.role !== "customer";
  const canEdit = !isStaff || myRole === "admin";
  const spent = data.orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + (o.total || 0), 0);
  const addr = u.addresses?.[0];

  async function save() {
    setSaving(true);
    try {
      const body = { name: form.name, phone: form.phone, isBlocked: form.isBlocked };
      if (myRole === "admin" && form.role !== u.role) body.role = form.role;
      if (password) body.password = password;
      const { item } = await api(`/api/admin/customers/${id}`, { method: "PUT", body });
      setData((d) => ({ ...d, item }));
      setPassword("");
      toast("Account updated");
    } catch (e) {
      toast(e.message, "error");
    }
    setSaving(false);
  }

  return (
    <>
      <PageHeader back="/admin/customers" title={u.name} subtitle={`Joined ${formatDate(u.createdAt)}${u.lastLoginAt ? ` · last login ${formatDate(u.lastLoginAt)}` : ""}`} />
      <div className="mb-6 grid gap-5 sm:grid-cols-3">
        {[
          ["Orders", data.orders.length],
          ["Total spent", formatPrice(spent)],
          ["Average order", formatPrice(data.orders.length ? spent / data.orders.length : 0)],
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl border border-slate-200/70 bg-white p-5">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">{k}</p>
            <p className="mt-2 font-serif text-2xl font-bold text-navy-deep">{v}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <Card title="Orders" padded={false}>
          {data.orders.length ? (
            <Table head={["Order", "Date", "Payment", "Status", { label: "Total", className: "text-right" }]}>
              {data.orders.map((o) => (
                <tr key={o._id} className="hover:bg-slate-50/60">
                  <td className="px-6 py-3">
                    <Link href={`/admin/orders/${o._id}`} className="font-bold text-navy hover:text-pink">
                      #{o.orderNumber}
                    </Link>
                  </td>
                  <td className="px-6 py-3 text-slate-500">{formatDate(o.createdAt)}</td>
                  <td className="px-6 py-3">
                    <StatusBadge status={o.paymentStatus} />
                  </td>
                  <td className="px-6 py-3">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="px-6 py-3 text-right font-semibold">{formatPrice(o.total)}</td>
                </tr>
              ))}
            </Table>
          ) : (
            <Empty title="No orders yet" />
          )}
        </Card>
        <div className="space-y-6">
          <Card title="Contact">
            <div className="space-y-2.5 text-sm">
              <p className="flex items-center gap-2">
                <Badge color={ROLE_COLORS[u.role]}>{u.role}</Badge> {u.isBlocked && <Badge color="red">Blocked</Badge>}
              </p>
              <a href={`mailto:${u.email}`} className="flex items-center gap-2 text-navy hover:text-pink">
                <Mail className="h-4 w-4 text-pink" /> {u.email}
              </a>
              {u.phone && (
                <a href={`tel:${u.phone}`} className="flex items-center gap-2 text-navy hover:text-pink">
                  <Phone className="h-4 w-4 text-pink" /> {u.phone}
                </a>
              )}
              {addr && (
                <p className="flex gap-2 text-slate-600">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-pink" />
                  {[addr.line1, addr.line2, addr.city, addr.state, addr.pincode].filter(Boolean).join(", ")}
                </p>
              )}
            </div>
          </Card>
          <Card title="Account">
            {!canEdit ? (
              <p className="text-sm text-slate-500">Only an Admin can edit staff accounts.</p>
            ) : (
              <div className="space-y-4">
                <Field label="Name">
                  <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </Field>
                <Field label="Phone">
                  <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </Field>
                {myRole === "admin" && (
                  <Field label="Role" hint={isSelf ? "You cannot change your own role." : "Admin/Manager can log in to this panel."}>
                    <Select value={form.role} disabled={isSelf} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                      <option value="customer">Customer</option>
                      <option value="manager">Manager (staff)</option>
                      <option value="admin">Admin (full access)</option>
                    </Select>
                  </Field>
                )}
                {!isSelf && <Toggle checked={form.isBlocked} onChange={(v) => setForm({ ...form, isBlocked: v })} label="Block account" description="Blocked users cannot log in or check out with this account." />}
                <Field label="Set new password" hint="Leave empty to keep the current password">
                  <div className="relative">
                    <KeyRound className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <PasswordField autoComplete="new-password" className="pl-9" value={password} onChange={(e) => setPassword(e.target.value)} />
                  </div>
                </Field>
                <Button loading={saving} onClick={save} className="w-full">
                  <Save className="h-4 w-4" /> Save
                </Button>
                {!isSelf && (
                  <div className="flex justify-center">
                    <ConfirmDelete
                      small={false}
                      label="Delete account"
                      message={`Delete ${u.name}'s account? Their orders are kept.`}
                      onConfirm={async () => {
                        try {
                          await api(`/api/admin/customers/${id}`, { method: "DELETE" });
                          toast("Account deleted");
                          router.push("/admin/customers");
                        } catch (e) {
                          toast(e.message, "error");
                        }
                      }}
                    />
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
