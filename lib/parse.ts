import type {
  ArticleImage,
  ArticleLink,
  Block,
  ParsedArticle,
  SectionInfo,
} from "./types";

const HTML_HINT = /<(p|h[1-6]|div|br|ul|ol|li|img|a|strong|em|figure|table)\b/i;

const ALLOWED_TAGS = new Set([
  "P", "BR", "H1", "H2", "H3", "H4", "H5", "H6",
  "UL", "OL", "LI", "STRONG", "B", "EM", "I", "U", "S", "DEL",
  "A", "IMG", "FIGURE", "FIGCAPTION", "BLOCKQUOTE",
  "TABLE", "THEAD", "TBODY", "TR", "TD", "TH", "HR",
  "SPAN", "DIV", "IFRAME",
]);

const ALLOWED_ATTRS = new Set([
  "href", "src", "alt", "title", "data-src",
  "colspan", "rowspan", "target", "rel",
]);

const DROP_TAGS =
  "script,style,noscript,template,meta,link,title,object,embed,form,input,button,select,textarea,nav,aside,footer";

const DROP_CLASSES = [
  '[class*="ez-toc"]',
  '[id*="ez-toc"]',
  '[class*="sharedaddy"]',
  '[class*="jp-relatedposts"]',
  '[class*="post-tags"]',
  '[class*="author-box"]',
  '[class*="share-"]',
  '[class*="social"]',
].join(",");

const JUNK_PARAGRAPHS = new Set([
  "daftar isi",
  "bagikan",
  "share",
  "share this",
  "advertisement",
  "iklan",
]);

export function countWords(text: string): number {
  return text
    .split(/\s+/)
    .filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
}

export function normalizeText(input: string | null | undefined): string {
  return (input ?? "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
}

function cleanDocument(doc: Document): void {
  doc.querySelectorAll(DROP_TAGS).forEach((el) => el.remove());
  try {
    doc.querySelectorAll(DROP_CLASSES).forEach((el) => el.remove());
  } catch {
    /* selector tidak didukung di lingkungan tertentu — abaikan */
  }
}

/**
 * Browser selalu punya <body>. Sebagian parser DOM di Node (linkedom)
 * mem-parse fragmen HTML tanpa <body>, jadi pakai documentElement sebagai cadangan.
 */
function documentRoot(doc: Document): Element {
  const body = doc.body as Element | null;
  if (body && body.childNodes.length > 0) return body;
  return (doc.documentElement ?? body) as Element;
}

/** Membersihkan HTML hasil paste agar aman dimasukkan ke editor. */
export function sanitizePastedHtml(html: string): string {
  if (typeof DOMParser === "undefined") return html;
  const doc = new DOMParser().parseFromString(html, "text/html");
  cleanDocument(doc);

  const elements = Array.from(doc.body.querySelectorAll("*"));
  for (const el of elements) {
    const tag = el.tagName.toUpperCase();
    if (!ALLOWED_TAGS.has(tag)) {
      const parent = el.parentNode;
      if (!parent) continue;
      while (el.firstChild) parent.insertBefore(el.firstChild, el);
      parent.removeChild(el);
      continue;
    }
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const value = attr.value ?? "";
      if (!ALLOWED_ATTRS.has(name) || /^\s*javascript:/i.test(value)) {
        el.removeAttribute(attr.name);
      }
    }
  }
  return documentRoot(doc).innerHTML;
}

interface CollectContext {
  blocks: Block[];
  title: string;
}

function imageSource(img: Element): string {
  for (const key of ["data-src", "data-lazy-src", "data-original", "src"]) {
    const value = (img.getAttribute(key) ?? "").trim();
    if (value && !value.startsWith("data:image/svg")) return value;
  }
  return "";
}

function videoSource(el: Element): string {
  const direct = (el.getAttribute("src") ?? el.getAttribute("data-src") ?? "").trim();
  if (direct) return direct;
  if (el.tagName.toUpperCase() === "VIDEO") {
    const source = el.querySelector("source[src]");
    return (source?.getAttribute("src") ?? "").trim();
  }
  return "";
}

function isVideoEmbedSource(src: string): boolean {
  const value = src.trim();
  if (!value) return false;
  const withScheme = value.startsWith("//") ? `https:${value}` : value;
  const url = standaloneUrl(withScheme);
  return url ? isVideoUrl(url) : false;
}

