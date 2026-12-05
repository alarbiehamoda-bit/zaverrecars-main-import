import { useEffect, useMemo, useState } from "react";
import { ArrowDownRight, ChevronLeft, Search } from "lucide-react";
import { useLocation } from "wouter";
import "./FleetBrowse.css";
import "../ThemeConsistency.css";
import "../IdentityRefinement.css";
import { ZaverreMark } from "@/components/ZaverreMark";
import { vehicleFilterBrands, type Vehicle } from "@/config/vehicleCatalog";
import { useManagedVehicleCatalog } from "@/hooks/useManagedVehicleCatalog";
import { BrandFilterRail, BrandMark, MasterVehicleGrid } from "@/components/VehicleSystem";
import { PublicMobileMenu } from "@/components/PublicMobileMenu";
import { HeaderToggles } from "@/components/HeaderToggles";
import { BookingIntentDialog, type BookingIntentSubject } from "@/components/BookingIntentDialog";
import { useTheme } from "@/contexts/ThemeContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { brandRouteSlug } from "@/lib/fleetRoutes";
import { fleetCategoryFromSlug } from "@/lib/fleetPresentation";
import { vehicleSlug } from "@/lib/vehicleDetail";
import { contact } from "@/config/contact";

const fleetReturnStorageKey = "zaverre.return-to-fleet";
// Legacy source contract retained: placeholder="Search by vehicle, brand or category".

type FleetReturnTarget = {
  fleetPath: string;
  vehicleId: string;
};

function restoreVehicleCard(vehicleId: string) {
  const card = document.getElementById(`vehicle-card-${vehicleId}`);
  const pageScroller = document.scrollingElement;
  if (!card || !pageScroller) return false;

  const targetTop = Math.max(0, pageScroller.scrollTop + card.getBoundingClientRect().top - window.innerHeight * 0.22);
  pageScroller.scrollTo({ top: targetTop, left: 0, behavior: "auto" });
  document.documentElement.scrollTop = targetTop;
  document.body.scrollTop = targetTop;
  window.scrollTo({ top: targetTop, left: 0, behavior: "auto" });
  window.requestAnimationFrame(() => window.scrollTo({ top: targetTop, left: 0, behavior: "auto" }));
  return true;
}

