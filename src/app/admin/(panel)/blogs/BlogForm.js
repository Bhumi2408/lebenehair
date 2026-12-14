"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Save } from "lucide-react";
import { api } from "@/components/admin/api";
import { Button, Card, ConfirmDelete, Field, Input, PageHeader, Select, Spinner, Textarea } from "@/components/admin/ui";
import { ImageField } from "@/components/admin/Media";
import RichEditor from "@/components/admin/RichEditor";
import SeoPanel from "@/components/admin/SeoPanel";
import { useToast } from "@/components/admin/Toast";
import { readingTime, slugify, stripHtml, truncate } from "@/lib/utils";

const EMPTY = { title: "", slug: "", excerpt: "", content: "", coverImage: "", coverImageAlt: "", category: "", tags: "", author: "LeBene Team", status: "published", publishedAt: "", seo: {} };

function toLocal(d) {
  if (!d) return "";
  const x = new Date(d);
  return new Date(x.getTime() - x.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export default function BlogForm({ id }) {
  const isNew = !id;
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = useState(isNew ? { ...EMPTY } : null);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isNew) return;
    api(`/api/admin/blogs/${id}`)
      .then(({ item }) => setForm({ ...EMPTY, ...item, tags: (item.tags || []).join(", "), publishedAt: toLocal(item.publishedAt), seo: item.seo || {} }))
      .catch((e) => {
        toast(e.message, "error");
        router.push("/admin/blogs");
      });
  }, [id, isNew, router, toast]);

  if (!form) return <Spinner />;
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }));

  async function save() {
    if (!form.title.trim()) return toast("Title is required", "error");
    setSaving(true);
    try {
      const body = { ...form, publishedAt: form.publishedAt ? new Date(form.publishedAt).toISOString() : new Date().toISOString() };
      delete body.views;
      if (isNew) {
        const { item } = await api("/api/admin/blogs", { method: "POST", body });
        toast("Post created");
        router.replace(`/admin/blogs/${item._id}`);
      } else {
        const { item } = await api(`/api/admin/blogs/${id}`, { method: "PUT", body });
        setForm((f) => ({ ...f, slug: item.slug }));
        toast("Post saved");
      }
    } catch (e) {
      toast(e.message, "error");
    }
    setSaving(false);
  }

  return (
    <>
      <PageHeader
        back="/admin/blogs"
        title={isNew ? "New Blog Post" : form.title || "Edit Post"}
        subtitle={`/blog/${form.slug || "post-url"} · ${readingTime(form.content)} min read`}
        actions={
          <>
            {!isNew && (
              <Button variant="outline" href={`/blog/${form.slug}`} target="_blank">
                <ExternalLink className="h-4 w-4" /> View
              </Button>
            )}
            <Button loading={saving} onClick={save}>
              <Save className="h-4 w-4" /> {isNew ? "Publish" : "Save"}
            </Button>
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-6">
          <Card>
            <div className="space-y-5">
              <Field label="Title" required>
                <Input
                  value={form.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setForm((f) => ({ ...f, title, slug: slugTouched ? f.slug : slugify(title) }));
                  }}
                  className="text-lg font-semibold"
                />
              </Field>
              <Field label="URL slug">
                <Input
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    set("slug")(slugify(e.target.value));
                  }}
                />
              </Field>
              <Field label="Excerpt" hint="Short summary shown on the blog list (and default meta description).">
                <Textarea rows={2} value={form.excerpt || ""} onChange={set("excerpt")} />
              </Field>
              <div>
                <span className="mb-1.5 block text-[13px] font-semibold text-slate-700">Content</span>
                <RichEditor value={form.content || ""} onChange={set("content")} minHeight={480} />
              </div>
            </div>
          </Card>
          <Card title="Search engine optimisation">
            <SeoPanel
              value={form.seo}
              onChange={set("seo")}
              fallbackTitle={form.title}
              fallbackDescription={form.excerpt || truncate(stripHtml(form.content || ""), 160)}
              path={`/blog/${form.slug}`}
            />
          </Card>
        </div>
        <div className="space-y-6 xl:sticky xl:top-24 xl:self-start">
          <Card title="Publish">
            <div className="space-y-4">
              <Field label="Status">
                <Select value={form.status} onChange={set("status")}>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </Select>
              </Field>
              <Field label="Post date" hint="Shown on the post and used for ordering. Empty = now.">
                <Input type="datetime-local" value={form.publishedAt} onChange={set("publishedAt")} />
              </Field>
              <Field label="Author">
                <Input value={form.author || ""} onChange={set("author")} />
              </Field>
              <Button loading={saving} onClick={save} className="w-full">
                <Save className="h-4 w-4" /> Save post
              </Button>
              {!isNew && (
                <div className="flex justify-center">
                  <ConfirmDelete
                    small={false}
                    label="Delete post"
                    onConfirm={async () => {
                      await api(`/api/admin/blogs/${id}`, { method: "DELETE" });
                      toast("Post deleted");
                      router.push("/admin/blogs");
                    }}
                  />
                </div>
              )}
            </div>
          </Card>
          <Card title="Cover image">
            <ImageField
              label=""
              value={form.coverImage}
              onChange={(url, libAlt) => setForm((f) => ({ ...f, coverImage: url, ...(libAlt && !f.coverImageAlt ? { coverImageAlt: libAlt } : {}) }))}
              alt={form.coverImageAlt || ""}
              onAltChange={set("coverImageAlt")}
              hint="1200×750 recommended. Also used when shared on social media." />
          </Card>
          <Card title="Organisation">
            <div className="space-y-4">
              <Field label="Category">
                <Input value={form.category || ""} onChange={set("category")} placeholder="Hair Care" />
              </Field>
              <Field label="Tags" hint="Comma separated">
                <Input value={form.tags} onChange={set("tags")} />
              </Field>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
