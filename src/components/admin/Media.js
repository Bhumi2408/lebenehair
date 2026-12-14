"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Images, Loader2, Upload, X } from "lucide-react";
import { uploadFiles, useApi } from "./api";
import { Button, Modal, Spinner } from "./ui";
import { useToast } from "./Toast";

/* eslint-disable @next/next/no-img-element */

export function MediaLibrary({ open, onClose, onSelect, multiple = false }) {
  const { data, loading, reload } = useApi(open ? "/api/admin/media?limit=200" : null);
  const [selected, setSelected] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [url, setUrl] = useState("");
  const inputRef = useRef(null);
  const toast = useToast();

  async function onFiles(files) {
    if (!files?.length) return;
    setUploading(true);
    try {
      const saved = await uploadFiles([...files]);
      toast(`${saved.length} image(s) uploaded`);
      await reload();
      setSelected((s) => (multiple ? [...s, ...saved.map((f) => f.url)] : [saved[0].url]));
    } catch (e) {
      toast(e.message, "error");
    }
    setUploading(false);
  }

  const altOf = Object.fromEntries((data?.items || []).map((m) => [m.url, m.alt || ""]));
  const toggle = (u) =>
    setSelected((s) => (multiple ? (s.includes(u) ? s.filter((x) => x !== u) : [...s, u]) : [u]));

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Media Library"
      size="max-w-4xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={!selected.length}
            onClick={() => {
              const alts = selected.map((u) => altOf[u] || "");
              onSelect(multiple ? selected : selected[0], multiple ? alts : alts[0]);
              setSelected([]);
              onClose();
            }}
          >
            Use {selected.length > 1 ? `${selected.length} images` : "image"}
          </Button>
        </>
      }
    >
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          onFiles(e.dataTransfer.files);
        }}
        className="mb-5 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-6 text-center"
      >
        {uploading ? <Loader2 className="h-7 w-7 animate-spin text-pink" /> : <Upload className="h-7 w-7 text-slate-400" />}
        <p className="mt-2 text-sm text-slate-600">Drag & drop images here or</p>
        <Button variant="pink" size="sm" className="mt-2" onClick={() => inputRef.current?.click()}>
          Browse files
        </Button>
        <input ref={inputRef} type="file" accept="image/*" multiple={multiple} hidden onChange={(e) => onFiles(e.target.files)} />
        <p className="mt-2 text-xs text-slate-400">JPG, PNG, WEBP, AVIF up to 8MB. Tip: use descriptive file names for better image SEO.</p>
      </div>
      <div className="mb-5 flex gap-2">
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="…or paste an image URL / path (e.g. /c1-1.jpg)"
          className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-navy"
        />
        <Button
          variant="outline"
          onClick={() => {
            if (!url.trim()) return;
            onSelect(multiple ? [url.trim()] : url.trim(), multiple ? [""] : "");
            setUrl("");
            onClose();
          }}
        >
          Use URL
        </Button>
      </div>
      {loading ? (
        <Spinner />
      ) : (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {(data?.items || []).map((m) => (
            <button
              key={m._id}
              type="button"
              onClick={() => toggle(m.url)}
              className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-slate-50 transition ${
                selected.includes(m.url) ? "border-pink ring-4 ring-pink/20" : "border-transparent hover:border-slate-300"
              }`}
            >
              <img src={m.url} alt={m.name || ""} className="h-full w-full object-cover" loading="lazy" />
              {selected.includes(m.url) && (
                <span className="absolute top-1.5 right-1.5 grid h-6 w-6 place-items-center rounded-full bg-pink text-xs font-bold text-white">
                  {multiple ? selected.indexOf(m.url) + 1 : "✓"}
                </span>
              )}
            </button>
          ))}
          {!data?.items?.length && <p className="col-span-full py-8 text-center text-sm text-slate-400">No uploads yet.</p>}
        </div>
      )}
    </Modal>
  );
}

/**
 * Single image field. Pass alt + onAltChange to show an "Alt text" box under the image
 * onChange(url, libraryAlt) also receives the image's default alt text from the Media Library,
 * so callers can pre-fill an empty alt box in the same update.
 */
export function ImageField({ value, onChange, label = "Image", aspect = "aspect-video", hint, alt, onAltChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      {label && <span className="mb-1.5 block text-[13px] font-semibold text-slate-700">{label}</span>}
      {value ? (
        <div className={`group relative ${aspect} overflow-hidden rounded-2xl border border-slate-200 bg-slate-50`}>
          <img src={value} alt={alt || ""} className="h-full w-full object-cover" />
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-navy-deep/60 opacity-0 transition group-hover:opacity-100">
            <Button size="sm" variant="outline" onClick={() => setOpen(true)} type="button">
              Change
            </Button>
            <Button size="sm" variant="danger" onClick={() => onChange("")} type="button">
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`flex w-full ${aspect} flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 text-slate-400 transition hover:border-pink hover:text-pink`}
        >
          <ImagePlus className="h-7 w-7" />
          <span className="mt-1 text-xs font-semibold">Select image</span>
        </button>
      )}
      {onAltChange && value && (
        <input
          value={alt || ""}
          onChange={(e) => onAltChange(e.target.value)}
          placeholder="Alt text – describe the image (SEO)"
          aria-label={`${label || "Image"} alt text`}
          className="mt-2 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-navy"
        />
      )}
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
      <MediaLibrary
        open={open}
        onClose={() => setOpen(false)}
        onSelect={onChange}
      />
    </div>
  );
}

/** Multiple images with alt text & ordering: value = [{url, alt}] */
export function ImagesField({ value = [], onChange, altPlaceholder = "Alt text – describe the image (SEO)" }) {
  const [open, setOpen] = useState(false);
  const move = (i, d) => {
    const arr = [...value];
    const j = i + d;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    onChange(arr);
  };
  return (
    <div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {value.map((img, i) => (
          <div key={img.url + i} className="rounded-2xl border border-slate-200 bg-white p-2">
            <div className="relative aspect-square overflow-hidden rounded-xl bg-slate-50">
              <img src={img.url} alt={img.alt || ""} className="h-full w-full object-cover" />
              {i === 0 && <span className="absolute top-2 left-2 rounded-full bg-pink px-2 py-0.5 text-[10px] font-bold text-white">MAIN</span>}
              <button
                type="button"
                onClick={() => onChange(value.filter((_, k) => k !== i))}
                className="absolute top-2 right-2 grid h-7 w-7 place-items-center rounded-full bg-white/90 text-red-500 shadow hover:bg-red-500 hover:text-white"
                aria-label="Remove image"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              value={img.alt || ""}
              onChange={(e) => onChange(value.map((x, k) => (k === i ? { ...x, alt: e.target.value } : x)))}
              placeholder={altPlaceholder}
              className="mt-2 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs outline-none focus:border-navy"
            />
            <div className="mt-1.5 flex justify-between">
              <button type="button" onClick={() => move(i, -1)} className="rounded p-1 text-slate-400 hover:text-navy" aria-label="Move left">
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => move(i, 1)} className="rounded p-1 text-slate-400 hover:text-navy" aria-label="Move right">
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex aspect-square flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 text-slate-400 transition hover:border-pink hover:text-pink"
        >
          <Images className="h-8 w-8" />
          <span className="mt-1 text-xs font-semibold">Add images</span>
        </button>
      </div>
      <MediaLibrary
        open={open}
        multiple
        onClose={() => setOpen(false)}
        onSelect={(urls, alts = []) => onChange([...value, ...urls.map((url, i) => ({ url, alt: alts[i] || "" }))])}
      />
    </div>
  );
}
