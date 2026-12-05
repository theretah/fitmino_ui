import type { Soreness } from "../enums";

/** Mirrors the API's LogDto. `date` is a "yyyy-MM-dd" string. */
export interface DailyLog {
  id: string;
  date: string;
  weight: number;
  bodyFat: number | null;
  sleep: number;
  energy: number; // 1..10
  soreness: Soreness;
  calories: number; // 0 = not recorded
  protein: number; // 0 = not recorded
  notes: string | null;
  createdAtUtc: string;
}

/** Body of POST /api/logs and PUT /api/logs/{id}. */
export interface SaveLogRequest {
  date: string;
  weight: number;
  bodyFat: number | null;
  sleep: number;
  energy: number;
  soreness: Soreness;
  calories: number;
  protein: number;
  notes: string | null;
}
