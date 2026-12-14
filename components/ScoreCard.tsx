import type { AnalysisResult } from "@/lib/types";

const TONES = {
  "Siap Terbit": {
    stroke: "#059669",
    number: "text-emerald-600",
    chip: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    hint: "Artikel sudah memenuhi seluruh poin wajib dan siap diunggah.",
  },
  "Perlu Revisi": {
    stroke: "#d97706",
    number: "text-amber-600",
    chip: "bg-amber-50 text-amber-700 ring-amber-200",
    hint: "Ada poin yang perlu diperbaiki sebelum artikel diterbitkan.",
  },
  "Belum Memenuhi": {
    stroke: "#e11d48",
    number: "text-rose-600",
    chip: "bg-rose-50 text-rose-700 ring-rose-200",
    hint: "Banyak poin wajib belum terpenuhi. Perbaiki dulu sebelum lanjut.",
  },
} as const;

export default function ScoreCard({ result }: { result: AnalysisResult }) {
  const tone = TONES[result.status];
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.max(0, Math.min(100, result.score)) / 100);

  const ok = result.rules.filter((rule) => rule.status === "ok").length;
  const warn = result.rules.filter((rule) => rule.status === "warn").length;
  const fail = result.rules.filter((rule) => rule.status === "fail").length;
  const info = result.rules.filter((rule) => rule.status === "info").length;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col items-center gap-6 sm:flex-row">
        <div className="relative h-36 w-36 shrink-0">
          <svg viewBox="0 0 132 132" className="h-full w-full -rotate-90">
            <circle cx="66" cy="66" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="12" />
            <circle
              cx="66"
              cy="66"
              r={radius}
              fill="none"
              stroke={tone.stroke}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-3xl font-black ${tone.number}`}>{result.score}</span>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              dari 100
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1 text-center sm:text-left">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ring-1 ${tone.chip}`}
          >
            {result.status}
          </span>
          <p className="mt-2 text-sm text-slate-600">{tone.hint}</p>

          <dl className="mt-4 grid grid-cols-4 gap-2 text-center">
            <div className="rounded-lg bg-emerald-50 py-2">
              <dt className="text-[11px] font-semibold text-emerald-700">Lulus</dt>
              <dd className="text-lg font-black text-emerald-700">{ok}</dd>
            </div>
            <div className="rounded-lg bg-amber-50 py-2">
              <dt className="text-[11px] font-semibold text-amber-700">Peringatan</dt>
              <dd className="text-lg font-black text-amber-700">{warn}</dd>
            </div>
            <div className="rounded-lg bg-rose-50 py-2">
              <dt className="text-[11px] font-semibold text-rose-700">Gagal</dt>
              <dd className="text-lg font-black text-rose-700">{fail}</dd>
            </div>
            <div className="rounded-lg bg-slate-100 py-2">
              <dt className="text-[11px] font-semibold text-slate-600">Manual</dt>
              <dd className="text-lg font-black text-slate-600">{info}</dd>
            </div>
          </dl>

          {result.blockingFailed > 0 && (
            <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {result.blockingFailed} poin wajib gagal — status tidak boleh “Siap Terbit”.
            </p>
          )}

          <p className="mt-3 text-[11px] text-slate-400">
            {result.parsed.wordCount.toLocaleString("id-ID")} kata · {result.parsed.h2Count} H2 ·{" "}
            {result.parsed.h3Count} H3 · {result.parsed.images.length} gambar
            {result.parsed.inferredHeadings ? " · heading ditebak dari teks tebal" : ""}
          </p>
        </div>
      </div>
    </section>
  );
}
