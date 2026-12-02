import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Grid3x3, Save, Wrench } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useTranslation, type TranslationKey } from "@/lib/i18n";

export const Route = createFileRoute("/rules")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Regler – Mr.B. Sudoku" },
      { name: "description", content: "Så spelar du Sudoku i Mr.B. Sudoku." },
      { property: "og:title", content: "Regler – Mr.B. Sudoku" },
      { property: "og:description", content: "Så spelar du Sudoku i Mr.B. Sudoku." },
    ],
  }),
  component: RulesPage,
});

// The rules page mirrors the statistics and settings layout: a centered gold
// heading with the back pill on the left, then icon-led sections on rounded cards.
const SECTIONS: { title: TranslationKey; icon: ReactNode; rules: { n: number; key: TranslationKey }[] }[] = [
  {
    title: "rulesBasicsTitle",
    icon: <Grid3x3 size={14} />,
    rules: [
      { n: 1, key: "rule1" },
      { n: 2, key: "rule2" },
      { n: 3, key: "rule3" },
    ],
  },
  {
    title: "rulesToolsTitle",
    icon: <Wrench size={14} />,
    rules: [
      { n: 4, key: "rule4" },
      { n: 5, key: "rule5" },
      { n: 6, key: "rule7" },
    ],
  },
  {
    title: "rulesSavingTitle",
    icon: <Save size={14} />,
    rules: [{ n: 7, key: "rule6" }],
  },
];

function RulesPage() {
  const { t } = useTranslation();
  return (
    <main className="app-screen">
      <div className="home-stack !gap-5">
        <header className="relative flex min-h-11 items-center justify-center">
          <Button
            asChild
            variant="ghost"
            className="absolute left-0 h-auto min-h-9 gap-1 rounded-full border border-border/60 bg-secondary/70 px-2.5 py-1.5 text-xs font-semibold text-secondary-foreground hover:border-gold/60 hover:bg-secondary/70 hover:text-gold"
          >
            <Link to="/" aria-label={t("back")}>
              <ArrowLeft size={14} /> {t("back")}
            </Link>
          </Button>
          <h1 className="brand-title w-full px-[76px] text-center text-xl leading-tight tracking-normal min-[390px]:text-2xl [overflow-wrap:anywhere]">
            {t("rulesTitle")}
          </h1>
        </header>

        <p className="-mt-4 px-4 text-center text-[11px] text-muted-foreground/70">{t("rulesSubtitle")}</p>

        {SECTIONS.map((s) => (
          <section key={s.title} className="space-y-2">
            <div className="flex items-center justify-center gap-1.5 px-2">
              <span className="shrink-0 text-gold">{s.icon}</span>
              <h2 className="select-none text-center text-[11px] font-bold uppercase tracking-normal text-muted-foreground/80">
                {t(s.title)}
              </h2>
            </div>
            <div className="overflow-hidden rounded-2xl border border-border/40 bg-secondary/50">
              {s.rules.map((r) => (
                <div key={r.key} className="flex items-start gap-3 border-t border-border/40 px-3 py-3 first:border-t-0">
                  <span className="mt-px flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[11px] font-bold text-primary">
                    {r.n}
                  </span>
                  <p className="min-w-0 flex-1 text-sm leading-snug text-foreground/90">{t(r.key)}</p>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
