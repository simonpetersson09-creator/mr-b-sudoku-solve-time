import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, BarChart3, Flame } from "lucide-react";
import { supabase } from "@/lib/auth/client";
import { getMonthlyMostActive } from "@/lib/backend/online.functions";
import { readPageCache, writePageCache } from "@/lib/page-cache";
import { LEVELS, isLevel, type Level } from "@/lib/sudoku/engine";
import { LEVEL_KEY, formatTime } from "@/lib/sudoku/format";
import { loadAllTime, loadProgress, type AllTimeStats } from "@/lib/player/storage";
import { type Progress } from "@/lib/player/unlock";
import { bestTimeOnCurrentLevel, currentLevel } from "@/lib/player/summary";
import { useTranslation } from "@/lib/i18n";
import { reportAppEvent } from "@/lib/backend/report";
import { platform } from "@/lib/backend/telemetry";
import { previewAllTimeStats, previewMonthlyRows, previewProgress, previewStatsEnabled } from "@/lib/player/stats-preview";

export const Route = createFileRoute("/stats")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Statistik – Mr.B. Sudoku" },
      { name: "description", content: "Spelade Sudoku, vinster och bästa tid per nivå." },
      { property: "og:title", content: "Statistik – Mr.B. Sudoku" },
      { property: "og:description", content: "Spelade Sudoku, vinster och bästa tid per nivå." },
    ],
  }),
  component: StatsPage,
});

function StatsPage() {
  const { t } = useTranslation();
  const [s, setS] = useState<AllTimeStats | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  useEffect(() => {
    const showPreviewExamples = previewStatsEnabled(import.meta.env.DEV, platform());
    setS(showPreviewExamples ? previewAllTimeStats : loadAllTime());
    setProgress(showPreviewExamples ? previewProgress : loadProgress());
    if (platform() !== "web") reportAppEvent("stats_opened");
  }, []);
  return (
    <main className="app-screen">
      <div className="home-stack">
        <div className="relative mb-3 flex items-center justify-center">
          <Link to="/" className="absolute left-0 flex items-center gap-1.5 rounded-full border border-border/60 bg-secondary/70 px-3 py-1.5 text-xs font-semibold text-secondary-foreground transition-colors hover:border-gold/60 hover:text-gold"><ArrowLeft size={14} /> {t("back")}</Link>
          <h1 className="brand-title w-full px-16 text-center text-3xl">{t("statsTitle")}</h1>
        </div>
        {s && progress && <Summary s={s} progress={progress} />}
        {s && (
          <div className="mb-2 space-y-1 px-2">
            <div className="flex items-center justify-center gap-1.5">
              <BarChart3 className="h-4 w-4 text-gold" />
              <h2 className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground/80">{t("statsMineTitle")}</h2>
            </div>
            <p className="text-center text-[11px] text-muted-foreground/70">{t("statsMineSubtitle")}</p>
          </div>
        )}
        {s && (
          <section className="overflow-hidden rounded-2xl border border-border/40 bg-secondary/50 text-sm">
            <div className="grid grid-cols-[minmax(0,1fr)_2.2rem_2.2rem_3.1rem_3.1rem] gap-1 px-3 pb-1.5 pt-2 text-right text-[9px] leading-tight text-muted-foreground">
              <span className="text-left font-display text-[11px] font-bold text-foreground">{t("statsAllTime")}</span>
              <span>{t("statPlayed")}</span><span>{t("statWins")}</span><span>{t("statBestTime")}</span><span>{t("statAvgTime")}</span>
            </div>
            {LEVELS.map((l) => {
              const x = s[l];
              return (
                <div key={l} className="grid h-7 grid-cols-[minmax(0,1fr)_2.2rem_2.2rem_3.1rem_3.1rem] items-center gap-1 border-t border-border/20 px-3 text-right font-display tabular-nums">
                  <span className="truncate text-left font-sans text-[10px] font-bold uppercase leading-none text-foreground">{t(LEVEL_KEY[l])}</span>
                  <span className="text-[11px] font-bold text-foreground">{x.played}</span>
                  <span className="text-[11px] font-bold text-foreground">{x.wins}</span>
                  <span className="text-[11px] font-bold text-gold">{x.bestMs != null ? formatTime(x.bestMs) : "–"}</span>
                  <span className="text-[11px] text-muted-foreground">{x.played ? formatTime(x.totalMs / x.played) : "–"}</span>
                </div>
              );
            })}
          </section>
        )}
        <p className="mt-1 px-2 text-center text-[11px] text-muted-foreground">{t("statsNote")}</p>
        <MonthlyMostActive />
      </div>
    </main>
  );
}

type Board = Awaited<ReturnType<typeof getMonthlyMostActive>>;

/** One row of headline numbers: everything solved, the best time and the level open right now. */
function Summary({ s, progress }: { s: AllTimeStats; progress: Progress }) {
  const { t, lang } = useTranslation();
  const total = LEVELS.reduce((n, l) => n + s[l].played, 0);
  const now = currentLevel(progress);
  const best = bestTimeOnCurrentLevel(s, progress);
  return (
    <section className="mb-1 grid grid-cols-3 gap-1.5">
      <div className="rounded-2xl border border-border/40 bg-secondary/50 px-2 py-2 text-center">
        <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-muted-foreground/80">{t("statPlayed")}</p>
        <p className="font-display text-xl font-bold tabular-nums text-gold">{total.toLocaleString(lang)}</p>
      </div>
      <div className="rounded-2xl border border-border/40 bg-secondary/50 px-2 py-2 text-center">
        <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-muted-foreground/80">{t("statBestTime")}</p>
        <p className="font-display text-xl font-bold tabular-nums text-gold">{best != null ? formatTime(best) : "–"}</p>
      </div>
      <div className="rounded-2xl border border-border/40 bg-secondary/50 px-2 py-2 text-center">
        <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-muted-foreground/80">{t("level")}</p>
        <p className="truncate pt-1 text-[11px] font-bold uppercase leading-tight text-foreground">{t(LEVEL_KEY[now])}</p>
      </div>
    </section>
  );
}

