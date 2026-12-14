import type { RuleStatus } from "@/lib/types";

const STYLES: Record<RuleStatus, string> = {
  ok: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  warn: "bg-amber-50 text-amber-700 ring-amber-200",
  fail: "bg-rose-50 text-rose-700 ring-rose-200",
  info: "bg-slate-100 text-slate-600 ring-slate-200",
};

const LABELS: Record<RuleStatus, string> = {
  ok: "Lulus",
  warn: "Peringatan",
  fail: "Gagal",
  info: "Manual",
};

const ICONS: Record<RuleStatus, string> = {
  ok: "✓",
  warn: "!",
  fail: "✕",
  info: "i",
};

export default function StatusBadge({ status }: { status: RuleStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ${STYLES[status]}`}
    >
      <span aria-hidden>{ICONS[status]}</span>
      {LABELS[status]}
    </span>
  );
}
