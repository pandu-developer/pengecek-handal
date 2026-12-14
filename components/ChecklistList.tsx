import StatusBadge from "./StatusBadge";
import type { AnalysisResult } from "@/lib/types";

export default function ChecklistList({ result }: { result: AnalysisResult }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-4 py-3">
        <h2 className="text-sm font-bold text-slate-900">Rincian 13 Poin Standar</h2>
        <p className="text-xs text-slate-500">
          <span className="font-semibold">Wajib</span> = bila gagal, artikel tidak boleh berstatus “Siap
          Terbit”.
        </p>
      </div>

      <ul className="divide-y divide-slate-100">
        {result.rules.map((rule) => (
          <li key={rule.id} className="px-4 py-3">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-500">
                {rule.no}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-slate-800">{rule.title}</h3>
                  {rule.blocking && (
                    <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-rose-600">
                      Wajib
                    </span>
                  )}
                  <span className="ml-auto">
                    <StatusBadge status={rule.status} />
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">{rule.summary}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">Standar: {rule.standard}</p>

                {rule.detail && (
                  <ul className="mt-2 space-y-1 rounded-lg bg-slate-50 px-3 py-2">
                    {rule.detail.map((item, index) => (
                      <li key={index} className="text-[11px] leading-relaxed text-slate-600">
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
