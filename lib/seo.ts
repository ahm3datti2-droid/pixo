import type { Metadata } from "next";

/**
 * SEO مركزي: الدومين الرسمي، عناوين الصفحات، Open Graph / Twitter،
 * وبناة JSON-LD. كل البيانات هنا حقيقية من الموقع نفسه
 * (الاسم، الرقم، الإيميل، حسابات السوشيال المعلنة في صفحة التواصل).
 * ممنوع إضافة تقييمات أو إحصائيات أو عناوين غير مؤكدة هنا.
 */

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.pixoeg.store"
).replace(/\/+$/, "");

export const SITE_NAME = "Pixo";
export const SITE_EMAIL = "info@pixoeg.store";
export const SITE_PHONE = "+201117543009";
export const DEFAULT_OG_IMAGE = "/images/pixo-logo.jpg";

export const SOCIAL_LINKS = [
  "https://www.facebook.com/pixo.egypt",
  "https://www.instagram.com/pixo_egy",
  "https://www.tiktok.com/@pixo_egy",
];

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

type PageSeoOptions = {
  /** عنوان الصفحة من غير اسم البراند — القالب في layout بيضيف «| Pixo» */
  title?: string;
  description?: string;
  keywords?: string[];
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
  publishedTime?: string;
  noindex?: boolean;
};

/**
 * Metadata كاملة لصفحة واحدة: canonical + Open Graph + Twitter.
 * مهم: أي صفحة تعرّف openGraph بنفسها بتفقد قيم layout الافتراضية
 * (النوع واللغة والصورة)، فالدالة دي بترجع المجموعة كاملة دايماً.
 * الاستخدام: export const metadata = pageSeo("/works", { title, description });
 */
export function pageSeo(path: string, options: PageSeoOptions = {}): Metadata {
  const { title, description, keywords, type = "website", publishedTime, noindex } = options;
  const image = options.image || DEFAULT_OG_IMAGE;
  const imageAlt = options.imageAlt || "Pixo — حلول ديجيتال جاهزة لبيزنس أقوى";
  const socialTitle = title ? `${title} | ${SITE_NAME}` : undefined;

  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    ...(keywords?.length ? { keywords } : {}),
    alternates: { canonical: path },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      type,
      locale: "ar_EG",
      siteName: SITE_NAME,
      url: path,
      ...(socialTitle ? { title: socialTitle } : {}),
      ...(description ? { description } : {}),
      ...(publishedTime ? { publishedTime } : {}),
      images: [{ url: image, alt: imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      ...(socialTitle ? { title: socialTitle } : {}),
      ...(description ? { description } : {}),
      images: [image],
    },
  };
}

/* ------------------------------------------------------------------ */
/* JSON-LD builders — بيانات حقيقية فقط                                 */
/* ------------------------------------------------------------------ */

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: absoluteUrl("/icon.jpg"),
    email: SITE_EMAIL,
    telephone: SITE_PHONE,
    slogan: "حلول ديجيتال جاهزة لبيزنس أقوى",
    description:
      "Pixo شركة مصرية لتصميم وبرمجة المواقع والمتاجر الإلكترونية وأنظمة إدارة الأعمال والمنيو الديجيتال والهوية البصرية لأصحاب النشاطات في مصر، بأسعار واضحة بالجنيه المصري.",
    areaServed: [{ "@type": "Country", name: "Egypt" }, { "@type": "Country", name: "Saudi Arabia" }],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: SITE_PHONE,
      email: SITE_EMAIL,
      contactType: "sales",
      areaServed: "EG",
      availableLanguage: ["ar"],
    },
    sameAs: SOCIAL_LINKS,
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: "ar-EG",
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function serviceSchema(opts: {
  name: string;
  description: string;
  path: string;
  serviceType: string;
  /** السعر الحقيقي من الكتالوج — سيبه فاضي لو الخدمة بعرض سعر */
  price?: number | null;
  areaServed?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: opts.name,
    description: opts.description,
    serviceType: opts.serviceType,
    url: absoluteUrl(opts.path),
    provider: { "@id": `${SITE_URL}/#organization` },
    areaServed: { "@type": "Country", name: opts.areaServed ?? "Egypt" },
    ...(opts.price && opts.price > 0
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "EGP",
            price: opts.price,
            url: absoluteUrl(opts.path),
            availability: "https://schema.org/InStock",
          },
        }
      : {}),
  };
}

export function faqSchema(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

export function articleSchema(opts: {
  title: string;
  description: string;
  path: string;
  datePublished: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: opts.title,
    description: opts.description,
    datePublished: opts.datePublished,
    inLanguage: "ar-EG",
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    mainEntityOfPage: absoluteUrl(opts.path),
  };
}
