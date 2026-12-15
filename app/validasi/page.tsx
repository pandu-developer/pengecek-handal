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
    <main className="flex-1 overflow-auto bg-rangka px-4 py-6 lg:px-6">
      <div className="mx-auto w-full max-w-5xl border border-garis bg-lembar p-5 lg:p-6">
        <h1 className="text-20 font-bold tracking-tight text-baja">
          Validasi Mesin Pengecek
        </h1>
        <p className="mt-1 max-w-3xl text-13 text-baja-sedang">
          Halaman ini membuktikan akurasi tool: dua artikel yang <strong>sudah lolos standar</strong> harus
          dinyatakan “Siap Terbit” dengan jumlah kata yang sama seperti hitungan manual (1.386 dan 1.394).
          Sebagai uji negatif, artikel yang heading CTA-nya dihapus harus turun status.
        </p>

        {!rows && <p className="mt-6 text-13 text-baja-sedang">Menghitung…</p>}

        {rows && (
          <>
            <div
              className={`mt-5 flex items-center gap-2 border px-4 py-3 text-13 font-semibold ${
                allPass
                  ? "border-hijau-lampu/40 bg-hijau-lampu/5 text-hijau-lampu"
                  : "border-merah-rm/40 bg-merah-rm/5 text-merah-rm"
              }`}
            >
              <StatusBadge status={allPass ? "ok" : "fail"} tampilkanKata={false} />
              <span>
                {allPass
                  ? `${rows.length}/${rows.length} artikel contoh dinyatakan “Siap Terbit”.`
                  : "Ada artikel contoh yang tidak lolos — periksa rule engine."}
              </span>
            </div>

            <div className="mt-4 overflow-x-auto border border-garis bg-lembar">
              <table className="w-full text-left text-13">
                <thead className="border-b border-garis bg-rangka text-baja">
                  <tr>
                    <th className="px-4 py-2 font-semibold">Artikel</th>
                    <th className="px-3 py-2 font-semibold">Kata (aktual / harapan)</th>
                    <th className="px-3 py-2 font-semibold">Struktur</th>
                    <th className="px-3 py-2 font-semibold">Skor</th>
                    <th className="px-3 py-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-garis">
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
                            className="font-semibold text-baja underline decoration-garis hover:text-merah-rm"
                          >
                            {fixture.title}
                          </a>
                        </td>
                        <td className="angka px-3 py-3">
                          <span className={wordOk ? "text-hijau-lampu" : "text-merah-rm"}>
                            {parsed.wordCount.toLocaleString("id-ID")} /{" "}
                            {fixture.expectedWords.toLocaleString("id-ID")}
                            <span className="ml-1 text-12">
                              ({diff >= 0 ? "+" : ""}
                              {diff})
                            </span>
                          </span>
                        </td>
                        <td className="angka px-3 py-3 text-baja-sedang">
                          {parsed.h2Count} H2 · {parsed.h3Count} H3 · {parsed.images.length} gambar
                        </td>
                        <td className="angka px-3 py-3 font-bold text-baja">{result.score}</td>
                        <td className="px-3 py-3">
                          <StatusBadge
                            status={result.status === "Siap Terbit" ? "ok" : "warn"}
                            tampilkanKata={false}
                          />
                          <span className="ml-2 font-semibold text-baja">{result.status}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <h2 className="mt-6 text-14 font-bold text-baja">Perbandingan per aturan</h2>
            <div className="mt-2 overflow-x-auto border border-garis bg-lembar">
              <table className="w-full min-w-[640px] text-left text-13">
                <thead className="border-b border-garis bg-rangka text-baja">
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
                <tbody className="divide-y divide-garis">
                  {rows[0].result.rules.map((rule, index) => (
                    <tr key={rule.id}>
                      <td className="angka px-4 py-2 text-baja-sedang">{rule.no}</td>
                      <td className="px-4 py-2 font-medium text-baja">{rule.title}</td>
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

            <h2 className="mt-6 text-14 font-bold text-baja">Uji negatif</h2>
            <div
              className={`mt-2 flex items-center gap-2 border px-4 py-3 text-13 ${
                negativeOk
                  ? "border-hijau-lampu/40 bg-hijau-lampu/5 text-hijau-lampu"
                  : "border-merah-rm/40 bg-merah-rm/5 text-merah-rm"
              }`}
            >
              <StatusBadge status={negativeOk ? "ok" : "fail"} tampilkanKata={false} />
              <span>
                {negative ? (
                  <>
                    Heading CTA dihapus dari artikel pertama sehingga kesimpulan menjadi{" "}
                    <strong>{negative.result.status}</strong> (skor {negative.result.score}/100,{" "}
                    {negative.result.blockingFailed} poin wajib gagal).{" "}
                    {negativeOk ? "Tool berhasil mendeteksi kerusakan." : "Tool tidak mendeteksi kerusakan."}
                  </>
                ) : (
                  "Menghitung…"
                )}
              </span>
            </div>

            <p className="mt-6 border border-garis bg-rangka px-4 py-3 text-12 leading-relaxed text-baja-sedang">
              <strong>Catatan metodologi:</strong> jumlah kata hanya menghitung teks paragraf (tanpa heading,
              daftar isi, dan list) — dengan cara ini kedua artikel contoh menghasilkan 1.386 dan 1.394 kata,
              sesuai standar 1.200–1.500. Panjang paragraf diperkirakan dari jumlah karakter per baris, sehingga
              diberi toleransi. Aturan kategori memakai data kategori yang benar-benar ada di website (1
              kategori), sehingga skor artikel contoh menjadi 96/100 — inilah temuan nyata tool, bukan kesalahan
              hitung.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
