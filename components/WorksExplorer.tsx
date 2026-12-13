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
  image_url: "/images/pixo-dashboard-wide.png",
  link: "https://www.pixoeg.store",
  category: "منصة بيع خدمات رقمية وحلول ذكاء اصطناعي",
  sort_order: 0,
  created_at: "",
};

function hostOf(link: string | null): string | null {
  if (!link) return null;
  try {
    return new URL(link).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

function isOwnProject(item: PortfolioItem): boolean {
  const host = hostOf(item.link);
  return host !== null && OWN_HOSTS.has(host);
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
    <div className="mb-12 text-center">
      <p
        className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold ${
          onDark ? "glass-icon-dark text-violet-100" : "glass-icon text-primary dark:text-violet-200"
        }`}
      >
        <span aria-hidden="true" className="h-2 w-2 rounded-[2px] bg-accent" />
        {eyebrow}
      </p>
      <h2
        className={`mt-5 font-heading text-4xl font-extrabold leading-tight sm:text-5xl ${
          onDark ? "text-white" : "text-ink dark:text-white"
        }`}
      >
        {title}
        <span
          className={`ms-3 align-middle font-sans text-base font-bold ${
            onDark ? "text-accent" : "text-primary dark:text-accent"
          }`}
        >
          {count} مشروع
        </span>
      </h2>
      {subtitle ? (
        <p
          className={`mx-auto mt-4 max-w-2xl leading-relaxed ${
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
  "inline-flex items-center justify-center gap-1.5 rounded-2xl px-5 py-3 text-sm font-bold transition-all duration-300 motion-safe:hover:-translate-y-0.5";
const BTN_VISIT = `${BTN_BASE} bg-gradient-to-l from-primary to-primary-dark text-white shadow-lg shadow-primary/30 hover:shadow-primary/45`;
const BTN_DETAILS_LIGHT = `${BTN_BASE} border border-line bg-white text-ink hover:border-primary hover:text-primary dark:border-white/20 dark:bg-white/5 dark:text-white dark:hover:border-violet-300 dark:hover:text-violet-200`;
const BTN_DETAILS_DARK = `${BTN_BASE} border border-white/25 bg-white/5 text-white backdrop-blur hover:border-accent hover:text-accent`;
const BTN_WHATSAPP = `${BTN_BASE} bg-[#25D366] text-white shadow-lg shadow-green-500/25 hover:brightness-95`;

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
      className={`group flex h-full flex-col overflow-hidden rounded-[28px] border transition-all duration-300 motion-safe:hover:-translate-y-1.5 ${
        onDark
          ? "border-white/12 bg-white/[0.06] shadow-[0_24px_60px_-30px_rgba(0,0,0,0.8)] backdrop-blur hover:border-accent/40 hover:shadow-[0_30px_70px_-28px_rgba(108,77,255,0.65)]"
          : "border-line bg-white shadow-[0_4px_30px_-10px_rgba(26,26,46,0.10)] hover:border-primary/35 hover:shadow-[0_28px_60px_-24px_rgba(108,77,255,0.45)] dark:border-white/10 dark:bg-white/5 dark:hover:border-violet-300/40"
      }`}
    >
      {/* إطار متصفح حوالين الغلاف الحقيقي — الصورة هي البطل */}
      <div className={onDark ? "bg-night/60" : "bg-mist dark:bg-white/5"}>
        <div
          className={`flex items-center gap-3 border-b px-4 py-3 ${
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
              className={`mx-auto max-w-full truncate rounded-full px-4 py-1 text-xs font-semibold ${
                onDark
                  ? "bg-white/10 text-slate-200"
                  : "bg-white text-secondary shadow-sm dark:bg-white/10 dark:text-slate-300"
              }`}
            >
              {host}
            </span>
          ) : stoppedStudy ? (
            <span className="mx-auto rounded-full bg-amber-100 px-4 py-1 text-xs font-bold text-amber-800 dark:bg-amber-500/15 dark:text-amber-200">
              مشروع متوقف حالياً
            </span>
          ) : (
            <span className="mx-auto" />
          )}
          <span aria-hidden="true" className="w-10 shrink-0" />
        </div>

        <div className="relative overflow-hidden">
          {item.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.image_url}
              alt={item.title}
              loading="lazy"
              className="aspect-[16/10] w-full object-contain transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex aspect-[16/10] w-full items-center justify-center bg-gradient-to-br from-primary to-accent font-heading text-6xl font-extrabold text-white">
              {item.title.trim().charAt(0)}
            </div>
          )}
          {ownBadge && (
            <span className="glass-icon-dark absolute start-4 top-4 rounded-full px-3 py-1.5 text-xs font-bold text-white">
              مشروع خاص بـ Pixo
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        {item.category && (
          <p
            className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${
              onDark ? "glass-icon-dark text-violet-100" : "glass-icon text-primary dark:text-violet-200"
            }`}
          >
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[2px] bg-accent" />
            {item.category}
          </p>
        )}
        <h3
          className={`mt-3.5 font-heading text-2xl font-extrabold leading-snug ${
            onDark ? "text-white" : "text-ink dark:text-white"
          }`}
        >
          {item.title}
        </h3>

        <div className="mt-auto flex flex-wrap gap-2.5 pt-6">
          {item.link && !stoppedStudy && (
            <a href={item.link} target="_blank" rel="noopener noreferrer" className={BTN_VISIT}>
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
    const hasPixo = own.some((item) => hostOf(item.link) === "pixoeg.store");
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

  return (
    <>
      {/* هيرو داكن جريء */}
      <section className="relative overflow-hidden bg-night">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 start-1/4 h-96 w-96 rounded-full bg-primary/35 blur-[120px]" />
          <div className="absolute -bottom-48 end-0 h-96 w-96 rounded-full bg-accent/20 blur-[130px]" />
          <div className="absolute inset-0 bg-gradient-to-b from-primary/15 via-transparent to-night" />
        </div>
        <PixelMotif className="absolute end-6 top-10 hidden opacity-80 sm:grid lg:end-16" />
        <PixelMotif className="absolute bottom-12 start-6 hidden rotate-180 opacity-50 lg:grid lg:start-16" />

        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pb-20 sm:pt-24">
          <p className="glass-icon-dark inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold text-violet-100">
            <span aria-hidden="true" className="h-2 w-2 rounded-[2px] bg-accent" />
            سابقة أعمالنا
          </p>
          <h1 className="mx-auto mt-6 max-w-3xl font-heading text-5xl font-extrabold leading-[1.15] text-white sm:text-6xl lg:text-7xl">
            شغلنا{" "}
            <span className="bg-gradient-to-l from-accent via-violet-300 to-primary bg-clip-text text-transparent">
              بيتكلم عننا
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">
            {total} مشروع منشور تقدر تشوفه بنفسك دلوقتي: {clientProjects.length} مشروع سلّمناه
            لعملائنا، و{ownProjects.length} مشروع خاص بينا بنشغّله كل يوم.
          </p>

          <div className="mx-auto mt-10 flex max-w-2xl flex-wrap items-stretch justify-center gap-3">
            {[
              { value: total, label: "مشروع منشور" },
              { value: clientProjects.length, label: "مشروع عملاء" },
              { value: ownProjects.length, label: "مشروع خاص بـ Pixo" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="glass-icon-dark min-w-36 flex-1 rounded-3xl px-5 py-4 sm:flex-none sm:px-8"
              >
                <p className="font-heading text-3xl font-extrabold text-white">{stat.value}</p>
                <p className="mt-1 text-sm font-semibold text-slate-300">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* مشاريع العملاء + الفلاتر */}
      {showClients && (
        <section className="bg-mist py-16 dark:bg-night sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeader
              eyebrow="شغل سلّمناه"
              title="مشاريع العملاء"
              count={clientProjects.length}
              subtitle="كل مشروع من دول شغال على الحقيقة. اضغط «زيارة المشروع» وشوفه بنفسك، أو «شوف التفاصيل» عشان تعرف اتبنى إزاي"
            />

            <div
              className="mb-12 flex flex-wrap items-center justify-center gap-2"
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
                    className={`rounded-full px-5 py-2.5 text-sm font-bold transition-all duration-300 motion-safe:hover:-translate-y-0.5 ${
                      active
                        ? "border border-transparent bg-gradient-to-l from-primary to-primary-dark text-white shadow-lg shadow-primary/35"
                        : "glass-icon text-ink hover:text-primary dark:text-white dark:hover:text-violet-200"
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
              <div className="rounded-[28px] border border-dashed border-line bg-white p-10 text-center dark:border-white/15 dark:bg-white/5">
                <p className="font-heading text-xl font-extrabold text-ink dark:text-white">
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
              <div className="grid gap-7 md:grid-cols-2">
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

      {/* مشاريع Pixo الخاصة — شريط داكن، ودايماً ظاهرة */}
      <section className="relative overflow-hidden bg-night py-16 sm:py-24">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-32 end-1/4 h-80 w-80 rounded-full bg-primary/30 blur-[110px]" />
          <div className="absolute -bottom-40 start-0 h-80 w-80 rounded-full bg-accent/15 blur-[120px]" />
        </div>
        <PixelMotif className="absolute start-6 top-10 hidden opacity-60 lg:grid lg:start-16" />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          {activeFilter === "own" && (
            <div className="mb-12 flex flex-wrap items-center justify-center gap-2" role="group" aria-label="فلترة المشاريع حسب التصنيف">
              {filters.map(({ key, label, count }) => {
                const active = activeFilter === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveFilter(key)}
                    className={`rounded-full px-5 py-2.5 text-sm font-bold transition-all duration-300 motion-safe:hover:-translate-y-0.5 ${
                      active
                        ? "border border-transparent bg-gradient-to-l from-primary to-primary-dark text-white shadow-lg shadow-primary/35"
                        : "glass-icon-dark text-white hover:text-accent"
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
          <div className="grid gap-7 md:grid-cols-2">
            {ownProjects.map((item, i) => (
              <Reveal key={item.id} delay={(i % 2) * 80} className="h-full">
                <WorkCard item={item} whatsappNumber={whatsappNumber} ownBadge onDark />
              </Reveal>
            ))}
          </div>

          {/* دعوة أخيرة */}
          <Reveal className="mt-16">
            <div className="glass-icon-dark relative overflow-hidden rounded-[32px] px-6 py-10 text-center sm:px-10">
              <PixelMotif className="absolute end-6 top-6 hidden opacity-70 sm:grid" />
              <h2 className="font-heading text-3xl font-extrabold leading-snug text-white sm:text-4xl">
                عايز مشروعك يكون اللي جاي؟
              </h2>
              <p className="mx-auto mt-3 max-w-xl leading-relaxed text-slate-300">
                قولنا فكرتك على واتساب، وهنقولك أنسب حل ليها وسعره بوضوح قبل ما تبدأ.
              </p>
              <WhatsAppButton
                href={whatsappLink(whatsappNumber, "أهلاً Pixo، عايز أعمل مشروع جديد")}
                source="works-cta"
                className={`${BTN_WHATSAPP} mt-7 px-8 py-3.5 text-base`}
              >
                كلمنا واتساب
              </WhatsAppButton>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
