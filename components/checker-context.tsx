"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { AnalysisResult } from "@/lib/types";

interface CheckerState {
  result: AnalysisResult | null;
  setResult: (result: AnalysisResult | null) => void;
  /** Status centang manual untuk standar 12 (gambar unggulan). */
  featuredImageConfirmed: boolean;
  setFeaturedImageConfirmed: (value: boolean) => void;
}

const CheckerContext = createContext<CheckerState | null>(null);

export function CheckerProvider({ children }: { children: ReactNode }) {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [featuredImageConfirmed, setFeaturedImageConfirmed] = useState(false);
  return (
    <CheckerContext.Provider
      value={{ result, setResult, featuredImageConfirmed, setFeaturedImageConfirmed }}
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