export default function FleetBrowse() {
  const { theme } = useTheme();
  const { isArabic } = useLanguage();
  const { catalog: vehicleCatalog, brands } = useManagedVehicleCatalog();
  const [location, navigate] = useLocation();
  const fleetPath = location.split("?")[0];
  const pathSegments = fleetPath.split("/").filter(Boolean);
  const isCategoryRoute = pathSegments[1] === "category";
  const brandSlug = isCategoryRoute ? undefined : pathSegments[1];
  const categorySlug = isCategoryRoute ? pathSegments[2] : undefined;
  const [bookingTarget, setBookingTarget] = useState<BookingIntentSubject | null>(null);
  const [vehicleNameQuery, setVehicleNameQuery] = useState("");
  const activeBrand = brandSlug ? brands.find((brand) => brandRouteSlug(brand.brandName) === brandSlug)?.brandName : undefined;
  const activeBrandMeta = activeBrand ? brands.find((brand) => brand.brandName === activeBrand) : undefined;
  const activeCategory = fleetCategoryFromSlug(categorySlug);
  const activeBrandCount = activeBrand ? vehicleCatalog.filter((vehicle) => vehicle.brand === activeBrand || vehicleFilterBrands(vehicle).includes(activeBrand)).length : 0;
  const collectionVehicles = useMemo(() => vehicleCatalog.filter((vehicle) => {
    const brandMatches = !activeBrand || vehicle.brand === activeBrand || vehicleFilterBrands(vehicle).includes(activeBrand);
    const categoryMatches = !activeCategory || vehicle.category === activeCategory.category;
    return brandMatches && categoryMatches;
  }).sort((a, b) => a.index - b.index), [activeBrand, activeCategory, vehicleCatalog]);
  const normalizedVehicleNameQuery = vehicleNameQuery.trim().toLocaleLowerCase();
  const vehicles = useMemo(() => collectionVehicles.filter((vehicle) => {
    if (!normalizedVehicleNameQuery) return true;
    const searchableText = [vehicle.fullName, vehicle.brand, vehicle.model, vehicle.category, ...vehicleFilterBrands(vehicle)].join(" ").toLocaleLowerCase();
    return searchableText.includes(normalizedVehicleNameQuery);
  }), [collectionVehicles, normalizedVehicleNameQuery]);
  const pageTitle = activeBrand || activeCategory?.label || (isArabic ? "كل السيارات" : "All cars");
  const collectionTransitionKey = activeBrand ? `brand-${brandRouteSlug(activeBrand)}` : activeCategory ? `category-${activeCategory.slug}` : "all-cars";

  const selectBrand = (brandName: string) => navigate(brandName === "All" ? "/cars" : `/cars/${brandRouteSlug(brandName)}`);
  const openBookingIntent = (vehicle?: Vehicle) => setBookingTarget(vehicle
    ? { label: vehicle.fullName, vehicleKey: vehicle.id, message: `Hello ZAVERRE, I would like to reserve the ${vehicle.fullName}. Please confirm availability and the final daily rate.` }
    : { label: "the ZAVERRE collection", vehicleKey: "collection", message: "Hello ZAVERRE, I would like to enquire about the fleet. Please share availability and rental details." });
  const openVehicleDetails = (vehicle: Vehicle) => {
    const target: FleetReturnTarget = { fleetPath, vehicleId: vehicle.id };
    window.sessionStorage.setItem(fleetReturnStorageKey, JSON.stringify(target));
    navigate(`/fleet/${vehicleSlug(vehicle)}`);
  };
  useEffect(() => {
    const storedTarget = window.sessionStorage.getItem(fleetReturnStorageKey);
    if (!storedTarget) return;

    let target: FleetReturnTarget | null = null;
    try {
      target = JSON.parse(storedTarget) as FleetReturnTarget;
    } catch {
      window.sessionStorage.removeItem(fleetReturnStorageKey);
      return;
    }

    if (!target || target.fleetPath !== fleetPath || !vehicles.some((vehicle) => vehicle.id === target.vehicleId)) return;

    const restorationTimer = window.setTimeout(() => {
      if (restoreVehicleCard(target.vehicleId)) window.sessionStorage.removeItem(fleetReturnStorageKey);
    }, 120);

    return () => window.clearTimeout(restorationTimer);
  }, [fleetPath, vehicles]);

  if ((brandSlug && !activeBrand) || (categorySlug && !activeCategory)) {
    return <main className={`fleet-browse-page${theme === "light" ? " zaverre-day" : ""}`}><a className="fleet-browse-back" href="/cars" onClick={(event) => { event.preventDefault(); navigate("/cars"); }}><ChevronLeft size={17} /> {isArabic ? "العودة إلى كل السيارات" : "BACK TO ALL CARS"}</a><div className="fleet-browse-empty"><p className="eyebrow">{isArabic ? "مجموعة ZAVERRE" : "ZAVERRE COLLECTION"}</p><h1>{isArabic ? "العلامة غير موجودة." : "Brand not found."}</h1></div></main>;
  }

  return <main id="main-content" className={`fleet-browse-page${theme === "light" ? " zaverre-day" : ""}`}>
    <header className="fleet-browse-header">
      <div className="brand-lockup" aria-label="ZAVERRE"><ZaverreMark className="brand-mark" /><span>ZAVERRE</span></div>
      <div className="fleet-header-actions"><HeaderToggles /><PublicMobileMenu onBook={() => openBookingIntent()} /><button className="header-book" onClick={() => openBookingIntent()}>{isArabic ? "احجز الآن" : "BOOK NOW"} <ArrowDownRight size={16} /></button></div>
    </header>
    {activeBrand && <section className="brand-name-bar" aria-label={`${activeBrand} brand name`}><strong>{activeBrand}</strong></section>}
    <section className={`fleet-browse-hero${activeBrand ? " fleet-browse-hero--brand" : ""}`}>
      <div className="fleet-browse-hero-copy">
        {activeBrand ? <div className="fleet-browse-brand-information"><div className="fleet-browse-brand-logo brand-emblem-well brand-emblem-well--hero"><BrandMark brandName={activeBrand} logoUrl={activeBrandMeta?.logoUrl} /></div><p className="fleet-browse-brand-count"><b>{activeBrandCount}</b><span>{isArabic ? "سيارة" : activeBrandCount === 1 ? "vehicle" : "vehicles"}</span></p></div> : <><p className="eyebrow">{isArabic ? "مجموعة ZAVERRE" : "ZAVERRE COLLECTION"}</p><h1>{pageTitle}</h1><p>{isArabic ? "كل السيارات المتاحة حالياً في كتالوج ZAVERRE، معروضة ضمن نظام بطاقات موحد." : "Every vehicle currently available in the ZAVERRE catalogue, presented through the same primary card system."}</p></>}
      </div>
      {!activeBrand && <div className="fleet-browse-count"><span>{vehicles.length}</span><small>{isArabic ? "سيارة" : vehicles.length === 1 ? "vehicle" : "vehicles"}</small></div>}
    </section>
    <section className="fleet-browse-content" aria-labelledby="fleet-browse-title">
      <div className="fleet-browse-toolbar filter-top" aria-label="Filter Top" data-filter-part="filter-top">
        <div><p className="eyebrow"><span>{isArabic ? "أعلى الفلتر" : "FILTER TOP"}</span><i aria-hidden="true">/</i><span>{isArabic ? "بطاقات العلامات" : "BRAND CARDS"}</span></p><h2 id="fleet-browse-title">{isArabic ? <>تصفح <em>الأسطول.</em></> : <>Browse <em>the fleet.</em></>}</h2></div>
        <label className="fleet-name-search"><Search size={16} aria-hidden="true" /><span className="sr-only">{isArabic ? "البحث باسم السيارة أو العلامة أو الفئة" : "Search by vehicle, brand or category"}</span><input type="search" value={vehicleNameQuery} onChange={(event) => setVehicleNameQuery(event.target.value)} placeholder={isArabic ? "ابحث باسم السيارة أو العلامة أو الفئة" : "Search by vehicle, brand or category"} aria-label={isArabic ? "البحث باسم السيارة أو العلامة أو الفئة" : "Search by vehicle, brand or category"} autoComplete="off" /></label>
      </div>
      <div className="filter-holder" aria-label="Filter Holder" data-filter-part="filter-holder"><BrandFilterRail activeBrand={activeBrand || "All"} onSelect={selectBrand} brands={brands} vehicles={vehicleCatalog} prioritizeVisibleLogos /></div>
      {vehicles.length ? <div key={collectionTransitionKey} className="fleet-collection-transition" data-active-brand={activeBrand || "all"}><MasterVehicleGrid vehicles={vehicles} layout="vertical" onDetails={openVehicleDetails} onBook={openBookingIntent} brandBadge={activeBrand ? { brandName: activeBrand, logoUrl: activeBrandMeta?.logoUrl } : undefined} /></div> : <div className="empty-state">{isArabic ? "لا توجد سيارة موثقة من ZAVERRE تطابق هذا البحث." : "No verified ZAVERRE vehicle matches this name."}</div>}
    </section>
    <BookingIntentDialog open={Boolean(bookingTarget)} onOpenChange={(open) => { if (!open) setBookingTarget(null); }} subject={bookingTarget} whatsappNumber={contact.whatsappInternational} />
  </main>;
}
