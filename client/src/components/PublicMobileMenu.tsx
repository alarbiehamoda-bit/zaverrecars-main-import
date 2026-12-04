import { ArrowDownRight, ChevronRight, Menu, X } from "lucide-react";
import { createPortal } from "react-dom";
import { useEffect, useId, useState } from "react";
import { useLocation } from "wouter";

const homeSectionStorageKey = "zaverre.home-section";

type PublicMobileMenuProps = {
  onBook?: () => void;
};

export function PublicMobileMenu({ onBook }: PublicMobileMenuProps) {
  const [location, navigate] = useLocation();
  const [open, setOpen] = useState(false);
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
        <nav id={menuId} className="mobile-menu public-mobile-menu" aria-label="التنقل في الموقع" dir="rtl">
          <button type="button" onClick={() => goHome()}>الرئيسية<ChevronRight size={18} /></button>
          <button type="button" onClick={goFleet}>الأسطول<ChevronRight size={18} /></button>
          <button type="button" onClick={() => goHome("brands")}>العلامات<ChevronRight size={18} /></button>
          <button type="button" onClick={() => goHome("about")}>عن ZAVERRE<ChevronRight size={18} /></button>
          <button type="button" onClick={() => goHome("contact")}>تواصل معنا<ChevronRight size={18} /></button>
          {onBook && <button type="button" className="button button-gold mt-4" onClick={() => { setOpen(false); onBook(); }}>احجز سيارتك <ArrowDownRight size={17} /></button>}
        </nav>,
        document.body,
      )}
    </>
  );
}
