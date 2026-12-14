"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import { api } from "./api";
import { Button, Field, Input, Select, Textarea, Toggle } from "./ui";
import { ImageField } from "./Media";
import { useToast } from "./Toast";

/** Immutable set by dotted path: setIn(obj, "why.features.0.title", "x") */
export function setIn(obj, path, value) {
  const keys = Array.isArray(path) ? path : String(path).split(".");
  if (!keys.length) return value;
  const [k, ...rest] = keys;
  const base = Array.isArray(obj) ? [...obj] : { ...(obj || {}) };
  base[k] = rest.length ? setIn(obj?.[k], rest, value) : value;
  return base;
}

/** Copy of an array (or array-like object) with index i set to v. */
export function withAt(list, i, v) {
  const out = toArray(list);
  while (out.length < i) out.push("");
  out[i] = v;
  return out;
}

export function toArray(v) {
  if (Array.isArray(v)) return [...v];
  if (v && typeof v === "object") return Object.keys(v).reduce((a, k) => ((a[Number(k)] = v[k]), a), []);
  return [];
}

export function getIn(obj, path) {
  return String(path)
    .split(".")
    .reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

/** Loads & saves one settings document (general, seo, payment, shipping, home, about, shop). */
export function useSettings(key) {
  const toast = useToast();
  const [value, setValue] = useState(null);
  const [extra, setExtra] = useState({});
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    api(`/api/admin/settings/${key}`)
      .then((d) => {
        if (!alive) return;
        setValue(d.value);
        setExtra({ env: d.env });
      })
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [key]);

  const set = useCallback((path, v) => {
    setValue((cur) => setIn(cur, path, v?.target ? (v.target.type === "checkbox" ? v.target.checked : v.target.value) : v));
    setDirty(true);
  }, []);

  const save = useCallback(async () => {
    setSaving(true);
    try {
      await api(`/api/admin/settings/${key}`, { method: "PUT", body: { value } });
      setDirty(false);
      toast("Saved – changes are live on the website");
    } catch (e) {
      toast(e.message, "error");
    }
    setSaving(false);
  }, [key, value, toast]);

  return { value, set, save, saving, dirty, error, ...extra };
}

/** Bind helpers so forms stay short: const b = bind(s); <Input {...b.input("why.heading")} /> */
export function bind(s) {
  return {
    input: (path) => ({ value: getIn(s.value, path) ?? "", onChange: (e) => s.set(path, e.target.value) }),
    number: (path) => ({ type: "number", value: getIn(s.value, path) ?? "", onChange: (e) => s.set(path, e.target.value === "" ? "" : Number(e.target.value)) }),
    toggle: (path) => ({ checked: !!getIn(s.value, path), onChange: (v) => s.set(path, v) }),
    // Alt text is stored next to the image as "<path>Alt" (e.g. why.image → why.imageAlt).
    image: (path, { alt = true } = {}) => ({
      value: getIn(s.value, path) || "",
      onChange: (v, libAlt) => {
        s.set(path, v);
        if (alt && libAlt && !getIn(s.value, `${path}Alt`)) s.set(`${path}Alt`, libAlt);
      },
      ...(alt ? { alt: getIn(s.value, `${path}Alt`) || "", onAltChange: (v) => s.set(`${path}Alt`, v) } : {}),
    }),
  };
}

export function SaveBar({ s, label = "Save changes" }) {
  return (
    <div className="sticky bottom-0 z-20 -mx-4 mt-8 flex items-center justify-end gap-4 border-t border-slate-200 bg-white/90 px-4 py-4 backdrop-blur sm:-mx-8 sm:px-8">
      {s.dirty && <span className="text-sm font-medium text-amber-600">You have unsaved changes</span>}
      <Button loading={s.saving} onClick={s.save}>
        <Save className="h-4 w-4" /> {label}
      </Button>
    </div>
  );
}

