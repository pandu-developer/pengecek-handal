import type { CheckerMode } from "../types";
import { KONTEN_MODE } from "./konten";
import { PENDUKUNG_MODE } from "./pendukung";
import type { ModeConfig } from "./types";

export const MODE_CONFIGS: Record<CheckerMode, ModeConfig> = {
  pendukung: PENDUKUNG_MODE,
  konten: KONTEN_MODE,
};

export const MODE_LIST: ModeConfig[] = [PENDUKUNG_MODE, KONTEN_MODE];

export const DEFAULT_MODE: CheckerMode = "pendukung";

export function getModeConfig(mode: CheckerMode): ModeConfig {
  return MODE_CONFIGS[mode] ?? MODE_CONFIGS[DEFAULT_MODE];
}

export type { CheckerMode } from "../types";
export type {
  ModeConfig,
  StandardConfig,
  StandardRow,
  WeightConfig,
} from "./types";
