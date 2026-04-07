"use client";

import { useEffect } from "react";

function hexToHsl(hex) {
  if (!hex || hex.length < 7) return [260, 70, 50];
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

// Theme-specific CSS variable overrides
const THEME_VARS = {
  breeze: (primary, accent, ph, ps, pl) => ({
    "--sf-bg":              `hsl(${ph}, ${Math.max(ps - 30, 5)}%, 97%)`,
    "--sf-bg-soft":         `hsl(${ph}, ${Math.max(ps - 20, 8)}%, 93%)`,
    "--sf-bg-card":         "#ffffff",
    "--sf-primary-light":   `hsl(${ph}, ${Math.max(ps - 10, 15)}%, 92%)`,
    "--sf-primary-subtle":  `hsl(${ph}, ${Math.max(ps - 5, 20)}%, 96%)`,
    "--sf-text":            "#1a1a2e",
    "--sf-text-muted":      "#6b7280",
    "--sf-text-on-primary": pl < 60 ? "#ffffff" : "#1a1a2e",
    "--sf-border":          `hsl(${ph}, ${Math.max(ps - 20, 5)}%, 88%)`,
    "--sf-radius":          "1rem",
    "--sf-font":            "inherit",
    "--sf-header-bg":       "rgba(255,255,255,0.95)",
    "--sf-hero-bg":         `linear-gradient(135deg, hsl(${ph}, ${Math.max(ps-20,10)}%, 95%) 0%, hsl(${ph}, ${Math.max(ps-10,5)}%, 98%) 100%)`,
  }),

  luxe: (primary, accent) => ({
    "--sf-bg":              "#080808",
    "--sf-bg-soft":         "#111111",
    "--sf-bg-card":         "#181818",
    "--sf-primary":         primary,
    "--sf-accent":          accent,
    "--sf-primary-light":   "rgba(255,255,255,0.07)",
    "--sf-primary-subtle":  "rgba(255,255,255,0.04)",
    "--sf-text":            "#f5f0e8",
    "--sf-text-muted":      "#888880",
    "--sf-text-on-primary": "#ffffff",
    "--sf-border":          "rgba(255,255,255,0.1)",
    "--sf-radius":          "0.25rem",
    "--sf-font":            "'Georgia', 'Times New Roman', serif",
    "--sf-header-bg":       "rgba(8,8,8,0.96)",
    "--sf-hero-bg":         "linear-gradient(180deg, #0f0f0f 0%, #080808 100%)",
  }),

  fresh: (primary, accent, ph, ps) => ({
    "--sf-bg":              "#fafdf6",
    "--sf-bg-soft":         "#f0f7e8",
    "--sf-bg-card":         "#ffffff",
    "--sf-primary":         primary === "#7C3AED" ? "#2d7a2d" : primary,
    "--sf-accent":          accent === "#A855F7" ? "#5ab55a" : accent,
    "--sf-primary-light":   "#e8f5e8",
    "--sf-primary-subtle":  "#f4faf4",
    "--sf-text":            "#1a2e1a",
    "--sf-text-muted":      "#5a7a5a",
    "--sf-text-on-primary": "#ffffff",
    "--sf-border":          "#d4e8c8",
    "--sf-radius":          "1.5rem",
    "--sf-font":            "inherit",
    "--sf-header-bg":       "rgba(250,253,246,0.95)",
    "--sf-hero-bg":         "linear-gradient(135deg, #e8f5d8 0%, #f4faf0 60%, #fafdf6 100%)",
  }),

  bold: (primary, accent, ph, ps, pl) => ({
    "--sf-bg":              "#0d0d10",
    "--sf-bg-soft":         "#16161c",
    "--sf-bg-card":         "#1c1c24",
    "--sf-primary":         primary,
    "--sf-accent":          accent,
    "--sf-primary-light":   `hsl(${ph}, 90%, 15%)`,
    "--sf-primary-subtle":  `hsl(${ph}, 80%, 10%)`,
    "--sf-text":            "#eeeeff",
    "--sf-text-muted":      "#9999bb",
    "--sf-text-on-primary": "#ffffff",
    "--sf-border":          "rgba(255,255,255,0.08)",
    "--sf-radius":          "0.75rem",
    "--sf-font":            "inherit",
    "--sf-header-bg":       "rgba(13,13,16,0.97)",
    "--sf-hero-bg":         `linear-gradient(135deg, hsl(${ph},80%,10%) 0%, #0d0d10 60%)`,
  }),

  bistro: (primary, accent) => ({
    "--sf-bg":              "#1a1208",
    "--sf-bg-soft":         "#231a0c",
    "--sf-bg-card":         "#2c2010",
    "--sf-primary":         primary === "#7C3AED" ? "#c8922a" : primary,
    "--sf-accent":          accent === "#A855F7" ? "#e8b84b" : accent,
    "--sf-primary-light":   "rgba(200,146,42,0.15)",
    "--sf-primary-subtle":  "rgba(200,146,42,0.08)",
    "--sf-text":            "#f5ead5",
    "--sf-text-muted":      "#b5a07a",
    "--sf-text-on-primary": "#1a1208",
    "--sf-border":          "rgba(200,146,42,0.2)",
    "--sf-radius":          "0.75rem",
    "--sf-font":            "inherit",
    "--sf-header-bg":       "rgba(26,18,8,0.97)",
    "--sf-hero-bg":         "linear-gradient(180deg, #231a0c 0%, #1a1208 100%)",
  }),
};

export default function StorefrontThemeProvider({ shop, children }) {
  useEffect(() => {
    const root = document.documentElement;
    const primary = shop?.storefront_primary_color ?? "#7C3AED";
    const accent  = shop?.storefront_accent_color  ?? "#A855F7";
    const theme   = shop?.storefront_theme ?? "breeze";

    try {
      const [ph, ps, pl] = hexToHsl(primary);
      root.style.setProperty("--sf-primary", primary);
      root.style.setProperty("--sf-accent", accent);

      const themeVarsFn = THEME_VARS[theme] ?? THEME_VARS.breeze;
      const vars = themeVarsFn(primary, accent, ph, ps, pl);

      for (const [key, val] of Object.entries(vars)) {
        root.style.setProperty(key, val);
      }
    } catch {
      root.style.setProperty("--sf-primary", primary);
      root.style.setProperty("--sf-bg", "#faf9f7");
      root.style.setProperty("--sf-bg-soft", "#f3f0eb");
      root.style.setProperty("--sf-bg-card", "#ffffff");
      root.style.setProperty("--sf-border", "#e5e0d8");
      root.style.setProperty("--sf-text", "#1a1a2e");
      root.style.setProperty("--sf-text-muted", "#6b7280");
      root.style.setProperty("--sf-text-on-primary", "#ffffff");
      root.style.setProperty("--sf-radius", "1rem");
    }
  }, [shop]);

  return children;
}
