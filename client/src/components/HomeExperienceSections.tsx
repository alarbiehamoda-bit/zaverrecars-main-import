import { deliveryLocations, journalArticles, rentalFaqs } from "@/config/homeContent";
import { useCmsContent } from "@/hooks/useCmsContent";
import { useLanguage } from "@/contexts/LanguageContext";
import { ArrowUpRight, MapPin, ShieldCheck, Truck } from "lucide-react";
import { Link } from "wouter";

const deliveryLocationArabic: Record<string, string> = {
  "Palm Jumeirah": "نخلة جميرا", "Business Bay": "الخليج التجاري", "Dubai International Financial Centre": "مركز دبي المالي العالمي",
  "Jumeirah Beach Residence": "جميرا بيتش ريزيدنس", "Dubai Airport": "مطار دبي", "Jumeirah": "جميرا", "Al Barsha": "البرشاء",
  JVC: "قرية جميرا الدائرية", "Al Quoz": "القوز", "Emirates Hills": "تلال الإمارات", "City Walk": "سيتي ووك",
  "Bluewaters Island": "جزيرة بلوواترز", "Dubai Motor City": "دبي موتور سيتي", "Abu Dhabi": "أبوظبي", Sharjah: "الشارقة",
  "Ras Al Khaimah": "رأس الخيمة", Ajman: "عجمان", Fujairah: "الفجيرة",
};

const rentalFaqsArabic = [
  { question: "ما العمر الأدنى للسائق؟", answer: "يجب ألا يقل عمر السائق عن 21 عامًا. وقد تتطلب بعض السيارات الرياضية عالية الأداء عمرًا لا يقل عن 25 عامًا. يؤكد فريق ZAVERRE الشرط الخاص بالسيارة قبل الحجز." },
  { question: "ما رخصة القيادة المطلوبة؟", answer: "يحتاج المقيمون إلى رخصة قيادة إماراتية سارية. ويحتاج الزوار إلى رخصة قيادة سارية، وتصريح قيادة دولي عند اشتراطه من بلد الإصدار أو شركة التأمين." },
  { question: "ما المستندات المطلوبة؟", answer: "تشمل المتطلبات المعتادة رخصة قيادة سارية ووثيقة إثبات مناسبة، مثل الهوية الإماراتية للمقيمين أو جواز السفر والتأشيرة للزوار. يؤكد الفريق المستندات النهائية وشروط السيارة قبل الحجز." },
  { question: "كيف يمكنني دفع قيمة الإيجار؟", answer: "يشاركك فريق ZAVERRE خيارات الدفع المتاحة بعد تأكيد التوافر وتفاصيل الحجز. ويعتمد الخيار المناسب على مدة الإيجار والسيارة وترتيبات الاستلام أو التوصيل." },
  { question: "هل يلزم دفع وديعة أو ترتيب تأمين؟", answer: "قد تختلف الوديعة وترتيبات التأمين حسب فئة السيارة ومدة الإيجار وبيانات السائق. يؤكد ZAVERRE أي مبلغ أو سياسة مطبقة كتابيًا قبل إتمام الحجز." },
] as const;

const journalArabic: Record<string, { eyebrow: string; title: string }> = {
  "ferrari-lamborghini-rental-guide-dubai": { eyebrow: "المجلة · الدليل 01", title: "دليل عملي لاستئجار فيراري أو لامبورغيني في دبي" },
  "best-dubai-supercar-driving-routes": { eyebrow: "المجلة · الدليل 02", title: "أفضل طرق دبي لقيادة سيارة رياضية فاخرة" },
  "luxury-car-rental-requirements-uae": { eyebrow: "المجلة · الدليل 03", title: "متطلبات استئجار السيارات الفاخرة في الإمارات" },
};

