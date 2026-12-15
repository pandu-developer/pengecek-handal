import { STANDARD, WEIGHTS } from "./config";
import { countWords } from "./parse";
import type {
  AnalysisResult,
  CheckInput,
  ParsedArticle,
  RuleFinding,
  RuleMeasurement,
  RuleResult,
  RuleStatus,
  SectionInfo,
} from "./types";

const RM_HOST = /(^|\.)rumahmesin\.com$/i;

function resolveUrl(href: string): URL | null {
  try {
    return new URL(href, "https://www.rumahmesin.com/");
  } catch {
    return null;
  }
}

export function isHomepageRumahMesin(href: string): boolean {
  const url = resolveUrl(href);
  if (!url) return false;
  if (!RM_HOST.test(url.hostname)) return false;
  return url.pathname === "/" || url.pathname === "";
}

function isInternalProductLink(href: string): boolean {
  if (!href || href.startsWith("#")) return false;
  if (isHomepageRumahMesin(href)) return false;
  const url = resolveUrl(href);
  if (!url) return false;
  return RM_HOST.test(url.hostname);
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

function findCta(parsed: ParsedArticle): SectionInfo | null {
  const h3 = parsed.sections.filter((section) => section.level === 3);
  return (
    h3.find((section) => /^rekomendasi\b/i.test(section.heading)) ??
    h3.find((section) => /rekomendasi/i.test(section.heading)) ??
    null
  );
}

function truncate(text: string, max = 90): string {
  return text.length <= max ? text : `${text.slice(0, max - 1)}…`;
}

function rule(
  id: keyof typeof WEIGHTS,
  no: number,
  title: string,
  standard: string,
  status: RuleStatus,
  summary: string,
  detail?: string[],
  extra?: { ukur?: RuleMeasurement; temuan?: RuleFinding[] },
): RuleResult {
  const config = WEIGHTS[id];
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

export function analyze(parsed: ParsedArticle, input: CheckInput): AnalysisResult {
  const rules: RuleResult[] = [];
  const cta = findCta(parsed);

  /* 1 — Jumlah kata ------------------------------------------------- */
  {
    const { min, max } = STANDARD.wordCount;
    const words = parsed.wordCount;
    const ok = words >= min && words <= max;
    const detail: string[] = [];
    if (words < min) detail.push(`Kurang ${(min - words).toLocaleString("id-ID")} kata dari batas minimum.`);
    if (words > max) detail.push(`Kelebihan ${(words - max).toLocaleString("id-ID")} kata dari batas maksimum.`);
    rules.push(
      rule(
        "wordCount",
        1,
        "Jumlah Kata",
        `${min.toLocaleString("id-ID")} – ${max.toLocaleString("id-ID")} kata`,
        ok ? "ok" : "fail",
        `${words.toLocaleString("id-ID")} kata (hanya teks paragraf, tanpa heading/daftar isi/list)`,
        detail,
        { ukur: { nilai: words, min, maks: max, satuan: "kata" } },
      ),
    );
  }

  /* 2 — Paragraf per Heading 2 & 3 ---------------------------------- */
  {
    const { min, max } = STANDARD.paragraphPerSection;
    const checked = parsed.sections.filter((section) => section !== cta);
    const bad = checked.filter(
      (section) => section.paragraphs.length < min || section.paragraphs.length > max,
    );

    if (!checked.length) {
      rules.push(
        rule(
          "paragraphsPerSection",
          2,
          "Paragraf dalam Heading 2 & 3",
          `Setiap H2/H3 berisi ${min}–${max} paragraf`,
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
          "paragraphsPerSection",
          2,
          "Paragraf dalam Heading 2 & 3",
          `Setiap H2/H3 berisi ${min}–${max} paragraf (heading CTA dikecualikan)`,
          bad.length ? "fail" : "ok",
          bad.length
            ? `${bad.length} dari ${checked.length} sub-judul tidak sesuai (${min}–${max} paragraf)`
            : `${checked.length} sub-judul sesuai (${min}–${max} paragraf)`,
          bad
            .slice(0, 8)
            .map((section) => `"${truncate(section.heading, 60)}" → ${section.paragraphs.length} paragraf`),
          {
            temuan: bad.slice(0, 8).map((section) => ({
              pesan: `${section.paragraphs.length} paragraf`,
              saran: `Sesuaikan menjadi ${min}–${max} paragraf.`,
              lokasi: { jenis: "heading", teks: section.heading },
            })),
          },
        ),
      );
    }
  }

  /* 3 — Numbering Heading 3 ----------------------------------------- */
  {
    const groups = new Map<string, SectionInfo[]>();
    for (const section of parsed.sections) {
      if (section.level !== 3) continue;
      const key = section.level2Parent ?? "(tanpa H2 induk)";
      const list = groups.get(key) ?? [];
      list.push(section);
      groups.set(key, list);
    }

    const violations: string[] = [];
    const badHeadings: SectionInfo[] = [];
    for (const [parent, list] of groups) {
      if (list.length <= 1) continue;
      const bad = list.filter((section) => !/^\s*\d+[.)]\s+/.test(section.heading));
      if (bad.length) {
        badHeadings.push(...bad);
        violations.push(
          `Di bawah "${truncate(parent, 50)}" ada ${list.length} H3, ${bad.length} belum bernomor: "${truncate(bad[0].heading, 40)}"`,
        );
      }
    }

    rules.push(
      rule(
        "h3Numbering",
        3,
        "Numbering Heading 3",
        "Bila ada lebih dari 1 H3 di bawah satu H2, wajib diberi nomor",
        violations.length ? "fail" : "ok",
        violations.length
          ? `${violations.length} kelompok H3 belum konsisten bernomor`
          : "Semua kelompok H3 yang berjumlah lebih dari satu sudah bernomor",
        violations,
        {
          temuan: badHeadings.map((section) => ({
            pesan: `H3 belum bernomor: "${truncate(section.heading, 50)}"`,
            saran: "Beri nomor pada setiap H3 bila ada lebih dari satu di bawah satu H2.",
            lokasi: { jenis: "heading", teks: section.heading },
          })),
        },
      ),
    );
  }

  /* 4 — Panjang paragraf -------------------------------------------- */
  {
    const { minLines, maxLines, charsPerLine, tolerance } = STANDARD.paragraphLength;
    const low = minLines - tolerance;
    const high = maxLines + tolerance;
    const measured = parsed.paragraphs.map((text, indeks) => ({
      text,
      indeks,
      lines: text.length / charsPerLine,
    }));
    const bad = measured.filter((item) => item.lines < low || item.lines > high);
    const average =
      measured.length > 0
        ? measured.reduce((total, item) => total + item.lines, 0) / measured.length
        : 0;

    rules.push(
      rule(
        "paragraphLength",
        4,
        "Panjang Paragraf",
        `${minLines} – ${maxLines} baris per paragraf`,
        bad.length ? "warn" : "ok",
        `Rata-rata ${average.toFixed(1)} baris/paragraf (perkiraan ${charsPerLine} karakter/baris)`,
        bad
          .slice(0, 5)
          .map((item) => `${item.lines.toFixed(1)} baris — "${truncate(item.text, 80)}"`),
        {
          ukur: {
            nilai: Number(average.toFixed(1)),
            min: minLines,
            maks: maxLines,
            satuan: "baris",
          },
          temuan: bad.slice(0, 5).map((item) => ({
            pesan: `${item.lines.toFixed(1)} baris`,
            saran: `Sesuaikan panjang paragraf menjadi ${minLines}–${maxLines} baris.`,
            lokasi: { jenis: "paragraf", indeks: item.indeks, teks: item.text },
          })),
        },
      ),
    );
  }

  /* 5 — Struktur konten --------------------------------------------- */
  {
    const h2Sections = parsed.sections.filter((section) => section.level === 2);
    const kesimpulan = h2Sections.find((section) => /kesimpulan/i.test(section.heading));
    const isLastH2 = Boolean(kesimpulan) && h2Sections[h2Sections.length - 1] === kesimpulan;
    const hasCta = Boolean(cta);
    const ctaAfterKesimpulan =
      Boolean(kesimpulan) &&
      Boolean(cta) &&
      parsed.sections.indexOf(cta!) > parsed.sections.indexOf(kesimpulan!);

    const checks: { ok: boolean; text: string }[] = [
      { ok: parsed.intro.length >= 1, text: "Opening (paragraf pembuka sebelum H2 pertama)" },
      { ok: h2Sections.length >= 2, text: "Topik pembahasan & topik pelengkap (minimal 2 H2)" },
      { ok: Boolean(kesimpulan), text: 'Heading "Kesimpulan"' },
      { ok: isLastH2, text: "Kesimpulan diletakkan di akhir, sebelum CTA" },
      { ok: ctaAfterKesimpulan, text: "CTA Rekomendasi Produk berada setelah kesimpulan" },
    ];
    const passed = checks.filter((check) => check.ok).length;

    rules.push(
      rule(
        "structure",
        5,
        "Struktur Konten",
        "Opening → Topik Pembahasan → Topik Pelengkap → Kesimpulan → CTA Rekomendasi → (Video opsional)",
        passed === checks.length ? "ok" : "fail",
        `${passed}/${checks.length} bagian struktur terpenuhi`,
        checks.map((check) => `${check.ok ? "✓" : "✗"} ${check.text}`),
        {
          temuan: checks
            .filter((check) => !check.ok)
            .map((check) => ({
              pesan: check.text,
              lokasi: { jenis: "bagian", teks: check.text },
            })),
        },
      ),
    );
  }

  /* 6 — CTA --------------------------------------------------------- */
  {
    if (!cta) {
      rules.push(
        rule(
          "cta",
          6,
          "Call To Action (CTA)",
          'Heading 3 "Rekomendasi + Nama Mesin" + foto mesin + 1 paragraf penjelasan',
          "fail",
          "Heading CTA (H3 dengan awalan “Rekomendasi …”) tidak ditemukan.",
          [
            'Buat Heading 3 di bawah H2 Kesimpulan, contoh: "Rekomendasi Hand Sprayer Elektrik Swan".',
            "Isi dengan 1 paragraf penjelasan singkat + foto mesin.",
          ],
          {
            temuan: [
              {
                pesan: "Heading CTA tidak ditemukan.",
                saran:
                  'Buat Heading 3 di bawah H2 Kesimpulan, contoh: "Rekomendasi Hand Sprayer Elektrik Swan".',
                lokasi: { jenis: "bagian", teks: "CTA" },
              },
            ],
          },
        ),
      );
    } else {
      const detail: string[] = [];
      if (cta.images === 0) detail.push("Belum ada foto mesin di bawah heading CTA.");
      if (cta.paragraphs.length !== 1) {
        detail.push(`Heading CTA berisi ${cta.paragraphs.length} paragraf (standar: 1 paragraf penjelasan singkat).`);
      }
      const wordCount = cta.paragraphs.reduce((total, text) => total + countWords(text), 0);
      if (wordCount > 180) detail.push(`Paragraf CTA ${wordCount} kata, sebaiknya ringkas (≤ 180 kata).`);

      const hardFail = cta.images === 0;
      const softFail = cta.paragraphs.length !== 1 || wordCount > 180;
      rules.push(
        rule(
          "cta",
          6,
          "Call To Action (CTA)",
          'Heading 3 "Rekomendasi + Nama Mesin" + foto mesin + 1 paragraf penjelasan',
          hardFail ? "fail" : softFail ? "warn" : "ok",
          `"${truncate(cta.heading, 55)}" — ${cta.paragraphs.length} paragraf, ${cta.images} gambar`,
          detail,
          {
            temuan: detail.map((pesan) => ({
              pesan,
              lokasi: { jenis: "heading", teks: cta.heading },
            })),
          },
        ),
      );
    }
  }

  /* 7 — Anchor text pada heading CTA -------------------------------- */
  {
    if (!cta) {
      rules.push(
        rule(
          "anchorHeading",
          7,
          "Anchor Text 1 (Link Produk)",
          "Anchor text 1 ditanamkan pada heading CTA",
          "fail",
          "Belum ada heading CTA untuk ditanami anchor text.",
          undefined,
          {
            temuan: [
              {
                pesan: "Belum ada heading CTA untuk ditanami anchor text.",
                lokasi: { jenis: "bagian", teks: "CTA" },
              },
            ],
          },
        ),
      );
    } else if (!cta.href) {
      rules.push(
        rule(
          "anchorHeading",
          7,
          "Anchor Text 1 (Link Produk)",
          "Anchor text 1 ditanamkan pada heading CTA",
          "fail",
          `Heading CTA "${truncate(cta.heading, 45)}" belum dijadikan hyperlink.`,
          ["Jadikan teks heading CTA sebagai link ke halaman produk (internal link 1)."],
          {
            temuan: [
              {
                pesan: "Heading CTA belum dijadikan hyperlink.",
                saran: "Jadikan teks heading CTA sebagai link ke halaman produk (internal link 1).",
                lokasi: { jenis: "heading", teks: cta.heading },
              },
            ],
          },
        ),
      );
    } else if (isHomepageRumahMesin(cta.href)) {
      rules.push(
        rule(
          "anchorHeading",
          7,
          "Anchor Text 1 (Link Produk)",
          "Anchor text 1 ditanamkan pada heading CTA",
          "fail",
          "Heading CTA terhubung ke homepage, bukan halaman produk.",
          [`Perbaiki link: ${cta.href}`],
          {
            temuan: [
              {
                pesan: "Heading CTA terhubung ke homepage, bukan halaman produk.",
                saran: `Perbaiki link: ${cta.href}`,
                lokasi: { jenis: "heading", teks: cta.heading },
              },
            ],
          },
        ),
      );
    } else {
      rules.push(
        rule(
          "anchorHeading",
          7,
          "Anchor Text 1 (Link Produk)",
          "Anchor text 1 ditanamkan pada heading CTA",
          isInternalProductLink(cta.href) ? "ok" : "warn",
          `Heading CTA terhubung ke ${truncate(cta.href, 70)}`,
          isInternalProductLink(cta.href) ? [] : ["Pastikan link mengarah ke halaman produk Rumah Mesin."],
          {
            temuan: isInternalProductLink(cta.href)
              ? undefined
              : [
                  {
                    pesan: "Pastikan link mengarah ke halaman produk Rumah Mesin.",
                    lokasi: { jenis: "heading", teks: cta.heading },
                  },
                ],
          },
        ),
      );
    }
  }

  /* 8 — Outbound link ke rumahmesin.com ---------------------------- */
  {
    const homeLinks = parsed.links.filter((link) => isHomepageRumahMesin(link.href));
    if (!homeLinks.length) {
      rules.push(
        rule(
          "outboundLink",
          8,
          "Anchor Text 2 (Link Homepage)",
          "Ada outbound link ke rumahmesin.com dengan anchor text rekomendasi",
          "fail",
          "Tidak ditemukan link ke rumahmesin.com di dalam artikel.",
          [
            "Sisipkan link ke https://www.rumahmesin.com/ pada awal/tengah/akhir konten.",
            'Contoh anchor: "rekomendasi mesin pengolahan untuk usaha Anda".',
          ],
          {
            temuan: [
              {
                pesan: "Tidak ditemukan link ke rumahmesin.com di dalam artikel.",
                saran: 'Sisipkan anchor text rekomendasi ke https://www.rumahmesin.com/.',
                lokasi: { jenis: "bagian", teks: "Naskah" },
              },
            ],
          },
        ),
      );
    } else {
      const good = homeLinks.find((link) => countWords(link.text) >= STANDARD.outboundAnchorMinWords);
      rules.push(
        rule(
          "outboundLink",
          8,
          "Anchor Text 2 (Link Homepage)",
          "Ada outbound link ke rumahmesin.com dengan anchor text rekomendasi",
          good ? "ok" : "warn",
          good
            ? `Anchor text: "${truncate(good.text, 70)}"`
            : `Link homepage ditemukan, tetapi anchor text terlalu pendek: "${truncate(homeLinks[0].text, 40)}"`,
          good
            ? []
            : [
                'Gunakan anchor text yang menyebut kebutuhan mesin / "Rumah Mesin" / "Pusat Mesin Usaha Anda".',
              ],
          {
            temuan: good
              ? undefined
              : [
                  {
                    pesan: `Anchor text terlalu pendek: "${truncate(homeLinks[0].text, 40)}"`,
                    saran:
                      'Gunakan anchor text yang menyebut kebutuhan mesin / "Rumah Mesin" / "Pusat Mesin Usaha Anda".',
                    lokasi: { jenis: "link", teks: homeLinks[0].text },
                  },
                ],
          },
        ),
      );
    }
  }

  /* 9 — Tag --------------------------------------------------------- */
  {
    const tags = abstractTagList(input.tags);
    const { min } = STANDARD.tags;
    const detail: string[] = [];
    if (tags.length < min) detail.push(`Masih perlu ${min - tags.length} tag lagi.`);
    const rawCount = input.tags.split(/[,\n;]+/).filter((item) => item.trim()).length;
    if (rawCount > tags.length) detail.push(`${rawCount - tags.length} tag duplikat diabaikan.`);

    rules.push(
      rule(
        "tags",
        9,
        "Tag",
        `Minimal ${min} tag turunan keyword / sinonim / poin konten`,
        tags.length >= min ? "ok" : "fail",
        `${tags.length} tag terisi (minimal ${min})`,
        detail,
        { ukur: { nilai: tags.length, min, satuan: "tag" } },
      ),
    );
  }

  /* 10 — Kategori --------------------------------------------------- */
  {
    const { min } = STANDARD.categories;
    rules.push(
      rule(
        "categories",
        10,
        "Kategori Artikel",
        `Minimal ${min} kategori`,
        input.categories.length >= min ? "ok" : "fail",
        `${input.categories.length} kategori dipilih${input.categories.length ? `: ${input.categories.join(" + ")}` : ""}`,
        input.categories.length >= min ? [] : [`Pilih minimal ${min} kategori (standar menyebut Artikel Proses + Wawasan Produk).`],
        { ukur: { nilai: input.categories.length, min, satuan: "kategori" } },
      ),
    );
  }

  /* 11 — Jumlah & ukuran gambar ------------------------------------- */
  {
    const { min, max, maxKb } = STANDARD.images;
    const fromPaste = parsed.images.length;
    const uploaded = input.uploadedImages;
    const count = fromPaste > 0 ? fromPaste : uploaded.length;
    const countOk = count >= min && count <= max;
    const oversize = uploaded.filter((image) => image.sizeKb > maxKb);

    const detail: string[] = [];
    if (count < min) detail.push(`Kurang ${min - count} gambar.`);
    if (count > max) detail.push(`Kelebihan ${count - max} gambar.`);
    if (uploaded.length) {
      detail.push(
        `${uploaded.length} file diunggah untuk diukur (${uploaded
          .map((image) => `${image.name}: ${image.sizeKb} KB`)
          .join(", ")}).`,
      );
    } else {
      detail.push("Ukuran file belum diukur — unggah gambar di panel input untuk cek batas 150 KB.");
    }
    for (const image of oversize) detail.push(`❌ ${image.name} ${image.sizeKb} KB melebihi ${maxKb} KB.`);

    const status: RuleStatus = !countOk ? "fail" : oversize.length ? "warn" : "ok";
    rules.push(
      rule(
        "imageCount",
        11,
        "Gambar Dalam Konten",
        `${min}–${max} gambar, masing-masing maksimal ${maxKb} KB`,
        status,
        `${count} gambar terdeteksi (target ${min}–${max})`,
        detail,
        { ukur: { nilai: count, min, maks: max, satuan: "gambar" } },
      ),
    );
  }

  /* 12 — Gambar unggulan (manual) ----------------------------------- */
  {
    rules.push(
      rule(
        "featuredImage",
        12,
        "Gambar Unggulan",
        "Foto mesin dari internal link 1, background relevan, watermark RM",
        input.featuredImageConfirmed ? "ok" : "info",
        input.featuredImageConfirmed
          ? "Dikonfirmasi manual sudah sesuai."
          : "Perlu dicek manual — foto mesin + background relevan + watermark RM.",
      ),
    );
  }

  /* 13 — Posisi gambar --------------------------------------------- */
  {
    if (!parsed.images.length) {
      rules.push(
        rule(
          "imagePlacement",
          13,
          "Posisi Gambar",
          "Gambar dalam artikel diletakkan di bawah Heading 2",
          "info",
          "Belum ada gambar yang bisa diperiksa posisinya.",
        ),
      );
    } else {
      const denganIndeks = parsed.images.map((image, indeks) => ({ image, indeks }));
      const bad = denganIndeks.filter(({ image }) => !image.underH2);
      rules.push(
        rule(
          "imagePlacement",
          13,
          "Posisi Gambar",
          "Gambar dalam artikel diletakkan di bawah Heading 2",
          bad.length ? "fail" : "ok",
          bad.length
            ? `${bad.length} dari ${parsed.images.length} gambar tidak berada di bawah Heading 2`
            : `Semua ${parsed.images.length} gambar berada di bawah Heading 2`,
          bad
            .slice(0, 5)
            .map(({ image }) => `Gambar "${truncate(image.alt || image.src, 60)}" berada di luar section H2.`),
          {
            temuan: bad.slice(0, 5).map(({ image, indeks }) => ({
              pesan: `Gambar "${truncate(image.alt || image.src, 50)}" berada di luar section H2.`,
              saran: "Pindahkan gambar ke bawah Heading 2.",
              lokasi: { jenis: "gambar", indeks, teks: image.alt || image.src },
            })),
          },
        ),
      );
    }
  }

  const blockingFailed = rules.filter((item) => item.blocking && item.status === "fail").length;

  /* Skor ------------------------------------------------------------ */
  const applicable = rules.filter((item) => item.status !== "info");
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
  };
}
