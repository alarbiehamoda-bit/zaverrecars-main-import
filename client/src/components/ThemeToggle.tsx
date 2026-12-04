import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useLanguage } from "@/contexts/LanguageContext";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";
  const { isArabic } = useLanguage();

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      aria-label={isLight ? (isArabic ? "التبديل إلى الوضع الداكن" : "Switch to dark mode") : (isArabic ? "التبديل إلى الوضع النهاري" : "Switch to day mode")}
      title={isLight ? (isArabic ? "الوضع الداكن" : "Dark mode") : (isArabic ? "الوضع النهاري" : "Day mode")}
    >
      {isLight ? <Moon size={16} /> : <Sun size={16} />}
      <span>{isLight ? (isArabic ? "داكن" : "DARK") : (isArabic ? "نهاري" : "DAY")}</span>
    </button>
  );
}
