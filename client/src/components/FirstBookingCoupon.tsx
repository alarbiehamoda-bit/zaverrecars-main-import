import { useState } from "react";
import { BadgePercent, Check, Loader2, Ticket } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import "./FirstBookingCoupon.css";

export function FirstBookingCoupon() {
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const requestCoupon = trpc.coupon.requestFirstBooking.useMutation();
  const issuedCode = requestCoupon.data?.status === "issued" ? requestCoupon.data.couponCode : null;
  const alreadyIssued = requestCoupon.data?.status === "already-issued";

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    requestCoupon.mutate({ fullName, phone, email });
  };

  return <>
    <button className="first-booking-coupon" type="button" onClick={() => setOpen(true)} aria-label="احصل على خصم 10٪ على أول حجز">
      <BadgePercent size={19} /><span><b>خصم 10٪</b><small>أول حجز</small></span>
    </button>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="coupon-dialog" dir="rtl">
        <DialogHeader><DialogTitle><Ticket size={22} /> أول حجز، <em>خصم 10٪.</em></DialogTitle><DialogDescription>سجّل رقم هاتفك مرة واحدة للحصول على رمز خاص لأول حجز مؤكد.</DialogDescription></DialogHeader>
        {issuedCode ? <div className="coupon-issued"><Check size={22} /><p>رمز الخصم الخاص بك</p><strong>{issuedCode}</strong><span>استخدم هذا الرمز عند التواصل مع ZAVERRE. تم إرسال تنبيه للفريق أيضاً.</span></div> : alreadyIssued ? <div className="coupon-issued coupon-issued--existing"><Ticket size={22} /><p>رقم الهاتف هذا لديه رمز خصم لأول حجز بالفعل.</p><span>يرجى استخدام الرمز الذي أرسلته ZAVERRE سابقاً.</span></div> : <form className="coupon-form" onSubmit={submit}><label>الاسم الكامل<input value={fullName} onChange={(event) => setFullName(event.target.value)} minLength={2} required /></label><label>رقم الهاتف<input value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" minLength={7} required /></label><label>البريد الإلكتروني <span>اختياري</span><input value={email} onChange={(event) => setEmail(event.target.value)} type="email" /></label>{requestCoupon.error ? <p className="coupon-error">تعذر إرسال الطلب حالياً. يرجى المحاولة مرة أخرى.</p> : null}<button type="submit" disabled={requestCoupon.isPending}>{requestCoupon.isPending ? <><Loader2 size={16} /> جارٍ التحقق</> : "احصل على رمز خصم 10٪"}</button><small>رمز واحد لكل رقم هاتف. يؤكد فريق ZAVERRE الشروط والتوافر النهائي.</small></form>}
      </DialogContent>
    </Dialog>
  </>;
}
