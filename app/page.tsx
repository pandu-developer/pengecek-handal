"use client";

import { useState } from "react";
import ArticleInput from "@/components/ArticleInput";
import ResultPanel from "@/components/ResultPanel";
import type { AnalysisResult } from "@/lib/types";

const STANDARDS: { no: number; bagian: string; keterangan: string }[] = [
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

export default function Page() {
  const [result, setResult] = useState<AnalysisResult | null>(null);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 lg:px-6">
      <div className="mb-5">
        <h1 className="text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
          Periksa Kesesuaian Artikel
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-600">
          Tempel artikel, lengkapi tag/kategori, lalu klik <strong>Periksa Artikel</strong>. Tool akan
          memeriksa 13 poin Standar Konten Artikel Pendukung (Produk) dan menampilkan skor beserta lokasi
          masalahnya.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="no-print lg:col-span-5">
          <ArticleInput onResult={setResult} />
        </div>
        <div className="print-area lg:col-span-7">
          {result ? <ResultPanel result={result} /> : <EmptyState />}
        </div>
      </div>

      <details className="no-print mt-8 rounded-2xl border border-slate-200 bg-white shadow-sm">
        <summary className="cursor-pointer select-none px-4 py-3 text-sm font-bold text-slate-900">
          Lihat acuan 13 poin standar perusahaan
        </summary>
        <div className="overflow-x-auto border-t border-slate-100">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="w-12 px-4 py-2 font-semibold">No</th>
                <th className="w-56 px-4 py-2 font-semibold">Bagian</th>
                <th className="px-4 py-2 font-semibold">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {STANDARDS.map((item) => (
                <tr key={item.no}>
                  <td className="px-4 py-2 font-semibold text-slate-500">{item.no}</td>
                  <td className="px-4 py-2 font-medium text-slate-800">{item.bagian}</td>
                  <td className="px-4 py-2 text-slate-600">{item.keterangan}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </main>
  );
}

function EmptyState() {
  return (
    <section className="flex h-full min-h-[22rem] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-xl">
        📝
      </div>
      <h2 className="text-sm font-bold text-slate-800">Belum ada artikel yang diperiksa</h2>
      <p className="mt-1 max-w-md text-xs text-slate-500">
        Hasil pengecekan akan muncul di sini. Coba klik <strong>Muat artikel contoh</strong> untuk melihat
        demo dengan artikel yang sudah lolos standar.
      </p>
      <ol className="mt-4 space-y-1 text-left text-xs text-slate-500">
        <li>1. Paste artikel dari Google Docs / Word.</li>
        <li>2. Isi tag (min. 15) dan pilih kategori.</li>
        <li>3. Klik “Periksa Artikel”.</li>
      </ol>
    </section>
  );
}
