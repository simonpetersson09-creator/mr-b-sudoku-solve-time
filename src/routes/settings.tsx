import { knownConsentRows } from "@/lib/ads/ad-consent";
import { syncProfileName } from "@/lib/player/profile-name";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, BarChart3, Camera, Check, ChevronRight, Moon, Globe, ShieldCheck, Trash2, User, Vibrate } from "lucide-react";
import { AppVersion } from "@/components/AppVersion";
import { Button } from "@/components/ui/button";
import { DeletePlayerDataDialog } from "@/components/app/DeletePlayerDataDialog";
import { toast } from "sonner";
import { loadSettings, resetStats, saveSettings, type Settings } from "@/lib/player/storage";
import { adoptOwnAvatarFromServer, fileToAvatarDataUrl, setOwnAvatar, syncOwnAvatar, useOwnAvatar } from "@/lib/player/avatar";
import { LANGUAGES, setLanguage, useTranslation } from "@/lib/i18n";
import { reportAppEvent } from "@/lib/backend/report";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Inställningar – Mr.B. Sudoku" },
      { name: "description", content: "Spelarnamn, språk, spelhjälp och vibration." },
      { property: "og:title", content: "Inställningar – Mr.B. Sudoku" },
      { property: "og:description", content: "Spelarnamn, språk, spelhjälp och vibration." },
    ],
  }),
  component: SettingsPage,
});

