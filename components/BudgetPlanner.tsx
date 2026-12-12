"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import WhatsAppButton from "@/components/WhatsAppButton";
import { formatPrice, whatsappLink } from "@/lib/utils";
import type { DeliveryType } from "@/lib/types";

/**
 * مخطط الميزانية: سلايدر بيقترح تركيبة خدمات بأسعار الكتالوج الحقيقية.
 * المنطق: ترتيب أولوية ثابت للخدمات الأساسية، واختيار جشع (greedy) —
 * بناخد كل خدمة لو سعرها يدخل في اللي فاضل من الميزانية.
 * PIXO AI Workforce منتج كتالوج (pixo-ai-workforce) بييجي جوه قائمة
 * المنتجات، بس بيخرج من الاختيار الجشع العادي وبيتصدر الأولوية كخيار
 * خاص لما الميزانية تسمح بسعره، بسعره ودعمه الشهري من الكتالوج.
 */
export interface BudgetProduct {
  name: string;
  slug: string;
  price: number;
  delivery_type: DeliveryType;
  is_featured: boolean;
  highlighted: boolean;
  /** الدعم الشهري من details.monthly_fee لو موجود (منتج AI Workforce) */
  monthly_fee?: number | null;
}

const AI_SLUG = "pixo-ai-workforce";

interface Option {
  name: string;
  price: number;
  href: string;
  note?: string;
}

/** أولوية الخدمات الأساسية — بدائل مكررة (باقات أعلى وعروض موسمية) مستبعدة عشان التركيبة تبقى منطقية */
const PRIORITY_SLUGS = [
  "متجر-إلكتروني-بطلب-على-واتساب",
  "بيزنسك-أونلاين-في-48-ساعة",
  "لوجو-وهوية-بصرية",
  "باقة-تسويق-basic",
  "نظام-حجز-للعيادات-والصالونات",
  "منيو-ديجيتال-qr-للمطاعم-والكافيهات",
];
const EXCLUDED_SLUGS = new Set([
  AI_SLUG,
  "باقة-تسويق-professional",
  "باقة-تسويق-premium",
  "باقة-البداية-الكاملة-متجر-تسويق",
  "عرض-البلاك-فرايدي",
  /* باقات مركبة: مينفعش الاختيار الجشع ياخدها كمكوّن جوه تركيبة تانية */
  "باقة-الانطلاقة",
  "باقة-النمو",
  "باقة-التوسع",
]);

const MIN = 1000;
const MAX = 50000;
const STEP = 500;
const MAX_ITEMS = 6;

function buildOptions(products: BudgetProduct[]): Option[] {
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const ordered: BudgetProduct[] = [];
  for (const slug of PRIORITY_SLUGS) {
    const product = bySlug.get(slug);
    if (product) ordered.push(product);
  }
  const rest = products
    .filter((p) => !PRIORITY_SLUGS.includes(p.slug) && !EXCLUDED_SLUGS.has(p.slug) && p.price > 0)
    .sort((a, b) => {
      // المميز الأول، والاشتراكات الشهرية آخر حاجة عشان التركيبة الأساسية تتكون الأول
      const score = (p: BudgetProduct) =>
        (p.is_featured ? 2 : 0) + (p.highlighted ? 1 : 0) - (p.delivery_type === "subscription" ? 4 : 0);
      return score(b) - score(a) || b.price - a.price;
    });
  ordered.push(...rest);
  return ordered
    .filter((p) => p.price > 0)
    .map((p) => ({
      name: p.name,
      price: p.price,
      href: `/products/${encodeURIComponent(p.slug)}`,
      note: p.delivery_type === "subscription" ? "اشتراك شهري" : undefined,
    }));
}

/** خيار AI Workforce الخاص من منتجه في الكتالوج — null لو المنتج مش موجود */
function aiOptionFrom(products: BudgetProduct[]): Option | null {
  const product = products.find((p) => p.slug === AI_SLUG);
  if (!product || product.price <= 0) return null;
  return {
    name: product.name,
    price: product.price,
    href: "/ai-workforce",
    note:
      product.monthly_fee && product.monthly_fee > 0
        ? `تركيب، والدعم الشهري ${formatPrice(product.monthly_fee)}`
        : "رسوم تركيب",
  };
}

