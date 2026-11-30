"use client";

import { useEffect, useState } from "react";
import { LuMonitor, LuMoon, LuSun } from "react-icons/lu";
import { THEME_KEY as KEY } from "@/lib/theme";

type Theme = "system" | "light" | "dark";

const THEMES = [
  { id: "system", label: "Match device", Icon: LuMonitor },
  { id: "light", label: "Light", Icon: LuSun },
  { id: "dark", label: "Dark", Icon: LuMoon },
] as const;

/** Desktop: three-button segmented control. Phone: one button that cycles System → Light → Dark. */
export default function ThemeControl() {
  // "system" on the server and first client render, then the saved choice, to keep hydration equal.
  const [theme, setTheme] = useState<Theme>("system");

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") setTheme(saved);
  }, []);

  const pick = (next: Theme) => {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Private mode: the choice lasts for this page only.
    }
  };

  const index = THEMES.findIndex((t) => t.id === theme);
  const current = THEMES[index];
  const next = THEMES[(index + 1) % THEMES.length];

  return (
    <>
      <div
        className="inline-flex gap-0.5 rounded-full border border-border bg-surface p-[3px] max-sm:hidden"
        role="group"
        aria-label="Theme"
      >
        {THEMES.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={theme === id}
            aria-label={label}
            title={label}
            onClick={() => pick(id)}
            className="inline-flex h-[38px] w-10 items-center justify-center rounded-full text-muted-foreground hover:text-foreground aria-pressed:bg-foreground aria-pressed:text-background"
          >
            <Icon aria-hidden="true" className="size-[18px]" />
          </button>
        ))}
      </div>
      <button
        type="button"
        className="inline-flex size-11 items-center justify-center rounded-full border border-border bg-surface text-foreground sm:hidden"
        aria-label={`Theme: ${current.label}. Switch to ${next.label}`}
        title={`Theme: ${current.label}. Switch to ${next.label}`}
        onClick={() => pick(next.id)}
      >
        <current.Icon aria-hidden="true" className="size-5" />
      </button>
    </>
  );
}
