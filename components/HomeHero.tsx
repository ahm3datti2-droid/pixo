"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "./Icons";

export interface HeroCover {
  title: string;
  image_url: string;
}

const TRUST_ITEMS = [
  "أسعار واضحة",
  "مواعيد تسليم محددة",
  "دعم فني مباشر",
  "متوافق مع الموبايل",
];

/**
 * هيرو الرئيسية على خلفية بنفسجية داكنة في الوضعين، فالعنوان أبيض دايما
 * ومفيش أسود على داكن. أغلفة الأعمال الحقيقية بتلف جوه مجسمات لابتوب
 * وموبايل مرسومة بالCSS، من غير أي نص فوق الصور، وبطاقات الإشعارات
 * العائمة مكتوب عليها «توضيحي» صراحة.
 */
export default function HomeHero({ covers }: { covers: HeroCover[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const usable = covers.filter((cover) => cover.image_url);
  const current = usable.length > 0 ? usable[index % usable.length] : null;
  const next =
    usable.length > 1 ? usable[(index + 1) % usable.length] : current;

  useEffect(() => {
    if (usable.length < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex((value) => value + 1);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [usable.length, paused]);

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-abyss via-plum to-royal text-white">
      <div aria-hidden="true" className="pixel-pattern pointer-events-none absolute inset-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 end-[-12%] h-72 w-72 rounded-full bg-primary/40 blur-3xl sm:h-96 sm:w-96"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 start-[-10%] h-72 w-72 rounded-full bg-accent/15 blur-3xl sm:h-96 sm:w-96"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-10 sm:px-6 sm:pb-20 sm:pt-16 lg:grid-cols-2 lg:gap-12">
        <div className="text-center lg:text-start">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[13px] font-bold text-violet-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[2px] bg-accent" />
            حلول ديجيتال جاهزة لبيزنس أقوى
          </span>

          <h1 className="mt-5 text-balance font-heading text-[34px] font-black leading-[1.3] text-white sm:text-5xl sm:leading-[1.25] lg:text-[56px]">
            بيزنسك يستاهل
            <span className="text-gradient-bright block">موقع يبيعلك</span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-[1.9] text-violet-100/90 sm:mt-5 sm:text-lg sm:leading-relaxed lg:mx-0">
            بنصمملك مواقع ومتاجر إلكترونية وأنظمة ذكية تساعدك تعرض شغلك، تستقبل
            طلباتك وتدير بيزنسك من مكان واحد.
          </p>

          <div className="mt-7 flex flex-col items-stretch justify-center gap-3 min-[420px]:flex-row sm:mt-8 lg:justify-start">
            <Link
              href="/consultation"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-l from-primary to-royal px-7 py-3.5 text-[15px] font-extrabold text-white shadow-lg shadow-primary/40 ring-1 ring-white/25 transition-transform duration-300 motion-safe:hover:-translate-y-0.5 sm:text-base"
            >
              ابدأ مشروعك الآن
              <Icon name="arrow-left" className="h-[18px] w-[18px]" />
            </Link>
            <Link
              href="/works"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-7 py-3.5 text-[15px] font-extrabold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] transition-colors duration-200 hover:bg-white/15 sm:text-base"
            >
              شوف أعمالنا
            </Link>
          </div>

          <ul className="mx-auto mt-8 grid max-w-md grid-cols-2 gap-x-4 gap-y-2.5 text-start lg:mx-0">
            {TRUST_ITEMS.map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm font-bold text-violet-50">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent ring-1 ring-accent/40">
                  <Icon name="check" className="h-3 w-3" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        {current ? (
          <div
            className="relative mx-auto w-full max-w-[540px] px-2 pb-10 pt-6 sm:px-6"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-10 h-44 rounded-full bg-primary/40 blur-3xl"
            />

            {/* مجسم اللابتوب */}
            <div className="relative rounded-[22px] border border-white/25 bg-white/10 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_24px_48px_-24px_rgba(0,0,0,0.7)]">
              <div aria-hidden="true" className="flex items-center gap-1.5 px-2 pb-2 pt-1">
                <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                <span className="h-2.5 w-2.5 rounded-full bg-accent/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/30" />
                <span className="ms-2 h-4 flex-1 rounded-full bg-white/10" />
              </div>
              <div className="overflow-hidden rounded-[14px] bg-night">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={current.image_url}
                  src={current.image_url}
                  alt={current.title}
                  width={960}
                  height={600}
                  fetchPriority="high"
                  decoding="async"
                  className="animate-fade-in aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>
            <div
              aria-hidden="true"
              className="mx-auto h-2.5 w-[72%] rounded-b-2xl bg-gradient-to-b from-white/25 to-white/5"
            />
            <p className="mt-3 text-center text-sm font-bold text-violet-100">
              من أعمالنا: {current.title}
            </p>

            {/* مجسم الموبايل */}
            {next ? (
              <div className="absolute -bottom-1 start-0 w-[26%] min-w-[92px] max-w-[132px] rounded-[20px] border border-white/30 bg-night/80 p-1.5 shadow-[0_20px_40px_-18px_rgba(0,0,0,0.8)] sm:start-1">
                <div aria-hidden="true" className="mx-auto mb-1.5 h-1 w-8 rounded-full bg-white/30" />
                <div className="overflow-hidden rounded-[14px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    key={next.image_url}
                    src={next.image_url}
                    alt={next.title}
                    width={360}
                    height={640}
                    loading="lazy"
                    decoding="async"
                    className="animate-fade-in aspect-[9/16] w-full object-cover"
                  />
                </div>
              </div>
            ) : null}

            {/* بطاقات إشعارات توضيحية */}
            <div className="animate-float absolute -top-1 end-0 flex items-center gap-2.5 rounded-2xl border border-white/30 bg-white/15 py-2 pe-3 ps-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_16px_32px_-18px_rgba(0,0,0,0.7)] backdrop-blur-md sm:end-2">
              <span className="glass-icon-dark flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-accent">
                <Icon name="bag" className="h-[18px] w-[18px]" />
              </span>
              <span>
                <span className="flex items-center gap-1.5 text-[13px] font-extrabold leading-tight text-white">
                  طلب جديد وصل
                  <span className="rounded-full bg-accent/20 px-1.5 py-px text-[10px] font-bold text-accent ring-1 ring-accent/40">
                    توضيحي
                  </span>
                </span>
                <span className="block text-xs leading-tight text-violet-200">
                  إشعار فوري على واتساب
                </span>
              </span>
            </div>

            <div className="animate-float-slow absolute bottom-16 end-0 hidden items-center gap-2.5 rounded-2xl border border-white/30 bg-white/15 py-2 pe-3 ps-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_16px_32px_-18px_rgba(0,0,0,0.7)] backdrop-blur-md sm:flex">
              <span className="glass-icon-dark flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-accent">
                <Icon name="calendar" className="h-[18px] w-[18px]" />
              </span>
              <span>
                <span className="flex items-center gap-1.5 text-[13px] font-extrabold leading-tight text-white">
                  تم تأكيد حجز
                  <span className="rounded-full bg-accent/20 px-1.5 py-px text-[10px] font-bold text-accent ring-1 ring-accent/40">
                    توضيحي
                  </span>
                </span>
                <span className="block text-xs leading-tight text-violet-200">
                  مواعيد منظمة من غير لخبطة
                </span>
              </span>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
