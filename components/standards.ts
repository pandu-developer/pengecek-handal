import { getModeConfig, type CheckerMode, type StandardRow } from "@/lib/standards";

export type { StandardRow };

/** Daftar acuan 13 poin standar perusahaan (mode Artikel Pendukung). */
export const STANDARDS: StandardRow[] = getModeConfig("pendukung").rows;

export function getStandards(mode: CheckerMode): StandardRow[] {
  return getModeConfig(mode).rows;
}
