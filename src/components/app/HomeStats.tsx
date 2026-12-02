import { useEffect, useState } from "react";
import { ChevronDown, Grid3x3 } from "lucide-react";
import { LEVELS } from "@/lib/sudoku/engine";
import { LEVEL_KEY, formatTime } from "@/lib/sudoku/format";
import { emptyAllTime, loadAllTime, type AllTimeStats } from "@/lib/player/storage";
import { useTranslation } from "@/lib/i18n";

/** Grid columns for the level cards and how many of them a card may take. */
const COLS = 2;
/** Written out so Tailwind keeps the classes. */
const SPAN_CLS = ["col-span-1", "col-span-2", "col-span-3"];

/** Home "your numbers": every finished game, with per-level details on tap. */
export function HomeStats() {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const [s, setS] = useState<AllTimeStats>(emptyAllTime);
  useEffect(() => setS(loadAllTime()), []);

  const played = LEVELS.reduce((n, l) => n + s[l].played, 0);
  const card = "flex min-h-[63px] flex-col items-center justify-center gap-1 py-2 sm:py-2.5 px-1.5 rounded-2xl bg-secondary/60 border border-border/50";
  const numLabel = "text-[8px] font-semibold uppercase tracking-wider text-muted-foreground";
  const numValue = "font-display text-sm font-bold leading-none tabular-nums";

  /** One number with its meaning written above it. */
  const num = (label: string, value: string) => (
    <span className="flex flex-col items-center gap-0.5">
      <span className={numLabel}>{label}</span>
      <span className={numValue}>{value}</span>
    </span>
  );

  return (
    <div className="relative w-full max-w-md space-y-2.5 px-5 pb-6 pt-4">
      <div className="mb-1 flex w-full items-center justify-center gap-1.5">
        <span className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">{t("statsTitle")} · {t("statsAllTime")}</span>
      </div>
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-label={`${t("statGamesShort")}: ${played}`}
        aria-expanded={expanded}
        aria-controls="home-level-stats"
        className={`${card} relative w-full transition-colors hover:border-gold/50`}
      >
        <Grid3x3 className="h-3 w-3 text-primary/70" />
        <span className="font-display text-lg font-black leading-none tabular-nums text-foreground sm:text-xl">{played}</span>
        <span className="max-w-full truncate text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">{t("statGamesShort")}</span>
        <ChevronDown className={`absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-transform duration-200 ${expanded ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {expanded && (
        <div id="home-level-stats" className="grid grid-cols-2 gap-2">
          {LEVELS.map((l, i) => {
            // The last level fills the rest of its row, so it never sits alone as a narrow card.
            const span = COLS - ((LEVELS.length - 1) % COLS);
            const wide = i === LEVELS.length - 1 && span > 1;
            const best = s[l].bestMs != null ? formatTime(s[l].bestMs) : "–";
            if (wide) {
              return (
                <div key={l} className={`${SPAN_CLS[span - 1]} flex min-h-[63px] items-center justify-between gap-3 rounded-2xl border border-border/50 bg-secondary/60 px-3 py-2`}>
                  <span className="text-[9px] font-semibold uppercase tracking-wider text-gold">{t(LEVEL_KEY[l])}</span>
                  <span className="flex items-center gap-4">
                    <span className="flex flex-col items-end gap-0.5">
                      <span className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">{t("statBestTime")}</span>
                      <span className={numValue}>{best}</span>
                    </span>
                    <span className="flex flex-col items-end gap-0.5">
                      <span className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">{t("statPlayed")}</span>
                      <span className={numValue}>{s[l].played}</span>
                    </span>
                  </span>
                </div>
              );
            }
            return (
              <div key={l} className={card}>
                <span className="max-w-full truncate text-[9px] font-semibold uppercase tracking-wider text-gold">{t(LEVEL_KEY[l])}</span>
                <span className="flex items-end gap-3">
                  {num(t("statBestTime"), best)}
                  {num(t("statPlayed"), String(s[l].played))}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
