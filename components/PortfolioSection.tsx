import Link from "next/link";
import type { PortfolioItem } from "@/lib/types";
import { CASE_STUDIES } from "@/lib/case-studies";
import { whatsappLink } from "@/lib/utils";
import Reveal from "@/components/Reveal";
import WhatsAppButton from "@/components/WhatsAppButton";

/**
 * أعمال مختارة في الرئيسية: 4 مشاريع بس بأغلفة حقيقية داخل إطار متصفح،
 * وباقي الشغل في صفحة /works. مشروع EL FASL المتوقف رابطه ميت،
 * فبيستبعد من الأربعة وبيتعوض من باقي المشاريع لو لزم.
 */
const OWN_HOSTS = new Set(["ismailiahub.com", "urbano1.app", "telkebir.com", "pixoeg.store"]);

/* ترتيب العرض المفضل في الرئيسية: 3 مشاريع عملاء ومشروع خاص بـ Pixo */
const PREFERRED_HOSTS = [
  "mekkawy-ismalia.store",
  "hebaramadan.com",
  "alhakamdar.store",
  "ismailiahub.com",
];

function hostOf(link: string | null): string | null {
  if (!link) return null;
  try {
    return new URL(link).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

function isStopped(item: PortfolioItem): boolean {
  return CASE_STUDIES.some((c) => c.url === null && c.title === item.title);
}

function selectFour(portfolio: PortfolioItem[]): PortfolioItem[] {
  const live = portfolio.filter((item) => !isStopped(item));
  const picked: PortfolioItem[] = [];
  for (const host of PREFERRED_HOSTS) {
    const match = live.find((item) => hostOf(item.link) === host && !picked.includes(item));
    if (match) picked.push(match);
  }
  for (const item of [...live].sort((a, b) => a.sort_order - b.sort_order)) {
    if (picked.length >= 4) break;
    if (!picked.includes(item)) picked.push(item);
  }
  return picked.slice(0, 4);
}

function WorkCard({ item, whatsappNumber }: { item: PortfolioItem; whatsappNumber: string }) {
  const host = hostOf(item.link);
  const own = host !== null && OWN_HOSTS.has(host);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_24px_50px_-28px_rgba(108,77,255,0.50)] dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-violet-300/40">
      {/* إطار متصفح هادئ حوالين الغلاف الحقيقي */}
      <div className="border-b border-line bg-mist dark:border-white/10 dark:bg-white/5">
        <div className="flex items-center gap-3 px-4 py-2.5">
          <span aria-hidden="true" className="flex shrink-0 gap-1.5">
            <span className="h-2 w-2 rounded-full bg-primary/50" />
            <span className="h-2 w-2 rounded-full bg-primary/25" />
            <span className="h-2 w-2 rounded-full bg-line dark:bg-white/20" />
          </span>
          {host ? (
            <span
              dir="ltr"
              className="mx-auto max-w-full truncate rounded-full bg-white px-3.5 py-0.5 text-[11px] font-semibold text-secondary dark:bg-white/10 dark:text-slate-300"
            >
              {host}
            </span>
          ) : null}
          <span aria-hidden="true" className="w-9 shrink-0" />
        </div>
        <div className="relative overflow-hidden">
          {item.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.image_url}
              alt={item.title}
              loading="lazy"
              className="aspect-[16/10] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex aspect-[16/10] w-full items-center justify-center bg-primary-light font-heading text-5xl font-extrabold text-primary dark:bg-primary/15 dark:text-violet-200">
              {item.title.trim().charAt(0)}
            </div>
          )}
          {own && (
            <span className="absolute start-3 top-3 rounded-full bg-ink/60 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
              مشروع خاص بـ Pixo
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-heading text-xl font-bold text-ink dark:text-white">{item.title}</h3>
        {item.category && (
          <p className="mt-1.5 text-sm leading-relaxed text-secondary dark:text-slate-400">
            {item.category}
          </p>
        )}
        <div className="mt-auto flex flex-wrap gap-2.5 pt-6">
          {item.link && (
            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-2xl bg-primary px-5 py-2.5 text-sm font-bold text-white transition-colors duration-300 hover:bg-primary-dark"
            >
              زيارة الموقع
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
            source="home-works"
            className="inline-flex items-center rounded-2xl border border-line px-5 py-2.5 text-sm font-bold text-ink transition-colors duration-300 hover:border-primary/50 hover:text-primary dark:border-white/15 dark:text-white dark:hover:border-violet-300 dark:hover:text-violet-200"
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
  const works = selectFour(portfolio);
  if (works.length === 0) return null;

  return (
    <section className="bg-mist py-20 dark:bg-white/[0.02] sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-sm font-bold text-primary dark:text-violet-300">سابقة أعمالنا</p>
            <h2 className="mt-3 font-heading text-3xl font-extrabold leading-snug text-ink dark:text-white sm:text-4xl sm:leading-snug">
              شغلنا بيتكلم عننا
            </h2>
            <p className="mt-4 leading-relaxed text-secondary dark:text-slate-400">
              مشاريع حقيقية منشورة وشغالة دلوقتي. ادخل شوفها بنفسك، ولو عجبك مشروع قولنا نعملك
              زيه.
            </p>
          </div>
          <Link
            href="/works"
            className="inline-flex items-center gap-2 rounded-2xl border border-line bg-white px-6 py-3 font-bold text-ink transition-colors duration-300 hover:border-primary/50 hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-violet-300 dark:hover:text-violet-200"
          >
            جميع الأعمال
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

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {works.map((item, i) => (
            <Reveal key={item.id} delay={(i % 2) * 80} className="h-full">
              <WorkCard item={item} whatsappNumber={whatsappNumber} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
