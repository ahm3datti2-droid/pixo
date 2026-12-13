import Link from "next/link";
import Reveal from "@/components/Reveal";
import WhatsAppButton from "@/components/WhatsAppButton";
import { formatPrice } from "@/lib/utils";

/**
 * قسم PIXO AI Workforce (إعادة تصميم v2): سبوت لايت داكن بلوحة التحكم
 * في إطار زجاجي، خمسة موظفين في كروت زجاجية، والسعر جاي من الكتالوج
 * الحقيقي عبر props من الصفحة — مفيش أسعار مكتوبة هنا.
 */
export interface AiWorkforceSectionProps {
  /** سعر الإعداد من الكتالوج، أو null لو المنتج مش موجود */
  setupPrice: number | null;
  /** الدعم الشهري من الكتالوج، أو null لو مش متاح */
  monthlyFee: number | null;
  /** رابط واتساب متتبع للاستفسار عن النظام */
  whatsappHref: string;
}

const EMPLOYEES = [
  {
    name: "نور",
    role: "خدمة العملاء",
    task: "الرد على استفسارات العملاء على واتساب وإنستجرام",
    icon: "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z",
  },
  {
    name: "سيف",
    role: "المبيعات",
    task: "متابعة العملاء المحتملين وإرسال عروض الأسعار",
    icon: "M23 6l-9.5 9.5-5-5L1 18M17 6h6v6",
  },
  {
    name: "ليلى",
    role: "التسويق",
    task: "كتابة محتوى السوشيال ميديا وتجهيز الحملات",
    icon: "m3 11 18-5v12L3 14v-3zM11.6 16.8a3 3 0 1 1-5.8-1.6",
  },
  {
    name: "كريم",
    role: "التقارير والتحليلات",
    task: "تقارير مبيعات ومصروفات وملخص أداء أسبوعي",
    icon: "M3 3v18h18M18 17V9M13 17V5M8 17v-3",
  },
  {
    name: "عمر",
    role: "المخزون والعمليات",
    task: "متابعة المخزون والتنبيه قبل النفاد وتنظيم المهام",
    icon: "M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16zM3.3 7 12 12l8.7-5M12 22V12",
  },
];

/* زجاج خفيف من غير backdrop-blur: تدرج شفاف وحد فاتح ولمعة علوية */
const GLASS_DARK =
  "border border-white/15 bg-gradient-to-b from-white/10 to-white/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]";
const GLASS_ICON_DARK =
  "border border-white/20 bg-gradient-to-br from-white/20 via-primary/25 to-accent/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]";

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
      className="h-[18px] w-[18px]"
    >
      <path d="M19 12H5" />
      <path d="m12 19-7-7 7-7" />
    </svg>
  );
}

