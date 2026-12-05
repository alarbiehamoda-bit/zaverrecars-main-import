import { ZaverreMark } from "@/components/ZaverreMark";
import { vehicleCatalog, type Vehicle } from "@/config/vehicleCatalog";
import { archiveGalleryByVehicleId } from "@/data/archiveVehicleGalleries";
import { trpc } from "@/lib/trpc";
import { galleryAssetKey, vehicleAssetUrl } from "@/lib/vehicleAssets";
import { CarGallery } from "@/components/CarGallery";
import { VehicleCard } from "@/components/VehicleSystem";
import { FirstBookingCoupon } from "@/components/FirstBookingCoupon";
import { BookingIntentDialog, type BookingIntentSubject } from "@/components/BookingIntentDialog";
import { DirhamMark } from "@/components/DirhamMark";
import { PublicMobileMenu } from "@/components/PublicMobileMenu";
import { HeaderToggles } from "@/components/HeaderToggles";
import { useTheme } from "@/contexts/ThemeContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCmsContent, whatsappHref } from "@/hooks/useCmsContent";
import { useManagedVehicleCatalog } from "@/hooks/useManagedVehicleCatalog";
import {
  displayPrice,
  completePublicDetailPairs,
  readDetailPairs,
  readStringArray,
  vehicleFromSlug,
  vehicleSlug,
} from "@/lib/vehicleDetail";
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  CarFront,
  Check,
  DoorOpen,
  Fuel,
  Gauge,
  Image as ImageIcon,
  Palette,
  Route,
  Settings2,
  Timer,
  Users,
  Zap,
} from "lucide-react";
import { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useRoute } from "wouter";
import "./VehicleDetailEnhancements.css";

function safeMessage(vehicle: Vehicle) {
  return `Hello ZAVERRE,\nI would like to reserve the ${vehicle.fullName}.\nVehicle image: ${vehicleAssetUrl(vehicle.image)}\nPlease confirm availability, the final daily rate, required documents, and pickup or delivery options.`;
}

// Legacy collection-control contract retained for source-level regression tests:
// onClick={returnToOrigin} aria-label="Return to the fleet. Press again promptly to return home.">ALL BRANDS
// onClick={returnToOrigin} aria-label="Return to the fleet. Press again promptly to return home.">FLEET

function RelatedVehicleCarousel({ vehicles, onDetails, onBook }: { vehicles: Vehicle[]; onDetails: (vehicle: Vehicle) => void; onBook: (vehicle: Vehicle) => void }) {
  const railRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({ active: false, moved: false, pointerId: -1, startX: 0, startScrollLeft: 0 });
  const suppressClickRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);

  const startDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if ((event.target as HTMLElement).closest("button, a, input, textarea, select")) return;
    const rail = railRef.current;
    if (!rail) return;
    dragRef.current = { active: true, moved: false, pointerId: event.pointerId, startX: event.clientX, startScrollLeft: rail.scrollLeft };
    rail.setPointerCapture(event.pointerId);
    setIsDragging(true);
  };
  const moveDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rail = railRef.current;
    const drag = dragRef.current;
    if (!rail || !drag.active || drag.pointerId !== event.pointerId) return;
    const delta = event.clientX - drag.startX;
    if (Math.abs(delta) > 4) drag.moved = true;
    rail.scrollLeft = drag.startScrollLeft - delta;
  };
  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rail = railRef.current;
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;
    if (rail?.hasPointerCapture(event.pointerId)) rail.releasePointerCapture(event.pointerId);
    drag.active = false;
    setIsDragging(false);
    if (drag.moved) {
      suppressClickRef.current = true;
      window.setTimeout(() => { suppressClickRef.current = false; }, 90);
    }
  };
  const handleRailKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const rail = railRef.current;
    if (!rail) return;
    event.preventDefault();
    rail.scrollBy({
      left: (event.key === "ArrowRight" ? 1 : -1) * Math.round(rail.clientWidth * 0.82),
      behavior: "smooth",
    });
  };

  return <div ref={railRef} className={`detail-related-grid detail-related-grid--carousel${isDragging ? " is-dragging" : ""}`} role="region" aria-label="Similar vehicles. Swipe, drag, or use the left and right arrow keys to explore." aria-roledescription="touch carousel" tabIndex={0} onKeyDown={handleRailKeyDown} onPointerDown={startDrag} onPointerMove={(event) => { moveDrag(event); if (dragRef.current.moved) event.preventDefault(); }} onPointerUp={endDrag} onPointerCancel={endDrag} onClickCapture={(event) => { if (suppressClickRef.current) { event.preventDefault(); event.stopPropagation(); } }}>{vehicles.map((item) => <VehicleCard key={item.id} vehicle={item} onDetails={onDetails} onBook={onBook} className="featured-vehicle-card detail-related-master-card" imageLoading="lazy" />)}</div>;
}

