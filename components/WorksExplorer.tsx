"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { PortfolioItem } from "@/lib/types";
import { CASE_STUDIES, caseStudyForLink } from "@/lib/case-studies";
import { whatsappLink } from "@/lib/utils";
import Reveal from "@/components/Reveal";
import WhatsAppButton from "@/components/WhatsAppButton";

/**
 * معرض الأعمال: قسم «مشاريع العملاء» بفلتر تصنيفات،
 * وقسم «مشاريع Pixo الخاصة» ثابت دايماً.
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

/** مفتاح الفلتر: الجزء اللي قبل « — » من التصنيف، أو التصنيف كله لو مفيش فاصل */
function filterKeyOf(item: PortfolioItem): string | null {
  if (!item.category) return null;
  const key = item.category.split(" — ")[0].trim();
  return key || null;
}

function SectionHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-10 text-center">
      <p className="text-sm font-bold text-primary dark:text-violet-300">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-extrabold text-ink dark:text-white sm:text-4xl">{title}</h2>
      {subtitle ? (
        <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-secondary dark:text-slate-400">{subtitle}</p>
      ) : null}
    </div>
  );
}

const BTN_DETAILS =
  "inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-sm font-bold text-white shadow-md shadow-primary/25 transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:bg-primary-dark";
const BTN_LIVE =
  "inline-flex items-center justify-center gap-1.5 rounded-full border border-line px-4 py-2 text-sm font-bold text-ink transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:border-primary hover:text-primary dark:border-white/20 dark:text-white dark:hover:border-violet-300 dark:hover:text-violet-300";
const BTN_WHATSAPP =
  "inline-flex items-center justify-center rounded-full bg-[#25D366] px-4 py-2 text-sm font-bold text-white shadow-md shadow-green-500/25 transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:brightness-95";

