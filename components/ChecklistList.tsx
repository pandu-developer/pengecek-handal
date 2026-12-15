import StatusBadge from "./StatusBadge";
import ToleranceGauge from "./ToleranceGauge";
import { STANDARDS } from "./standards";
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
    (baris.status === "info" && !manualChecked)
  );
}

export default function ChecklistList({
  result,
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
    : STANDARDS.map((standard) => ({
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
          className="flex items-stretch gap-4 border-b border-garis px-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filter === "perlu"}
            onClick={() => onFilter("perlu")}
            className={`-mb-px border-b-2 py-2 text-13 font-semibold transition ${
              filter === "perlu"
                ? "border-baja text-baja"
                : "border-transparent text-baja-sedang hover:text-baja"
            }`}
          >
            Perlu diperbaiki ({perluCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === "semua"}
            onClick={() => onFilter("semua")}
            className={`-mb-px border-b-2 py-2 text-13 font-semibold transition ${
              filter === "semua"
                ? "border-baja text-baja"
                : "border-transparent text-baja-sedang hover:text-baja"
            }`}
          >
            Semua (13)
          </button>
        </div>
      ) : (
        <div className="border-b border-garis px-4 py-2">
          <h2 className="text-14 font-semibold text-baja">13 titik inspeksi</h2>
          <p className="text-12 text-baja-sedang">Lampu padam sampai artikel diperiksa.</p>
        </div>
      )}

      <table className="w-full table-fixed border-collapse">
        <colgroup>
          <col className="w-6" />
          <col className="w-7" />
          <col />
          <col className="w-[136px]" />
        </colgroup>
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
                className={`${item.ukur ? "h-[52px]" : "h-10"} border-b border-garis align-middle ${
                  selected ? "bg-rangka/40" : ""
                } ${interaktif ? "cursor-pointer" : ""}`}
              >
                <td
                  className={`border-l-[3px] pl-2 align-middle ${
                    selected ? "border-l-baja" : "border-l-transparent"
                  }`}
                >
                  <span
                    className={animate ? "lampu-nyala inline-flex" : "inline-flex"}
                    style={animate ? { animationDelay: `${index * 30}ms` } : undefined}
                  >
                    <StatusBadge status={item.status} ukuran="sm" tampilkanKata={false} />
                  </span>
                </td>
                <td className="angka align-middle text-12 font-semibold text-baja-sedang">
                  {item.no}
                </td>
                <td className="overflow-hidden pr-2 align-middle">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-13 font-semibold text-baja">
                      {item.title}
                    </span>
                    {item.blocking && (
                      <span className="shrink-0 text-12 font-semibold text-merah-rm">Wajib</span>
                    )}
                  </div>
                </td>
                <td className="overflow-hidden pr-2 align-middle">
                  {item.ukur ? (
                    <ToleranceGauge
                      nilai={item.ukur.nilai}
                      min={item.ukur.min}
                      maks={item.ukur.maks}
                      satuan={item.ukur.satuan}
                      ringkas
                    />
                  ) : item.summary ? (
                    <span className="block truncate text-right text-12 text-baja-sedang">
                      {item.summary}
                    </span>
                  ) : null}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
