import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, BarChart3, ChevronRight, Copy, Grid3x3, Timer, Trophy, KeyRound, UserPlus, Users, X } from "lucide-react";
import { toast } from "sonner";
import { Capacitor } from "@capacitor/core";
import { Button } from "@/components/ui/button";
import { ensurePlayerSession } from "@/lib/auth/player";
import { addFriend, getFriends, removeFriend, syncFriendStats } from "@/lib/backend/friends.functions";
import { readPageCache, writePageCache } from "@/lib/page-cache";
import { LEVELS, type Level } from "@/lib/sudoku/engine";
import { LEVEL_KEY, formatTime } from "@/lib/sudoku/format";
import { loadAllTime, loadProgress } from "@/lib/player/storage";
import { bestTimeOnCurrentLevel, currentLevel } from "@/lib/player/summary";
import { friendStatsFrom } from "@/lib/player/friends";
import { errorMessage, useTranslation } from "@/lib/i18n";
import { platform } from "@/lib/backend/telemetry";
import { previewAllTimeStats, previewFriends, previewProgress, previewStatsEnabled } from "@/lib/player/stats-preview";

export const Route = createFileRoute("/friends")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Vänner – Mr.B. Sudoku" },
      { name: "description", content: "Lägg till vänner med kod och jämför spelade Sudoku och bästa tid per nivå." },
      { property: "og:title", content: "Vänner – Mr.B. Sudoku" },
      { property: "og:description", content: "Lägg till vänner med kod och jämför spelade Sudoku och bästa tid per nivå." },
    ],
  }),
  component: FriendsPage,
});

type State = Awaited<ReturnType<typeof getFriends>>;
const CACHE = "friends";

function SectionTitle({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-center gap-1.5 px-2">
      <span className="shrink-0 text-gold">{icon}</span>
      <h2 className="select-none text-center text-[11px] font-bold uppercase tracking-normal text-muted-foreground/80">{children}</h2>
    </div>
  );
}

