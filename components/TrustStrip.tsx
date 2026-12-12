"use client";

import { useEffect, useRef, useState } from "react";

/**
 * شريط ثقة: ماركي بطيء بعناوين المشاريع الحقيقية + عدّادات بتعدّ عند الظهور.
 * كل الأرقام جاية من بيانات الموقع نفسه (بتتمرر من الصفحة).
 */
export interface TrustStat {
  value: number;
  label: string;
}

function Counter({ value, label }: TrustStat) {
  const ref = useRef<HTMLDivElement>(null);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      typeof IntersectionObserver === "undefined"
    ) {
      setDisplay(value);
      return;
    }
    let raf = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        const start = performance.now();
        const duration = 1400;
        const tick = (now: number) => {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          setDisplay(Math.round(value * eased));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);

  return (
    <div ref={ref} className="px-2 text-center">
      <p className="font-heading text-3xl font-extrabold text-ink dark:text-white sm:text-4xl">
        {display.toLocaleString("ar-EG")}
      </p>
      <p className="mt-1.5 text-sm font-medium text-secondary dark:text-slate-400">{label}</p>
    </div>
  );
}

export default function TrustStrip({ titles, stats }: { titles: string[]; stats: TrustStat[] }) {
  const loop = [...titles, ...titles];
  return (
    <section className="border-y border-line bg-white py-14 dark:border-white/10 dark:bg-night sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <p className="text-center text-sm font-bold text-primary dark:text-violet-300">
          مشاريع نفتخر بتنفيذها
        </p>

        {titles.length > 0 && (
          <div
            dir="ltr"
            className="group relative mt-8 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
          >
            <div className="animate-marquee flex w-max items-center gap-3 pe-3 group-hover:[animation-play-state:paused]">
              {loop.map((title, i) => (
                <span
                  key={`${title}-${i}`}
                  dir="auto"
                  aria-hidden={i >= titles.length}
                  className="whitespace-nowrap rounded-full border border-line bg-mist px-5 py-2.5 font-heading text-sm font-bold text-ink/70 transition-colors duration-300 hover:border-primary/40 hover:text-primary dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-violet-200"
                >
                  {title}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mx-auto mt-12 grid max-w-4xl grid-cols-2 gap-y-10 lg:grid-cols-4">
          {stats.map((stat) => (
            <Counter key={stat.label} value={stat.value} label={stat.label} />
          ))}
        </div>
      </div>
    </section>
  );
}