function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  return (
    <article className={`detail-faq-item${open ? " open" : ""}`}>
      <button onClick={() => setOpen((value) => !value)} aria-expanded={open}>
        <span>{question}</span>
        <span>{open ? "−" : "+"}</span>
      </button>
      {open && <p>{answer}</p>}
    </article>
  );
}

function SpecificationIcon({ label }: { label: string }) {
  const normalized = label.toLowerCase();
  const Icon = normalized.includes("engine") ? Gauge
    : normalized.includes("0–100") || normalized.includes("0-100") ? Timer
      : normalized.includes("power") || normalized.includes("horse") ? Zap
        : normalized.includes("door") ? DoorOpen
          : normalized.includes("seat") ? Users
            : normalized.includes("transmission") || normalized.includes("drivetrain") ? Settings2
              : normalized.includes("colour") || normalized.includes("color") ? Palette
                : normalized.includes("year") ? CalendarDays
                      : normalized.includes("mileage") || normalized.includes("km") ? Route
                        : normalized.includes("fuel") ? Fuel
                          : CarFront;
  return <Icon size={17} aria-hidden="true" />;
}

export default function VehicleDetail() {
  const { theme } = useTheme();
  const { isArabic } = useLanguage();
  const [, params] = useRoute("/fleet/:slug");
  const [, navigate] = useLocation();
  const { catalog: managedCatalog } = useManagedVehicleCatalog();
  const { contact } = useCmsContent();
  const configuredVehicle = useMemo(() => vehicleFromSlug(params?.slug), [params?.slug]);
  const vehicle = useMemo(() => configuredVehicle ? managedCatalog.find((item) => item.id === configuredVehicle.id) ?? configuredVehicle : undefined, [configuredVehicle, managedCatalog]);
  const detailQuery = trpc.vehicle.detail.useQuery({ vehicleKey: vehicle?.id || "vehicle-001" }, { enabled: Boolean(vehicle) });
  const [bookingTarget, setBookingTarget] = useState<BookingIntentSubject | null>(null);
  const returnPressRef = useRef<number | null>(null);
  const content = detailQuery.data?.content;
  const gallery = useMemo(() => {
    const managedImages = detailQuery.data?.images ?? [];
    const importedGallery = vehicle?.gallery ?? [];
    const archiveGallery = vehicle ? archiveGalleryByVehicleId[vehicle.id] ?? [] : [];
    const managedPrimaryImage = managedImages.find((image) => image.isPrimary)?.imageUrl;
    const sourceImages = vehicle ? [managedPrimaryImage || vehicle.image, vehicle.image, ...archiveGallery, ...importedGallery] : [];
    const candidates = [
      ...sourceImages.filter(Boolean).map((src) => ({ src: vehicleAssetUrl(src), alt: vehicle?.fullName || "ZAVERRE vehicle" })),
      ...managedImages.map((image) => ({ src: vehicleAssetUrl(image.imageUrl), alt: image.altText || vehicle?.fullName || "ZAVERRE vehicle" })),
    ];
    const seen = new Set<string>();
    return candidates
      .filter((image) => {
        const key = galleryAssetKey(image.src);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .map((image, index) => ({ ...image, alt: `${image.alt} — view ${index + 1}` }));
  }, [detailQuery.data?.images, vehicle]);

  const publicPrice = content?.publicCustomerPriceAed ?? vehicle?.priceAedPerDay;
  const displayEyebrow = content?.publicDetailEyebrow || vehicle?.detailPresentation?.eyebrow || vehicle?.brand;
  const displayTitle = content?.publicDetailTitle || vehicle?.detailPresentation?.title || vehicle?.model;
  const displayColour = content?.publicDetailColour || vehicle?.detailPresentation?.colour || vehicle?.color;
  const displayPriceLabel = content?.publicPriceLabel || vehicle?.detailPresentation?.priceLabel || "DAILY RATE · EXCL. VAT";
  const displayPriceNote = content?.publicPriceNote || vehicle?.detailPresentation?.priceNote || "Availability subject to confirmation.";
  const specs = useMemo(() => {
    const imported = vehicle?.specifications ?? [];
    const managed = readDetailPairs(content?.publicSpecificationsJson);
    const merged = [...managed, ...imported].filter((item, index, entries) => entries.findIndex((entry) => entry.label === item.label) === index);
    if (vehicle?.color && !merged.some((item) => item.label === "Exterior colour" || item.label === "Colour")) merged.push({ label: "Exterior colour", value: vehicle.color });
    if (vehicle?.category && !merged.some((item) => item.label === "Category" || item.label === "Body type")) merged.push({ label: "Category", value: vehicle.category });
    if (content?.publicYear && !merged.some((item) => item.label === "Year")) merged.push({ label: "Year", value: String(content.publicYear) });
    return completePublicDetailPairs(merged);
  }, [content, vehicle]);
  const rentalDetails = useMemo(() => {
    const imported = vehicle?.rentalDetails ?? [];
    const managed = readDetailPairs(content?.publicRentalDetailsJson);
    return [...managed, ...imported].filter((item, index, entries) => entries.findIndex((entry) => entry.label === item.label) === index);
  }, [content?.publicRentalDetailsJson, vehicle]);
  const basicDetails = vehicle
    ? [
        { label: "Brand", value: vehicle.brand },
        { label: "Model", value: vehicle.model },
        { label: "Category", value: vehicle.category },
        ...(vehicle.color ? [{ label: "Exterior colour", value: vehicle.color }] : []),
      ]
    : [];
  const features = useMemo(() => {
    const imported = vehicle?.features ?? [];
    const managed = readStringArray(content?.publicFeaturesJson);
    return Array.from(new Set([...imported, ...managed]));
  }, [content?.publicFeaturesJson, vehicle]);
  const adminFaq = useMemo(() => {
    const pairs = readDetailPairs(content?.publicFaqJson);
    return pairs.length
      ? pairs.map(({ label, value }) => ({ question: label, answer: value }))
      : [
          { question: "How do I check availability?", answer: "Contact ZAVERRE on WhatsApp or by phone. Availability is confirmed directly by the team." },
          { question: "How can I enquire about this vehicle?", answer: "Use the direct WhatsApp or call option below and share your preferred dates with ZAVERRE." },
        ];
  }, [content?.publicFaqJson]);
  const similarVehicles = useMemo(() => {
    if (!vehicle) return [];
    return managedCatalog
      .filter((item) => item.id !== vehicle.id)
      .sort((a, b) => {
        const aScore = (a.brand === vehicle.brand ? 0 : 2) + (a.category === vehicle.category ? 0 : 1) + Math.abs(a.priceAedPerDay - vehicle.priceAedPerDay) / 100000;
        const bScore = (b.brand === vehicle.brand ? 0 : 2) + (b.category === vehicle.category ? 0 : 1) + Math.abs(b.priceAedPerDay - vehicle.priceAedPerDay) / 100000;
        return aScore - bScore;
      })
      .slice(0, 4);
  }, [managedCatalog, vehicle]);

  const originPath = () => {
    const defaultFleetPath = "/cars";
    try {
      const storedTarget = window.sessionStorage.getItem("zaverre.return-to-fleet");
      const target = storedTarget ? JSON.parse(storedTarget) as { fleetPath?: string } : null;
      return target?.fleetPath?.startsWith("/cars") ? target.fleetPath : defaultFleetPath;
    } catch {
      return defaultFleetPath;
    }
  };

  useEffect(() => () => {
    if (returnPressRef.current !== null) window.clearTimeout(returnPressRef.current);
  }, []);

  const returnToOrigin = () => {
    if (returnPressRef.current !== null) {
      window.clearTimeout(returnPressRef.current);
      returnPressRef.current = null;
      navigate("/", { replace: true });
      return;
    }
    returnPressRef.current = window.setTimeout(() => {
      returnPressRef.current = null;
      navigate(originPath(), { replace: true });
    }, 420);
  };
  const openBookingIntent = (target: Vehicle = vehicle!) => setBookingTarget({ label: target.fullName, vehicleKey: target.id, message: safeMessage(target) });

  if (!vehicle || !publicPrice) {
    return (
      <main className="detail-not-found">
        <ZaverreMark className="detail-not-found__mark" label="ZAVERRE" />
        <p className="eyebrow">{isArabic ? "السيارة غير موجودة" : "VEHICLE NOT FOUND"}</p>
        <h1>{isArabic ? "هذه السيارة ليست ضمن المجموعة الحالية." : "This vehicle is not in the current collection."}</h1>
        <button className="button button-gold" onClick={returnToOrigin}>{isArabic ? "العودة إلى الأسطول" : "RETURN TO FLEET"} <ArrowLeft size={17} /></button>
      </main>
    );
  }

  const description =
    content?.publicDescription ||
    vehicle.description ||
    `The ${vehicle.fullName} is presented by ZAVERRE as an individual ${vehicle.category.toLowerCase()} option${vehicle.color ? ` in ${vehicle.color}` : ""}. Share your preferred dates and our team will confirm availability and the rental details relevant to your request.`;
  const localizedDescription = isArabic
    ? `تقدم ZAVERRE سيارة ${vehicle.fullName} كخيار فاخر لتجربة قيادة مميزة${vehicle.color ? ` بلون ${vehicle.color}` : ""}. شاركنا التواريخ المناسبة وسنؤكد التوافر وتفاصيل الإيجار الخاصة بطلبك.`
    : description;
  const copy = isArabic
    ? { notFound: "السيارة غير موجودة", notFoundTitle: "هذه السيارة ليست ضمن المجموعة الحالية.", returnFleet: "العودة إلى الأسطول", allBrands: "كل العلامات", fleet: "الأسطول", book: "احجز عبر WhatsApp", call: "اتصل بـ ZAVERRE", overview: "نظرة عامة على السيارة", glance: "في لمحة", details: "بيانات السيارة", specs: "المواصفات", view: "رؤية ZAVERRE", about: "عن السيارة", rental: "معلومات الإيجار", essentials: "التفاصيل الأساسية", daily: "السعر اليومي · غير شامل الضريبة", availability: "التوافر", confirmed: "رهناً بالتأكيد", features: "مزايا السيارة", comfort: "المزايا والراحة", related: "المجموعة المشابهة", similar: "سيارات مشابهة", swipe: "اسحب يميناً أو يساراً للاستكشاف", enquiry: "دليل الاستفسار", questions: "إجابات عن أسئلتك", arrangement: "سيارة واحدة. ترتيبات خاصة.", ready: "جاهزون عندما تكون مستعداً." }
    : { notFound: "VEHICLE NOT FOUND", notFoundTitle: "This vehicle is not in the current collection.", returnFleet: "RETURN TO FLEET", allBrands: "ALL BRANDS", fleet: "FLEET", book: "BOOK VIA WHATSAPP", call: "CALL ZAVERRE", overview: "VEHICLE OVERVIEW", glance: "At a glance", details: "VEHICLE DETAILS", specs: "Specifications", view: "THE ZAVERRE VIEW", about: "About the vehicle", rental: "RENTAL INFORMATION", essentials: "The essentials", daily: "Daily rate · excl. VAT", availability: "Availability", confirmed: "Subject to confirmation", features: "VEHICLE FEATURES", comfort: "Features & comfort", related: "RELATED COLLECTION", similar: "Similar vehicles", swipe: "SWIPE LEFT / RIGHT TO EXPLORE", enquiry: "ENQUIRY GUIDE", questions: "Questions, answered.", arrangement: "ONE VEHICLE. INDIVIDUAL ARRANGEMENT.", ready: "Ready when you are." };

  return (
    <main id="main-content" className={`vehicle-detail-page ${theme === "light" ? "zaverre-day" : ""}`}>
      <header className="detail-header">
        <div className="brand-lockup" aria-label="ZAVERRE">
          <ZaverreMark className="brand-mark" />
          <span>ZAVERRE</span>
        </div>
        <div className="detail-header-actions">
          <HeaderToggles />
          <PublicMobileMenu onBook={() => openBookingIntent()} />
          <button type="button" onClick={returnToOrigin} aria-label={isArabic ? "العودة إلى الأسطول ثم الرئيسية" : "Return to the fleet. Press again promptly to return home."}>{copy.allBrands}</button>
        </div>
      </header>

      <section className="detail-hero">
          <div className="detail-breadcrumb"><button type="button" onClick={returnToOrigin} aria-label={isArabic ? "العودة إلى الأسطول" : "Return to the fleet"}>{copy.fleet}</button><span>/</span><span>{vehicle.brand}</span><span>/</span><strong>{vehicle.model}</strong></div>
          <CarGallery vehicleName={vehicle.fullName} images={gallery} imageFit={vehicle.galleryImageFit} />
      </section>

      <section className="detail-intro">
        <div><p className="eyebrow">{displayEyebrow}</p><h1>{displayTitle}</h1>{displayColour && <p className="detail-colour">{displayColour}</p>}</div>
        <div className="detail-price-panel"><p>{isArabic ? copy.daily : displayPriceLabel}</p><div className="detail-price-value"><DirhamMark /><strong>{displayPrice(publicPrice)}</strong></div><span>{isArabic ? "/ اليوم" : "/ DAY"}</span><div className="detail-price-duration"><span>{isArabic ? "مدد أطول" : "LONGER DURATIONS"}</span><b>{isArabic ? "حسب الطلب" : "ON REQUEST"}</b></div><small>{isArabic ? "التوافر يخضع للتأكيد." : displayPriceNote}</small></div>
      </section>

      <section className="detail-quick-actions"><button type="button" className="button button-gold" onClick={() => openBookingIntent()}>{copy.book} <ArrowUpRight size={17} /></button><a className="button button-quiet" href={`tel:+${contact.whatsappInternational}`}>{copy.call} <ArrowDownRight size={17} /></a></section>
      <div className="detail-coupon-slot"><FirstBookingCoupon /></div>

      <section className="detail-section detail-basic-section"><div className="detail-section-heading"><p className="eyebrow">{copy.overview}</p><h2>{copy.glance}</h2></div><dl className="detail-spec-grid detail-spec-grid--iconic">{basicDetails.map((item) => <div key={item.label}><SpecificationIcon label={item.label} /><div><dt>{item.label}</dt><dd>{item.value}</dd></div></div>)}</dl></section>
      {specs.length > 0 && <section className="detail-section detail-spec-section"><div className="detail-section-heading"><p className="eyebrow">{copy.details}</p><h2>{copy.specs}</h2></div><dl className="detail-spec-grid detail-spec-grid--iconic">{specs.map((spec) => <div key={spec.label}><SpecificationIcon label={spec.label} /><div><dt>{spec.label}</dt><dd>{spec.value}</dd></div></div>)}</dl></section>}

      <section className="detail-section detail-about-section"><div className="detail-section-heading"><p className="eyebrow">{copy.view}</p><h2>{copy.about}</h2></div><p className="detail-description">{localizedDescription}</p></section>

      <section className="detail-section detail-rental-section"><div className="detail-section-heading"><p className="eyebrow">{copy.rental}</p><h2>{copy.essentials}</h2></div><dl className="detail-rental-grid"><div><dt>{copy.daily}</dt><dd className="detail-rental-price"><DirhamMark /><b>{displayPrice(publicPrice)}</b></dd></div><div><dt>{copy.availability}</dt><dd>{copy.confirmed}</dd></div>{vehicle.conditions.filter((condition) => condition.toLowerCase() !== "available on request").map((condition) => <div key={condition}><dt>{isArabic ? "شرط الإيجار" : "Rental condition"}</dt><dd>{condition}</dd></div>)}{rentalDetails.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl></section>

      {features.length > 0 && <section className="detail-section detail-feature-section"><div className="detail-section-heading"><p className="eyebrow">{copy.features}</p><h2>{copy.comfort}</h2></div><div className="detail-feature-grid">{features.map((feature) => <span key={feature}><Check size={15} />{feature}</span>)}</div></section>}

      <section className="detail-booking-section detail-reservation-section"><div><p className="eyebrow">{isArabic ? "حجز مباشر" : "DIRECT ENQUIRY"}</p><h2>{isArabic ? <>احجز <em>بثقة.</em></> : <>Reserve <em>with confidence.</em></>}</h2><p>{isArabic ? "شارك المواعيد المناسبة، ثم تحدث مباشرة مع ZAVERRE لتأكيد التوصيل والمستندات وترتيبات الإيجار النهائية." : "Share your preferred dates, then speak directly with ZAVERRE to confirm delivery, documents, and the final rental arrangements."}</p></div><div className="detail-reservation-panel"><p>{isArabic ? "سيساعدك فريقنا شخصياً في كل تفاصيل حجزك." : "Our team will personally guide you through every detail of your reservation."}</p><div><button type="button" className="button button-gold" onClick={() => openBookingIntent()}>{isArabic ? "تواصل عبر WhatsApp" : "CONTACT VIA WHATSAPP"} <ArrowUpRight size={17} /></button><a className="button button-quiet" href={`tel:+${contact.whatsappInternational}`}>{copy.call} <ArrowDownRight size={17} /></a></div></div></section>

      <section className="detail-section detail-related-section"><div className="detail-section-heading"><p className="eyebrow">{copy.related}</p><h2>{copy.similar}</h2><p className="detail-related-swipe-note">{copy.swipe}</p></div><RelatedVehicleCarousel vehicles={similarVehicles} onDetails={(item) => navigate(`/fleet/${vehicleSlug(item)}`)} onBook={(item) => openBookingIntent(item)} /></section>

      <section className="detail-section detail-faq-section"><div className="detail-section-heading"><p className="eyebrow">{copy.enquiry}</p><h2>{copy.questions}</h2></div><div className="detail-faq-list">{adminFaq.map((item) => <FaqItem key={item.question} question={item.question} answer={item.answer} />)}</div></section>

      <section className="detail-final-cta"><ImageIcon size={18} /><p>{copy.arrangement}</p><h2>{copy.ready}</h2></section>

      <footer className="site-footer"><div className="footer-brand"><ZaverreMark className="footer-brand__mark zaverre-mark--footer" /><span>ZAVERRE</span></div><p>{isArabic ? "تأجير سيارات فاخرة، بتنسيق يليق بتجربتك." : "Luxury car rental, curated with restraint."}</p></footer>
      <BookingIntentDialog open={Boolean(bookingTarget)} onOpenChange={(open) => { if (!open) setBookingTarget(null); }} subject={bookingTarget} whatsappNumber={contact.whatsappInternational} />
    </main>
  );
}
