import type { BmiCategory, RecoveryLevel, WeightDeltaKind } from "./enums";

export interface WeightDelta {
  kind: WeightDeltaKind;
  /** kg versus the previous log; only when kind is "Change". */
  diff: number | null;
  /** Whether the change moves toward the target weight; only when kind is "Change". */
  good: boolean | null;
}

/** Mirrors the API's DashboardSummaryDto (GET /api/dashboard/summary). */
export interface DashboardSummary {
  currentWeight: number;
  bodyFat: number | null;
  delta: WeightDelta;
  remainingKg: number;
  progressPercent: number;
  bmi: number;
  bmiCategory: BmiCategory;
  recoveryScore: number;
  recoveryLevel: RecoveryLevel;
  avgSleep: number;
  avgEnergy: number;
  totalChangeKg: number;
  logCount: number;
}
