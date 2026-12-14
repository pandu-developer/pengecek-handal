"use client";

import { useState } from "react";
import ChecklistList from "./ChecklistList";
import IssueList from "./IssueList";
import ScoreCard from "./ScoreCard";
import StructurePreview from "./StructurePreview";
import { buildReportText, downloadTextFile } from "@/lib/report";
import type { AnalysisResult } from "@/lib/types";

export default function ResultPanel({ result }: { result: AnalysisResult }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(buildReportText(result));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function handleDownload() {
    const stamp = new Date(result.checkedAt).toISOString().slice(0, 19).replace(/[:T]/g, "-");
    downloadTextFile(`laporan-pengecekan-${stamp}.txt`, buildReportText(result));
  }

  return (
    <div id="hasil" className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-slate-700">Hasil Pengecekan</h2>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            {copied ? "Tersalin ✓" : "Salin laporan"}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Unduh .txt
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-700"
          >
            Cetak / PDF
          </button>
        </div>
      </div>

      <ScoreCard result={result} />
      <IssueList result={result} />
      <ChecklistList result={result} />
      <StructurePreview result={result} />
    </div>
  );
}
