import { describe, expect, it } from "vitest";
import { emptyAllTime } from "@/lib/player/storage";
import { emptyProgress } from "@/lib/player/unlock";
import { bestTimeOnCurrentLevel, currentLevel } from "./summary";

describe("headline summary", () => {
  it("uses the best time of the level the player is on, not the fastest of all levels", () => {
    const at = emptyAllTime();
    at.easy.bestMs = 120_000;
    at.master.bestMs = 5_000;
    const p = emptyProgress();
    expect(currentLevel(p)).toBe("easy");
    expect(bestTimeOnCurrentLevel(at, p)).toBe(120_000);
  });

  it("follows the unlocked level as more games are solved", () => {
    const at = emptyAllTime();
    at.easy.bestMs = 120_000;
    at.medium.bestMs = 300_000;
    at.hard.bestMs = 90_000;
    const p = emptyProgress();
    p.easy = 3;
    expect(currentLevel(p)).toBe("medium");
    expect(bestTimeOnCurrentLevel(at, p)).toBe(300_000);
    p.medium = 3;
    expect(currentLevel(p)).toBe("hard");
    expect(bestTimeOnCurrentLevel(at, p)).toBe(90_000);
  });

  it("shows nothing when the current level has no solved game yet", () => {
    const at = emptyAllTime();
    expect(at.easy.bestMs).toBeNull();
    expect(bestTimeOnCurrentLevel(at, emptyProgress())).toBeNull();
  });
});