export function DeliveryLocationsSection() {
  const { isArabic } = useLanguage();
  return (
    <section className="home-faq-section home-faq-reference delivery-section delivery-faq-match" id="delivery" aria-labelledby="delivery-title">
      <div className="home-faq-inner delivery-inner">
        <div className="delivery-intro delivery-reference-intro home-faq-reference-intro">
          <p className="eyebrow delivery-reference-eyebrow home-faq-reference-eyebrow"><span>{isArabic ? "مواقع التوصيل" : "DELIVERY LOCATIONS"}</span><i aria-hidden="true" /></p>
          <h2 id="delivery-title">
            {isArabic ? <>وصول محسوب.<br /><em>من أي مكان تبدأ رحلتك.</em></> : <>Considered arrival.<br /><em>Wherever the journey starts.</em></>}
          </h2>
          <p>{isArabic ? "نراجع السيارة وموقع وموعد التوصيل مع طلبك، ثم نؤكد الترتيبات والتكلفة قبل إتمام الحجز." : "ZAVERRE reviews the collection or delivery location and timing with your enquiry, then confirms the arrangement and applicable cost before booking."}</p>
          <div className="delivery-policy delivery-reference-policy home-faq-assurance home-faq-reference-assurance">
            <span className="delivery-policy-icon"><Truck size={24} /></span>
            <span>{isArabic ? "تُؤكَّد ترتيبات التوصيل والرسوم حسب الموقع" : "Delivery arrangements and fees are confirmed by location"}</span>
          </div>
        </div>
        <ul className="home-faq-list home-faq-reference-list delivery-location-grid" aria-label={isArabic ? "مواقع التوصيل المتاحة" : "Available delivery locations"}>
          {deliveryLocations.map((location) => (
            <li key={location} className="delivery-reference-card home-faq-reference-item">
              <span className="delivery-location-card__icon"><MapPin size={30} aria-hidden="true" /></span>
              <span>{isArabic ? deliveryLocationArabic[location] ?? location : location}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function RentalFaqSection() {
  const { isArabic } = useLanguage();
  const content = useCmsContent();
  const faqs = isArabic ? rentalFaqsArabic : (content.data?.faqs.length ? content.data.faqs : rentalFaqs);
  return (
    <section className="home-faq-section home-faq-reference" id="rental-faq" aria-labelledby="home-faq-title">
      <div className="home-faq-inner">
        <div className="home-faq-intro home-faq-reference-intro">
          <p className="eyebrow home-faq-reference-eyebrow"><span>{isArabic ? "أسئلة الإيجار" : "RENTAL QUESTIONS"}</span><i aria-hidden="true" /></p>
          <h2 id="home-faq-title">
            {isArabic ? <>التفاصيل.<br /><em>بكل سهولة.</em></> : <>The details.<br /><em>Without the friction.</em></>}
          </h2>
          <p>{isArabic ? "إجابات واضحة قبل إرسال طلبك، مع تأكيد ZAVERRE للشروط الخاصة بالسيارة المختارة." : "Clear initial answers before you submit a request, with ZAVERRE confirming the terms for the selected vehicle."}</p>
          <div className="home-faq-assurance home-faq-reference-assurance"><ShieldCheck size={24} /> <span>{isArabic ? "شروط واضحة قبل تأكيد الحجز" : "Clear terms before booking confirmation"}</span></div>
        </div>
        <div className="home-faq-list home-faq-reference-list">
          {faqs.map((item) => (
            <details key={item.question}>
              <summary>{item.question}</summary>
              <div className="home-faq-answer">{item.answer}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function JournalPreviewSection() {
  const { isArabic } = useLanguage();
  const content = useCmsContent();
  const articles = content.data?.journal.length ? content.data.journal.map((item) => ({
    slug: item.slug,
    eyebrow: item.eyebrow,
    title: item.title,
    summary: item.summary,
    image: item.imageUrl,
    imageAlt: item.imageAlt,
  })) : journalArticles;
  return (
    <section className="journal-preview-section" id="journal" aria-labelledby="journal-preview-title">
      <div className="journal-preview-inner">
        <div className="journal-preview-head">
          <div>
            <p className="eyebrow">{isArabic ? "مجلة ZAVERRE" : "THE ZAVERRE JOURNAL"}</p>
            <h2 id="journal-preview-title">
              {isArabic ? <>خطط للرحلة.<br /><em>واستمتع بالتجربة.</em></> : <>Plan the drive.<br /><em>Enjoy the story.</em></>}
            </h2>
          </div>
          <p>{isArabic ? "ثلاثة أدلة عملية لرحلة سيارات أوضح، من اختيار السيارة إلى تخطيط الطريق ومتطلبات الإيجار." : "Three practical guides for a clearer supercar journey, from choosing the car to route planning and rental requirements."}</p>
        </div>
        <div className="journal-card-grid">
          {articles.map((article) => (
            <Link key={article.slug} href={`/journal/${article.slug}`} className="journal-card" aria-label={`${isArabic ? "فتح المقال" : "Open article"}: ${article.title}`}>
              <img src={article.image} alt={article.imageAlt} loading="lazy" width="1600" height="1195" />
              <span className="journal-card-overlay">
                <span className="journal-card-eyebrow">{isArabic ? journalArabic[article.slug]?.eyebrow ?? "المجلة" : article.eyebrow}</span>
                <strong>{isArabic ? journalArabic[article.slug]?.title ?? article.title : article.title}</strong>
                <span className="journal-card-open">{isArabic ? "قراءة المقال" : "READ ARTICLE"} <ArrowUpRight size={15} /></span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
