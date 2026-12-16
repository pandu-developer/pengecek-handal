import type { CheckerMode } from "../types";

export interface WeightConfig {
  weight: number;
  /** true = bila gagal, status artikel tidak boleh "Siap Terbit". */
  blocking: boolean;
}

export interface StandardRow {
  no: number;
  bagian: string;
  keterangan: string;
}

export interface StandardConfig {
  wordCount: { min: number; max?: number };
  paragraphPerSection: { min: number; max?: number };
  paragraphLength: {
    minLines: number;
    maxLines: number;
    charsPerLine: number;
    tolerance: number;
  };
  tags: { min: number };
  categories: { min: number };
  images: { min: number; max: number; maxKb: number };
  outboundAnchorMinWords?: number;
}

export interface ModeConfig {
  id: CheckerMode;
  label: string;
  description: string;
  reportTitle: string;
  standard: StandardConfig;
  weights: Record<string, WeightConfig>;
  rows: StandardRow[];
}
