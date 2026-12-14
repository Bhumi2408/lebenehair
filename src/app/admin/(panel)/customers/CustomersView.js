"use client";

import Link from "next/link";
import { useState } from "react";
import { Download, Plus, Save, ShieldCheck } from "lucide-react";
import { api, useApi } from "@/components/admin/api";
import { Badge, Button, Card, Empty, Field, Input, Modal, PageHeader, Pager, SearchBox, Select, Spinner, Table, Tabs, PasswordField } from "@/components/admin/ui";
import { useToast } from "@/components/admin/Toast";
import { formatDate, formatPrice } from "@/lib/utils";
import { downloadCsv } from "../orders/csv";

export const ROLE_COLORS = { admin: "pink", manager: "purple", customer: "gray" };

export default function CustomersView() {
  const [tab, setTab] = useState("customer");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(null);
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const roleFilter = tab === "customer" ? "customer" : "";
  const { data, loading, reload } = useApi(`/api/admin/customers?${new URLSearchParams({ q, page, limit: 20, role: roleFilter, staff: tab === "staff" ? "1" : "" })}`);
  const me = useApi("/api/auth/me");
  const isAdmin = me.data?.user?.role === "admin";

  const items = (data?.items || []).filter((u) => (tab === "staff" ? u.role !== "customer" : true));

  async function create() {
    setSaving(true);
    try {
      await api("/api/admin/customers", { method: "POST", body: creating });
      toast(creating.role === "customer" ? "Customer created" : "Staff account created");
      setCreating(null);
      reload();
    } catch (e) {
      toast(e.message, "error");
    }
    setSaving(false);
  }

  async function exportCsv() {
    try {
      const r = await api(`/api/admin/customers?limit=200&role=customer`);
      downloadCsv(
        `customers-${new Date().toISOString().slice(0, 10)}.csv`,
        ["Name", "Email", "Phone", "Orders", "Spent", "Joined"],
        r.items.map((u) => [u.name, u.email, u.phone, u.orders, u.spent, new Date(u.createdAt).toISOString().slice(0, 10)])
      );
    } catch (e) {
      toast(e.message, "error");
    }
  }

  return (
    <>
      <PageHeader
        title="Customers & Staff"
        subtitle="Customer accounts, order history and who can access this admin panel."
        actions={
          <>
            <Button variant="outline" onClick={exportCsv}>
              <Download className="h-4 w-4" /> Export
            </Button>
            <Button onClick={() => setCreating({ name: "", email: "", phone: "", password: "", role: tab === "staff" ? "manager" : "customer" })}>
              <Plus className="h-4 w-4" /> {tab === "staff" ? "Add staff" : "Add customer"}
            </Button>
          </>
        }
      />
      <Tabs
        tabs={[
          { key: "customer", label: "Customers" },
          { key: "staff", label: "Admin & Staff" },
        ]}
        active={tab}
        onChange={(t) => {
          setTab(t);
          setPage(1);
        }}
      />
      {tab === "staff" && (
        <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
          <p className="flex items-center gap-2 font-semibold text-navy-deep">
            <ShieldCheck className="h-4 w-4 text-pink" /> Who can open the admin panel?
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Only accounts listed here. People who register on the website are always <b>customers</b> and cannot log in to the admin.</li>
            <li>
              <b>Admin</b> – full access, including payments, shipping, SEO scripts and staff accounts.
            </li>
            <li>
              <b>Manager</b> – manages orders, products, content and customers, but cannot change payment keys, SEO scripts, shipping/tax or staff.
            </li>
            <li>Block or delete a staff account to remove access instantly.</li>
          </ul>
        </div>
      )}
      <Card padded={false}>
        <div className="border-b border-slate-100 p-4">
          <SearchBox
            value={q}
            onChange={(v) => {
              setQ(v);
              setPage(1);
            }}
            placeholder="Name, email or phone…"
          />
        </div>
        {loading && !data ? (
          <Spinner />
        ) : !items.length ? (
          <Empty title={tab === "staff" ? "No staff accounts" : "No customers yet"} text={tab === "customer" ? "Customers appear here when they register or place an order with an account." : undefined} />
        ) : (
          <Table head={["Name", "Contact", "Role", "Orders", "Spent", "Joined", "Status"]}>
            {items.map((u) => (
              <tr key={u._id} className="hover:bg-slate-50/60">
                <td className="px-6 py-3">
                  <Link href={`/admin/customers/${u._id}`} className="flex items-center gap-3 font-semibold text-slate-800 hover:text-pink">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy/10 font-bold text-navy">{u.name?.[0]?.toUpperCase()}</span>
                    {u.name}
                  </Link>
                </td>
                <td className="px-6 py-3 text-slate-600">
                  {u.email}
                  <span className="block text-xs text-slate-400">{u.phone}</span>
                </td>
                <td className="px-6 py-3">
                  <Badge color={ROLE_COLORS[u.role]}>{u.role}</Badge>
                </td>
                <td className="px-6 py-3">{u.orders}</td>
                <td className="px-6 py-3 font-semibold">{formatPrice(u.spent)}</td>
                <td className="px-6 py-3 whitespace-nowrap text-slate-500">{formatDate(u.createdAt)}</td>
                <td className="px-6 py-3">{u.isBlocked ? <Badge color="red">Blocked</Badge> : <Badge color="green">Active</Badge>}</td>
              </tr>
            ))}
          </Table>
        )}
        <Pager page={data?.page} pages={data?.pages} total={data?.total} onChange={setPage} />
      </Card>

      <Modal
        open={!!creating}
        onClose={() => setCreating(null)}
        title={creating?.role === "customer" ? "New customer" : "New staff account"}
        size="max-w-lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setCreating(null)}>
              Cancel
            </Button>
            <Button loading={saving} onClick={create}>
              <Save className="h-4 w-4" /> Create
            </Button>
          </>
        }
      >
        {creating && (
          <div className="space-y-4">
            <Field label="Name" required>
              <Input value={creating.name} onChange={(e) => setCreating({ ...creating, name: e.target.value })} />
            </Field>
            <Field label="Email" required>
              <Input type="email" value={creating.email} onChange={(e) => setCreating({ ...creating, email: e.target.value })} />
            </Field>
            <Field label="Phone">
              <Input value={creating.phone} onChange={(e) => setCreating({ ...creating, phone: e.target.value })} />
            </Field>
            <Field label="Password" required hint={creating.role === "customer" ? "At least 6 characters" : "At least 8 characters – share it securely"}>
              <PasswordField autoComplete="new-password" value={creating.password} onChange={(e) => setCreating({ ...creating, password: e.target.value })} />
            </Field>
            <Field label="Role" hint={!isAdmin ? "Only admins can create staff accounts." : undefined}>
              <Select value={creating.role} onChange={(e) => setCreating({ ...creating, role: e.target.value })}>
                <option value="customer">Customer</option>
                <option value="manager" disabled={!isAdmin}>
                  Manager (staff)
                </option>
                <option value="admin" disabled={!isAdmin}>
                  Admin (full access)
                </option>
              </Select>
            </Field>
          </div>
        )}
      </Modal>
    </>
  );
}
