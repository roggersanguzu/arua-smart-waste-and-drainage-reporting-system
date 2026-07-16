"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "light" | "dark" | "system";
type TextSize = "normal" | "large";
type ThemeContextValue = { theme: Theme; resolvedTheme: "light" | "dark"; textSize: TextSize; reducedMotion: boolean; setTheme: (theme: Theme) => void; setTextSize: (size: TextSize) => void; setReducedMotion: (value: boolean) => void };

const ThemeContext = createContext<ThemeContextValue | null>(null);

function apply(theme: Theme, textSize: TextSize, reducedMotion: boolean) {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const resolved = theme === "system" ? (prefersDark ? "dark" : "light") : theme;
  document.documentElement.dataset.theme = resolved;
  document.documentElement.dataset.textSize = textSize;
  document.documentElement.dataset.reduceMotion = String(reducedMotion);
  document.documentElement.style.colorScheme = resolved;
  return resolved;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("system");
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light");
  const [textSize, setTextSizeState] = useState<TextSize>("normal");
  const [reducedMotion, setReducedMotionState] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const savedTheme = (localStorage.getItem("arua-theme") as Theme | null) ?? "system";
      const savedText = (localStorage.getItem("arua-text-size") as TextSize | null) ?? "normal";
      const savedMotion = localStorage.getItem("arua-reduced-motion") === "true";
      setThemeState(savedTheme); setTextSizeState(savedText); setReducedMotionState(savedMotion); setResolvedTheme(apply(savedTheme, savedText, savedMotion));
    }, 0);
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => setResolvedTheme(apply(theme, textSize, reducedMotion));
    media.addEventListener("change", listener);
    return () => { window.clearTimeout(timer); media.removeEventListener("change", listener); };
  }, [theme, textSize, reducedMotion]);

  function setTheme(value: Theme) { localStorage.setItem("arua-theme", value); setThemeState(value); setResolvedTheme(apply(value, textSize, reducedMotion)); }
  function setTextSize(value: TextSize) { localStorage.setItem("arua-text-size", value); setTextSizeState(value); setResolvedTheme(apply(theme, value, reducedMotion)); }
  function setReducedMotion(value: boolean) { localStorage.setItem("arua-reduced-motion", String(value)); setReducedMotionState(value); setResolvedTheme(apply(theme, textSize, value)); }
  const value = { theme, resolvedTheme, textSize, reducedMotion, setTheme, setTextSize, setReducedMotion };
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  return <button type="button" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")} aria-label={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} theme`} className={`focus-ring grid h-10 w-10 shrink-0 place-items-center rounded-xl border theme-line theme-surface transition hover:bg-[var(--surface-2)] ${className}`}>{resolvedTheme === "dark" ? <Sun size={17} /> : <Moon size={17} />}</button>;
}
