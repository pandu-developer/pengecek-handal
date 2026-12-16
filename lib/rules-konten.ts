import { KONTEN_MODE, KONTEN_STANDARD, KONTEN_WEIGHTS } from "./standards/konten";
import { countWords } from "./parse";
import {
  abstractTagList,
  isRumahMesinLink,
  isWithinInclusive,
  paragraphLines,
  resolveUrl,
  truncate,
} from "./rules-shared";
import type {
  AnalysisResult,
  ArticleLink,
  CheckInput,
  ParsedArticle,
  RuleFinding,
  RuleMeasurement,
  RuleResult,
  RuleStatus,
} from "./types";

function rule(
  id: keyof typeof KONTEN_WEIGHTS,
  no: number,
  title: string,
  standard: string,
  status: RuleStatus,
  summary: string,
  detail?: string[],
  extra?: { ukur?: RuleMeasurement; temuan?: RuleFinding[] },
): RuleResult {
  const config = KONTEN_WEIGHTS[id];
  return {
    id,
    no,
    title,
    standard,
    status,
    weight: config.weight,
    blocking: config.blocking,
    summary,
    detail: detail && detail.length ? detail : undefined,
    ukur: extra?.ukur,
    temuan: extra?.temuan && extra.temuan.length ? extra.temuan : undefined,
  };
}

function parseBacklinkTarget(raw: string | undefined): URL | null {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  return resolveUrl(withScheme);
}

function linkMatchesTarget(href: string, target: URL): boolean {
  const link = resolveUrl(href);
  if (!link) return false;
  if (link.hostname.toLowerCase() !== target.hostname.toLowerCase()) return false;
  const targetPath = target.pathname.replace(/\/+$/, "");
  if (!targetPath) return true;
  const linkPath = link.pathname.replace(/\/+$/, "");
  return linkPath === targetPath || linkPath.startsWith(`${targetPath}/`);
}

function formatAngka(value: number, digits = 2): string {
  return value.toLocaleString("id-ID", { maximumFractionDigits: digits });
}

function normalizeKeyword(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}\s]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function anchorContainsKeyword(link: ArticleLink, keyword: string): boolean {
  if (!keyword) return false;
  return normalizeKeyword(link.text).includes(keyword);
}

