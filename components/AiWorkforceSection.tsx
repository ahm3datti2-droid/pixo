import Link from "next/link";
import Reveal from "@/components/Reveal";

/**
 * قسم PIXO AI Workforce: القسم الداكن الرئيسي في الرئيسية.
 * لوحة التحكم في إطار نظيف، وخمسة موظفين في كروت مختصرة،
 * وزرار واحد بس لصفحة النظام — من غير تكرار للسعر هنا.
 */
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

export default function AiWorkforceSection() {
  return (
    <section className="relative overflow-hidden bg-night py-20 text-white sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 end-[-10%] h-96 w-96 rounded-full bg-primary/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 start-[-8%] h-80 w-80 rounded-full bg-accent/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p
            dir="ltr"
            className="font-latin text-xs font-bold uppercase tracking-[0.18em] text-accent"
          >
            PIXO AI Workforce
          </p>
          <h2 className="mt-3 font-heading text-3xl font-extrabold leading-snug sm:text-4xl sm:leading-snug">
            فريقك الجديد مش بشر.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-slate-300">
            5 موظفين بالذكاء الاصطناعي بيساعدوك تدير شغلك على مدار الساعة.
          </p>
        </Reveal>

        <Reveal delay={100} className="mt-12">
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-2 shadow-[0_30px_80px_-30px_rgba(108,77,255,0.55)]">
            <div aria-hidden="true" className="flex items-center gap-1.5 px-3 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-primary/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-accent/60" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/pixo-dashboard-wide.png"
              alt="لوحة تحكم PIXO AI Workforce وفريق الموظفين الأذكياء"
              width={1920}
              height={1080}
              loading="lazy"
              className="aspect-video w-full rounded-[20px] object-cover"
            />
          </div>
        </Reveal>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {EMPLOYEES.map((emp, i) => (
            <Reveal
              key={emp.name}
              delay={i * 60}
              className={`h-full ${i === 4 ? "sm:col-span-2 lg:col-span-1" : ""}`}
            >
              <div className="flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.04] p-5">
                <span className="flex h-10 w-10 items-center justify-center glass-icon-dark rounded-xl text-white">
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
                <p className="mt-4 font-heading text-lg font-bold">
                  {emp.name}
                  <span className="ms-2 text-sm font-semibold text-accent">{emp.role}</span>
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{emp.task}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={80} className="mt-10 text-center">
          <Link
            href="/ai-workforce"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-8 py-4 font-bold text-white shadow-lg shadow-primary/30 transition-colors duration-300 hover:bg-primary-dark"
          >
            اكتشف النظام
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
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
