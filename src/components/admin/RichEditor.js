"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bold,
  Code2,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
  RemoveFormatting,
  Underline,
  Undo2,
  Redo2,
} from "lucide-react";
import { MediaLibrary } from "./Media";

/**
 * Lightweight WYSIWYG editor (no external deps). Produces clean HTML.
 * Includes an HTML source mode for full control.
 */
const TOOLS = [
  { icon: Pilcrow, title: "Paragraph", cmd: "formatBlock", arg: "<p>" },
  { icon: Heading2, title: "Heading 2", cmd: "formatBlock", arg: "<h2>" },
  { icon: Heading3, title: "Heading 3", cmd: "formatBlock", arg: "<h3>" },
  "|",
  { icon: Bold, title: "Bold", cmd: "bold" },
  { icon: Italic, title: "Italic", cmd: "italic" },
  { icon: Underline, title: "Underline", cmd: "underline" },
  "|",
  { icon: List, title: "Bullet list", cmd: "insertUnorderedList" },
  { icon: ListOrdered, title: "Numbered list", cmd: "insertOrderedList" },
  { icon: Quote, title: "Quote", cmd: "formatBlock", arg: "<blockquote>" },
  { icon: Minus, title: "Divider", cmd: "insertHorizontalRule" },
  "|",
  { icon: Link2, title: "Link", special: "link" },
  { icon: ImagePlus, title: "Image", special: "image" },
  { icon: RemoveFormatting, title: "Clear formatting", cmd: "removeFormat" },
  "|",
  { icon: Undo2, title: "Undo", cmd: "undo" },
  { icon: Redo2, title: "Redo", cmd: "redo" },
];

export default function RichEditor({ value = "", onChange, placeholder = "Start writing…", minHeight = 280 }) {
  const ref = useRef(null);
  const [source, setSource] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const savedRange = useRef(null);

  useEffect(() => {
    if (ref.current && !source && ref.current.innerHTML !== value) ref.current.innerHTML = value || "";
  }, [value, source]);

  const emit = () => onChange(ref.current?.innerHTML || "");
  const exec = (cmd, arg) => {
    ref.current?.focus();
    document.execCommand(cmd, false, arg);
    emit();
  };
  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel?.rangeCount) savedRange.current = sel.getRangeAt(0);
  };
  const restoreSelection = () => {
    const sel = window.getSelection();
    if (savedRange.current && sel) {
      sel.removeAllRanges();
      sel.addRange(savedRange.current);
    }
  };

  function runTool(t) {
    if (t.special === "link") {
      const url = prompt("Link URL (e.g. /shop or https://…)");
      if (url) exec("createLink", url);
    } else if (t.special === "image") {
      saveSelection();
      setMediaOpen(true);
    } else exec(t.cmd, t.arg);
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white focus-within:border-navy focus-within:ring-4 focus-within:ring-navy/10">
      <div className="flex flex-wrap items-center gap-0.5 border-b border-slate-100 bg-slate-50/80 px-2 py-1.5">
        {TOOLS.map((t, i) =>
          t === "|" ? (
            <span key={i} className="mx-1 h-5 w-px bg-slate-200" />
          ) : (
            <button
              key={i}
              type="button"
              title={t.title}
              disabled={source}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => runTool(t)}
              className="rounded-lg p-2 text-slate-600 transition hover:bg-white hover:text-navy disabled:opacity-30"
            >
              <t.icon className="h-4 w-4" />
            </button>
          )
        )}
        <button
          type="button"
          onClick={() => setSource((s) => !s)}
          className={`ml-auto flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${source ? "bg-navy text-white" : "text-slate-600 hover:bg-white"}`}
        >
          <Code2 className="h-4 w-4" /> HTML
        </button>
      </div>
      {source ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="block w-full p-4 font-mono text-xs text-slate-700 outline-none"
          style={{ minHeight }}
          spellCheck={false}
        />
      ) : (
        <div
          ref={ref}
          contentEditable
          suppressContentEditableWarning
          data-placeholder={placeholder}
          onInput={emit}
          onBlur={emit}
          onDoubleClick={(e) => {
            // Double-click an image to change its alt text.
            if (e.target.tagName !== "IMG") return;
            const alt = prompt("Image alt text (describe the image for SEO)", e.target.getAttribute("alt") || "");
            if (alt === null) return;
            e.target.setAttribute("alt", alt);
            emit();
          }}
          className="rte prose-content max-w-none p-5 outline-none"
          style={{ minHeight }}
        />
      )}
      {!source && <p className="border-t border-slate-100 px-4 py-1.5 text-[11px] text-slate-400">Tip: double-click an image to edit its alt text.</p>}
      <MediaLibrary
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        onSelect={(url, libAlt) => {
          ref.current?.focus();
          restoreSelection();
          const alt = prompt("Image alt text (describe the image for SEO)", libAlt || "") || "";
          const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
          document.execCommand("insertHTML", false, `<img src="${esc(url)}" alt="${esc(alt)}" />`);
          emit();
        }}
      />
    </div>
  );
}
