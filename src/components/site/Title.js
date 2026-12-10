import { sanitizeHtml } from "@/lib/utils";

/** Section heading that supports <em> highlights from admin (rendered pink, italic & underlined). */
export default function Title({ html = "", as: Tag = "h2", italic = false, className = "" }) {
  return <Tag className={`lb-title ${italic ? "italic" : ""} ${className}`} dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }} />;
}
