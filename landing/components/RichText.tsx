import sanitizeHtml from "sanitize-html";

const clean = (html: string) =>
  sanitizeHtml(html, {
    allowedTags: ["p", "br", "strong", "b", "em", "i", "u", "s", "a", "ul", "ol", "li", "mark"],
    allowedAttributes: { a: ["href", "target", "rel"], p: ["style"] },
    allowedStyles: { p: { "text-align": [/^(left|right|center|justify)$/] } },
    allowedSchemes: ["http", "https", "mailto", "tel"],
  });

/** Descripción escrita en el editor del panel. El texto plano antiguo se muestra tal cual. */
export function RichText({ value, className = "" }: { value: string; className?: string }) {
  if (!/^\s*<[a-z]/i.test(value)) return <p className={className}>{value}</p>;
  return <div className={`rich ${className}`} dangerouslySetInnerHTML={{ __html: clean(value) }} />;
}
