"use client";

import Link from "next/link";
import { useState } from "react";
import { ExternalLink, Pencil, Plus } from "lucide-react";
import { api, useApi } from "@/components/admin/api";
import { Badge, Button, Card, ConfirmDelete, Empty, PageHeader, Pager, SearchBox, Select, Spinner, StatusBadge, Table } from "@/components/admin/ui";
import { useToast } from "@/components/admin/Toast";
import { formatDate } from "@/lib/utils";

/* eslint-disable @next/next/no-img-element */

export default function BlogsList() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const toast = useToast();
  const { data, loading, reload } = useApi(`/api/admin/blogs?${new URLSearchParams({ q, status, page, limit: 20 })}`);

  return (
    <>
      <PageHeader
        title="Blog Posts"
        subtitle="Write articles that bring visitors from Google. Each post has its own SEO."
        actions={
          <Button href="/admin/blogs/new">
            <Plus className="h-4 w-4" /> New Post
          </Button>
        }
      />
      <Card padded={false}>
        <div className="flex flex-wrap gap-3 border-b border-slate-100 p-4">
          <SearchBox value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search posts…" />
          <Select className="!w-40" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All posts</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
          </Select>
        </div>
        {loading && !data ? (
          <Spinner />
        ) : !data?.items?.length ? (
          <Empty title="No blog posts yet" action={<Button href="/admin/blogs/new">Write your first post</Button>} />
        ) : (
          <Table head={["Post", "Category", "Date", "SEO", "Status", ""]}>
            {data.items.map((b) => (
              <tr key={b._id} className="hover:bg-slate-50/60">
                <td className="px-6 py-3">
                  <div className="flex items-center gap-3">
                    <img src={b.coverImage || "/Lifespan.png"} alt="" className="h-12 w-16 rounded-lg object-cover" />
                    <div className="min-w-0">
                      <Link href={`/admin/blogs/${b._id}`} className="block max-w-[320px] truncate font-semibold text-slate-800 hover:text-pink">
                        {b.title}
                      </Link>
                      <p className="text-xs text-slate-400">/blog/{b.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-3 text-slate-600">{b.category || "—"}</td>
                <td className="px-6 py-3 whitespace-nowrap text-slate-500">{formatDate(b.publishedAt)}</td>
                <td className="px-6 py-3">{b.seo?.metaTitle && b.seo?.metaDescription ? <Badge color="green">Optimised</Badge> : <Badge color="yellow">Default</Badge>}</td>
                <td className="px-6 py-3">
                  <StatusBadge status={b.status} />
                </td>
                <td className="px-6 py-3">
                  <div className="flex justify-end gap-1">
                    <a href={`/blog/${b.slug}`} target="_blank" rel="noopener" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-navy" title="View">
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    <Link href={`/admin/blogs/${b._id}`} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-navy" title="Edit">
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <ConfirmDelete
                      message={`Delete “${b.title}”?`}
                      onConfirm={async () => {
                        await api(`/api/admin/blogs/${b._id}`, { method: "DELETE" });
                        toast("Post deleted");
                        reload();
                      }}
                    />
                  </div>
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
