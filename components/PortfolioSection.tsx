"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { PortfolioItem } from "@/lib/types";
import { CASE_STUDIES, caseStudyForLink } from "@/lib/case-studies";
import { whatsappLink } from "@/lib/utils";
import Reveal from "@/components/Reveal";
import WhatsAppButton from "@/components/WhatsAppButton";

/**
 * معرض أعمال مختصر في الرئيسية بفلاتر.
 * خريطة الفلاتر (صادقة مع بيانات التصنيف الحالية، والفلاتر ممكن تتداخل):
 * - مشاريع Pixo: اسم نطاق الرابط من نطاقاتنا الخاصة.
 * - المتاجر: التصنيف فيه «متجر».
 * - الأنظمة: التصنيف فيه «نظام» أو «دليل أسعار» أو «إدارة».
 * - المنصات: التصنيف فيه «منصة» أو «دليل خدمات» أو «دروس» أو «ذكاء أعمال».
 * - المواقع: أي مشروع مش داخل في اللي فات (مواقع تعريفية وحجز وأتيليه وغيرها).
 * - الكل: كل المشاريع.
 */
const OWN_HOSTS = new Set(["ismailiahub.com", "urbano1.app", "telkebir.com", "pixoeg.store"]);

type FilterId = "all" | "stores" | "sites" | "systems" | "platforms" | "own";

const FILTERS: { id: FilterId; label: string }[] = [
  { id: "all", label: "الكل" },
  { id: "stores", label: "المتاجر" },
  { id: "sites", label: "المواقع" },
  { id: "systems", label: "الأنظمة" },
  { id: "platforms", label: "المنصات" },
  { id: "own", label: "مشاريع Pixo" },
];

/** تدرجات زخرفية لخلفية الكارت حسب الترتيب — ديكور بس، مش بيانات */
const TINTS = [
  "from-violet-100 via-mist to-white dark:from-primary/20 dark:via-white/5 dark:to-white/5",
  "from-sky-100 via-mist to-white dark:from-accent/15 dark:via-white/5 dark:to-white/5",
  "from-rose-100 via-mist to-white dark:from-rose-400/15 dark:via-white/5 dark:to-white/5",
  "from-emerald-100 via-mist to-white dark:from-emerald-400/15 dark:via-white/5 dark:to-white/5",
  "from-amber-100 via-mist to-white dark:from-amber-400/15 dark:via-white/5 dark:to-white/5",
  "from-indigo-100 via-mist to-white dark:from-indigo-400/20 dark:via-white/5 dark:to-white/5",
];

function hostOf(link: string | null): string | null {
  if (!link) return null;
  try {
    return new URL(link).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

function matches(item: PortfolioItem, filter: FilterId): boolean {
  const category = item.category ?? "";
  const isStore = category.includes("متجر");
  const isSystem = /نظام|دليل أسعار|إدارة/.test(category);
  const isPlatform = /منصة|دليل خدمات|دروس|ذكاء أعمال/.test(category);
  const host = hostOf(item.link);
  switch (filter) {
    case "all":
      return true;
    case "stores":
      return isStore;
    case "systems":
      return isSystem;
    case "platforms":
      return isPlatform;
    case "sites":
      return !isStore && !isSystem && !isPlatform;
    case "own":
      return host !== null && OWN_HOSTS.has(host);
  }
}

function WorkCard({
  item,
  index,
  whatsappNumber,
}: {
  item: PortfolioItem;
  index: number;
  whatsappNumber: string;
}) {
  // مشروع متوقف (دراسة حالته url: null زي EL FASL) رابطه ميت:
  // بنخفي زر الزيارة وبنعرض دراسة الحالة بدلاً منه، زي WorksExplorer.
  const stoppedStudy = CASE_STUDIES.find((c) => c.url === null && c.title === item.title) ?? null;
  const study = caseStudyForLink(item.link) ?? stoppedStudy;
  const host = hostOf(item.link);
  const own = host !== null && OWN_HOSTS.has(host);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_4px_32px_-16px_rgba(20,20,25,0.12)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_28px_56px_-24px_rgba(81,53,232,0.35)] dark:border-white/10 dark:bg-white/[0.04]">
      <div className={`bg-gradient-to-br p-4 pb-0 ${TINTS[index % TINTS.length]}`}>
        {/* إطار متصفح */}
        <div className="overflow-hidden rounded-t-2xl border border-line bg-white shadow-lg shadow-primary/10 dark:border-white/10 dark:bg-night">
          <div className="flex items-center gap-2 border-b border-line bg-mist px-3 py-2 dark:border-white/10 dark:bg-white/5">
            <span className="flex gap-1">
              <span className="h-2 w-2 rounded-full bg-[#FF5F57]" />
              <span className="h-2 w-2 rounded-full bg-[#FEBC2E]" />
              <span className="h-2 w-2 rounded-full bg-[#28C840]" />
            </span>
            <span
              dir="ltr"
              className="font-latin mx-auto max-w-[180px] flex-1 truncate rounded-full bg-white px-2.5 py-0.5 text-center text-[10px] font-semibold text-secondary dark:bg-white/10 dark:text-slate-300"
            >
              {host ?? "pixoeg.store"}
            </span>
            <span className="w-8" />
          </div>
          <div className="relative overflow-hidden">
            {item.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.image_url}
                alt={item.title}
                loading="lazy"
                className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
              />
            ) : (
              <div className="flex aspect-[16/10] w-full items-center justify-center bg-gradient-to-br from-primary to-[#5135E8] font-heading text-5xl font-extrabold text-white">
                {item.title.trim().charAt(0)}
              </div>
            )}
            {own && (
              <span className="absolute start-3 top-3 rounded-full bg-ink/70 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
                مشروع خاص بـ Pixo
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-heading text-xl font-bold text-ink dark:text-white">{item.title}</h3>
        {item.category && (
          <p className="mt-1.5 text-sm leading-relaxed text-secondary dark:text-slate-400">{item.category}</p>
        )}
        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          {item.link && !stoppedStudy ? (
            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-primary/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#5135E8]"
            >
              زيارة المشروع
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3.5 w-3.5"
              >
                <path d="M7 17 17 7" />
                <path d="M8 7h9v9" />
              </svg>
            </a>
          ) : study ? (
            <Link
              href={`/works/${study.slug}`}
              className="inline-flex items-center rounded-full bg-primary px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-primary/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#5135E8]"
            >
              شوف التفاصيل
            </Link>
          ) : null}
          <WhatsAppButton
            href={whatsappLink(whatsappNumber, `عايز مشروع زي ${item.title}`)}
            source="home-works"
            className="inline-flex items-center rounded-full bg-[#25D366] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-green-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:brightness-95"
          >
            عايز مشروع زيه
          </WhatsAppButton>
        </div>
      </div>
    </article>
  );
}

