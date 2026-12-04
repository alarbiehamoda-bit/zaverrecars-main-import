import { LanguageToggle } from "@/components/LanguageToggle";
import { ThemeToggle } from "@/components/ThemeToggle";

export function HeaderToggles() {
  return <div className="header-toggles" aria-label="Language and appearance controls"><LanguageToggle /><ThemeToggle /></div>;
}
