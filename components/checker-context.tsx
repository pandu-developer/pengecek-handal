"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import type { AnalysisResult, CheckerMode, RuleLocation } from "@/lib/types";
import { DEFAULT_MODE } from "@/lib/standards";

export type PanelTab = "naskah" | "data";
export type NaskahMode = "tulis" | "periksa";

export interface SorotNaskah {
  lokasi: RuleLocation;
  nonce: number;
}

interface CheckerState {
  /** Mode standar yang dipilih; default Artikel Pendukung. */
  mode: CheckerMode;
  setMode: (mode: CheckerMode) => void;
  result: AnalysisResult | null;
  setResult: (result: AnalysisResult | null) => void;
  /** Hasil masih ditampilkan, tetapi naskah/data sudah berubah. */
  usang: boolean;
  tandaiUsang: () => void;
  /** Status centang manual untuk standar 12 (gambar unggulan). */
  featuredImageConfirmed: boolean;
  setFeaturedImageConfirmed: (value: boolean) => void;
  /** Baris standar yang dipilih bersama oleh tabel dan naskah. */
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
  tab: PanelTab;
  setTab: (tab: PanelTab) => void;
  modeNaskah: NaskahMode;
  setModeNaskah: (mode: NaskahMode) => void;
  /** Permintaan menggulir dan menyorot satu lokasi di NaskahView. */
  sorot: SorotNaskah | null;
  lihatDiNaskah: (lokasi: RuleLocation) => void;
  /** Pesan galat input yang ditampilkan di atas tabel inspeksi. */
  inputError: string | null;
  setInputError: (message: string | null) => void;
  /** Menjalankan pemeriksaan ulang yang sama dengan tombol di panel kiri. */
  periksaUlang: () => void;
  daftarkanPeriksaUlang: (fn: (() => void) | null) => void;
}

const CheckerContext = createContext<CheckerState | null>(null);

export function CheckerProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<CheckerMode>(DEFAULT_MODE);
  const [result, setResultState] = useState<AnalysisResult | null>(null);
  const [usang, setUsang] = useState(false);
  const [featuredImageConfirmed, setFeaturedImageConfirmedState] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tab, setTab] = useState<PanelTab>("naskah");
  const [modeNaskah, setModeNaskah] = useState<NaskahMode>("tulis");
  const [sorot, setSorot] = useState<SorotNaskah | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);
  const periksaUlangRef = useRef<(() => void) | null>(null);

  const daftarkanPeriksaUlang = useCallback((fn: (() => void) | null) => {
    periksaUlangRef.current = fn;
  }, []);

  const periksaUlang = useCallback(() => {
    periksaUlangRef.current?.();
  }, []);

  const setResult = useCallback((next: AnalysisResult | null) => {
    setResultState(next);
    setUsang(false);
    setSelectedId(null);
    setSorot(null);
    setModeNaskah(next ? "periksa" : "tulis");
    if (next) setTab("naskah");
  }, []);

  const setMode = useCallback((next: CheckerMode) => {
    setModeState(next);
    setResultState(null);
    setUsang(false);
    setSelectedId(null);
    setSorot(null);
    setModeNaskah("tulis");
    setInputError(null);
  }, []);

  const tandaiUsang = useCallback(() => setUsang(true), []);

  const setFeaturedImageConfirmed = useCallback((value: boolean) => {
    setFeaturedImageConfirmedState(value);
    setUsang(true);
  }, []);

  const lihatDiNaskah = useCallback((lokasi: RuleLocation) => {
    setTab("naskah");
    setModeNaskah("periksa");
    setSorot({ lokasi, nonce: Date.now() });
  }, []);

  return (
    <CheckerContext.Provider
      value={{
        mode,
        setMode,
        result,
        setResult,
        usang,
        tandaiUsang,
        featuredImageConfirmed,
        setFeaturedImageConfirmed,
        selectedId,
        setSelectedId,
        tab,
        setTab,
        modeNaskah,
        setModeNaskah,
        sorot,
        lihatDiNaskah,
        inputError,
        setInputError,
        periksaUlang,
        daftarkanPeriksaUlang,
      }}
    >
      {children}
    </CheckerContext.Provider>
  );
}

export function useChecker(): CheckerState {
  const state = useContext(CheckerContext);
  if (!state) throw new Error("useChecker harus dipakai di dalam CheckerProvider.");
  return state;
}
