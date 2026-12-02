import type { AllTimeStats } from "@/lib/player/storage";
import { highestUnlocked, type Progress } from "@/lib/player/unlock";

/** The hardest level the player may start right now. */
export const currentLevel = (p: Progress) => highestUnlocked(p);

/**
 * Best finished time on the level the player is on right now.
 * Null when that level has no solved game yet, so the card stays empty instead
 * of showing a time from an easier level.
 */
export const bestTimeOnCurrentLevel = (at: AllTimeStats, p: Progress): number | null =>
  at[highestUnlocked(p)].bestMs;
