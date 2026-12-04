import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const menuSource = readFileSync(new URL("./components/PublicMobileMenu.tsx", import.meta.url), "utf8");
const homeSource = readFileSync(new URL("./pages/Home.tsx", import.meta.url), "utf8");
const fleetSource = readFileSync(new URL("./pages/FleetBrowse.tsx", import.meta.url), "utf8");
const detailSource = readFileSync(new URL("./pages/VehicleDetail.tsx", import.meta.url), "utf8");
const journalSource = readFileSync(new URL("./pages/JournalArticle.tsx", import.meta.url), "utf8");
const notFoundSource = readFileSync(new URL("./pages/NotFound.tsx", import.meta.url), "utf8");
const identityStyles = readFileSync(new URL("./IdentityRefinement.css", import.meta.url), "utf8");

describe("public mobile navigation", () => {
  it("keeps one accessible menu implementation with all public destinations", () => {
    expect(menuSource).toContain('aria-label={isArabic ? "التنقل في الموقع" : "Mobile navigation"}');
    expect(menuSource).toContain('navigate("/")');
    expect(menuSource).toContain('navigate("/cars")');
    expect(menuSource).toContain('zaverre.home-section');
  });

  it("renders the common menu in all public page shells", () => {
    [homeSource, fleetSource, detailSource, journalSource, notFoundSource].forEach((source) => {
      expect(source).toContain("<PublicMobileMenu");
    });
    expect(menuSource).toContain('onClick={() => setOpen((value) => !value)}');
    expect(menuSource).toContain('aria-expanded={open}');
    expect(menuSource).toContain('className="mobile-menu public-mobile-menu"');
    expect(menuSource).toContain("createPortal(");
    expect(menuSource).toContain("document.body");
    expect(identityStyles).toContain("pointer-events: auto");
    expect(identityStyles).toContain(".detail-header, .journal-article-header");
    expect(identityStyles).toContain("#root .menu-button { align-items: center; display: inline-flex !important");
    expect(identityStyles).toContain(".mobile-menu { -webkit-overflow-scrolling: touch");
    expect(identityStyles).toContain("z-index: 72");
    expect(identityStyles).toContain("z-index: 71");
    expect(identityStyles).toContain("z-index: 1200");
    expect(identityStyles).toContain("html:not([data-theme]) #root :is(.theme-toggle, .menu-button) { visibility: hidden; }");
  });

  it("replaces history with the stored fleet origin on one press and home on a second quick press", () => {
    expect(detailSource).toContain("returnPressRef");
    expect(detailSource).toContain("navigate(originPath(), { replace: true })");
    expect(detailSource).toContain('navigate("/", { replace: true })');
    expect(detailSource).toContain("}, 420);");
    expect(detailSource).not.toContain("window.history.back()");
    expect(detailSource).not.toContain("window.location.assign(originPath())");
    expect(detailSource).not.toContain("detail-mobile-back");
  });

  it("keeps WhatsApp global and gives an article the same two-press exit behaviour", () => {
    expect(journalSource).toContain("returnFromArticle");
    expect(journalSource).toContain("journalBackPressRef");
    expect(journalSource).toContain('navigate("/", { replace: true })');
    expect(journalSource).toContain("}, 420);");
    expect(journalSource).not.toContain("window.history.back()");
    expect(journalSource).not.toContain("WHATSAPP <ArrowUpRight");
    expect(detailSource).not.toContain("WHATSAPP <ArrowUpRight size={15}");
  });
});
