import fs from "node:fs";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
import { DOMParser } from "linkedom";
import type { AnalysisResult, CheckInput, CheckerMode, RuleResult } from "../lib/types";

const BASE_INPUT: CheckInput = {
  tags: Array.from({ length: 15 }, (_, index) => `tag ${index + 1}`).join(", "),
  categories: ["Artikel Proses", "Wawasan Produk"],
  uploadedImages: [{ name: "gambar-mesin.jpg", sizeKb: 120 }],
  featuredImageConfirmed: false,
  backlinkKeyword: "mesin pengolah sampah",
  backlinkUrl: "https://contoh.com/panduan-mesin",
};

const PARAGRAF_BAIK =
  "Mesin pengolah sampah membantu pelaku usaha menjaga kebersihan area produksi dan mempercepat proses pemilahan bahan secara efisien setiap hari.";

let failures = 0;

function check(name: string, condition: boolean, detail = ""): void {
  if (condition) {
    console.log(`[OK] ${name}`);
    return;
  }
  failures += 1;
  console.log(`[GAGAL] ${name}${detail ? ` — ${detail}` : ""}`);
}

function kataBanyak(total: number): string {
  return Array.from({ length: total }, (_, index) => `kata${index + 1}`).join(" ");
}

function artikelKata(total: number): string {
  const parts: string[] = [];
  let remaining = total;
  while (remaining > 0) {
    const size = Math.min(100, remaining);
    parts.push(`<p>${kataBanyak(size)}</p>`);
    remaining -= size;
  }
  return `<div>${parts.join("")}</div>`;
}

function artikelVideo(urlBaris: string, tebal = false): string {
  const isi = `<p>${PARAGRAF_BAIK}</p>`;
  const url = tebal ? `<p><strong>${urlBaris}</strong></p>` : `<p>${urlBaris}</p>`;
  return `<div><h2>Isi</h2>${isi}${url}${isi}</div>`;
}

function artikelTanpaBarisUrl(): string {
  const isi = `<p>${PARAGRAF_BAIK}</p>`;
  return `<div><h2>Isi</h2>${isi}${isi}</div>`;
}

function intiHasil(result: AnalysisResult) {
  return {
    rules: result.rules,
    score: result.score,
    status: result.status,
    blockingFailed: result.blockingFailed,
  };
}

function snapshotPendukung(result: AnalysisResult) {
  return {
    wordCount: result.parsed.wordCount,
    score: result.score,
    status: result.status,
    blockingFailed: result.blockingFailed,
    rules: result.rules,
    parsed: result.parsed,
  };
}

