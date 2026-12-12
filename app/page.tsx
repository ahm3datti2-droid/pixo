import type { Metadata } from "next";
import Link from "next/link";
import { fetchCategories, fetchPortfolio, fetchProducts } from "@/lib/data";
import { getSettings } from "@/lib/settings";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import WhatsAppButton from "@/components/WhatsAppButton";
import HeroScene from "@/components/HeroScene";
import TrustStrip from "@/components/TrustStrip";
import ServicesBento, { type ServiceLink } from "@/components/ServicesBento";
import AiWorkforceSection from "@/components/AiWorkforceSection";
import PortfolioSection from "@/components/PortfolioSection";
import BudgetPlanner from "@/components/BudgetPlanner";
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
      <h2 className="mt-3 font-heading text-3xl font-extrabold leading-snug text-ink dark:text-white sm:text-5xl sm:leading-snug">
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
  "inline-flex items-center justify-center gap-2 rounded-full bg-primary px-8 py-4 font-bold text-white shadow-xl shadow-primary/30 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#5135E8]";
const BTN_SECONDARY =
  "inline-flex items-center justify-center gap-2 rounded-full border border-line bg-white px-8 py-4 font-bold text-ink transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-violet-300 dark:hover:text-violet-200";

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

  /* مشهد الهيرو: مشروع حقيقي للمتصفح ومنتج متجر حقيقي للموبايل */
  const heroWork =
    portfolio.find((w) => w.title.includes("مكاوي")) ??
    portfolio.find((w) => w.title.includes("هبة رمضان")) ??
    portfolio[0] ??
    null;
  const storeProduct =
    products.find((p) => p.slug === "متجر-إلكتروني-بطلب-على-واتساب") ?? products[0] ?? null;

  /* أرقام شريط الثقة — كلها من بيانات الموقع نفسه */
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

  /* أسعار وروابط كروت الخدمات من الكتالوج الحقيقي */
  const serviceLink = (slug: string): ServiceLink | null => {
    const product: Product | undefined = products.find((p) => p.slug === slug);
    return product
      ? { price: product.price, href: `/products/${encodeURIComponent(product.slug)}` }
      : null;
  };

  /* سعر AI Workforce ودعمه الشهري من منتجه في الكتالوج */
  const aiProduct = products.find((p) => p.slug === AI_WORKFORCE_SLUG);
  const aiPrice = aiProduct && aiProduct.price > 0 ? aiProduct.price : FALLBACK_AI_PRICE;
  const aiMonthlyFee = monthlyFeeOf(aiProduct) ?? FALLBACK_AI_MONTHLY_FEE;

  return (
    <div className="overflow-x-clip">
      {/* الهيرو */}
      <section className="relative overflow-hidden bg-mist dark:bg-night">
        {/* توهجات شبكية بنفسجية ناعمة */}
        <div className="pointer-events-none absolute -top-40 start-1/4 h-[420px] w-[420px] rounded-full bg-primary/15 blur-3xl dark:bg-primary/20" />
        <div className="pointer-events-none absolute -bottom-48 end-0 h-[380px] w-[380px] rounded-full bg-accent/15 blur-3xl dark:bg-accent/10" />
        <div className="pointer-events-none absolute top-24 end-1/3 h-56 w-56 rounded-full bg-violet-300/25 blur-3xl dark:bg-violet-500/10" />
        {/* أشكال هندسية خفيفة */}
        <div className="pointer-events-none absolute -start-24 top-1/3 h-64 w-64 rounded-full border border-primary/10 dark:border-primary/20" />
        <div
          className="pointer-events-none absolute bottom-16 start-10 hidden h-28 w-28 opacity-30 dark:opacity-20 lg:block"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(108,77,255,0.5) 1.5px, transparent 1.5px)",
            backgroundSize: "16px 16px",
          }}
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 pt-14 sm:px-6 sm:pb-28 sm:pt-20 lg:grid-cols-2 lg:gap-10">
          <div className="text-center lg:text-start">
            <div className="animate-fade-up">
              <span className="glass inline-flex items-center gap-2 rounded-full border border-primary/20 bg-white/70 px-4 py-2 text-sm font-bold text-primary shadow-sm backdrop-blur-xl dark:border-primary/30 dark:bg-white/5 dark:text-violet-200">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                >
                  <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
                  <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
                  <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
                </svg>
                شريكك التقني للنمو
              </span>
            </div>

            <h1
              className="animate-fade-up mt-7 font-heading text-[42px] font-extrabold leading-[1.2] text-ink dark:text-white sm:text-6xl sm:leading-[1.2] lg:text-[68px] lg:leading-[1.15]"
              style={{ animationDelay: "100ms" }}
            >
              من فكرة بسيطة
              <span className="text-gradient block bg-gradient-to-l from-primary to-[#5135E8] bg-clip-text text-transparent">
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
              className="animate-fade-up mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start"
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

          <div className="animate-fade-up" style={{ animationDelay: "250ms" }}>
            <HeroScene
              browserImage={heroWork?.image_url ?? null}
              browserTitle={heroWork?.title ?? "Pixo"}
              browserHost={hostOf(heroWork?.link ?? null)}
              phoneImage={storeProduct?.images[0]?.url ?? null}
              phoneTitle={storeProduct?.name ?? "متجر إلكتروني"}
              worksCount={portfolio.length}
              productsCount={products.length}
              orderProductName={storeProduct?.name ?? null}
            />
          </div>
        </div>
      </section>

      {/* شريط الثقة */}
      <TrustStrip titles={portfolio.map((w) => w.title)} stats={trustStats} />

      {/* خدماتنا — بينتو */}
      <ServicesBento
        ai={{ price: aiPrice, href: "/ai-workforce" }}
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

      {/* منتجات مختارة */}
      <section className="bg-white py-20 dark:bg-night sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeader
            eyebrow="خدماتنا"
            title="منتجات وخدمات مختارة"
            subtitle="أكتر الحلول اللي عملاؤنا بيطلبوها — أسعار ثابتة وتسليم في معاد محدد"
          />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredShown.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 80} className="h-full">
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-12 text-center">
            <Link href="/products" className={BTN_SECONDARY}>
              شوف كل المنتجات
              <ArrowIcon />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* إزاي بنشتغل */}
      <section className="relative overflow-hidden bg-mist py-20 dark:bg-white/[0.02] sm:py-28">
        <div className="pointer-events-none absolute -top-32 start-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl dark:bg-primary/15" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeader
            eyebrow="خطوات بسيطة"
            title="من أول خطوة لحد الاستلام"
            subtitle="أربع خطوات واضحة، وانت متابع معانا في كل خطوة"
          />

          <div className="relative mt-16">
            {/* خط التوصيل */}
            <div
              aria-hidden="true"
              className="absolute inset-x-16 top-8 hidden h-0.5 bg-gradient-to-l from-primary/50 via-accent/40 to-primary/50 md:block"
            />
            <div className="grid gap-10 md:grid-cols-4 md:gap-6">
              {STEPS.map((step, i) => (
                <Reveal key={step.title} delay={i * 120}>
                  <div className="relative text-center">
                    <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] border border-line bg-white text-primary shadow-lg shadow-primary/10 dark:border-white/10 dark:bg-white/5 dark:text-violet-200">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-7 w-7"
                      >
                        <path d={step.icon} />
                      </svg>
                      <span className="font-latin absolute -end-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-extrabold text-white shadow-md shadow-primary/40">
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
          </div>

          <Reveal delay={150}>
            <p className="mx-auto mt-14 max-w-2xl rounded-full border border-line bg-white px-6 py-3.5 text-center text-sm font-semibold text-secondary dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
              الدفع بإنستاباي أو فودافون كاش حسب الخدمة، وتأكيد الطلب بيتم على واتساب
            </p>
          </Reveal>
        </div>
      </section>

      {/* أسئلة شائعة */}
      <section className="bg-white py-20 dark:bg-night sm:py-28">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <SectionHeader
            eyebrow="عندك سؤال؟"
            title="أسئلة شائعة"
            subtitle="كل اللي محتاج تعرفه قبل ما تطلب"
          />
          <div className="mt-12 space-y-3">
            {FAQ.map((item, i) => (
              <Reveal key={item.q} delay={i * 60}>
                <details className="group rounded-[24px] border border-line bg-mist/60 px-6 py-5 transition-colors duration-300 open:bg-white open:shadow-[0_16px_40px_-24px_rgba(81,53,232,0.35)] dark:border-white/10 dark:bg-white/[0.03] dark:open:bg-white/[0.05]">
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

      {/* دعوة أخيرة */}
      <section className="bg-mist pb-20 pt-4 dark:bg-white/[0.02] sm:pb-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-l from-[#5135E8] via-primary to-[#7B5CFF] px-6 py-16 text-center text-white shadow-[0_40px_80px_-32px_rgba(81,53,232,0.65)] sm:px-12 sm:py-20">
              {/* أشكال زجاجية هندسية */}
              <div className="pointer-events-none absolute -top-24 -start-24 h-64 w-64 rounded-full border border-white/20" />
              <div className="pointer-events-none absolute -bottom-32 -end-16 h-72 w-72 rounded-full border border-white/15" />
              <div className="glass pointer-events-none absolute end-10 top-10 hidden h-16 w-16 rotate-12 rounded-3xl border border-white/25 bg-white/10 backdrop-blur-md sm:block" />
              <div className="glass pointer-events-none absolute bottom-12 start-12 hidden h-12 w-12 -rotate-12 rounded-2xl border border-white/25 bg-white/10 backdrop-blur-md sm:block" />
              <div className="pointer-events-none absolute start-1/3 top-0 h-40 w-40 rounded-full bg-accent/30 blur-3xl" />

              <div className="relative">
                <h2 className="mx-auto max-w-2xl font-heading text-3xl font-extrabold leading-snug sm:text-5xl sm:leading-snug">
                  جاهز ننقل بيزنسك للمستوى اللي بعده؟
                </h2>
                <p className="mx-auto mt-4 max-w-xl leading-relaxed text-violet-100">
                  قولنا فكرتك على واتساب، وهنرد عليك بخطة واضحة وسعر محدد من أول مرة.
                </p>
                <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <WhatsAppButton
                    href={whatsappLink(settings.whatsapp_number, "عايز أبدأ مشروعي مع Pixo دلوقتي")}
                    source="home-final"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-8 py-4 font-bold text-[#5135E8] shadow-xl shadow-black/15 transition-all duration-300 hover:-translate-y-0.5 sm:w-auto"
                  >
                    ابدأ مشروعك الآن
                    <ArrowIcon />
                  </WhatsAppButton>
                  <WhatsAppButton
                    href={whatsappLink(settings.whatsapp_number, "أهلاً Pixo، عايز أستفسر عن خدماتكم")}
                    source="home-final-wa"
                    className="inline-flex w-full items-center justify-center rounded-full border border-white/40 px-8 py-4 font-bold text-white transition-all duration-300 hover:-translate-y-0.5 hover:border-white/70 hover:bg-white/10 sm:w-auto"
                  >
                    كلمنا واتساب
                  </WhatsAppButton>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