function addVideo(el: Element, ctx: CollectContext): void {
  const src = videoSource(el);
  if (el.tagName.toUpperCase() !== "VIDEO" && !isVideoEmbedSource(src)) return;
  ctx.blocks.push({
    kind: "video",
    text: src,
    href: src || undefined,
  });
}

function paragraphText(p: Element): string {
  const clone = p.cloneNode(true) as Element;
  clone
    .querySelectorAll("img,picture,figure,figcaption,script,style,iframe,video,button")
    .forEach((node) => node.remove());
  return normalizeText(clone.textContent);
}

function isFullyBold(p: Element): boolean {
  const bold = Array.from(p.querySelectorAll("b,strong"));
  if (!bold.length) return false;
  const boldText = normalizeText(bold.map((node) => node.textContent ?? "").join(" "));
  const fullText = normalizeText(p.textContent);
  return boldText.length > 0 && boldText === fullText;
}

function addImage(img: Element, ctx: CollectContext): void {
  const src = imageSource(img);
  if (!src) return;
  ctx.blocks.push({
    kind: "image",
    src,
    alt: normalizeText(img.getAttribute("alt")),
  });
}

function collectLinks(doc: Document): ArticleLink[] {
  const links: ArticleLink[] = [];
  documentRoot(doc).querySelectorAll("a[href]").forEach((anchor) => {
    const href = (anchor.getAttribute("href") ?? "").trim();
    if (!href || href.startsWith("#") || /^javascript:/i.test(href)) return;
    const text = normalizeText(anchor.textContent);
    if (!text) return;
    const heading = anchor.closest("h1,h2,h3,h4,h5,h6");
    links.push({
      href,
      text,
      inHeading: Boolean(heading),
      headingText: heading ? normalizeText(heading.textContent) : undefined,
    });
  });
  return links;
}

function buildStructure(blocks: Block[], title: string, videoCount: number, inferredHeadings: boolean): ParsedArticle {
  const sections: SectionInfo[] = [];
  const intro: string[] = [];
  const paragraphs: string[] = [];
  const images: ArticleImage[] = [];

  let current: SectionInfo | null = null;
  let currentH2: string | null = null;

  for (const block of blocks) {
    if (block.kind === "heading") {
      if (block.level === 1 || !block.text) continue;
      const level = block.level ?? 2;
      const section: SectionInfo = {
        heading: block.text,
        level,
        level2Parent: level === 2 ? block.text : currentH2,
        paragraphs: [],
        images: 0,
        href: block.href,
      };
      if (level === 2) currentH2 = block.text;
      current = section;
      sections.push(section);
      continue;
    }

    if (block.kind === "paragraph") {
      const text = block.text ?? "";
      if (!text) continue;
      paragraphs.push(text);
      if (current) current.paragraphs.push(text);
      else intro.push(text);
      continue;
    }

    if (block.kind === "image") {
      const underH2 = Boolean(current) && (current!.level === 2 || current!.level2Parent !== null);
      images.push({
        src: block.src ?? "",
        alt: block.alt ?? "",
        section: current?.heading ?? null,
        underH2,
      });
      if (current) current.images += 1;
    }
  }

  const wordCount = paragraphs.reduce((total, text) => total + countWords(text), 0);

  return {
    title,
    blocks,
    sections,
    intro,
    paragraphs,
    images,
    links: [],
    videoCount,
    wordCount,
    h2Count: sections.filter((section) => section.level === 2).length,
    h3Count: sections.filter((section) => section.level === 3).length,
    inferredHeadings,
  };
}

const INLINE_TAGS = new Set([
  "A", "ABBR", "B", "BDI", "BDO", "BR", "CITE", "CODE", "DATA", "DEL",
  "DFN", "EM", "FONT", "I", "INS", "KBD", "MARK", "Q", "S", "SAMP",
  "SMALL", "SPAN", "STRONG", "SUB", "SUP", "TIME", "U", "VAR", "WBR",
]);

const BLOCK_CONTENT_SELECTOR =
  "h1,h2,h3,h4,h5,h6,p,div,section,article,main,figure,figcaption,blockquote,ul,ol,li,table,pre,hr";

