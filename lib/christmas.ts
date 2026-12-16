/**
 * إعدادات حملة «عروض الكريسماس» — المصدر الوحيد لأسعار الحملة وحالتها.
 *
 * لتفعيل الحملة أو إيقافها: غيّر `status` هنا فقط:
 * - "active": العروض ظاهرة في القائمة والرئيسية وصفحة /christmas.
 * - "draft": معاينة خاصة، لا تظهر في القائمة ولا الرئيسية.
 * - "ended": تختفي من القائمة والرئيسية، والرابط القديم يوجّه للخدمات.
 * لتغيير سعر عرض أو إيقافه: عدّل `priceEGP` أو `enabled` في سجل العرض.
 * الأسعار العادية في قاعدة البيانات لا تتأثر بهذا الملف إطلاقًا.
 * الطلب واتساب فقط، ولا يوجد دفع بالسعر الموسمي داخل الموقع.
 */

export type ChristmasStatus = "draft" | "active" | "ended";
export type ChristmasBilling = "once" | "monthly";

export interface ChristmasOffer {
  id: string;
  title: string;
  sub: string;
  priceEGP: number;
  billing: ChristmasBilling;
  enabled: boolean;
  /** رابط الخدمة الأصلية المقابلة في الموقع */
  serviceHref: string;
  serviceName: string;
  /** تفاصيل مؤكدة من وصف الخدمة القائم فقط */
  details: string[];
}

export const CHRISTMAS_CAMPAIGN_ID = "christmas-2026";

export const christmasCampaign: {
  status: ChristmasStatus;
  startsAt: string | null;
  endsAt: string | null;
  offers: ChristmasOffer[];
} = {
  status: "active",
  startsAt: null,
  endsAt: null,
  offers: [
    {
      id: "store",
      title: "متجر إلكتروني",
      sub: "اعرض منتجاتك واستقبل طلباتك أونلاين",
      priceEGP: 3800,
      billing: "once",
      enabled: true,
      serviceHref: "/products/متجر-إلكتروني-بطلب-على-واتساب",
      serviceName: "متجر إلكتروني بطلب على واتساب",
      details: [
        "متجر إلكتروني يعرض منتجاتك ويستقبل طلبات عملائك أونلاين",
        "الطلبات توصلك على واتساب",
        "النطاق الدقيق وعدد المنتجات نتفق عليه على واتساب قبل البدء",
      ],
    },
    {
      id: "website",
      title: "موقع لشركتك",
      sub: "عرّف عملاءك بخدماتك وأعمالك",
      priceEGP: 2800,
      billing: "once",
      enabled: true,
      serviceHref: "/products/تصميم-مواقع-الشركات",
      serviceName: "تصميم مواقع الشركات",
      details: [
        "موقع تعريفي يعرض خدمات شركتك وأعمالك",
        "النطاق الدقيق وعدد الصفحات نتفق عليه على واتساب قبل البدء",
      ],
    },
    {
      id: "menu",
      title: "منيو إلكتروني",
      sub: "منيو كافيهك على موبايل كل زبون",
      priceEGP: 1000,
      billing: "once",
      enabled: true,
      serviceHref: "/products/منيو-ديجيتال-qr-للمطاعم-والكافيهات",
      serviceName: "منيو ديجيتال QR للمطاعم والكافيهات",
      details: [
        "منيو إلكتروني يفتحه الزبون من موبايله برمز QR",
        "النطاق الدقيق وعدد الأصناف نتفق عليه على واتساب قبل البدء",
      ],
    },
    {
      id: "identity",
      title: "هوية بصرية",
      sub: "لوجو وألوان وخطوط تميّز براندك",
      priceEGP: 1500,
      billing: "once",
      enabled: true,
      serviceHref: "/products/لوجو-وهوية-بصرية",
      serviceName: "لوجو وهوية بصرية",
      details: [
        "لوجو مصمم خصيصًا لعلامتك، مع 3 أفكار للاختيار وتعديلين",
        "ملفات بكل الصيغ، ونسخة ملونة ونسخة أبيض وأسود",
        "النطاق الدقيق نتفق عليه على واتساب قبل البدء",
      ],
    },
    {
      id: "social",
      title: "إدارة صفحات",
      sub: "خلّي صفحتك حاضرة بمحتوى يليق ببراندك",
      priceEGP: 3000,
      billing: "monthly",
      enabled: true,
      serviceHref: "/products/باقة-تسويق-basic",
      serviceName: "باقة تسويق Basic",
      details: [
        "إدارة صفحاتك على السوشيال ميديا بمحتوى وجدولة نشر",
        "ميزانية الإعلانات غير مشمولة في سعر الإدارة",
        "لا يوجد تجديد تلقائي، والنطاق الدقيق نتفق عليه على واتساب",
      ],
    },
  ],
};

export function christmasActiveOffers(): ChristmasOffer[] {
  if (christmasCampaign.status !== "active") return [];
  return christmasCampaign.offers.filter((offer) => offer.enabled);
}

export function christmasIsActive(): boolean {
  return christmasActiveOffers().length > 0;
}

export function formatChristmasPrice(offer: ChristmasOffer): string {
  const price = offer.priceEGP.toLocaleString("en-US");
  return offer.billing === "monthly" ? `${price} جنيه شهريًا` : `${price} جنيه`;
}

export function christmasWhatsAppLink(offer: ChristmasOffer): string {
  const message =
    `أهلًا بيكسو، مهتم بعرض الكريسماس ${offer.title} بسعر ${formatChristmasPrice(offer)}. ` +
    `ممكن أعرف التفاصيل وخطوات البدء؟\nhttps://www.pixoeg.store/christmas#${offer.id}`;
  return `https://wa.me/201117543009?text=${encodeURIComponent(message)}`;
}
