import type { Metadata } from "next";
import Link from "next/link";
import { fetchCategories, fetchPortfolio, fetchProducts } from "@/lib/data";
import { caseStudyForLink } from "@/lib/case-studies";
import { getSettings } from "@/lib/settings";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import BusinessPicker from "@/components/BusinessPicker";
import WhatsAppButton from "@/components/WhatsAppButton";
import { whatsappLink } from "@/lib/utils";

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

const STEPS = [
  {
    n: "1",
    title: "اختار المنتج",
    text: "تصفح المنتجات واختار اللي يناسب بيزنسك، وشوف السعر ومدة التسليم وكل التفاصيل قبل ما تطلب.",
  },
  {
    n: "2",
    title: "ادفع بإنستاباي أو فودافون كاش",
    text: "حوّل المبلغ بالطريقة اللي تريحك وارفع سكرين شوت التحويل — وهنأكد طلبك في أسرع وقت.",
  },
  {
    n: "3",
    title: "استلم شغلك",
    text: "المنتجات الفورية بتوصلك على طول، والخدمات بنسلّمها لك في المعاد المتفق عليه مع دعم كامل.",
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
    <div className="mb-12 text-center">
      <p className="text-sm font-bold text-primary dark:text-violet-300">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-extrabold text-ink dark:text-white sm:text-4xl">{title}</h2>
      {subtitle ? (
        <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-slate-500 dark:text-slate-400">{subtitle}</p>
      ) : null}
    </div>
  );
}

const BTN_PRIMARY =
  "inline-flex items-center justify-center rounded-full bg-primary px-7 py-3.5 font-bold text-white shadow-lg shadow-primary/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-dark";
const BTN_SECONDARY =
  "inline-flex items-center justify-center rounded-full border border-slate-300 px-7 py-3.5 font-bold text-ink transition-all duration-300 hover:-translate-y-0.5 hover:border-primary hover:text-primary dark:border-white/20 dark:text-white dark:hover:border-violet-300 dark:hover:text-violet-300";
const BTN_OUTLINE_LIGHT =
  "inline-flex items-center justify-center rounded-full border border-white/25 px-7 py-3.5 font-bold text-white transition-all duration-300 hover:-translate-y-0.5 hover:border-white/50 hover:bg-white/5";
const BTN_WHATSAPP =
  "inline-flex items-center justify-center rounded-full bg-[#25D366] px-7 py-3.5 font-bold text-white shadow-lg shadow-green-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:brightness-95";

