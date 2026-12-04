import { ArrowDownRight, ChevronRight, Menu, X } from "lucide-react";
import { createPortal } from "react-dom";
import { useEffect, useId, useState } from "react";
import { useLocation } from "wouter";
import { HeaderToggles } from "@/components/HeaderToggles";
import { useLanguage } from "@/contexts/LanguageContext";

const homeSectionStorageKey = "zaverre.home-section";

type PublicMobileMenuProps = {
  onBook?: () => void;
};

export function PublicMobileMenu({ onBook }: PublicMobileMenuProps) {
  const [location, navigate] = useLocation();
  const [open, setOpen] = useState(false);
  const { isArabic } = useLanguage();
  const menuId = useId();

  useEffect(() => {
    setOpen(false);
  }, [location]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  const goHome = (section?: string) => {
    setOpen(false);
    if (section) window.sessionStorage.setItem(homeSectionStorageKey, section);
    navigate("/");
  };

  const goFleet = () => {
    setOpen(false);
    navigate("/cars");
  };

  return (
    <>
      <button
        type="button"
        className="menu-button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
        aria-expanded={open}
        aria-controls={menuId}
      >
        {open ? <X size={21} /> : <Menu size={21} />}
      </button>
      {open && typeof document !== "undefined" && createPortal(
        <nav id={menuId} className="mobile-menu public-mobile-menu" aria-label={isArabic ? "التنقل في الموقع" : "Mobile navigation"} dir={isArabic ? "rtl" : "ltr"}>
          <div className="mobile-menu-toggles"><HeaderToggles /></div>
          <button type="button" onClick={() => goHome()}>{isArabic ? "الرئيسية" : "Home"}<ChevronRight size={18} /></button>
          <button type="button" onClick={goFleet}>{isArabic ? "الأسطول" : "Fleet"}<ChevronRight size={18} /></button>
          <button type="button" onClick={() => goHome("brands")}>{isArabic ? "العلامات" : "Brands"}<ChevronRight size={18} /></button>
          <button type="button" onClick={() => goHome("about")}>{isArabic ? "عن ZAVERRE" : "About"}<ChevronRight size={18} /></button>
          <button type="button" onClick={() => goHome("contact")}>{isArabic ? "تواصل معنا" : "Contact"}<ChevronRight size={18} /></button>
          {onBook && <button type="button" className="button button-gold mt-4" onClick={() => { setOpen(false); onBook(); }}>{isArabic ? "احجز سيارتك" : "BOOK YOUR CAR"} <ArrowDownRight size={17} /></button>}
        </nav>,
        document.body,
      )}
    </>
  );
}
