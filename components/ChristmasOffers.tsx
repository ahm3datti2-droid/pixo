"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "./Icons";
import {
  christmasActiveOffers,
  christmasWhatsAppLink,
  formatChristmasPrice,
  type ChristmasOffer,
} from "@/lib/christmas";

const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

function OfferImage({ id, priority }: { id: string; priority?: boolean }) {
  return (
    <picture>
      <source media="(min-width: 768px)" srcSet={`/images/christmas/${id}-desktop.webp`} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/images/christmas/${id}-mobile.webp`}
        alt=""
        width={960}
        height={720}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        className="h-auto w-full object-contain"
      />
    </picture>
  );
}

function OfferHeaderImage({ offer }: { offer: ChristmasOffer }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/images/christmas-headers/${offer.id}-mobile.webp`}
      alt={`عرض الكريسماس: ${offer.title} بسعر ${formatChristmasPrice(offer)}`}
      width={960}
      height={720}
      loading="lazy"
      className="h-auto w-full object-contain"
    />
  );
}

function PriceText({ offer }: { offer: ChristmasOffer }) {
  return (
    <p className="text-2xl font-extrabold text-primary dark:text-cyan-300">
      <bdi>{offer.priceEGP.toLocaleString("en-US")}</bdi> جنيه
      {offer.billing === "monthly" ? <span className="text-base"> شهريًا</span> : null}
    </p>
  );
}

export default function ChristmasOffers() {
  const offers = christmasActiveOffers();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      const id = window.location.hash.replace("#", "");
      setSelectedId(offers.some((offer) => offer.id === id) ? id : null);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selected = offers.find((offer) => offer.id === selectedId) ?? null;
  const minPrice = offers.length ? Math.min(...offers.map((offer) => offer.priceEGP)) : null;

  const openDetails = (id: string) => {
    sessionStorage.setItem("christmas-scroll", String(window.scrollY));
    window.location.hash = id;
  };

  const backToOffers = () => {
    history.pushState(null, "", "/christmas");
    setSelectedId(null);
    const y = Number(sessionStorage.getItem("christmas-scroll") ?? 0);
    requestAnimationFrame(() => window.scrollTo({ top: y }));
  };

  if (selected) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <button
          type="button"
          onClick={backToOffers}
          className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-primary/30 px-4 py-2 text-sm font-extrabold text-primary dark:text-violet-200"
        >
          <Icon name="arrow-left" className="h-4 w-4 rotate-180" />
          عودة للعروض
        </button>
        <div className="overflow-hidden rounded-[28px] shadow-lg">
          <OfferImage id={selected.id} priority />
        </div>
        <h2 className="mt-6 text-3xl font-extrabold text-ink dark:text-white">
          {selected.title}
        </h2>
        <p className="mt-2 text-secondary dark:text-slate-300">{selected.sub}</p>
        <div className="mt-4">
          <PriceText offer={selected} />
        </div>
        <ul className="mt-5 space-y-2.5">
          {selected.details.map((detail) => (
            <li key={detail} className="flex items-start gap-2 text-ink dark:text-slate-100">
              <Icon name="check" className="mt-1 h-5 w-5 shrink-0 text-primary" />
              <span>{detail}</span>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm text-secondary dark:text-slate-300">
          الخدمة الأصلية:{" "}
          <Link href={selected.serviceHref} className="font-bold text-primary underline">
            {selected.serviceName}
          </Link>
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a
            href={christmasWhatsAppLink(selected)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 font-extrabold text-white shadow-md"
          >
            <Icon name="whatsapp" className="h-5 w-5" />
            اطلب على واتساب
          </a>
          <a
            href="tel:+201117543009"
            className="inline-flex items-center gap-2 rounded-full border border-primary/30 px-6 py-3 font-extrabold text-primary dark:text-violet-200"
          >
            <Icon name="phone" className="h-5 w-5" />
            <bdi>01117543009</bdi>
          </a>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        <div className="relative overflow-hidden rounded-[28px] shadow-lg">
          <OfferImage id="hero" priority />
          <div className="absolute inset-y-0 right-0 flex w-[60%] flex-col items-start justify-center gap-1 p-4 text-right text-white sm:w-[55%] sm:gap-2 sm:p-10">
            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold text-white backdrop-blur sm:text-sm">
              {ARABIC_DIGITS[offers.length] ?? offers.length} عروض لبيزنسك
            </span>
            <h1 className="text-2xl font-extrabold leading-snug text-white drop-shadow sm:text-5xl">
              عروض الكريسماس
            </h1>
            <p className="text-xs font-bold leading-relaxed text-white drop-shadow sm:text-xl">
              ابدأ السنة الجديدة بطلّة تليق بشغلك
            </p>
            {minPrice !== null ? (
              <p className="text-sm font-extrabold text-cyan-300 drop-shadow sm:text-2xl">
                تبدأ من <bdi>{minPrice.toLocaleString("en-US")}</bdi> جنيه
              </p>
            ) : null}
          </div>
        </div>
        <div className="mt-6 text-center">
          <a
            href="#offers"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-l from-primary to-royal px-7 py-3 font-extrabold text-white shadow-md shadow-primary/30"
          >
            <Icon name="gift" className="h-5 w-5" />
            اختار عرضك
          </a>
        </div>
      </section>

      <section id="offers" className="mx-auto max-w-6xl scroll-mt-28 px-4 py-12 sm:px-6">
        <div className="flex flex-wrap justify-center gap-6">
          {offers.map((offer) => (
            <article
              key={offer.id}
              className="flex w-full flex-col overflow-hidden rounded-[24px] bg-white shadow-md dark:bg-plum sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
            >
              <OfferHeaderImage offer={offer} />
              <div className="flex flex-1 flex-col p-5">
                <div className="mt-auto flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openDetails(offer.id)}
                    className="rounded-full border border-primary/30 px-4 py-2 text-sm font-extrabold text-primary dark:text-violet-200"
                  >
                    تفاصيل العرض
                  </button>
                  <a
                    href={christmasWhatsAppLink(offer)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`اطلب ${offer.title} على واتساب بسعر ${formatChristmasPrice(offer)}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-sm font-extrabold text-white"
                  >
                    <Icon name="whatsapp" className="h-4 w-4" />
                    اطلب على واتساب
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