export default async function HomePage() {
  const [settings, categories, products, portfolio] = await Promise.all([
    getSettings(),
    fetchCategories(),
    fetchProducts(),
    fetchPortfolio(),
  ]);
  const featured = products.filter((p) => p.is_featured).slice(0, 6);
  const latestWorks = [...portfolio].sort((a, b) => b.sort_order - a.sort_order).slice(0, 6);
  const wa = whatsappLink(settings.whatsapp_number, "أهلاً Pixo، عايز أستفسر عن منتجاتكم");

  const trustItems = [
    { value: String(portfolio.length), label: "عمل منشور" },
    { value: String(products.length), label: "منتج وخدمة" },
    { value: String(categories.length), label: "تصنيف" },
    { value: "✓", label: "دفع آمن — إنستاباي وفودافون كاش" },
  ];

  return (
    <div>
      {/* Main hero */}
      <section
        className="relative overflow-hidden text-center text-white"
        style={{ background: "radial-gradient(ellipse 80% 60% at 50% 0%, #3A1A6E 0%, #0B0716 70%)" }}
      >
        <div className="relative mx-auto max-w-4xl px-4 py-20 sm:px-6 sm:py-28">
          <Reveal>
            <span className="inline-block rounded-full border border-violet-300/40 bg-white/5 px-4 py-1.5 text-sm font-semibold text-violet-200">
              Pixo — حلول ديجيتال جاهزة
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.25] text-white sm:text-5xl lg:text-6xl">
              بيزنسك يستاهل يشتغل{" "}
              <span className="bg-gradient-to-l from-accent to-violet-300 bg-clip-text text-transparent">
                أذكى
              </span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-300 sm:text-xl">
              من أول موقعك الإلكتروني لحد فريق موظفين بالذكاء الاصطناعي، Pixo بتجهزلك كل اللي محتاجه عشان تدير وتكبر بيزنسك
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
              <a href="#business-picker" className={`${BTN_PRIMARY} w-full shadow-primary/40 sm:w-auto`}>
                اكتشف الحلول
              </a>
              <Link href="/demo" className={`${BTN_OUTLINE_LIGHT} w-full sm:w-auto`}>
                جرب قبل ما تشتري
              </Link>
              <WhatsAppButton
                href={whatsappLink(settings.whatsapp_number, "عايز استشارة مجانية من Pixo")}
                source="home-hero-consultation"
                className={`${BTN_WHATSAPP} w-full sm:w-auto`}
              >
                احصل على استشارة مجانية
              </WhatsAppButton>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Trust strip — أرقام حقيقية من بيانات الموقع نفسه، بتتحدث تلقائياً */}
      <section className="border-b border-slate-200/70 bg-white dark:border-white/10 dark:bg-night">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
          <Reveal>
            <div className="grid grid-cols-2 gap-y-8 text-center sm:grid-cols-4 sm:divide-x sm:divide-x-reverse sm:divide-slate-200/80 dark:sm:divide-white/10">
              {trustItems.map((item) => (
                <div key={item.label} className="px-4">
                  <p className="text-2xl font-extrabold text-ink dark:text-white sm:text-3xl">{item.value}</p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{item.label}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Business picker */}
      <section id="business-picker" className="scroll-mt-24 bg-white py-20 dark:bg-night sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader
            eyebrow="حلول على مقاسك"
            title="إيه نوع البيزنس بتاعك؟"
            subtitle="اختار نوع بيزنسك وهنعرض لك الخدمات المناسبة ليه بأسعارها الحقيقية، مع مثال من شغلنا لو متاح"
          />
          <Reveal>
            <BusinessPicker
              products={products}
              portfolio={portfolio}
              whatsappNumber={settings.whatsapp_number}
            />
          </Reveal>
        </div>
      </section>

      {/* PIXO AI Workforce */}
      <section
        className="relative overflow-hidden text-center text-white"
        style={{ background: "radial-gradient(ellipse 80% 60% at 50% 0%, #3A1A6E 0%, #0B0716 70%)" }}
      >
        <div className="relative mx-auto max-w-4xl px-4 pt-20 sm:px-6 sm:pt-24">
          <Reveal>
            <span
              dir="ltr"
              className="inline-block rounded-full border border-violet-300/40 bg-white/5 px-4 py-1.5 text-sm font-semibold text-violet-200"
            >
              PIXO AI Workforce
            </span>
            <h2 className="mt-6 text-4xl font-extrabold leading-[1.25] text-white sm:text-5xl">
              فريقك الجديد مش بشر
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-300 sm:text-xl">
              خمسة موظفين ذكاء اصطناعي شغالين ٢٤ ساعة.
              <br className="hidden sm:block" /> مبيتعبوش، ومبيطلبوش أجازة، وشغلهم كله قدامك في لوحة واحدة.
            </p>
            <p className="mt-8 text-2xl font-extrabold text-white sm:text-3xl">
              تركيب ١٢٬٠٠٠ جنيه، ودعم شهري ٥٠٠ جنيه
            </p>
            <p className="mt-2 text-sm text-slate-400">الدفع بعد التفعيل</p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/ai-workforce" className={`${BTN_PRIMARY} w-full shadow-primary/40 sm:w-auto`}>
                اكتشف فريقك الذكي
              </Link>
              <WhatsAppButton
                href={whatsappLink(settings.whatsapp_number, "عايز أعرف تفاصيل PIXO AI Workforce")}
                source="home-ai-workforce"
                className={`${BTN_OUTLINE_LIGHT} w-full sm:w-auto`}
              >
                اطلب عرض سعر
              </WhatsAppButton>
            </div>
          </Reveal>
        </div>
        <Reveal delay={120} className="relative mx-auto mt-12 max-w-5xl px-4 sm:mt-16 sm:px-6">
          <div className="max-h-[300px] overflow-hidden rounded-t-3xl shadow-[0_24px_80px_-24px_rgba(108,77,255,0.55)] ring-1 ring-white/10 sm:max-h-[520px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/pixo-dashboard-wide.png"
              alt="لوحة تحكم PIXO AI Workforce"
              className="w-full object-cover object-top"
              loading="lazy"
            />
          </div>
        </Reveal>
      </section>

      {/* Featured products */}
      <section className="bg-mist py-20 dark:bg-white/[0.03] sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader
            eyebrow="خدماتنا"
            title="منتجات وخدمات مختارة"
            subtitle="أكتر الحلول اللي عملاؤنا بيطلبوها — أسعار ثابتة وتسليم في معاد محدد"
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 80} className="h-full">
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link href="/products" className={BTN_SECONDARY}>
              شوف كل المنتجات
            </Link>
          </div>
        </div>
      </section>

      {/* Works */}
      {portfolio.length > 0 && (
        <section className="bg-white py-20 dark:bg-night sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeader
              eyebrow="سابقة أعمالنا"
              title="أحدث أعمالنا"
              subtitle={`${portfolio.length} مشروع منشور وشغال دلوقتي — ده أحدث شغلنا`}
            />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {latestWorks.map((w, i) => {
                const study = caseStudyForLink(w.link);
                const card = (
                  <div className="h-full overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_2px_20px_-6px_rgba(26,26,46,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_40px_-12px_rgba(108,77,255,0.25)] dark:border-white/10 dark:bg-white/5">
                    {w.image_url ? (
                      <div className="bg-mist dark:bg-white/5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={w.image_url} alt={w.title} className="aspect-[16/10] w-full object-cover" loading="lazy" />
                      </div>
                    ) : (
                      <div className="flex aspect-[16/10] w-full items-center justify-center bg-gradient-to-br from-primary to-accent text-5xl font-extrabold text-white">
                        {w.title.trim().charAt(0)}
                      </div>
                    )}
                    <div className="p-5">
                      <h3 className="text-lg font-bold text-ink dark:text-white">{w.title}</h3>
                      {w.category && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{w.category}</p>}
                      {study && (
                        <span className="mt-3 inline-block text-sm font-bold text-primary dark:text-violet-300">
                          شوف التفاصيل ←
                        </span>
                      )}
                    </div>
                  </div>
                );
                return (
                  <Reveal key={w.id} delay={(i % 3) * 80} className="h-full">
                    {study ? (
                      <Link href={`/works/${study.slug}`} className="block h-full">
                        {card}
                      </Link>
                    ) : (
                      <div className="h-full">{card}</div>
                    )}
                  </Reveal>
                );
              })}
            </div>
            <div className="mt-12 text-center">
              <Link href="/works" className={BTN_SECONDARY}>
                شوف كل الأعمال
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* How ordering works */}
      <section className="bg-mist py-20 dark:bg-white/[0.03] sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader eyebrow="خطوات بسيطة" title="إزاي تطلب؟" subtitle="3 خطوات بس وتستلم شغلك" />
          <div className="grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 80}>
                <div className="text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-light text-lg font-extrabold text-primary dark:bg-primary/20 dark:text-violet-300">
                    {s.n}
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-ink dark:text-white">{s.title}</h3>
                  <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                    {s.text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link href="/bundle" className={BTN_SECONDARY}>
              كوّن باقتك بنفسك
            </Link>
            <p className="mt-3 text-sm text-slate-400">اختار الخدمات اللي عايزها وشوف الإجمالي فوراً</p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white py-20 dark:bg-night sm:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <SectionHeader eyebrow="عندك سؤال؟" title="أسئلة شائعة" subtitle="كل اللي محتاج تعرفه قبل ما تطلب" />
          <Reveal>
            <div className="divide-y divide-slate-200/80 border-y border-slate-200/80 dark:divide-white/10 dark:border-white/10">
              {FAQ.map((item) => (
                <details key={item.q} className="group py-5">
                  <summary className="cursor-pointer list-none font-bold text-ink marker:hidden dark:text-white">
                    <span className="flex items-center justify-between gap-3">
                      {item.q}
                      <span className="shrink-0 text-xl font-normal text-primary transition-transform duration-300 group-open:rotate-45 dark:text-violet-300">
                        +
                      </span>
                    </span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-slate-500 dark:text-slate-400">{item.a}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-mist py-20 dark:bg-white/[0.03] sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <div
              className="overflow-hidden rounded-3xl px-6 py-14 text-center text-white shadow-[0_24px_64px_-24px_rgba(58,26,110,0.6)] sm:px-12 sm:py-16"
              style={{ background: "linear-gradient(135deg, #3A1A6E 0%, #1a1a2e 60%, #0B0716 100%)" }}
            >
              <h2 className="text-3xl font-extrabold sm:text-4xl">جاهز تكبّر بيزنسك؟</h2>
              <p className="mx-auto mt-3 max-w-xl leading-relaxed text-slate-300">
                اختار المنتج المناسب ليك دلوقتي، أو كلمنا واتساب وهنساعدك تختار الحل الصح لبيزنسك.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link href="/products" className={`${BTN_PRIMARY} w-full sm:w-auto`}>
                  تصفح المنتجات
                </Link>
                <WhatsAppButton href={wa} source="home-final-cta" className={`${BTN_WHATSAPP} w-full sm:w-auto`}>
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
