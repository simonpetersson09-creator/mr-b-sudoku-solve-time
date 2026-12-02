import { LEVELS } from "@/lib/sudoku/engine";
import type { AllTimeStats } from "./storage";
import type { FriendStats } from "@/lib/backend/friends-inputs";

/** What friends see: lifetime finished games and best time per level, nothing else. */
export function friendStatsFrom(s: AllTimeStats): FriendStats {
  const out: FriendStats = {};
  for (const l of LEVELS) out[l] = { p: s[l].played, b: s[l].bestMs != null ? Math.round(s[l].bestMs) : null };
  return out;
}
