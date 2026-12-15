"use client";

import type { RuleResult } from "@/lib/types";
import StatusBadge from "./StatusBadge";

interface CountLegendProps {
  rules: RuleResult[];
}

export default function CountLegend({ rules }: CountLegendProps) {
  const ok = rules.filter((r) => r.status === "ok").length;
  const warn = rules.filter((r) => r.status === "warn").length;
  const fail = rules.filter((r) => r.status === "fail").length;
  const info = rules.filter((r) => r.status === "info").length;

  const items: Array<{ status: RuleResult["status"]; label: string; count: number }> = [
    { status: "ok", label: "Lulus", count: ok },
    { status: "warn", label: "Peringatan", count: warn },
    { status: "fail", label: "Gagal", count: fail },
    { status: "info", label: "Manual", count: info },
  ];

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