// Settings reuse the statistics page's centered headings and teal/gold surfaces.
function Section({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <div className="flex items-center justify-center gap-1.5 px-2">
        <span className="shrink-0 text-gold">{icon}</span>
        <h2 className="select-none text-center text-[11px] font-bold uppercase tracking-normal text-muted-foreground/80">{title}</h2>
      </div>
      <div className="space-y-1.5">{children}</div>
    </section>
  );
}
function Card({ children }: { children: ReactNode }) {
  return <div className="overflow-hidden rounded-2xl border border-border/40 bg-secondary/50">{children}</div>;
}
function ToggleRow({ icon, label, description, value, onChange }: { icon: ReactNode; label: string; description?: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Button variant="ghost" type="button" role="switch" aria-checked={value} className={rowCls} onClick={() => onChange(!value)}>
      {icon}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{label}</p>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
      <span className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${value ? "bg-primary" : "border border-border bg-secondary"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-foreground shadow transition-all ${value ? "left-[18px]" : "left-0.5"}`} />
      </span>
    </Button>
  );
}
const rowCls = "flex h-auto min-h-12 w-full items-center justify-start gap-3 whitespace-normal rounded-none px-3 py-3 text-left text-foreground transition-colors hover:bg-secondary/80 hover:text-foreground active:bg-secondary/60";

function SettingsPage() {
  const { t, lang } = useTranslation();
  const [s, setS] = useState<Settings | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [adsOpen, setAdsOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const doResetStats = () => {
    if (!confirm(t("resetStatsConfirm"))) return;
    resetStats();
    toast.success(t("resetDone"));
  };
  const fileRef = useRef<HTMLInputElement>(null);
  const avatar = useOwnAvatar();
  // A picture saved while offline is uploaded as soon as the page is opened again,
  // and a device that has never seen the picture first takes the server copy.
  useEffect(() => { void adoptOwnAvatarFromServer().then(() => syncOwnAvatar()); }, []);
  const pick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      const shared = await setOwnAvatar(await fileToAvatarDataUrl(file));
      toast.success(shared ? t("avatarSaved") : t("avatarLocalOnly"));
    } catch {
      toast.error(t("genericError"));
    } finally {
      setBusy(false);
    }
  };
  const removePicture = async () => {
    setBusy(true);
    const shared = await setOwnAvatar(null);
    setBusy(false);
    toast.success(shared ? t("avatarRemoved") : t("avatarLocalOnly"));
  };
  useEffect(() => {
    reportAppEvent("settings_opened");
    setS(loadSettings());
    let alive = true;
    void syncProfileName().then(() => { if (alive) setS(loadSettings()); });
    return () => { alive = false; };
  }, []);
  if (!s) return <main className="app-screen" />;
  const update = (patch: Partial<Settings>) => { const n = { ...s, ...patch }; setS(n); saveSettings(n); };
  const finishName = () => { setEditingName(false); void syncProfileName(); };
  const current = LANGUAGES.find((l) => l.code === lang);

  return (
    <main className="app-screen">
      <div className="home-stack !gap-5">
        <header className="relative flex min-h-11 items-center justify-center">
          <Button asChild variant="ghost" className="absolute left-0 h-auto min-h-9 gap-1 rounded-full border border-border/60 bg-secondary/70 px-2.5 py-1.5 text-xs font-semibold text-secondary-foreground hover:border-gold/60 hover:bg-secondary/70 hover:text-gold">
            <Link to="/" aria-label={t("back")}><ArrowLeft size={14} /> {t("back")}</Link>
          </Button>
          <h1 className="brand-title w-full px-[76px] text-center text-xl leading-tight tracking-normal min-[390px]:text-2xl [overflow-wrap:anywhere]">{t("settingsTitle")}</h1>
        </header>

        <div className="space-y-1.5">
          <div className="flex items-center gap-4 border-b border-border/40 px-2 pb-4 pt-1">
            <Button variant="ghost"
              type="button"
              onClick={() => fileRef.current?.click()}
              aria-label={t("changeAvatar")}
              disabled={busy}
              className="group relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-primary/30 to-primary/10 p-0 ring-2 ring-primary/30 ring-offset-2 ring-offset-background transition active:scale-95 disabled:opacity-60 [&_svg]:size-6"
            >
              {avatar ? <img src={avatar} alt="" className="h-full w-full object-cover" /> : <User className="h-6 w-6 text-primary/70" />}
              <span className="absolute inset-0 flex items-center justify-center bg-background/60 opacity-0 transition-opacity group-hover:opacity-100 group-active:opacity-100">
                <Camera className="h-6 w-6 text-foreground" />
              </span>
            </Button>
            <input ref={fileRef} type="file" accept="image/*" aria-label={t("changeAvatar")} className="hidden" onChange={pick} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-sm font-bold">{s.name}</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                <Button type="button" variant="ghost" onClick={() => fileRef.current?.click()} disabled={busy}
                  className="min-h-11 h-auto whitespace-normal rounded-full bg-primary/15 px-2.5 py-1.5 text-xs font-semibold text-primary transition-colors active:bg-primary/25 disabled:opacity-60">
                  {t("changeAvatar")}
                </Button>
                {avatar && (
                  <Button variant="ghost" type="button" onClick={removePicture} disabled={busy}
                    className="min-h-9 rounded-full bg-destructive/10 px-2.5 py-1.5 text-xs font-semibold text-destructive transition-colors active:bg-destructive/20 disabled:opacity-60">
                    {t("removeAvatar")}
                  </Button>
                )}
              </div>
            </div>
          </div>
          <Card>
            {editingName ? (
              <div className="flex items-center gap-3 px-3 py-2.5">
                <User className="h-4 w-4 shrink-0 text-muted-foreground" />
                <input
                  autoFocus maxLength={16} value={s.name} aria-label={t("yourName")}
                  onChange={(e) => update({ name: e.target.value })}
                  onKeyDown={(e) => e.key === "Enter" && finishName()}
                  onBlur={finishName}
                  className="min-w-0 flex-1 border-b border-primary/40 bg-transparent py-1 text-sm font-medium transition-colors focus:border-primary focus:outline-none"
                />
                <Button variant="ghost" onClick={finishName} aria-label="OK" className="rounded-lg bg-primary/15 p-1.5 active:bg-primary/25">
                  <Check className="h-4 w-4 text-primary" />
                </Button>
              </div>
            ) : (
              <Button variant="ghost" className={rowCls} onClick={() => setEditingName(true)}>
                <User className="h-4 w-4 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{t("yourName")}</p>
                  <p className="truncate text-xs text-muted-foreground">{s.name}</p>
                </div>
              </Button>
            )}
          </Card>
        </div>

        <Section title={t("gameHelp")} icon={<Moon size={14} />}>
          <Card>
            <ToggleRow icon={<Moon className="h-4 w-4 shrink-0 text-primary" />} label={t("darkBoard")} description={t("darkBoardDesc")} value={s.darkBoard} onChange={(v) => update({ darkBoard: v })} />
            <div className="border-t border-border/40" />
            <ToggleRow icon={<Vibrate className="h-4 w-4 shrink-0 text-primary" />} label={t("haptics")} value={s.haptics} onChange={(v) => update({ haptics: v })} />
          </Card>
        </Section>

        <Section title={t("languageLabel")} icon={<Globe size={14} />}>
          <Card>
            <Button variant="ghost" className={rowCls} aria-expanded={langOpen} onClick={() => setLangOpen((o) => !o)}>
              <Globe className="h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{t("languageLabel")}</p>
                <p className="truncate text-xs text-muted-foreground">{current?.flag} {current?.label}</p>
              </div>
              <ChevronRight className={`h-4 w-4 text-muted-foreground transition-transform ${langOpen ? "rotate-90" : ""}`} />
            </Button>
            {langOpen && (
              <div className="max-h-72 overflow-y-auto overscroll-contain border-t border-border/40">
                {LANGUAGES.map((l, i) => (
                  <Button variant="ghost" key={l.code} onClick={() => { setLanguage(l.code); reportAppEvent("language_changed", { language: l.code }); }}
                    className={`flex h-auto min-h-12 w-full items-center justify-start gap-3 whitespace-normal rounded-none px-4 py-3 text-left transition-colors hover:bg-secondary/80 hover:text-foreground active:bg-secondary/60 ${i > 0 ? "border-t border-border/40" : ""}`}>
                    <span className="text-xl leading-none">{l.flag}</span>
                    <span className="flex-1 text-sm font-medium">{l.label}</span>
                    {l.code === lang && (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary">
                        <Check className="h-3.5 w-3.5 text-primary-foreground" strokeWidth={3} />
                      </span>
                    )}
                  </Button>
                ))}
              </div>
            )}
          </Card>
        </Section>

        <Section title={t("stats")} icon={<BarChart3 size={14} />}>
          <Card>
            <Button asChild variant="ghost" className={rowCls}>
            <Link to="/stats">
              <BarChart3 className="h-4 w-4 text-primary" />
              <span className="flex-1 text-sm font-medium">{t("statsTitle")}</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </Link>
            </Button>
          </Card>
        </Section>

        <Section title={t("adPrivacy")} icon={<ShieldCheck size={14} />}>
          <Card>
            <Button variant="ghost" type="button" className={rowCls} aria-expanded={adsOpen} onClick={() => setAdsOpen((o) => !o)}>
              <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
              <span className="flex-1 text-sm font-medium">{t("adPrivacy")}</span>
              <ChevronRight className={`h-4 w-4 text-muted-foreground transition-transform ${adsOpen ? "rotate-90" : ""}`} />
            </Button>
            {adsOpen && <p className="border-t border-border/40 px-3 py-3 text-sm text-muted-foreground">{t("adsOffInfo")}</p>}
          </Card>
          <AdChoices />
        </Section>

        <Card>
          <Button variant="ghost" type="button" className={`${rowCls} active:bg-destructive/10`} onClick={doResetStats}>
            <Trash2 className="h-4 w-4 shrink-0 text-destructive" />
            <span className="text-sm font-medium text-destructive">{t("resetStats")}</span>
          </Button>
        </Card>
        <Card>
          <Button variant="ghost" type="button" className={`${rowCls} active:bg-destructive/10`} onClick={() => setDeleteOpen(true)}>
            <Trash2 className="h-4 w-4 shrink-0 text-destructive" />
            <span className="text-sm font-medium text-destructive">{t("deleteData")}</span>
          </Button>
        </Card>
        <AppVersion />
        <DeletePlayerDataDialog open={deleteOpen} onClose={() => setDeleteOpen(false)} />
      </div>
    </main>
  );
}

/** Yatzy's ad-privacy controls: shows the saved choices and reopens Google's consent form (app with ads only). */
function AdChoices() {
  const { t } = useTranslation();
  const [choices, setChoices] = useState<import("@/lib/ads/ad-consent").AdConsentChoices | null>(null);
  const [busy, setBusy] = useState(false);
  const read = async () => { const m = await import("@/lib/ads/admob"); if (m.isAdMobAvailable() && (await m.isAdPrivacyOptionsRequired())) setChoices(await m.getAdConsentChoices()); };
  useEffect(() => { void read().catch(() => {}); }, []);
  if (!choices) return null;
  const change = async () => {
    setBusy(true);
    try {
      reportAppEvent("ad_privacy_opened");
      const m = await import("@/lib/ads/admob");
      if (!(await m.showAdPrivacyOptions())) toast.error(t("adPrivacyFailed"));
      await read();
    } catch { toast.error(t("adPrivacyFailed")); } finally { setBusy(false); }
  };
  const label = { allowed: t("adChoiceAllowed"), denied: t("adChoiceDenied"), unknown: t("adChoiceUnknown") } as const;
  const rows = knownConsentRows(choices);
  const rowLabel = { adChoiceStorage: t("adChoiceStorage"), adChoiceProfile: t("adChoiceProfile"), adChoiceUseProfile: t("adChoiceUseProfile") } as const;
  return (
    <Card>
      {rows.length > 0 && <dl className="space-y-1 px-3 py-3 text-xs" aria-live="polite">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3"><dt className="text-muted-foreground">{rowLabel[k]}</dt><dd className="font-semibold">{label[v]}</dd></div>
        ))}
      </dl>}
      <Button variant="ghost" type="button" disabled={busy} className={`${rowCls} ${rows.length > 0 ? "border-t" : ""} border-border/40 disabled:opacity-60`} onClick={() => { void change(); }}>
        <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
        <span className="flex-1 text-sm font-medium">{t("adPrivacyChange")}</span>
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
      </Button>
    </Card>
  );
}
