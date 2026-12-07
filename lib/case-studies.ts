/**
 * دراسات الحالة — حقائق موثقة فقط، من غير أي اقتباسات أو نتائج مخترعة.
 * المفتاح هو slug الصفحة، والمطابقة مع عناصر portfolio بتتم عن طريق
 * اسم النطاق (domain) في رابط العمل، لأن جدول portfolio مفيهوش slug.
 * لو مفيش حقائق كافية عن شغل، الصفحة بتبقى قصيرة — مفيش حشو.
 */
export interface CaseStudy {
  slug: string;
  title: string;
  category: string;
  /** null = الموقع مش شغال دلوقتي (بيظهر ملاحظة بدل زر الزيارة) */
  url: string | null;
  /** «إيه اللي اتبنى» — حقائق موثقة بس */
  built: string[];
  /** ملاحظة صريحة (زي توقف المشروع) */
  statusNote?: string;
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "ismailiahub",
    title: "دليل خدمات الإسماعيلية",
    category: "دليل خدمات",
    url: "https://www.ismailiahub.com",
    built: [
      "دليل خدمات لمدينة الإسماعيلية فيه 341 خدمة موثقة",
      "لوحة تحكم لأصحاب الأنشطة يقدروا يشوفوا خدماتهم وتقييماتهم ويطلبوا تعديلات",
      "شريط سعر الذهب اليوم أعلى الصفحة الرئيسية",
    ],
  },
  {
    slug: "urbano",
    title: "أوربانو",
    category: "دليل خدمات",
    url: "https://urbano1.app",
    built: [
      "دليل خدمات لمدينتي والتجمع الخامس",
      "148 مكان موثق بصورة حقيقية ورقم تليفون وعنوان",
    ],
  },
  {
    slug: "tel-kebir",
    title: "خدمات التل الكبير",
    category: "دليل خدمات",
    url: "https://www.telkebir.com",
    built: ["دليل خدمات مدينة التل الكبير", "صفحة مواعيد قطارات"],
  },
  {
    slug: "ezz-gallery",
    title: "Ezz Gallery",
    category: "متجر إلكتروني",
    url: "https://ezzgallery.com",
    built: ["متجر دروبشيبينج للديكور والهدايا", "244 منتج"],
  },
  {
    slug: "el-fasl",
    title: "EL FASL — الفصل",
    category: "نظام إدارة تعليمي",
    url: null,
    built: ["نظام إدارة تعليمي"],
    statusNote: "المشروع توقف بطلب المالك، والموقع مش شغال دلوقتي.",
  },
  {
    slug: "darsak-ar",
    title: "درسك AR",
    category: "دروس واقع معزز للمعلمين",
    url: "https://www.drsak.online",
    built: [
      "المعلمين بيحولوا صور الدروس ونماذج 3D لواقع معزز",
      "الطلاب بيفتحوا الدرس بكود QR",
      "باك-إند Supabase",
    ],
  },
  {
    slug: "ebnely",
    title: "ابنيلي",
    category: "دليل أسعار التشطيب في مصر",
    url: "https://ebnely.vercel.app",
    built: ["دليل أسعار التشطيب في مصر", "حاسبة تحسب تكلفة التشطيب"],
  },
  {
    slug: "nexora-bi",
    title: "NEXORA BI",
    category: "منصة ذكاء أعمال",
    url: "https://nexora-business-intelligence.vercel.app",
    built: ["منصة ذكاء أعمال (SaaS) لتحليل بيانات الشركات"],
  },
  {
    slug: "ims",
    title: "نظام الإدارة المتكامل",
    category: "نظام إدارة مؤسسة تعليمية",
    url: "https://integrated-management-system-flame.vercel.app",
    built: ["نظام إدارة متكامل لمؤسسة تعليمية"],
  },
  {
    slug: "al-hakamdar",
    title: "AL-HAKAMDAR STORE",
    category: "متجر موبايلات",
    url: "https://www.alhakamdar.store",
    built: [
      "متجر موبايلات: جديد ومستعمل وإكسسوارات وصيانة",
      "تصميم ذهبي × أسود",
      "لوحة تحكم Supabase لإدارة المنتجات والطلبات",
      "الطلبات عن طريق واتساب 01022064634",
      "7 أقسام و7 ماركات",
    ],
  },
  {
    slug: "mekkawy",
    title: "مكاوي للمفروشات",
    category: "متجر مفروشات",
    url: "https://www.mekkawy-ismalia.store",
    built: [
      "متجر مفروشات",
      "10 أقسام",
      "لوحة تحكم لإدارة المنتجات والطلبات",
      "الدفع بإنستاباي وفودافون كاش",
      "الطلبات عن طريق واتساب 01281644468",
    ],
  },
  {
    slug: "heba-ramadan",
    title: "هبة رمضان",
    category: "أتيليه فساتين زفاف وميكب",
    url: "https://www.hebaramadan.com",
    built: [
      "أتيليه فساتين زفاف وميكب",
      "فساتين زفاف وسواريه وخطوبة وأطفال",
      "باقات ميكب للعروسة والسواريه والخطوبة",
      "حجز موعد أونلاين",
      "لوحة تحكم لإدارة الفساتين والباقات والحجوزات",
    ],
  },
];

export function getCaseStudy(slug: string): CaseStudy | null {
  return CASE_STUDIES.find((c) => c.slug === slug) ?? null;
}

function hostOf(url: string | null): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

/** بيرجع دراسة الحالة المطابقة لرابط عمل من جدول portfolio (أو null لو مفيش) */
export function caseStudyForLink(link: string | null): CaseStudy | null {
  const host = hostOf(link);
  if (!host) return null;
  return CASE_STUDIES.find((c) => hostOf(c.url) === host) ?? null;
}
