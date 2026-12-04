import React, { createContext, useContext, useEffect, useState } from "react";

export type Theme = "light" | "dark";
export const THEME_COOKIE = "zaverre_theme";

interface ThemeContextType {
  theme: Theme;
  toggleTheme?: () => void;
  switchable: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
  initialTheme?: Theme;
  switchable?: boolean;
}

export function ThemeProvider({
  children,
  defaultTheme = "dark",
  initialTheme,
  switchable = true,
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(initialTheme ?? defaultTheme);

  useEffect(() => {
    const root = document.documentElement;
    const saved = window.localStorage.getItem(THEME_COOKIE);
    if (saved === "light" || saved === "dark") setTheme(saved);
    root.dataset.theme = theme;
    root.classList.toggle("dark", theme === "dark");
    root.classList.toggle("light", theme === "light");
    root.classList.remove("theme-transitioning");
    root.style.colorScheme = theme;
    window.localStorage.setItem(THEME_COOKIE, theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme: switchable ? () => setTheme(current => current === "dark" ? "light" : "dark") : undefined, switchable }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}