async function main() {
  (globalThis as Record<string, unknown>).DOMParser = DOMParser;

  const { parseArticle, countWords } = await import("../lib/parse");
  const { analyze } = await import("../lib/rules");
  const { buildReportText } = await import("../lib/report");

  const baselineFile = path.join(process.cwd(), "scripts", "pendukung-baseline.json");
  const baseline = JSON.parse(fs.readFileSync(baselineFile, "utf8")) as Record<string, unknown>;

  for (const slug of ["hand-sprayer", "komposter"]) {
    const fixture = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "lib", "fixtures", `${slug}.json`), "utf8"),
    ) as { html: string; tags: string[]; categories: string[] };
    const parsed = parseArticle(fixture.html);
    const result = analyze(parsed, {
      tags: fixture.tags.join(", "),
      categories: fixture.categories,
      uploadedImages: [],
      featuredImageConfirmed: false,
    });
    check(
      `Regresi mode Pendukung identik untuk fixture ${slug}`,
      isDeepStrictEqual(
        JSON.parse(JSON.stringify(snapshotPendukung(result))),
        baseline[slug],
      ),
    );
  }

  const batasKata: Array<{ total: number; status: "ok" | "fail"; pesan?: string }> = [
    { total: 499, status: "fail", pesan: "Kurang 1 kata (minimal 500)" },
    { total: 500, status: "ok" },
    { total: 599, status: "ok" },
    { total: 600, status: "fail", pesan: "Kelebihan 1 kata (maksimal 599)" },
    { total: 1155, status: "fail", pesan: "Kelebihan 556 kata (maksimal 599)" },
  ];

  for (const kasus of batasKata) {
    const parsed = parseArticle(artikelKata(kasus.total));
    const result = analyze(parsed, BASE_INPUT, "konten");
    const rule = result.rules.find((item) => item.id === "kontenWordCount") as RuleResult;
    const pesanOk = kasus.pesan ? rule.detail?.[0] === kasus.pesan : !rule.detail;
    check(
      `Jumlah kata Konten ${kasus.total} → ${kasus.status}`,
      parsed.wordCount === kasus.total &&
        rule.status === kasus.status &&
        pesanOk &&
        rule.ukur?.nilai === kasus.total &&
        rule.ukur?.maks === 599,
      `terdeteksi=${parsed.wordCount}, status=${rule.status}, ukur=${rule.ukur?.nilai}/${rule.ukur?.maks}, detail=${JSON.stringify(rule.detail)}`,
    );
    if (kasus.total === 1155) {
      const report = buildReportText(result);
      check(
        "Laporan Konten 1.155 kata memakai jumlah asli dan pesan kelebihan",
        report.includes("Jumlah kata    : 1.155") &&
          report.includes("1.155 kata — Kelebihan 556 kata (maksimal 599)") &&
          !report.includes("600 kata"),
      );
    }
  }

  const paragrafPendek = "Terlalu pendek.";
  const paragrafSedang = "kata ".repeat(38).trim();
  const paragrafPanjang = "kata ".repeat(60).trim();
  const panjangResult = analyze(
    parseArticle(
      `<div><p>${paragrafPendek}</p><p>${paragrafSedang}</p><p>${paragrafPanjang}</p></div>`,
    ),
    BASE_INPUT,
    "konten",
  );
  const panjangRule = panjangResult.rules.find((item) => item.id === "kontenParagraphLength") as RuleResult;
  const detailPanjang = panjangRule.detail ?? [];
  check(
    "Panjang paragraf Konten melaporkan P## yang di luar batas",
    panjangRule.status === "fail" &&
      panjangRule.summary.includes("2 dari 3 paragraf di luar 2–3,5 baris") &&
      detailPanjang.some((item) => item.startsWith("P1:") && item.includes("di bawah minimal 2 baris")) &&
      detailPanjang.some((item) => item.startsWith("P3:") && item.includes("di atas maksimal 3,5 baris")) &&
      panjangRule.temuan?.length === 2,
    `summary=${panjangRule.summary}; detail=${JSON.stringify(detailPanjang)}`,
  );

  const denganVideo = parseArticle(artikelVideo("https://www.youtube.com/watch?v=tU0nj7V8e04"));
  const tanpaVideo = parseArticle(artikelTanpaBarisUrl());
  check(
    "URL YouTube tidak menjadi paragraf dan dihitung sebagai video",
    denganVideo.videoCount === 1 &&
      denganVideo.blocks.some((block) => block.kind === "video") &&
      denganVideo.paragraphs.length === tanpaVideo.paragraphs.length &&
      denganVideo.wordCount === tanpaVideo.wordCount &&
      denganVideo.sections[0]?.paragraphs.length === tanpaVideo.sections[0]?.paragraphs.length &&
      !denganVideo.paragraphs.some((text) => /youtube|youtu\.be|vimeo/i.test(text)),
    `video=${denganVideo.videoCount}, paragraf=${denganVideo.paragraphs.length}/${tanpaVideo.paragraphs.length}, kata=${denganVideo.wordCount}/${tanpaVideo.wordCount}`,
  );

  for (const mode of ["pendukung", "konten"] as CheckerMode[]) {
    const hasilDengan = analyze(denganVideo, BASE_INPUT, mode);
    const hasilTanpa = analyze(tanpaVideo, BASE_INPUT, mode);
    check(
      `Baris URL video tidak mengubah aturan mode ${mode}`,
      isDeepStrictEqual(intiHasil(hasilDengan), intiHasil(hasilTanpa)),
    );
  }

  const variasiVideo: Array<[string, string]> = [
    ["youtube watch", "https://www.youtube.com/watch?v=tU0nj7V8e04"],
    ["youtube pendek", "https://youtu.be/tU0nj7V8e04"],
    ["youtube embed", "https://www.youtube.com/embed/tU0nj7V8e04"],
    ["youtube shorts", "https://www.youtube.com/shorts/tU0nj7V8e04"],
    ["youtube live", "https://www.youtube.com/live/tU0nj7V8e04"],
    ["youtube tanpa https + parameter", "youtube.com/watch?v=tU0nj7V8e04&t=30s"],
    ["youtube mobile + parameter", "https://m.youtube.com/watch?v=tU0nj7V8e04&si=abcdef"],
    ["vimeo", "https://vimeo.com/123456789"],
    ["vimeo tanpa https", "vimeo.com/123456789?share=copy"],
  ];

  for (const [nama, url] of variasiVideo) {
    const parsed = parseArticle(artikelVideo(url));
    check(
      `Variasi video ${nama}`,
      parsed.videoCount === 1 &&
        parsed.paragraphs.length === tanpaVideo.paragraphs.length &&
        parsed.wordCount === tanpaVideo.wordCount &&
        parsed.blocks.some((block) => block.kind === "video" && block.text === url),
      `video=${parsed.videoCount}, paragraf=${parsed.paragraphs.length}, kata=${parsed.wordCount}`,
    );
  }

  const linkMandiri = parseArticle(artikelVideo("https://contoh.com/artikel-mandiri"));
  check(
    "URL-only non-video menjadi link mandiri, bukan paragraf/video",
    linkMandiri.videoCount === 0 &&
      linkMandiri.paragraphs.length === tanpaVideo.paragraphs.length &&
      linkMandiri.blocks.some((block) => block.kind === "linkMandiri") &&
      linkMandiri.wordCount === tanpaVideo.wordCount,
    `video=${linkMandiri.videoCount}, paragraf=${linkMandiri.paragraphs.length}, kata=${linkMandiri.wordCount}`,
  );

  const videoTerakhir = parseArticle(
    `<div><h2>Bagian Akhir</h2><p>${PARAGRAF_BAIK}</p><p>${PARAGRAF_BAIK}</p><p>https://youtu.be/tU0nj7V8e04</p></div>`,
  );
  const blokTerakhir = videoTerakhir.blocks[videoTerakhir.blocks.length - 1];
  check(
    "URL YouTube di baris terakhir bawah heading bukan paragraf/heading",
    videoTerakhir.videoCount === 1 &&
      videoTerakhir.h2Count === 1 &&
      videoTerakhir.paragraphs.length === 2 &&
      videoTerakhir.sections[0]?.paragraphs.length === 2 &&
      blokTerakhir?.kind === "video",
    `video=${videoTerakhir.videoCount}, h2=${videoTerakhir.h2Count}, paragraf=${videoTerakhir.paragraphs.length}, blok=${blokTerakhir?.kind}`,
  );

  const tebalDenganHeading = parseArticle(
    `<div><p><strong>Bagian A</strong></p><p>${PARAGRAF_BAIK}</p><p><strong>Bagian B</strong></p><p>${PARAGRAF_BAIK}</p><p><strong>https://youtu.be/tU0nj7V8e04</strong></p></div>`,
  );
  check(
    "URL YouTube tebal tidak ikut menjadi heading cadangan",
    tebalDenganHeading.inferredHeadings &&
      tebalDenganHeading.h2Count === 2 &&
      tebalDenganHeading.videoCount === 1 &&
      tebalDenganHeading.paragraphs.length === 2 &&
      !tebalDenganHeading.sections.some((section) => /youtu/i.test(section.heading)),
    `inferred=${tebalDenganHeading.inferredHeadings}, h2=${tebalDenganHeading.h2Count}, video=${tebalDenganHeading.videoCount}, paragraf=${tebalDenganHeading.paragraphs.length}`,
  );

  const headingUrlOnly = parseArticle(
    `<div><h2>https://youtu.be/tU0nj7V8e04</h2><p>${PARAGRAF_BAIK}</p></div>`,
  );
  check(
    "Blok heading yang hanya berisi URL video menjadi video",
    headingUrlOnly.videoCount === 1 &&
      headingUrlOnly.h2Count === 0 &&
      headingUrlOnly.paragraphs.length === 1,
    `video=${headingUrlOnly.videoCount}, h2=${headingUrlOnly.h2Count}, paragraf=${headingUrlOnly.paragraphs.length}`,
  );

  const embed = parseArticle(
    `<div><h2>Isi</h2><p>${PARAGRAF_BAIK}</p><iframe src="https://www.youtube.com/embed/abc"></iframe><p>${PARAGRAF_BAIK}</p><iframe src="https://player.vimeo.com/video/123"></iframe></div>`,
  );
  check(
    "Iframe YouTube dan Vimeo dihitung sebagai video/embed",
    embed.videoCount === 2 &&
      embed.paragraphs.length === 2 &&
      embed.blocks.filter((block) => block.kind === "video").length === 2,
    `video=${embed.videoCount}, paragraf=${embed.paragraphs.length}`,
  );

  const nonVideoEmbed = parseArticle(
    `<div><h2>Isi</h2><p>${PARAGRAF_BAIK}</p><iframe src="https://www.google.com/maps/embed?pb=abc"></iframe></div>`,
  );
  check(
    "Iframe non-video tidak dihitung sebagai video/embed",
    nonVideoEmbed.videoCount === 0 &&
      nonVideoEmbed.paragraphs.length === 1 &&
      !nonVideoEmbed.blocks.some((block) => block.kind === "video"),
    `video=${nonVideoEmbed.videoCount}, paragraf=${nonVideoEmbed.paragraphs.length}`,
  );

  const tautan = parseArticle(
    '<div><p>Panduan <a href="https://contoh.com/panduan-mesin">mesin pengolah sampah</a> untuk usaha.</p></div>',
  );
  const tautanResult = analyze(tautan, BASE_INPUT, "konten");
  const anchorRule = tautanResult.rules.find((item) => item.id === "kontenAnchorText") as RuleResult;
  const tautanKata = countWords("Panduan mesin pengolah sampah untuk usaha.");
  check(
    "Paragraf berisi teks + link tetap paragraf dan menghitung teks anchor",
    tautan.paragraphs.length === 1 &&
      tautan.blocks.length === 1 &&
      tautan.blocks[0]?.kind === "paragraph" &&
      tautan.wordCount === tautanKata &&
      tautan.links.length === 1 &&
      tautan.links[0]?.text === "mesin pengolah sampah" &&
      tautan.links[0]?.href === "https://contoh.com/panduan-mesin" &&
      anchorRule.status === "ok",
    `paragraf=${tautan.paragraphs.length}, blok=${tautan.blocks.map((block) => block.kind).join(",")}, kata=${tautan.wordCount}/${tautanKata}, anchor=${anchorRule.status}`,
  );

  console.log("");
  if (failures === 0) {
    console.log("SEMUA VALIDASI BUGFIX LULUS ✅");
  } else {
    console.log(`ADA ${failures} VALIDASI BUGFIX GAGAL ❌`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
