import StatusBadge from "./StatusBadge";
import type { AnalysisResult } from "@/lib/types";

export default function IssueList({ result }: { result: AnalysisResult }) {
  const issues = result.rules.filter(
    (rule) => rule.status === "fail" || rule.status === "warn",
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-900">Prioritas Perbaikan</h2>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
          {issues.length} temuan
        </span>
      </div>

      {issues.length === 0 ? (
        <p className="rounded-xl bg-emerald-50 px-3 py-4 text-center text-sm font-medium text-emerald-700">
          Tidak ada yang perlu diperbaiki. Artikel sudah sesuai standar.
        </p>
      ) : (
        <ol className="space-y-2">
          {issues.map((rule, index) => (
            <li
              key={rule.id}
              className={`rounded-xl border-l-4 px-3 py-2 ${
                rule.status === "fail" ? "border-rose-400 bg-rose-50/60" : "border-amber-400 bg-amber-50/60"
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold text-slate-400">#{index + 1}</span>
                <span className="text-xs font-bold text-slate-800">
                  {rule.no}. {rule.title}
                </span>
                <StatusBadge status={rule.status} />
                {rule.blocking && (
                  <span className="rounded bg-white/70 px-1.5 py-0.5 text-[10px] font-bold uppercase text-rose-600">
                    Wajib
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-700">{rule.summary}</p>
              {rule.detail && (
                <ul className="mt-1 space-y-0.5">
                  {rule.detail.slice(0, 5).map((item, detailIndex) => (
                    <li key={detailIndex} className="text-[11px] leading-relaxed text-slate-600">
                      • {item}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