const CAPTION_PARAGRAPH_MIN_WORDS = 20;

function hasBlockContent(el: Element): boolean {
  return Boolean(el.querySelector(BLOCK_CONTENT_SELECTOR));
}

function inlineText(el: Element): string {
  const clone = el.cloneNode(true) as Element;
  clone
    .querySelectorAll("img,picture,figure,figcaption,script,style,iframe,video,button,svg")
    .forEach((node) => node.remove());
  return normalizeText(clone.textContent);
}

function collectMedia(el: Element, ctx: CollectContext): void {
  for (const img of Array.from(el.querySelectorAll("img"))) addImage(img, ctx);
  for (const frame of Array.from(el.querySelectorAll("iframe,video"))) addVideo(frame, ctx);
}

function addCaptionParagraph(el: Element, ctx: CollectContext): void {
  const text = paragraphText(el);
  if (!text || JUNK_PARAGRAPHS.has(text.toLowerCase())) return;
  if (!el.querySelector("a[href]") && countWords(text) < CAPTION_PARAGRAPH_MIN_WORDS) return;
  ctx.blocks.push({ kind: "paragraph", text });
}

function visitBlock(el: Element, ctx: CollectContext): void {
  const tag = el.tagName.toUpperCase();

  if (/^H[1-6]$/.test(tag)) {
    const level = Number(tag.slice(1));
    const text = normalizeText(el.textContent);
    if (!text) return;
    const anchor = el.querySelector("a[href]");
    const href = anchor ? (anchor.getAttribute("href") ?? undefined) : undefined;
    if (level === 1 && !ctx.title) ctx.title = text;
    ctx.blocks.push({ kind: "heading", level, text, href });
    return;
  }

  if (tag === "P") {
    for (const img of Array.from(el.querySelectorAll("img"))) addImage(img, ctx);
    for (const frame of Array.from(el.querySelectorAll("iframe,video"))) {
      addVideo(frame, ctx);
    }
    const text = paragraphText(el);
    if (text && !JUNK_PARAGRAPHS.has(text.toLowerCase())) {
      ctx.blocks.push({ kind: "paragraph", text, boldOnly: isFullyBold(el) });
    }
    return;
  }

  if (tag === "FIGCAPTION") {
    addCaptionParagraph(el, ctx);
    return;
  }

  if (tag === "IMG") {
    addImage(el, ctx);
    return;
  }

  if (tag === "IFRAME" || tag === "VIDEO") {
    addVideo(el, ctx);
    return;
  }

  if (tag === "UL" || tag === "OL" || tag === "TABLE") {
    ctx.blocks.push({ kind: "list", text: normalizeText(el.textContent) });
    return;
  }

  if (tag === "BLOCKQUOTE") {
    const text = normalizeText(el.textContent);
    if (text) ctx.blocks.push({ kind: "paragraph", text });
    return;
  }

  walk(el, ctx);
}

function walk(el: Element, ctx: CollectContext): void {
  let buffer = "";

  const flush = () => {
    const text = normalizeText(buffer);
    buffer = "";
    if (!text || JUNK_PARAGRAPHS.has(text.toLowerCase())) return;
    ctx.blocks.push({ kind: "paragraph", text });
  };

  for (const node of Array.from(el.childNodes)) {
    if (node.nodeType === 3) {
      buffer += node.textContent ?? "";
      continue;
    }
    if (node.nodeType !== 1) continue;
    const child = node as Element;
    const tag = child.tagName.toUpperCase();

    if (INLINE_TAGS.has(tag) && !hasBlockContent(child)) {
      collectMedia(child, ctx);
      buffer += ` ${inlineText(child)} `;
      continue;
    }

    flush();
    visitBlock(child, ctx);
  }

  flush();
}

const STANDALONE_URL =
  /^(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:[/?#][^\s]*)?$/i;

function standaloneUrl(text: string): URL | null {
  const value = normalizeText(text);
  if (!value || !STANDALONE_URL.test(value)) return null;
  const href = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(href);
    return /^https?:$/.test(url.protocol) ? url : null;
  } catch {
    return null;
  }
}

function isVideoUrl(url: URL): boolean {
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  const path = url.pathname.toLowerCase();
  if (host === "youtu.be") return path.length > 1;
  if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
    return (
      path === "/watch" ||
      path.startsWith("/embed/") ||
      path.startsWith("/shorts/") ||
      path.startsWith("/live/")
    );
  }
  return host === "vimeo.com" || host.endsWith(".vimeo.com");
}