export function analyzeKonten(parsed: ParsedArticle, input: CheckInput): AnalysisResult {
  const rules: RuleResult[] = [];

  /* 1 — Jumlah kata ------------------------------------------------- */
  {
    const { min, max } = KONTEN_STANDARD.wordCount;
    const raw = parsed.wordCount;
    const ok = isWithinInclusive(raw, min, max);
    const rentang = max === undefined ? `minimal ${min}` : `${min}–${max}`;
    const pesan =
      raw < min
        ? `Kurang ${(min - raw).toLocaleString("id-ID")} kata (minimal ${min})`
        : max !== undefined && raw > max
          ? `Kelebihan ${(raw - max).toLocaleString("id-ID")} kata (maksimal ${max})`
          : "";
    const detail = pesan
      ? [
          pesan,
          `Terdeteksi ${raw.toLocaleString("id-ID")} kata; sesuaikan menjadi ${rentang} kata.`,
        ]
      : [];
    rules.push(
      rule(
        "kontenWordCount",
        1,
        "Jumlah Kata",
        `${rentang} kata (inklusif)`,
        ok ? "ok" : "fail",
        `${raw.toLocaleString("id-ID")} kata${pesan ? ` — ${pesan}` : ""}`,
        detail,
        {
          ukur: { nilai: raw, min, maks: max, satuan: "kata" },
          temuan: pesan
            ? [
                {
                  pesan,
                  saran: `Sesuaikan jumlah kata menjadi ${rentang} kata.`,
                },
              ]
            : undefined,
        },
      ),
    );
  }

  /* 2 — Paragraf per Heading 2 & 3 ---------------------------------- */
  {
    const { min } = KONTEN_STANDARD.paragraphPerSection;
    const checked = parsed.sections.filter(
      (section) => section.level === 2 || section.level === 3,
    );
    const bad = checked.filter((section) => section.paragraphs.length < min);

    if (!checked.length) {
      rules.push(
        rule(
          "kontenParagraphsPerSection",
          2,
          "Paragraf dalam Heading 2 & 3",
          `Setiap H2/H3 minimal berisi ${min} paragraf`,
          "fail",
          "Tidak ada heading H2/H3 yang terdeteksi, sehingga jumlah paragraf tidak dapat dinilai.",
          [
            "Paste artikel beserta heading-nya (dari Google Docs/Word), atau tulis heading dengan tanda markdown (## dan ###).",
          ],
        ),
      );
    } else {
      rules.push(
        rule(
          "kontenParagraphsPerSection",
          2,
          "Paragraf dalam Heading 2 & 3",
          `Setiap H2/H3 minimal berisi ${min} paragraf`,
          bad.length ? "fail" : "ok",
          bad.length
            ? `${bad.length} dari ${checked.length} sub-judul kurang dari ${min} paragraf`
            : `${checked.length} sub-judul sesuai (minimal ${min} paragraf)`,
          bad
            .slice(0, 8)
            .map(
              (section) =>
                `"${truncate(section.heading, 60)}" → ${section.paragraphs.length} paragraf (minimal ${min})`,
            ),
          {
            temuan: bad.slice(0, 8).map((section) => ({
              pesan: `"${truncate(section.heading, 50)}" → ${section.paragraphs.length} paragraf (minimal ${min})`,
              saran: `Sesuaikan menjadi minimal ${min} paragraf.`,
              lokasi: { jenis: "heading", teks: section.heading },
            })),
          },
        ),
      );
    }
  }

  /* 3 — Panjang paragraf -------------------------------------------- */
  {
    const { minLines, maxLines, charsPerLine, tolerance } = KONTEN_STANDARD.paragraphLength;
    const low = minLines - tolerance;
    const high = maxLines + tolerance;
    const baku = `${formatAngka(minLines)}–${formatAngka(maxLines)}`;
    const measured = parsed.paragraphs.map((text, indeks) => ({
      text,
      indeks,
      lines: paragraphLines(text, charsPerLine),
    }));
    const bad = measured.filter((item) => !isWithinInclusive(item.lines, low, high));
    const average =
      measured.length > 0
        ? measured.reduce((total, item) => total + item.lines, 0) / measured.length
        : 0;
    const arah = (lines: number) =>
      lines < low
        ? `di bawah minimal ${formatAngka(minLines)} baris`
        : `di atas maksimal ${formatAngka(maxLines)} baris`;
    const detail = bad.map(
      (item) =>
        `P${item.indeks + 1}: ${formatAngka(item.lines)} baris — ${arah(item.lines)}`,
    );

    if (!measured.length) {
      rules.push(
        rule(
          "kontenParagraphLength",
          3,
          "Panjang Paragraf",
          `${baku} baris per paragraf`,
          "fail",
          `Tidak ada paragraf yang dapat dinilai (target ${baku} baris per paragraf).`,
        ),
      );
    } else {
      rules.push(
        rule(
          "kontenParagraphLength",
          3,
          "Panjang Paragraf",
          `${baku} baris per paragraf`,
          bad.length ? "fail" : "ok",
          bad.length
            ? `${bad.length} dari ${measured.length} paragraf di luar ${baku} baris (rata-rata ${formatAngka(average)} baris/paragraf)`
            : `Semua ${measured.length} paragraf dalam batas ${baku} baris (rata-rata ${formatAngka(average)} baris/paragraf)`,
          detail,
          {
            ukur: {
              nilai: average,
              min: minLines,
              maks: maxLines,
              satuan: "baris",
            },
            temuan: bad.map((item) => ({
              pesan: `P${item.indeks + 1}: ${formatAngka(item.lines)} baris — ${arah(item.lines)}`,
              saran: `Sesuaikan panjang P${item.indeks + 1} menjadi ${baku} baris.`,
              lokasi: { jenis: "paragraf", indeks: item.indeks, teks: item.text },
            })),
          },
        ),
      );
    }
  }

  /* 4 — Gambar dalam konten ----------------------------------------- */
  {
    const { min, max, maxKb } = KONTEN_STANDARD.images;
    const fromPaste = parsed.images.length;
    const uploaded = input.uploadedImages;
    const count = fromPaste > 0 ? fromPaste : uploaded.length;
    const countOk = isWithinInclusive(count, min, max);
    const oversize = uploaded.filter((image) => image.sizeKb > maxKb);
    const measuredAll = uploaded.length >= count && uploaded.length > 0;

    const detail: string[] = [];
    if (count < min) {
      detail.push(
        `Kurang ${min - count} gambar: terdeteksi ${count} gambar (minimal ${min}).`,
      );
    }
    if (count > max) {
      detail.push(
        `Kelebihan ${count - max} gambar: terdeteksi ${count} gambar (maksimal ${max}).`,
      );
    }
    if (!countOk) detail.push(`Sesuaikan jumlah gambar menjadi ${min}–${max} gambar.`);
    if (uploaded.length) {
      detail.push(
        `${uploaded.length} file diunggah untuk diukur (${uploaded
          .map((image) => `${image.name}: ${image.sizeKb} KB`)
          .join(", ")}).`,
      );
      if (uploaded.length < count) {
        detail.push(`Baru ${uploaded.length} dari ${count} gambar yang diukur ukurannya.`);
      }
    } else {
      detail.push(
        `Ukuran file belum diukur — unggah gambar di panel input untuk cek batas ${maxKb} KB.`,
      );
    }
    for (const image of oversize) {
      detail.push(
        `❌ ${image.name} ${image.sizeKb} KB melebihi ${maxKb} KB — kompres menjadi maksimal ${maxKb} KB.`,
      );
    }

    let status: RuleStatus;
    if (!countOk || oversize.length) status = "fail";
    else if (!measuredAll) status = "manual";
    else status = "ok";

    const temuan: RuleFinding[] = [];
    if (!countOk) {
      temuan.push({
        pesan: `${count} gambar terdeteksi (target ${min}–${max})`,
        saran: `Sesuaikan jumlah gambar menjadi ${min}–${max} gambar.`,
        lokasi: { jenis: "bagian", teks: "Gambar dalam konten" },
      });
    }
    for (const image of oversize) {
      temuan.push({
        pesan: `${image.name} ${image.sizeKb} KB melebihi ${maxKb} KB.`,
        saran: `Kompres gambar menjadi maksimal ${maxKb} KB.`,
        lokasi: { jenis: "gambar", teks: image.name },
      });
    }

    rules.push(
      rule(
        "kontenImages",
        4,
        "Gambar Dalam Konten",
        `${min}–${max} gambar, masing-masing maksimal ${maxKb} KB`,
        status,
        `${count} gambar terdeteksi (target ${min}–${max})${
          oversize.length ? `, ${oversize.length} melebihi ${maxKb} KB` : ""
        }`,
        detail,
        {
          ukur: { nilai: count, min, maks: max, satuan: "gambar" },
          temuan,
        },
      ),
    );
  }

  /* 5 — Struktur konten --------------------------------------------- */
  {
    const h2Sections = parsed.sections.filter((section) => section.level === 2);
    const kesimpulanIndex = h2Sections.findIndex((section) =>
      /kesimpulan/i.test(section.heading),
    );
    const hasHeadingKesimpulan = kesimpulanIndex >= 0;
    const headingIsLast = hasHeadingKesimpulan && kesimpulanIndex === h2Sections.length - 1;
    const lastParagraph = parsed.paragraphs[parsed.paragraphs.length - 1] ?? "";
    const hasParagrafKesimpulan =
      !hasHeadingKesimpulan &&
      (/^\s*kesimpulan\b/i.test(lastParagraph) || /\bkesimpulan\s*:/i.test(lastParagraph));
    const kesimpulanDiAkhir = hasHeadingKesimpulan ? headingIsLast : hasParagrafKesimpulan;

    const checks: { ok: boolean; text: string }[] = [
      { ok: parsed.intro.length >= 1, text: "Opening (paragraf pembuka sebelum heading pertama)" },
      { ok: kesimpulanDiAkhir, text: 'Heading/paragraf "Kesimpulan" berada di akhir' },
    ];
    const passed = checks.filter((check) => check.ok).length;
    const autoOk = passed === checks.length;

    rules.push(
      rule(
        "kontenStructure",
        5,
        "Struktur Konten",
        "Opening → Isi → Kesimpulan, tanpa topik tambahan",
        autoOk ? "manual" : "fail",
        autoOk
          ? "Opening dan kesimpulan terdeteksi. Topik tambahan perlu cek manual."
          : `${passed}/${checks.length} bagian otomatis terpenuhi`,
        [
          ...checks.map((check) => `${check.ok ? "✓" : "✗"} ${check.text}`),
          "Topik tambahan: Perlu cek manual (tidak dapat dipastikan otomatis).",
        ],
        {
          temuan: [
            ...checks
              .filter((check) => !check.ok)
              .map((check) => ({
                pesan: check.text,
                saran: "Lengkapi struktur Opening → Isi → Kesimpulan.",
                lokasi: { jenis: "bagian" as const, teks: check.text },
              })),
            ...(autoOk
              ? [
                  {
                    pesan: "Topik tambahan perlu dicek manual.",
                    saran: "Pastikan tidak ada topik tambahan di luar Opening, Isi, dan Kesimpulan.",
                    lokasi: { jenis: "bagian" as const, teks: "Topik tambahan" },
                  },
                ]
              : []),
          ],
        },
      ),
    );
  }

  /* 6 — Anchor Text 1 ----------------------------------------------- */
  const backlinkTarget = parseBacklinkTarget(input.backlinkUrl);
  {
    const keyword = normalizeKeyword(input.backlinkKeyword ?? "");
    const rawKeyword = (input.backlinkKeyword ?? "").trim();
    const rawUrl = (input.backlinkUrl ?? "").trim();

    if (!rawKeyword || !rawUrl || !backlinkTarget) {
      const missing: string[] = [];
      if (!rawKeyword) missing.push("keyword backlink");
      if (!rawUrl || !backlinkTarget) missing.push("URL/domain tujuan yang valid");
      rules.push(
        rule(
          "kontenAnchorText",
          6,
          "Anchor Text 1",
          "1 outbound link dengan anchor text keyword artikel dan URL sesuai input backlink",
          "manual",
          `Perlu cek manual — lengkapi ${missing.join(" dan ")} di panel Data.`,
          [
            "Isi keyword backlink dan URL/domain tujuan di panel Data agar link bisa dicek otomatis.",
          ],
        ),
      );
    } else {
      const targetLinks = parsed.links.filter((link) =>
        linkMatchesTarget(link.href, backlinkTarget),
      );
      const matched = targetLinks.find((link) => anchorContainsKeyword(link, keyword));

      if (matched) {
        rules.push(
          rule(
            "kontenAnchorText",
            6,
            "Anchor Text 1",
            "1 outbound link dengan anchor text keyword artikel dan URL sesuai input backlink",
            "ok",
            `Anchor text: "${truncate(matched.text, 70)}" → ${truncate(matched.href, 70)}`,
            targetLinks.length > 1
              ? [`Ditemukan ${targetLinks.length} link ke URL/domain tujuan; pastikan hanya 1 yang dipakai sebagai anchor utama.`]
              : [],
          ),
        );
      } else if (!targetLinks.length) {
        rules.push(
          rule(
            "kontenAnchorText",
            6,
            "Anchor Text 1",
            "1 outbound link dengan anchor text keyword artikel dan URL sesuai input backlink",
            "fail",
            `Tidak ditemukan link ke ${truncate(rawUrl, 70)}.`,
            [
              `Sisipkan 1 outbound link ke ${truncate(rawUrl, 70)} di awal, tengah, atau akhir konten.`,
              `Gunakan keyword "${truncate(rawKeyword, 60)}" sebagai anchor text.`,
            ],
            {
              temuan: [
                {
                  pesan: `Tidak ditemukan link ke ${truncate(rawUrl, 70)}.`,
                  saran: `Sisipkan link dengan anchor text "${truncate(rawKeyword, 60)}".`,
                  lokasi: { jenis: "link", teks: rawKeyword },
                },
              ],
            },
          ),
        );
      } else {
        rules.push(
          rule(
            "kontenAnchorText",
            6,
            "Anchor Text 1",
            "1 outbound link dengan anchor text keyword artikel dan URL sesuai input backlink",
            "fail",
            `Link tujuan ditemukan, tetapi anchor text tidak memuat keyword "${truncate(rawKeyword, 50)}".`,
            [
              `Anchor text yang ditemukan: "${truncate(targetLinks[0].text, 70)}".`,
              `Ubah anchor text agar memuat keyword "${truncate(rawKeyword, 60)}".`,
            ],
            {
              temuan: [
                {
                  pesan: `Anchor text "${truncate(targetLinks[0].text, 50)}" tidak memuat keyword.`,
                  saran: `Gunakan anchor text yang memuat "${truncate(rawKeyword, 60)}".`,
                  lokasi: { jenis: "link", teks: targetLinks[0].text },
                },
              ],
            },
          ),
        );
      }
    }
  }

  /* 7 — Link ke Rumah Mesin ----------------------------------------- */
  {
    const rmLinks = parsed.links.filter(
      (link) =>
        isRumahMesinLink(link.href) &&
        !(backlinkTarget && linkMatchesTarget(link.href, backlinkTarget)),
    );
    if (!rmLinks.length) {
      rules.push(
        rule(
          "kontenInternalLink",
          7,
          "Link ke Rumah Mesin",
          "Minimal 1 link internal ke rumahmesin.com, terpisah dari link Anchor Text 1",
          "fail",
          "Tidak ditemukan link ke website Rumah Mesin yang terpisah dari link Anchor Text 1.",
          [
            "Tambahkan 1 link ke website Rumah Mesin dengan anchor text berupa kalimat rekomendasi kebutuhan usaha.",
          ],
          {
            temuan: [
              {
                pesan: "Tidak ditemukan link ke website Rumah Mesin.",
                saran:
                  "Tambahkan 1 link ke website Rumah Mesin dengan anchor text berupa kalimat rekomendasi kebutuhan usaha.",
                lokasi: { jenis: "bagian", teks: "Naskah" },
              },
            ],
          },
        ),
      );
    } else {
      rules.push(
        rule(
          "kontenInternalLink",
          7,
          "Link ke Rumah Mesin",
          "Minimal 1 link internal ke rumahmesin.com, terpisah dari link Anchor Text 1",
          "ok",
          `Ditemukan ${rmLinks.length} link ke Rumah Mesin: "${truncate(rmLinks[0].text, 60)}" → ${truncate(rmLinks[0].href, 60)}`,
        ),
      );
    }
  }

  /* 8 — Tag --------------------------------------------------------- */
  {
    const tags = abstractTagList(input.tags);
    const { min } = KONTEN_STANDARD.tags;
    const detail: string[] = [];
    if (tags.length < min) {
      detail.push(
        `Baru ${tags.length} tag (minimal ${min}); tambah ${min - tags.length} tag lagi.`,
      );
    }
    const rawCount = input.tags.split(/[,\n;]+/).filter((item) => item.trim()).length;
    if (rawCount > tags.length) detail.push(`${rawCount - tags.length} tag duplikat diabaikan.`);

    rules.push(
      rule(
        "kontenTags",
        8,
        "Tag",
        `Minimal ${min} tag turunan keyword / sinonim / poin konten`,
        tags.length >= min ? "ok" : "fail",
        `${tags.length} tag terisi (minimal ${min})`,
        detail,
        { ukur: { nilai: tags.length, min, satuan: "tag" } },
      ),
    );
  }

  /* 9 — Kategori ---------------------------------------------------- */
  {
    const { min } = KONTEN_STANDARD.categories;
    const count = input.categories.length;
    rules.push(
      rule(
        "kontenCategories",
        9,
        "Kategori Artikel",
        `Minimal ${min} kategori`,
        count >= min ? "ok" : "fail",
        count >= min
          ? `${count} kategori dipilih${count ? `: ${input.categories.join(" + ")}` : ""}`
          : `Baru ${count} kategori dipilih (minimal ${min}); pilih ${min - count} lagi.`,
        count >= min
          ? []
          : [`Pilih ${min - count} kategori lagi agar mencapai minimal ${min} (baru ${count} terpilih).`],
        { ukur: { nilai: count, min, satuan: "kategori" } },
      ),
    );
  }

  const blockingFailed = rules.filter((item) => item.blocking && item.status === "fail").length;

  /* Skor ------------------------------------------------------------ */
  const applicable = rules.filter((item) => item.status !== "info" && item.status !== "manual");
  const totalWeight = applicable.reduce((total, item) => total + item.weight, 0);
  const earned = applicable.reduce((total, item) => {
    if (item.status === "ok") return total + item.weight;
    if (item.status === "warn") return total + item.weight * 0.5;
    return total;
  }, 0);
  const score = totalWeight ? Math.round((earned / totalWeight) * 100) : 0;

  let status: AnalysisResult["status"] =
    score >= 90 ? "Siap Terbit" : score >= 70 ? "Perlu Revisi" : "Belum Memenuhi";
  if (blockingFailed > 0 && status === "Siap Terbit") status = "Perlu Revisi";

  return {
    rules,
    score,
    status,
    blockingFailed,
    parsed,
    inputs: input,
    checkedAt: new Date().toISOString(),
    mode: "konten",
    modeLabel: KONTEN_MODE.label,
  };
}
