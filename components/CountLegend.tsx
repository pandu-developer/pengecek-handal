"use client";

import type { RuleResult } from "@/lib/types";
import StatusBadge from "./StatusBadge";

interface CountLegendProps {
  rules: RuleResult[] | null;
}

export default function CountLegend({ rules }: CountLegendProps) {
  const hitung = (status: RuleResult["status"]) =>
    rules ? rules.filter((r) => r.status === status).length : "-";

  const items: Array<{ status: RuleResult["status"]; label: string; count: number | string }> = [
    { status: "ok", label: "Lulus", count: hitung("ok") },
    { status: "warn", label: "Peringatan", count: hitung("warn") },
    { status: "fail", label: "Gagal", count: hitung("fail") },
    { status: "info", label: "Manual", count: hitung("info") },
  ];
  const manualCount = rules ? rules.filter((rule) => rule.status === "manual").length : 0;
  if (manualCount > 0) {
    items.push({ status: "manual", label: "Perlu cek manual", count: manualCount });
  }

  return (
    <dl className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-garis bg-lembar px-4 py-2 text-12">
      {items.map((item) => (
        <div key={item.status} className="flex items-center gap-1.5">
          <StatusBadge status={item.status} ukuran="sm" tampilkanKata={false} />
          <dt className="text-baja-sedang">{item.label}</dt>
          <dd className="angka font-semibold text-baja">{item.count}</dd>
        </div>
      ))}
    </dl>
  );
}