export default function AiWorkforceSection({ setupPrice, monthlyFee, whatsappHref }: AiWorkforceSectionProps) {
  return (
    <section className="relative overflow-hidden bg-abyss py-14 text-white sm:py-28">
      <div aria-hidden="true" className="pixel-field pointer-events-none absolute inset-x-0 top-0 h-64 sm:h-96" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 end-[-10%] h-[280px] w-[280px] rounded-full bg-primary/30 blur-2xl sm:-top-40 sm:h-[420px] sm:w-[420px] sm:blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-52 start-[-8%] hidden h-96 w-96 rounded-full bg-accent/15 blur-3xl sm:block"
      />

      <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6">
        <Reveal className="mx-auto max-w-3xl text-center">
          <span className={`${GLASS_DARK} inline-flex items-center gap-2 rounded-full px-3.5 py-1 sm:px-4 sm:py-1.5`}>
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[2px] bg-accent" />
            <span dir="ltr" className="font-latin text-xs font-extrabold uppercase tracking-[0.18em] text-accent">
              PIXO AI Workforce
            </span>
          </span>
          <h2 className="mt-5 text-balance font-heading text-4xl font-black leading-[1.3] sm:mt-6 sm:text-6xl sm:leading-[1.2]">
            فريقك الجديد
            <span className="text-gradient-bright block">مش بشر.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-[1.85] text-violet-100/85 sm:mt-5 sm:text-lg sm:leading-relaxed">
            خمسة موظفين بالذكاء الاصطناعي بيشتغلوا على بيزنسك على مدار الساعة، وانت بتتابعهم وتديرهم
            كلهم من لوحة تحكم واحدة.
          </p>
        </Reveal>

        <Reveal delay={100} className="relative mt-10 sm:mt-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-8 h-40 rounded-full bg-primary/35 blur-2xl sm:inset-x-10 sm:h-64 sm:blur-3xl"
          />
          <div className={`${GLASS_DARK} relative rounded-[24px] p-2 sm:rounded-[30px] sm:p-2.5`}>
            <div aria-hidden="true" className="flex items-center gap-2 px-2 py-2 sm:px-3 sm:py-2.5">
              <span className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                <span className="h-2.5 w-2.5 rounded-full bg-accent/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/30" />
              </span>
              <span
                dir="ltr"
                className="mx-auto truncate rounded-full bg-white/10 px-4 py-1 font-latin text-[11px] font-semibold tracking-wide text-violet-100"
              >
                PIXO AI Workforce — Dashboard
              </span>
              <span className="w-12 shrink-0" />
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/pixo-dashboard-wide.jpg"
              alt="لوحة تحكم PIXO AI Workforce وفريق الموظفين الأذكياء"
              width={1920}
              height={1080}
              loading="lazy"
              decoding="async"
              className="aspect-video w-full rounded-[16px] object-cover sm:rounded-[22px]"
            />
          </div>
        </Reveal>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4 lg:grid-cols-5">
          {EMPLOYEES.map((emp, i) => (
            <Reveal
              key={emp.name}
              delay={i * 60}
              className={`h-full ${i === 4 ? "col-span-2 lg:col-span-1" : ""}`}
            >
              <div className={`${GLASS_DARK} flex h-full flex-col rounded-[20px] p-4 transition-transform duration-300 motion-safe:hover:-translate-y-1 sm:rounded-[26px] sm:p-5`}>
                <span className="flex items-center justify-between">
                  <span className={`${GLASS_ICON_DARK} flex h-10 w-10 items-center justify-center rounded-xl font-heading text-lg font-black text-white sm:h-12 sm:w-12 sm:rounded-2xl sm:text-xl`}>
                    {emp.name.charAt(0)}
                  </span>
                  <span className={`${GLASS_ICON_DARK} flex h-8 w-8 items-center justify-center rounded-[10px] text-accent sm:h-9 sm:w-9 sm:rounded-xl`}>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4 sm:h-5 sm:w-5"
                    >
                      <path d={emp.icon} />
                    </svg>
                  </span>
                </span>
                <p className="mt-3 font-heading text-lg font-extrabold sm:mt-4 sm:text-xl">{emp.name}</p>
                <p className="text-[13px] font-bold text-accent sm:text-sm">{emp.role}</p>
                <p className="mt-1.5 text-[13px] leading-[1.75] text-violet-100/75 sm:mt-2 sm:text-sm sm:leading-relaxed">{emp.task}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={80} className="mt-8 sm:mt-10">
          <div className={`${GLASS_DARK} flex flex-col items-center gap-5 rounded-[24px] px-5 py-6 text-center sm:gap-6 sm:rounded-[28px] sm:px-10 sm:py-8 lg:flex-row lg:text-start`}>
            <div className="min-w-0 flex-1">
              {setupPrice !== null ? (
                <p className="font-heading text-xl font-extrabold leading-relaxed sm:text-3xl sm:leading-snug">
                  الإعداد بـ {formatPrice(setupPrice)}
                  {monthlyFee !== null ? (
                    <span className="text-violet-200/85"> ودعم شهري {formatPrice(monthlyFee)}</span>
                  ) : null}
                </p>
              ) : (
                <p className="font-heading text-xl font-extrabold leading-relaxed sm:text-3xl sm:leading-snug">
                  نظام متكامل لفريقك الذكي
                </p>
              )}
              <p className="mt-2 text-[15px] leading-[1.85] text-violet-100/80 sm:text-base sm:leading-relaxed">
                والدفع بيكون بعد التفعيل، وحدود الدعم وتكاليف التشغيل بنوضحها لك قبل التعاقد.
              </p>
            </div>
            <div className="flex w-full shrink-0 flex-col gap-2.5 sm:w-auto sm:flex-row sm:gap-3">
              <Link
                href="/ai-workforce"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-[15px] font-extrabold text-white shadow-lg shadow-primary/30 transition-colors duration-300 hover:bg-primary-dark sm:px-7 sm:py-3.5 sm:text-base sm:shadow-primary/40"
              >
                اكتشف النظام
                <ArrowIcon />
              </Link>
              <WhatsAppButton
                href={whatsappHref}
                source="home-ai-workforce"
                className={`${GLASS_DARK} inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-[15px] font-extrabold text-white transition-colors duration-300 hover:bg-white/15 sm:px-7 sm:py-3.5 sm:text-base`}
              >
                اسألنا على واتساب
              </WhatsAppButton>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
