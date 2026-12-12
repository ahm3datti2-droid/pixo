import Link from "next/link";
import Reveal from "@/components/Reveal";
import WhatsAppButton from "@/components/WhatsAppButton";
import { formatPrice, whatsappLink } from "@/lib/utils";

/**
 * قسم PIXO AI Workforce: صورة لوحة التحكم بارزة في إطار نظيف،
 * وخمسة موظفين في كروت صغيرة بسيطة
 * (نفس الأسماء والأدوار والمهام في صفحة /ai-workforce).
 */
const EMPLOYEES = [
  {
    name: "نور",
    role: "خدمة العملاء",
    task: "الرد على استفسارات العملاء على واتساب وإنستجرام",
    color: "bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300",
    icon: "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z",
  },
  {
    name: "سيف",
    role: "المبيعات",
    task: "متابعة العملاء المحتملين وإرسال عروض الأسعار",
    color: "bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300",
    icon: "M23 6l-9.5 9.5-5-5L1 18M17 6h6v6",
  },
  {
    name: "ليلى",
    role: "التسويق",
    task: "كتابة محتوى السوشيال ميديا وتجهيز الحملات",
    color: "bg-pink-50 text-pink-600 dark:bg-pink-500/15 dark:text-pink-300",
    icon: "m3 11 18-5v12L3 14v-3zM11.6 16.8a3 3 0 1 1-5.8-1.6",
  },
  {
    name: "كريم",
    role: "التقارير والتحليلات",
    task: "تقارير مبيعات ومصروفات وملخص أداء أسبوعي",
    color: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300",
    icon: "M3 3v18h18M18 17V9M13 17V5M8 17v-3",
  },
  {
    name: "عمر",
    role: "المخزون والعمليات",
    task: "متابعة المخزون والتنبيه قبل النفاد وتنظيم المهام",
    color: "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300",
    icon: "M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16zM3.3 7 12 12l8.7-5M12 22V12",
  },
];

export default function AiWorkforceSection({
  whatsappNumber,
  price,
  monthlyFee,
}: {
  whatsappNumber: string;
  /** رسوم التركيب من منتج الكتالوج pixo-ai-workforce (الصفحة بتجيبها سيرفر) */
  price: number;
  /** الدعم الشهري من details.monthly_fee في نفس المنتج */
  monthlyFee: number;
}) {
  return (
    <section className="relative overflow-hidden bg-white py-24 dark:bg-night sm:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 end-[-10%] h-96 w-96 rounded-full bg-primary-light/70 blur-3xl dark:bg-primary/10"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-x-14 lg:gap-y-8">
          <Reveal className="order-1 lg:order-none lg:col-span-5 lg:col-start-1 lg:row-start-1">
            <p
              dir="ltr"
              className="text-right font-latin text-xs font-bold uppercase tracking-[0.18em] text-primary dark:text-violet-300"
            >
              PIXO AI Workforce
            </p>
            <h2 className="mt-3 font-heading text-3xl font-extrabold leading-snug text-ink dark:text-white sm:text-4xl sm:leading-snug">
              فريقك الجديد مش بشر
            </h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-secondary dark:text-slate-400">
              5 موظفين بالذكاء الاصطناعي، شغالين معاك 24 ساعة
            </p>
          </Reveal>

          <Reveal
            delay={100}
            className="order-2 lg:order-none lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1"
          >
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-x-4 translate-y-4 rounded-[28px] bg-primary-light dark:bg-primary/15"
              />
              <div className="relative rounded-[28px] border border-line bg-white p-2 shadow-2xl shadow-primary/15 dark:border-white/10 dark:bg-white/5">
                <div aria-hidden="true" className="flex items-center gap-1.5 px-3 py-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-primary/50" />
                  <span className="h-2.5 w-2.5 rounded-full bg-primary-light dark:bg-white/20" />
                  <span className="h-2.5 w-2.5 rounded-full bg-line dark:bg-white/10" />
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/pixo-dashboard-wide.png"
                  alt="لوحة تحكم PIXO AI Workforce وفريق الموظفين الأذكياء"
                  width={1920}
                  height={1080}
                  loading="lazy"
                  className="aspect-video w-full rounded-[20px] bg-mist object-cover"
                />
              </div>
            </div>
          </Reveal>

          <div className="order-3 lg:order-none lg:col-span-5 lg:col-start-1 lg:row-start-2">
            <div className="grid grid-cols-2 gap-3">
              {EMPLOYEES.map((emp, i) => (
                <Reveal
                  key={emp.name}
                  delay={(i % 5) * 60}
                  className={`h-full ${i === 4 ? "col-span-2" : ""}`}
                >
                  <div className="flex h-full flex-col items-center rounded-3xl border border-line bg-mist/60 p-4 text-center dark:border-white/10 dark:bg-white/[0.03]">
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${emp.color}`}
                    >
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
                    <p className="mt-3 font-heading text-lg font-bold text-ink dark:text-white">
                      {emp.name}
                    </p>
                    <p className="text-sm font-semibold text-primary dark:text-violet-300">
                      {emp.role}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-secondary dark:text-slate-400">
                      {emp.task}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={80} className="mt-9">
              <p className="font-heading text-xl font-extrabold text-ink dark:text-white sm:text-2xl">
                تركيب {formatPrice(price)} + دعم شهري {formatPrice(monthlyFee)}
              </p>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-secondary dark:text-slate-400">
                الدفع بعد التفعيل، وحدود الدعم وتكاليف التشغيل الخارجية تُوضح قبل التعاقد.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link
                  href="/ai-workforce"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-8 py-4 font-bold text-white shadow-lg shadow-primary/20 transition-colors duration-300 hover:bg-[#5135E8] sm:w-auto"
                >
                  اكتشف فريقك الذكي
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
                <WhatsAppButton
                  href={whatsappLink(whatsappNumber, "عايز أعرف تفاصيل PIXO AI Workforce")}
                  source="home-ai"
                  className="inline-flex w-full items-center justify-center rounded-full border border-line bg-white px-8 py-4 font-bold text-ink transition-colors duration-300 hover:border-primary/50 hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-violet-300 dark:hover:text-violet-200 sm:w-auto"
                >
                  اطلب على واتساب
                </WhatsAppButton>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
