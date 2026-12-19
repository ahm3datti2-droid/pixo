import type { Metadata } from "next";
import { faqSchema, pageSeo } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import Link from "next/link";
import { fetchPortfolio, fetchProducts, fetchTestimonials } from "@/lib/data";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/utils";
import Reveal from "@/components/Reveal";
import WhatsAppButton from "@/components/WhatsAppButton";
import HomeHero from "@/components/HomeHero";
import ServicesGrid from "@/components/ServicesGrid";
import PricingSection from "@/components/PricingSection";
import AiWorkforceSection from "@/components/AiWorkforceSection";
import AffiliateSection from "@/components/AffiliateSection";
import { GlassIcon, Icon, type IconName } from "@/components/Icons";
import { christmasIsActive } from "@/lib/christmas";

export const revalidate = 300;

export const metadata: Metadata = {
  ...pageSeo("/", {
    title: "شركة تصميم مواقع ومتاجر إلكترونية في مصر",
    description:
      "Pixo شركة تصميم وبرمجة مواقع في مصر لأصحاب النشاطات: تصميم متجر إلكتروني بطلب على واتساب، تصميم موقع لشركة، منيو إلكتروني للمطاعم، وهوية بصرية، بأسعار واضحة بالجنيه وتسليم في معاد محدد.",
    keywords: ["شركة تصميم مواقع في مصر", "تصميم متجر إلكتروني", "شركة برمجة مواقع في مصر", "تصميم مواقع بأسعار مناسبة"],
  }),
  title: { absolute: "شركة تصميم مواقع ومتاجر إلكترونية في مصر | Pixo" },
};

/**
 * ترتيب الرئيسية: هيرو، شريط الكريسماس، الخدمات اللي بنقدمها، أعمالنا، الباقات والأسعار،
 * تجربة المتجر، الذكاء الاصطناعي، لماذا Pixo، مراحل التنفيذ، آراء
 * العملاء لو موجودة فعلا، الأسئلة الشائعة، ودعوة أخيرة للبدء.
 * كل الأسعار من الكتالوج، ومفيش شبكات منتجات أو أعمال مكررة.
 */

const WHY_PIXO: { icon: IconName; title: string; desc: string }[] = [
  {
    icon: "shield",
    title: "أسعار واضحة قبل التنفيذ",
    desc: "بتعرف هتدفع كام وهتستلم إيه بالظبط قبل ما نبدأ، من غير مفاجآت في النص.",
  },
  {
    icon: "clock",
    title: "مواعيد تسليم محددة",
    desc: "مدة التسليم مكتوبة ومتفق عليها من الأول، وبنتابع معاك لحد الاستلام.",
  },
  {
    icon: "message",
    title: "دعم فني مباشر",
    desc: "بتكلمنا على واتساب وبتاخد رد من فريق التنفيذ نفسه، مش من وسيط.",
  },
  {
    icon: "phone",
    title: "متوافق مع الموبايل",
    desc: "شغلك بيظهر وبيشتغل على الموبايل والكمبيوتر بنفس الجودة والسرعة.",
  },
];

const PROCESS: { title: string; desc: string }[] = [
  {
    title: "بنفهم بيزنسك",
    desc: "بنبدأ بمكالمة أو رسالة واتساب نفهم فيها نشاطك وعميلك واللي ناقصك فعلا.",
  },
  {
    title: "خطة وسعر واضح",
    desc: "بتستلم خطة محددة بسعر واضح ومدة تسليم مكتوبة قبل ما تدفع.",
  },
  {
    title: "تنفيذ ومتابعة",
    desc: "بننفذ خطوة بخطوة وبنبعت لك تحديثات على واتساب وانت شايف شغلك بيتبني.",
  },
  {
    title: "تسليم ودعم",
    desc: "بنسلمك في المعاد المتفق عليه، وبنفضل جنبك بدعم مباشر بعد التسليم.",
  },
];

