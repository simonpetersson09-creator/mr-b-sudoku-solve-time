import { describe, expect, it } from "vitest";
import { friendStatsFrom } from "./friends";
import { emptyAllTime } from "./storage";
import { addFriendInput, cleanFriendStats, normalizeFriendCode } from "@/lib/backend/friends-inputs";

describe("friends", () => {
  it("shares played count and best time per level", () => {
    const s = emptyAllTime();
    s.hard = { played: 4, wins: 3, perfect: 1, bestMs: 312_000, totalMs: 1_500_000 };
    const out = friendStatsFrom(s);
    expect(out.hard).toEqual({ p: 4, b: 312_000 });
    expect(out.easy).toEqual({ p: 0, b: null });
  });
  it("normalizes codes and rejects invalid ones", () => {
    expect(normalizeFriendCode(" ab c 2 34 ")).toBe("ABC234");
    expect(addFriendInput({ code: "abc234" })).toEqual({ code: "ABC234" });
    expect(() => addFriendInput({ code: "ABC10O" })).toThrow("err:friend_not_found");
  });
  it("drops unknown levels and invalid numbers", () => {
    expect(cleanFriendStats({ easy: { p: -1, b: "x" }, bogus: { p: 1 } })).toEqual({ easy: { p: 0, b: null } });
  });
});
