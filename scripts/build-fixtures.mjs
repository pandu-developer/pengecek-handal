/**
 * Mengambil isi artikel contoh (yang sudah lolos standar) langsung dari
 * rumahmesin.com, lalu menyimpannya sebagai fixture JSON di lib/fixtures/.
 *
 * Jalankan: npm run fixtures
 */
import fs from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "lib", "fixtures");

const ARTICLES = [
  {
    slug: "hand-sprayer",
    url: "https://www.rumahmesin.com/cara-memilih-hand-sprayer/",
    expectedWords: 1386,
  },
  {
    slug: "komposter",
    url: "https://www.rumahmesin.com/jenis-jenis-komposter-yang-perlu-kamu-ketahui/",
    expectedWords: 1394,
  },
];

function extractEntryContent(html) {
  const startMatch = html.match(/<div[^>]*class="[^"]*entry-content[^"]*"/i);
  if (!startMatch) throw new Error("Blok .entry-content tidak ditemukan");

  const start = startMatch.index;
  const markers = [
    "sharedaddy",
    "jp-relatedposts",
    "post-tags",
    "author-box",
    "</article>",
    'id="comments"',
    'class="comments',
  ];

  let end = Math.min(html.length, start + 60000);
  for (const marker of markers) {
    const index = html.indexOf(marker, start + 100);
    if (index > start && index < end) end = index;
  }
  return html.slice(start, end);
}

function uniq(values) {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });

  for (const article of ARTICLES) {
    process.stdout.write(`Mengambil ${article.url} ... `);
    const response = await fetch(article.url, {
      headers: { "user-agent": "Mozilla/5.0 (compatible; PengecekArtikel/1.0)" },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const html = await response.text();

    const body = extractEntryContent(html);
    const title = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "")
      .replace(/<[^>]+>/g, "")
      .trim();

    const tags = uniq(
      [...html.matchAll(/<a[^>]*rel="tag"[^>]*>([\s\S]*?)<\/a>/gi)].map((match) =>
        match[1].replace(/<[^>]+>/g, ""),
      ),
    );
    const categories = uniq(
      [...html.matchAll(/<a[^>]*rel="category tag"[^>]*>([\s\S]*?)<\/a>/gi)].map((match) =>
        match[1].replace(/<[^>]+>/g, ""),
      ),
    );

    const payload = {
      slug: article.slug,
      title,
      url: article.url,
      expectedWords: article.expectedWords,
      tags,
      categories,
      html: body,
    };

    const file = path.join(OUT_DIR, `${article.slug}.json`);
    await fs.writeFile(file, JSON.stringify(payload, null, 2), "utf8");
    console.log(`OK (${tags.length} tag, ${categories.length} kategori, ${Math.round(body.length / 1024)} KB)`);
  }

  console.log("\nFixture selesai dibuat di lib/fixtures/");
}

main().catch((error) => {
  console.error("\nGagal membuat fixture:", error.message);
  process.exit(1);
});