function recommend(options: Option[], budget: number, aiOption: Option | null): Option[] {
  // لما الميزانية تسمح بفريق الذكاء الاصطناعي بيبقى هو الأساس، وبنكمل حواليه
  const pool = aiOption && budget >= aiOption.price ? [aiOption, ...options] : options;
  const chosen: Option[] = [];
  let remaining = budget;
  for (const option of pool) {
    if (chosen.length >= MAX_ITEMS) break;
    if (option.price <= remaining) {
      chosen.push(option);
      remaining -= option.price;
    }
  }
  return chosen;
}

export default function BudgetPlanner({
  products,
  whatsappNumber,
}: {
  products: BudgetProduct[];
  whatsappNumber: string;
}) {
  const [budget, setBudget] = useState(10000);
  const [displayBudget, setDisplayBudget] = useState(10000);
  const displayRef = useRef(10000);

  // رقم الميزانية بيتحرك بنعومة مع السلايدر (ومباشرة مع تقليل الحركة)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      displayRef.current = budget;
      setDisplayBudget(budget);
      return;
    }
    let raf = 0;
    const from = displayRef.current;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / 350, 1);
      const value = Math.round(from + (budget - from) * (1 - Math.pow(1 - t, 3)));
      displayRef.current = value;
      setDisplayBudget(value);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [budget]);

  const options = useMemo(() => buildOptions(products), [products]);
  const aiOption = useMemo(() => aiOptionFrom(products), [products]);
  const chosen = useMemo(() => recommend(options, budget, aiOption), [options, budget, aiOption]);
  const total = chosen.reduce((sum, option) => sum + option.price, 0);
  const remaining = budget - total;
  const cheapest = useMemo(
    () => options.reduce<Option | null>((min, o) => (!min || o.price < min.price ? o : min), null),
    [options]
  );
  const fillPercent = ((budget - MIN) / (MAX - MIN)) * 100;

  const waMessage =
    chosen.length > 0
      ? `أهلاً Pixo، ميزانيتي ${formatPrice(budget)} وعايز التركيبة دي:\n${chosen
          .map((o) => `- ${o.name}: ${formatPrice(o.price)}${o.note ? ` (${o.note})` : ""}`)
          .join("\n")}\nالإجمالي: ${formatPrice(total)}`
      : `أهلاً Pixo، ميزانيتي ${formatPrice(budget)} وعايز أعرف أنسب حل لبيزنسي`;

  return (
    <section className="relative overflow-hidden bg-mist py-20 dark:bg-white/[0.02] sm:py-28">
      <div className="pointer-events-none absolute -bottom-32 start-0 h-80 w-80 rounded-full bg-accent/10 blur-3xl dark:bg-accent/10" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-bold text-primary dark:text-violet-300">مخطط الميزانية</p>
          <h2 className="mt-3 font-heading text-3xl font-extrabold leading-snug text-ink dark:text-white sm:text-5xl sm:leading-snug">
            ميزانيتك كام؟ خلينا نرشحلك الحل المناسب
          </h2>
          <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-secondary dark:text-slate-400">
            حرّك السلايدر وهنركّب لك مجموعة خدمات بأسعارنا الحقيقية تدخل في ميزانيتك، من غير أي
            أرقام مخترعة.
          </p>
        </Reveal>

        <Reveal delay={100}>
          <div className="mx-auto mt-12 grid max-w-5xl gap-8 rounded-[32px] border border-line bg-white p-6 shadow-[0_24px_64px_-32px_rgba(81,53,232,0.35)] dark:border-white/10 dark:bg-white/[0.04] sm:p-10 lg:grid-cols-[1fr_1.1fr]">
            {/* السلايدر */}
            <div>
              <p className="text-sm font-bold text-secondary dark:text-slate-400">ميزانيتك</p>
              <p className="mt-2 font-heading text-4xl font-extrabold text-ink dark:text-white sm:text-5xl">
                {formatPrice(displayBudget)}
              </p>
              <input
                type="range"
                min={MIN}
                max={MAX}
                step={STEP}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                aria-label="حدد ميزانيتك بالجنيه"
                className="mt-8 h-2.5 w-full cursor-pointer appearance-none rounded-full outline-none [&::-moz-range-thumb]:h-7 [&::-moz-range-thumb]:w-7 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-primary [&::-moz-range-thumb]:shadow-lg [&::-moz-range-thumb]:shadow-primary/40 [&::-webkit-slider-thumb]:h-7 [&::-webkit-slider-thumb]:w-7 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-primary/40"
                style={{
                  background: `linear-gradient(to left, #6C4DFF ${fillPercent}%, rgba(108,77,255,0.15) ${fillPercent}%)`,
                }}
              />
              <div className="mt-3 flex items-center justify-between text-xs font-semibold text-secondary dark:text-slate-400">
                <span>{formatPrice(MIN)}</span>
                <span>{formatPrice(MAX)}</span>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-3">
                <div className="rounded-3xl bg-primary-light/70 p-4 dark:bg-primary/15">
                  <p className="text-xs font-bold text-secondary dark:text-slate-300">إجمالي التركيبة</p>
                  <p className="mt-1 font-heading text-xl font-extrabold text-primary dark:text-violet-200">
                    {formatPrice(total)}
                  </p>
                </div>
                <div className="rounded-3xl bg-mist p-4 ring-1 ring-line dark:bg-white/5 dark:ring-white/10">
                  <p className="text-xs font-bold text-secondary dark:text-slate-300">المتبقي من ميزانيتك</p>
                  <p className="mt-1 font-heading text-xl font-extrabold text-ink dark:text-white">
                    {formatPrice(remaining)}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/bundle"
                  className="inline-flex flex-1 items-center justify-center rounded-full bg-primary px-6 py-3.5 font-bold text-white shadow-lg shadow-primary/30 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#5135E8]"
                >
                  كوّن باقتك
                </Link>
                <WhatsAppButton
                  href={whatsappLink(whatsappNumber, waMessage)}
                  source="home-budget"
                  className="inline-flex flex-1 items-center justify-center rounded-full bg-[#25D366] px-6 py-3.5 font-bold text-white shadow-lg shadow-green-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:brightness-95"
                >
                  ابعت التركيبة واتساب
                </WhatsAppButton>
              </div>
            </div>

            {/* التركيبة المقترحة */}
            <div className="rounded-[28px] bg-mist p-5 ring-1 ring-line dark:bg-white/[0.03] dark:ring-white/10 sm:p-6">
              <p className="font-heading text-lg font-bold text-ink dark:text-white">
                التركيبة المقترحة لميزانيتك
              </p>
              {chosen.length > 0 ? (
                <ul className="mt-4 space-y-2.5">
                  {chosen.map((option) => (
                    <li key={option.href + option.name} className="animate-fade-up">
                      <Link
                        href={option.href}
                        className="flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3.5 ring-1 ring-line transition-all duration-300 hover:-translate-y-0.5 hover:ring-primary/40 dark:bg-white/5 dark:ring-white/10 dark:hover:ring-violet-300/40"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-bold text-ink dark:text-white">
                            {option.name}
                          </span>
                          {option.note && (
                            <span className="mt-0.5 block text-xs text-secondary dark:text-slate-400">
                              {option.note}
                            </span>
                          )}
                        </span>
                        <span className="shrink-0 font-heading text-base font-extrabold text-primary dark:text-violet-200">
                          {formatPrice(option.price)}
                          {option.note === "اشتراك شهري" && (
                            <span className="text-xs font-semibold text-secondary dark:text-slate-400"> / شهرياً</span>
                          )}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="mt-4 rounded-2xl bg-white p-5 ring-1 ring-line dark:bg-white/5 dark:ring-white/10">
                  <p className="leading-relaxed text-secondary dark:text-slate-300">
                    الميزانية دي أقل من أرخص خدمة عندنا دلوقتي
                    {cheapest
                      ? `، وأقرب بداية ممكنة هي «${cheapest.name}» بـ ${formatPrice(cheapest.price)}.`
                      : "."}{" "}
                    كلمنا واتساب وهنلاقي معاك أنسب بداية.
                  </p>
                </div>
              )}
              <p className="mt-4 text-xs leading-relaxed text-secondary dark:text-slate-400">
                دي تركيبة مقترحة بأسعار الكتالوج الحالية، وتقدر تعدّلها براحتك من صفحة تكوين الباقة
                أو معانا على واتساب.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
