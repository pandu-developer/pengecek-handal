import fs from "node:fs";
import path from "node:path";
import { DOMParser } from "linkedom";

interface Fixture {
  slug: string;
  title: string;
  url: string;
  expectedWords: number;
  tags: string[];
  categories: string[];
  html: string;
}

function loadFixture(slug: string): Fixture {
  const file = path.join(process.cwd(), "lib", "fixtures", `${slug}.json`);
  return JSON.parse(fs.readFileSync(file, "utf8")) as Fixture;
}

function line(text: string): void {
  console.log(text);
}

async function main() {
  (globalThis as Record<string, unknown>).DOMParser = DOMParser;

  const { parseArticle } = await import("../lib/parse");
  const { analyze } = await import("../lib/rules");
  const { buildReportText } = await import("../lib/report");

  const fixtures = [loadFixture("hand-sprayer"), loadFixture("komposter")];
  let failures = 0;

  line("=".repeat(70));
  line("VALIDASI MESIN PENGECEK TERHADAP ARTIKEL YANG SUDAH LOLOS STANDAR");
  line("=".repeat(70));

  for (const fixture of fixtures) {
    const parsed = parseArticle(fixture.html);
    const result = analyze(parsed, {
      tags: fixture.tags.join(", "),
      categories: fixture.categories,
      uploadedImages: [],
      featuredImageConfirmed: false,
    });

    const wordDiff = parsed.wordCount - fixture.expectedWords;
    const wordOk = Math.abs(wordDiff) <= 25;
    const statusOk = result.status === "Siap Terbit";
    const blockingOk = result.blockingFailed === 0;

    if (!wordOk || !statusOk || !blockingOk) failures += 1;

    line("");
    line(`ARTIKEL : ${fixture.title}`);
    line(`URL     : ${fixture.url}`);
    line(`Kata    : ${parsed.wordCount} (harapan ±${fixture.expectedWords}, selisih ${wordDiff > 0 ? "+" : ""}${wordDiff}) ${wordOk ? "OK" : "GAGAL"}`);
    line(`Struktur: ${parsed.h2Count} H2, ${parsed.h3Count} H3, ${parsed.sections.length} section`);
    line(`Gambar  : ${parsed.images.length}`);
    line(`Skor    : ${result.score}/100 — ${result.status} ${statusOk ? "OK" : "GAGAL"}`);
    line(`Wajib   : ${result.blockingFailed} poin wajib gagal ${blockingOk ? "OK" : "GAGAL"}`);
    line("-".repeat(70));
    for (const rule of result.rules) {
      const icon = rule.status === "ok" ? "OK  " : rule.status === "warn" ? "WARN" : rule.status === "fail" ? "FAIL" : "INFO";
      line(`[${icon}] ${String(rule.no).padStart(2, "0")}. ${rule.title} — ${rule.summary}`);
    }
  }

  line("");
  line("=".repeat(70));
  line("UJI REGRESI: teks CTA di wadah selain <p> harus tetap terbaca.");
  const ctaBody =
    'Jika usaha Anda membutuhkan alat press, kunjungi <a href="https://www.rumahmesin.com/produk/alat-press-sampah-plastik/">Rumah Mesin</a> untuk konsultasi harga dan konfigurasi mesin.';
  const ctaHead =
    '<h2>Kesimpulan</h2><p>Ringkasan kesimpulan.</p><h3><a href="https://www.rumahmesin.com/produk/alat-press-sampah-plastik/">Rekomendasi Alat Press Sampah Plastik</a></h3>';
  const regressionCases: { name: string; html: string }[] = [
    {
      name: "figure + figcaption",
      html: `<div>${ctaHead}<figure><img src="https://x/a.jpg" alt="mesin" /><figcaption>${ctaBody}</figcaption></figure></div>`,
    },
    {
      name: "div tanpa <p>",
      html: `<div>${ctaHead}<picture><img src="https://x/a.jpg" alt="mesin" /></picture><div class="cta">${ctaBody}</div></div>`,
    },
    {
      name: "span tanpa <p>",
      html: `<div>${ctaHead}<p><img src="https://x/a.jpg" alt="mesin" /></p><span>${ctaBody}</span></div>`,
    },
  ];
  for (const regression of regressionCases) {
    const parsed = parseArticle(regression.html);
    const ctaSection = parsed.sections.find((section) => /^rekomendasi/i.test(section.heading));
    const ok = Boolean(ctaSection) && ctaSection!.paragraphs.length === 1 && ctaSection!.images === 1;
    if (!ok) failures += 1;
    line(
      `${regression.name.padEnd(22)}: ${ctaSection?.paragraphs.length ?? 0} paragraf, ${ctaSection?.images ?? 0} gambar ${ok ? "OK" : "GAGAL"}`,
    );
  }

  line("");
  line("=".repeat(70));
  line("UJI NEGATIF: artikel yang sama dengan heading CTA dihapus harus TIDAK lolos.");
  const broken = { ...fixtures[0], html: fixtures[0].html.replace(/<h3\b[^>]*>(?:(?!<\/h3>)[\s\S])*?Rekomendasi(?:(?!<\/h3>)[\s\S])*?<\/h3>/i, "") };
  const brokenParsed = parseArticle(broken.html);
  const brokenResult = analyze(brokenParsed, {
    tags: broken.tags.join(", "),
    categories: broken.categories,
    uploadedImages: [],
    featuredImageConfirmed: false,
  });
  const brokenOk = brokenResult.status !== "Siap Terbit" && brokenResult.blockingFailed > 0;
  if (!brokenOk) failures += 1;
  line(`Status  : ${brokenResult.status} (${brokenResult.score}/100), poin wajib gagal: ${brokenResult.blockingFailed} ${brokenOk ? "OK" : "GAGAL"}`);

  line("");
  if (failures === 0) {
    line("SEMUA VALIDASI LULUS ✅");
    line("");
    line("Contoh laporan yang dihasilkan aplikasi:");
    line("");
    line(buildReportText(analyze(parseArticle(fixtures[0].html), {
      tags: fixtures[0].tags.join(", "),
      categories: fixtures[0].categories,
      uploadedImages: [],
      featuredImageConfirmed: false,
    })).split("\n").slice(0, 30).join("\n"));
  } else {
    line(`ADA ${failures} VALIDASI GAGAL ❌`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
