import { useState } from "react";
import { BadgePercent, Check, Copy, Loader2, Ticket } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLanguage } from "@/contexts/LanguageContext";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import "./FirstBookingCoupon.css";

export function FirstBookingCoupon() {
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const requestCoupon = trpc.coupon.requestFirstBooking.useMutation();
  const { isArabic } = useLanguage();
  const issuedCode = requestCoupon.data?.status === "issued" ? requestCoupon.data.couponCode : null;
  const alreadyIssued = requestCoupon.data?.status === "already-issued";
  const existingCode = alreadyIssued ? requestCoupon.data?.couponCode : null;
  const code = issuedCode || existingCode;
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const area = document.createElement("textarea");
      area.value = code;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    requestCoupon.mutate({ fullName, phone, email });
  };

  return <>
    <button className="first-booking-coupon" type="button" onClick={() => setOpen(true)} aria-label="احصل على خصم 10٪ على أول حجز">
      <BadgePercent size={19} /><span><b>خصم 10٪</b><small>أول حجز</small></span>
    </button>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="coupon-dialog" dir={isArabic ? "rtl" : "ltr"}>
        <DialogHeader><DialogTitle><Ticket size={22} /> {isArabic ? <>أول حجز، <em>خصم 10٪.</em></> : <>First booking, <em>10% off.</em></>}</DialogTitle><DialogDescription>{isArabic ? "سجّل رقم هاتفك مرة واحدة للحصول على رمز خاص لأول حجز مؤكد." : "Register once with your phone number to receive a private code for your first confirmed booking."}</DialogDescription></DialogHeader>
        {code ? <div className="coupon-issued"><Check size={22} /><p>{alreadyIssued ? (isArabic ? "لديك رمز خصم محفوظ بالفعل" : "Your existing coupon") : (isArabic ? "رمز الخصم الخاص بك" : "Your code")}</p><strong>{code}</strong><button type="button" onClick={() => void copyCode}><Copy size={16} /> {copied ? (isArabic ? "تم النسخ" : "Copied") : (isArabic ? "نسخ الرمز" : "Copy code")}</button><span>{isArabic ? "قدّم هذا الرمز لفريق ZAVERRE أثناء الحجز لتطبيق خصم أول حجز." : "Present this code to the ZAVERRE team during booking to apply your first-booking discount."}</span></div> : <form className="coupon-form" onSubmit={submit}><label>{isArabic ? "الاسم الكامل" : "FULL NAME"}<input value={fullName} onChange={(event) => setFullName(event.target.value)} minLength={2} required /></label><label>{isArabic ? "رقم الهاتف" : "PHONE NUMBER"}<input value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" minLength={7} required /></label><label>{isArabic ? "البريد الإلكتروني" : "EMAIL"} <span>{isArabic ? "اختياري" : "OPTIONAL"}</span><input value={email} onChange={(event) => setEmail(event.target.value)} type="email" /></label>{requestCoupon.error ? <p className="coupon-error">{isArabic ? "تعذر إرسال الطلب حالياً. يرجى المحاولة مرة أخرى." : "Unable to submit your request right now. Please try again."}</p> : null}<button type="submit" disabled={requestCoupon.isPending}>{requestCoupon.isPending ? <><Loader2 size={16} /> {isArabic ? "جارٍ التحقق" : "CHECKING"}</> : isArabic ? "احصل على رمز خصم 10٪" : "GET MY 10% CODE"}</button><small>{isArabic ? "رمز واحد لكل رقم هاتف أو بريد إلكتروني. قدّم الرمز عند الحجز." : "One coupon per phone number or email. Present the code when booking."}</small></form>}
      </DialogContent>
    </Dialog>
  </>;
}
