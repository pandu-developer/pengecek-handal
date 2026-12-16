"use client";

import { useEffect, useRef, useState } from "react";
import type { AnalysisResult } from "@/lib/types";

const PLAT_TONES = {
  "Siap Terbit": {
    bg: "bg-hijau-lampu text-lembar",
    muted: "text-lembar/95",
    border: "border-lembar/25",
    btn: "bg-lembar text-hijau-lampu hover:bg-lembar/90",
    hint: "Artikel sudah memenuhi seluruh poin wajib dan siap diunggah.",
  },
  "Perlu Revisi": {
    bg: "bg-kuning-aman text-baja",
    muted: "text-baja/80",
    border: "border-baja/20",
    btn: "bg-baja text-lembar hover:bg-baja/90",
    hint: "Ada poin yang perlu diperbaiki sebelum artikel diterbitkan.",
  },
  "Belum Memenuhi": {
    bg: "bg-merah-rm text-lembar",
    muted: "text-lembar/95",
    border: "border-lembar/25",
    btn: "bg-lembar text-merah-rm hover:bg-lembar/90",
    hint: "Banyak poin wajib belum terpenuhi. Perbaiki dulu sebelum lanjut.",
  },
} as const;

export default function ScoreCard({
  result,
  usang = false,
  onReanalyze,
}: {
  result: AnalysisResult | null;
  usang?: boolean;
  onReanalyze?: () => void;
}) {
  const [displayScore, setDisplayScore] = useState(result?.score ?? 0);
  const lastCheckedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!result) {
      setDisplayScore(0);
      lastCheckedRef.current = null;
      return;
    }
    if (lastCheckedRef.current === result.checkedAt) return;
    lastCheckedRef.current = result.checkedAt;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setDisplayScore(result.score);
      return;
    }

    const target = result.score;
    const delay = 480;
    const duration = 360;
    const start = performance.now();
    let raf = 0;
    setDisplayScore(0);

    function step(now: number) {
      const t = Math.min(1, Math.max(0, (now - start - delay) / duration));
      setDisplayScore(Math.round(target * t));
      if (t < 1) {
        raf = requestAnimationFrame(step);
      }
    }
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [result]);

  if (!result) {
    return (
      <section className="border-b border-garis bg-rangka px-4 py-4 text-baja" aria-live="polite">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-baseline gap-3">
            <div>
              <p className="text-12 font-semibold text-baja-sedang">Skor</p>
              <p className="angka text-[56px] font-bold leading-none text-baja-sedang sm:text-[72px]">
                -
              </p>
            </div>
            <span className="text-13 font-semibold text-baja-sedang">dari 100</span>
          </div>
          <div className="min-w-0 flex-1 sm:pl-4">
            <p className="text-26 font-bold leading-tight text-baja">Belum diperiksa</p>
            <p className="mt-1 text-13 text-baja-sedang">
              Tempel artikel di panel kiri lalu tekan Periksa artikel.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const tone = PLAT_TONES[result.status];
  const titleBlock = result.parsed.blocks.find((b) => b.kind === "heading");
  const articleTitle = titleBlock ? titleBlock.text : "Tanpa judul";
  const checkedTime = new Date(result.checkedAt).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <section className={`border-b border-garis px-4 py-4 ${tone.bg}`} aria-live="polite">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-baseline gap-3">
          <div>
            <p className={`text-12 font-semibold ${tone.muted}`}>Skor</p>
            <p className="angka text-[56px] font-bold leading-none sm:text-[72px]">
              {displayScore}
            </p>
          </div>
          <span className={`text-13 font-semibold ${tone.muted}`}>dari 100</span>
        </div>

        <div className="min-w-0 flex-1 sm:pl-4">
          <p className="text-26 font-bold leading-tight">{result.status}</p>
          <p className={`mt-1 text-13 ${tone.muted}`}>{tone.hint}</p>
          {result.blockingFailed > 0 && (
            <p className="mt-1 text-12 font-semibold">
              {result.blockingFailed} poin wajib gagal - status tidak boleh “Siap Terbit”.
            </p>
          )}
        </div>
      </div>

      <dl
        className={`mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t pt-2 text-12 ${tone.border} ${tone.muted}`}
      >
        <div className="flex min-w-0 items-baseline gap-1.5">
          <dt className="shrink-0 font-semibold">Artikel:</dt>
          <dd className="truncate">{articleTitle}</dd>
        </div>
        <div className="flex shrink-0 items-baseline gap-1.5">
          <dt className="font-semibold">Mode:</dt>
          <dd>{result.modeLabel}</dd>
        </div>
        <div className="flex shrink-0 items-baseline gap-1.5">
          <dt className="font-semibold">Diperiksa:</dt>
          <dd className="angka">{checkedTime}</dd>
        </div>
      </dl>

      {usang && (
        <div
          className={`mt-2 flex flex-wrap items-center justify-between gap-2 border-t pt-2 text-12 ${tone.border}`}
        >
          <span className="font-semibold">
            Hasil usang - naskah atau data berubah setelah pemeriksaan terakhir.
          </span>
          {onReanalyze && (
            <button
              type="button"
              onClick={onReanalyze}
              className={`rounded-kontrol px-2.5 py-1 text-12 font-semibold transition ${tone.btn}`}
            >
              Periksa ulang
            </button>
          )}
        </div>
      )}
    </section>
  );
}
