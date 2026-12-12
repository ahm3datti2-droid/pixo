"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import type { PortfolioItem, Product } from "@/lib/types";
import { formatPrice, whatsappLink } from "@/lib/utils";
import { caseStudyForLink } from "@/lib/case-studies";
import WhatsAppButton from "@/components/WhatsAppButton";

interface BusinessType {
  id: string;
  label: string;
  icon: ReactNode;
  slugs: string[];
  workHost: string | null;
}

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-7 w-7"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const BUSINESS_TYPES: BusinessType[] = [
  {
    id: "restaurant",
    label: "مطعم أو كافيه",
    icon: (
      <Icon>
        <path d="M4 2v7a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V2" />
        <path d="M6 2v20" />
        <path d="M20 15V2a5 5 0 0 0-4 5v6a2 2 0 0 0 2 2h2Zm0 0v7" />
      </Icon>
    ),
    slugs: [
      "منيو-ديجيتال-qr-للمطاعم-والكافيهات",
      "30-قالب-بوست-جاهز-للمطاعم",
      "صور-منتجات-احترافية-بالذكاء-الاصطناعي",
      "باقة-تسويق-basic",
    ],
    workHost: null,
  },
  {
    id: "clinic",
    label: "عيادة أو مركز طبي",
    icon: (
      <Icon>
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        <path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27" />
      </Icon>
    ),
    slugs: ["نظام-حجز-للعيادات-والصالونات", "لوجو-وهوية-بصرية", "باقة-تسويق-basic"],
    workHost: "hebaramadan.com",
  },
  {
    id: "shop",
    label: "محل تجاري",
    icon: (
      <Icon>
        <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
        <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
        <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
        <path d="M2 7h20" />
        <path d="M22 7v3a2 2 0 0 1-2 2 2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7" />
      </Icon>
    ),
    slugs: [
      "متجر-إلكتروني-بطلب-على-واتساب",
      "لوجو-وهوية-بصرية",
      "فيديو-موشن-جرافيك-لافتتاح-محل",
      "صور-منتجات-احترافية-بالذكاء-الاصطناعي",
    ],
    workHost: "alhakamdar.store",
  },
  {
    id: "real-estate",
    label: "شركة عقارات",
    icon: (
      <Icon>
        <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
        <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
        <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
        <path d="M10 6h4" />
        <path d="M10 10h4" />
        <path d="M10 14h4" />
        <path d="M10 18h4" />
      </Icon>
    ),
    slugs: [
      "متجر-إلكتروني-بطلب-على-واتساب",
      "باقة-تسويق-professional",
      "فيديو-موشن-جرافيك-لافتتاح-محل",
    ],
    workHost: "urbano1.app",
  },
  {
    id: "education",
    label: "مركز تعليمي",
    icon: (
      <Icon>
        <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" />
        <path d="M22 10v6" />
        <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" />
      </Icon>
    ),
    slugs: ["نظام-حجز-للعيادات-والصالونات", "باقة-تسويق-basic", "لوجو-وهوية-بصرية"],
    workHost: "drsak.online",
  },
  {
    id: "ecommerce",
    label: "متجر إلكتروني",
    icon: (
      <Icon>
        <circle cx="8" cy="21" r="1" />
        <circle cx="19" cy="21" r="1" />
        <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
      </Icon>
    ),
    slugs: [
      "متجر-إلكتروني-بطلب-على-واتساب",
      "باقة-البداية-الكاملة-متجر-تسويق",
      "صور-منتجات-احترافية-بالذكاء-الاصطناعي",
      "باقة-تسويق-professional",
    ],
    workHost: "mekkawy-ismalia.store",
  },
  {
    id: "services",
    label: "شركة خدمات",
    icon: (
      <Icon>
        <path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        <rect width="20" height="14" x="2" y="6" rx="2" />
      </Icon>
    ),
    slugs: ["بيزنسك-أونلاين-في-48-ساعة", "لوجو-وهوية-بصرية", "باقة-تسويق-basic"],
    workHost: "ismailiahub.com",
  },
  {
    id: "new-project",
    label: "مشروع جديد",
    icon: (
      <Icon>
        <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
        <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
        <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
        <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
      </Icon>
    ),
    slugs: [
      "بيزنسك-أونلاين-في-48-ساعة",
      "لوجو-وهوية-بصرية",
      "باقة-البداية-الكاملة-متجر-تسويق",
    ],
    workHost: null,
  },
];

function hostOf(url: string | null): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

