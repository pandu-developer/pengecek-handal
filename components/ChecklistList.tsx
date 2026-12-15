import StatusBadge from "./StatusBadge";
import { STANDARDS } from "./standards";
import type { AnalysisResult, RuleStatus } from "@/lib/types";

interface Baris {
  id: string;
  no: number;
  title: string;
  status: RuleStatus | "belum";
  blocking?: boolean;
  summary?: string;
  standard?: string;
  detail?: string[];
}

export default function ChecklistList({ result }: { result: AnalysisResult | null }) {
  const baris: Baris[] = result
    ? result.rules.map((rule) => ({
        id: rule.id,
        no: rule.no,
        title: rule.title,
        status: rule.status,
        blocking: rule.blocking,
        summary: rule.summary,
        standard: rule.standard,
        detail: rule.detail,
      }))
    : STANDARDS.map((standard) => ({
        id: `standar-${standard.no}`,
        no: standard.no,
        title: standard.bagian,
        status: "belum" as const,
      }));

  return (
    <section>
      <div className="border-b border-garis px-4 py-2">
        <h2 className="text-14 font-semibold text-baja">13 titik inspeksi</h2>
        {!result && (
          <p className="text-12 text-baja-sedang">Lampu padam sampai artikel diperiksa.</p>
        )}
      </div>

      <ol className="divide-y divide-garis">
        {baris.map((item) => (
          <li key={item.id} className="px-4 py-2">
            <div className="flex items-start gap-2">
              <StatusBadge status={item.status} ukuran="sm" tampilkanKata={Boolean(result)} />
              <span className="angka mt-0.5 w-5 shrink-0 text-12 font-semibold text-baja-sedang">
                {item.no}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-13 font-semibold text-baja">{item.title}</h3>
                  {item.blocking && (
                    <span className="text-12 font-semibold text-merah-rm">Wajib</span>
                  )}
                </div>
                {item.summary && (
                  <p className="mt-0.5 text-12 text-baja-sedang">{item.summary}</p>
                )}
                {item.standard && (
                  <p className="mt-0.5 text-12 text-baja-sedang">Standar: {item.standard}</p>
                )}
                {item.detail && (
                  <ul className="mt-1 space-y-0.5">
                    {item.detail.map((line, index) => (
                      <li key={index} className="text-12 text-baja-sedang">
                        {line}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
