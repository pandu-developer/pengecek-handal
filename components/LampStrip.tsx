"use client";

import { useRef } from "react";
import type { RuleResult } from "@/lib/types";
import StatusBadge from "./StatusBadge";
import type { StandardRow } from "./standards";

type LampStatus = RuleResult["status"] | "belum";

const STATUS_LABEL: Record<LampStatus, string> = {
  ok: "Lulus",
  warn: "Peringatan",
  fail: "Gagal",
  info: "Manual",
  manual: "Perlu cek manual",
  belum: "Belum diperiksa",
};

interface LampStripProps {
  rules: RuleResult[] | null;
  standards: StandardRow[];
  selectedNo: number | null;
  animate?: boolean;
  onSelect: (no: number) => void;
}

export default function LampStrip({
  rules,
  standards,
  selectedNo,
  animate = false,
  onSelect,
}: LampStripProps) {
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const items: Array<{ id: string; no: number; title: string; status: LampStatus }> =
    rules ??
    standards.map((standard) => ({
      id: `standar-${standard.no}`,
      no: standard.no,
      title: standard.bagian,
      status: "belum" as const,
    }));

  function handleKeyDown(e: React.KeyboardEvent, index: number) {
    let nextIndex = -1;
    if (e.key === "ArrowRight") {
      nextIndex = (index + 1) % items.length;
    } else if (e.key === "ArrowLeft") {
      nextIndex = (index - 1 + items.length) % items.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = items.length - 1;
    }
    if (nextIndex >= 0) {
      e.preventDefault();
      btnRefs.current[nextIndex]?.focus();
      onSelect(items[nextIndex].no);
    }
  }

  return (
    <div
      className="flex flex-wrap items-center gap-0.5 border-b border-garis bg-rangka/50 px-4 py-2 sm:gap-1"
      role="group"
      aria-label={`Panel lampu ${items.length} standar`}
    >
      {items.map((rule, index) => {
        const active = selectedNo === rule.no;
        return (
          <button
            key={rule.id}
            ref={(el) => {
              btnRefs.current[index] = el;
            }}
            type="button"
            onClick={() => onSelect(rule.no)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            aria-label={`Standar ${rule.no}: ${rule.title} - ${STATUS_LABEL[rule.status]}`}
            aria-pressed={active}
            aria-disabled={!rules}
            title={`${String(rule.no).padStart(2, "0")}. ${rule.title} (${STATUS_LABEL[rule.status]})`}
            className={`flex items-center gap-1 rounded-kontrol border px-1 py-1 text-12 transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-baja sm:px-1.5 ${
              active
                ? "border-baja bg-lembar font-semibold text-baja"
                : "border-garis bg-lembar/70 text-baja-sedang hover:border-baja-sedang hover:bg-lembar"
            } ${rules ? "" : "cursor-default"}`}
          >
            <span
              className={animate ? "lampu-nyala inline-flex" : "inline-flex"}
              style={animate ? { animationDelay: `${index * 30}ms` } : undefined}
            >
              <StatusBadge status={rule.status} ukuran="sm" tampilkanKata={false} />
            </span>
            <span className="angka hidden sm:inline">{String(rule.no).padStart(2, "0")}</span>
          </button>
        );
      })}
    </div>
  );
}
