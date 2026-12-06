import { CalendarDays, MapPin, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { useLanguage } from "@/contexts/LanguageContext";
import "./BookingIntentDialog.css";

export type BookingIntentSubject = {
  label: string;
  message: string;
  vehicleKey: string;
};

type BookingIntentDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subject: BookingIntentSubject | null;
  whatsappNumber: string;
};

export function BookingIntentDialog({ open, onOpenChange, subject, whatsappNumber }: BookingIntentDialogProps) {
  const createLead = trpc.vehicle.createBooking.useMutation();
  const [pickupDate, setPickupDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [deliveryPreference, setDeliveryPreference] = useState("To confirm with ZAVERRE");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const { isArabic } = useLanguage();
  const copy = isArabic ? {
    title: "خطّط لطلبك", description: "شارك المواعيد المناسبة لـ", saved: "سيتم حفظ طلبك بأمان لفريق ZAVERRE ثم فتح WhatsApp مع رقم مرجعي للمتابعة.", name: "الاسم الكامل", phone: "رقم WhatsApp", email: "البريد الإلكتروني", coupon: "كود خصم أول حجز", couponHint: "قدّمه أثناء الحجز لتطبيق الخصم", optional: "اختياري", pickup: "تاريخ الاستلام المفضل", returnDate: "تاريخ الإرجاع المفضل", delivery: "طريقة الاستلام أو التوصيل", confirm: "يتم التأكيد مع ZAVERRE", hotel: "الفندق أو السكن", airport: "المطار", other: "موقع آخر", continue: "المتابعة إلى WhatsApp", skip: "المتابعة دون تفاصيل",
  } : {
    title: "Plan your enquiry", description: "Share your preferred timing for", saved: "Your enquiry is saved securely for the ZAVERRE team, then opened in WhatsApp with a tracking reference.", name: "Your name", phone: "WhatsApp number", email: "Email address", coupon: "First-booking coupon code", couponHint: "Present it during booking to apply the discount", optional: "Optional", pickup: "Preferred pickup date", returnDate: "Preferred return date", delivery: "Delivery or collection", confirm: "To confirm with ZAVERRE", hotel: "Hotel or residence", airport: "Airport", other: "Other location", continue: "CONTINUE TO WHATSAPP", skip: "CONTINUE WITHOUT DETAILS",
  };

  useEffect(() => {
    if (!open) return;
    setPickupDate("");
    setReturnDate("");
    setDeliveryPreference("To confirm with ZAVERRE");
    setFullName("");
    setPhone("");
    setEmail("");
    setCouponCode("");
  }, [open, subject?.label]);

  if (!subject) return null;

  const continueToWhatsapp = async (includeIntent: boolean) => {
    const intent = includeIntent
      ? [
          pickupDate ? `Preferred pickup date: ${pickupDate}` : "Preferred pickup date: To confirm",
          returnDate ? `Preferred return date: ${returnDate}` : "Preferred return date: To confirm",
          `Delivery or collection preference: ${deliveryPreference}`,
          couponCode.trim() ? `First-booking coupon code: ${couponCode.trim().toUpperCase()}` : "",
        ].join("\n")
      : "I will confirm my preferred dates and location with the team.";
    const popup = window.open("about:blank", "_blank", "noopener,noreferrer");
    const utm = new URLSearchParams(window.location.search);
    const leadInput = {
      vehicleKey: subject.vehicleKey,
      fullName: fullName.trim() || "WhatsApp enquiry",
      phone: phone.trim() || undefined,
      email: email.trim() || undefined,
      couponCode: couponCode.trim().toUpperCase() || undefined,
      pickupDate: pickupDate || undefined,
      returnDate: returnDate || undefined,
      pickupLocation: deliveryPreference,
      deliveryRequired: deliveryPreference !== "To confirm with ZAVERRE",
      notes: intent,
      source: "whatsapp",
      landingPath: `${window.location.pathname}${window.location.search}`,
      utmSource: utm.get("utm_source") || undefined,
      utmMedium: utm.get("utm_medium") || undefined,
      utmCampaign: utm.get("utm_campaign") || undefined,
      utmTerm: utm.get("utm_term") || undefined,
      utmContent: utm.get("utm_content") || undefined,
    };
    let trackingId: string | undefined;
    try {
      const lead = await createLead.mutateAsync(leadInput);
      trackingId = lead.trackingId;
    } catch (error) {
      console.warn("[lead-capture] WhatsApp lead could not be saved before redirect", error);
    }
    const message = `${subject.message}\n${intent}${trackingId ? `\nZAVERRE enquiry ID: ${trackingId}` : ""}`;
    const targetPhone = whatsappNumber.replace(/\D/g, "");
    const destination = `https://wa.me/${targetPhone}?text=${encodeURIComponent(message)}`;
    if (popup && !popup.closed) popup.location.href = destination;
    else window.open(destination, "_blank", "noopener,noreferrer");
    onOpenChange(false);
  };

  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="booking-intent-dialog" dir={isArabic ? "rtl" : "ltr"}>
      <DialogHeader>
        <DialogTitle><CalendarDays size={21} /> {copy.title}</DialogTitle>
        <DialogDescription>{copy.description} <strong>{subject.label}</strong>. {copy.saved}</DialogDescription>
      </DialogHeader>
      <form className="booking-intent-form" onSubmit={(event) => { event.preventDefault(); void continueToWhatsapp(true); }}>
        <div className="booking-intent-customer-grid">
          <label>{copy.name}<input value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder={copy.optional} autoComplete="name" /></label>
          <label>{copy.phone}<input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder={copy.optional} autoComplete="tel" inputMode="tel" /></label>
        </div>
        <label>{copy.email}<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder={copy.optional} autoComplete="email" /></label>
        <label>{copy.coupon}<input value={couponCode} onChange={(event) => setCouponCode(event.target.value.toUpperCase())} placeholder={copy.optional} autoComplete="off" /><small>{copy.couponHint}</small></label>
        <div className="booking-intent-date-grid">
          <label>{copy.pickup}<input type="date" value={pickupDate} onChange={(event) => setPickupDate(event.target.value)} /></label>
          <label>{copy.returnDate}<input type="date" value={returnDate} min={pickupDate || undefined} onChange={(event) => setReturnDate(event.target.value)} /></label>
        </div>
        <label className="booking-intent-location"><span><MapPin size={15} /> {copy.delivery}</span><select value={deliveryPreference} onChange={(event) => setDeliveryPreference(event.target.value)}><option value="To confirm with ZAVERRE">{copy.confirm}</option><option value="Hotel or residence">{copy.hotel}</option><option value="Airport">{copy.airport}</option><option value="Other location">{copy.other}</option></select></label>
        <button className="button button-gold" type="submit"><MessageCircle size={17} /> {copy.continue}</button>
        <button className="booking-intent-skip" type="button" onClick={() => void continueToWhatsapp(false)} disabled={createLead.isPending}>{copy.skip}</button>
      </form>
    </DialogContent>
  </Dialog>;
}