const FAQ = [
  {
    q: "إزاي أبدأ مشروعي مع Pixo؟",
    a: "اضغط «ابدأ مشروعك» واملى بياناتك في صفحة الاستشارة، أو كلمنا واتساب مباشرة. هنفهم نشاطك ونقترح عليك الخدمة أو الباقة المناسبة قبل أي دفع.",
  },
  {
    q: "إيه طرق الدفع المتاحة؟",
    a: "الدفع بوسائل دفع محلية، وبيانات الدفع بتظهر لك في صفحة الطلب. بعد التحويل بترفع صورة الإيصال عشان نأكد طلبك ونبدأ التنفيذ.",
  },
  {
    q: "هستلم شغلي إمتى؟",
    a: "مدة التسليم مكتوبة في صفحة كل خدمة وباقة، وبنتفق عليها معاك قبل ما نبدأ. ولو مشروعك محتاج نطاق خاص، بنحدد المدة في عرض السعر.",
  },
  {
    q: "أقدر أعدل على شغلي بعد التسليم؟",
    a: "أيوه، كل خدمة بتشمل تعديلات موضحة في تفاصيلها. ولو احتجت تعديل إضافي بعد كده، بنتفق عليه معاك قبل التنفيذ.",
  },
  {
    q: "ميزانية الإعلانات مشمولة في باقات التسويق؟",
    a: "لا، سعر باقة التسويق مقابل الإدارة والمحتوى وإدارة الحملات، وميزانية الإعلانات بتتدفع للمنصة الإعلانية مباشرة حسب الميزانية اللي تختارها.",
  },
  {
    q: "سياسة الاسترجاع إيه؟",
    a: "المنتجات الرقمية الفورية غير قابلة للاسترجاع بعد إرسال رابط التحميل، والخدمات غير قابلة للاسترجاع بعد بدء التنفيذ. التفاصيل كاملة في صفحة سياسة الاسترجاع.",
  },
];

function SectionBadge({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white px-3.5 py-1.5 text-[13px] font-bold text-primary dark:border-white/15 dark:bg-white/5 dark:text-violet-200">
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[2px] bg-accent" />
      {children}
    </span>
  );
}

