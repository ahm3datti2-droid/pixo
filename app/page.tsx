import type { Metadata } from "next";
import Link from "next/link";
import { fetchPortfolio, fetchProducts } from "@/lib/data";
import { getSettings } from "@/lib/settings";
import Reveal from "@/components/Reveal";
import WhatsAppButton from "@/components/WhatsAppButton";
import HeroScene from "@/components/HeroScene";
import TrustStrip from "@/components/TrustStrip";
import ServicesBento from "@/components/ServicesBento";
import AiWorkforceSection from "@/components/AiWorkforceSection";
import { whatsappLink } from "@/lib/utils";
import type { PortfolioItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

const FAQ = [
  {
    q: "إزاي أطلب من Pixo؟",
    a: "اختار المنتج اللي عايزه واضغط «اطلب دلوقتي»، املى بياناتك، وادفع بإنستاباي أو فودافون كاش، وبعدين ارفع سكرين شوت التحويل. أول ما نأكد الدفع بنبدأ التنفيذ أو بنبعت لك رابط التحميل.",
  },
  {
    q: "إيه طرق الدفع المتاحة؟",
    a: "الدفع حالياً بإنستاباي أو فودافون كاش. بيانات الدفع بتظهر لك في صفحة الطلب، وبعد التحويل بترفع صورة الإيصال عشان نأكد طلبك بسرعة.",
  },
  {
    q: "هستلم شغلي إمتى؟",
    a: "كل منتج مكتوب قدامه مدة التسليم: المنتجات الفورية بتوصلك بعد تأكيد الدفع مباشرة، والخدمات المنفذة ليك زي اللوجو والمتجر بتتسلم في المدة المكتوبة على صفحة المنتج (من 3 لـ 7 أيام عادة).",
  },
  {
    q: "أقدر أعدّل على شغلي بعد التسليم؟",
    a: "أيوه، كل خدمة بتشمل تعديلات مجانية موضحة في تفاصيل المنتج. لو محتاج تعديل إضافي بعد كده بنتفق عليه مع بعض قبل التنفيذ.",
  },
  {
    q: "سياسة الاسترجاع إيه؟",
    a: "المنتجات الرقمية الفورية غير قابلة للاسترجاع بعد إرسال رابط التحميل، والخدمات غير قابلة للاسترجاع بعد بدء التنفيذ. التفاصيل كاملة في صفحة سياسة الاسترجاع.",
  },
];

const PROCESS = [
  {
    title: "بنفهم بيزنسك",
    desc: "بنبدأ بمكالمة أو رسالة واتساب نفهم فيها هدفك وعميلك واللي ناقصك فعلا.",
    icon: "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z",
  },
  {
    title: "خطة وسعر ثابت",
    desc: "بتستلم خطة واضحة بسعر محدد ومدة تسليم مكتوبة قبل ما تدفع جنيه واحد.",
    icon: "M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2m-6 9 2 2 4-4",
  },
  {
    title: "بنبني ونتابع معاك",
    desc: "بننفذ خطوة بخطوة وبنبعت لك تحديثات على واتساب لحد ما تشوف شغلك بيكبر قدامك.",
    icon: "m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83zM2 17l9.17 4.18a2 2 0 0 0 1.66 0L22 17M2 12l9.17 4.18a2 2 0 0 0 1.66 0L22 12",
  },
  {
    title: "تسليم ودعم مستمر",
    desc: "بنسلمك في المعاد المتفق عليه، وبنفضل جنبك بدعم واتساب وتعديلات موضحة من الأول.",
    icon: "M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4 12 14.01l-3-3",
  },
];

const DIFFERENTIATORS = [
  "أسعار ثابتة من غير مفاجآت",
  "تسليم في معاد محدد ومكتوب",
  "الدفع بعد التفعيل في نظام الذكاء الاصطناعي",
  "دعم مباشر على واتساب",
];

function hostOf(link: string | null): string | null {
  if (!link) return null;
  try {
    return new URL(link).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

function workByHost(portfolio: PortfolioItem[], host: string): PortfolioItem | undefined {
  return portfolio.find((w) => hostOf(w.link) === host && w.image_url);
}

/* زجاج خفيف من غير backdrop-blur: تدرج شفاف وحد فاتح ولمعة علوية */
const GLASS_DARK =
  "border border-white/15 bg-gradient-to-b from-white/10 to-white/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]";
const GLASS_LIGHT =
  "border border-primary/10 bg-gradient-to-b from-white to-primary-light/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_28px_-20px_rgba(42,22,96,0.45)] dark:border-white/10 dark:from-white/10 dark:to-white/[0.04] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]";
const BADGE_LIGHT = `${GLASS_LIGHT} inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[13px] font-bold text-primary dark:text-violet-200 sm:px-4 sm:py-1.5 sm:text-sm`;
const BTN_PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-l from-primary to-royal px-6 py-3.5 text-[15px] font-extrabold text-white shadow-lg shadow-primary/30 transition-transform duration-300 motion-safe:hover:-translate-y-0.5 sm:px-8 sm:py-4 sm:text-base sm:shadow-xl sm:shadow-primary/40";
const BTN_GLASS_DARK = `${GLASS_DARK} inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-extrabold text-white transition-transform duration-300 motion-safe:hover:-translate-y-0.5 sm:px-8 sm:py-4 sm:text-base`;

function ArrowUpLeftIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d="M17 17 7 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d="M19 12H5" />
      <path d="m12 19-7-7 7-7" />
    </svg>
  );
}

export default async function HomePage() {
  const [settings, products, portfolio] = await Promise.all([
    getSettings(),
    fetchProducts(),
    fetchPortfolio(),
  ]);

  /* رابط وصورة خدمة من الكتالوج الحقيقي، وبديل آمن لو المنتج مش موجود */
  const productHref = (slug: string, fallback: string): string => {
    const product = products.find((p) => p.slug === slug);
    return product ? `/products/${encodeURIComponent(product.slug)}` : fallback;
  };
  const productImage = (slug: string, fallback: string): string => {
    const product = products.find((p) => p.slug === slug);
    return product?.images[0]?.url ?? fallback;
  };

  /* سعر نظام الذكاء الاصطناعي من الكتالوج نفسه، مش مكتوب هنا */
  const aiProduct = products.find((p) => p.slug === "pixo-ai-workforce");

  /* أغلفة الهيرو: مشاريع حقيقية من بيانات الأعمال، وبديل محلي ثابت لو ناقصة */
  const coverWork = workByHost(portfolio, "mekkawy-ismalia.store");
  const phoneWork = workByHost(portfolio, "alhakamdar.store");
  const webWork = workByHost(portfolio, "ismailiahub.com");

  /* أرقام حقيقية محسوبة من البيانات المعروضة فعلا */
  const sectors = new Set(
    portfolio
      .map((w) => w.category?.split("—")[0]?.trim())
      .filter((c): c is string => Boolean(c))
  );
  const numbers = [
    { value: portfolio.length, label: "مشروع منفذ ومعروض في أعمالنا" },
    { value: products.length, label: "حل رقمي جاهز بأسعار ثابتة" },
    { value: sectors.size, label: "قطاع بنخدمه بمشاريع حقيقية" },
  ].filter((n) => n.value > 0);

  /* كولاج بوابة الأعمال: أغلفة مشاريع حقيقية */
  const worksCollage = portfolio.filter((w) => w.image_url).slice(0, 4);
  /* كولاج بوابة المنتجات: صور منتجات حقيقية من الكتالوج */
  const productCollage: { src: string; alt: string }[] = [];
  for (const product of products) {
    const image = product.images[0];
    if (image && !productCollage.some((c) => c.src === image.url)) {
      productCollage.push({ src: image.url, alt: product.name });
    }
    if (productCollage.length >= 4) break;
  }
  const productFallbacks = [
    { src: "/images/products/store-whatsapp.jpg", alt: "متجر إلكتروني بطلب على واتساب" },
    { src: "/images/products/ai-workforce.jpg", alt: "PIXO AI Workforce" },
    { src: "/images/products/logo-identity.jpg", alt: "لوجو وهوية بصرية" },
    { src: "/images/products/marketing-pro.jpg", alt: "باقة تسويق" },
  ];
  while (productCollage.length < 4) {
    productCollage.push(productFallbacks[productCollage.length]);
  }

  return (
    <div className="overflow-x-clip">
      {/* 1) الهيرو الداكن */}
      <section className="relative -mt-[76px] overflow-hidden bg-abyss text-white">
        <div aria-hidden="true" className="pixel-field pointer-events-none absolute inset-x-0 top-0 h-[380px] sm:h-[560px]" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 start-1/2 h-[320px] w-[min(820px,130vw)] -translate-x-1/2 rtl:translate-x-1/2 rounded-full bg-primary/30 blur-2xl sm:-top-48 sm:h-[480px] sm:blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute end-[-10%] top-64 hidden h-80 w-80 rounded-full bg-accent/15 blur-3xl sm:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-40 start-[-8%] hidden h-80 w-80 rounded-full bg-primary/20 blur-3xl sm:block"
        />

        <div className="relative mx-auto max-w-[1200px] px-4 pb-10 pt-28 text-center sm:px-6 sm:pb-14 sm:pt-44">
          <div className="animate-fade-up">
            <span className={`${GLASS_DARK} inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[13px] font-bold text-violet-100 sm:px-4 sm:py-1.5 sm:text-sm`}>
              <span aria-hidden="true" className="h-2 w-2 rounded-[3px] bg-accent" />
              شريكك التقني للنمو
            </span>
          </div>

          <h1
            className="animate-fade-up mx-auto mt-5 max-w-4xl text-balance font-heading text-4xl font-black leading-[1.35] sm:mt-7 sm:text-6xl sm:leading-[1.25] lg:text-7xl lg:leading-[1.22]"
            style={{ animationDelay: "100ms" }}
          >
            بنحوّل أفكارك
            <span className="text-gradient-bright block">لمشاريع رقمية بتكبر</span>
          </h1>

          <p
            className="animate-fade-up mx-auto mt-4 max-w-xl text-base leading-[1.85] text-violet-100/85 sm:mt-6 sm:max-w-2xl sm:text-xl sm:leading-relaxed"
            style={{ animationDelay: "200ms" }}
          >
            مواقع ومتاجر إلكترونية وأنظمة ذكاء اصطناعي وتسويق وهوية بصرية، كلها بأسعار ثابتة
            وتسليم في معاد محدد. Pixo بتساعدك تبدأ وتكبر وتدير بيزنسك من مكان واحد.
          </p>

          <div
            className="animate-fade-up mt-7 flex flex-col items-center justify-center gap-2.5 sm:mt-9 sm:flex-row sm:gap-3"
            style={{ animationDelay: "300ms" }}
          >
            <WhatsAppButton
              href={whatsappLink(settings.whatsapp_number, "عايز أبدأ مشروعي مع Pixo")}
              source="home-hero"
              className={`${BTN_PRIMARY} w-full sm:w-auto`}
            >
              ابدأ مشروعك
              <ArrowUpLeftIcon />
            </WhatsAppButton>
            <Link href="#services" className={`${BTN_GLASS_DARK} w-full sm:w-auto`}>
              استكشف خدماتنا
              <ArrowIcon />
            </Link>
          </div>

          <ul
            className="animate-fade-up mt-6 flex flex-wrap items-center justify-center gap-1.5 text-xs font-bold text-violet-100/90 sm:mt-8 sm:gap-2 sm:text-[13px]"
            style={{ animationDelay: "380ms" }}
          >
            {DIFFERENTIATORS.slice(0, 3).map((item) => (
              <li key={item} className={`${GLASS_DARK} flex items-center gap-1.5 rounded-full px-3 py-1.5 sm:gap-2 sm:px-3.5`}>
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[2px] bg-accent" />
                {item}
              </li>
            ))}
          </ul>

          <div className="animate-fade-up mx-auto mt-9 max-w-[380px] sm:mt-14 sm:max-w-3xl" style={{ animationDelay: "450ms" }}>
            <HeroScene
              coverImage={coverWork?.image_url ?? "/images/works/mekkawy.svg"}
              coverTitle={coverWork?.title ?? "مكاوي للمفروشات"}
              coverHost={hostOf(coverWork?.link ?? null) ?? "mekkawy-ismalia.store"}
              phoneImage={phoneWork?.image_url ?? "/images/works/al-hakamdar.svg"}
              phoneTitle={phoneWork?.title ?? "AL-HAKAMDAR STORE"}
            />
          </div>
        </div>

        <div className="relative">
          <TrustStrip titles={portfolio.map((w) => w.title)} />
        </div>
      </section>

      {/* 2) خدماتنا */}
      <ServicesBento
        web={{
          href: "/consultation",
          image: webWork?.image_url ?? "/images/works/ismailia-hub.svg",
        }}
        store={{
          href: productHref("متجر-إلكتروني-بطلب-على-واتساب", "/products"),
          image: productImage("متجر-إلكتروني-بطلب-على-واتساب", "/images/products/store-whatsapp.jpg"),
        }}
        ai={{
          href: "/ai-workforce",
          image: productImage("pixo-ai-workforce", "/images/products/ai-workforce.jpg"),
        }}
        marketing={{
          href: productHref("باقة-تسويق-professional", "/products"),
          image: productImage("باقة-تسويق-professional", "/images/products/marketing-pro.jpg"),
        }}
        branding={{
          href: productHref("لوجو-وهوية-بصرية", "/products"),
          image: productImage("لوجو-وهوية-بصرية", "/images/products/logo-identity.jpg"),
        }}
        systems={{
          href: productHref("نظام-حجز-للعيادات-والصالونات", "/products"),
          image: productImage("نظام-حجز-للعيادات-والصالونات", "/images/products/booking-system.jpg"),
        }}
      />

      {/* 3) PIXO AI Workforce */}
      <AiWorkforceSection
        setupPrice={aiProduct?.price ?? null}
        monthlyFee={aiProduct?.details?.monthly_fee ?? null}
        whatsappHref={whatsappLink(
          settings.whatsapp_number,
          "عايز أعرف تفاصيل نظام PIXO AI Workforce"
        )}
      />

      {/* 4) ليه Pixo وخطوات الشغل */}
      <section className="relative overflow-hidden bg-white py-14 dark:bg-plum sm:py-28">
        <div aria-hidden="true" className="pixel-field-light pointer-events-none absolute inset-x-0 top-0 h-48 sm:h-64" />
        <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6">
          <Reveal className="mx-auto max-w-3xl text-center">
            <span className={BADGE_LIGHT}>
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[2px] bg-accent" />
              ليه Pixo؟
            </span>
            <h2 className="mt-4 text-balance font-heading text-[28px] font-black leading-[1.35] text-ink dark:text-white sm:mt-5 sm:text-5xl sm:leading-[1.25]">
              شغل واضح من أول رسالة
              <span className="text-gradient block">لحد يوم التسليم</span>
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-base leading-[1.85] text-secondary dark:text-slate-300 sm:mt-4 sm:text-lg sm:leading-relaxed">
              مفيش أسعار غامضة ولا مواعيد مفتوحة. أربع خطوات بسيطة وانت شايف كل حاجة بتحصل.
            </p>
          </Reveal>

          <div className="mt-9 grid gap-3.5 sm:mt-12 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {PROCESS.map((step, i) => (
              <Reveal key={step.title} delay={i * 70} className="h-full">
                <div className={`${GLASS_LIGHT} relative h-full overflow-hidden rounded-[24px] p-5 sm:rounded-[28px] sm:p-6`}>
                  <span
                    dir="ltr"
                    aria-hidden="true"
                    className="absolute -top-2 end-4 font-latin text-5xl font-black text-primary/10 dark:text-white/10 sm:text-6xl"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className={`${GLASS_LIGHT} relative flex h-12 w-12 items-center justify-center rounded-2xl text-primary dark:text-violet-100 sm:h-14 sm:w-14 sm:rounded-[20px]`}>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-6 w-6 sm:h-7 sm:w-7"
                    >
                      <path d={step.icon} />
                    </svg>
                  </span>
                  <h3 className="relative mt-4 font-heading text-lg font-extrabold text-ink dark:text-white sm:mt-5 sm:text-xl">
                    {step.title}
                  </h3>
                  <p className="relative mt-1.5 text-[15px] leading-[1.8] text-secondary dark:text-slate-300 sm:mt-2 sm:text-base sm:leading-relaxed">{step.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={100} className="mt-6 sm:mt-8">
            <ul className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
              {DIFFERENTIATORS.map((item) => (
                <li
                  key={item}
                  className={`${GLASS_LIGHT} flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-extrabold text-royal dark:text-violet-100 sm:gap-2 sm:px-4 sm:py-2 sm:text-sm`}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 text-primary dark:text-accent"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* 5) أرقام حقيقية */}
      {numbers.length > 0 ? (
        <section className="relative overflow-hidden bg-gradient-to-l from-royal via-plum to-abyss py-9 text-white sm:py-16">
          <div aria-hidden="true" className="pixel-field pointer-events-none absolute inset-0" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute start-1/3 top-0 hidden h-48 w-96 rounded-full bg-accent/15 blur-3xl sm:block"
          />
          <div className="relative mx-auto grid max-w-[1200px] grid-cols-3 gap-2 px-4 text-center sm:gap-10 sm:px-6">
            {numbers.map((number, i) => (
              <Reveal
                key={number.label}
                delay={i * 80}
                className="rounded-2xl border border-white/10 bg-white/[0.06] px-2 py-4 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0"
              >
                <p dir="ltr" className="text-gradient-bright font-latin text-3xl font-black leading-none sm:text-7xl">
                  {number.value}
                  <span className="text-accent">+</span>
                </p>
                <p className="mt-1.5 font-heading text-[11px] font-bold leading-snug text-violet-100/90 sm:mt-3 sm:text-base">{number.label}</p>
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      {/* 6) بوابتين: الأعمال والمنتجات */}
      <section className="relative overflow-hidden bg-mist py-14 dark:bg-abyss sm:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 end-[-8%] hidden h-80 w-80 rounded-full bg-primary/10 blur-3xl dark:bg-primary/20 sm:block"
        />
        <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6">
          <Reveal className="max-w-3xl">
            <span className={BADGE_LIGHT}>
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[2px] bg-accent" />
              شوف بنفسك
            </span>
            <h2 className="mt-4 text-balance font-heading text-[28px] font-black leading-[1.35] text-ink dark:text-white sm:mt-5 sm:text-5xl sm:leading-[1.25]">
              شغلنا بيكلم عننا
            </h2>
          </Reveal>

          <div className="mt-9 grid gap-4 sm:mt-12 sm:gap-5 lg:grid-cols-2">
            <Reveal className="h-full">
              <Link
                href="/works"
                className="group relative flex h-full min-h-[320px] flex-col justify-end overflow-hidden rounded-[26px] shadow-[0_20px_40px_-24px_rgba(42,22,96,0.55)] ring-1 ring-ink/5 transition-transform duration-300 motion-safe:hover:-translate-y-1.5 dark:ring-white/10 sm:min-h-[420px] sm:rounded-[32px] sm:shadow-[0_32px_64px_-32px_rgba(42,22,96,0.6)]"
              >
                <span aria-hidden="true" className="absolute inset-0 grid grid-cols-2 grid-rows-2">
                  {worksCollage.map((work) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={work.id}
                      src={work.image_url}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.04]"
                    />
                  ))}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/45 to-transparent"
                />
                <span className="relative block p-5 pt-24 sm:p-9 sm:pt-40">
                  <span className="block font-heading text-2xl font-black leading-snug text-white sm:text-4xl">
                    شوف أعمالنا
                  </span>
                  <span className="mt-1.5 block max-w-md text-[15px] leading-[1.8] text-violet-100/85 sm:mt-2 sm:text-base sm:leading-relaxed">
                    مشاريع حقيقية شغالة دلوقتي لعملاء في قطاعات مختلفة، من المتاجر للأدلة والمنصات.
                  </span>
                  <span className={`${GLASS_DARK} mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-extrabold text-white sm:mt-6 sm:px-5 sm:py-2.5 sm:text-base`}>
                    تصفح المشاريع
                    <ArrowIcon />
                  </span>
                </span>
              </Link>
            </Reveal>

            <Reveal delay={90} className="h-full">
              <Link
                href="/products"
                className="group relative flex h-full min-h-[320px] flex-col justify-end overflow-hidden rounded-[26px] shadow-[0_20px_40px_-24px_rgba(42,22,96,0.55)] ring-1 ring-ink/5 transition-transform duration-300 motion-safe:hover:-translate-y-1.5 dark:ring-white/10 sm:min-h-[420px] sm:rounded-[32px] sm:shadow-[0_32px_64px_-32px_rgba(42,22,96,0.6)]"
              >
                <span aria-hidden="true" className="absolute inset-0 grid grid-cols-2 grid-rows-2">
                  {productCollage.map((image) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={image.src}
                      src={image.src}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.04]"
                    />
                  ))}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/45 to-transparent"
                />
                <span className="relative block p-5 pt-24 sm:p-9 sm:pt-40">
                  <span className="block font-heading text-2xl font-black leading-snug text-white sm:text-4xl">
                    تصفح المنتجات والباقات
                  </span>
                  <span className="mt-1.5 block max-w-md text-[15px] leading-[1.8] text-violet-100/85 sm:mt-2 sm:text-base sm:leading-relaxed">
                    حلول جاهزة بأسعار ثابتة ومدة تسليم محددة، تختار منها اللي يناسب مرحلة بيزنسك.
                  </span>
                  <span className={`${GLASS_DARK} mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-extrabold text-white sm:mt-6 sm:px-5 sm:py-2.5 sm:text-base`}>
                    شوف كل الحلول
                    <ArrowIcon />
                  </span>
                </span>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 7) أسئلة شائعة */}
      <section className="bg-white py-14 dark:bg-plum sm:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <Reveal className="text-center">
            <span className={BADGE_LIGHT}>
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[2px] bg-accent" />
              عندك سؤال؟
            </span>
            <h2 className="mt-4 text-balance font-heading text-[28px] font-black leading-[1.35] text-ink dark:text-white sm:mt-5 sm:text-5xl sm:leading-[1.25]">
              أسئلة شائعة
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-base leading-[1.85] text-secondary dark:text-slate-300 sm:mt-4 sm:text-lg sm:leading-relaxed">
              كل اللي محتاج تعرفه قبل ما تطلب
            </p>
          </Reveal>

          <div className="mt-9 space-y-2.5 sm:mt-12 sm:space-y-3">
            {FAQ.map((item, i) => (
              <Reveal key={item.q} delay={i * 60}>
                <details className={`${GLASS_LIGHT} group rounded-[20px] px-5 py-4 sm:rounded-[24px] sm:px-6 sm:py-5`}>
                  <summary className="cursor-pointer list-none font-heading text-base font-extrabold leading-relaxed text-ink marker:hidden dark:text-white sm:text-[17px]">
                    <span className="flex items-center justify-between gap-3">
                      {item.q}
                      <span className={`${GLASS_LIGHT} flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lg font-normal leading-none text-primary transition-transform duration-300 group-open:rotate-45 dark:text-violet-100 sm:h-9 sm:w-9`}>
                        +
                      </span>
                    </span>
                  </summary>
                  <p className="mt-2.5 text-[15px] leading-[1.85] text-secondary dark:text-slate-300 sm:mt-3 sm:text-base sm:leading-relaxed">{item.a}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* دعوة أخيرة */}
      <section className="bg-white pb-14 dark:bg-plum sm:pb-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <Reveal>
            <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-bl from-primary via-royal to-abyss px-5 py-10 text-center text-white shadow-[0_24px_48px_-28px_rgba(108,77,255,0.7)] sm:rounded-[36px] sm:px-12 sm:py-20 sm:shadow-[0_40px_80px_-36px_rgba(108,77,255,0.8)]">
              <div aria-hidden="true" className="pixel-field pointer-events-none absolute inset-0" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 start-1/4 h-48 w-48 rounded-full bg-accent/25 blur-2xl sm:h-64 sm:w-64 sm:blur-3xl"
              />
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/icon.jpg"
                  alt="Pixo"
                  width={64}
                  height={64}
                  loading="lazy"
                  decoding="async"
                  className={`${GLASS_DARK} mx-auto h-14 w-14 rounded-[18px] object-cover p-1 sm:h-16 sm:w-16 sm:rounded-[20px]`}
                />
                <h2 className="mx-auto mt-5 max-w-2xl text-balance font-heading text-[28px] font-black leading-[1.4] sm:mt-7 sm:text-5xl sm:leading-[1.3]">
                  جاهز ننقل بيزنسك للمستوى اللي بعده؟
                </h2>
                <p className="mx-auto mt-3 max-w-xl text-base leading-[1.85] text-violet-100/85 sm:mt-4 sm:text-lg sm:leading-relaxed">
                  قولنا فكرتك على واتساب، وهنرد عليك بخطة واضحة وسعر محدد من أول مرة.
                </p>
                <div className="mt-7 flex flex-col items-center justify-center gap-2.5 sm:mt-9 sm:flex-row sm:gap-3">
                  <WhatsAppButton
                    href={whatsappLink(settings.whatsapp_number, "عايز أبدأ مشروعي مع Pixo دلوقتي")}
                    source="home-final"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-[15px] font-extrabold text-royal shadow-lg transition-transform duration-300 motion-safe:hover:-translate-y-0.5 hover:bg-accent hover:text-abyss sm:w-auto sm:px-8 sm:py-4 sm:text-base sm:shadow-xl"
                  >
                    ابدأ مشروعك الآن
                    <ArrowUpLeftIcon />
                  </WhatsAppButton>
                  <Link href="/consultation" className={`${BTN_GLASS_DARK} w-full sm:w-auto`}>
                    احجز استشارة مجانية
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
