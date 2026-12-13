"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { PortfolioItem } from "@/lib/types";
import { CASE_STUDIES, caseStudyForLink } from "@/lib/case-studies";
import { whatsappLink } from "@/lib/utils";
import Reveal from "@/components/Reveal";
import WhatsAppButton from "@/components/WhatsAppButton";

/**
 * معرض الأعمال: هيرو داكن جريء، فلاتر بتصنيفات واضحة وعدد حقيقي،
 * قسم «مشاريع العملاء» وقسم «مشاريع Pixo الخاصة» منفصلين دايماً.
 * المشاريع الخاصة بتتعرّف من اسم نطاق الرابط (من غير www).
 */
const OWN_HOSTS = new Set(["telkebir.com", "ismailiahub.com", "urbano1.app", "pixoeg.store"]);

/** متجر Pixo نفسه غالباً مش موجود في جدول portfolio، فبنضيفه من الكود لو غايب */
const PIXO_OWN_ENTRY: PortfolioItem = {
  id: "work-pixo-own",
  title: "Pixo — متجر الحلول الرقمية",
  image_url: "/images/pixo-dashboard-wide.jpg",
  link: "https://www.pixoeg.store",
  category: "منصة بيع خدمات رقمية وحلول ذكاء اصطناعي",
  sort_order: 0,
  created_at: "",
};

