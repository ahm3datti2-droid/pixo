import { cache } from "react";
import type { Metadata } from "next";
import { pageSeo } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { fetchProductBySlug } from "@/lib/data";
import { formatPrice, whatsappLink } from "@/lib/utils";
import Reveal from "@/components/Reveal";
import WhatsAppButton from "@/components/WhatsAppButton";
import AiWorkforceDemo from "@/components/AiWorkforceDemo";
import SavingsCalculator from "@/components/SavingsCalculator";

export const dynamic = "force-dynamic";

/* السعر والدعم الشهري من منتج الكتالوج pixo-ai-workforce.
   الأرقام اللي تحت دي fallback بس لو المنتج مش موجود في الكتالوج. */
const AI_WORKFORCE_SLUG = "pixo-ai-workforce";
const FALLBACK_AI_PRICE = 12000;
const FALLBACK_AI_MONTHLY_FEE = 500;

/* cache عشان generateMetadata والصفحة يشاركوا نفس الجلبة في الطلب الواحد */
const getAiPricing = cache(async (): Promise<{ price: number; monthlyFee: number }> => {
  const product = await fetchProductBySlug(AI_WORKFORCE_SLUG);
  const fee = (product?.details as { monthly_fee?: unknown } | null | undefined)?.monthly_fee;
  return {
    price: product && product.price > 0 ? product.price : FALLBACK_AI_PRICE,
    monthlyFee: typeof fee === "number" && fee > 0 ? fee : FALLBACK_AI_MONTHLY_FEE,
  };
});

export async function generateMetadata(): Promise<Metadata> {
  const { price, monthlyFee } = await getAiPricing();
  return {
    ...pageSeo("/ai-workforce"),
    title: "PIXO AI Workforce — خمسة موظفين ذكاء اصطناعي لبيزنسك",
    description: `خمسة موظفين ذكاء اصطناعي لخدمة العملاء والمبيعات والتسويق والتقارير والعمليات، شغالين 24 ساعة ومتابعين من لوحة تحكم واحدة. رسوم تأسيس ${formatPrice(price)} ودعم شهري ${formatPrice(monthlyFee)}، والدفع بعد التفعيل.`,
  };
}

const EMPLOYEES = [
  {
    name: "نور",
    role: "موظفة خدمة العملاء AI",
    color: "bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.86 9.86 0 01-4-.8L3 20l1.1-3.2A7.9 7.9 0 013 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
      />
    ),
    tasks: [
      "الرد على استفسارات العملاء على واتساب وإنستجرام",
      "متابعة الشكاوى لحد الحل",
      "تحويل الحالات المعقدة ليك",
    ],
  },
  {
    name: "سيف",
    role: "موظف المبيعات AI",
    color: "bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
      />
    ),
    tasks: [
      "متابعة العملاء المحتملين",
      "إرسال عروض الأسعار",
      "تذكير العملاء بالطلبات غير المكتملة",
    ],
  },
  {
    name: "ليلى",
    role: "مسؤولة التسويق AI",
    color: "bg-pink-100 text-pink-600 dark:bg-pink-500/15 dark:text-pink-300",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"
      />
    ),
    tasks: [
      "كتابة محتوى السوشيال ميديا",
      "تجهيز الحملات الإعلانية",
      "جدولة المنشورات",
    ],
  },
  {
    name: "كريم",
    role: "موظف التقارير والتحليلات AI",
    color: "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 3v18h18M8 17V9m5 8V5m5 12v-6"
      />
    ),
    tasks: [
      "تقارير مبيعات ومصروفات",
      "تنبيهات بالأرقام المهمة",
      "ملخص أداء أسبوعي",
    ],
  },
  {
    name: "عمر",
    role: "مدير العمليات والمخزون AI",
    color: "bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20 7l-8-4-8 4m16 0v10l-8 4m8-14l-8 4m0 10V11m0 10l-8-4V7m8 4L4 7"
      />
    ),
    tasks: [
      "متابعة المخزون والتنبيه قبل النفاد",
      "تنظيم المهام اليومية",
      "متابعة سير العمل",
    ],
  },
];

const INCLUDED = [
  {
    title: "إعداد وتجهيز الفريق على بيانات بيزنسك",
    text: "فريق Pixo بيجهز الموظفين الخمسة على طبيعة شغلك ومنتجاتك وطريقة تعاملك مع عملائك.",
  },
  {
    title: "ربط قنوات التواصل",
    text: "ربط واتساب وإنستجرام وباقي قنواتك عشان الردود والمتابعات تتم من مكان واحد.",
  },
  {
    title: "تدريب النظام على منتجاتك وأسعارك",
    text: "النظام بيتعلم منتجاتك وأسعارك وسياسات الشحن والاسترجاع قبل ما يبدأ يرد على أي عميل.",
  },
  {
    title: "دعم شهري ومتابعة",
    text: "متابعة مستمرة بعد التشغيل وتعديل الإعدادات لما بيزنسك يكبر أو يتغير.",
  },
];

