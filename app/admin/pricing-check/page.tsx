import { fetchProducts } from "@/lib/data";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

type RowState = "ok" | "review" | "partial" | "missing";

interface ReportRow {
  title: string;
  bundlePrice: number | null;
  componentsSum: number | null;
  componentsLabel: string;
  state: RowState;
  note: string;
}

const STATE_LABELS: Record<RowState, string> = {
  ok: "سليم",
  review: "يحتاج مراجعة",
  partial: "مقارنة جزئية",
  missing: "مش موجود",
};

const STATE_STYLES: Record<RowState, string> = {
  ok: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  review: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  partial: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  missing: "bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300",
};

// ربط الباقات بمكوناتها بالسلاج بس — الأسعار بتتقرأ حية من الكتالوج
const STORE = "متجر-إلكتروني-بطلب-على-واتساب";
const MENU = "منيو-ديجيتال-qr-للمطاعم-والكافيهات";
const LOGO = "لوجو-وهوية-بصرية";
const MOTION = "فيديو-موشن-جرافيك-لافتتاح-محل";
const MARKETING_BASIC = "باقة-تسويق-basic";
const MARKETING_PRO = "باقة-تسويق-professional";
const MARKETING_PREMIUM = "باقة-تسويق-premium";

export default async function AdminPricingCheckPage() {
  const products = await fetchProducts(false);
  const bySlug = new Map<string, Product>(products.map((p) => [p.slug, p]));
  const priceOf = (slug: string): number | null => bySlug.get(slug)?.price ?? null;
  const nameOf = (slug: string, fallback: string): string => bySlug.get(slug)?.name ?? fallback;

  const rows: ReportRow[] = [];

  function bundleRow(
    bundleSlug: string,
    bundleFallbackName: string,
    componentSlugs: string[],
    options: { partial?: boolean; note: string; flagWhenCheaperThanComponents?: boolean }
  ) {
    const bundle = bySlug.get(bundleSlug);
    if (!bundle) {
      rows.push({
        title: bundleFallbackName,
        bundlePrice: null,
        componentsSum: null,
        componentsLabel: "—",
        state: "missing",
        note: "المنتج مش موجود في الكتالوج الحالي",
      });
      return;
    }
    const missingComponents = componentSlugs.filter((slug) => !bySlug.has(slug));
    if (missingComponents.length > 0) {
      rows.push({
        title: bundle.name,
        bundlePrice: bundle.price,
        componentsSum: null,
        componentsLabel: "—",
        state: "missing",
        note: `مكونات مش موجودة في الكتالوج الحالي: ${missingComponents.join("، ")}`,
      });
      return;
    }
    const sum = componentSlugs.reduce((total, slug) => total + (priceOf(slug) ?? 0), 0);
    const label = componentSlugs
      .map((slug) => `${nameOf(slug, slug)} (${formatPrice(priceOf(slug) ?? 0)})`)
      .join(" + ");
    let state: RowState = "ok";
    if (options.partial) state = "partial";
    if (bundle.price >= sum) state = "review";
    if (options.flagWhenCheaperThanComponents && bundle.price < sum) state = "review";
    rows.push({
      title: bundle.name,
      bundlePrice: bundle.price,
      componentsSum: sum,
      componentsLabel: label,
      state,
      note: options.note,
    });
  }

  bundleRow("باقة-البداية-الكاملة-متجر-تسويق", "باقة البداية الكاملة", [STORE, MARKETING_BASIC], {
    note: "متجر إلكتروني + باقة تسويق Basic. المفروض الباقة تكون أرخص من مجموع المكونات.",
  });

  bundleRow("باقة-الانطلاقة", "باقة الانطلاقة", [STORE], {
    partial: true,
    flagWhenCheaperThanComponents: true,
    note: "الباقة فيها متجر + 20 تصميم + 4 ريلز، والتصميمات والريلز مش منتجات منفصلة في الكتالوج — المقارنة جزئية. الباقة أرخص من المتجر لوحده، وده مقصود كعرض انطلاقة بقرار أحمد، بس ظاهر هنا للمراجعة.",
  });

  bundleRow("عرض-البلاك-فرايدي", "عرض البلاك فرايدي", [STORE, MENU, LOGO, MOTION], {
    partial: true,
    note: "المقارنة تقريبية: العرض فيه 5 فيديوهات موشن و10 تصميمات، والمقارنة هنا حاسبة فيديو موشن واحد بس من غير التصميمات — الكميات مختلفة.",
  });

  bundleRow("بيزنسك-أونلاين-في-48-ساعة", "بيزنسك أونلاين في 48 ساعة", [STORE, MENU], {
    flagWhenCheaperThanComponents: true,
    note: "باقة سريعة بتتقارن بالمتجر والمنيو منفصلين — لو أرخص من مجموعهم بكتير راجع إنها مش بتاكل سعر المتجر الأساسي.",
  });

  // سلم باقات التسويق الشهرية: كل مستوى أعلى لازم يكون أغلى من اللي قبله
  const ladder = [MARKETING_BASIC, MARKETING_PRO, MARKETING_PREMIUM];
  const ladderMissing = ladder.filter((slug) => !bySlug.has(slug));
  if (ladderMissing.length > 0) {
    rows.push({
      title: "باقات التسويق الشهرية",
      bundlePrice: null,
      componentsSum: null,
      componentsLabel: "—",
      state: "missing",
      note: `باقات مش موجودة في الكتالوج الحالي: ${ladderMissing.join("، ")}`,
    });
  } else {
    const prices = ladder.map((slug) => priceOf(slug) ?? 0);
    const ladderOk = prices[0] < prices[1] && prices[1] < prices[2];
    rows.push({
      title: "باقات التسويق الشهرية (Basic / Professional / Premium)",
      bundlePrice: null,
      componentsSum: null,
      componentsLabel: ladder
        .map((slug) => `${nameOf(slug, slug)}: ${formatPrice(priceOf(slug) ?? 0)} شهرياً`)
        .join(" — "),
      state: ladderOk ? "ok" : "review",
      note: ladderOk
        ? "السلم سليم: كل مستوى أعلى أغلى من اللي قبله."
        : "السلم مكسور: فيه مستوى أعلى سعره مش أكبر من اللي قبله — راجع الأسعار الشهرية.",
    });
  }

  // خصومات مكسورة أو أسعار صفرية في أي منتج
  const broken = products.filter(
    (p) => p.price <= 0 || (p.old_price !== null && p.old_price !== undefined && p.price >= p.old_price)
  );
  if (broken.length === 0) {
    rows.push({
      title: "خصومات المنتجات كلها",
      bundlePrice: null,
      componentsSum: null,
      componentsLabel: `اتفحص ${products.length} منتج`,
      state: "ok",
      note: "مفيش منتج سعره صفر أو أكبر من سعره قبل الخصم.",
    });
  } else {
    for (const product of broken) {
      rows.push({
        title: product.name,
        bundlePrice: product.price,
        componentsSum: product.old_price ?? null,
        componentsLabel:
          product.old_price !== null && product.old_price !== undefined
            ? `السعر قبل الخصم: ${formatPrice(product.old_price)}`
            : "مفيش سعر قبل خصم",
        state: "review",
        note:
          product.price <= 0
            ? "سعر المنتج صفر أو أقل — ده غالباً خطأ إدخال."
            : "سعر البيع أكبر من أو يساوي السعر قبل الخصم — الخصم المعروض مش حقيقي.",
      });
    }
  }

  const reviewCount = rows.filter((r) => r.state === "review").length;

  return (
    <div>
      <h1 className="font-heading text-2xl font-extrabold text-ink dark:text-white">مراجعة الأسعار</h1>
      <p className="mt-2 text-secondary dark:text-slate-400">
        مقارنة حية بين أسعار الباقات ومجموع مكوناتها من الكتالوج الحالي ({products.length} منتج).
        {reviewCount > 0 ? ` فيه ${reviewCount} بند محتاج مراجعة.` : " مفيش بنود محتاجة مراجعة دلوقتي."}
      </p>
      <p className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
        التقرير للمراجعة بس — مفيش أسعار بتتغير تلقائياً، القرار لأحمد. أي تعديل بيتم من صفحة المنتجات.
      </p>

      <div className="mt-6 overflow-x-auto rounded-3xl border border-line bg-white shadow-sm dark:border-white/10 dark:bg-white/5">
        <table className="w-full min-w-[760px] text-right text-sm">
          <thead>
            <tr className="border-b border-line bg-mist dark:border-white/10 dark:bg-white/5">
              <th className="px-4 py-3 font-extrabold text-ink dark:text-white">الباقة / المنتج</th>
              <th className="px-4 py-3 font-extrabold text-ink dark:text-white">سعرها</th>
              <th className="px-4 py-3 font-extrabold text-ink dark:text-white">مجموع المكونات</th>
              <th className="px-4 py-3 font-extrabold text-ink dark:text-white">الفرق / التوفير</th>
              <th className="px-4 py-3 font-extrabold text-ink dark:text-white">الحالة</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const diff =
                row.bundlePrice !== null && row.componentsSum !== null
                  ? row.componentsSum - row.bundlePrice
                  : null;
              return (
                <tr key={`${row.title}-${index}`} className="border-b border-line align-top last:border-0 dark:border-white/10">
                  <td className="px-4 py-4">
                    <p className="font-heading font-extrabold text-ink dark:text-white">{row.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-secondary dark:text-slate-400">{row.note}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 font-bold text-ink dark:text-white">
                    {row.bundlePrice !== null ? formatPrice(row.bundlePrice) : "—"}
                  </td>
                  <td className="px-4 py-4 text-secondary dark:text-slate-300">
                    {row.componentsSum !== null && (
                      <span className="block font-bold text-ink dark:text-white">{formatPrice(row.componentsSum)}</span>
                    )}
                    <span className="mt-1 block text-xs leading-relaxed">{row.componentsLabel}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 font-bold">
                    {diff === null ? (
                      <span className="text-secondary dark:text-slate-400">—</span>
                    ) : diff > 0 ? (
                      <span className="text-emerald-600 dark:text-emerald-300">توفير {formatPrice(diff)}</span>
                    ) : diff < 0 ? (
                      <span className="text-rose-600 dark:text-rose-300">أغلى بـ {formatPrice(Math.abs(diff))}</span>
                    ) : (
                      <span className="text-secondary dark:text-slate-400">نفس المجموع</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${STATE_STYLES[row.state]}`}>
                      {STATE_LABELS[row.state]}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
