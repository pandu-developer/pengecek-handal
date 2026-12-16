import { STANDARD, WEIGHTS } from "../config";
import type { ModeConfig, StandardRow } from "./types";

export const PENDUKUNG_ROWS: StandardRow[] = [
  { no: 1, bagian: "Jumlah Kata", keterangan: "1200 – 1500 kata" },
  {
    no: 2,
    bagian: "Paragraf Dalam Heading 2 dan 3",
    keterangan: "Minimal 2 paragraf dan maksimal 3 paragraf",
  },
  {
    no: 3,
    bagian: "Heading 3",
    keterangan:
      "Jika terdapat lebih dari 1 Heading 3 di bawah Heading 2, maka wajib diberi numbering",
  },
  { no: 4, bagian: "Isi Paragraf", keterangan: "Minimal 2 baris dan maksimal 3,5 baris" },
  {
    no: 5,
    bagian: "Struktur Konten",
    keterangan:
      "Opening – Topik Pembahasan – Topik Pelengkap – Kesimpulan – CTA Rekomendasi Produk – Embed Video Produk dari YouTube Rumah Mesin (jika ada)",
  },
  {
    no: 6,
    bagian: "Call To Action",
    keterangan:
      "CTA berupa rekomendasi produk dari internal link 1: Heading 3 (Rekomendasi + Nama Mesin) + Foto Mesin + 1 paragraf penjelasan singkat",
  },
  { no: 7, bagian: "Anchor Text 1 (Link Produk)", keterangan: "Tanamkan pada heading CTA" },
  {
    no: 8,
    bagian: "Anchor Text 2 (Link Homepage)",
    keterangan:
      "Outbound link 2 pada awal/tengah/akhir konten dengan anchor text rekomendasi rujukan kebutuhan mesin ke rumahmesin.com",
  },
  {
    no: 9,
    bagian: "Tag",
    keterangan:
      "Minimal 15 tag berupa turunan keyword, sinonim, atau poin yang disebutkan dalam konten",
  },
  { no: 10, bagian: "Kategori Artikel", keterangan: "Artikel Proses + Wawasan Produk" },
  {
    no: 11,
    bagian: "Gambar Dalam Konten",
    keterangan: "Minimal 3 dan maksimal 5 gambar, dikompres maksimal 150 KB",
  },
  {
    no: 12,
    bagian: "Gambar Unggulan",
    keterangan:
      "Foto mesin dari internal link 1, background relevan dengan produk, diberi watermark RM",
  },
  { no: 13, bagian: "Gambar Dalam Artikel", keterangan: "Diletakkan di bawah Heading 2" },
];

export const PENDUKUNG_MODE: ModeConfig = {
  id: "pendukung",
  label: "Artikel Pendukung",
  description: "Standar Konten Artikel Pendukung (Produk) Rumah Mesin.",
  reportTitle: "Standar Konten Artikel Pendukung (Produk) — Rumah Mesin",
  standard: STANDARD,
  weights: WEIGHTS,
  rows: PENDUKUNG_ROWS,
};
