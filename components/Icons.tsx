/**
 * أيقونات SVG صغيرة مرسومة بخطوط (من غير أي مكتبة خارجية)،
 * وبيانات الخدمات الثمانية المشتركة بين الهيدر وشبكة الخدمات
 * عشان الاسم والوصف والرابط ما يختلفوش بين المكانين.
 * الأسعار مش هنا خالص: بتتقرأ من الكتالوج في ServicesGrid.
 */

export type IconName =
  | "building"
  | "store"
  | "dashboard"
  | "bot"
  | "megaphone"
  | "palette"
  | "qr"
  | "calendar"
  | "check"
  | "clock"
  | "arrow-left"
  | "arrow-up-left"
  | "chevron-down"
  | "menu"
  | "close"
  | "bell"
  | "bag"
  | "message"
  | "shield"
  | "phone"
  | "spark"
  | "layers"
  | "rocket"
  | "star"
  | "gift"
  | "whatsapp";

const PATHS: Record<IconName, React.ReactNode> = {
  building: (
    <>
      <rect width="14" height="20" x="5" y="2" rx="2" />
      <path d="M9 22v-4h6v4" />
      <path d="M9 6h.01M15 6h.01M9 10h.01M15 10h.01M9 14h.01M15 14h.01" />
    </>
  ),
  store: (
    <>
      <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
      <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
      <path d="M2 7h20" />
      <path d="M22 7v3a2 2 0 0 1-2 2 2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7" />
    </>
  ),
  dashboard: (
    <>
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M3 9h18" />
      <path d="M9 21V9" />
      <path d="m13 16 2-2 2 2" />
    </>
  ),
  bot: (
    <>
      <path d="M12 8V4H8" />
      <rect width="16" height="12" x="4" y="8" rx="2" />
      <path d="M2 14h2" />
      <path d="M20 14h2" />
      <path d="M15 13v2" />
      <path d="M9 13v2" />
    </>
  ),
  megaphone: (
    <>
      <path d="m3 11 18-5v12L3 14v-3z" />
      <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
    </>
  ),
  palette: (
    <>
      <path d="M12 22a10 10 0 1 1 10-10c0 2.2-1.8 4-4 4h-2a2 2 0 0 0-1.4 3.4c.3.3.4.7.4 1.1 0 1.4-1.1 2.5-2.5 2.5Z" />
      <circle cx="7.5" cy="10.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="7.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="16.5" cy="10.5" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  qr: (
    <>
      <rect width="5" height="5" x="3" y="3" rx="1" />
      <rect width="5" height="5" x="16" y="3" rx="1" />
      <rect width="5" height="5" x="3" y="16" rx="1" />
      <path d="M21 16h-3a2 2 0 0 0-2 2v3" />
      <path d="M21 21v.01" />
      <path d="M12 7v3a2 2 0 0 1-2 2H7" />
      <path d="M3 12h.01" />
      <path d="M12 3h.01" />
      <path d="M12 16v.01" />
      <path d="M16 12h1" />
      <path d="M21 12v.01" />
      <path d="M12 21v-1" />
    </>
  ),
  calendar: (
    <>
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M3 10h18" />
      <path d="m9 16 2 2 4-4" />
    </>
  ),
  check: <path d="M20 6 9 17l-5-5" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </>
  ),
  "arrow-left": (
    <>
      <path d="M19 12H5" />
      <path d="m12 19-7-7 7-7" />
    </>
  ),
  "arrow-up-left": (
    <>
      <path d="M17 17 7 7" />
      <path d="M8 7h9v9" />
    </>
  ),
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  close: <path d="M18 6 6 18M6 6l12 12" />,
  bell: (
    <>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </>
  ),
  bag: (
    <>
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </>
  ),
  message: (
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z" />
  ),
  shield: (
    <>
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  phone: (
    <>
      <rect width="14" height="20" x="5" y="2" rx="2" />
      <path d="M12 18h.01" />
    </>
  ),
  spark: (
    <path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4L12 3Z" />
  ),
  layers: (
    <>
      <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
      <path d="M2 17l9.17 4.18a2 2 0 0 0 1.66 0L22 17" />
      <path d="M2 12l9.17 4.18a2 2 0 0 0 1.66 0L22 12" />
    </>
  ),
  rocket: (
    <>
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
      <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
      <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
    </>
  ),
  star: (
    <path
      fill="currentColor"
      stroke="none"
      d="M12 2.5l2.9 5.9 6.5.95-4.7 4.58 1.1 6.47L12 17.35l-5.8 3.05 1.1-6.47L2.6 9.35l6.5-.95L12 2.5Z"
    />
  ),
  gift: (
    <>
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M12 8v13" />
      <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
      <path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5" />
    </>
  ),
  whatsapp: (
    <path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.4A8.5 8.5 0 1 1 21 11.5Z" />
  ),
};

export function Icon({
  name,
  className = "h-5 w-5",
}: {
  name: IconName;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {PATHS[name]}
    </svg>
  );
}

/** حاوية أيقونة زجاجية: تدرج شفاف وحد فاتح ولمعة علوية (كلاسات glass-icon في globals.css) */
export function GlassIcon({
  name,
  className = "h-11 w-11 rounded-2xl",
  iconClassName = "h-5 w-5",
}: {
  name: IconName;
  className?: string;
  iconClassName?: string;
}) {
  return (
    <span
      className={`glass-icon flex shrink-0 items-center justify-center text-primary dark:text-violet-200 ${className}`}
    >
      <Icon name={name} className={iconClassName} />
    </span>
  );
}

export interface ServiceItem {
  key: string;
  name: string;
  description: string;
  icon: IconName;
  /** سلاج المنتج في الكتالوج لقراءة السعر ومدة التسليم، أو null لخدمة بعرض سعر */
  slug: string | null;
  /** رابط الاستكشاف: صفحة المنتج أو صفحة مخصصة أو مرساة في الرئيسية */
  href: string;
}

const productHref = (slug: string) => `/products/${encodeURIComponent(slug)}`;

export const SERVICE_ITEMS: ServiceItem[] = [
  {
    key: "websites",
    name: "مواقع الشركات",
    description: "موقع احترافي يعرض خدماتك ويحوّل الزائر لعميل",
    icon: "building",
    // المنتج قد لا يكون موجودا في قاعدة البيانات بعد، وسعره صفر يعني عرض سعر
    slug: "تصميم-مواقع-الشركات",
    href: "/#service-websites",
  },
  {
    key: "stores",
    name: "متاجر إلكترونية",
    description: "متجر كامل بمنتجاتك وطلبات على واتساب",
    icon: "store",
    slug: "متجر-إلكتروني-بطلب-على-واتساب",
    href: productHref("متجر-إلكتروني-بطلب-على-واتساب"),
  },
  {
    key: "systems",
    name: "أنظمة إدارة",
    description: "لوحة واحدة لطلباتك وعملائك ومتابعة شغلك",
    icon: "dashboard",
    slug: null,
    href: "/#service-systems",
  },
  {
    key: "ai",
    name: "حلول الذكاء الاصطناعي",
    description: "موظفين ذكاء اصطناعي لخدمة العملاء والمبيعات",
    icon: "bot",
    slug: "pixo-ai-workforce",
    href: "/ai-workforce",
  },
  {
    key: "marketing",
    name: "التسويق",
    description: "إدارة ومحتوى شهري يجيب عملاء حقيقيين",
    icon: "megaphone",
    slug: "باقة-تسويق-basic",
    href: productHref("باقة-تسويق-basic"),
  },
  {
    key: "identity",
    name: "الهوية البصرية",
    description: "لوجو وهوية كاملة تعكس قوة براندك",
    icon: "palette",
    slug: "لوجو-وهوية-بصرية",
    href: productHref("لوجو-وهوية-بصرية"),
  },
  {
    key: "menu",
    name: "منيو QR",
    description: "منيو تفاعلي للمطاعم والكافيهات بكود QR",
    icon: "qr",
    slug: "منيو-ديجيتال-qr-للمطاعم-والكافيهات",
    href: productHref("منيو-ديجيتال-qr-للمطاعم-والكافيهات"),
  },
  {
    key: "booking",
    name: "أنظمة الحجز",
    description: "حجوزات العيادات والصالونات بمواعيد منظمة",
    icon: "calendar",
    slug: "نظام-حجز-للعيادات-والصالونات",
    href: productHref("نظام-حجز-للعيادات-والصالونات"),
  },
];