/** Same layout as Ludo/Yatzy's "Månadens flitigaste": finished Sudoku games this month, top 10. */
function MonthlyMostActive() {
  const { t, lang } = useTranslation();
  const [board, setBoard] = useState<Board | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const showPreviewExamples = previewStatsEnabled(import.meta.env.DEV, platform());
    if (showPreviewExamples) {
      setBoard({ me: "preview-noah", rows: previewMonthlyRows });
      setLoading(false);
      return;
    }
    let alive = true;
    const cached = readPageCache<Board>("stats-monthly");
    if (cached) { setBoard(cached); setLoading(false); }
    void supabase.auth.getSession().then(({ data }) => (data.session ? getMonthlyMostActive() : null))
      .then((b) => { if (alive && b) { setBoard(b); writePageCache("stats-monthly", b); } })
      .catch(() => {})
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);
  const rows = board?.rows ?? [];
  const me = board?.me;
  const podium = rows.length >= 3 ? rows.slice(0, 3) : [];
  const rest = podium.length ? rows.slice(3) : rows;
  return (
    <section className="mt-5 space-y-2">
      <div className="flex items-center justify-center gap-1.5 px-2">
        <Flame className="h-4 w-4 text-gold" />
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground/80">{t("hofGamesTitle")}</p>
      </div>
      <p className="-mt-1 px-2 text-center text-[11px] text-muted-foreground/70">{t("hofGamesSubtitle")}</p>
      {podium.length > 0 && (
        <div className="flex items-end gap-1.5">
          {[1, 0, 2].map((i) => {
            const p = podium[i];
            if (!p) return null;
            const first = i === 0;
            const lv = isLevel(p.top_level) ? p.top_level : null;
            return (
              <div key={p.user_id} className={`min-w-0 flex-1 rounded-2xl border text-center ${first ? "border-gold/50 bg-gold/10 pb-3 pt-3" : "border-border/40 bg-secondary/50 pb-2 pt-2"} ${p.user_id === me ? "ring-1 ring-primary/60" : ""}`}>
                <span className="text-xl leading-none" aria-hidden="true">{["🥇", "🥈", "🥉"][i]}</span>
                <p className="mt-1 truncate text-xs font-semibold text-foreground">{p.display_name}</p>
                {lv && <span className={`mx-auto mt-1 inline-block max-w-full truncate rounded-md border px-1.5 py-px text-[9px] font-semibold ${first ? "border-gold/50 bg-gold/15 text-gold" : "border-border/60 text-foreground/80"}`}>{t(LEVEL_KEY[lv])}</span>}
                <p className="font-display text-base font-bold tabular-nums text-gold">{p.games.toLocaleString(lang)}</p>
                <p className="text-[10px] tabular-nums text-muted-foreground">{p.games_24h ? `+ ${p.games_24h.toLocaleString(lang)}` : "—"}</p>
              </div>
            );
          })}
        </div>
      )}
      {rest.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-border/40 bg-secondary/50">
          <div className="flex justify-end gap-3 px-3 pb-1 pt-2 text-[10px] text-muted-foreground">
            <span className="w-14 text-right">24h</span>
            <span className="w-12 text-right">{t("hofGames")}</span>
          </div>
          {rest.map((p, i) => {
            const rank = podium.length ? i + 4 : i + 1;
            const lv = isLevel(p.top_level) ? p.top_level : null;
            return (
              <div key={p.user_id} className={`flex items-center gap-2.5 px-3 py-2 ${i > 0 || !podium.length ? "border-t border-border/20" : ""} ${p.user_id === me ? "bg-primary/10" : ""}`}>
                <span className="w-7 shrink-0 text-center font-display font-bold tabular-nums text-muted-foreground">{rank}</span>
                <div className="flex min-w-0 flex-1 items-center gap-1.5">
                  <p className="truncate text-sm font-semibold text-foreground">{p.display_name}</p>
                  {lv && <span className="shrink-0 rounded-md border border-border/60 px-1.5 py-px text-[9px] font-semibold text-foreground/80">{t(LEVEL_KEY[lv])}</span>}
                </div>
                <p className="w-14 shrink-0 text-right font-display text-sm tabular-nums text-muted-foreground">{p.games_24h ? `+ ${p.games_24h.toLocaleString(lang)}` : "—"}</p>
                <p className="w-12 shrink-0 text-right font-display text-base font-bold tabular-nums text-gold">{p.games.toLocaleString(lang)}</p>
              </div>
            );
          })}
        </div>
      )}
      {loading && rows.length === 0 && <div className="rounded-2xl border border-border/40 bg-secondary/50 p-4 text-sm text-muted-foreground">{t("loading")}</div>}
      {!loading && rows.length === 0 && <div className="rounded-2xl border border-border/40 bg-secondary/50 p-4 text-sm text-muted-foreground">{t("hofEmpty")}</div>}
    </section>
  );
}