function Mover({ i, n, onMove, onRemove }) {
  return (
    <div className="flex shrink-0 gap-1">
      <button type="button" disabled={i === 0} onClick={() => onMove(i, -1)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-30" aria-label="Move up">
        <ArrowUp className="h-4 w-4" />
      </button>
      <button type="button" disabled={i === n - 1} onClick={() => onMove(i, 1)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-30" aria-label="Move down">
        <ArrowDown className="h-4 w-4" />
      </button>
      <button type="button" onClick={() => onRemove(i)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500" aria-label="Remove">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

function moveItem(arr, i, d) {
  const out = [...arr];
  const j = i + d;
  if (j < 0 || j >= out.length) return out;
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

/** Editable list of strings. */
export function StringList({ value = [], onChange, placeholder = "", addLabel = "Add item", textarea = false }) {
  const list = Array.isArray(value) ? value : [];
  return (
    <div className="space-y-2">
      {list.map((v, i) => (
        <div key={i} className="flex items-start gap-2">
          {textarea ? (
            <Textarea rows={3} value={v} placeholder={placeholder} onChange={(e) => onChange(list.map((x, j) => (j === i ? e.target.value : x)))} />
          ) : (
            <Input value={v} placeholder={placeholder} onChange={(e) => onChange(list.map((x, j) => (j === i ? e.target.value : x)))} />
          )}
          <Mover i={i} n={list.length} onMove={(a, d) => onChange(moveItem(list, a, d))} onRemove={(a) => onChange(list.filter((_, j) => j !== a))} />
        </div>
      ))}
      <Button type="button" size="sm" variant="outline" onClick={() => onChange([...list, ""])}>
        <Plus className="h-3.5 w-3.5" /> {addLabel}
      </Button>
    </div>
  );
}

/**
 * Editable list of objects.
 * fields: [{ key, label, type: "text"|"textarea"|"image"|"number"|"select"|"toggle"|"datetime", options, span, placeholder, hint }]
 * Image fields also get an alt text box saved as "<key>Alt" (set alt: false to turn it off).
 */
export function ObjectList({ value = [], onChange, fields, newItem = {}, addLabel = "Add item", title = (_, i) => `Item ${i + 1}`, cols = 2 }) {
  const list = Array.isArray(value) ? value : [];
  const upd = (i, k, v) => onChange(list.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  return (
    <div className="space-y-4">
      {list.map((item, i) => (
        <div key={i} className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="truncate text-sm font-bold text-navy-deep">{title(item, i)}</p>
            <Mover i={i} n={list.length} onMove={(a, d) => onChange(moveItem(list, a, d))} onRemove={(a) => onChange(list.filter((_, j) => j !== a))} />
          </div>
          <div className={`grid gap-4 ${cols === 2 ? "sm:grid-cols-2" : cols === 3 ? "sm:grid-cols-3" : ""}`}>
            {fields.map((f) => {
              const v = item?.[f.key];
              const span = f.span === "full" ? (cols === 3 ? "sm:col-span-3" : "sm:col-span-2") : "";
              if (f.type === "image")
                return (
                  <div key={f.key} className={span}>
                    <ImageField
                      label={f.label}
                      value={v || ""}
                      onChange={(x, libAlt) =>
                        onChange(
                          list.map((it, j) =>
                            j === i ? { ...it, [f.key]: x, ...(f.alt !== false && libAlt && !it?.[`${f.key}Alt`] ? { [`${f.key}Alt`]: libAlt } : {}) } : it
                          )
                        )
                      }
                      aspect={f.aspect || "aspect-video"}
                      hint={f.hint}
                      {...(f.alt === false ? {} : { alt: item?.[`${f.key}Alt`] || "", onAltChange: (x) => upd(i, `${f.key}Alt`, x) })}
                    />
                  </div>
                );
              if (f.type === "toggle")
                return (
                  <div key={f.key} className={`${span} flex items-end`}>
                    <Toggle checked={!!v} onChange={(x) => upd(i, f.key, x)} label={f.label} />
                  </div>
                );
              return (
                <Field key={f.key} label={f.label} hint={f.hint} className={span}>
                  {f.type === "textarea" ? (
                    <Textarea rows={f.rows || 3} value={v ?? ""} placeholder={f.placeholder} onChange={(e) => upd(i, f.key, e.target.value)} />
                  ) : f.type === "select" ? (
                    <Select value={v ?? ""} onChange={(e) => upd(i, f.key, e.target.value)}>
                      {f.options.map((o) => (
                        <option key={o.value ?? o} value={o.value ?? o}>
                          {o.label ?? o}
                        </option>
                      ))}
                    </Select>
                  ) : (
                    <Input
                      type={f.type === "number" ? "number" : "text"}
                      value={v ?? ""}
                      placeholder={f.placeholder}
                      onChange={(e) => upd(i, f.key, f.type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)}
                    />
                  )}
                </Field>
              );
            })}
          </div>
        </div>
      ))}
      <Button type="button" size="sm" variant="outline" onClick={() => onChange([...list, { ...newItem }])}>
        <Plus className="h-3.5 w-3.5" /> {addLabel}
      </Button>
    </div>
  );
}

/** Small helper text explaining <em> highlighting in headings. */
export const EM_HINT = "Wrap a word in <em>…</em> to show it pink, italic & underlined – e.g. Top <em>Personalized</em> Products";