export default function PortfolioSection({
  portfolio,
  whatsappNumber,
}: {
  portfolio: PortfolioItem[];
  whatsappNumber: string;
}) {
  const [active, setActive] = useState<FilterId>("all");

  const counts = useMemo(() => {
    const map = new Map<FilterId, number>();
    for (const filter of FILTERS) {
      map.set(filter.id, portfolio.filter((item) => matches(item, filter.id)).length);
    }
    return map;
  }, [portfolio]);

  const visible = useMemo(
    () =>
      portfolio
        .filter((item) => matches(item, active))
        .sort((a, b) => b.sort_order - a.sort_order)
        .slice(0, 9),
    [portfolio, active]
  );

  if (portfolio.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-white py-20 dark:bg-night sm:py-28">
      <div className="pointer-events-none absolute -top-32 end-0 h-80 w-80 rounded-full bg-primary/10 blur-3xl dark:bg-primary/15" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-bold text-primary dark:text-violet-300">سابقة أعمالنا</p>
          <h2 className="mt-3 font-heading text-3xl font-extrabold leading-snug text-ink dark:text-white sm:text-5xl sm:leading-snug">
            شغلنا بيتكلم عننا
          </h2>
          <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-secondary dark:text-slate-400">
            {portfolio.length.toLocaleString("ar-EG")} مشروع منشور وشغال دلوقتي — ادخل شوفهم بنفسك،
            ولو عجبك مشروع قولنا نعملك زيه.
          </p>
        </Reveal>

        <Reveal delay={80}>
          <div
            className="mt-10 flex flex-wrap items-center justify-center gap-2"
            role="group"
            aria-label="فلترة المشاريع"
          >
            {FILTERS.map((filter) => {
              const selected = active === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActive(filter.id)}
                  className={`rounded-full border px-4 py-2.5 text-sm font-bold transition-all duration-300 ${
                    selected
                      ? "border-primary bg-primary text-white shadow-lg shadow-primary/25"
                      : "border-line bg-white text-ink hover:border-primary/50 hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-violet-300 dark:hover:text-violet-200"
                  }`}
                >
                  {filter.label}
                  <span className={`ms-1.5 text-xs font-semibold ${selected ? "text-white/80" : "text-secondary dark:text-slate-400"}`}>
                    {(counts.get(filter.id) ?? 0).toLocaleString("ar-EG")}
                  </span>
                </button>
              );
            })}
          </div>
        </Reveal>

        {visible.length === 0 ? (
          <div className="mx-auto mt-12 max-w-xl rounded-[28px] border border-dashed border-line p-10 text-center dark:border-white/15">
            <p className="font-heading text-lg font-bold text-ink dark:text-white">
              مفيش مشاريع في التصنيف ده لسه
            </p>
            <p className="mt-2 text-sm leading-relaxed text-secondary dark:text-slate-400">
              بنضيف شغل جديد أول بأول. شوف كل المشاريع، أو كلمنا واتساب وقولنا عايز تعمل إيه.
            </p>
            <button
              type="button"
              onClick={() => setActive("all")}
              className="mt-5 inline-flex items-center rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-primary/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#5135E8]"
            >
              شوف كل المشاريع
            </button>
          </div>
        ) : (
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((item, i) => (
              <div
                key={`${active}-${item.id}`}
                className="animate-fade-up h-full"
                style={{ animationDelay: `${(i % 3) * 80}ms` }}
              >
                <WorkCard item={item} index={i} whatsappNumber={whatsappNumber} />
              </div>
            ))}
          </div>
        )}

        <Reveal className="mt-12 text-center">
          <Link
            href="/works"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-8 py-3.5 font-bold text-ink transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-violet-300 dark:hover:text-violet-200"
          >
            شوف كل الأعمال
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
