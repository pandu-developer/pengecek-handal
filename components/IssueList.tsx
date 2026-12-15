import StatusBadge from "./StatusBadge";
import type { AnalysisResult } from "@/lib/types";

export default function IssueList({ result }: { result: AnalysisResult }) {
  const issues = result.rules.filter(
    (rule) => rule.status === "fail" || rule.status === "warn",
  );

  return (
    <section className="border-t border-garis px-4 py-3">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-14 font-semibold text-baja">Temuan</h2>
        <span className="angka text-12 text-baja-sedang">{issues.length}</span>
      </div>

      {issues.length === 0 ? (
        <p className="text-12 text-baja-sedang">
          Tidak ada temuan. Artikel sudah sesuai standar.
        </p>
      ) : (
        <ol className="border-t border-garis">
          {issues.map((rule, index) => (
            <li key={rule.id} className="border-b border-garis py-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="angka text-12 text-baja-sedang">#{index + 1}</span>
                <span className="text-12 font-semibold text-baja">
                  {rule.no}. {rule.title}
                </span>
                <StatusBadge status={rule.status} ukuran="sm" />
                {rule.blocking && (
                  <span className="text-12 font-semibold text-merah-rm">Wajib</span>
                )}
              </div>
              <p className="mt-1 text-12 text-baja-sedang">{rule.summary}</p>
              {rule.detail && (
                <ul className="mt-1 space-y-0.5">
                  {rule.detail.slice(0, 5).map((item, detailIndex) => (
                    <li key={detailIndex} className="text-12 text-baja-sedang">
                      {item}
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
