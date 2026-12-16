import { HOMEPAGE, RUMAH_MESIN_DOMAIN } from "./config";

const escapedDomain = RUMAH_MESIN_DOMAIN.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const RM_HOST = new RegExp(`(^|\\.)${escapedDomain}$`, "i");

export function resolveUrl(href: string): URL | null {
  try {
    return new URL(href, HOMEPAGE);
  } catch {
    return null;
  }
}

export function isRumahMesinLink(href: string): boolean {
  if (!href || href.startsWith("#")) return false;
  const url = resolveUrl(href);
  if (!url) return false;
  return RM_HOST.test(url.hostname);
}

export function isHomepageRumahMesin(href: string): boolean {
  const url = resolveUrl(href);
  if (!url) return false;
  if (!RM_HOST.test(url.hostname)) return false;
  return url.pathname === "/" || url.pathname === "";
}

export function abstractTagList(input: string): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const raw of input.split(/[,\n;]+/)) {
    const tag = raw.trim().replace(/\s+/g, " ");
    if (!tag) continue;
    const key = tag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    tags.push(tag);
  }
  return tags;
}

export function truncate(text: string, max = 90): string {
  return text.length <= max ? text : `${text.slice(0, max - 1)}…`;
}

export function isWithinInclusive(value: number, min: number, max?: number): boolean {
  return value >= min && (max === undefined || value <= max);
}

/** Perkiraan jumlah baris paragraf dari panjang karakter. */
export function paragraphLines(text: string, charsPerLine: number): number {
  return text.length / charsPerLine;
}
