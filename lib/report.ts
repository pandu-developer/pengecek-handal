import { getModeConfig } from "./standards";
import type { AnalysisResult, RuleResult, RuleStatus } from "./types";

export const STATUS_LABEL: Record<RuleStatus, string> = {
  ok: "Lulus",
  warn: "Peringatan",
  fail: "Gagal",
  info: "Manual",
  manual: "Perlu cek manual",
};

export function buildReportText(result: AnalysisResult): string {
  const lines: string[] = [];
  const date = new Date(result.checkedAt).toLocaleString("id-ID");
  const modeConfig = getModeConfig(result.mode);

  lines.push("LAPORAN PENGECEKAN ARTIKEL");
  lines.push(modeConfig.reportTitle);
  lines.push("=".repeat(64));
  lines.push(`Tanggal        : ${date}`);
  lines.push(`Skor           : ${result.score}/100`);
  lines.push(`Status         : ${result.status}`);
  lines.push(`Poin wajib gagal: ${result.blockingFailed}`);
  lines.push(`Jumlah kata    : ${result.parsed.wordCount.toLocaleString("id-ID")}`);
  lines.push(`Heading        : ${result.parsed.h2Count} H2, ${result.parsed.h3Count} H3`);
  lines.push(`Gambar         : ${result.parsed.images.length}`);
  lines.push("");
  lines.push(`RINCIAN ${result.rules.length} POIN STANDAR`);
  lines.push("-".repeat(64));

  for (const rule of result.rules) {
    const flag = STATUS_LABEL[rule.status].toUpperCase();
    const marker = rule.blocking ? "[WAJIB]" : "";
    lines.push(`${rule.no}. ${rule.title} ${marker}`);
    lines.push(`   Status : ${flag}`);
    lines.push(`   Hasil  : ${rule.summary}`);
    lines.push(`   Standar: ${rule.standard}`);
    if (rule.detail) {
      for (const item of rule.detail) lines.push(`   - ${item}`);
    }
    lines.push("");
  }

  const issues = result.rules.filter((rule) => rule.status === "fail" || rule.status === "warn");
  lines.push("DAFTAR PERBAIKAN");
  lines.push("-".repeat(64));
  if (!issues.length) {
    lines.push("Tidak ada perbaikan yang diperlukan.");
  } else {
    issues.forEach((rule: RuleResult, index: number) => {
      lines.push(`${index + 1}. [${STATUS_LABEL[rule.status]}] ${rule.title} — ${rule.summary}`);
    });
  }

  return lines.join("\n");
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
