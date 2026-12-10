"use client";

import { useRef, useState } from "react";
import { Copy, Loader2, Save, UploadCloud } from "lucide-react";
import { api, uploadFiles, useApi } from "@/components/admin/api";
import { Button, Card, ConfirmDelete, Empty, Field, Input, Modal, PageHeader, Pager, SearchBox, Spinner } from "@/components/admin/ui";
import { useToast } from "@/components/admin/Toast";
import { formatDate } from "@/lib/utils";

/* eslint-disable @next/next/no-img-element */

function size(n = 0) {
  return n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`;
}

export default function MediaView() {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [uploading, setUploading] = useState(false);
  const [drag, setDrag] = useState(false);
  const [edit, setEdit] = useState(null);
  const input = useRef(null);
  const toast = useToast();
  const { data, loading, reload } = useApi(`/api/admin/media?${new URLSearchParams({ q, page, limit: 40 })}`);

  async function upload(files) {
    if (!files?.length) return;
    setUploading(true);
    try {
      const saved = await uploadFiles([...files]);
      toast(`${saved.length} file(s) uploaded`);
      setPage(1);
      reload();
    } catch (e) {
      toast(e.message, "error");
    }
    setUploading(false);
  }

  async function saveAlt() {
    try {
      await api(`/api/admin/media/${edit._id}`, { method: "PUT", body: { alt: edit.alt, name: edit.name } });
      toast("Saved");
      setEdit(null);
      reload();
    } catch (e) {
      toast(e.message, "error");
    }
  }

  return (
    <>
      <PageHeader
        title="Media Library"
        subtitle="All uploaded images. JPG, PNG, WebP, GIF or AVIF – max 8 MB each."
        actions={
          <Button loading={uploading} onClick={() => input.current?.click()}>
            <UploadCloud className="h-4 w-4" /> Upload
          </Button>
        }
      />
      <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,image/avif" className="hidden" onChange={(e) => upload(e.target.files)} />
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          upload(e.dataTransfer.files);
        }}
        className={`mb-6 flex flex-col items-center justify-center rounded-3xl border-2 border-dashed p-8 text-center transition ${drag ? "border-pink bg-pink-soft" : "border-slate-200 bg-white"}`}
      >
        {uploading ? <Loader2 className="h-8 w-8 animate-spin text-pink" /> : <UploadCloud className="h-8 w-8 text-pink" />}
        <p className="mt-2 font-semibold text-slate-700">Drag & drop images here</p>
        <p className="text-xs text-slate-400">or use the Upload button. Tip: name files descriptively (e.g. silk-hair-topper-brown.jpg) – it helps SEO.</p>
      </div>
      <Card padded={false}>
        <div className="border-b border-slate-100 p-4">
          <SearchBox value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search by name or alt text…" />
        </div>
        {loading && !data ? (
          <Spinner />
        ) : !data?.items?.length ? (
          <Empty title="No uploads yet" text="Images you upload for products, blogs and pages will appear here." />
        ) : (
          <div className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
            {data.items.map((m) => (
              <div key={m._id} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <button type="button" onClick={() => setEdit(m)} className="relative block aspect-square w-full bg-slate-50">
                  <img src={m.url} alt={m.alt || ""} className="h-full w-full object-cover" loading="lazy" />
                </button>
                <div className="flex items-center justify-between gap-1 p-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-slate-700">{m.name || m.url.split("/").pop()}</p>
                    <p className="text-[10px] text-slate-400">
                      {size(m.size)} · {formatDate(m.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(new URL(m.url, window.location.origin).href);
                        toast("URL copied");
                      }}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-navy"
                      aria-label="Copy URL"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <ConfirmDelete
                      message="Delete this image? Products or pages still using it will show a broken image."
                      onConfirm={async () => {
                        await api(`/api/admin/media/${m._id}`, { method: "DELETE" });
                        reload();
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        <Pager page={data?.page} pages={data?.pages} total={data?.total} onChange={setPage} />
      </Card>
      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        title="Image details"
        footer={
          <>
            <Button variant="outline" onClick={() => setEdit(null)}>
              Close
            </Button>
            <Button onClick={saveAlt}>
              <Save className="h-4 w-4" /> Save
            </Button>
          </>
        }
      >
        {edit && (
          <div className="grid gap-5 sm:grid-cols-[200px_1fr]">
            <img src={edit.url} alt="" className="aspect-square w-full rounded-2xl object-cover" />
            <div className="space-y-4">
              <Field label="Name">
                <Input value={edit.name || ""} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
              </Field>
              <Field label="Default alt text" hint="Describes the image for Google & screen readers">
                <Input value={edit.alt || ""} onChange={(e) => setEdit({ ...edit, alt: e.target.value })} />
              </Field>
              <Field label="URL">
                <Input readOnly value={edit.url} onFocus={(e) => e.target.select()} />
              </Field>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
