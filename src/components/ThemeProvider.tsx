"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { ThemeConfig } from "@/types/database";
import { buildThemeCssVariables } from "@/lib/theme";

type ThemeContextValue = {
  theme: ThemeConfig;
  mode: "dark" | "light";
  setMode: (mode: "dark" | "light") => void;
  toggleMode: () => void;
  applyLiveTheme: (next: ThemeConfig) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({
  initialTheme,
  children,
}: {
  initialTheme: ThemeConfig;
  children: React.ReactNode;
}) {
  const [theme, setTheme] = useState<ThemeConfig>(initialTheme);
  const [mode, setModeState] = useState<"dark" | "light">(
    initialTheme.defaultMode === "light" ? "light" : "dark"
  );

  useEffect(() => {
    const saved = window.localStorage.getItem("portfolio-color-mode");
    if (saved === "light" || saved === "dark") {
      setModeState(saved);
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (mode === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    window.localStorage.setItem("portfolio-color-mode", mode);
  }, [mode]);

  useEffect(() => {
    const root = document.documentElement;
    const vars = buildThemeCssVariables(theme);
    Object.entries(vars).forEach(([k, v]) => {
      root.style.setProperty(k, v);
    });
  }, [theme]);

  const setMode = (next: "dark" | "light") => setModeState(next);
  const toggleMode = () =>
    setModeState((prev) => (prev === "dark" ? "light" : "dark"));
  const applyLiveTheme = (next: ThemeConfig) => setTheme(next);

  return (
    <ThemeContext.Provider
      value={{ theme, mode, setMode, toggleMode, applyLiveTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeEngine() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useThemeEngine must be used inside ThemeProvider");
  }
  return ctx;
}
