// useTheme.js — Drop this in your src/hooks/ or src/ folder
// Import and call in any page: const { T, themeKey, textColor, textMuted } = useTheme();

import { useState, useEffect } from "react";

export const THEMES = {
  violet:  { accent: "#7c6ff7", accentLight: "#9d99c9", bg: "#0a0a0f", surface: "#111120", border: "#1e1e2e", surfaceAlt: "#0d0d1a", label: "Violet" },
  rose:    { accent: "#f43f5e", accentLight: "#fb7185", bg: "#0f0a0a", surface: "#1a1010", border: "#2e1e1e", surfaceAlt: "#150d0d", label: "Rose" },
  emerald: { accent: "#10b981", accentLight: "#34d399", bg: "#0a0f0c", surface: "#101a12", border: "#1e2e22", surfaceAlt: "#0d160f", label: "Emerald" },
  amber:   { accent: "#f59e0b", accentLight: "#fbbf24", bg: "#0f0e0a", surface: "#1a180f", border: "#2e2a1e", surfaceAlt: "#16140d", label: "Amber" },
  sky:     { accent: "#0ea5e9", accentLight: "#38bdf8", bg: "#0a0d0f", surface: "#101520", border: "#1e252e", surfaceAlt: "#0d111a", label: "Sky" },
  light:   { accent: "#6366f1", accentLight: "#818cf8", bg: "#f8f8fc", surface: "#ffffff", border: "#e2e2f0", surfaceAlt: "#f0f0fa", label: "Light", text: "#1a1a2e", textMuted: "#6b6b8a" },
};

export function useTheme() {
  const [themeKey, setThemeKey] = useState(localStorage.getItem("docvault_theme") || "violet");
  const T = THEMES[themeKey] || THEMES.violet;
  const isLight = themeKey === "light";
  const textColor = isLight ? (T.text || "#1a1a2e") : "#e8e6ff";
  const textMuted = isLight ? (T.textMuted || "#6b6b8a") : "#9d99c9";
  const textFaint = isLight ? "#9090b0" : "#5a5a7a";

  useEffect(() => {
    // Listen for theme changes from Editor page
    const onStorage = () => {
      const saved = localStorage.getItem("docvault_theme") || "violet";
      setThemeKey(saved);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const changeTheme = (key) => {
    localStorage.setItem("docvault_theme", key);
    setThemeKey(key);
  };

  return { T, themeKey, textColor, textMuted, textFaint, isLight, changeTheme };
}