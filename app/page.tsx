import type { Metadata } from "next";
import Link from "next/link";
import { fetchCategories, fetchPortfolio, fetchProducts } from "@/lib/data";
import { getSettings } from "@/lib/settings";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import WhatsAppButton from "@/components/WhatsAppButton";
import TrustStrip from "@/components/TrustStrip";
import ServicesBento, { type ServiceLink } from "@/components/ServicesBento";
import AiWorkforceSection from "@/components/AiWorkforceSection";
import PortfolioSection from "@/components/PortfolioSection";
import BudgetPlanner from "@/components/BudgetPlanner";
import AffiliateSection from "@/components/AffiliateSection";
import AnalyticsSection from "@/components/AnalyticsSection";
import { whatsappLink } from "@/lib/utils";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

/* PIXO AI Workforce منتج كتالوج: السعر والدعم الشهري بييجوا منه.
   الأرقام اللي تحت دي fallback بس لو المنتج مش موجود في الكتالوج. */
const AI_WORKFORCE_SLUG = "pixo-ai-workforce";
const FALLBACK_AI_PRICE = 12000;
const FALLBACK_AI_MONTHLY_FEE = 500;

function monthlyFeeOf(product: Product | undefined): number | null {
  const fee = (product?.details as { monthly_fee?: unknown } | null | undefined)?.monthly_fee;
  return typeof fee === "number" && fee > 0 ? fee : null;
}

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

const STEPS = [
  {
    title: "اختار خدمتك",
    text: "تصفح الخدمات وشوف السعر ومدة التسليم وكل التفاصيل قبل ما تطلب، أو جرّب مخطط الميزانية فوق.",
    icon: "M4 4h16v16H4zM4 9h16M9 20V9",
  },
  {
    title: "ابعت تفاصيل مشروعك",
    text: "املى بياناتك وابعت لنا تفاصيل بيزنسك، وهنراجعها معاك على واتساب قبل ما نبدأ.",
    icon: "M22 2 11 13M22 2l-7 20-4-9-9-4z",
  },
  {
    title: "نبدأ التنفيذ",
    text: "بنبدأ الشغل فور تأكيد طلبك، ونتابع معاك خطوة بخطوة لحد ما الشكل النهائي يعجبك.",
    icon: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z",
  },
  {
    title: "استلم مشروعك",
    text: "المنتجات الفورية بتوصلك على طول، والخدمات بنسلّمها في المعاد المتفق عليه مع شرح ودعم.",
    icon: "M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16zM3.3 7 12 12l8.7-5M12 22V12",
  },
];

function SectionHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <Reveal className="mx-auto max-w-3xl text-center">
      <p className="text-sm font-bold text-primary dark:text-violet-300">{eyebrow}</p>
      <h2 className="mt-3 font-heading text-3xl font-extrabold leading-snug text-ink dark:text-white sm:text-4xl sm:leading-snug">
        {title}
      </h2>
      {subtitle ? (
        <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-secondary dark:text-slate-400">
          {subtitle}
        </p>
      ) : null}
    </Reveal>
  );
}

