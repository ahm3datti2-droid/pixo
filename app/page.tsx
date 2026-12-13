import type { Metadata } from "next";
import Link from "next/link";
import { fetchPortfolio, fetchProducts } from "@/lib/data";
import { getSettings } from "@/lib/settings";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import WhatsAppButton from "@/components/WhatsAppButton";
import HeroScene from "@/components/HeroScene";
import TrustStrip from "@/components/TrustStrip";
import ServicesBento from "@/components/ServicesBento";
import AiWorkforceSection from "@/components/AiWorkforceSection";
import PortfolioSection from "@/components/PortfolioSection";
import { whatsappLink } from "@/lib/utils";
import type { PortfolioItem, Product } from "@/lib/types";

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

/*
 * المنتجات الستة المختارة: مزيج متوازن من الباقات والخدمات الأساسية،
 * وأغلبها منتجات مميزة في الكتالوج. لو منتج مش موجود بنعوّض من
 * المنتجات المميزة وبعدين من باقي الكتالوج بنفس ترتيبه.
 */
const SELECTED_SLUGS = [
  "باقة-الانطلاقة",
  "متجر-إلكتروني-بطلب-على-واتساب",
  "باقة-النمو",
  "لوجو-وهوية-بصرية",
  "باقة-تسويق-professional",
  "نظام-حجز-للعيادات-والصالونات",
];

function selectProducts(products: Product[]): Product[] {
  const picked: Product[] = [];
  for (const slug of SELECTED_SLUGS) {
    const match = products.find((p) => p.slug === slug && !picked.includes(p));
    if (match) picked.push(match);
  }
  const fillers = [
    ...products.filter((p) => p.is_featured),
    ...products.filter((p) => !p.is_featured),
  ];
  for (const product of fillers) {
    if (picked.length >= 6) break;
    if (!picked.includes(product)) picked.push(product);
  }
  return picked.slice(0, 6);
}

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

