const ALLOWED_TAGS = new Set([
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "P",
  "UL",
  "OL",
  "LI",
  "STRONG",
  "EM",
  "A",
  "IMG",
  "BR",
  "FIGURE",
  "FIGCAPTION",
]);

const DROP_TAGS =
  "script,style,noscript,template,iframe,object,embed,form,input,button,select,textarea,meta,link,title";

const ALLOWED_ATTRS: Record<string, Set<string>> = {
  A: new Set(["href", "title"]),
  IMG: new Set(["src", "alt", "title"]),
};

function documentRoot(doc: Document): Element {
  const body = doc.body as Element | null;
  if (body && body.childNodes.length > 0) return body;
  return (doc.documentElement ?? body) as Element;
}

function safeHref(value: string): string | null {
  const href = value.trim();
  if (!href) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(href)) {
    return /^(https?|mailto|tel):/i.test(href) ? href : null;
  }
  return href;
}

function safeImageSrc(value: string): string | null {
  const src = value.trim();
  if (!src) return null;
  if (/^data:/i.test(src)) {
    return /^data:image\/(png|jpe?g|gif|webp|avif)[;,]/i.test(src) ? src : null;
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(src)) {
    return /^https?:/i.test(src) ? src : null;
  }
  return src;
}

export function safeUrl(
  value: string | null | undefined,
  kind: "href" | "src",
): string | null {
  if (!value) return null;
  return kind === "href" ? safeHref(value) : safeImageSrc(value);
}

/**
 * Membersihkan HTML naskah sebelum ditampilkan. Hanya tag aman yang dipertahankan;
 * skrip, gaya, atribut event, dan URL berbahaya dibuang.
 */
export function sanitizeNaskahHtml(html: string): string {
  if (typeof DOMParser === "undefined") return "";
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll(DROP_TAGS).forEach((el) => el.remove());

  const root = documentRoot(doc);
  for (const el of Array.from(root.querySelectorAll("*"))) {
    const tag = el.tagName.toUpperCase();
    if (!ALLOWED_TAGS.has(tag)) {
      const parent = el.parentNode;
      if (!parent) continue;
      while (el.firstChild) parent.insertBefore(el.firstChild, el);
      parent.removeChild(el);
      continue;
    }

    const allowed = ALLOWED_ATTRS[tag] ?? new Set<string>();
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      if (!allowed.has(name)) {
        el.removeAttribute(attr.name);
        continue;
      }
      if (name === "href" || name === "src") {
        const safe = safeUrl(attr.value, name === "href" ? "href" : "src");
        if (!safe) el.removeAttribute(attr.name);
        else el.setAttribute(attr.name, safe);
      }
    }
  }

  return root.innerHTML;
}
