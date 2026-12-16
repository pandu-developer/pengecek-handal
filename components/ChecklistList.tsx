import StatusBadge from "./StatusBadge";
import ToleranceGauge from "./ToleranceGauge";
import type { StandardRow } from "./standards";
import type {
  AnalysisResult,
  RuleMeasurement,
  RuleResult,
  RuleStatus,
} from "@/lib/types";

export type InspectionFilter = "perlu" | "semua";

interface Baris {
  id: string;
  no: number;
  title: string;
  status: RuleStatus | "belum";
  blocking: boolean;
  summary?: string;
  ukur?: RuleMeasurement;
}

interface ChecklistListProps {
  result: AnalysisResult | null;
  standards: StandardRow[];
  selectedId: string | null;
  filter: InspectionFilter;
  /** Dipakai untuk menghitung item Manual yang belum dicentang. */
  manualChecked: boolean;
  /** Nyalakan animasi lampu hanya tepat setelah hasil baru muncul. */
  animate: boolean;
  onSelect: (id: string) => void;
  onFilter: (filter: InspectionFilter) => void;
  onEnterDetail: () => void;
}

function dariRule(rule: RuleResult): Baris {
  return {
    id: rule.id,
    no: rule.no,
    title: rule.title,
    status: rule.status,
    blocking: rule.blocking,
    summary: rule.summary,
    ukur: rule.ukur,
  };
}

export function perluDiperbaiki(baris: Baris, manualChecked: boolean): boolean {
  return (
    baris.status === "fail" ||
    baris.status === "warn" ||
    baris.status === "manual" ||
    (baris.status === "info" && !manualChecked)
  );
}

