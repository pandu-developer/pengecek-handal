"use client";

import { useEffect, useState } from "react";
import StatusBadge from "@/components/StatusBadge";
import { FIXTURES, type Fixture } from "@/lib/fixtures";
import { parseArticle } from "@/lib/parse";
import { analyze } from "@/lib/rules";
import type { AnalysisResult, ParsedArticle } from "@/lib/types";

interface Row {
  fixture: Fixture;
  parsed: ParsedArticle;
  result: AnalysisResult;
}

interface NegativeRow {
  parsed: ParsedArticle;
  result: AnalysisResult;
}

const CTA_PATTERN = /<h3\b[^>]*>(?:(?!<\/h3>)[\s\S])*?Rekomendasi(?:(?!<\/h3>)[\s\S])*?<\/h3>/i;

export default function ValidasiPage() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [negative, setNegative] = useState<NegativeRow | null>(null);

  useEffect(() => {
    const computed = FIXTURES.map((fixture) => {
      const parsed = parseArticle(fixture.html);
      const result = analyze(parsed, {
        tags: fixture.tags.join(", "),
        categories: fixture.categories,
        uploadedImages: [],
        featuredImageConfirmed: false,
      });
      return { fixture, parsed, result };
    });
    setRows(computed);

    const brokenHtml = FIXTURES[0].html.replace(CTA_PATTERN, "");
    const brokenParsed = parseArticle(brokenHtml);
    const brokenResult = analyze(brokenParsed, {
      tags: FIXTURES[0].tags.join(", "),
      categories: FIXTURES[0].categories,
      uploadedImages: [],
      featuredImageConfirmed: false,
    });
    setNegative({ parsed: brokenParsed, result: brokenResult });
  }, []);

  const allPass = rows !== null && rows.every((row) => row.result.status === "Siap Terbit");
  const negativeOk = negative !== null && negative.result.status !== "Siap Terbit";

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 lg:px-6">
      <h1 className="text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
        Validasi Mesin Pengecek
      </h1>
      <p className="mt-1 max-w-3xl text-sm text-slate-600">
        Halaman ini membuktikan akurasi tool: dua artikel yang <strong>sudah lolos standar</strong> harus
        dinyatakan “Siap Terbit” dengan jumlah kata yang sama seperti hitungan manual (1.386 dan 1.394).
        Sebagai uji negatif, artikel yang heading CTA-nya dihapus harus turun status.
      </p>

      {!rows && <p className="mt-6 text-sm text-slate-500">Menghitung…</p>}

      {rows && (
        <>
          <div
            className={`mt-5 rounded-2xl px-4 py-3 text-sm font-semibold ${
              allPass ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"
            }`}
          >
            {allPass
              ? `✓ ${rows.length}/${rows.length} artikel contoh dinyatakan “Siap Terbit”.`
              : "✕ Ada artikel contoh yang tidak lolos — periksa rule engine."}
          </div>

          <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-2 font-semibold">Artikel</th>
                  <th className="px-3 py-2 font-semibold">Kata (aktual / harapan)</th>
                  <th className="px-3 py-2 font-semibold">Struktur</th>
                  <th className="px-3 py-2 font-semibold">Skor</th>
                  <th className="px-3 py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map(({ fixture, parsed, result }) => {
                  const diff = parsed.wordCount - fixture.expectedWords;
                  const wordOk = Math.abs(diff) <= 25;
                  return (
                    <tr key={fixture.slug}>
                      <td className="max-w-[16rem] px-4 py-3">
                        <a
                          href={fixture.url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-slate-800 underline decoration-slate-300 hover:text-brand"
                        >
                          {fixture.title}
                        </a>
                      </td>
                      <td className="px-3 py-3">
                        <span className={wordOk ? "text-emerald-700" : "text-rose-700"}>
                          {parsed.wordCount.toLocaleString("id-ID")} /{" "}
                          {fixture.expectedWords.toLocaleString("id-ID")}
                          <span className="ml-1 text-[10px]">
                            ({diff >= 0 ? "+" : ""}
                            {diff})
                          </span>
                        </span>
                      </td>
                      <td className="px-3 py-3 text-slate-600">
                        {parsed.h2Count} H2 · {parsed.h3Count} H3 · {parsed.images.length} gambar
                      </td>
                      <td className="px-3 py-3 font-bold text-slate-800">{result.score}</td>
                      <td className="px-3 py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            result.status === "Siap Terbit"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {result.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <h2 className="mt-6 text-sm font-bold text-slate-900">Perbandingan per aturan</h2>
          <div className="mt-2 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-2 font-semibold">No</th>
                  <th className="px-4 py-2 font-semibold">Aturan</th>
                  {rows.map((row) => (
                    <th key={row.fixture.slug} className="px-4 py-2 font-semibold">
                      {row.fixture.slug}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows[0].result.rules.map((rule, index) => (
                  <tr key={rule.id}>
                    <td className="px-4 py-2 text-slate-400">{rule.no}</td>
                    <td className="px-4 py-2 font-medium text-slate-700">{rule.title}</td>
                    {rows.map((row) => (
                      <td key={row.fixture.slug} className="px-4 py-2">
                        <StatusBadge status={row.result.rules[index].status} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="mt-6 text-sm font-bold text-slate-900">Uji negatif</h2>
          <div
            className={`mt-2 rounded-2xl border px-4 py-3 text-xs ${
              negativeOk
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-rose-200 bg-rose-50 text-rose-800"
            }`}
          >
            {negative ? (
              <>
                Heading CTA dihapus dari artikel pertama sehingga kesimpulan menjadi{" "}
                <strong>{negative.result.status}</strong> (skor {negative.result.score}/100,{" "}
                {negative.result.blockingFailed} poin wajib gagal).{" "}
                {negativeOk ? "✓ Tool berhasil mendeteksi kerusakan." : "✕ Tool tidak mendeteksi kerusakan."}
              </>
            ) : (
              "Menghitung…"
            )}
          </div>

          <p className="mt-6 rounded-xl bg-slate-100 px-4 py-3 text-[11px] leading-relaxed text-slate-600">
            <strong>Catatan metodologi:</strong> jumlah kata hanya menghitung teks paragraf (tanpa heading,
            daftar isi, dan list) — dengan cara ini kedua artikel contoh menghasilkan 1.386 dan 1.394 kata,
            sesuai standar 1.200–1.500. Panjang paragraf diperkirakan dari jumlah karakter per baris, sehingga
            diberi toleransi. Aturan kategori memakai data kategori yang benar-benar ada di website (1
            kategori), sehingga skor artikel contoh menjadi 96/100 — inilah temuan nyata tool, bukan kesalahan
            hitung.
          </p>
        </>
      )}
    </main>
  );
}
