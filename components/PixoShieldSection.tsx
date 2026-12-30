"use client";

import { useState } from "react";
import Link from "next/link";
import shield from "@/lib/shield.json";
import { Icon } from "./Icons";

type Cycle = "monthly" | "annual";

const fmt = (n: number) => n.toLocaleString("en-US");

function responseLabel(minutes: number) {
  if (minutes === 120) return "بدء الاستجابة خلال ساعتين";
  if (minutes === 60) return "بدء الاستجابة خلال ساعة";
  return `بدء الاستجابة خلال ${minutes} دقيقة`;
}

function WideHeader({
  asset,
  title,
  desc,
  children,
  eager = false,
}: {
  asset: string;
  title: string;
  desc: string;
  children?: React.ReactNode;
  eager?: boolean;
}) {
  return (
    <div className="relative overflow-hidden rounded-[28px] bg-night text-white shadow-[0_18px_44px_rgba(42,22,96,0.28)]">
      <picture>
        <source media="(max-width: 639px)" srcSet={`/images/shield/mobile/${asset}.webp`} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/images/shield/desktop/${asset}.webp`}
          alt=""
          width={1600}
          height={540}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-left"
        />
      </picture>
      <div className="absolute inset-0 bg-gradient-to-l from-night/95 via-night/70 to-transparent" aria-hidden="true" />
      <div className="relative flex min-h-[360px] flex-col justify-start p-6 sm:min-h-[320px] sm:justify-center sm:p-10 lg:max-w-[62%]">
        <h3 className="text-balance font-heading text-white text-[26px] font-black leading-[1.35] sm:text-4xl">{title}</h3>
        <p className="mt-3 max-w-xl text-[15px] leading-[1.9] text-white/85 sm:text-base">{desc}</p>
        {children}
      </div>
    </div>
  );
}

export default function PixoShieldSection() {
  const [cycle, setCycle] = useState<Cycle>("monthly");
  const annual = cycle === "annual";

  return (
    <section id="pixo-shield" className="scroll-mt-28 bg-white py-12 dark:bg-plum sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-mist px-3.5 py-1.5 text-[13px] font-bold text-primary dark:border-white/15 dark:bg-white/5 dark:text-violet-200">
            <Icon name="shield" className="h-4 w-4" />
            <bdi dir="ltr" className="font-latin">Pixo Shield</bdi>
            <span>للأفراد</span>
          </span>
          <h2 className="mt-4 text-balance font-heading text-[28px] font-black leading-[1.35] text-ink dark:text-white sm:text-4xl">
            الحراسة الرقمية الشخصية
          </h2>
        </div>

        <WideHeader asset={shield.hero.asset} title={shield.hero.title} desc={shield.hero.desc} eager>
          <p className="mt-4 text-lg font-extrabold">
            الباقات من <bdi dir="ltr" className="font-latin">{fmt(shield.plans[0].monthly)}</bdi> جنيه شهريًا
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href="#pixo-shield-plans" className="rounded-full bg-white px-6 py-3 text-sm font-extrabold text-primary shadow transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              قارن الباقات
            </a>
            <Link href="/consultation?service=Pixo%20Shield" className="rounded-full border border-white/50 bg-white/10 px-6 py-3 text-sm font-extrabold text-white backdrop-blur transition-colors duration-200 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              احجز استشارة خاصة
            </Link>
          </div>
        </WideHeader>

        <div className="mt-8 rounded-[28px] border border-line bg-mist p-5 dark:border-white/10 dark:bg-white/5 sm:p-7">
          <h3 className="font-heading text-lg font-extrabold text-ink dark:text-white">كل الباقات تشمل</h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {shield.sharedFeatures.map((f) => (
              <li key={f} className="flex items-start gap-2 text-[15px] font-semibold leading-[1.8] text-secondary dark:text-slate-200">
                <Icon name="check" className="mt-1 h-5 w-5 shrink-0 text-primary dark:text-violet-300" />
                {f}
              </li>
            ))}
            <li className="flex items-start gap-2 text-[15px] font-semibold leading-[1.8] text-secondary dark:text-slate-200">
              <Icon name="shield" className="mt-1 h-5 w-5 shrink-0 text-primary dark:text-violet-300" />
              خصوصيتك محفوظة، ومن غير ما نطلب كلمة مرور أو رمز تحقق
            </li>
          </ul>
        </div>

        <div id="pixo-shield-plans" className="mt-12 scroll-mt-28">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h3 className="font-heading text-2xl font-black text-ink dark:text-white sm:text-3xl">باقات الحراسة</h3>
              <p className="mt-2 text-[15px] leading-[1.9] text-secondary dark:text-slate-300">
                اختار مستوى التغطية المناسب لحساباتك وسرعة الاستجابة اللي محتاجها.
              </p>
            </div>
            <div role="group" aria-label="دورة السداد" className="flex rounded-full border border-line bg-mist p-1 dark:border-white/15 dark:bg-white/5">
              {([
                ["monthly", "شهري"],
                ["annual", "سنوي بخصم 10%"],
              ] as [Cycle, string][]).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={cycle === value}
                  onClick={() => setCycle(value)}
                  className={`rounded-full px-4 py-2 text-sm font-extrabold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-primary ${
                    cycle === value ? "bg-primary text-white shadow-md shadow-primary/30" : "text-secondary hover:text-ink dark:text-slate-200 dark:hover:text-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {annual ? (
            <div className="mt-6">
              <WideHeader asset={shield.annual.asset} title={shield.annual.title} desc={shield.annual.desc} />
            </div>
          ) : null}

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {shield.plans.map((plan) => (
              <article key={plan.id} className="flex flex-col overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_16px_40px_rgba(108,77,255,0.10)] dark:border-white/10 dark:bg-white/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/images/shield/card/${plan.asset}.webp`}
                  alt={`باقة ${plan.name} من Pixo Shield`}
                  width={960}
                  height={540}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/9] w-full object-cover"
                />
                <div className="flex flex-1 flex-col p-5">
                  <h4 className="font-heading text-xl font-black text-ink dark:text-white">
                    <bdi dir="ltr" className="font-latin">{plan.name}</bdi>
                  </h4>
                  <p className="mt-3 text-ink dark:text-white">
                    <bdi dir="ltr" className="font-latin text-[26px] font-black">{fmt(annual ? plan.annual : plan.monthly)}</bdi>{" "}
                    <span className="text-sm font-bold">جنيه {annual ? "سنويًا" : "شهريًا"}</span>
                  </p>
                  {annual ? (
                    <p className="mt-1 text-sm font-bold text-emerald-600 dark:text-emerald-300">
                      توفير <bdi dir="ltr" className="font-latin">{fmt(plan.annualSaving)}</bdi> جنيه مقابل 12 شهرًا
                    </p>
                  ) : null}
                  <ul className="mt-4 flex-1 space-y-2 border-t border-primary/10 pt-4 text-sm font-semibold leading-[1.8] text-secondary dark:border-white/10 dark:text-slate-200">
                    <li>حتى {plan.accounts} حسابات</li>
                    <li>{plan.supportHoursPerDay === 24 ? "دعم 24/7" : `دعم ${plan.supportHoursPerDay} ساعة يوميًا`}</li>
                    <li>{responseLabel(plan.responseMinutes)}</li>
                    {plan.personalOfficer ? <li>مسؤول أمني شخصي</li> : null}
                    {plan.dedicatedTeam ? <li>فريق مخصص</li> : null}
                    <li>تقرير {plan.report}</li>
                  </ul>
                  <Link
                    href={`/consultation?service=${encodeURIComponent(`Pixo Shield — ${plan.name}`)}&cycle=${cycle}`}
                    className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-extrabold text-white transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:bg-white dark:text-ink"
                  >
                    اطلب الباقة
                    <Icon name="arrow-left" className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-12">
          <WideHeader asset={shield.servicesIntro.asset} title={shield.servicesIntro.title} desc={shield.servicesIntro.desc} />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shield.services.map((service) => (
              <article key={service.id} className="flex flex-col overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_16px_40px_rgba(108,77,255,0.10)] dark:border-white/10 dark:bg-white/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/images/shield/card/${service.asset}.webp`}
                  alt={service.title}
                  width={960}
                  height={540}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/9] w-full object-cover"
                />
                <div className="flex flex-1 flex-col p-5">
                  <h4 className="font-heading text-lg font-extrabold text-ink dark:text-white">{service.title}</h4>
                  <p className="mt-1.5 flex-1 text-sm leading-[1.85] text-secondary dark:text-slate-300">{service.desc}</p>
                  <p className="mt-4 border-t border-primary/10 pt-3.5 font-extrabold text-ink dark:border-white/10 dark:text-white">
                    {service.startingAt ? "من " : ""}
                    <bdi dir="ltr" className="font-latin">{fmt(service.amount)}</bdi> جنيه
                  </p>
                  <Link
                    href={`/consultation?service=${encodeURIComponent(`Pixo Shield — ${service.title}`)}`}
                    className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-extrabold text-white transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:bg-white dark:text-ink"
                  >
                    اطلب الخدمة
                    <Icon name="arrow-left" className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-12">
          <WideHeader asset={shield.consultation.asset} title={shield.consultation.title} desc={shield.consultation.desc}>
            <div className="mt-5">
              <Link href="/consultation?service=Pixo%20Shield" className="inline-flex rounded-full bg-white px-6 py-3 text-sm font-extrabold text-primary shadow transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                احجز استشارة خاصة
              </Link>
            </div>
          </WideHeader>
          <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold leading-[1.9] text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-100">
            {shield.note} لا نعد بمنع الاختراق أو ضمان استرداد الحساب، والأسعار ومواعيد التغطية والاستجابة مقترحة للمراجعة قبل النشر.
          </p>
        </div>
      </div>
    </section>
  );
}
