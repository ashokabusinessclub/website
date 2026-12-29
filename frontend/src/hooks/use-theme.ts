import { useCallback, useEffect, useState } from "react";

export type Theme = "light" | "dark";

/* Must match public/theme-init.js, which applies the theme before first paint. */
const STORAGE_KEY = "abc-lights";

function storedTheme(): Theme {
  try {
    return localStorage.getItem(STORAGE_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(storedTheme);

  useEffect(() => applyTheme(theme), [theme]);

  const toggle = useCallback(() => {
    const next: Theme = theme === "light" ? "dark" : "light";
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* The choice still applies for this visit. */
    }
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!still && typeof document.startViewTransition === "function") {
      document.startViewTransition(() => applyTheme(next));
    }
    setTheme(next);
  }, [theme]);

  return { theme, toggle };
}
