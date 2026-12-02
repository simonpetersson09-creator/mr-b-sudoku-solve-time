import type { Database } from "@/integrations/supabase/types";
import type { AllTimeStats } from "@/lib/player/storage";
import type { Progress } from "@/lib/player/unlock";

export type MonthlyPreviewRow = Database["public"]["Functions"]["get_monthly_most_active"]["Returns"][number];

/** Visual examples only: development web preview, never production or native apps. */
export const previewStatsEnabled = (development: boolean, devicePlatform: string) =>
  development && devicePlatform === "web";

export const previewAllTimeStats = {
  easy: { played: 18, wins: 16, perfect: 12, bestMs: 161_000, totalMs: 3_240_000 },
  medium: { played: 14, wins: 11, perfect: 7, bestMs: 312_000, totalMs: 5_040_000 },
  hard: { played: 9, wins: 7, perfect: 4, bestMs: 514_000, totalMs: 5_280_000 },
  expert: { played: 6, wins: 4, perfect: 2, bestMs: 848_000, totalMs: 5_760_000 },
  ultra: { played: 4, wins: 3, perfect: 1, bestMs: 1_184_000, totalMs: 5_520_000 },
  impossible: { played: 2, wins: 1, perfect: 0, bestMs: 1_880_000, totalMs: 4_680_000 },
  master: { played: 1, wins: 0, perfect: 0, bestMs: null, totalMs: 3_120_000 },
} satisfies AllTimeStats;

/** Unlock counts that match the example statistics, so the summary reads consistently. */
export const previewProgress = {
  easy: 18, medium: 14, hard: 9, expert: 6, ultra: 4, impossible: 2, master: 1,
} satisfies Progress;

export const previewMonthlyRows = [
  { user_id: "preview-elin", display_name: "Elin", avatar: "🦊", avatar_image: "", country: "SE", games: 34, games_24h: 3, top_level: "ultra" },
  { user_id: "preview-oskar", display_name: "Oskar", avatar: "🐼", avatar_image: "", country: "SE", games: 29, games_24h: 2, top_level: "master" },
  { user_id: "preview-maja", display_name: "Maja", avatar: "🦉", avatar_image: "", country: "NO", games: 24, games_24h: 1, top_level: "hard" },
  { user_id: "preview-noah", display_name: "Noah", avatar: "🐯", avatar_image: "", country: "DK", games: 19, games_24h: 0, top_level: "expert" },
  { user_id: "preview-astrid", display_name: "Astrid", avatar: "🐨", avatar_image: "", country: "SE", games: 16, games_24h: 4, top_level: "impossible" },
  { user_id: "preview-lucas", display_name: "Lucas", avatar: "🦁", avatar_image: "", country: "FI", games: 12, games_24h: 1, top_level: "medium" },
  { user_id: "preview-wilma", display_name: "Wilma", avatar: "🐸", avatar_image: "", country: "SE", games: 9, games_24h: 0, top_level: "easy" },
  { user_id: "preview-hugo", display_name: "Hugo", avatar: "🐵", avatar_image: "", country: "SE", games: 6, games_24h: 2, top_level: "medium" },
] satisfies MonthlyPreviewRow[];

/** Example friends for the preview only; never shown in the iPhone/Android apps. */
export const previewFriends = {
  code: "MRB7K2",
  friends: [
    { id: "00000000-0000-4000-8000-000000000001", name: "Elin", updatedAt: null, stats: { easy: { p: 24, b: 148_000 }, medium: { p: 15, b: 265_000 }, hard: { p: 9, b: 512_000 }, expert: { p: 4, b: 903_000 }, ultra: { p: 1, b: 1_420_000 }, impossible: { p: 0, b: null }, master: { p: 0, b: null } } },
    { id: "00000000-0000-4000-8000-000000000002", name: "Oskar", updatedAt: null, stats: { easy: { p: 31, b: 132_000 }, medium: { p: 22, b: 241_000 }, hard: { p: 14, b: 455_000 }, expert: { p: 8, b: 811_000 }, ultra: { p: 5, b: 1_196_000 }, impossible: { p: 2, b: 2_050_000 }, master: { p: 1, b: 2_890_000 } } },
    { id: "00000000-0000-4000-8000-000000000003", name: "Maja", updatedAt: null, stats: { easy: { p: 12, b: 175_000 }, medium: { p: 6, b: 318_000 }, hard: { p: 2, b: 640_000 }, expert: { p: 0, b: null }, ultra: { p: 0, b: null }, impossible: { p: 0, b: null }, master: { p: 0, b: null } } },
    { id: "00000000-0000-4000-8000-000000000004", name: "Noah", updatedAt: null, stats: { easy: { p: 7, b: 201_000 }, medium: { p: 3, b: 356_000 }, hard: { p: 0, b: null }, expert: { p: 0, b: null }, ultra: { p: 0, b: null }, impossible: { p: 0, b: null }, master: { p: 0, b: null } } },
  ],
};
