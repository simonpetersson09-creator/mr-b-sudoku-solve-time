import { LEVELS } from "./online-inputs";

export type FriendLevelStats = { p: number; b: number | null };
export type FriendStats = Partial<Record<(typeof LEVELS)[number], FriendLevelStats>>;

/** Friend codes: 6 characters, no lookalikes (0/O, 1/I); spaces and case are ignored. */
export const normalizeFriendCode = (code: unknown) => String(code ?? "").replace(/\s/g, "").toUpperCase();
export const isFriendCode = (code: string) => /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/.test(code);

export const addFriendInput = (d: { code: string }) => {
  const code = normalizeFriendCode(d?.code);
  if (!isFriendCode(code)) throw new Error("err:friend_not_found");
  return { code };
};
export const removeFriendInput = (d: { friendId: string }) => {
  const id = String(d?.friendId ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("err:bad_action");
  return { friendId: id };
};

const MAX_MS = 100 * 3600_000;
/** Keeps only per-level played counts and best times; anything else is dropped. */
export function cleanFriendStats(raw: unknown): FriendStats {
  const out: FriendStats = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  const src = raw as Record<string, unknown>;
  for (const level of LEVELS) {
    const v = src[level];
    if (!v || typeof v !== "object") continue;
    const { p, b } = v as Record<string, unknown>;
    const played = typeof p === "number" && Number.isInteger(p) && p >= 0 && p <= 1_000_000 ? p : 0;
    const best = typeof b === "number" && Number.isInteger(b) && b > 0 && b <= MAX_MS ? b : null;
    out[level] = { p: played, b: best };
  }
  return out;
}
export const syncFriendStatsInput = (d: { stats: unknown }) => ({ stats: cleanFriendStats(d?.stats) });
