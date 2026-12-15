"use client";

import { useRef } from "react";
import type { RuleResult } from "@/lib/types";
import StatusBadge from "./StatusBadge";

const STATUS_LABEL: Record<RuleResult["status"], string> = {
  ok: "Lulus",
  warn: "Peringatan",
  fail: "Gagal",
  info: "Manual",
};

interface LampStripProps {
  rules: RuleResult[];
  selectedNo: number | null;
  animate?: boolean;
  onSelect: (no: number) => void;
}

export default function LampStrip({
  rules,
  selectedNo,
  animate = false,
  onSelect,
}: LampStripProps) {
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function handleKeyDown(e: React.KeyboardEvent, index: number) {
    let nextIndex = -1;
    if (e.key === "ArrowRight") {
      nextIndex = (index + 1) % rules.length;
    } else if (e.key === "ArrowLeft") {
      nextIndex = (index - 1 + rules.length) % rules.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = rules.length - 1;
    }
    if (nextIndex >= 0) {
      e.preventDefault();
      btnRefs.current[nextIndex]?.focus();
      onSelect(rules[nextIndex].no);
    }
  }

  return (
    <div
      className="flex flex-wrap items-center gap-0.5 border-b border-garis bg-rangka/50 px-4 py-2 sm:gap-1"
      role="group"
      aria-label="Panel lampu 13 standar"
    >
      {rules.map((rule, index) => {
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
            aria-label={`Standar ${rule.no}: ${rule.title} — ${STATUS_LABEL[rule.status]}`}
            aria-pressed={active}
            title={`${String(rule.no).padStart(2, "0")}. ${rule.title} (${STATUS_LABEL[rule.status]})`}
            className={`flex items-center gap-1 rounded-kontrol border px-1 py-1 text-12 transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-baja sm:px-1.5 ${
              active
                ? "border-baja bg-lembar font-semibold text-baja"
                : "border-garis bg-lembar/70 text-baja-sedang hover:border-baja-sedang hover:bg-lembar"
            }`}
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
