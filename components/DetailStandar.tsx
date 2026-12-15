import IssueList from "./IssueList";
import StatusBadge from "./StatusBadge";
import ToleranceGauge from "./ToleranceGauge";
import { STANDARD } from "@/lib/config";
import type { AnalysisResult, RuleLocation, RuleResult } from "@/lib/types";

const angka = (value: number) => value.toLocaleString("id-ID");

function kutipanStandar(rule: RuleResult): string {
  switch (rule.id) {
    case "wordCount":
      return `${angka(STANDARD.wordCount.min)}–${angka(STANDARD.wordCount.max)} kata, hanya teks paragraf tanpa heading, daftar isi, dan list.`;
    case "paragraphsPerSection":
      return `Setiap H2/H3 berisi ${STANDARD.paragraphPerSection.min}–${STANDARD.paragraphPerSection.max} paragraf; heading CTA dikecualikan.`;
    case "h3Numbering":
      return "Bila ada lebih dari satu H3 di bawah satu H2, setiap H3 wajib diberi nomor.";
    case "paragraphLength":
      return `${angka(STANDARD.paragraphLength.minLines)}–${angka(STANDARD.paragraphLength.maxLines)} baris per paragraf (perkiraan ${angka(STANDARD.paragraphLength.charsPerLine)} karakter/baris, toleransi ±${angka(STANDARD.paragraphLength.tolerance)}).`;
    case "cta":
      return "Heading 3 “Rekomendasi + Nama Mesin” + foto mesin + 1 paragraf penjelasan singkat.";
    case "anchorHeading":
      return "Anchor text 1 ditanamkan pada heading CTA dan menuju halaman produk.";
    case "outboundLink":
      return `Outbound link ke rumahmesin.com dengan anchor text rekomendasi minimal ${STANDARD.outboundAnchorMinWords} kata.`;
    case "tags":
      return `Minimal ${STANDARD.tags.min} tag berupa turunan keyword, sinonim, atau poin yang disebutkan dalam konten.`;
    case "categories":
      return `Minimal ${STANDARD.categories.min} kategori: Artikel Proses + Wawasan Produk.`;
    case "imageCount":
      return `${STANDARD.images.min}–${STANDARD.images.max} gambar dalam konten, masing-masing maksimal ${STANDARD.images.maxKb} KB.`;
    case "featuredImage":
      return "Foto mesin dari internal link 1, background relevan, dan diberi watermark RM.";
    case "imagePlacement":
      return "Semua gambar diletakkan di bawah Heading 2.";
    default:
      return rule.standard;
  }
}

interface DetailStandarProps {
  rule: RuleResult;
  result: AnalysisResult;
  manualChecked: boolean;
  onManualCheckedChange: (value: boolean) => void;
  onLihatDiNaskah: (lokasi: RuleLocation) => void;
}

export default function DetailStandar({
  rule,
  result,
  manualChecked,
  onManualCheckedChange,
  onLihatDiNaskah,
}: DetailStandarProps) {
  const manual = rule.id === "featuredImage";

  return (
    <article>
      <div className="sticky top-0 z-10 border-b border-garis bg-lembar px-4 py-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-14 font-semibold text-baja">
              <span className="angka">{rule.no}.</span> {rule.title}
              {rule.blocking && (
                <span className="ml-2 align-middle text-12 font-semibold text-merah-rm">
                  Wajib
                </span>
              )}
            </h2>
          </div>
          <div className="shrink-0">
            <StatusBadge status={rule.status} ukuran="md" />
          </div>
        </div>
      </div>

      <div className="px-4 py-3">
        <p className="text-13 text-baja">{rule.summary}</p>

        {rule.ukur && (
          <div className="mt-3">
            <ToleranceGauge
              nilai={rule.ukur.nilai}
              min={rule.ukur.min}
              maks={rule.ukur.maks}
              satuan={rule.ukur.satuan}
            />
          </div>
        )}

        <div className="mt-4">
          <IssueList rule={rule} parsed={result.parsed} onLihatDiNaskah={onLihatDiNaskah} />
        </div>

        <div className="mt-4 border-t border-garis pt-2">
          <h3 className="text-12 font-semibold text-baja-sedang">Standar</h3>
          <p className="mt-0.5 text-12 text-baja-sedang">{kutipanStandar(rule)}</p>
        </div>

        {manual && (
          <label className="mt-3 flex items-start gap-2 border border-garis p-2 text-12 text-baja-sedang">
            <input
              type="checkbox"
              checked={manualChecked}
              onChange={(event) => onManualCheckedChange(event.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#c8102e]"
            />
            <span>Sudah saya periksa.</span>
          </label>
        )}
      </div>
    </article>
  );
}