function hostOf(link: string | null): string | null {
  if (!link) return null;
  try {
    const url = new URL(link);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

const OWN_TITLES = ["pixo", "دليل خدمات الإسماعيلية", "خدمات التل الكبير", "أوربانو", "urbano"];

function isOwnProject(item: PortfolioItem): boolean {
  const host = hostOf(item.link);
  if (host !== null && OWN_HOSTS.has(host)) return true;
  // لو الرابط ناقص في قاعدة البيانات، الاسم بيحسم: مشاريع Pixo الخاصة
  // الأربعة معروفين بالاسم ومش بيظهروا أبداً ضمن مشاريع العملاء
  const title = item.title.trim().toLowerCase();
  return OWN_TITLES.some((own) => title === own || title.startsWith(`${own} `) || title.startsWith(`${own} —`));
}

/** رابط قابل للزيارة فعلاً: http أو https كامل، مش فاضي ولا ناقص */
function visitableLink(link: string | null): string | null {
  if (!link) return null;
  try {
    const url = new URL(link);
    return url.protocol === "http:" || url.protocol === "https:" ? link : null;
  } catch {
    return null;
  }
}

type Bucket = "stores" | "sites" | "systems" | "platforms";
type FilterKey = "all" | Bucket | "own";

/** تصنيف المشروع في فلتر واضح من نص تصنيفه الحقيقي، والباقي مواقع */
function bucketOf(item: PortfolioItem): Bucket {
  const category = item.category ?? "";
  if (category.includes("متجر")) return "stores";
  if (category.includes("نظام")) return "systems";
  if (category.includes("منصة")) return "platforms";
  return "sites";
}

const BUCKET_LABELS: { key: Bucket; label: string }[] = [
  { key: "stores", label: "المتاجر" },
  { key: "sites", label: "المواقع" },
  { key: "systems", label: "الأنظمة" },
  { key: "platforms", label: "المنصات" },
];

/** مربعات بكسل صغيرة — بصمة Pixo البصرية */
function PixelMotif({ className = "" }: { className?: string }) {
  const cells = [
    "bg-accent", "bg-white/15", "bg-primary", "bg-white/10",
    "bg-white/10", "bg-primary/70", "bg-white/20", "bg-accent/70",
    "bg-primary/50", "bg-white/10", "bg-accent/50", "bg-white/15",
  ];
  return (
    <div aria-hidden="true" className={`grid grid-cols-4 gap-1.5 ${className}`}>
      {cells.map((cell, i) => (
        <span key={i} className={`h-2.5 w-2.5 rounded-[3px] ${cell}`} />
      ))}
    </div>
  );
}

function SectionHeader({
  eyebrow,
  title,
  subtitle,
  count,
  onDark = false,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  count: number;
  onDark?: boolean;
}) {
  return (
    <div className="mb-8 text-center sm:mb-12">
      <p
        className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold sm:px-4 sm:py-1.5 sm:text-sm ${
          onDark ? "border border-white/25 bg-gradient-to-br from-white/20 via-primary/25 to-accent/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] text-violet-100" : "border border-white/80 bg-gradient-to-br from-white/90 via-[#EFE9FF]/70 to-primary/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] dark:border-white/20 dark:from-white/15 dark:via-primary/20 dark:to-accent/10 text-primary dark:text-violet-200"
        }}`}
      >
        <span aria-hidden="true" className="h-2 w-2 rounded-[2px] bg-accent" />
        {eyebrow}
      </p>
      <h2
        className={`mt-4 font-heading text-[28px] font-extrabold leading-[1.3] text-balance sm:mt-5 sm:text-5xl sm:leading-tight ${
          onDark ? "text-white" : "text-ink dark:text-white"
        }`}
      >
        {title}
        <span
          className={`ms-2 align-middle font-sans text-sm font-bold sm:ms-3 sm:text-base ${
            onDark ? "text-accent" : "text-primary dark:text-accent"
          }`}
        >
          {count} مشروع
        </span>
      </h2>
      {subtitle ? (
        <p
          className={`mx-auto mt-3 max-w-2xl text-sm leading-relaxed sm:mt-4 sm:text-base ${
            onDark ? "text-slate-300" : "text-secondary dark:text-slate-400"
          }`}
        >
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}

const BTN_BASE =
  "inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold transition-all duration-300 motion-safe:hover:-translate-y-0.5 sm:rounded-2xl sm:px-5 sm:py-3";
const BTN_VISIT = `${BTN_BASE} bg-gradient-to-l from-primary to-primary-dark text-white shadow-md shadow-primary/25 sm:shadow-lg sm:shadow-primary/30 hover:shadow-primary/45`;
const BTN_DETAILS_LIGHT = `${BTN_BASE} border border-line bg-white text-ink hover:border-primary hover:text-primary dark:border-white/20 dark:bg-white/5 dark:text-white dark:hover:border-violet-300 dark:hover:text-violet-200`;
const BTN_DETAILS_DARK = `${BTN_BASE} border border-white/25 bg-gradient-to-br from-white/15 to-white/5 text-white hover:border-accent hover:text-accent`;
const BTN_WHATSAPP = `${BTN_BASE} bg-[#25D366] text-white shadow-md shadow-green-500/20 sm:shadow-lg sm:shadow-green-500/25 hover:brightness-95`;

function ExternalIcon() {
  return (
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
  );
}

function WorkCard({
  item,
  whatsappNumber,
  ownBadge = false,
  onDark = false,
}: {
  item: PortfolioItem;
  whatsappNumber: string;
  ownBadge?: boolean;
  onDark?: boolean;
}) {
  // مشروع متوقف (دراسة حالته url: null) مش بيتماتش بالرابط، فبنلاقيه بالعنوان:
  // بنعرض «شوف التفاصيل» (فيها ملاحظة التوقف) وبنخفي زر الزيارة عشان الرابط ميت
  const stoppedStudy = CASE_STUDIES.find((c) => c.url === null && c.title === item.title) ?? null;
  const study = caseStudyForLink(item.link) ?? stoppedStudy;
  const host = stoppedStudy ? null : hostOf(item.link);

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-3xl border transition-all duration-300 motion-safe:hover:-translate-y-1.5 ${
        onDark
          ? "border-white/12 bg-gradient-to-b from-white/[0.09] to-white/[0.04] shadow-md shadow-black/30 hover:border-accent/40 sm:shadow-[0_24px_60px_-30px_rgba(0,0,0,0.8)] sm:hover:shadow-[0_30px_70px_-28px_rgba(108,77,255,0.65)]"
          : "border-line bg-white shadow-sm hover:border-primary/35 dark:border-white/10 dark:bg-white/5 dark:hover:border-violet-300/40 sm:shadow-[0_4px_30px_-10px_rgba(26,26,46,0.10)] sm:hover:shadow-[0_28px_60px_-24px_rgba(108,77,255,0.45)]"
      }`}
    >
      {/* إطار متصفح حوالين الغلاف الحقيقي — الصورة هي البطل */}
      <div className={onDark ? "bg-night/60" : "bg-mist dark:bg-white/5"}>
        <div
          className={`flex items-center gap-2 border-b px-3 py-2 sm:gap-3 sm:px-4 sm:py-3 ${
            onDark ? "border-white/10" : "border-line dark:border-white/10"
          }`}
        >
          <span aria-hidden="true" className="flex shrink-0 gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-primary" />
            <span className="h-2.5 w-2.5 rounded-full bg-accent/80" />
            <span className={`h-2.5 w-2.5 rounded-full ${onDark ? "bg-white/25" : "bg-line dark:bg-white/20"}`} />
          </span>
          {host ? (
            <span
              dir="ltr"
              className={`mx-auto max-w-full truncate rounded-full px-3 py-0.5 text-[11px] sm:px-4 sm:py-1 sm:text-xs font-semibold ${
                onDark
                  ? "bg-white/10 text-slate-200"
                  : "bg-white text-secondary shadow-sm dark:bg-white/10 dark:text-slate-300"
              }`}
            >
              {host}
            </span>
          ) : stoppedStudy ? (
            <span className="mx-auto rounded-full bg-amber-100 px-3 py-0.5 text-[11px] sm:px-4 sm:py-1 sm:text-xs font-bold text-amber-800 dark:bg-amber-500/15 dark:text-amber-200">
              مشروع متوقف حالياً
            </span>
          ) : (
            <span className="mx-auto" />
          )}
          <span aria-hidden="true" className="w-8 shrink-0 sm:w-10" />
        </div>

        <div className="relative overflow-hidden">
          {item.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.image_url}
              alt={item.title}
              loading="lazy"
              decoding="async"
              width={960}
              height={600}
              className="aspect-[16/10] w-full object-contain transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex aspect-[16/10] w-full items-center justify-center bg-gradient-to-br from-primary to-accent font-heading text-5xl font-extrabold sm:text-6xl text-white">
              {item.title.trim().charAt(0)}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-6">
        {ownBadge && (
          <p className="mb-2 w-fit rounded-full bg-primary px-2.5 py-1 text-[11px] font-bold text-white sm:px-3 sm:text-xs">
            مشروع خاص بـ Pixo
          </p>
        )}
        {item.category && (
          <p
            className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold sm:gap-2 sm:px-3 sm:py-1 sm:text-xs ${
              onDark ? "border border-white/25 bg-gradient-to-br from-white/20 via-primary/25 to-accent/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] text-violet-100" : "border border-white/80 bg-gradient-to-br from-white/90 via-[#EFE9FF]/70 to-primary/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] dark:border-white/20 dark:from-white/15 dark:via-primary/20 dark:to-accent/10 text-primary dark:text-violet-200"
            }}`}
          >
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[2px] bg-accent" />
            {item.category}
          </p>
        )}
        <h3
          className={`mt-3 font-heading text-xl font-extrabold leading-snug sm:text-2xl ${
            onDark ? "text-white" : "text-ink dark:text-white"
          }`}
        >
          {item.title}
        </h3>

        <div className="mt-auto flex flex-wrap gap-2 pt-4 sm:gap-2.5 sm:pt-6">
          {visitableLink(item.link) && !stoppedStudy && (
            <a href={visitableLink(item.link) as string} target="_blank" rel="noopener noreferrer" className={BTN_VISIT}>
              زيارة المشروع
              <ExternalIcon />
            </a>
          )}
          {study && (
            <Link href={`/works/${study.slug}`} className={onDark ? BTN_DETAILS_DARK : BTN_DETAILS_LIGHT}>
              شوف التفاصيل
            </Link>
          )}
          <WhatsAppButton
            href={whatsappLink(whatsappNumber, `عايز مشروع زي ${item.title}`)}
            source="works-card"
            className={BTN_WHATSAPP}
          >
            عايز مشروع زيه
          </WhatsAppButton>
        </div>
      </div>
    </article>
  );
}

