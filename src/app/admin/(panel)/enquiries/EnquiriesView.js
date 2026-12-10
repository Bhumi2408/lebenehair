"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { api, useApi } from "@/components/admin/api";
import { Card, ConfirmDelete, Empty, PageHeader, Pager, SearchBox, Select, Spinner, StatusBadge } from "@/components/admin/ui";
import { useToast } from "@/components/admin/Toast";

function when(d) {
  return new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default function EnquiriesView() {
  const sp = useSearchParams();
  const [status, setStatus] = useState(sp.get("status") || "");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const toast = useToast();
  const { data, loading, reload, setData } = useApi(`/api/admin/enquiries?${new URLSearchParams({ status, q, page, limit: 20 })}`);

  async function mark(e, next) {
    setData({ ...data, items: data.items.map((x) => (x._id === e._id ? { ...x, status: next } : x)) });
    try {
      await api(`/api/admin/enquiries/${e._id}`, { method: "PUT", body: { status: next } });
    } catch (err) {
      toast(err.message, "error");
      reload();
    }
  }

  const wa = (phone) => {
    const d = String(phone || "").replace(/\D/g, "");
    return d.length === 10 ? `91${d}` : d;
  };

  return (
    <>
      <PageHeader title="Enquiries" subtitle="Messages from the contact form and homepage “Need help?” form." />
      <Card padded={false}>
        <div className="flex flex-wrap gap-3 border-b border-slate-100 p-4">
          <SearchBox value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search name, email, message…" />
          <Select className="!w-40" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All</option>
            <option value="new">New</option>
            <option value="read">Read</option>
            <option value="replied">Replied</option>
          </Select>
        </div>
        {loading && !data ? (
          <Spinner />
        ) : !data?.items?.length ? (
          <Empty title="No enquiries" text="Messages from your website forms will appear here." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {data.items.map((e) => (
              <li key={e._id} className={`px-6 py-5 ${e.status === "new" ? "bg-pink-soft/30" : ""}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="flex flex-wrap items-center gap-2">
                      <b className="text-slate-800">{e.name}</b> <StatusBadge status={e.status} />
                      <span className="text-xs text-slate-400">
                        {when(e.createdAt)} · {e.source || "website"}
                      </span>
                    </p>
                    <div className="mt-1 flex flex-wrap gap-4 text-sm">
                      {e.email && (
                        <a href={`mailto:${e.email}?subject=${encodeURIComponent("Re: your enquiry – Lebene")}`} onClick={() => mark(e, "replied")} className="flex items-center gap-1.5 text-navy hover:text-pink">
                          <Mail className="h-3.5 w-3.5" /> {e.email}
                        </a>
                      )}
                      {e.phone && (
                        <>
                          <a href={`tel:${e.phone}`} className="flex items-center gap-1.5 text-navy hover:text-pink">
                            <Phone className="h-3.5 w-3.5" /> {e.phone}
                          </a>
                          <a
                            href={`https://wa.me/${wa(e.phone)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => mark(e, "replied")}
                            className="flex items-center gap-1.5 text-emerald-600 hover:text-emerald-700"
                          >
                            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                          </a>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Select className="!w-32 !py-1.5 text-xs" value={e.status} onChange={(ev) => mark(e, ev.target.value)} aria-label="Status">
                      <option value="new">New</option>
                      <option value="read">Read</option>
                      <option value="replied">Replied</option>
                    </Select>
                    <ConfirmDelete
                      onConfirm={async () => {
                        await api(`/api/admin/enquiries/${e._id}`, { method: "DELETE" });
                        reload();
                      }}
                    />
                  </div>
                </div>
                {e.subject && <p className="mt-3 text-sm font-semibold text-slate-700">{e.subject}</p>}
                {e.message && (
                  <p className="mt-2 rounded-xl bg-white p-3 text-sm leading-relaxed whitespace-pre-line text-slate-600 ring-1 ring-slate-100" onClick={() => e.status === "new" && mark(e, "read")}>
                    {e.message}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
        <Pager page={data?.page} pages={data?.pages} total={data?.total} onChange={setPage} />
      </Card>
    </>
  );
}
