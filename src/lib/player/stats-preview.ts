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
  { user_id: "preview-elin", display_name: "Elin", avatar: "🦊", avatar_image: "", country: "SE", games: 34, games_24h: 3 },
  { user_id: "preview-oskar", display_name: "Oskar", avatar: "🐼", avatar_image: "", country: "SE", games: 29, games_24h: 2 },
  { user_id: "preview-maja", display_name: "Maja", avatar: "🦉", avatar_image: "", country: "NO", games: 24, games_24h: 1 },
  { user_id: "preview-noah", display_name: "Noah", avatar: "🐯", avatar_image: "", country: "DK", games: 19, games_24h: 0 },
  { user_id: "preview-astrid", display_name: "Astrid", avatar: "🐨", avatar_image: "", country: "SE", games: 16, games_24h: 4 },
  { user_id: "preview-lucas", display_name: "Lucas", avatar: "🦁", avatar_image: "", country: "FI", games: 12, games_24h: 1 },
  { user_id: "preview-wilma", display_name: "Wilma", avatar: "🐸", avatar_image: "", country: "SE", games: 9, games_24h: 0 },
  { user_id: "preview-hugo", display_name: "Hugo", avatar: "🐵", avatar_image: "", country: "SE", games: 6, games_24h: 2 },
] satisfies MonthlyPreviewRow[];