function WorkCard({
  item,
  whatsappNumber,
  ownBadge = false,
}: {
  item: PortfolioItem;
  whatsappNumber: string;
  ownBadge?: boolean;
}) {
  // مشروع متوقف (دراسة حالته url: null) مش بيتماتش بالرابط، فبنلاقيه بالعنوان:
  // بنعرض «شوف التفاصيل» (فيها ملاحظة التوقف) وبنخفي «معاينة حية» عشان الرابط ميت
  const stoppedStudy = CASE_STUDIES.find((c) => c.url === null && c.title === item.title) ?? null;
  const study = caseStudyForLink(item.link) ?? stoppedStudy;
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_2px_20px_-6px_rgba(26,26,46,0.08)] transition-all duration-300 motion-safe:hover:-translate-y-1 hover:shadow-[0_12px_40px_-12px_rgba(108,77,255,0.25)] dark:border-white/10 dark:bg-white/5">
      <div className="relative bg-mist dark:bg-white/5">
        {item.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.image_url} alt={item.title} className="aspect-[16/10] w-full object-cover" loading="lazy" />
        ) : (
          <div className="flex aspect-[16/10] w-full items-center justify-center bg-gradient-to-br from-primary to-accent text-5xl font-extrabold text-white">
            {item.title.trim().charAt(0)}
          </div>
        )}
        {ownBadge && (
          <span className="absolute start-3 top-3 rounded-full bg-ink/70 px-2.5 py-1 text-xs font-bold text-white backdrop-blur">
            مشروع خاص بـ Pixo
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-bold text-ink dark:text-white">{item.title}</h3>
        {item.category && <p className="mt-1 text-sm text-secondary dark:text-slate-400">{item.category}</p>}
        <div className="mt-auto flex flex-wrap gap-2 pt-4">
          {study && (
            <Link href={`/works/${study.slug}`} className={BTN_DETAILS}>
              شوف التفاصيل
            </Link>
          )}
          {item.link && !stoppedStudy && (
            <a href={item.link} target="_blank" rel="noopener noreferrer" className={BTN_LIVE}>
              معاينة حية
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

  const filters = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of clientProjects) {
      const key = filterKeyOf(item);
      if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return [...counts.entries()].map(([label, count]) => ({ label, count }));
  }, [clientProjects]);

  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  const visibleClients = useMemo(
    () =>
      activeFilter === null
        ? clientProjects
        : clientProjects.filter((item) => filterKeyOf(item) === activeFilter),
    [clientProjects, activeFilter]
  );

  const total = clientProjects.length + ownProjects.length;

  return (
    <>
      {/* Page intro */}
      <section className="bg-white pb-4 pt-14 dark:bg-night sm:pt-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <div className="text-center">
              <p className="text-sm font-bold text-primary dark:text-violet-300">سابقة أعمالنا</p>
              <h1 className="mt-2 text-4xl font-extrabold text-ink dark:text-white sm:text-5xl">
                شغلنا بيتكلم عننا
              </h1>
              <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-secondary dark:text-slate-400">
                {total} مشروع منشور تقدر تشوفه بنفسك دلوقتي: {clientProjects.length} مشروع سلّمناه
                لعملائنا، و{ownProjects.length} مشروع خاص بينا بنشغّله كل يوم.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* مشاريع العملاء + الفلاتر */}
      <section className="bg-white py-14 dark:bg-night sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader
            eyebrow="شغل سلّمناه"
            title="مشاريع العملاء"
            subtitle="كل مشروع من دول شغال على الحقيقة — اضغط «معاينة حية» وشوفه بنفسك، أو «شوف التفاصيل» عشان تعرف اتبنى إزاي"
          />

          {filters.length > 0 && (
            <div className="mb-10 flex flex-wrap items-center justify-center gap-2" role="group" aria-label="فلترة المشاريع حسب التصنيف">
              <button
                type="button"
                aria-pressed={activeFilter === null}
                onClick={() => setActiveFilter(null)}
                className={`rounded-full border px-4 py-2 text-sm font-bold transition-all duration-300 ${
                  activeFilter === null
                    ? "border-primary bg-primary text-white shadow-lg shadow-primary/25"
                    : "border-line bg-white text-ink hover:border-primary hover:text-primary dark:border-white/20 dark:bg-white/5 dark:text-white dark:hover:border-violet-300 dark:hover:text-violet-300"
                }`}
              >
                الكل
                <span className={`ms-1.5 text-xs font-semibold ${activeFilter === null ? "text-white/80" : "text-slate-400"}`}>
                  {clientProjects.length}
                </span>
              </button>
              {filters.map(({ label, count }) => {
                const active = activeFilter === label;
                return (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveFilter(active ? null : label)}
                    className={`rounded-full border px-4 py-2 text-sm font-bold transition-all duration-300 ${
                      active
                        ? "border-primary bg-primary text-white shadow-lg shadow-primary/25"
                        : "border-line bg-white text-ink hover:border-primary hover:text-primary dark:border-white/20 dark:bg-white/5 dark:text-white dark:hover:border-violet-300 dark:hover:text-violet-300"
                    }`}
                  >
                    {label}
                    <span className={`ms-1.5 text-xs font-semibold ${active ? "text-white/80" : "text-slate-400"}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {visibleClients.length === 0 ? (
            <div className="rounded-[28px] border border-dashed border-line p-10 text-center dark:border-white/15">
              <p className="font-bold text-ink dark:text-white">مفيش مشاريع في التصنيف ده لسه</p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-secondary dark:text-slate-400">
                لسه بنضيف شغل جديد أول بأول. شوف كل مشاريع العملاء، أو كلمنا واتساب وقولنا عايز تعمل إيه.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <button type="button" onClick={() => setActiveFilter(null)} className={BTN_DETAILS}>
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
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleClients.map((item, i) => (
                <div
                  key={`${activeFilter ?? "all"}-${item.id}`}
                  className="animate-fade-up h-full"
                  style={{ animationDelay: `${(i % 3) * 80}ms` }}
                >
                  <WorkCard item={item} whatsappNumber={whatsappNumber} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* مشاريع Pixo الخاصة — دايماً ظاهرة */}
      <section className="bg-mist py-14 dark:bg-white/[0.03] sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader
            eyebrow="بنبني لنفسنا كمان"
            title="مشاريع Pixo الخاصة"
            subtitle="منصات وخدمات بنملكها وبنشغّلها بنفسنا كل يوم — نفس الأدوات والجودة اللي بنسلّمها لعملائنا"
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ownProjects.map((item, i) => (
              <Reveal key={item.id} delay={(i % 3) * 80} className="h-full">
                <WorkCard item={item} whatsappNumber={whatsappNumber} ownBadge />
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