const BTN_PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-8 py-4 font-bold text-white shadow-lg shadow-primary/25 transition-colors duration-300 hover:bg-primary-dark";
const BTN_SECONDARY =
  "inline-flex items-center justify-center gap-2 rounded-2xl border border-line bg-white px-8 py-4 font-bold text-ink transition-colors duration-300 hover:border-primary/50 hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-violet-300 dark:hover:text-violet-200";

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

  const selected = selectProducts(products);

  /* رابط خدمة من الكتالوج الحقيقي، وبديل آمن لو المنتج مش موجود */
  const productHref = (slug: string, fallback: string): string => {
    const product = products.find((p) => p.slug === slug);
    return product ? `/products/${encodeURIComponent(product.slug)}` : fallback;
  };

  /* أغلفة الهيرو: مشاريع حقيقية من بيانات الأعمال، وبديل محلي ثابت لو ناقصة */
  const browserWork = workByHost(portfolio, "mekkawy-ismalia.store");
  const phoneWork = workByHost(portfolio, "alhakamdar.store");

  return (
    <div className="overflow-x-clip">
      {/* الهيرو */}
      <section className="relative overflow-hidden bg-white dark:bg-night">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 end-0 h-[420px] w-[560px] rounded-full bg-primary/10 blur-3xl dark:bg-primary/15"
        />
        <div className="relative mx-auto grid max-w-[1200px] items-center gap-12 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:pb-20 lg:pt-20">
          <div className="text-center lg:text-start">
            <div className="animate-fade-up">
              <span className="inline-flex items-center gap-2 glass-icon rounded-full px-4 py-1.5 text-sm font-bold text-primary dark:text-violet-200">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
                شريكك التقني للنمو
              </span>
            </div>

            <h1
              className="animate-fade-up mt-6 font-heading text-[40px] font-extrabold leading-[1.3] text-ink dark:text-white sm:text-6xl sm:leading-[1.3]"
              style={{ animationDelay: "100ms" }}
            >
              بنحوّل أفكارك
              <span className="block text-primary dark:text-violet-300">لمشاريع رقمية.</span>
            </h1>

            <p
              className="animate-fade-up mx-auto mt-5 max-w-xl text-lg leading-relaxed text-secondary dark:text-slate-300 lg:mx-0"
              style={{ animationDelay: "200ms" }}
            >
              من تصميم المواقع والمتاجر الإلكترونية لإدارة التسويق وحلول الذكاء الاصطناعي، Pixo
              بتساعدك تبدأ وتكبر وتدير بيزنسك.
            </p>

            <div
              className="animate-fade-up mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start"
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
              <Link href="/works" className={`${BTN_SECONDARY} w-full sm:w-auto`}>
                استكشف أعمالنا
              </Link>
            </div>
          </div>

          <div className="animate-fade-up" style={{ animationDelay: "250ms" }}>
            <HeroScene
              browserImage={browserWork?.image_url ?? "/images/works/mekkawy.svg"}
              browserTitle={browserWork?.title ?? "مكاوي للمفروشات"}
              browserHost={hostOf(browserWork?.link ?? null) ?? "mekkawy-ismalia.store"}
              phoneImage={phoneWork?.image_url ?? "/images/works/al-hakamdar.svg"}
              phoneTitle={phoneWork?.title ?? "AL-HAKAMDAR STORE"}
            />
          </div>
        </div>
      </section>

      {/* أسماء المشاريع الحقيقية */}
      <TrustStrip titles={portfolio.map((w) => w.title)} />

      {/* خدماتنا */}
      <ServicesBento
        web="/consultation"
        store={productHref("متجر-إلكتروني-بطلب-على-واتساب", "/products")}
        ai="/ai-workforce"
        marketing={productHref("باقة-تسويق-professional", "/products")}
        branding={productHref("لوجو-وهوية-بصرية", "/products")}
        systems={productHref("نظام-حجز-للعيادات-والصالونات", "/products")}
      />

      {/* أعمال مختارة */}
      <PortfolioSection portfolio={portfolio} whatsappNumber={settings.whatsapp_number} />

      {/* فريق الذكاء الاصطناعي */}
      <AiWorkforceSection />

      {/* منتجات وباقات مختارة */}
      <section className="bg-white py-20 dark:bg-night sm:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <Reveal className="max-w-2xl">
            <p className="text-sm font-bold text-primary dark:text-violet-300">منتجاتنا</p>
            <h2 className="mt-3 font-heading text-3xl font-extrabold leading-snug text-ink dark:text-white sm:text-4xl sm:leading-snug">
              منتجات وباقات مختارة
            </h2>
            <p className="mt-4 leading-relaxed text-secondary dark:text-slate-400">
              حلول جاهزة بأسعار واضحة ومدة تسليم محددة، تختار منها اللي يناسب مرحلة بيزنسك.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {selected.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 60} className="h-full">
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-10 text-center">
            <Link href="/products" className={BTN_SECONDARY}>
              عرض جميع المنتجات
              <ArrowIcon />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* أسئلة شائعة */}
      <section className="bg-mist py-20 dark:bg-white/[0.02] sm:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <Reveal className="text-center">
            <p className="text-sm font-bold text-primary dark:text-violet-300">عندك سؤال؟</p>
            <h2 className="mt-3 font-heading text-3xl font-extrabold leading-snug text-ink dark:text-white sm:text-4xl sm:leading-snug">
              أسئلة شائعة
            </h2>
            <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-secondary dark:text-slate-400">
              كل اللي محتاج تعرفه قبل ما تطلب
            </p>
          </Reveal>

          <div className="mt-12 space-y-3">
            {FAQ.map((item, i) => (
              <Reveal key={item.q} delay={i * 60}>
                <details className="group rounded-3xl border border-line bg-white px-6 py-5 transition-colors duration-300 dark:border-white/10 dark:bg-white/[0.04]">
                  <summary className="cursor-pointer list-none font-heading font-bold text-ink marker:hidden dark:text-white">
                    <span className="flex items-center justify-between gap-3">
                      {item.q}
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center glass-icon rounded-full text-lg font-normal leading-none text-primary transition-transform duration-300 group-open:rotate-45 dark:text-violet-200">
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
      <section className="bg-white py-20 dark:bg-night sm:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <Reveal>
            <div className="rounded-3xl border border-primary/20 bg-primary-light/50 px-6 py-14 text-center dark:border-white/10 dark:bg-white/[0.04] sm:px-12">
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
                  <ArrowUpLeftIcon />
                </WhatsAppButton>
                <Link href="/consultation" className={`${BTN_SECONDARY} w-full sm:w-auto`}>
                  احجز استشارة
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
