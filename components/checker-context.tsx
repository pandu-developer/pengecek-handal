"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { AnalysisResult } from "@/lib/types";

interface CheckerState {
  result: AnalysisResult | null;
  setResult: (result: AnalysisResult | null) => void;
}

const CheckerContext = createContext<CheckerState | null>(null);

export function CheckerProvider({ children }: { children: ReactNode }) {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  return (
    <CheckerContext.Provider value={{ result, setResult }}>{children}</CheckerContext.Provider>
  );
}

export function useChecker(): CheckerState {
  const state = useContext(CheckerContext);
  if (!state) throw new Error("useChecker harus dipakai di dalam CheckerProvider.");
  return state;
}
