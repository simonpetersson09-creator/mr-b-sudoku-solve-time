// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HomeStats } from "./HomeStats";

vi.mock("@/lib/i18n", async () => {
  const { sv } = await import("@/lib/i18n/translations/sv");
  return { useTranslation: () => ({ t: (key: keyof typeof sv) => sv[key] }) };
});

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("mrb-sudoku:v1:alltime", JSON.stringify({
    easy: { played: 4, wins: 3, perfect: 2, bestMs: 120_000, totalMs: 600_000 },
    hard: { played: 2, wins: 2, perfect: 1, bestMs: 300_000, totalMs: 700_000 },
  }));
  // The home total must not accidentally use the lower, year-limited figures.
  localStorage.setItem("mrb-sudoku:v1:stats", JSON.stringify({
    year: new Date().getFullYear(),
    easy: { played: 1, wins: 1, perfect: 1, bestMs: 60_000, totalMs: 60_000 },
  }));
});
afterEach(cleanup);

describe("home statistics", () => {
  it("shows one all-time played card and no flawless card", () => {
    render(<HomeStats />);
    expect(screen.getByRole("button", { name: "Spelade: 6" })).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Felfritt")).not.toBeInTheDocument();
    expect(screen.queryByText("Bästa tid")).not.toBeInTheDocument();
  });

  it("reveals the existing all-time level cards when played is tapped", () => {
    render(<HomeStats />);
    const played = screen.getByRole("button", { name: "Spelade: 6" });
    fireEvent.click(played);
    expect(played).toHaveAttribute("aria-expanded", "true");
    const hard = screen.getByText("Svår").closest("div");
    if (!hard) throw new Error("Missing hard level card");
    expect(within(hard).getByText("5:00")).toBeInTheDocument();
    expect(within(hard).getByText("2")).toBeInTheDocument();
    fireEvent.click(played);
    expect(screen.queryByText("Svår")).not.toBeInTheDocument();
  });
});
