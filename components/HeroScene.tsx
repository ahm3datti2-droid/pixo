"use client";

import { useEffect, useRef } from "react";

/**
 * مشهد الهيرو: تكوين CSS-3D (perspective + طبقات عائمة) بصور مشاريع حقيقية.
 * Parallax خفيف بالماوس على الديسكتوب فقط، وبيتوقف مع اللمس أو تقليل الحركة.
 */
export interface HeroSceneProps {
  browserImage: string | null;
  browserTitle: string;
  browserHost: string | null;
  phoneImage: string | null;
  phoneTitle: string;
  worksCount: number;
  productsCount: number;
  orderProductName: string | null;
}

function ChipIcon({ d }: { d: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
    >
      <path d={d} />
    </svg>
  );
}

export default function HeroScene({
  browserImage,
  browserTitle,
  browserHost,
  phoneImage,
  phoneTitle,
  worksCount,
  productsCount,
  orderProductName,
}: HeroSceneProps) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const fine = window.matchMedia("(pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduced.matches) return;

    let raf = 0;
    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--px", x.toFixed(3));
        el.style.setProperty("--py", y.toFixed(3));
      });
    };
    const onLeave = () => {
      cancelAnimationFrame(raf);
      el.style.setProperty("--px", "0");
      el.style.setProperty("--py", "0");
    };
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  const layer = (depth: number): React.CSSProperties => ({
    transform: `translate3d(calc(var(--px, 0) * ${depth}px), calc(var(--py, 0) * ${depth}px), 0)`,
    transition: "transform 300ms ease-out",
  });

  return (
    <div
      ref={wrapRef}
      className="relative mx-auto w-full max-w-[560px] [perspective:1200px]"
      aria-hidden="true"
    >
      {/* حلقات هندسية خفيفة ورا المشهد */}
      <div className="pointer-events-none absolute -top-10 start-6 h-44 w-44 rounded-full border border-primary/15 dark:border-primary/25" />
      <div className="pointer-events-none absolute -bottom-8 end-2 h-28 w-28 rounded-full border border-accent/25 dark:border-accent/30" />
      <div
        className="pointer-events-none absolute -top-4 end-10 h-24 w-24 opacity-40 dark:opacity-25"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(108,77,255,0.45) 1.5px, transparent 1.5px)",
          backgroundSize: "14px 14px",
        }}
      />

      <div className="relative px-2 pb-16 pt-6 sm:px-6 sm:pb-20">
        {/* متصفح المشروع الحقيقي */}
        <div style={layer(10)} className="relative z-10">
          <div className="animate-float overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_32px_80px_-32px_rgba(81,53,232,0.45)] [transform:rotateY(6deg)_rotateX(2deg)] dark:border-white/10 dark:bg-white/5 dark:shadow-[0_32px_80px_-32px_rgba(108,77,255,0.55)]">
            <div className="flex items-center gap-3 border-b border-line bg-mist/80 px-4 py-3 dark:border-white/10 dark:bg-white/5">
              <span className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
              </span>
              <span
                dir="ltr"
                className="font-latin mx-auto flex max-w-[240px] flex-1 items-center justify-center gap-1.5 truncate rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-secondary shadow-sm dark:bg-white/10 dark:text-slate-300"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3 w-3 shrink-0">
                  <rect x="4" y="11" width="16" height="10" rx="2" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                </svg>
                {browserHost ?? "pixoeg.store"}
              </span>
              <span className="w-10" />
            </div>
            {browserImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={browserImage} alt="" className="aspect-[16/10] w-full object-cover" loading="eager" />
            ) : (
              <div className="flex aspect-[16/10] w-full items-center justify-center bg-gradient-to-br from-primary to-[#5135E8] px-6 text-center">
                <span className="font-heading text-2xl font-extrabold text-white">{browserTitle}</span>
              </div>
            )}
            <div className="flex items-center justify-between gap-3 px-5 py-4">
              <div className="min-w-0">
                <p className="truncate font-heading text-base font-bold text-ink dark:text-white">{browserTitle}</p>
                <p className="text-xs text-secondary dark:text-slate-400">مشروع منفذ وشغال دلوقتي</p>
              </div>
              <span className="shrink-0 rounded-full bg-primary-light px-3 py-1 text-xs font-bold text-primary dark:bg-primary/20 dark:text-violet-200">
                من أعمالنا
              </span>
            </div>
          </div>
        </div>

        {/* موبايل المتجر */}
        <div style={layer(22)} className="absolute -bottom-2 start-0 z-20 w-[128px] sm:start-2 sm:w-[152px]">
          <div
            className="animate-float overflow-hidden rounded-[26px] border border-line bg-white p-1.5 shadow-[0_28px_60px_-24px_rgba(81,53,232,0.5)] dark:border-white/10 dark:bg-[#17171f]"
            style={{ animationDelay: "900ms" }}
          >
            <div className="relative overflow-hidden rounded-[20px] bg-mist dark:bg-white/5">
              <span className="absolute left-1/2 top-1.5 z-10 h-3.5 w-12 -translate-x-1/2 rounded-full bg-ink/85" />
              {phoneImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={phoneImage} alt="" className="aspect-[9/16] w-full object-cover" loading="eager" />
              ) : (
                <div className="flex aspect-[9/16] w-full items-center justify-center bg-gradient-to-b from-primary-light to-white px-3 text-center dark:from-primary/25 dark:to-white/5">
                  <span className="font-heading text-sm font-bold text-primary dark:text-violet-200">{phoneTitle}</span>
                </div>
              )}
              <span className="absolute inset-x-2 bottom-2 truncate rounded-full bg-white/90 px-2.5 py-1 text-center text-[10px] font-bold text-ink shadow-sm backdrop-blur dark:bg-night/85 dark:text-white">
                {phoneTitle}
              </span>
            </div>
          </div>
        </div>

        {/* كارت أرقام حقيقية */}
        <div style={layer(30)} className="absolute -top-1 end-0 z-20 sm:end-2">
          <div
            className="glass animate-float rounded-3xl border border-white/60 bg-white/75 px-4 py-3 shadow-[0_20px_48px_-20px_rgba(81,53,232,0.45)] backdrop-blur-xl dark:border-white/10 dark:bg-white/10"
            style={{ animationDelay: "450ms" }}
          >
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="font-latin text-xl font-extrabold leading-none text-ink dark:text-white">{worksCount}</p>
                <p className="mt-1 text-[11px] font-semibold text-secondary dark:text-slate-300">مشروع منفذ</p>
              </div>
              <span className="h-8 w-px bg-line dark:bg-white/15" />
              <div className="text-center">
                <p className="font-latin text-xl font-extrabold leading-none text-ink dark:text-white">{productsCount}</p>
                <p className="mt-1 text-[11px] font-semibold text-secondary dark:text-slate-300">حل رقمي</p>
              </div>
            </div>
          </div>
        </div>

        {/* كارت طلب جديد — اسم منتج حقيقي من الكتالوج، من غير عميل أو مبلغ مخترع */}
        {orderProductName && (
          <div style={layer(26)} className="absolute bottom-6 end-0 z-20 hidden min-[420px]:block sm:end-4">
            <div
              className="glass animate-float flex max-w-[230px] items-center gap-3 rounded-3xl border border-white/60 bg-white/75 px-4 py-3 shadow-[0_20px_48px_-20px_rgba(81,53,232,0.45)] backdrop-blur-xl dark:border-white/10 dark:bg-white/10"
              style={{ animationDelay: "1400ms" }}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#25D366]/15 text-[#128C4B] dark:text-[#25D366]">
                <ChipIcon d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-extrabold text-ink dark:text-white">طلب جديد</span>
                <span className="block truncate text-[11px] text-secondary dark:text-slate-300">
                  {orderProductName} — طلب عبر الموقع
                </span>
              </span>
            </div>
          </div>
        )}

        {/* شرائح تقنية عائمة */}
        <div style={layer(36)} className="absolute start-2 top-16 z-20 hidden sm:block">
          <span
            className="glass animate-float flex items-center gap-1.5 rounded-full border border-white/60 bg-white/75 px-3 py-1.5 text-xs font-bold text-primary shadow-lg shadow-primary/10 backdrop-blur-xl dark:border-white/10 dark:bg-white/10 dark:text-violet-200"
            style={{ animationDelay: "200ms" }}
          >
            <ChipIcon d="M12 2a4 4 0 0 1 4 4c2.5.5 4 2.6 4 5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5c0-2.4 1.5-4.5 4-5a4 4 0 0 1 4-4zM9 21h6" />
            <span dir="ltr" className="font-latin">AI</span>
          </span>
        </div>
        <div style={layer(34)} className="absolute end-6 top-[46%] z-20 hidden md:block">
          <span
            className="glass animate-float flex items-center gap-1.5 rounded-full border border-white/60 bg-white/75 px-3 py-1.5 text-xs font-bold text-primary shadow-lg shadow-primary/10 backdrop-blur-xl dark:border-white/10 dark:bg-white/10 dark:text-violet-200"
            style={{ animationDelay: "1100ms" }}
          >
            <ChipIcon d="M17.5 19a4.5 4.5 0 0 0 .4-8.97A7 7 0 0 0 4.3 12.6 4 4 0 0 0 5 19z" />
            <span dir="ltr" className="font-latin">Cloud</span>
          </span>
        </div>
        <div style={layer(38)} className="absolute bottom-24 start-4 z-20 hidden lg:block">
          <span
            className="glass animate-float flex items-center gap-1.5 rounded-full border border-white/60 bg-white/75 px-3 py-1.5 text-xs font-bold text-primary shadow-lg shadow-primary/10 backdrop-blur-xl dark:border-white/10 dark:bg-white/10 dark:text-violet-200"
            style={{ animationDelay: "700ms" }}
          >
            <ChipIcon d="m8 6-6 6 6 6M16 6l6 6-6 6" />
            <span dir="ltr" className="font-latin">Code</span>
          </span>
        </div>
      </div>
    </div>
  );
}
