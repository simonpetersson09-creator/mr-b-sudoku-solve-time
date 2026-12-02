import { describe, expect, it } from "vitest";
import { LEVELS } from "@/lib/sudoku/engine";
import { highestUnlocked } from "@/lib/player/unlock";
import { previewAllTimeStats, previewMonthlyRows, previewProgress, previewStatsEnabled } from "./stats-preview";

describe("statistics preview examples", () => {
  it("only enables examples in the development web preview", () => {
    expect(previewStatsEnabled(true, "web")).toBe(true);
    expect(previewStatsEnabled(false, "web")).toBe(false);
    expect(previewStatsEnabled(true, "ios")).toBe(false);
    expect(previewStatsEnabled(true, "android")).toBe(false);
  });

  it("keeps monthly names unique and counts ordered and realistic", () => {
    expect(previewMonthlyRows).toHaveLength(8);
    expect(new Set(previewMonthlyRows.map((row) => row.user_id)).size).toBe(previewMonthlyRows.length);
    for (let i = 0; i < previewMonthlyRows.length; i += 1) {
      const row = previewMonthlyRows[i];
      expect(row.display_name.length).toBeGreaterThan(0);
      expect(row.games).toBeGreaterThan(0);
      expect(row.games_24h).toBeGreaterThanOrEqual(0);
      expect(row.games_24h).toBeLessThanOrEqual(row.games);
      // Every example row carries the level label shown after the name.
      expect(LEVELS).toContain(row.top_level);
      if (i > 0) expect(row.games).toBeLessThanOrEqual(previewMonthlyRows[i - 1].games);
    }
  });

  it("uses internally consistent example statistics for every level", () => {
    for (const level of LEVELS) {
      const stats = previewAllTimeStats[level];
      expect(stats.played).toBeGreaterThan(0);
      expect(stats.wins).toBeLessThanOrEqual(stats.played);
      expect(stats.perfect).toBeLessThanOrEqual(stats.wins);
      expect(stats.totalMs).toBeGreaterThanOrEqual(stats.played);
      if (stats.wins > 0) expect(stats.bestMs).toBeGreaterThan(0);
    }
  });

  it("keeps the example unlock counts equal to the example games and above easy", () => {
    for (const level of LEVELS) expect(previewProgress[level]).toBe(previewAllTimeStats[level].played);
    expect(highestUnlocked(previewProgress)).not.toBe("easy");
  });
});
