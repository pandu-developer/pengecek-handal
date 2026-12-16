import type { ModeConfig, StandardConfig, StandardRow, WeightConfig } from "./types";

export const KONTEN_STANDARD: StandardConfig = {
  // Batas inklusif: 500 <= jumlah kata <= 599.
  wordCount: { min: 500, max: 599 },
  paragraphPerSection: { min: 2 },
  // Batas inklusif per paragraf: 2 <= baris <= 3,5.
  paragraphLength: { minLines: 2, maxLines: 3.5, charsPerLine: 75, tolerance: 0 },
  tags: { min: 15 },
  categories: { min: 2 },
  images: { min: 1, max: 2, maxKb: 150 },
};

export const KONTEN_WEIGHTS: Record<string, WeightConfig> = {
  kontenWordCount: { weight: 12, blocking: true },
  kontenParagraphsPerSection: { weight: 12, blocking: true },
  kontenParagraphLength: { weight: 8, blocking: false },
  kontenImages: { weight: 10, blocking: true },
  kontenStructure: { weight: 10, blocking: true },
  kontenAnchorText: { weight: 14, blocking: true },
  kontenInternalLink: { weight: 12, blocking: true },
  kontenTags: { weight: 6, blocking: false },
  kontenCategories: { weight: 4, blocking: false },
};

export const KONTEN_ROWS: StandardRow[] = [
  {
    no: 1,
    bagian: "Jumlah Kata",
    keterangan: "500 – 599 kata (inklusif)",
  },
  {
    no: 2,
    bagian: "Paragraf Dalam Heading 2 dan 3",
    keterangan: "Setiap Heading 2 dan Heading 3 minimal berisi 2 paragraf",
  },
  {
    no: 3,
    bagian: "Isi Paragraf",
    keterangan: "Minimal 2 baris dan maksimal 3,5 baris per paragraf",
  },
  {
    no: 4,
    bagian: "Gambar Dalam Konten",
    keterangan: "Minimal 1 dan maksimal 2 gambar, masing-masing maksimal 150 KB",
  },
  {
    no: 5,
    bagian: "Struktur Konten",
    keterangan:
      "Opening – Isi – Kesimpulan, tanpa topik tambahan. Bagian topik tambahan perlu cek manual.",
  },
  {
    no: 6,
    bagian: "Anchor Text 1",
    keterangan:
      "1 outbound link di awal, tengah, atau akhir konten dengan anchor text keyword artikel dan URL sesuai input backlink",
  },
  {
    no: 7,
    bagian: "Link ke Rumah Mesin",
    keterangan:
      "Minimal 1 link internal ke rumahmesin.com, terpisah dari link Anchor Text 1",
  },
  {
    no: 8,
    bagian: "Tag",
    keterangan:
      "Minimal 15 tag berupa turunan keyword, sinonim, atau poin yang disebutkan dalam konten",
  },
  {
    no: 9,
    bagian: "Kategori Artikel",
    keterangan: "Minimal 2 kategori",
  },
];

export const KONTEN_MODE: ModeConfig = {
  id: "konten",
  label: "Artikel Konten",
  description: "Standar Artikel Konten Rumah Mesin.",
  reportTitle: "Standar Konten Artikel Konten — Rumah Mesin",
  standard: KONTEN_STANDARD,
  weights: KONTEN_WEIGHTS,
  rows: KONTEN_ROWS,
};