export default function WorksExplorer({
  portfolio,
  whatsappNumber,
}: {
  portfolio: PortfolioItem[];
  whatsappNumber: string;
}) {
  const { clientProjects, ownProjects } = useMemo(() => {
    const own = portfolio.filter(isOwnProject);
    const clients = portfolio.filter((item) => !isOwnProject(item));
    const hasPixo = own.some(
      (item) => hostOf(item.link) === "pixoeg.store" || item.title.trim().toLowerCase().startsWith("pixo")
    );
    return {
      clientProjects: clients,
      ownProjects: hasPixo ? own : [PIXO_OWN_ENTRY, ...own],
    };
  }, [portfolio]);

  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");

  const filters = useMemo<{ key: FilterKey; label: string; count: number }[]>(() => {
    const bucketCounts = new Map<Bucket, number>();
    for (const item of clientProjects) {
      const bucket = bucketOf(item);
      bucketCounts.set(bucket, (bucketCounts.get(bucket) ?? 0) + 1);
    }
    return [
      { key: "all", label: "الكل", count: clientProjects.length + ownProjects.length },
      ...BUCKET_LABELS.filter(({ key }) => (bucketCounts.get(key) ?? 0) > 0).map(({ key, label }) => ({
        key: key as FilterKey,
        label,
        count: bucketCounts.get(key) ?? 0,
      })),
      { key: "own", label: "مشاريع Pixo", count: ownProjects.length },
    ];
  }, [clientProjects, ownProjects]);

  const visibleClients = useMemo(
    () =>
      activeFilter === "all" || activeFilter === "own"
        ? clientProjects
        : clientProjects.filter((item) => bucketOf(item) === activeFilter),
    [clientProjects, activeFilter]
  );

  const total = clientProjects.length + ownProjects.length;
  const showClients = activeFilter !== "own";
  // فلتر نوع معين (متاجر/مواقع/أنظمة/منصات) بيصفّي الصفحة كلها،
  // فمشاريع Pixo الخاصة بتظهر بس مع «الكل» أو فلترها هي
  const showOwn = activeFilter === "all" || activeFilter === "own";

  return (
    <>
      {/* هيرو داكن جريء */}
      <section className="relative overflow-hidden bg-night">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 start-1/4 h-56 w-56 rounded-full bg-primary/35 blur-[70px] sm:-top-40 sm:h-96 sm:w-96 sm:blur-[120px]" />
          <div className="absolute -bottom-28 end-0 h-56 w-56 rounded-full bg-accent/20 blur-[80px] sm:-bottom-48 sm:h-96 sm:w-96 sm:blur-[130px]" />
          <div className="absolute inset-0 bg-gradient-to-b from-primary/15 via-transparent to-night" />
        </div>
        <PixelMotif className="absolute end-6 top-10 hidden opacity-80 sm:grid lg:end-16" />
        <PixelMotif className="absolute bottom-12 start-6 hidden rotate-180 opacity-50 lg:grid lg:start-16" />

        <div className="relative mx-auto max-w-6xl px-4 py-14 text-center sm:px-6 sm:pb-20 sm:pt-24">
          <p className="border border-white/25 bg-gradient-to-br from-white/20 via-primary/25 to-accent/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold text-violet-100 sm:px-4 sm:py-1.5 sm:text-sm">
            <span aria-hidden="true" className="h-2 w-2 rounded-[2px] bg-accent" />
            سابقة أعمالنا
          </p>
          <h1 className="mx-auto mt-4 max-w-3xl font-heading text-4xl font-extrabold leading-[1.3] text-balance text-white sm:mt-6 sm:text-6xl sm:leading-[1.15] lg:text-7xl">
            شغلنا{" "}
            <span className="block bg-gradient-to-l from-accent via-violet-300 to-primary bg-clip-text text-transparent sm:inline">
              بيتكلم عننا
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-slate-300 sm:mt-6 sm:text-lg">
            {total} مشروع في سابقة أعمالنا: {clientProjects.length} مشروع سلّمناه
            لعملائنا، و{ownProjects.length} مشروع خاص بينا بنشغّله كل يوم.
            المشاريع الشغالة تقدر تزورها بنفسك من الكارت بتاعها.
          </p>

          <div className="mx-auto mt-7 grid max-w-xl grid-cols-3 items-stretch gap-2 sm:mt-10 sm:flex sm:max-w-2xl sm:justify-center sm:gap-3">
            {[
              { value: total, label: "مشروع في المعرض" },
              { value: clientProjects.length, label: "مشروع عملاء" },
              { value: ownProjects.length, label: "مشروع خاص بـ Pixo" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="border border-white/25 bg-gradient-to-br from-white/20 via-primary/25 to-accent/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] rounded-2xl px-2 py-3 sm:flex-none sm:rounded-3xl sm:px-8 sm:py-4"
              >
                <p className="font-heading text-xl font-extrabold leading-none text-white sm:text-3xl">{stat.value}</p>
                <p className="mt-1.5 text-[11px] font-semibold leading-tight text-slate-300 sm:mt-1 sm:text-sm">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* مشاريع العملاء + الفلاتر */}
      {showClients && (
        <section className="bg-mist py-14 dark:bg-night sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeader
              eyebrow="شغل سلّمناه"
              title="مشاريع العملاء"
              count={clientProjects.length}
              subtitle="كل مشروع من دول شغال على الحقيقة. اضغط «زيارة المشروع» وشوفه بنفسك، أو «شوف التفاصيل» عشان تعرف اتبنى إزاي"
            />

            <div
              className="-mx-4 mb-8 flex items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:mb-12 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0 sm:pb-0"
              role="group"
              aria-label="فلترة المشاريع حسب التصنيف"
            >
              {filters.map(({ key, label, count }) => {
                const active = activeFilter === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveFilter(key)}
                    className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-bold transition-all duration-300 motion-safe:hover:-translate-y-0.5 sm:px-5 sm:py-2.5 sm:text-sm ${
                      active
                        ? "border border-transparent bg-gradient-to-l from-primary to-primary-dark text-white shadow-md shadow-primary/30 sm:shadow-lg sm:shadow-primary/35"
                        : "border border-white/80 bg-gradient-to-br from-white/90 via-[#EFE9FF]/70 to-primary/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] dark:border-white/20 dark:from-white/15 dark:via-primary/20 dark:to-accent/10 text-ink hover:text-primary dark:text-white dark:hover:text-violet-200"
                    }`}
                  >
                    {label}
                    <span className={`ms-2 text-xs font-bold ${active ? "text-white/85" : "text-primary dark:text-accent"}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {visibleClients.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-line bg-white p-6 text-center dark:border-white/15 dark:bg-white/5 sm:p-10">
                <p className="font-heading text-lg font-extrabold text-ink dark:text-white sm:text-xl">
                  مفيش مشاريع في التصنيف ده لسه
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-secondary dark:text-slate-400">
                  لسه بنضيف شغل جديد أول بأول. شوف كل مشاريع العملاء، أو كلمنا واتساب وقولنا عايز
                  تعمل إيه.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                  <button type="button" onClick={() => setActiveFilter("all")} className={BTN_VISIT}>
                    شوف كل المشاريع
                  </button>
                  <WhatsAppButton
                    href={whatsappLink(whatsappNumber, "أهلاً Pixo، عايز أعمل مشروع جديد")}
                    source="works-card"
                    className={BTN_WHATSAPP}
                  >
                    كلمنا واتساب
                  </WhatsAppButton>
                </div>
              </div>
            ) : (
              <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:gap-7">
                {visibleClients.map((item, i) => (
                  <div
                    key={`${activeFilter}-${item.id}`}
                    className="animate-fade-up h-full"
                    style={{ animationDelay: `${(i % 2) * 80}ms` }}
                  >
                    <WorkCard item={item} whatsappNumber={whatsappNumber} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* مشاريع Pixo الخاصة — شريط داكن */}
      {showOwn && (
      <section className="relative overflow-hidden bg-night py-14 sm:py-24">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-20 end-1/4 h-52 w-52 rounded-full bg-primary/30 blur-[70px] sm:-top-32 sm:h-80 sm:w-80 sm:blur-[110px]" />
          <div className="absolute -bottom-24 start-0 h-52 w-52 rounded-full bg-accent/15 blur-[80px] sm:-bottom-40 sm:h-80 sm:w-80 sm:blur-[120px]" />
        </div>
        <PixelMotif className="absolute start-6 top-10 hidden opacity-60 lg:grid lg:start-16" />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          {activeFilter === "own" && (
            <div className="-mx-4 mb-8 flex items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:mb-12 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0 sm:pb-0" role="group" aria-label="فلترة المشاريع حسب التصنيف">
              {filters.map(({ key, label, count }) => {
                const active = activeFilter === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveFilter(key)}
                    className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-bold transition-all duration-300 motion-safe:hover:-translate-y-0.5 sm:px-5 sm:py-2.5 sm:text-sm ${
                      active
                        ? "border border-transparent bg-gradient-to-l from-primary to-primary-dark text-white shadow-md shadow-primary/30 sm:shadow-lg sm:shadow-primary/35"
                        : "border border-white/25 bg-gradient-to-br from-white/20 via-primary/25 to-accent/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] text-white hover:text-accent"
                    }`}
                  >
                    {label}
                    <span className={`ms-2 text-xs font-bold ${active ? "text-white/85" : "text-accent"}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <SectionHeader
            onDark
            eyebrow="بنبني لنفسنا كمان"
            title="مشاريع Pixo الخاصة"
            count={ownProjects.length}
            subtitle="منصات وخدمات بنملكها وبنشغّلها بنفسنا كل يوم، بنفس الأدوات والجودة اللي بنسلّمها لعملائنا"
          />
          <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:gap-7">
            {ownProjects.map((item, i) => (
              <Reveal key={item.id} delay={(i % 2) * 80} className="h-full">
                <WorkCard item={item} whatsappNumber={whatsappNumber} ownBadge onDark />
              </Reveal>
            ))}
          </div>

          {/* دعوة أخيرة */}
          <Reveal className="mt-10 sm:mt-16">
            <div className="border border-white/25 bg-gradient-to-br from-white/20 via-primary/25 to-accent/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] relative overflow-hidden rounded-3xl px-5 py-8 text-center sm:rounded-[32px] sm:px-10 sm:py-10">
              <PixelMotif className="absolute end-6 top-6 hidden opacity-70 sm:grid" />
              <h2 className="font-heading text-2xl font-extrabold leading-snug text-balance text-white sm:text-4xl">
                عايز مشروعك يكون اللي جاي؟
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                قولنا فكرتك على واتساب، وهنقولك أنسب حل ليها وسعره بوضوح قبل ما تبدأ.
              </p>
              <WhatsAppButton
                href={whatsappLink(whatsappNumber, "أهلاً Pixo، عايز أعمل مشروع جديد")}
                source="works-cta"
                className={`${BTN_WHATSAPP} mt-6 px-6 py-3 text-sm sm:mt-7 sm:px-8 sm:py-3.5 sm:text-base`}
              >
                كلمنا واتساب
              </WhatsAppButton>
            </div>
          </Reveal>
        </div>
      </section>
      )}
    </>
  );
}
