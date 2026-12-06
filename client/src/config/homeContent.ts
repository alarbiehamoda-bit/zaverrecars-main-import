export type JournalArticle = {
  slug: string;
  title: string;
  summary: string;
  eyebrow: string;
  image: string;
  imageAlt: string;
  paragraphs: string[];
};

export const deliveryLocations = [
  "Palm Jumeirah",
  "Business Bay",
  "Dubai International Financial Centre",
  "Jumeirah Beach Residence",
  "Dubai Airport",
  "Jumeirah",
  "Al Barsha",
  "JVC",
  "Al Quoz",
  "Emirates Hills",
  "City Walk",
  "Bluewaters Island",
  "Dubai Motor City",
  "Abu Dhabi",
  "Sharjah",
  "Ras Al Khaimah",
  "Ajman",
  "Fujairah",
] as const;

export const rentalFaqs = [
  {
    question: "What is the minimum driver age?",
    answer:
      "Drivers must be at least 21 years old. Some supercars and high-performance models may require a minimum age of 25. ZAVERRE confirms the requirement for the selected vehicle before booking.",
  },
  {
    question: "Which driving licence is required?",
    answer:
      "Residents need a valid UAE driving licence. Visitors need a valid driving licence and, where required by the issuing country or insurer, an International Driving Permit.",
  },
  {
    question: "Which documents are required?",
    answer:
      "Typical requirements include a valid driving licence and suitable identification, such as Emirates ID for residents or a passport and visa for visitors. The team confirms the final documents and vehicle conditions before booking.",
  },
  {
    question: "How can I pay for my rental?",
    answer:
      "ZAVERRE shares the available payment options once availability and booking details are confirmed. The suitable option depends on the rental duration, vehicle, and collection or delivery arrangement.",
  },
  {
    question: "Is a deposit or insurance arrangement required?",
    answer:
      "Deposit and insurance arrangements may vary by vehicle category, rental duration, and driver profile. ZAVERRE confirms any applicable amount or policy in writing before booking is finalised.",
  },
] as const;

export const journalArticles: JournalArticle[] = [
  {
    slug: "ferrari-lamborghini-rental-guide-dubai",
    eyebrow: "THE JOURNAL · GUIDE 01",
    title: "A Practical Guide to Renting a Ferrari or Lamborghini in Dubai",
    summary:
      "From choosing the right model to arranging collection, a practical guide to planning a refined day of driving.",
    image: "/manus-storage/zaverre-journal-atlantis-optimized_08f1a2f8.webp",
    imageAlt: "Two supercars outside Atlantis in Dubai at sunset",
    paragraphs: [
      "A refined rental begins with choosing a car that suits the occasion, not only the specification. A Ferrari brings elegant sporting character to a coastal drive, while a Lamborghini makes a stronger visual statement for city plans and special occasions.",
      "Confirm passenger numbers, your day plan, and the collection point before sending an enquiry. These details help the rental team suggest the right vehicle, confirm availability, and arrange collection or delivery clearly.",
      "Review the licence and document requirements, and request written clarity on the daily rate, mileage terms, and insurance before confirmation. Planning early gives you more time to enjoy the car and the road.",
    ],
  },
  {
    slug: "best-dubai-supercar-driving-routes",
    eyebrow: "THE JOURNAL · GUIDE 02",
    title: "The Best Dubai Routes for a Supercar Drive",
    summary:
      "Dubai routes that combine memorable scenery, comfortable roads, and well-chosen stopping points for a considered drive.",
    image: "/manus-storage/zaverre-journal-lamborghini-optimized_a34fb235.webp",
    imageAlt: "Orange Lamborghini displayed below the Lamborghini crest",
    paragraphs: [
      "Dubai's coastal roads and landmark destinations suit a relaxed day of driving with thoughtful photo stops. Plan the route around peak traffic, parking, and local road rules.",
      "Palm Jumeirah, Jumeirah Beach Residence, and Bluewaters Island offer clear waterfront views, while Downtown and DIFC bring a different architectural character to an evening drive.",
      "Luxury driving is a balanced experience: respect posted speeds, stop only in appropriate places, and leave enough time for the agreed return or delivery.",
    ],
  },
  {
    slug: "luxury-car-rental-requirements-uae",
    eyebrow: "THE JOURNAL · GUIDE 03",
    title: "Luxury Car Rental Requirements in the UAE",
    summary:
      "A clear overview of licences, documents, age requirements, and insurance so you arrive prepared for booking.",
    image: "/manus-storage/zaverre-journal-rolls-royce-dawn-optimized_3d58e85c.webp",
    imageAlt: "White Rolls-Royce Dawn convertible in the desert",
    paragraphs: [
      "Luxury-car rental requirements vary by driver profile and vehicle type, but the starting point is always a valid driving licence and clear identification. Residents usually need a UAE licence, while visitors may need an International Driving Permit depending on their issuing country.",
      "Rental providers commonly set age limits by vehicle category. At ZAVERRE, the usual minimum is 21, while some supercars may require drivers to be 25 or older.",
      "Review payment, deposit, mileage, and insurance arrangements before booking. This guide is informational; ZAVERRE confirms the final conditions for the selected vehicle before accepting a request.",
    ],
  },
];

