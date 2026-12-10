"use client";

import { useState } from "react";
import { Copy, Download } from "lucide-react";
import { api, useApi } from "@/components/admin/api";
import { Button, Card, ConfirmDelete, Empty, PageHeader, Pager, SearchBox, Spinner, Table } from "@/components/admin/ui";
import { useToast } from "@/components/admin/Toast";
import { formatDate } from "@/lib/utils";
import { downloadCsv } from "../orders/csv";

export default function SubscribersView() {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const toast = useToast();
  const { data, loading, reload } = useApi(`/api/admin/subscribers?${new URLSearchParams({ q, page, limit: 50 })}`);

  async function all() {
    const out = [];
    for (let p = 1; p < 100; p++) {
      const r = await api(`/api/admin/subscribers?page=${p}&limit=500`);
      out.push(...r.items);
      if (p >= r.pages) break;
    }
    return out;
  }

  return (
    <>
      <PageHeader
        title="Newsletter Subscribers"
        subtitle={`${data?.total ?? "…"} people subscribed from the website footer.`}
        actions={
          <>
            <Button
              variant="outline"
              onClick={async () => {
                const list = await all();
                await navigator.clipboard.writeText(list.map((s) => s.email).join(", "));
                toast(`${list.length} emails copied`);
              }}
            >
              <Copy className="h-4 w-4" /> Copy emails
            </Button>
            <Button
              onClick={async () => {
                const list = await all();
                downloadCsv(`subscribers-${new Date().toISOString().slice(0, 10)}.csv`, ["Email", "Subscribed"], list.map((s) => [s.email, new Date(s.createdAt).toISOString().slice(0, 10)]));
              }}
            >
              <Download className="h-4 w-4" /> Export CSV
            </Button>
          </>
        }
      />
      <Card padded={false}>
        <div className="border-b border-slate-100 p-4">
          <SearchBox value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search email…" />
        </div>
        {loading && !data ? (
          <Spinner />
        ) : !data?.items?.length ? (
          <Empty title="No subscribers yet" />
        ) : (
          <Table head={["Email", "Subscribed on", ""]}>
            {data.items.map((s) => (
              <tr key={s._id} className="hover:bg-slate-50/60">
                <td className="px-6 py-3 font-medium">{s.email}</td>
                <td className="px-6 py-3 text-slate-500">{formatDate(s.createdAt)}</td>
                <td className="px-6 py-3 text-right">
                  <ConfirmDelete
                    message={`Remove ${s.email}?`}
                    onConfirm={async () => {
                      await api(`/api/admin/subscribers/${s._id}`, { method: "DELETE" });
                      reload();
                    }}
                  />
                </td>
              </tr>
            ))}
          </Table>
        )}
        <Pager page={data?.page} pages={data?.pages} total={data?.total} onChange={setPage} />
      </Card>
    </>
  );
}
