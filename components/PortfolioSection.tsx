import Link from "next/link";
import type { PortfolioItem } from "@/lib/types";
import { CASE_STUDIES } from "@/lib/case-studies";
import { whatsappLink } from "@/lib/utils";
import Reveal from "@/components/Reveal";
import WhatsAppButton from "@/components/WhatsAppButton";

/**
 * أعمال مختارة: 4 مشاريع بس بأغلفة حقيقية كبيرة داخل إطار متصفح،
 * وباقي الشغل في صفحة /works. مشروع EL FASL المتوقف رابطه ميت،
 * فبيستبعد من الأربعة وبيتعوض من باقي المشاريع لو لزم.
 */
const OWN_HOSTS = new Set(["ismailiahub.com", "urbano1.app", "telkebir.com", "pixoeg.store"]);

/* ترتيب العرض المفضل: 3 مشاريع عملاء ومشروع خاص بـ Pixo */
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

/** مربعات بكسل صغيرة — بصمة Pixo البصرية */
function PixelMotif({ className = "" }: { className?: string }) {
  const cells = [
    "bg-accent", "bg-primary/20", "bg-primary", "bg-primary/10",
    "bg-primary/10", "bg-primary/60", "bg-accent/40", "bg-accent/70",
    "bg-primary/40", "bg-primary/10", "bg-accent/50", "bg-primary/15",
  ];
  return (
    <div aria-hidden="true" className={`grid grid-cols-4 gap-1.5 ${className}`}>
      {cells.map((cell, i) => (
        <span key={i} className={`h-2.5 w-2.5 rounded-[3px] ${cell}`} />
      ))}
    </div>
  );
}

function WorkCard({ item, whatsappNumber }: { item: PortfolioItem; whatsappNumber: string }) {
  const host = hostOf(item.link);
  const own = host !== null && OWN_HOSTS.has(host);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_4px_30px_-10px_rgba(26,26,46,0.10)] transition-all duration-300 motion-safe:hover:-translate-y-1.5 hover:border-primary/35 hover:shadow-[0_28px_60px_-24px_rgba(108,77,255,0.45)] dark:border-white/10 dark:bg-white/5 dark:hover:border-violet-300/40">
      {/* إطار متصفح حوالين الغلاف الحقيقي — الصورة هي البطل */}
      <div className="bg-mist dark:bg-white/5">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3 dark:border-white/10">
          <span aria-hidden="true" className="flex shrink-0 gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-primary" />
            <span className="h-2.5 w-2.5 rounded-full bg-accent/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-line dark:bg-white/20" />
          </span>
          {host ? (
            <span
              dir="ltr"
              className="mx-auto max-w-full truncate rounded-full bg-white px-4 py-1 text-xs font-semibold text-secondary shadow-sm dark:bg-white/10 dark:text-slate-300"
            >
              {host}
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
          {own && (
            <span className="glass-icon-dark absolute start-4 top-4 rounded-full px-3 py-1.5 text-xs font-bold text-white">
              مشروع خاص بـ Pixo
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        {item.category && (
          <p className="glass-icon inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-xs font-bold text-primary dark:text-violet-200">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[2px] bg-accent" />
            {item.category}
          </p>
        )}
        <h3 className="mt-3.5 font-heading text-2xl font-extrabold leading-snug text-ink dark:text-white">
          {item.title}
        </h3>
        <div className="mt-auto flex flex-wrap gap-2.5 pt-6">
          {item.link && (
            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-l from-primary to-primary-dark px-5 py-3 text-sm font-bold text-white shadow-lg shadow-primary/30 transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:shadow-primary/45"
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
          )}
          <WhatsAppButton
            href={whatsappLink(whatsappNumber, `عايز مشروع زي ${item.title}`)}
            source="home-works"
            className="inline-flex items-center justify-center rounded-2xl bg-[#25D366] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-green-500/25 transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:brightness-95"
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
    <section className="relative overflow-hidden bg-mist py-20 dark:bg-white/[0.02] sm:py-24">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 start-1/4 h-72 w-72 rounded-full bg-primary/10 blur-[100px] dark:bg-primary/20" />
        <div className="absolute -bottom-40 end-0 h-72 w-72 rounded-full bg-accent/10 blur-[110px] dark:bg-accent/15" />
      </div>
      <PixelMotif className="absolute end-6 top-10 hidden opacity-70 lg:grid lg:end-16" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-2xl">
            <p className="glass-icon inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold text-primary dark:text-violet-200">
              <span aria-hidden="true" className="h-2 w-2 rounded-[2px] bg-accent" />
              سابقة أعمالنا
            </p>
            <h2 className="mt-5 font-heading text-4xl font-extrabold leading-tight text-ink dark:text-white sm:text-5xl">
              شغلنا{" "}
              <span className="bg-gradient-to-l from-accent to-primary bg-clip-text text-transparent">
                بيتكلم عننا
              </span>
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-secondary dark:text-slate-400">
              مشاريع حقيقية منشورة وشغالة دلوقتي. ادخل شوفها بنفسك، ولو عجبك مشروع قولنا نعملك
              زيه.
            </p>
          </div>
          <Link
            href="/works"
            className="glass-icon inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 font-bold text-ink transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:text-primary dark:text-white dark:hover:text-violet-200"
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

        <div className="mt-12 grid gap-7 md:grid-cols-2">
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
