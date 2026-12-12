import Link from "next/link";
import Reveal from "@/components/Reveal";
import WhatsAppButton from "@/components/WhatsAppButton";
import { formatPrice, whatsappLink } from "@/lib/utils";

/**
 * قسم PIXO AI Workforce الخفيف: خمسة موظفين في كروت صغيرة بسيطة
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
    <section className="bg-white py-24 dark:bg-night sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p
            dir="ltr"
            className="font-latin text-xs font-bold uppercase tracking-[0.18em] text-primary dark:text-violet-300"
          >
            PIXO AI Workforce
          </p>
          <h2 className="mt-3 font-heading text-3xl font-extrabold leading-snug text-ink dark:text-white sm:text-4xl sm:leading-snug">
            فريقك الجديد مش بشر
          </h2>
          <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-secondary dark:text-slate-400">
            5 موظفين بالذكاء الاصطناعي، شغالين معاك 24 ساعة
          </p>
        </Reveal>

        <div className="mx-auto mt-12 grid max-w-5xl grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {EMPLOYEES.map((emp, i) => (
            <Reveal
              key={emp.name}
              delay={(i % 5) * 60}
              className={`h-full ${i === 4 ? "col-span-2 sm:col-span-1" : ""}`}
            >
              <div className="flex h-full flex-col items-center rounded-3xl border border-line bg-mist/60 p-5 text-center dark:border-white/10 dark:bg-white/[0.03]">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-full ${emp.color}`}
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

        <Reveal delay={80} className="mt-12 text-center">
          <p className="font-heading text-xl font-extrabold text-ink dark:text-white sm:text-2xl">
            تركيب {formatPrice(price)} + دعم شهري {formatPrice(monthlyFee)}
          </p>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-secondary dark:text-slate-400">
            الدفع بعد التفعيل، وحدود الدعم وتكاليف التشغيل الخارجية تُوضح قبل التعاقد.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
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
    </section>
  );
}
