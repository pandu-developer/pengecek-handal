"use client";

import { useEffect, useRef, useState } from "react";
import ChecklistList, { type InspectionFilter } from "./ChecklistList";
import CountLegend from "./CountLegend";
import DetailStandar from "./DetailStandar";
import LampStrip from "./LampStrip";
import ScoreCard from "./ScoreCard";
import StructurePreview from "./StructurePreview";
import { getStandards } from "./standards";
import { useChecker } from "./checker-context";
import type { AnalysisResult, RuleResult } from "@/lib/types";

function rulePerluDiperbaiki(rule: RuleResult, manualChecked: boolean): boolean {
  return (
    rule.status === "fail" ||
    rule.status === "warn" ||
    (rule.status === "info" && !manualChecked)
  );
}

function perluDiperbaiki(result: AnalysisResult, manualChecked: boolean): boolean {
  return result.rules.some((rule) => rulePerluDiperbaiki(rule, manualChecked));
}

export default function ResultPanel({ result }: { result: AnalysisResult | null }) {
  const {
    mode,
    featuredImageConfirmed,
    setFeaturedImageConfirmed,
    selectedId,
    setSelectedId,
    usang,
    lihatDiNaskah,
    inputError,
    periksaUlang,
  } = useChecker();
  const [filter, setFilter] = useState<InspectionFilter>("semua");
  const [baru, setBaru] = useState(false);
  const detailRef = useRef<HTMLDivElement>(null);
  const tabelRef = useRef<HTMLDivElement>(null);

  const kunci = result?.checkedAt ?? null;

  useEffect(() => {
    const manualAwal = result?.inputs.featuredImageConfirmed ?? false;
    setFilter(result && perluDiperbaiki(result, manualAwal) ? "perlu" : "semua");
    if (result) {
      const awal =
        result.rules.find((rule) => rulePerluDiperbaiki(rule, manualAwal)) ??
        result.rules[0];
      setSelectedId(awal?.id ?? null);
    } else {
      setSelectedId(null);
    }
    setBaru(Boolean(result));
  }, [result, setSelectedId]);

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
        <ScoreCard result={result} usang={usang} onReanalyze={periksaUlang} />
        <LampStrip
          rules={result?.rules ?? null}
          standards={getStandards(mode)}
          selectedNo={selected?.no ?? null}
          animate={baru}
          onSelect={(no) => {
            if (!result) return;
            const found = result.rules.find((r) => r.no === no);
            if (!found) return;
            setSelectedId(found.id);
            if (
              filter === "perlu" &&
              !rulePerluDiperbaiki(found, featuredImageConfirmed)
            ) {
              setFilter("semua");
            }
          }}
        />
        <CountLegend rules={result?.rules ?? null} />
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(340px,1fr)_minmax(300px,0.8fr)] lg:grid-rows-[minmax(0,1fr)]">
        <div
          ref={tabelRef}
          className="min-h-0 bg-lembar lg:overflow-auto lg:border-r lg:border-garis lg:[contain:paint]"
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
            standards={getStandards(mode)}
            selectedId={selectedId}
            filter={filter}
            manualChecked={featuredImageConfirmed}
            animate={baru}
            onSelect={setSelectedId}
            onFilter={setFilter}
            onEnterDetail={fokusDetail}
          />
        </div>

        <div className="flex min-h-0 flex-col bg-lembar lg:overflow-hidden lg:[contain:paint]">
          {result && selected ? (
            <>
              <div
                ref={detailRef}
                tabIndex={-1}
                className="max-h-[70dvh] min-h-0 shrink-0 overflow-auto outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-baja lg:max-h-[60%]"
              >
                <DetailStandar
                  rule={selected}
                  result={result}
                  manualChecked={featuredImageConfirmed}
                  onManualCheckedChange={setFeaturedImageConfirmed}
                  onLihatDiNaskah={lihatDiNaskah}
                />
              </div>
              <div className="flex min-h-[35dvh] flex-1 flex-col border-t border-garis lg:min-h-[35%] lg:overflow-hidden">
                <div className="flex h-8 shrink-0 items-center border-b border-garis bg-rangka/45 px-4">
                  <h2 className="text-13 font-semibold text-baja">Struktur artikel</h2>
                </div>
                <div className="min-h-0 flex-1 overflow-auto">
                  <StructurePreview result={result} />
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex h-8 shrink-0 items-center border-b border-garis bg-rangka/45 px-4">
                <h2 className="text-13 font-semibold text-baja">Struktur artikel</h2>
              </div>
              <div className="min-h-0 flex-1 overflow-auto">
                {result ? (
                  <StructurePreview result={result} />
                ) : (
                  <p className="px-4 py-3 text-12 text-baja-sedang">
                    Belum ada naskah yang diperiksa.
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