export const journalArticleArabic: Record<string, Pick<JournalArticle, "eyebrow" | "title" | "summary" | "imageAlt" | "paragraphs">> = {
  "ferrari-lamborghini-rental-guide-dubai": {
    eyebrow: "مجلة ZAVERRE · دليل 01",
    title: "دليل عملي لاستئجار فيراري أو لامبورغيني في دبي",
    summary: "من اختيار الطراز المناسب إلى ترتيب الاستلام، دليل عملي لتخطيط يوم قيادة راقٍ وواضح.",
    imageAlt: "سيارتان رياضيتان فاخرتان أمام أتلانتس في دبي وقت الغروب",
    paragraphs: [
      "يبدأ الاستئجار الراقي باختيار سيارة تناسب المناسبة، وليس المواصفات وحدها. تمنح فيراري طابعًا رياضيًا أنيقًا للقيادة الساحلية، بينما تصنع لامبورغيني حضورًا بصريًا أقوى للخطط داخل المدينة والمناسبات الخاصة.",
      "أكد عدد الركاب وخطة يومك وموقع الاستلام قبل إرسال الطلب. تساعد هذه التفاصيل فريق التأجير على اقتراح السيارة المناسبة وتأكيد التوافر وترتيب الاستلام أو التوصيل بوضوح.",
      "راجع متطلبات الرخصة والوثائق، واطلب توضيحًا مكتوبًا للسعر اليومي وشروط المسافة والتأمين قبل التأكيد. يمنحك التخطيط المبكر وقتًا أطول للاستمتاع بالسيارة والطريق.",
    ],
  },
  "best-dubai-supercar-driving-routes": {
    eyebrow: "مجلة ZAVERRE · دليل 02",
    title: "أفضل طرق دبي لقيادة سيارة رياضية فاخرة",
    summary: "طرق تجمع بين المشاهد اللافتة والقيادة المريحة ومحطات التوقف المختارة بعناية لتجربة متوازنة.",
    imageAlt: "لامبورغيني برتقالية أسفل شعار لامبورغيني",
    paragraphs: [
      "تلائم طرق دبي الساحلية ووجهاتها الشهيرة يومًا هادئًا من القيادة مع محطات تصوير مدروسة. خطط لمسارك وفق أوقات الازدحام ومواقف السيارات وقواعد الطريق المحلية.",
      "تمنح نخلة جميرا وجميرا بيتش ريزيدنس وجزيرة بلوواترز إطلالات بحرية واضحة، بينما تضيف داون تاون وDIFC طابعًا معماريًا مختلفًا للقيادة المسائية.",
      "القيادة الفاخرة تجربة متوازنة: احترم السرعات المعلنة، وتوقف فقط في الأماكن المناسبة، واترك وقتًا كافيًا للإرجاع أو التوصيل المتفق عليه.",
    ],
  },
  "luxury-car-rental-requirements-uae": {
    eyebrow: "مجلة ZAVERRE · دليل 03",
    title: "متطلبات استئجار سيارة فاخرة في الإمارات",
    summary: "نظرة واضحة على الرخص والوثائق والعمر والتأمين لتصل مستعدًا إلى الحجز.",
    imageAlt: "رولز رويس داون بيضاء مكشوفة في الصحراء",
    paragraphs: [
      "تختلف متطلبات استئجار السيارة الفاخرة حسب ملف السائق ونوع السيارة، لكن البداية دائمًا برخصة قيادة سارية وهوية واضحة. يحتاج المقيمون عادةً إلى رخصة إماراتية، بينما قد يحتاج الزوار إلى رخصة قيادة دولية حسب بلد الإصدار.",
      "تحدد شركات التأجير العمر وفق فئة السيارة. في ZAVERRE يكون الحد المعتاد 21 عامًا، بينما قد تتطلب بعض السيارات الرياضية أن يكون السائق في الخامسة والعشرين أو أكبر.",
      "راجع ترتيبات الدفع والتأمين والمسافة والوديعة قبل الحجز. هذا الدليل تثقيفي، وتؤكد ZAVERRE الشروط النهائية للسيارة المختارة قبل قبول الطلب.",
    ],
  },
};
