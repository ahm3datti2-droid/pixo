import type { Metadata } from "next";
import Link from "next/link";
import { fetchCategories, fetchPortfolio, fetchProducts, fetchTestimonials } from "@/lib/data";
import { caseStudyForLink } from "@/lib/case-studies";
import { ARTICLES, formatArticleDate } from "@/lib/articles";
import { getSettings } from "@/lib/settings";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import { formatPrice, whatsappLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

const CATEGORY_ICONS: Record<string, string> = {
  "أنظمة ومواقع جاهزة": "🌐",
  "باقات تسويق": "📣",
  "تصميم وموشن جرافيك": "🎨",
  "قوالب للتحميل": "📥",
  "اشتراكات شهرية": "🔁",
  "زوّد تفاعل صفحتك": "📈",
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

export default async function HomePage() {
  const [settings, categories, products, portfolio, testimonials] = await Promise.all([
    getSettings(),
    fetchCategories(),
    fetchProducts(),
    fetchPortfolio(),
    fetchTestimonials(),
  ]);
  const featured = products.filter((p) => p.is_featured).slice(0, 6);
  const wa = whatsappLink(settings.whatsapp_number, "أهلاً Pixo، عايز أستفسر عن منتجاتكم");

  return (
    <div>
      {/* PIXO AI Workforce hero */}
      <section
        className="relative overflow-hidden text-center text-white"
        style={{ background: "radial-gradient(ellipse 80% 60% at 50% 0%, #3A1A6E 0%, #0B0716 70%)" }}
      >
        <div className="relative mx-auto max-w-4xl px-4 pt-14 sm:px-6 sm:pt-20">
          <Reveal>
            <span
              dir="ltr"
              className="inline-block rounded-full border border-violet-300/50 bg-white/5 px-4 py-1.5 text-sm font-semibold text-violet-200"
            >
              PIXO AI Workforce
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.25] text-white sm:text-5xl lg:text-6xl">
              فريقك الجديد مش بشر
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-300 sm:text-xl">
              خمسة موظفين ذكاء اصطناعي شغالين ٢٤ ساعة.
              <br className="hidden sm:block" /> مبيتعبوش، ومبيطلبوش أجازة، وشغلهم كله قدامك في لوحة واحدة.
            </p>
            <p className="mt-7 text-2xl font-extrabold text-white sm:text-3xl">
              تركيب ١٢٬٠٠٠ جنيه، ودعم شهري ٥٠٠ جنيه
            </p>
            <p className="mt-2 text-sm text-slate-400">الدفع بعد التفعيل</p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href="https://wa.me/201117543009?text=%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B9%D8%B1%D9%81%20%D8%AA%D9%81%D8%A7%D8%B5%D9%8A%D9%84%20PIXO%20AI%20Workforce"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full rounded-full bg-gradient-to-l from-primary to-violet-500 px-8 py-4 text-center font-bold text-white shadow-[0_14px_36px_-10px_rgba(108,77,255,0.7)] transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 sm:w-auto"
              >
                اطلب عرض سعر
              </a>
              <Link
                href="/products"
                className="w-full rounded-full border border-white/25 bg-white/5 px-8 py-4 text-center font-bold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/10 sm:w-auto"
              >
                شوف باقي الحلول
              </Link>
            </div>
          </Reveal>
        </div>
        <Reveal delay={120} className="relative mx-auto mt-10 max-w-6xl px-4 sm:mt-14 sm:px-6">
          <div className="max-h-[300px] overflow-hidden rounded-t-2xl shadow-[0_20px_80px_-20px_rgba(108,77,255,0.55)] ring-1 ring-white/10 sm:max-h-[520px] sm:rounded-t-3xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/pixo-dashboard-wide.png"
              alt="لوحة تحكم PIXO AI Workforce"
              className="w-full object-cover object-top"
              loading="eager"
            />
          </div>
        </Reveal>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-ink dark:text-white sm:text-3xl">تصفح حسب التصنيف</h2>
            <p className="mt-1 text-slate-500 dark:text-slate-400">اختار التصنيف اللي يناسب احتياجك</p>
          </div>
          <Link href="/products" className="hidden font-bold text-primary hover:underline dark:text-accent sm:block">
            عرض الكل ←
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categories
            .filter((cat) => !cat.parent_id)
            .map((cat, i) => {
              const childIds = categories.filter((c) => c.parent_id === cat.id);
              const ids = new Set([cat.id, ...childIds.map((c) => c.id)]);
              const names = new Set([cat.name, ...childIds.map((c) => c.name)]);
              const count = products.filter((p) => (p.category_id != null && ids.has(p.category_id)) || (p.category_name != null && names.has(p.category_name))).length;
              return (
              <Reveal key={cat.id} delay={i * 60} className="h-full">
              <Link
                href={`/products?category=${encodeURIComponent(cat.slug)}`}
                className="group block h-full rounded-3xl border border-slate-100/80 bg-white p-5 shadow-[0_10px_40px_-12px_rgba(108,77,255,0.18)] transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-[0_20px_50px_-12px_rgba(108,77,255,0.28)] dark:border-white/10 dark:bg-white/5 dark:shadow-[0_10px_40px_-12px_rgba(0,0,0,0.55)]"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-light text-2xl transition-all duration-300 group-hover:scale-110 dark:bg-primary/25">
                  {CATEGORY_ICONS[cat.name] ?? "✦"}
                </div>
                <h3 className="mt-3 font-bold leading-snug text-ink dark:text-white">{cat.name}</h3>
                <p className="mt-1 text-xs text-slate-400">{count} منتج</p>
              </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Featured products */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-ink dark:text-white sm:text-3xl">منتجات مميزة</h2>
            <p className="mt-1 text-slate-500 dark:text-slate-400">أكتر الحلول اللي عملاؤنا بيطلبوها</p>
          </div>
          <Link href="/products" className="hidden font-bold text-primary hover:underline dark:text-accent sm:block">
            عرض كل المنتجات ←
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p, i) => (
            <Reveal key={p.id} delay={(i % 3) * 80} className="h-full">
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* How to order */}
      <section className="bg-white py-16 dark:bg-white/5 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-extrabold text-ink dark:text-white sm:text-3xl">إزاي تطلب؟</h2>
          <p className="mt-2 text-center text-slate-500 dark:text-slate-400">3 خطوات بس وتستلم شغلك</p>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 80} className="h-full">
                <div className="relative h-full rounded-3xl border border-slate-100/80 bg-mist p-6 text-center shadow-[0_10px_40px_-12px_rgba(108,77,255,0.18)] transition-all duration-300 hover:-translate-y-1 dark:border-white/10 dark:bg-white/5 dark:shadow-[0_10px_40px_-12px_rgba(0,0,0,0.55)]">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary text-2xl font-extrabold text-white shadow-lg shadow-primary/30">
                    {s.n}
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-ink dark:text-white">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link
              href="/bundle"
              className="inline-block rounded-full bg-primary px-8 py-3.5 font-bold text-white shadow-lg shadow-primary/30 transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-dark"
            >
              كوّن باقتك بنفسك ←
            </Link>
            <p className="mt-2 text-sm text-slate-400">اختار الخدمات اللي عايزها وشوف الإجمالي فوراً</p>
          </div>
        </div>
      </section>

      {/* Trust strip — أرقام حقيقية من بيانات الموقع نفسه، بتتحدث تلقائياً */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <Reveal>
        <div className="grid grid-cols-2 gap-3 rounded-3xl bg-night p-6 text-center text-white shadow-[0_18px_44px_-16px_rgba(11,11,20,0.55)] sm:grid-cols-4">
          <div>
            <p className="text-3xl font-extrabold text-amber-400">{portfolio.length}</p>
            <p className="mt-1 text-sm font-bold text-white/80">عمل منشور</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-amber-400">{products.length}</p>
            <p className="mt-1 text-sm font-bold text-white/80">منتج وخدمة</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-amber-400">{categories.length}</p>
            <p className="mt-1 text-sm font-bold text-white/80">تصنيف</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-amber-400">✓</p>
            <p className="mt-1 text-sm font-bold text-white/80">دفع آمن — إنستاباي وفودافون كاش</p>
          </div>
        </div>
        </Reveal>
      </section>

      {/* Live demo */}
      <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6">
        <Reveal>
        <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-primary/20 bg-primary-light/60 p-6 text-center shadow-[0_10px_40px_-12px_rgba(108,77,255,0.18)] sm:flex-row sm:text-right dark:border-primary/30 dark:bg-primary/10">
          <div>
            <h2 className="text-xl font-extrabold text-ink dark:text-white">جرّب بنفسك قبل ما تطلب</h2>
            <p className="mt-1 text-slate-500 dark:text-slate-400">متجر تجريبي ومنيو QR تجريبي — شوف شكل شغلك هيبقى عامل إزاي.</p>
          </div>
          <Link
            href="/demo"
            className="shrink-0 rounded-full bg-primary px-7 py-3.5 font-bold text-white shadow-lg shadow-primary/30 transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-dark"
          >
            افتح الديمو ←
          </Link>
        </div>
        </Reveal>
      </section>

      {/* Portfolio */}
      {portfolio.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-ink dark:text-white sm:text-3xl">من أعمالنا</h2>
              <p className="mt-1 text-slate-500 dark:text-slate-400">{portfolio.length} مشروع منشور وشغال دلوقتي — ده أحدث شغلنا</p>
            </div>
            <Link href="/works" className="hidden font-bold text-primary hover:underline dark:text-accent sm:block">
              عرض كل الأعمال ←
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[...portfolio].sort((a, b) => b.sort_order - a.sort_order).slice(0, 6).map((w, i) => {
              const study = caseStudyForLink(w.link);
              const card = (
                <div className="h-full overflow-hidden rounded-3xl border border-slate-100/80 bg-white shadow-[0_10px_40px_-12px_rgba(108,77,255,0.18)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_50px_-12px_rgba(108,77,255,0.28)] dark:border-white/10 dark:bg-white/5 dark:shadow-[0_10px_40px_-12px_rgba(0,0,0,0.55)]">
                  {w.image_url ? (
                    <div className="bg-gradient-to-br from-primary-light to-mist dark:from-white/10 dark:to-white/5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={w.image_url} alt={w.title} className="aspect-[16/10] w-full object-cover" loading="lazy" />
                    </div>
                  ) : (
                    <div className="flex aspect-[16/10] w-full items-center justify-center bg-gradient-to-br from-primary to-accent text-5xl font-extrabold text-white">
                      {w.title.trim().charAt(0)}
                    </div>
                  )}
                  <div className="p-5">
                    <h3 className="font-bold text-ink dark:text-white">{w.title}</h3>
                    {w.category && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{w.category}</p>}
                    {study && (
                      <span className="mt-3 inline-block text-sm font-bold text-primary dark:text-accent">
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
        </section>
      )}

      {/* Testimonials — بتظهر بس لو فيه آراء حقيقية متسجلة */}
      {testimonials.length > 0 && (
        <section className="bg-white py-16 dark:bg-white/5 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <h2 className="text-center text-2xl font-extrabold text-ink dark:text-white sm:text-3xl">قالوا عنا</h2>
            <p className="mt-2 text-center text-slate-500 dark:text-slate-400">آراء حقيقية من عملائنا بعد التسليم</p>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {testimonials.map((t, i) => (
                <Reveal key={t.id} delay={(i % 3) * 80} className="h-full">
                <figure className="h-full rounded-3xl border border-slate-100/80 bg-mist p-6 shadow-[0_10px_40px_-12px_rgba(108,77,255,0.18)] transition-all duration-300 hover:-translate-y-1 dark:border-white/10 dark:bg-white/5 dark:shadow-[0_10px_40px_-12px_rgba(0,0,0,0.55)]">
                  <div className="text-amber-400" aria-label={`تقييم ${t.rating} من 5`}>
                    {"★".repeat(Math.max(1, Math.min(5, t.rating)))}
                    {"☆".repeat(5 - Math.max(1, Math.min(5, t.rating)))}
                  </div>
                  <blockquote className="mt-3 leading-relaxed text-slate-600 dark:text-slate-300">“{t.text}”</blockquote>
                  <figcaption className="mt-4 font-bold text-ink dark:text-white">
                    {t.name}
                    {t.role ? <span className="block text-sm font-normal text-slate-400">{t.role}</span> : null}
                  </figcaption>
                </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Blog */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-ink dark:text-white sm:text-3xl">من المدونة</h2>
            <p className="mt-1 text-slate-500 dark:text-slate-400">نصايح عملية تفيد بيزنسك</p>
          </div>
          <Link href="/blog" className="hidden font-bold text-primary hover:underline dark:text-accent sm:block">
            عرض كل المقالات ←
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ARTICLES.slice(0, 3).map((a, i) => (
            <Reveal key={a.slug} delay={(i % 3) * 80} className="h-full">
            <Link
              href={`/blog/${encodeURIComponent(a.slug)}`}
              className="group block h-full overflow-hidden rounded-3xl border border-slate-100/80 bg-white shadow-[0_10px_40px_-12px_rgba(108,77,255,0.18)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_50px_-12px_rgba(108,77,255,0.28)] dark:border-white/10 dark:bg-white/5 dark:shadow-[0_10px_40px_-12px_rgba(0,0,0,0.55)]"
            >
              <div className="flex aspect-[16/9] items-center justify-center bg-gradient-to-bl from-primary via-[#5a3df0] to-[#2b1a7a] text-6xl">
                {a.emoji}
              </div>
              <div className="p-5">
                <div className="flex items-center gap-2 text-xs font-bold">
                  <span className="rounded-full bg-primary-light px-3 py-1 text-primary dark:bg-primary/20 dark:text-violet-300">
                    {a.category}
                  </span>
                  <span className="text-slate-400">
                    {formatArticleDate(a.date)} • {a.readingMinutes} دقايق قراءة
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-extrabold leading-snug text-ink group-hover:text-primary dark:text-white dark:group-hover:text-accent">
                  {a.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{a.description}</p>
              </div>
            </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20">
        <h2 className="text-center text-2xl font-extrabold text-ink dark:text-white sm:text-3xl">أسئلة شائعة</h2>
        <p className="mt-2 text-center text-slate-500 dark:text-slate-400">كل اللي محتاج تعرفه قبل ما تطلب</p>
        <div className="mt-8 space-y-3">
          {FAQ.map((item, i) => (
            <Reveal key={item.q} delay={i * 50}>
            <details className="group rounded-2xl border border-slate-100/80 bg-white p-5 shadow-[0_10px_40px_-12px_rgba(108,77,255,0.18)] transition-all duration-300 open:border-primary/30 dark:border-white/10 dark:bg-white/5 dark:shadow-[0_10px_40px_-12px_rgba(0,0,0,0.55)]">
              <summary className="cursor-pointer list-none font-bold text-ink marker:hidden dark:text-white">
                <span className="flex items-center justify-between gap-3">
                  {item.q}
                  <span className="text-primary transition-all duration-300 group-open:rotate-45 dark:text-accent">+</span>
                </span>
              </summary>
              <p className="mt-3 leading-relaxed text-slate-500 dark:text-slate-400">{item.a}</p>
            </details>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20">
        <Reveal>
        <div className="overflow-hidden rounded-[2rem] bg-gradient-to-l from-primary to-[#2b1a7a] p-8 text-center text-white shadow-[0_24px_56px_-20px_rgba(108,77,255,0.55)] sm:p-12">
          <h2 className="text-2xl font-extrabold sm:text-3xl">جاهز تكبّر بيزنسك؟</h2>
          <p className="mx-auto mt-3 max-w-xl leading-relaxed text-white/85">
            اختار المنتج المناسب ليك دلوقتي، أو كلمنا واتساب وهنساعدك تختار الحل الصح لبيزنسك.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/products" className="rounded-full bg-accent px-7 py-3.5 font-bold text-night shadow-[0_14px_36px_-10px_rgba(0,209,255,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:brightness-95">
              تصفح المنتجات
            </Link>
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-white px-7 py-3.5 font-bold text-primary transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/90"
            >
              كلمنا واتساب
            </a>
          </div>
        </div>
        </Reveal>
      </section>
    </div>
  );
}