function FriendsPage() {
  const { t, lang } = useTranslation();
  // Called directly, like the statistics page, so the native package's client works the same way.
  const load = getFriends, add = addFriend, remove = removeFriend, sync = syncFriendStats;
  const [state, setState] = useState<State | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  const apply = (s: State) => { setState(s); writePageCache(CACHE, s); };

  useEffect(() => {
    if (previewStatsEnabled(import.meta.env.DEV, platform())) { setState(previewFriends); setLoading(false); return; }
    let alive = true;
    const cached = readPageCache<State>(CACHE);
    if (cached) { setState(cached); setLoading(false); }
    void (async () => {
      try {
        await ensurePlayerSession();
        await sync({ data: { stats: friendStatsFrom(loadAllTime()) } }).catch(() => {});
        const s = await load();
        if (alive) { apply(s); setFailed(false); }
      } catch { if (alive) setFailed(true); }
      finally { if (alive) setLoading(false); }
    })();
    return () => { alive = false; };
  }, []);

  const onAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim() || busy) return;
    setBusy(true);
    try { apply(await add({ data: { code } })); setCode(""); toast.success(t("friendsAdded")); }
    catch (err) { toast.error(errorMessage(err, t)); }
    finally { setBusy(false); }
  };
  const onRemove = async (id: string) => {
    if (busy) return;
    setBusy(true);
    try { apply(await remove({ data: { friendId: id } })); setOpen(null); }
    catch (err) { toast.error(errorMessage(err, t)); }
    finally { setBusy(false); }
  };
  const invite = async () => {
    if (!state?.code) return;
    const text = t("friendsInviteText", { code: state.code });
    // Share synchronously from the tap: an await before navigator.share loses the browser's tap permission.
    try {
      if (Capacitor.isNativePlatform()) { const { Share } = await import("@capacitor/share"); await Share.share({ title: "Mr.B. Sudoku", text }); return; }
      if (typeof navigator.share === "function") { await navigator.share({ title: "Mr.B. Sudoku", text }); return; }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return; // player closed the share sheet
    }
    try { await navigator.clipboard.writeText(text); toast.success(t("friendsCopied")); }
    catch { toast(text, { duration: 10000 }); }
  };
  const copyCode = async () => {
    if (!state?.code) return;
    try { await navigator.clipboard.writeText(state.code); toast.success(t("friendsCopied")); } catch { toast(state.code, { duration: 10000 }); }
  };

  const friends = state?.friends ?? [];
  // Most solved first, so the list reads as a small competition between friends.
  const ranked = friends.map((f) => ({ f, total: LEVELS.reduce((n, l) => n + (f.stats[l]?.p ?? 0), 0) }))
    .sort((x, y) => y.total - x.total || x.f.name.localeCompare(y.f.name));
  return (
    <main className="app-screen">
      <div className="home-stack !gap-5">
        <header className="relative flex min-h-11 items-center justify-center">
          <Button asChild variant="ghost" className="absolute left-0 h-auto min-h-9 gap-1 rounded-full border border-border/60 bg-secondary/70 px-2.5 py-1.5 text-xs font-semibold text-secondary-foreground hover:border-gold/60 hover:bg-secondary/70 hover:text-gold">
            <Link to="/" aria-label={t("back")}><ArrowLeft size={14} /> {t("back")}</Link>
          </Button>
          <h1 className="brand-title w-full px-[76px] text-center text-xl leading-tight tracking-normal min-[390px]:text-2xl [overflow-wrap:anywhere]">{t("friendsTitle")}</h1>
        </header>
        <p className="-mt-4 px-4 text-center text-[11px] text-muted-foreground/70">{t("friendsSubtitle")}</p>

        <section className="space-y-2">
          <SectionTitle icon={<Users size={14} />}>{t("friendsListTitle")}</SectionTitle>
          {friends.length > 0 && (
            <div className="overflow-hidden rounded-2xl border border-border/40 bg-secondary/50">
              {ranked.map(({ f, total }, rank) => {
                const expanded = open === f.id;
                // Highest level the friend has finished at least once, with the best time there.
                const top = [...LEVELS].reverse().find((l) => (f.stats[l]?.p ?? 0) > 0);
                const topBest = top ? f.stats[top]?.b ?? null : null;
                return (
                  <div key={f.id} className={`border-t border-border/40 first:border-t-0 ${rank === 0 ? "bg-gold/10 ring-1 ring-inset ring-gold/50" : ""}`}>
                    <button type="button" onClick={() => setOpen(expanded ? null : f.id)} aria-expanded={expanded} className="flex w-full items-center gap-2 px-2.5 py-3 text-left">
                      <span className="w-5 shrink-0 text-center text-base leading-none" aria-hidden="true">{["🥇", "🥈", "🥉"][rank] ?? ""}</span>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold/15 font-display text-sm font-bold text-gold">{f.name.slice(0, 1).toUpperCase()}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-foreground">{f.name}</span>
                        {top && <span className={`mt-0.5 inline-block max-w-full truncate rounded-md border px-1.5 py-px text-[10px] font-semibold ${rank === 0 ? "border-gold/50 bg-gold/15 text-gold" : "border-border/60 text-foreground/80"}`}>{t(LEVEL_KEY[top])}</span>}
                      </span>
                      <span className="flex w-11 shrink-0 flex-col items-center border-l border-border/40 pl-1.5">
                        <span className="flex items-center gap-1 font-display text-sm font-bold tabular-nums text-foreground"><Grid3x3 size={12} className="text-primary" />{total.toLocaleString(lang)}</span>
                        <span className="text-[9px] text-muted-foreground">{t("friendsSolved")}</span>
                      </span>
                      <span className="flex w-14 shrink-0 flex-col items-center border-l border-border/40 pl-1.5">
                        <span className="flex items-center gap-1 font-display text-sm font-bold tabular-nums text-gold"><Timer size={12} className="text-primary" />{topBest != null ? formatTime(topBest) : "–"}</span>
                        <span className="text-[9px] text-muted-foreground">{t("statBestTime")}</span>
                      </span>
                      <ChevronRight size={18} aria-hidden="true" className={`shrink-0 text-muted-foreground transition-transform duration-200 ${expanded ? "rotate-90 text-gold" : ""}`} />
                    </button>
                    {expanded && (
                      <div className="px-3 pb-3">
                        <div className="grid grid-cols-[minmax(0,1fr)_3rem_3.6rem] gap-x-2 px-1 pb-1 text-[9px] font-bold uppercase text-muted-foreground/80">
                          <span>{t("level")}</span><span className="text-right">{t("statPlayed")}</span><span className="text-right">{t("statBestTime")}</span>
                        </div>
                        {LEVELS.map((l) => {
                          const s = f.stats[l];
                          return (
                            <div key={l} className="grid h-7 grid-cols-[minmax(0,1fr)_3rem_3.6rem] items-center gap-x-2 rounded-lg px-1 odd:bg-background/20">
                              <span className="truncate text-[10px] font-semibold uppercase text-foreground/90">{t(LEVEL_KEY[l])}</span>
                              <span className="text-right font-display text-sm tabular-nums text-foreground">{(s?.p ?? 0).toLocaleString(lang)}</span>
                              <span className="text-right font-display text-sm tabular-nums text-gold">{s?.b != null ? formatTime(s.b) : "–"}</span>
                            </div>
                          );
                        })}
                        <button type="button" onClick={() => onRemove(f.id)} disabled={busy} className="mt-2 flex w-full items-center justify-center gap-1 rounded-xl border border-destructive/40 py-2 text-xs font-semibold text-destructive">
                          <X size={14} /> {t("friendsRemove")}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
          {loading && friends.length === 0 && <div className="rounded-2xl border border-border/40 bg-secondary/50 p-4 text-center text-sm text-muted-foreground">{t("loading")}</div>}
          {!loading && friends.length === 0 && <div className="rounded-2xl border border-border/40 bg-secondary/50 p-4 text-center text-sm text-muted-foreground">{failed ? t("friendsOffline") : t("friendsEmpty")}</div>}
        </section>
        <section className="-mt-2 space-y-2">
          <Button type="button" onClick={invite} disabled={!state?.code} variant="outline" className="h-12 w-full gap-2 rounded-2xl border-primary/60 bg-primary/10 text-base font-semibold text-foreground hover:bg-primary/15">
            <UserPlus size={18} className="text-primary" /> {t("friendsInvite")}
          </Button>
          <button type="button" onClick={copyCode} disabled={!state?.code} className="mx-auto flex items-center gap-2 text-xs text-muted-foreground">
            <KeyRound size={12} className="text-gold" /> {t("friendsMyCode")}: <span className="font-display text-sm font-bold tracking-[0.2em] text-gold">{state?.code || "······"}</span> <Copy size={12} />
          </button>
        </section>

        <section className="space-y-2">
          <SectionTitle icon={<UserPlus size={14} />}>{t("friendsAddTitle")}</SectionTitle>
          <form onSubmit={onAdd} className="flex gap-2 rounded-2xl border border-border/40 bg-secondary/50 p-2">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 8))}
              placeholder={t("friendsCodePlaceholder")}
              aria-label={t("friendsCodePlaceholder")}
              autoCapitalize="characters" autoComplete="off" spellCheck={false}
              className="min-w-0 flex-1 rounded-xl border border-border/60 bg-background/40 px-3 py-2 font-display text-base tracking-[0.2em] text-foreground outline-hidden focus:border-primary"
            />
            <Button type="submit" disabled={busy || !code.trim()} className="shrink-0 rounded-xl">{t("friendsAdd")}</Button>
          </form>
        </section>

        <MyStats />
      </div>
    </main>
  );
}

/** The player's own numbers, so they can compare themselves with their friends. */
function MyStats() {
  const { t, lang } = useTranslation();
  const [data, setData] = useState<{ total: number; best: number | null; level: Level } | null>(null);
  useEffect(() => {
    const preview = previewStatsEnabled(import.meta.env.DEV, platform());
    const s = preview ? previewAllTimeStats : loadAllTime();
    const progress = preview ? previewProgress : loadProgress();
    setData({ total: LEVELS.reduce((n, l) => n + s[l].played, 0), best: bestTimeOnCurrentLevel(s, progress), level: currentLevel(progress) });
  }, []);
  const cell = "flex min-w-0 flex-col items-center gap-0.5 px-1 py-2.5";
  return (
    <section className="rounded-2xl border border-border/40 bg-secondary/50">
      <div className="flex items-center justify-between gap-2 px-3 pt-3">
        <span className="flex min-w-0 items-center gap-1.5 text-sm font-bold text-foreground"><BarChart3 size={15} className="shrink-0 text-primary" /><span className="truncate">{t("friendsMyStats")}</span></span>
        <Link to="/stats" className="flex shrink-0 items-center gap-0.5 text-xs font-semibold text-muted-foreground hover:text-gold">{t("friendsSeeMore")} <ChevronRight size={14} /></Link>
      </div>
      <div className="grid grid-cols-3 divide-x divide-border/40 pb-1">
        <div className={cell}><Grid3x3 size={16} className="text-primary" /><span className="font-display text-lg font-bold tabular-nums text-foreground">{data ? data.total.toLocaleString(lang) : "–"}</span><span className="text-[10px] text-muted-foreground">{t("friendsSolved")}</span></div>
        <div className={cell}><Timer size={16} className="text-gold" /><span className="font-display text-lg font-bold tabular-nums text-gold">{data?.best != null ? formatTime(data.best) : "–"}</span><span className="text-[10px] text-muted-foreground">{t("statBestTime")}</span></div>
        <div className={cell}><Trophy size={16} className="text-gold" /><span className="w-full truncate text-center text-xs font-bold uppercase leading-7 text-foreground">{data ? t(LEVEL_KEY[data.level]) : "–"}</span><span className="text-[10px] text-muted-foreground">{t("level")}</span></div>
      </div>
    </section>
  );
}
