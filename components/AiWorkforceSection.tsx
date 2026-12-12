"use client";

import { useState } from "react";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import WhatsAppButton from "@/components/WhatsAppButton";
import { formatPrice, whatsappLink } from "@/lib/utils";

/**
 * قسم PIXO AI Workforce الداكن: اختيار موظف من الخمسة يعرض مهامه الحقيقية
 * (نفس مهام صفحة /ai-workforce)، مع لوحة التحكم في إطار منظور.
 */
const EMPLOYEES = [
  {
    name: "نور",
    role: "خدمة العملاء",
    color: "bg-violet-500/15 text-violet-300 ring-violet-400/30",
    dot: "bg-violet-400",
    icon: "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z",
    tasks: [
      "الرد على استفسارات العملاء على واتساب وإنستجرام",
      "متابعة الشكاوى لحد الحل",
      "تحويل الحالات المعقدة ليك",
    ],
  },
  {
    name: "سيف",
    role: "المبيعات",
    color: "bg-sky-500/15 text-sky-300 ring-sky-400/30",
    dot: "bg-sky-400",
    icon: "M23 6l-9.5 9.5-5-5L1 18M17 6h6v6",
    tasks: [
      "متابعة العملاء المحتملين",
      "إرسال عروض الأسعار",
      "تذكير العملاء بالطلبات غير المكتملة",
    ],
  },
  {
    name: "ليلى",
    role: "التسويق",
    color: "bg-pink-500/15 text-pink-300 ring-pink-400/30",
    dot: "bg-pink-400",
    icon: "m3 11 18-5v12L3 14v-3zM11.6 16.8a3 3 0 1 1-5.8-1.6",
    tasks: ["كتابة محتوى السوشيال ميديا", "تجهيز الحملات الإعلانية", "جدولة المنشورات"],
  },
  {
    name: "كريم",
    role: "التقارير والتحليلات",
    color: "bg-emerald-500/15 text-emerald-300 ring-emerald-400/30",
    dot: "bg-emerald-400",
    icon: "M3 3v18h18M18 17V9M13 17V5M8 17v-3",
    tasks: ["تقارير مبيعات ومصروفات", "تنبيهات بالأرقام المهمة", "ملخص أداء أسبوعي"],
  },
  {
    name: "عمر",
    role: "المخزون والعمليات",
    color: "bg-amber-500/15 text-amber-300 ring-amber-400/30",
    dot: "bg-amber-400",
    icon: "M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16zM3.3 7 12 12l8.7-5M12 22V12",
    tasks: ["متابعة المخزون والتنبيه قبل النفاد", "تنظيم المهام اليومية", "متابعة سير العمل"],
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
  const [active, setActive] = useState(0);
  const employee = EMPLOYEES[active];

  return (
    <section className="relative overflow-hidden bg-[#0B0B12] py-20 text-white sm:py-28">
      <div className="pointer-events-none absolute -top-40 start-1/4 h-96 w-96 rounded-full bg-primary/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 end-0 h-80 w-80 rounded-full bg-accent/15 blur-3xl" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse 70% 55% at 50% 0%, black, transparent)",
          WebkitMaskImage: "radial-gradient(ellipse 70% 55% at 50% 0%, black, transparent)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-3xl text-center">
          <span
            dir="ltr"
            className="font-latin inline-block rounded-full border border-violet-300/30 bg-white/5 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-violet-200"
          >
            PIXO AI Workforce
          </span>
          <h2 className="mt-5 font-heading text-4xl font-extrabold leading-snug sm:text-5xl sm:leading-snug">
            فريقك الجديد مش بشر
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-slate-300">
            5 موظفين بالذكاء الاصطناعي، شغالين معاك 24 ساعة. مبيتعبوش، ومبيطلبوش أجازة، وشغلهم
            كله قدامك في لوحة واحدة.
          </p>
        </Reveal>

        {/* اختيار الموظف */}
        <Reveal delay={100}>
          <div
            className="mx-auto mt-12 grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
            role="tablist"
            aria-label="موظفو الذكاء الاصطناعي"
          >
            {EMPLOYEES.map((emp, i) => {
              const selected = i === active;
              return (
                <button
                  key={emp.name}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActive(i)}
                  className={`rounded-3xl border p-4 text-start transition-all duration-300 ${
                    selected
                      ? "border-primary/60 bg-white/10 shadow-[0_16px_40px_-16px_rgba(108,77,255,0.65)]"
                      : "border-white/10 bg-white/[0.04] hover:border-white/25 hover:bg-white/[0.07]"
                  } ${i === 4 ? "col-span-2 sm:col-span-1" : ""}`}
                >
                  <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ring-1 ${emp.color}`}>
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
                  <span className="mt-3 flex items-center gap-2 font-heading text-lg font-bold">
                    {emp.name}
                    <span className={`h-2 w-2 rounded-full ${emp.dot}`} />
                  </span>
                  <span className="mt-0.5 block text-sm text-slate-400">{emp.role}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* مهام الموظف المختار */}
        <div key={employee.name} className="animate-fade-up mx-auto mt-6 max-w-4xl">
          <div className="glass rounded-[28px] border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl sm:p-8">
            <p className="font-heading text-xl font-bold">
              {employee.name} — {employee.role}
            </p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-3">
              {employee.tasks.map((task) => (
                <li
                  key={task}
                  className="flex items-start gap-2.5 rounded-2xl bg-white/[0.04] p-4 text-sm leading-relaxed text-slate-200 ring-1 ring-white/10"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  {task}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* السعر والأزرار */}
        <Reveal delay={80} className="mt-12 text-center">
          <p className="font-heading text-2xl font-extrabold sm:text-3xl">
            تركيب {formatPrice(price)}، ودعم شهري {formatPrice(monthlyFee)}
          </p>
          <p className="mt-2 text-sm font-semibold text-slate-400">الدفع بعد التفعيل</p>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-400">
            حدود الدعم وتكاليف التشغيل الخارجية تُوضح قبل التعاقد.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/ai-workforce"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-8 py-4 font-bold text-white shadow-xl shadow-primary/40 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#5135E8] sm:w-auto"
            >
              اكتشف فريقك الجديد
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
              className="inline-flex w-full items-center justify-center rounded-full border border-white/25 px-8 py-4 font-bold text-white transition-all duration-300 hover:-translate-y-0.5 hover:border-white/50 hover:bg-white/5 sm:w-auto"
            >
              اطلب على واتساب
            </WhatsAppButton>
          </div>
        </Reveal>

        {/* لوحة التحكم بمنظور */}
        <Reveal delay={120} className="relative mx-auto mt-16 max-w-5xl [perspective:1400px]">
          <div className="max-h-[320px] overflow-hidden rounded-t-[28px] shadow-[0_40px_100px_-32px_rgba(108,77,255,0.65)] ring-1 ring-white/15 [transform:rotateX(7deg)] sm:max-h-[520px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/pixo-dashboard-wide.png"
              alt="لوحة تحكم PIXO AI Workforce"
              className="w-full object-cover object-top"
              loading="lazy"
            />
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0B0B12] to-transparent" />
        </Reveal>
      </div>
    </section>
  );
}
