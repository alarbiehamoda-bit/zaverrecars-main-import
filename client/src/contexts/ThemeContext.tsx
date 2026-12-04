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
  // ZAVERRE uses one consistent night-showroom identity across the public site.
  // Keep the Theme type for compatibility with existing consumers, but never
  // restore a legacy light preference or expose a light-mode transition.
  const [theme] = useState<Theme>("dark");

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = "dark";
    root.classList.add("dark");
    root.classList.remove("light");
    root.classList.remove("theme-transitioning");
    root.style.colorScheme = "dark";
    window.localStorage.setItem(THEME_COOKIE, "dark");
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme: undefined, switchable: false }}>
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