export default async function HomePage() {
  const [settings, products, portfolio, testimonials] = await Promise.all([
    getSettings(),
    fetchProducts(),
    fetchPortfolio(),
    fetchTestimonials(),
  ]);

  const clientWorks = portfolio.filter((work) => work.image_url).slice(0, 4);
  const aiProduct = products.find((product) => product.slug === "pixo-ai-workforce");
  const storeProduct = products.find(
    (product) => product.slug === "متجر-إلكتروني-بطلب-على-واتساب"
  );
  const whatsappHref = whatsappLink(settings.whatsapp_number, "عايز أبدأ مشروعي مع Pixo");

  return (
    <>
      <JsonLd data={faqSchema(FAQ)} />
      <HomeHero />

      {/* شريط خدمات متحرك */}
      <div className="marquee-paused overflow-hidden border-y border-white/10 bg-[#0a071e] py-3.5" dir="rtl">
        <div className="animate-marquee marquee-fast flex w-max items-center gap-8 pe-8">
          {[0, 1].map((copy) => (
            <div key={copy} aria-hidden={copy === 1} className="flex items-center gap-8">
              {["متاجر إلكترونية", "مواقع شركات", "منيو QR", "أنظمة حجز", "موظفي ذكاء اصطناعي", "هوية بصرية", "إدارة صفحات", "أنظمة إدارة"].map((name) => (
                <span key={name} className="flex items-center gap-8 whitespace-nowrap text-sm font-extrabold text-violet-200/90">
                  {name}
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[2px] bg-accent" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {christmasIsActive() ? (
        <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-gradient-to-l from-primary to-royal px-6 py-5 text-white shadow-md shadow-primary/30">
            <p className="flex items-center gap-2 text-lg font-extrabold sm:text-xl">
              <Icon name="gift" className="h-6 w-6" />
              عروض الكريسماس وصلت، ابدأ السنة الجديدة بطلّة تليق بشغلك
            </p>
            <Link
              href="/christmas"
              className="rounded-full bg-white px-6 py-2.5 font-extrabold text-primary shadow"
            >
              شوف العروض
            </Link>
          </div>
        </section>
      ) : null}

      <ServicesGrid products={products} />

      {/* مشاريع عملائنا */}
      {clientWorks.length > 0 ? (
        <section id="works" className="bg-white py-12 dark:bg-plum sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <SectionBadge>أعمالنا</SectionBadge>
                <h2 className="mt-4 text-balance font-heading text-[28px] font-black leading-[1.35] text-ink dark:text-white sm:text-4xl sm:leading-[1.3]">
                  شغل حقيقي شغال دلوقتي
                </h2>
                <p className="mt-3 text-[15px] leading-[1.9] text-secondary dark:text-slate-300 sm:text-base">
                  نماذج من المواقع والمتاجر والأنظمة اللي سلمناها، وكل مشروع تقدر تفتحه وتشوفه بنفسك.
                </p>
              </div>
              <Link
                href="/works"
                className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-white px-5 py-2.5 text-sm font-extrabold text-primary transition-colors duration-200 hover:bg-primary-light/70 dark:border-white/20 dark:bg-white/5 dark:text-violet-200 dark:hover:bg-white/10"
              >
                شوف كل أعمالنا
                <Icon name="arrow-left" className="h-4 w-4" />
              </Link>
            </Reveal>

            <div className="mt-8 grid grid-cols-1 gap-4 min-[520px]:grid-cols-2 lg:grid-cols-4 sm:mt-10 sm:gap-5">
              {clientWorks.map((work) => {
                const card = (
                  <>
                    <span className="block overflow-hidden rounded-t-[24px] bg-night">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={work.image_url}
                        alt={work.title}
                        width={640}
                        height={400}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[16/10] w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.06]"
                      />
                    </span>
                    <span className="block p-4">
                      <span className="block font-heading text-[15px] font-extrabold leading-snug text-ink dark:text-white">
                        {work.title}
                      </span>
                      {work.category ? (
                        <span className="mt-1 block text-[13px] leading-[1.8] text-secondary dark:text-slate-300">
                          {work.category}
                        </span>
                      ) : null}
                    </span>
                  </>
                );
                const className =
                  "glass-card agency-card group block overflow-hidden rounded-[24px]";
                return work.link ? (
                  <a
                    key={work.id}
                    href={work.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={className}
                  >
                    {card}
                  </a>
                ) : (
                  <Link key={work.id} href="/works" className={className}>
                    {card}
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      <PricingSection products={products} />

      {/* تجربة متجر مباشرة */}
      <section className="bg-mist py-12 dark:bg-night sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal className="relative overflow-hidden rounded-[28px] bg-gradient-to-l from-royal via-plum to-abyss px-5 py-9 text-white sm:px-10 sm:py-12">
            <div aria-hidden="true" className="pixel-pattern pointer-events-none absolute inset-0" />
            <div className="relative flex flex-col items-start gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[13px] font-bold text-violet-100">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[2px] bg-accent" />
                  تجربة مباشرة
                </span>
                <h2 className="mt-4 text-balance font-heading text-[26px] font-black leading-[1.4] text-white sm:text-4xl sm:leading-[1.3]">
                  جرّب بنفسك قبل ما تدفع
                </h2>
                <p className="mt-3 text-[15px] leading-[1.9] text-violet-100/90 sm:text-base">
                  ادخل على متجر تجريبي شغال، تصفح المنتجات وجرّب خطوات الطلب بنفسك
                  عشان تشوف عميلك هيشوف إيه بالظبط.
                </p>
              </div>

              <div aria-hidden="true" className="relative mx-auto hidden w-[210px] shrink-0 rotate-[-4deg] rounded-[32px] border border-white/25 bg-[#0a071e]/80 p-3 shadow-2xl shadow-black/50 backdrop-blur-md min-[520px]:block">
                <div className="rounded-[24px] bg-gradient-to-b from-royal to-abyss p-4">
                  <p className="text-center text-[13px] font-black text-white">متجر تجريبي</p>
                  <div className="mt-3 flex flex-col gap-2">
                    {["منتج تجريبي", "منتج تجريبي", "منتج تجريبي"].map((label, i) => (
                      <div key={i} className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2.5">
                        <span className="h-7 w-7 shrink-0 rounded-lg bg-gradient-to-br from-primary to-accent" />
                        <span className="text-[11px] font-bold text-violet-100">{label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 rounded-xl bg-white py-2 text-center text-[12px] font-extrabold text-royal">
                    اطلب على واتساب
                  </div>
                </div>
              </div>
              <Link
                href="/demo"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-[15px] font-extrabold text-royal shadow-lg shadow-black/25 transition-transform duration-300 motion-safe:hover:-translate-y-0.5 sm:text-base"
              >
                <Icon name="store" className="h-5 w-5" />
                ادخل التجربة
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <AiWorkforceSection
        setupPrice={aiProduct && aiProduct.price > 0 ? aiProduct.price : null}
        monthlyFee={aiProduct?.details?.monthly_fee ?? null}
        whatsappHref={whatsappHref}
      />

      {/* لماذا Pixo */}
      <section className="bg-white py-12 dark:bg-plum sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal className="mx-auto max-w-2xl text-center">
            <SectionBadge>لماذا Pixo</SectionBadge>
            <h2 className="mt-4 text-balance font-heading text-[28px] font-black leading-[1.35] text-ink dark:text-white sm:text-4xl sm:leading-[1.3]">
              بنشتغل بوضوح من أول رسالة
            </h2>
          </Reveal>
          <div className="mt-9 grid grid-cols-1 gap-3.5 min-[520px]:grid-cols-2 lg:grid-cols-4 sm:mt-12 sm:gap-5">
            {WHY_PIXO.map((item) => (
              <article key={item.title} className="glass-card agency-card rounded-[24px] p-5">
                <GlassIcon name={item.icon} className="h-12 w-12 rounded-2xl" iconClassName="h-6 w-6" />
                <h3 className="mt-4 font-heading text-lg font-extrabold leading-snug text-ink dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-[1.85] text-secondary dark:text-slate-300">
                  {item.desc}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* مراحل التنفيذ */}
      <section className="relative overflow-hidden bg-mist py-12 dark:bg-night sm:py-20">
        <div aria-hidden="true" className="pixel-pattern pointer-events-none absolute inset-x-0 top-0 h-56 opacity-60" />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal className="mx-auto max-w-2xl text-center">
            <SectionBadge>مراحل التنفيذ</SectionBadge>
            <h2 className="mt-4 text-balance font-heading text-[28px] font-black leading-[1.35] text-ink dark:text-white sm:text-4xl sm:leading-[1.3]">
              من أول رسالة لحد التسليم
            </h2>
          </Reveal>
          <ol className="mt-9 grid grid-cols-1 gap-3.5 min-[520px]:grid-cols-2 lg:grid-cols-4 sm:mt-12 sm:gap-5">
            {PROCESS.map((step, index) => (
              <li key={step.title} className="glass-card agency-card relative rounded-[24px] p-5 pt-6">
                <span className="glass-icon flex h-11 w-11 items-center justify-center rounded-2xl font-heading text-lg font-black text-primary dark:text-violet-200">
                  {index + 1}
                </span>
                <h3 className="mt-4 font-heading text-lg font-extrabold leading-snug text-ink dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-[1.85] text-secondary dark:text-slate-300">
                  {step.desc}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* آراء العملاء: تظهر فقط لو فيه آراء حقيقية في قاعدة البيانات */}
      {testimonials.length > 0 ? (
        <section className="bg-white py-12 dark:bg-plum sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal className="mx-auto max-w-2xl text-center">
              <SectionBadge>آراء عملائنا</SectionBadge>
              <h2 className="mt-4 text-balance font-heading text-[28px] font-black leading-[1.35] text-ink dark:text-white sm:text-4xl sm:leading-[1.3]">
                عملاؤنا بيقولوا إيه
              </h2>
            </Reveal>
            <div className="mt-9 grid grid-cols-1 gap-3.5 min-[640px]:grid-cols-2 lg:grid-cols-3 sm:mt-12 sm:gap-5">
              {testimonials.slice(0, 6).map((testimonial) => (
                <figure key={testimonial.id} className="glass-card flex flex-col rounded-[24px] p-5">
                  <span
                    className="flex gap-0.5 text-accent"
                    aria-label={`التقييم ${Math.min(5, Math.max(1, Math.round(testimonial.rating)))} من 5`}
                  >
                    {Array.from({
                      length: Math.min(5, Math.max(1, Math.round(testimonial.rating))),
                    }).map((_, starIndex) => (
                      <Icon key={starIndex} name="star" className="h-4 w-4" />
                    ))}
                  </span>
                  <blockquote className="mt-3 flex-1 text-[15px] leading-[1.9] text-ink dark:text-slate-100">
                    {testimonial.text}
                  </blockquote>
                  <figcaption className="mt-4 border-t border-primary/10 pt-3 dark:border-white/10">
                    <span className="block text-sm font-extrabold text-ink dark:text-white">
                      {testimonial.name}
                    </span>
                    {testimonial.role ? (
                      <span className="mt-0.5 block text-[13px] text-secondary dark:text-slate-300">
                        {testimonial.role}
                      </span>
                    ) : null}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* التسويق بالعمولة */}
      <AffiliateSection
        storePrice={storeProduct && storeProduct.price > 0 ? storeProduct.price : null}
      />

      {/* الأسئلة الشائعة */}
      <section className="bg-mist py-12 dark:bg-night sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <Reveal className="text-center">
            <SectionBadge>الأسئلة الشائعة</SectionBadge>
            <h2 className="mt-4 text-balance font-heading text-[28px] font-black leading-[1.35] text-ink dark:text-white sm:text-4xl sm:leading-[1.3]">
              أسئلة بتتكرر علينا
            </h2>
          </Reveal>
          <div className="mt-8 flex flex-col gap-3 sm:mt-10">
            {FAQ.map((item) => (
              <details key={item.q} className="glass-card group rounded-[20px] px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-heading text-[15px] font-extrabold leading-snug text-ink dark:text-white sm:text-base [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <Icon
                    name="chevron-down"
                    className="h-5 w-5 shrink-0 text-primary transition-transform duration-200 group-open:rotate-180 dark:text-violet-300"
                  />
                </summary>
                <p className="mt-2.5 text-sm leading-[1.9] text-secondary dark:text-slate-300">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* دعوة أخيرة */}
      <section className="relative overflow-hidden bg-gradient-to-b from-royal via-plum to-abyss py-14 text-white sm:py-20">
        <div aria-hidden="true" className="pixel-pattern pointer-events-none absolute inset-0" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 start-[-10%] h-72 w-72 rounded-full bg-primary/40 blur-3xl"
        />
        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
          <Reveal>
            <h2 className="text-balance font-heading text-[30px] font-black leading-[1.35] text-white sm:text-5xl sm:leading-[1.3]">
              جاهز تبدأ مشروعك؟
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[15px] leading-[1.9] text-violet-100/90 sm:text-lg">
              كلمنا النهاردة، وهنقترح عليك أنسب خدمة أو باقة لنشاطك بسعر واضح ومدة تسليم محددة.
            </p>
            <div className="mt-8 flex flex-col items-stretch justify-center gap-3 min-[420px]:flex-row">
              <Link
                href="/consultation"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-l from-primary to-royal px-7 py-3.5 text-[15px] font-extrabold text-white shadow-lg shadow-primary/40 ring-1 ring-white/25 transition-transform duration-300 motion-safe:hover:-translate-y-0.5 sm:text-base"
              >
                ابدأ مشروعك الآن
                <Icon name="arrow-left" className="h-[18px] w-[18px]" />
              </Link>
              <WhatsAppButton
                href={whatsappHref}
                source="home-final-cta"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-7 py-3.5 text-[15px] font-extrabold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] transition-colors duration-200 hover:bg-white/15 sm:text-base"
              >
                <Icon name="whatsapp" className="h-5 w-5" />
                تواصل واتساب
              </WhatsAppButton>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
