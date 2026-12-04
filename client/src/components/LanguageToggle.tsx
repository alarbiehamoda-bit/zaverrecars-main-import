import { Languages } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export function LanguageToggle() {
  const { isArabic, toggleLanguage } = useLanguage();
  return <button type="button" className="language-toggle" onClick={toggleLanguage} aria-label={isArabic ? "Switch to English" : "التبديل إلى العربية"} title={isArabic ? "English" : "العربية"}><Languages size={15} /><span>{isArabic ? "EN" : "ع"}</span></button>;
}
