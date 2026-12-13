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

export default function AiWorkforceSection({ setupPrice, monthlyFee, whatsappHref }: AiWorkforceSectionProps) {
  return (
    <section className="relative overflow-hidden bg-abyss py-20 text-white sm:py-28">
      <div aria-hidden="true" className="pixel-field pointer-events-none absolute inset-x-0 top-0 h-96" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 end-[-10%] h-[420px] w-[420px] rounded-full bg-primary/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-52 start-[-8%] h-96 w-96 rounded-full bg-accent/15 blur-3xl"
      />

      <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6">
        <Reveal className="mx-auto max-w-3xl text-center">
          <span className="glass-card-dark inline-flex items-center gap-2 rounded-full px-4 py-1.5">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[2px] bg-accent" />
            <span dir="ltr" className="font-latin text-xs font-extrabold uppercase tracking-[0.18em] text-accent">
              PIXO AI Workforce
            </span>
          </span>
          <h2 className="mt-6 font-heading text-4xl font-black leading-[1.25] sm:text-6xl sm:leading-[1.2]">
            فريقك الجديد
            <span className="text-gradient-bright block">مش بشر.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-violet-100/85">
            خمسة موظفين بالذكاء الاصطناعي بيشتغلوا على بيزنسك على مدار الساعة، وانت بتتابعهم وتديرهم
            كلهم من لوحة تحكم واحدة.
          </p>
        </Reveal>

        <Reveal delay={100} className="relative mt-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-8 h-64 rounded-full bg-primary/35 blur-3xl"
          />
          <div className="glass-card-dark relative rounded-[30px] p-2.5">
            <div aria-hidden="true" className="flex items-center gap-2 px-3 py-2.5">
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
              src="/images/pixo-dashboard-wide.png"
              alt="لوحة تحكم PIXO AI Workforce وفريق الموظفين الأذكياء"
              width={1920}
              height={1080}
              loading="lazy"
              className="aspect-video w-full rounded-[22px] object-cover"
            />
          </div>
        </Reveal>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {EMPLOYEES.map((emp, i) => (
            <Reveal
              key={emp.name}
              delay={i * 60}
              className={`h-full ${i === 4 ? "sm:col-span-2 lg:col-span-1" : ""}`}
            >
              <div className="glass-card-dark flex h-full flex-col rounded-[26px] p-5 transition-transform duration-300 hover:-translate-y-1">
                <span className="flex items-center justify-between">
                  <span className="glass-icon-dark flex h-12 w-12 items-center justify-center rounded-2xl font-heading text-xl font-black text-white">
                    {emp.name.charAt(0)}
                  </span>
                  <span className="glass-icon-dark flex h-9 w-9 items-center justify-center rounded-xl text-accent">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5"
                    >
                      <path d={emp.icon} />
                    </svg>
                  </span>
                </span>
                <p className="mt-4 font-heading text-xl font-extrabold">{emp.name}</p>
                <p className="text-sm font-bold text-accent">{emp.role}</p>
                <p className="mt-2 text-sm leading-relaxed text-violet-100/75">{emp.task}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={80} className="mt-10">
          <div className="glass-card-dark flex flex-col items-center gap-6 rounded-[28px] px-6 py-8 text-center sm:px-10 lg:flex-row lg:text-start">
            <div className="min-w-0 flex-1">
              {setupPrice !== null ? (
                <p className="font-heading text-2xl font-extrabold leading-snug sm:text-3xl">
                  الإعداد بـ {formatPrice(setupPrice)}
                  {monthlyFee !== null ? (
                    <span className="text-violet-200/85"> ودعم شهري {formatPrice(monthlyFee)}</span>
                  ) : null}
                </p>
              ) : (
                <p className="font-heading text-2xl font-extrabold leading-snug sm:text-3xl">
                  نظام متكامل لفريقك الذكي
                </p>
              )}
              <p className="mt-2 leading-relaxed text-violet-100/80">
                والدفع بيكون بعد التفعيل، وحدود الدعم وتكاليف التشغيل بنوضحها لك قبل التعاقد.
              </p>
            </div>
            <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/ai-workforce"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-7 py-3.5 font-extrabold text-white shadow-lg shadow-primary/40 transition-colors duration-300 hover:bg-primary-dark"
              >
                اكتشف النظام
                <ArrowIcon />
              </Link>
              <WhatsAppButton
                href={whatsappHref}
                source="home-ai-workforce"
                className="glass-card-dark inline-flex items-center justify-center gap-2 rounded-2xl px-7 py-3.5 font-extrabold text-white transition-colors duration-300 hover:bg-white/15"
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
