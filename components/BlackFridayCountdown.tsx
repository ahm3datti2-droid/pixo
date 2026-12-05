"use client";

import { useEffect, useState } from "react";

// عدّاد تنازلي حي لعرض البلاك فرايدي — بينتهي 7 ديسمبر 2026 23:59 بتوقيت القاهرة.
// بيرسم بعد الـ hydration بس عشان ما يحصلش اختلاف بين السيرفر والمتصفح.
const DEADLINE = new Date("2026-12-07T23:59:59+02:00").getTime();

function partsLeft(now: number) {
  const diff = Math.max(0, DEADLINE - now);
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor(diff / 3600000) % 24,
    minutes: Math.floor(diff / 60000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
    expired: diff <= 0,
  };
}

export default function BlackFridayCountdown() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  if (now === null) return null;
  const left = partsLeft(now);
  if (left.expired) {
    return <span className="text-sm font-bold text-rose-300">انتهى العرض</span>;
  }

  const cells: { v: number; label: string }[] = [
    { v: left.days, label: "يوم" },
    { v: left.hours, label: "ساعة" },
    { v: left.minutes, label: "دقيقة" },
    { v: left.seconds, label: "ثانية" },
  ];

  return (
    <span className="inline-flex items-center gap-1.5" dir="ltr" aria-label="الوقت المتبقي على نهاية عرض البلاك فرايدي">
      {cells.map((c) => (
        <span
          key={c.label}
          className="inline-flex min-w-11 flex-col items-center rounded-lg bg-white/15 px-1.5 py-1 leading-none backdrop-blur"
        >
          <span className="text-base font-extrabold tabular-nums text-amber-400">{String(c.v).padStart(2, "0")}</span>
          <span className="mt-0.5 text-[10px] font-bold text-white/80">{c.label}</span>
        </span>
      ))}
    </span>
  );
}