function classifyBlock(block: Block): Block | null {
  if (block.kind === "image" || block.kind === "list") return block;
  const text = normalizeText(block.text);
  if (block.kind === "video") {
    if (!text) return block;
    const url = standaloneUrl(text);
    return { ...block, text, href: url?.href ?? block.href };
  }
  if (!text) return null;
  if (block.kind === "paragraph" || block.kind === "heading") {
    const url = standaloneUrl(text);
    if (url) {
      if (isVideoUrl(url)) {
        return { kind: "video", text, href: url.href };
      }
      return { kind: "linkMandiri", text, href: url.href };
    }
  }
  return { ...block, text };
}

function classifyBlocks(blocks: Block[]): Block[] {
  return blocks
    .map((block) => classifyBlock(block))
    .filter((block): block is Block => block !== null);
}

export function parseArticle(raw: string): ParsedArticle {
  if (typeof DOMParser === "undefined") {
    throw new Error("Parser artikel hanya dapat dijalankan di browser.");
  }

  const source = raw.trim();
  const html = HTML_HINT.test(source) ? source : markdownToHtml(source);
  const doc = new DOMParser().parseFromString(html, "text/html");
  cleanDocument(doc);

  const ctx: CollectContext = { blocks: [], title: "" };
  walk(documentRoot(doc), ctx);
  const blocks = classifyBlocks(ctx.blocks);

  let inferredHeadings = false;
  const hasRealHeading = blocks.some(
    (block) => block.kind === "heading" && (block.level === 2 || block.level === 3),
  );
  if (!hasRealHeading) {
    const boldBlocks = blocks.filter(
      (block) => block.kind === "paragraph" && block.boldOnly,
    );
    if (boldBlocks.length >= 2) {
      for (const block of boldBlocks) {
        block.kind = "heading";
        block.level = 2;
      }
      inferredHeadings = true;
    }
  }

  const videoCount = blocks.filter((block) => block.kind === "video").length;
  const parsed = buildStructure(blocks, ctx.title, videoCount, inferredHeadings);
  parsed.links = collectLinks(doc);
  return parsed;
}

/* ------------------------------------------------------------------ */
/* Konversi markdown / teks polos menjadi HTML                         */
/* ------------------------------------------------------------------ */

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function inline(value: string): string {
  let out = escapeHtml(value);
  out = out.replace(
    /!\[([^\]]*)\]\(([^)\s]+)\)/g,
    (_match, alt: string, src: string) => `<img src="${src}" alt="${alt}" />`,
  );
  out = out.replace(
    /\[([^\]]+)\]\(([^)\s]+)\)/g,
    (_match, text: string, href: string) => `<a href="${href}">${text}</a>`,
  );
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/__([^_]+)__/g, "<strong>$1</strong>");
  out = out.replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>");
  return out;
}

export function markdownToHtml(markdown: string): string {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  let buffer: string[] = [];
  let listOpen = false;

  const flushParagraph = () => {
    if (!buffer.length) return;
    out.push(`<p>${buffer.join(" ")}</p>`);
    buffer = [];
  };

  const closeList = () => {
    if (!listOpen) return;
    out.push("</ul>");
    listOpen = false;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      closeList();
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      flushParagraph();
      closeList();
      const level = heading[1].length;
      out.push(`<h${level}>${inline(heading[2])}</h${level}>`);
      continue;
    }

    const item = line.match(/^[-*+]\s+(.*)$/);
    if (item) {
      flushParagraph();
      if (!listOpen) {
        out.push("<ul>");
        listOpen = true;
      }
      out.push(`<li>${inline(item[1])}</li>`);
      continue;
    }

    if (standaloneUrl(line)) {
      flushParagraph();
      closeList();
      out.push(`<p>${inline(line)}</p>`);
      continue;
    }

    closeList();
    buffer.push(inline(line));
  }

  flushParagraph();
  closeList();
  return out.join("\n");
}
