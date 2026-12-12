"use client";

import { useState } from "react";
import { formatPrice } from "@/lib/utils";

/**
 * حاسبة توفير تقديرية: بتقارن قيمة وقت الردود والمتابعات المتكررة
 * بالدعم الشهري لـ PIXO AI Workforce (بييجي من سعر المنتج في الكتالوج
 * عن طريق الصفحة، مش رقم ثابت هنا).
 * الافتراض معلن للمستخدم: الفريق الذكي بيغطي 70% من الوقت المتكرر.
 */

const AI_COVERAGE = 0.7;

function Slider({
  label,
  value,
  display,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <label className="font-bold text-ink dark:text-white">{label}</label>
        <span className="shrink-0 rounded-full bg-primary-light px-3 py-1 text-sm font-extrabold text-primary dark:bg-primary/20 dark:text-violet-300">
          {display}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
        className="w-full accent-primary"
      />
    </div>
  );
}

export default function SavingsCalculator({ monthlySupport }: { monthlySupport: number }) {
  const [hoursPerDay, setHoursPerDay] = useState(4);
  const [daysPerMonth, setDaysPerMonth] = useState(26);
  const [hourlyCost, setHourlyCost] = useState(60);

  const monthlyHours = hoursPerDay * daysPerMonth;
  const savedHours = monthlyHours * AI_COVERAGE;
  const savedValue = savedHours * hourlyCost;
  const netSaving = savedValue - monthlySupport;
  const fmt = (n: number) =>
    new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 0 }).format(Math.round(n));

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_24px_64px_-24px_rgba(108,77,255,0.35)] dark:border-white/10 dark:bg-white/[0.04]">
      <div className="grid md:grid-cols-2">
        {/* المدخلات */}
        <div className="space-y-7 p-6 sm:p-8">
          <Slider
            label="عدد ساعات الرد والمتابعة يومياً"
            value={hoursPerDay}
            display={`${fmt(hoursPerDay)} ساعة`}
            min={1}
            max={12}
            step={0.5}
            onChange={setHoursPerDay}
          />
          <Slider
            label="عدد أيام العمل شهرياً"
            value={daysPerMonth}
            display={`${fmt(daysPerMonth)} يوم`}
            min={1}
            max={31}
            step={1}
            onChange={setDaysPerMonth}
          />
          <Slider
            label="متوسط تكلفة ساعة الموظف بالجنيه"
            value={hourlyCost}
            display={formatPrice(hourlyCost)}
            min={20}
            max={300}
            step={5}
            onChange={setHourlyCost}
          />
          <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            تقدير تقريبي مبني على افتراض إن الفريق الذكي بيغطي 70% من وقت الردود والمتابعات
            المتكررة، والنتيجة الفعلية بتختلف حسب طبيعة البيزنس.
          </p>
        </div>

        {/* النتيجة */}
        <div
          className="p-6 text-white sm:p-8"
          style={{ background: "linear-gradient(150deg, #3A1A6E 0%, #1a1a2e 70%, #0B0716 100%)" }}
        >
          <div className="space-y-5">
            <div>
              <p className="text-sm text-slate-300">ساعات ممكن تتوفّر شهرياً</p>
              <p className="mt-1 text-3xl font-extrabold">
                {fmt(savedHours)} ساعة
                <span className="ms-2 text-base font-bold text-slate-400">
                  من أصل {fmt(monthlyHours)} ساعة رد ومتابعة
                </span>
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-300">قيمة الوقت الموفّر شهرياً</p>
              <p className="mt-1 text-3xl font-extrabold">{formatPrice(Math.round(savedValue))}</p>
            </div>
            <div className="border-t border-white/15 pt-5">
              <p className="text-sm text-slate-300">الدعم الشهري لـ PIXO AI Workforce</p>
              <p className="mt-1 text-2xl font-extrabold">{formatPrice(monthlySupport)}</p>
              {netSaving > 0 ? (
                <p className="mt-3 leading-relaxed text-emerald-300">
                  يعني قيمة الوقت الموفّر أكبر من الدعم الشهري بحوالي {formatPrice(Math.round(netSaving))} كل
                  شهر، على حسب أرقامك اللي دخلتها.
                </p>
              ) : (
                <p className="mt-3 leading-relaxed text-slate-300">
                  بالأرقام دي قيمة الوقت الموفّر أقل من الدعم الشهري، فممكن النظام يكون أنسب لما حجم
                  الرسايل والمتابعات يكبر. احجز عرض مباشر وهنحسبها معاك على أرقام بيزنسك الحقيقية.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