export default function ChecklistList({
  result,
  standards,
  selectedId,
  filter,
  manualChecked,
  animate,
  onSelect,
  onFilter,
  onEnterDetail,
}: ChecklistListProps) {
  const semua: Baris[] = result
    ? result.rules.map(dariRule)
    : standards.map((standard) => ({
        id: `standar-${standard.no}`,
        no: standard.no,
        title: standard.bagian,
        status: "belum" as const,
        blocking: false,
      }));

  const perluCount = result
    ? semua.filter((baris) => perluDiperbaiki(baris, manualChecked)).length
    : 0;
  const tampil =
    filter === "perlu" && result
      ? semua.filter((baris) => perluDiperbaiki(baris, manualChecked))
      : semua;

  function pindah(current: HTMLTableRowElement, delta: number) {
    const rows = Array.from(
      current.closest("tbody")?.querySelectorAll<HTMLTableRowElement>("tr[data-baris]") ?? [],
    );
    const posisi = rows.indexOf(current);
    const next = rows[Math.min(rows.length - 1, Math.max(0, posisi + delta))];
    if (next && next !== current) {
      const id = next.dataset.baris;
      if (id) onSelect(id);
      next.focus();
    }
  }

  function keUjung(current: HTMLTableRowElement, akhir: boolean) {
    const rows = Array.from(
      current.closest("tbody")?.querySelectorAll<HTMLTableRowElement>("tr[data-baris]") ?? [],
    );
    const next = akhir ? rows[rows.length - 1] : rows[0];
    if (next && next !== current) {
      const id = next.dataset.baris;
      if (id) onSelect(id);
      next.focus();
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTableRowElement>) {
    if (!result) return;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        pindah(event.currentTarget, 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        pindah(event.currentTarget, -1);
        break;
      case "Home":
        event.preventDefault();
        keUjung(event.currentTarget, false);
        break;
      case "End":
        event.preventDefault();
        keUjung(event.currentTarget, true);
        break;
      case "Enter":
        event.preventDefault();
        onEnterDetail();
        break;
      default:
        break;
    }
  }

  return (
    <section>
      {result ? (
        <div
          role="tablist"
          aria-label="Saring titik inspeksi"
          className="flex items-stretch gap-1 border-b border-garis bg-rangka/45 px-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filter === "perlu"}
            onClick={() => onFilter("perlu")}
            className={`flex items-center border-t-2 px-3 py-1.5 text-13 font-semibold transition ${
              filter === "perlu"
                ? "border-t-baja bg-lembar text-baja"
                : "border-t-transparent text-baja-sedang hover:text-baja"
            }`}
          >
            Perlu diperbaiki ({perluCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === "semua"}
            onClick={() => onFilter("semua")}
            className={`flex items-center border-t-2 px-3 py-1.5 text-13 font-semibold transition ${
              filter === "semua"
                ? "border-t-baja bg-lembar text-baja"
                : "border-t-transparent text-baja-sedang hover:text-baja"
            }`}
          >
            Semua ({semua.length})
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2 border-b border-garis bg-rangka/45 px-4 py-1.5">
          <h2 className="text-13 font-semibold text-baja">
            {standards.length} titik inspeksi
          </h2>
          <p className="text-12 text-baja-sedang">Lampu padam sampai artikel diperiksa.</p>
        </div>
      )}

      <table className="w-full table-fixed border-collapse">
        <colgroup>
          <col className="w-8" />
          <col />
          <col className="w-[120px]" />
          <col className="w-[104px]" />
        </colgroup>
        <thead>
          <tr className="h-8 border-b border-garis bg-lembar text-12 text-baja-sedang">
            <th
              scope="col"
              className="border-l-[3px] border-transparent pl-2 text-left font-semibold"
            >
              No
            </th>
            <th scope="col" className="overflow-hidden pr-2 text-left font-semibold">
              Titik inspeksi
            </th>
            <th scope="col" className="overflow-hidden px-2 text-left font-semibold">
              Hasil ukur
            </th>
            <th scope="col" className="pl-2 pr-3 text-right font-semibold">
              Status
            </th>
          </tr>
        </thead>
        <tbody key={result?.checkedAt ?? "kosong"}>
          {tampil.length === 0 && (
            <tr>
              <td colSpan={4} className="px-4 py-3 text-12 text-baja-sedang">
                Tidak ada yang perlu diperbaiki.
              </td>
            </tr>
          )}
          {tampil.map((item, index) => {
            const selected = item.id === selectedId;
            const interaktif = Boolean(result);
            return (
              <tr
                key={item.id}
                data-baris={item.id}
                tabIndex={interaktif ? 0 : -1}
                aria-current={selected ? "true" : undefined}
                onClick={interaktif ? () => onSelect(item.id) : undefined}
                onFocus={interaktif ? () => onSelect(item.id) : undefined}
                onKeyDown={interaktif ? handleKeyDown : undefined}
                className={`h-[52px] border-b border-garis align-middle ${
                  selected ? "bg-rangka/40" : ""
                } ${interaktif ? "cursor-pointer hover:bg-rangka/25" : ""}`}
              >
                <td
                  className={`border-l-[3px] pl-2 align-middle ${
                    selected ? "border-l-baja" : "border-l-transparent"
                  }`}
                >
                  <span className="angka text-12 font-semibold text-baja-sedang">{item.no}</span>
                </td>
                <td className="overflow-hidden pr-2 align-middle">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-13 font-semibold text-baja" title={item.title}>
                      {item.title}
                    </span>
                    {item.blocking && (
                      <span className="shrink-0 text-12 font-semibold text-merah-rm">Wajib</span>
                    )}
                  </div>
                  {item.summary && (
                    <p className="truncate text-12 text-baja-sedang" title={item.summary}>
                      {item.summary}
                    </p>
                  )}
                </td>
                <td className="overflow-hidden px-2 align-middle">
                  {item.ukur ? (
                    <ToleranceGauge
                      nilai={item.ukur.nilai}
                      min={item.ukur.min}
                      maks={item.ukur.maks}
                      satuan={item.ukur.satuan}
                      ringkas
                    />
                  ) : null}
                </td>
                <td className="pl-2 pr-3 align-middle">
                  <div className="flex justify-end">
                    <span
                      className={animate ? "lampu-nyala inline-flex" : "inline-flex"}
                      style={animate ? { animationDelay: `${index * 30}ms` } : undefined}
                    >
                      <StatusBadge status={item.status} ukuran="md" />
                    </span>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
