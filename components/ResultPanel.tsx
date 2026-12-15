"use client";

import { useEffect, useRef, useState } from "react";
import ChecklistList, { type InspectionFilter } from "./ChecklistList";
import CountLegend from "./CountLegend";
import DetailStandar from "./DetailStandar";
import LampStrip from "./LampStrip";
import ScoreCard from "./ScoreCard";
import StructurePreview from "./StructurePreview";
import { useChecker } from "./checker-context";
import type { AnalysisResult } from "@/lib/types";

function perluDiperbaiki(result: AnalysisResult, manualChecked: boolean): boolean {
  return result.rules.some(
    (rule) =>
      rule.status === "fail" ||
      rule.status === "warn" ||
      (rule.status === "info" && !manualChecked),
  );
}

export default function ResultPanel({ result }: { result: AnalysisResult | null }) {
  const {
    featuredImageConfirmed,
    setFeaturedImageConfirmed,
    selectedId,
    setSelectedId,
    usang,
    lihatDiNaskah,
    inputError,
  } = useChecker();
  const [filter, setFilter] = useState<InspectionFilter>("semua");
  const [baru, setBaru] = useState(false);
  const [terakhir, setTerakhir] = useState<string | null>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const tabelRef = useRef<HTMLDivElement>(null);

  const kunci = result?.checkedAt ?? null;
  if (kunci !== terakhir) {
    setTerakhir(kunci);
    setFilter(
      result && perluDiperbaiki(result, result.inputs.featuredImageConfirmed)
        ? "perlu"
        : "semua",
    );
    setBaru(Boolean(result));
  }

  useEffect(() => {
    detailRef.current?.scrollTo({ top: 0 });
  }, [selectedId, kunci]);

  useEffect(() => {
    if (!inputError) return;
    tabelRef.current?.scrollTo({ top: 0 });
  }, [inputError]);

  useEffect(() => {
    if (!baru) return;
    const timer = window.setTimeout(() => setBaru(false), 550);
    return () => window.clearTimeout(timer);
  }, [baru, kunci]);

  const selected = result?.rules.find((rule) => rule.id === selectedId) ?? null;

  function fokusDetail() {
    detailRef.current?.focus();
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 border-b border-garis bg-lembar">
        <ScoreCard result={result} usang={usang} />
      {result && (
        <>
          <LampStrip
            rules={result.rules}
            selectedNo={selected?.no ?? null}
            onSelect={(no) => {
              const found = result.rules.find((r) => r.no === no);
              if (found) setSelectedId(found.id);
            }}
          />
          <CountLegend rules={result.rules} />
          <div className="angka flex flex-wrap gap-x-4 gap-y-1 border-b border-garis bg-rangka/40 px-4 py-1.5 text-12 text-baja-sedang">
            <span>{result.parsed.wordCount.toLocaleString("id-ID")} kata</span>
            <span>{result.parsed.h2Count} H2</span>
            <span>{result.parsed.h3Count} H3</span>
            <span>{result.parsed.images.length} gambar</span>
          </div>
        </>
      )}
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(340px,1fr)_minmax(300px,0.8fr)] lg:grid-rows-[minmax(0,1fr)]">
        <div
          ref={tabelRef}
          className="min-h-0 bg-lembar lg:overflow-auto lg:border-r lg:border-garis"
        >
          {inputError && (
            <p
              role="alert"
              className="border-b border-garis px-4 py-2 text-12 font-medium text-merah-rm"
            >
              {inputError}
            </p>
          )}
          <ChecklistList
            result={result}
            selectedId={selectedId}
            filter={filter}
            manualChecked={featuredImageConfirmed}
            animate={baru}
            onSelect={setSelectedId}
            onFilter={setFilter}
            onEnterDetail={fokusDetail}
          />
        </div>

        <div
          ref={detailRef}
          tabIndex={-1}
          className="min-h-0 bg-lembar outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-baja lg:overflow-auto"
        >
          {result ? (
            selected ? (
              <DetailStandar
                rule={selected}
                result={result}
                manualChecked={featuredImageConfirmed}
                onManualCheckedChange={setFeaturedImageConfirmed}
                onLihatDiNaskah={lihatDiNaskah}
              />
            ) : (
              <>
                <div className="sticky top-0 z-10 border-b border-garis bg-lembar px-4 py-2">
                  <h2 className="text-14 font-semibold text-baja">Struktur artikel</h2>
                </div>
                <StructurePreview result={result} />
              </>
            )
          ) : (
            <div className="px-4 py-3">
              <h2 className="text-14 font-semibold text-baja">Detail standar</h2>
              <p className="mt-1 text-12 text-baja-sedang">
                Pilih satu standar untuk melihat temuan dan acuannya. Hasil muncul setelah
                artikel diperiksa.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
