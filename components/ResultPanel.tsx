"use client";

import ChecklistList from "./ChecklistList";
import IssueList from "./IssueList";
import ScoreCard from "./ScoreCard";
import StructurePreview from "./StructurePreview";
import type { AnalysisResult } from "@/lib/types";

export default function ResultPanel({ result }: { result: AnalysisResult | null }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 border-b border-garis bg-lembar">
        <ScoreCard result={result} />
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(340px,1fr)_minmax(300px,0.8fr)] lg:grid-rows-[minmax(0,1fr)]">
        <div className="min-h-0 bg-lembar lg:overflow-auto lg:border-r lg:border-garis">
          <ChecklistList result={result} />
        </div>

        <div className="min-h-0 bg-lembar lg:overflow-auto">
          {result ? (
            <>
              <StructurePreview result={result} />
              <IssueList result={result} />
            </>
          ) : (
            <div className="px-4 py-3">
              <h2 className="text-14 font-semibold text-baja">Detail standar</h2>
              <p className="mt-1 text-12 text-baja-sedang">
                Pilih satu standar untuk melihat temuan dan acuannya. Hasil muncul setelah artikel
                diperiksa.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