const FAQ = [
  {
    q: "هل الدفع قبل التفعيل؟",
    a: "لا، الدفع بعد التفعيل. بنجهز النظام ونراجع الإعداد معاك، وبعد ما يشتغل بتدفع رسوم التأسيس، والدعم الشهري بيبدأ من التشغيل.",
  },
  {
    q: "هل ينفع لبيزنس صغير؟",
    a: "أيوه، الإعداد بيتم على مقاس البيزنس. بنظبط مهام كل موظف ذكي على حجم شغلك الحالي، ولما تكبر بنوسع الإعداد معاك.",
  },
  {
    q: "هل بيستبدل الموظفين البشر بالكامل؟",
    a: "لا. الفريق الذكي بيساعد في المهام المتكررة والمتابعة والردود السريعة، والقرارات المهمة والحالات المعقدة بتفضل ليك وللفريق البشري.",
  },
  {
    q: "هل النظام جاهز للتشغيل فوراً بعد الطلب؟",
    a: "النظام بيتم إعداده وتجهيزه لكل بيزنس على حدة بواسطة فريق Pixo، مش تفعيل ذاتي فوري. بنراجع الإعداد معاك قبل التشغيل عشان الردود تكون صح من أول يوم.",
  },
  {
    q: "إزاي أبدأ؟",
    a: "احجز عرض مباشر على واتساب، وهنوريك النظام شغال ونشرح لك إزاي هيتظبط على بيزنسك، وبعدها تقرر براحتك.",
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
      <h2 className="mt-2 font-heading text-3xl font-extrabold text-ink dark:text-white sm:text-4xl">{title}</h2>
      {subtitle ? (
        <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-secondary dark:text-slate-400">{subtitle}</p>
      ) : null}
    </div>
  );
}

const BTN_PRIMARY =
  "inline-flex items-center justify-center rounded-full bg-primary px-7 py-3.5 font-bold text-white shadow-lg shadow-primary/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-dark";
const BTN_ON_DARK =
  "inline-flex items-center justify-center rounded-full border border-white/25 px-7 py-3.5 font-bold text-white transition-all duration-300 hover:-translate-y-0.5 hover:border-white/50 hover:bg-white/5";

