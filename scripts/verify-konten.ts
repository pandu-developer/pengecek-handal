import { DOMParser } from "linkedom";

function line(text: string): void {
  console.log(text);
}

const PARAGRAF =
  "Mesin pengolah sampah membantu pelaku usaha menjaga kebersihan area produksi, mempercepat proses pemilahan, dan meningkatkan efisiensi kerja harian secara nyata dengan perawatan sederhana dan operator yang teliti.";

const PEMBUKA =
  'Panduan <a href="https://contoh.com/panduan-mesin">mesin pengolah sampah</a> ini membantu pelaku usaha memahami cara memilih alat yang tepat, merawatnya, dan menjaga hasil produksi tetap stabil setiap hari.';

const PENUTUP =
  'Kesimpulannya, pilih <a href="https://www.rumahmesin.com/rekomendasi-mesin-usaha">rekomendasi mesin untuk kebutuhan usaha Anda</a> yang tepat agar proses produksi berjalan lancar, hemat biaya, dan tetap efisien setiap hari.';

function buildParagraphs(): string[] {
  const paragraphs = [PEMBUKA, ...Array.from({ length: 19 }, () => PARAGRAF), PENUTUP];
  paragraphs[3] = `${PARAGRAF} <img src="https://contoh.com/gambar-mesin.jpg" alt="mesin pengolah sampah" />`;
  return paragraphs;
}

function buildHtml(withConclusion = true): string {
  const paragraphs = buildParagraphs();
  const part = (index: number) =>
    paragraphs.slice(index, index + 2).map((text) => `<p>${text}</p>`).join("");

  let html = `<h1>Panduan Mesin Pengolah Sampah untuk Usaha</h1><p>${paragraphs[0]}</p>`;
  html += `<h2>Isi</h2>${part(1)}`;
  let cursor = 3;
  for (let i = 1; i <= 8; i += 1) {
    html += `<h3>Bagian ${i}</h3>${part(cursor)}`;
    cursor += 2;
  }
  if (withConclusion) {
    html += `<h2>Kesimpulan</h2>${part(cursor)}`;
  } else {
    html += part(cursor);
  }
  return `<div>${html}</div>`;
}

const BASE_INPUT = {
  tags: Array.from({ length: 15 }, (_, index) => `tag ${index + 1}`).join(", "),
  categories: ["Artikel Proses", "Wawasan Produk"],
  uploadedImages: [{ name: "gambar-mesin.jpg", sizeKb: 120 }],
  featuredImageConfirmed: false,
  backlinkKeyword: "mesin pengolah sampah",
  backlinkUrl: "https://contoh.com/panduan-mesin",
};

async function main() {
  (globalThis as Record<string, unknown>).DOMParser = DOMParser;

  const { parseArticle } = await import("../lib/parse");
  const { analyze } = await import("../lib/rules");

  let failures = 0;

  const lolosHtml = buildHtml();
  const lolos = analyze(parseArticle(lolosHtml), BASE_INPUT, "konten");
  const lolosOk =
    lolos.mode === "konten" &&
    lolos.status === "Siap Terbit" &&
    lolos.rules.every((rule) => rule.status === "ok" || rule.status === "manual");
  if (!lolosOk) failures += 1;

  line("=".repeat(70));
  line("VALIDASI MODE ARTIKEL KONTEN");
  line("=".repeat(70));
  line(`Kata    : ${lolos.parsed.wordCount}`);
  line(`Skor    : ${lolos.score}/100 — ${lolos.status} ${lolosOk ? "OK" : "GAGAL"}`);
  for (const rule of lolos.rules) {
    line(`[${rule.status.toUpperCase().padEnd(6)}] ${String(rule.no).padStart(2, "0")}. ${rule.title} — ${rule.summary}`);
  }

  const gagalHtml = lolosHtml
    .replace(/<a href="https:\/\/contoh\.com\/panduan-mesin">([^<]+)<\/a>/i, "$1")
    .replace(/<a href="https:\/\/www\.rumahmesin\.com\/rekomendasi-mesin-usaha">([^<]+)<\/a>/i, "$1")
    .replace(
      "</h2><p>",
      '</h2><p><img src="https://contoh.com/2.jpg" alt="2" /><img src="https://contoh.com/3.jpg" alt="3" />',
    );
  const gagal = analyze(parseArticle(gagalHtml), {
    ...BASE_INPUT,
    uploadedImages: [
      { name: "gambar-1.jpg", sizeKb: 220 },
      { name: "gambar-2.jpg", sizeKb: 200 },
      { name: "gambar-3.jpg", sizeKb: 180 },
    ],
  }, "konten");
  const statusByNo = new Map(gagal.rules.map((rule) => [rule.no, rule.status]));
  const gagalOk =
    statusByNo.get(4) === "fail" &&
    statusByNo.get(6) === "fail" &&
    statusByNo.get(7) === "fail";
  if (!gagalOk) failures += 1;

  line("");
  line("UJI NEGATIF: anchor & link Rumah Mesin dihapus, gambar 3 dan melebihi 150 KB.");
  line(`Skor    : ${gagal.score}/100 — ${gagal.status}`);
  for (const rule of gagal.rules) {
    line(`[${rule.status.toUpperCase().padEnd(6)}] ${String(rule.no).padStart(2, "0")}. ${rule.title} — ${rule.summary}`);
  }
  line(`Hasil   : gambar gagal=${statusByNo.get(4)}, anchor gagal=${statusByNo.get(6)}, link RM gagal=${statusByNo.get(7)} ${gagalOk ? "OK" : "GAGAL"}`);

  const tanpaKesimpulan = analyze(parseArticle(buildHtml(false)), BASE_INPUT, "konten");
  const struktur = tanpaKesimpulan.rules.find((rule) => rule.no === 5)?.status;
  const kesimpulanOk = struktur === "fail";
  if (!kesimpulanOk) failures += 1;
  line("");
  line(`UJI NEGATIF: heading Kesimpulan dihapus → status struktur ${struktur} ${kesimpulanOk ? "OK" : "GAGAL"}`);

  line("");
  if (failures === 0) {
    line("SEMUA VALIDASI MODE KONTEN LULUS ✅");
  } else {
    line(`ADA ${failures} VALIDASI MODE KONTEN GAGAL ❌`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