export default function BusinessPicker({
  products,
  portfolio,
  whatsappNumber,
}: {
  products: Product[];
  portfolio: PortfolioItem[];
  whatsappNumber: string;
}) {
  const [selectedId, setSelectedId] = useState(BUSINESS_TYPES[0].id);
  const [shown, setShown] = useState(false);

  const selected = BUSINESS_TYPES.find((t) => t.id === selectedId) ?? BUSINESS_TYPES[0];

  useEffect(() => {
    setShown(false);
    const raf = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(raf);
  }, [selectedId]);

  const recommended = useMemo(
    () =>
      selected.slugs
        .map((slug) => products.find((p) => p.slug === slug))
        .filter((p): p is Product => Boolean(p)),
    [products, selected]
  );

  const work = useMemo(
    () =>
      selected.workHost
        ? (portfolio.find((w) => hostOf(w.link) === selected.workHost) ?? null)
        : null,
    [portfolio, selected]
  );
  const workStudy = work ? caseStudyForLink(work.link) : null;

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4" role="tablist" aria-label="نوع البيزنس">
        {BUSINESS_TYPES.map((type) => {
          const active = type.id === selectedId;
          return (
            <button
              key={type.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedId(type.id)}
              className={`flex flex-col items-center gap-2.5 rounded-2xl border px-3 py-5 text-center transition-all duration-300 hover:-translate-y-0.5 ${
                active
                  ? "border-primary bg-primary-light/50 shadow-[0_12px_40px_-12px_rgba(108,77,255,0.35)] dark:border-primary dark:bg-primary/15"
                  : "border-slate-200/70 bg-white shadow-[0_2px_20px_-6px_rgba(26,26,46,0.08)] hover:border-primary/50 dark:border-white/10 dark:bg-white/5 dark:hover:border-violet-300/50"
              }`}
            >
              <span
                className={
                  active
                    ? "text-primary dark:text-violet-300"
                    : "text-slate-400 dark:text-slate-500"
                }
              >
                {type.icon}
              </span>
              <span
                className={`text-sm font-bold leading-snug sm:text-base ${
                  active ? "text-primary dark:text-violet-200" : "text-ink dark:text-white"
                }`}
              >
                {type.label}
              </span>
            </button>
          );
        })}
      </div>

      <div
        key={selected.id}
        className={`mt-8 transition-all duration-500 ease-out ${
          shown ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
        }`}
      >
        <p className="mb-5 text-center text-base font-bold text-ink dark:text-white sm:text-lg">
          الحلول المناسبة لـ{selected.label}
        </p>

        {recommended.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {recommended.map((product) => {
              const imageUrl = product.images[0]?.url;
              return (
                <div
                  key={product.id}
                  className="flex gap-4 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_2px_20px_-6px_rgba(26,26,46,0.08)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_40px_-12px_rgba(108,77,255,0.25)] dark:border-white/10 dark:bg-white/5"
                >
                  {imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imageUrl}
                      alt={product.name}
                      className="h-20 w-20 shrink-0 rounded-xl object-cover sm:h-24 sm:w-24"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-2xl font-extrabold text-white sm:h-24 sm:w-24">
                      {product.name.trim().charAt(0)}
                    </div>
                  )}
                  <div className="flex min-w-0 flex-1 flex-col">
                    <h3 className="font-bold leading-snug text-ink dark:text-white">{product.name}</h3>
                    <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                      {product.short_description}
                    </p>
                    <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
                      <span className="text-lg font-extrabold text-ink dark:text-white">
                        {formatPrice(product.price)}
                      </span>
                      {product.old_price && product.old_price > product.price ? (
                        <span className="text-sm text-slate-400 line-through">
                          {formatPrice(product.old_price)}
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Link
                        href={`/products/${encodeURIComponent(product.slug)}`}
                        className="inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-sm font-bold text-white shadow-md shadow-primary/25 transition-all duration-300 hover:bg-primary-dark"
                      >
                        اطلب دلوقتي
                      </Link>
                      <WhatsAppButton
                        href={whatsappLink(
                          whatsappNumber,
                          `أهلاً Pixo، عندي ${selected.label} وعايز أستفسر عن «${product.name}»`
                        )}
                        source="business-picker"
                        className="inline-flex items-center justify-center rounded-full border border-[#25D366]/60 px-4 py-2 text-sm font-bold text-[#128C4B] transition-all duration-300 hover:bg-[#25D366]/10 dark:text-[#25D366]"
                      >
                        استفسر واتساب
                      </WhatsAppButton>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-center leading-relaxed text-slate-500 dark:text-slate-400">
            كلمنا واتساب وهنرشح لك الحل المناسب لبيزنسك.
          </p>
        )}

        {work ? (
          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_2px_20px_-6px_rgba(26,26,46,0.08)] dark:border-white/10 dark:bg-white/5 sm:flex">
            {work.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={work.image_url}
                alt={work.title}
                className="aspect-[16/10] w-full object-cover sm:aspect-auto sm:w-64 sm:shrink-0"
                loading="lazy"
              />
            ) : (
              <div className="flex aspect-[16/10] w-full items-center justify-center bg-gradient-to-br from-primary to-accent text-4xl font-extrabold text-white sm:aspect-auto sm:w-64 sm:shrink-0">
                {work.title.trim().charAt(0)}
              </div>
            )}
            <div className="flex flex-col justify-center p-5 sm:p-6">
              <p className="text-sm font-bold text-primary dark:text-violet-300">مثال من شغلنا</p>
              <h3 className="mt-1.5 text-lg font-bold text-ink dark:text-white">{work.title}</h3>
              {work.category ? (
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{work.category}</p>
              ) : null}
              <Link
                href={workStudy ? `/works/${workStudy.slug}` : "/works"}
                className="mt-3 inline-block text-sm font-bold text-primary dark:text-violet-300"
              >
                شوف التفاصيل ←
              </Link>
            </div>
          </div>
        ) : null}

        <div className="mt-8 text-center">
          <WhatsAppButton
            href={whatsappLink(
              whatsappNumber,
              `أهلاً Pixo، عندي ${selected.label} وعايز حل زي ده لبيزنسي`
            )}
            source="business-picker"
            className="inline-flex w-full items-center justify-center rounded-full bg-[#25D366] px-7 py-3.5 font-bold text-white shadow-lg shadow-green-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:brightness-95 sm:w-auto"
          >
            عايز حل زي ده لبيزنسي
          </WhatsAppButton>
        </div>
      </div>
    </div>
  );
}