export default async function AiWorkforcePage() {
  const [settings, { price, monthlyFee }] = await Promise.all([getSettings(), getAiPricing()]);
  const waDemo = whatsappLink(settings.whatsapp_number, "عايز أحجز عرض مباشر لـ PIXO AI Workforce");
  const waActivate = whatsappLink(settings.whatsapp_number, "عايز أفعّل PIXO AI Workforce");

  const ctaButtons = (place: "hero" | "final") => (
    <>
      <a href="#demo" className={`${BTN_ON_DARK} w-full sm:w-auto`}>
        جرب النظام
      </a>
      <WhatsAppButton href={waDemo} source={`ai-workforce-${place}-demo`} className={`${BTN_ON_DARK} w-full sm:w-auto`}>
        احجز عرض مباشر
      </WhatsAppButton>
      <WhatsAppButton href={waActivate} source={`ai-workforce-${place}-activate`} className={`${BTN_PRIMARY} w-full sm:w-auto`}>
        اطلب التفعيل
      </WhatsAppButton>
    </>
  );

  return (
    <div>
      {/* Hero */}
      <section
        className="relative overflow-hidden text-center text-white"
        style={{ background: "radial-gradient(ellipse 80% 60% at 50% 0%, #3A1A6E 0%, #0B0716 70%)" }}
      >
        <div className="relative mx-auto max-w-4xl px-4 pt-12 sm:px-6 sm:pt-16">
          <Reveal>
            <span
              dir="ltr"
              className="inline-block rounded-full border border-violet-300/40 bg-white/5 px-4 py-1.5 text-sm font-semibold text-violet-200"
            >
              PIXO AI Workforce
            </span>
            <h1 className="mt-6 font-heading text-4xl font-extrabold leading-[1.25] text-white sm:text-5xl lg:text-6xl">
              تخيل عندك 5 موظفين شغالين 24 ساعة!
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-300 sm:text-xl">
              خمسة موظفين ذكاء اصطناعي لخدمة العملاء والمبيعات والتسويق والتقارير والعمليات،
              بيشتغلوا على بيزنسك طول اليوم وشغلهم كله قدامك في لوحة تحكم واحدة.
              فريق Pixo بيجهزهم ويظبطهم على طبيعة شغلك قبل التشغيل.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-2 sm:flex-row sm:gap-4">
              <p className="text-2xl font-extrabold text-white sm:text-3xl">{formatPrice(price)} رسوم تأسيس</p>
              <span className="hidden text-slate-500 sm:inline" aria-hidden="true">
                +
              </span>
              <p className="text-2xl font-extrabold text-white sm:text-3xl">{formatPrice(monthlyFee)} دعم شهري</p>
            </div>
            <p className="mt-2 text-sm font-bold text-emerald-300">الدفع بعد التفعيل</p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">{ctaButtons("hero")}</div>
          </Reveal>
        </div>
        <Reveal delay={120} className="relative mx-auto mt-12 max-w-5xl px-4 sm:mt-16 sm:px-6">
          <div className="max-h-[300px] overflow-hidden rounded-t-[28px] shadow-[0_24px_80px_-24px_rgba(108,77,255,0.55)] ring-1 ring-white/10 sm:max-h-[520px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/pixo-dashboard-wide.jpg"
              alt="لوحة تحكم PIXO AI Workforce"
              width={1600}
              height={900}
              className="w-full object-cover object-top"
              loading="eager"
              decoding="async"
            />
          </div>
        </Reveal>
      </section>

      {/* الموظفون الخمسة */}
      <section className="bg-white py-20 dark:bg-night sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader
            eyebrow="فريقك الذكي"
            title="اتعرف على الموظفين الخمسة"
            subtitle="كل موظف له دور واضح ومهام محددة، وانت بتتابع شغلهم كله من لوحة واحدة"
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {EMPLOYEES.map((emp, i) => (
              <Reveal key={emp.name} delay={(i % 3) * 80} className="h-full">
                <div className="h-full rounded-[28px] border border-line bg-white p-6 shadow-[0_2px_20px_-6px_rgba(26,26,46,0.08)] transition-all duration-300 motion-safe:hover:-translate-y-1 hover:shadow-[0_12px_40px_-12px_rgba(108,77,255,0.25)] dark:border-white/10 dark:bg-white/5">
                  <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${emp.color}`}>
                    <svg
                      className="h-7 w-7"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    >
                      {emp.icon}
                    </svg>
                  </div>
                  <h3 className="mt-4 font-heading text-xl font-extrabold text-ink dark:text-white">{emp.name}</h3>
                  <p className="mt-1 text-sm font-bold text-primary dark:text-violet-300">{emp.role}</p>
                  <ul className="mt-4 space-y-2.5">
                    {emp.tasks.map((task) => (
                      <li key={task} className="flex items-start gap-2 text-sm leading-relaxed text-secondary dark:text-slate-300">
                        <svg
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2.5}
                          aria-hidden="true"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                        {task}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
            {/* بطاقة ختامية في نفس الشبكة */}
            <Reveal delay={160} className="h-full">
              <div
                className="flex h-full flex-col justify-center rounded-[28px] p-6 text-white shadow-[0_12px_40px_-12px_rgba(58,26,110,0.6)]"
                style={{ background: "linear-gradient(150deg, #3A1A6E 0%, #1a1a2e 75%, #0B0716 100%)" }}
              >
                <h3 className="font-heading text-xl font-extrabold">وانت المدير</h3>
                <p className="mt-2 leading-relaxed text-slate-300">
                  الفريق بيشتغل وانت بتتابع من لوحة واحدة: المحادثات والطلبات والمبيعات والمخزون
                  والتقارير، والقرارات المهمة بتوصلك قبل ما تتنفذ.
                </p>
              </div>
            </Reveal>
          </div>
          <p className="mx-auto mt-10 max-w-2xl text-center leading-relaxed text-secondary dark:text-slate-400">
            المهام بتتظبط على طبيعة بيزنسك وقت التفعيل، وفريق Pixo بيراجع الإعداد معاك قبل التشغيل.
          </p>
        </div>
      </section>

      {/* النموذج التجريبي */}
      <section id="demo" className="scroll-mt-28 bg-mist py-20 dark:bg-white/[0.03] sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader
            eyebrow="جرب بنفسك"
            title="شوف لوحة التحكم من جوه"
            subtitle="اتنقل بين الأقسام وشوف شكل الشغل اليومي. ده نموذج للعرض، والبيانات اللي فيه تجريبية"
          />
          <Reveal>
            <AiWorkforceDemo />
          </Reveal>
        </div>
      </section>

      {/* حاسبة التوفير */}
      <section className="bg-white py-20 dark:bg-night sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <SectionHeader
            eyebrow="احسبها بأرقامك"
            title="وقتك بيضيع في الردود والمتابعات قد إيه؟"
            subtitle="حرّك المؤشرات على حسب شغلك وشوف قيمة الوقت اللي ممكن يتوفّر كل شهر"
          />
          <Reveal>
            <SavingsCalculator monthlySupport={monthlyFee} />
          </Reveal>
        </div>
      </section>

      {/* إيه اللي بيتم وإيه السعر */}
      <section className="bg-mist py-20 dark:bg-white/[0.03] sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader
            eyebrow="الخدمة بالتفصيل"
            title="إيه اللي بيتم وقت التفعيل؟"
            subtitle="دي خدمة بيجهزها فريق Pixo لكل بيزنس على حدة، مش نظام بتفعّله بنفسك في دقيقة"
          />
          <div className="grid gap-6 sm:grid-cols-2">
            {INCLUDED.map((item, i) => (
              <Reveal key={item.title} delay={(i % 2) * 80} className="h-full">
                <div className="flex h-full items-start gap-4 rounded-[28px] border border-line bg-white p-6 shadow-[0_2px_20px_-6px_rgba(26,26,46,0.08)] dark:border-white/10 dark:bg-white/5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-base font-extrabold text-primary dark:bg-primary/20 dark:text-violet-300">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-heading font-extrabold text-ink dark:text-white">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-secondary dark:text-slate-400">{item.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <div className="mt-8 rounded-[28px] border border-amber-200 bg-amber-50 px-6 py-5 leading-relaxed text-amber-900 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200">
              أي تكاليف تشغيل خارجية (زي رسوم منصات المراسلة أو واجهات برمجية) بتتوضح لك بالكامل قبل
              التفعيل، ومفيش أي مبلغ بيتدفع غير بعد ما توافق.
            </div>
          </Reveal>
          <Reveal>
            <div className="mt-8 flex flex-col items-center justify-between gap-6 rounded-[28px] border border-line bg-white px-6 py-8 text-center shadow-[0_2px_20px_-6px_rgba(26,26,46,0.08)] dark:border-white/10 dark:bg-white/5 sm:px-10 md:flex-row md:text-start">
              <div>
                <p className="text-2xl font-extrabold text-ink dark:text-white sm:text-3xl">
                  {formatPrice(price)} رسوم تأسيس + {formatPrice(monthlyFee)} دعم شهري
                </p>
                <p className="mt-2 font-bold text-emerald-600 dark:text-emerald-400">الدفع بعد التفعيل</p>
              </div>
              <WhatsAppButton
                href={waActivate}
                source="ai-workforce-pricing"
                className={`${BTN_PRIMARY} w-full shrink-0 md:w-auto`}
              >
                اطلب التفعيل
              </WhatsAppButton>
            </div>
          </Reveal>
        </div>
      </section>

      {/* الأسئلة الشائعة */}
      <section className="bg-white py-20 dark:bg-night sm:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <SectionHeader eyebrow="عندك سؤال؟" title="أسئلة شائعة" subtitle="كل اللي محتاج تعرفه قبل ما تبدأ" />
          <Reveal>
            <div className="divide-y divide-line border-y border-line dark:divide-white/10 dark:border-white/10">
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
                  <p className="mt-3 leading-relaxed text-secondary dark:text-slate-400">{item.a}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* دعوة أخيرة */}
      <section className="bg-mist py-20 dark:bg-white/[0.03] sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <div
              className="overflow-hidden rounded-[28px] px-6 py-14 text-center text-white shadow-[0_24px_64px_-24px_rgba(58,26,110,0.6)] sm:px-12 sm:py-16"
              style={{ background: "linear-gradient(135deg, #3A1A6E 0%, #1a1a2e 60%, #0B0716 100%)" }}
            >
              <h2 className="font-heading text-3xl font-extrabold sm:text-4xl">جاهز فريقك الذكي يبدأ شغل؟</h2>
              <p className="mx-auto mt-3 max-w-xl leading-relaxed text-slate-300">
                جرب النموذج، أو احجز عرض مباشر نشرح لك فيه النظام على طبيعة بيزنسك،
                أو اطلب التفعيل على طول. الدفع بعد التفعيل.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">{ctaButtons("final")}</div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