const BTN_PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-full bg-primary px-8 py-4 font-bold text-white shadow-lg shadow-primary/20 transition-colors duration-300 hover:bg-[#5135E8]";
const BTN_SECONDARY =
  "inline-flex items-center justify-center gap-2 rounded-full border border-line bg-white px-8 py-4 font-bold text-ink transition-colors duration-300 hover:border-primary/50 hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-violet-300 dark:hover:text-violet-200";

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

function hostOf(link: string | null): string | null {
  if (!link) return null;
  try {
    return new URL(link).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const [settings, categories, products, portfolio] = await Promise.all([
    getSettings(),
    fetchCategories(),
    fetchProducts(),
    fetchPortfolio(),
  ]);

  const featured = products.filter((p) => p.is_featured).slice(0, 6);
  const featuredShown = featured.length > 0 ? featured : products.slice(0, 6);

  /* منتج المتجر: سعره بيروح لقسم التسويق بالعمولة */
  const storeProduct =
    products.find((p) => p.slug === "متجر-إلكتروني-بطلب-على-واتساب") ?? products[0] ?? null;

  /* أرقام الثقة — كلها من بيانات الموقع نفسه */
  const ownHosts = new Set(["ismailiahub.com", "urbano1.app", "telkebir.com"]);
  const clientProjects = portfolio.filter((w) => {
    const host = hostOf(w.link);
    return host === null || !ownHosts.has(host);
  }).length;
  const mainCategories = categories.filter((c) => !c.parent_id).length;
  const trustStats = [
    { value: portfolio.length, label: "مشروع منفذ" },
    { value: products.length, label: "حل رقمي" },
    { value: mainCategories, label: "قطاعات نخدمها" },
    { value: clientProjects, label: "مشاريع عملاء" },
  ];
  const heroStats = [trustStats[0], trustStats[1], trustStats[3]];

  /* أسعار وروابط كروت الخدمات من الكتالوج الحقيقي */
  const serviceLink = (slug: string): ServiceLink | null => {
    const product: Product | undefined = products.find((p) => p.slug === slug);
    return product
      ? {
          price: product.price,
          href: `/products/${encodeURIComponent(product.slug)}`,
          image: product.images?.[0]?.url ?? null,
        }
      : null;
  };

  /* صور الهيرو: بانرات منتجات حقيقية من الكتالوج، وبديل محلي لو منتج أو صورة ناقصين */
  const heroImage = (slug: string, fallback: string): string =>
    products.find((p) => p.slug === slug)?.images?.[0]?.url ?? fallback;
  const heroCollage = [
    {
      src: heroImage("متجر-إلكتروني-بطلب-على-واتساب", "/images/products/store-whatsapp.jpg"),
      alt: "متجر إلكتروني بطلب على واتساب",
    },
    {
      src: heroImage("باقة-الانطلاقة", "/images/products/launch-bundle.jpg"),
      alt: "باقة الانطلاقة",
    },
    {
      src: heroImage("باقة-تسويق-professional", "/images/products/marketing-pro.jpg"),
      alt: "باقة تسويق Professional",
    },
  ];

  /* سعر AI Workforce ودعمه الشهري من منتجه في الكتالوج */
  const aiProduct = products.find((p) => p.slug === AI_WORKFORCE_SLUG);
  const aiPrice = aiProduct && aiProduct.price > 0 ? aiProduct.price : FALLBACK_AI_PRICE;
  const aiMonthlyFee = monthlyFeeOf(aiProduct) ?? FALLBACK_AI_MONTHLY_FEE;

  return (
    <div className="overflow-x-clip">
      {/* الهيرو — نص وصور تصميمات حقيقية من الكتالوج */}
      <section className="relative overflow-hidden bg-white dark:bg-night">
        <div className="pointer-events-none absolute -top-48 end-0 h-[420px] w-[560px] rounded-full bg-primary/10 blur-3xl dark:bg-primary/15" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-x-16 lg:gap-y-10 lg:py-24">
          <div className="text-center lg:col-start-1 lg:row-start-1 lg:self-end lg:text-start">
            <div className="animate-fade-up">
              <span className="inline-flex items-center rounded-full bg-primary-light px-4 py-1.5 text-sm font-bold text-primary dark:bg-primary/15 dark:text-violet-200">
                شريكك التقني للنمو
              </span>
            </div>

            <h1
              className="animate-fade-up mt-7 font-heading text-[40px] font-extrabold leading-[1.25] text-ink dark:text-white sm:text-6xl sm:leading-[1.25]"
              style={{ animationDelay: "100ms" }}
            >
              من فكرة بسيطة
              <span className="block bg-gradient-to-l from-primary to-[#5135E8] bg-clip-text text-transparent">
                لبيزنس كبير
              </span>
            </h1>

            <p
              className="animate-fade-up mx-auto mt-6 max-w-xl text-lg leading-relaxed text-secondary dark:text-slate-300 lg:mx-0"
              style={{ animationDelay: "200ms" }}
            >
              مع Pixo، بنصمم ونطوّر كل الحلول الرقمية اللي مشروعك محتاجها، من المواقع والمتاجر
              لحد أنظمة الذكاء الاصطناعي
            </p>

            <div
              className="animate-fade-up mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start"
              style={{ animationDelay: "300ms" }}
            >
              <WhatsAppButton
                href={whatsappLink(settings.whatsapp_number, "عايز أبدأ مشروعي مع Pixo")}
                source="home-hero"
                className={`${BTN_PRIMARY} w-full sm:w-auto`}
              >
                ابدأ مشروعك
                <ArrowIcon />
              </WhatsAppButton>
              <Link href="/works" className={`${BTN_SECONDARY} w-full sm:w-auto`}>
                استكشف أعمالنا
              </Link>
            </div>
          </div>

          {/* كولاج بانرات المنتجات: واحدة كبيرة واتنين أصغر تحتها، من غير قص للنص اللي عليها */}
          <div
            className="animate-fade-up mx-auto grid w-full max-w-xl grid-cols-2 gap-4 sm:gap-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-w-[540px]"
            style={{ animationDelay: "250ms" }}
          >
            {heroCollage.map((image, i) => (
              <figure
                key={image.alt}
                className={`overflow-hidden rounded-3xl border border-line bg-mist shadow-xl shadow-primary/10 dark:border-white/10 dark:bg-white/[0.04] ${
                  i === 0 ? "col-span-2" : ""
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.src}
                  alt={image.alt}
                  loading={i === 0 ? "eager" : "lazy"}
                  className="aspect-[4/3] w-full object-cover"
                />
              </figure>
            ))}
          </div>

          <div
            className="animate-fade-up flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm lg:col-start-1 lg:row-start-2 lg:self-start lg:justify-start"
            style={{ animationDelay: "400ms" }}
          >
            {heroStats.map((stat, i) => (
              <span key={stat.label} className="inline-flex items-center gap-5">
                <span className="text-secondary dark:text-slate-400">
                  <span className="font-heading text-base font-extrabold text-ink dark:text-white">
                    {stat.value.toLocaleString("ar-EG")}
                  </span>{" "}
                  {stat.label}
                </span>
                {i < heroStats.length - 1 && (
                  <span aria-hidden="true" className="h-1 w-1 rounded-full bg-primary/40" />
                )}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* شريط الثقة الهادئ */}
      <TrustStrip titles={portfolio.map((w) => w.title)} stats={trustStats} />

      {/* خدماتنا */}
      <ServicesBento
        ai={{
          price: aiPrice,
          href: "/ai-workforce",
          image: aiProduct?.images?.[0]?.url ?? "/images/products/ai-workforce.jpg",
        }}
        store={serviceLink("متجر-إلكتروني-بطلب-على-واتساب")}
        web={serviceLink("بيزنسك-أونلاين-في-48-ساعة")}
        marketing={serviceLink("باقة-تسويق-basic")}
        branding={serviceLink("لوجو-وهوية-بصرية")}
        systems={serviceLink("نظام-حجز-للعيادات-والصالونات")}
      />

      {/* فريق الذكاء الاصطناعي */}
      <AiWorkforceSection
        whatsappNumber={settings.whatsapp_number}
        price={aiPrice}
        monthlyFee={aiMonthlyFee}
      />

      {/* أعمالنا */}
      <PortfolioSection portfolio={portfolio} whatsappNumber={settings.whatsapp_number} />

      {/* منتجات مختارة */}
      <section className="bg-mist py-24 dark:bg-white/[0.02] sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeader
            eyebrow="خدماتنا"
            title="منتجات وخدمات مختارة"
            subtitle="أكتر الحلول اللي عملاؤنا بيطلبوها — أسعار ثابتة وتسليم في معاد محدد"
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredShown.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 60} className="h-full">
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-10 text-center">
            <Link href="/products" className={BTN_SECONDARY}>
              شوف كل المنتجات
              <ArrowIcon />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* مخطط الميزانية */}
      <BudgetPlanner
        products={products.map((p) => ({
          name: p.name,
          slug: p.slug,
          price: p.price,
          delivery_type: p.delivery_type,
          is_featured: p.is_featured,
          highlighted: p.highlighted,
          monthly_fee: monthlyFeeOf(p),
        }))}
        whatsappNumber={settings.whatsapp_number}
      />

      {/* التسويق بالعمولة */}
      <AffiliateSection storePrice={storeProduct?.price ?? null} />

      {/* التحليلات */}
      <AnalyticsSection />

      {/* إزاي بنشتغل */}
      <section className="bg-mist py-24 dark:bg-white/[0.02] sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeader
            eyebrow="خطوات بسيطة"
            title="من أول خطوة لحد الاستلام"
            subtitle="أربع خطوات واضحة، وانت متابع معانا في كل خطوة"
          />

          <div className="mt-14 grid gap-10 md:grid-cols-4 md:gap-6">
            {STEPS.map((step, i) => (
              <Reveal key={step.title} delay={i * 80}>
                <div className="text-center">
                  <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-light text-primary dark:bg-primary/15 dark:text-violet-200">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-6 w-6"
                    >
                      <path d={step.icon} />
                    </svg>
                    <span className="font-latin absolute -end-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[11px] font-extrabold text-white">
                      {i + 1}
                    </span>
                  </div>
                  <h3 className="mt-5 font-heading text-lg font-bold text-ink dark:text-white">
                    {step.title}
                  </h3>
                  <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-secondary dark:text-slate-400">
                    {step.text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={120}>
            <p className="mx-auto mt-12 max-w-2xl text-center text-sm font-semibold text-secondary dark:text-slate-400">
              الدفع بإنستاباي أو فودافون كاش حسب الخدمة، وتأكيد الطلب بيتم على واتساب
            </p>
          </Reveal>
        </div>
      </section>

      {/* أسئلة شائعة */}
      <section className="bg-white py-24 dark:bg-night sm:py-32">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <SectionHeader
            eyebrow="عندك سؤال؟"
            title="أسئلة شائعة"
            subtitle="كل اللي محتاج تعرفه قبل ما تطلب"
          />
          <div className="mt-12 space-y-3">
            {FAQ.map((item, i) => (
              <Reveal key={item.q} delay={i * 60}>
                <details className="group rounded-3xl border border-line bg-mist/50 px-6 py-5 transition-colors duration-300 open:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:open:bg-white/[0.05]">
                  <summary className="cursor-pointer list-none font-heading font-bold text-ink marker:hidden dark:text-white">
                    <span className="flex items-center justify-between gap-3">
                      {item.q}
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-light text-lg font-normal leading-none text-primary transition-transform duration-300 group-open:rotate-45 dark:bg-primary/20 dark:text-violet-200">
                        +
                      </span>
                    </span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-secondary dark:text-slate-400">{item.a}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* دعوة أخيرة — لوحة فاتحة خفيفة */}
      <section className="bg-white pb-24 dark:bg-night sm:pb-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <div className="rounded-[28px] border border-primary/20 bg-primary-light/50 px-6 py-14 text-center dark:border-white/10 dark:bg-white/[0.04] sm:px-12 sm:py-16">
              <h2 className="mx-auto max-w-2xl font-heading text-3xl font-extrabold leading-snug text-ink dark:text-white sm:text-4xl sm:leading-snug">
                جاهز ننقل بيزنسك للمستوى اللي بعده؟
              </h2>
              <p className="mx-auto mt-4 max-w-xl leading-relaxed text-secondary dark:text-slate-400">
                قولنا فكرتك على واتساب، وهنرد عليك بخطة واضحة وسعر محدد من أول مرة.
              </p>
              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <WhatsAppButton
                  href={whatsappLink(settings.whatsapp_number, "عايز أبدأ مشروعي مع Pixo دلوقتي")}
                  source="home-final"
                  className={`${BTN_PRIMARY} w-full sm:w-auto`}
                >
                  ابدأ مشروعك الآن
                  <ArrowIcon />
                </WhatsAppButton>
                <WhatsAppButton
                  href={whatsappLink(settings.whatsapp_number, "أهلاً Pixo، عايز أستفسر عن خدماتكم")}
                  source="home-final-wa"
                  className={`${BTN_SECONDARY} w-full sm:w-auto`}
                >
                  كلمنا واتساب
                </WhatsAppButton>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
