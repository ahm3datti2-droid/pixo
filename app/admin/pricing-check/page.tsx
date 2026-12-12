import { fetchProducts } from "@/lib/data";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

type RowState = "ok" | "review" | "partial" | "missing" | "inactive";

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
  inactive: "غير مفعّلة",
};

const STATE_STYLES: Record<RowState, string> = {
  ok: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  review: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  partial: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  missing: "bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300",
  inactive: "bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300",
};

// ربط الباقات بمكوناتها بالسلاج بس — الأسعار بتتقرأ حية من الكتالوج
const STORE = "متجر-إلكتروني-بطلب-على-واتساب";
const MENU = "منيو-ديجيتال-qr-للمطاعم-والكافيهات";
const LOGO = "لوجو-وهوية-بصرية";
const MOTION = "فيديو-موشن-جرافيك-لافتتاح-محل";
const SOCIAL_DESIGNS = "تصميمات-سوشيال-ميديا";
const REELS = "مونتاج-ريلز";
const MARKETING_BASIC = "باقة-تسويق-basic";
const MARKETING_PRO = "باقة-تسويق-professional";
const MARKETING_PREMIUM = "باقة-تسويق-premium";

/** مكوّن باقة: منتج، ولو الباقة واخدة باقة داخلية معينة منه بنحددها برقم في اسمها */
interface ComponentSpec {
  slug: string;
  /** رقم بيتفتش عليه في اسم الباقة الداخلية، زي «20» تصميم أو «4» ريلز */
  packageNeedle?: string;
}

export default async function AdminPricingCheckPage() {
  const products = await fetchProducts(false);
  const bySlug = new Map<string, Product>(products.map((p) => [p.slug, p]));
  const priceOf = (slug: string): number | null => bySlug.get(slug)?.price ?? null;
  const nameOf = (slug: string, fallback: string): string => bySlug.get(slug)?.name ?? fallback;

  const rows: ReportRow[] = [];

  /**
   * قيمة مكوّن واحد من الكتالوج: سعر المنتج، أو سعر باقته الداخلية اللي
   * اسمها فيه الرقم المطلوب (زي «20 تصميمًا»)، ولو مش موجودة بناخد أغلى
   * باقة داخلية عنده. مفيش أي سعر مكتوب هنا — كله من الكتالوج الحي.
   */
  function componentValue(spec: ComponentSpec): { label: string; value: number } | null {
    const product = bySlug.get(spec.slug);
    if (!product) return null;
    if (spec.packageNeedle && product.packages.length > 0) {
      const needle = spec.packageNeedle;
      const pkg =
        product.packages.find((p) => p.name.includes(needle)) ??
        [...product.packages].sort((a, b) => b.price - a.price)[0];
      return {
        label: `${product.name} — باقة «${pkg.name}» (${formatPrice(pkg.price)})`,
        value: pkg.price,
      };
    }
    return { label: `${product.name} (${formatPrice(product.price)})`, value: product.price };
  }

  function bundleRow(
    bundleSlug: string,
    bundleFallbackName: string,
    components: ComponentSpec[],
    options: { partial?: boolean; note: string }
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
    const values = components.map((spec) => ({ spec, resolved: componentValue(spec) }));
    const missingComponents = values.filter((v) => v.resolved === null).map((v) => v.spec.slug);
    if (missingComponents.length > 0) {
      rows.push({
        title: bundle.name,
        bundlePrice: bundle.price,
        componentsSum: null,
        componentsLabel: "—",
        state: bundle.is_active ? "missing" : "inactive",
        note: `مكونات مش موجودة في الكتالوج الحالي: ${missingComponents.join("، ")}`,
      });
      return;
    }
    const resolved = values.map((v) => v.resolved as { label: string; value: number });
    const sum = resolved.reduce((total, c) => total + c.value, 0);
    const label = resolved.map((c) => c.label).join(" + ");

    // قواعد التعارض: الباقة أرخص من أغلى مكوّن لوحده بتاكل سعر المكوّن،
    // وباقة مش أرخص من مجموع مكوناتها وسعرها قبل الخصم بيوحي بتوفير
    // يبقى التوفير المعروض مش حقيقي.
    const flags: string[] = [];
    const priciest = [...resolved].sort((a, b) => b.value - a.value)[0];
    if (priciest && bundle.price < priciest.value) {
      flags.push(
        `سعر الباقة أقل من أغلى مكوّن لوحده (${priciest.label}) — ده بياكل سعر المكوّن الأساسي`
      );
    }
    const claimsSaving =
      bundle.old_price !== null && bundle.old_price !== undefined && bundle.old_price > bundle.price;
    if (bundle.price >= sum && claimsSaving) {
      flags.push(
        "سعر الباقة مش أقل من مجموع المكونات رغم إن السعر قبل الخصم بيوحي بتوفير — التوفير المعروض مش حقيقي"
      );
    }

    let state: RowState = "ok";
    if (options.partial) state = "partial";
    if (flags.length > 0) state = "review";
    let note = options.note;
    if (flags.length > 0) note = `${note} تنبيه: ${flags.join("؛ ")}.`;
    if (!bundle.is_active) {
      state = "inactive";
      note = `${note} الباقة دي متعطلة حالياً ومش معروضة للعملاء، والسطر ده للمتابعة بس.`;
    }
    rows.push({
      title: bundle.name,
      bundlePrice: bundle.price,
      componentsSum: sum,
      componentsLabel: label,
      state,
      note,
    });
  }

  bundleRow(
    "باقة-البداية-الكاملة-متجر-تسويق",
    "باقة البداية الكاملة",
    [{ slug: STORE }, { slug: MARKETING_BASIC }],
    {
      note: "متجر إلكتروني + باقة تسويق Basic. المفروض الباقة تكون أرخص من مجموع المكونات.",
    }
  );

  bundleRow(
    "باقة-الانطلاقة",
    "باقة الانطلاقة",
    [{ slug: STORE }, { slug: SOCIAL_DESIGNS, packageNeedle: "20" }, { slug: REELS, packageNeedle: "4" }],
    {
      note: "متجر إلكتروني + باقة 20 تصميم سوشيال ميديا + باقة 4 ريلز، والمكونات منتجات حقيقية في الكتالوج — المقارنة كاملة. المفروض الباقة تكون أرخص من مجموع المكونات وأغلى من أغلى مكوّن لوحده.",
    }
  );

  bundleRow("باقة-النمو", "باقة النمو", [{ slug: STORE }, { slug: MARKETING_PRO }], {
    note: "متجر إلكتروني + أول شهر تسويق Professional. تجديد التسويق بعد الشهر الأول بالسعر الشهري للباقة، فالمقارنة هنا على الشهر الأول بس.",
  });

  bundleRow("باقة-التوسع", "باقة التوسع", [{ slug: STORE }, { slug: MARKETING_PREMIUM }], {
    note: "متجر إلكتروني + أول شهر تسويق Premium. تجديد التسويق بعد الشهر الأول بالسعر الشهري للباقة، فالمقارنة هنا على الشهر الأول بس.",
  });

  bundleRow(
    "عرض-البلاك-فرايدي",
    "عرض البلاك فرايدي",
    [{ slug: STORE }, { slug: MENU }, { slug: LOGO }, { slug: MOTION }],
    {
      partial: true,
      note: "المقارنة تقريبية: العرض فيه 5 فيديوهات موشن و10 تصميمات، والمقارنة هنا حاسبة فيديو موشن واحد بس من غير التصميمات — الكميات مختلفة.",
    }
  );

  bundleRow("بيزنسك-أونلاين-في-48-ساعة", "بيزنسك أونلاين في 48 ساعة", [{ slug: STORE }, { slug: MENU }], {
    note: "باقة سريعة بتتقارن بالمتجر والمنيو منفصلين — لو أرخص من أغلى مكوّن لوحده راجع إنها مش بتاكل سعر المتجر الأساسي.",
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

  // خصومات مكسورة أو أسعار صفرية — على المنتجات المفعّلة بس، لأن
  // المتعطلة مش معروضة للعملاء (الجلب هنا شامل الكل عشان الباقات
  // المتعطلة تظهر بعلامتها بدل ما تختفي)
  const activeProducts = products.filter((p) => p.is_active);
  const broken = activeProducts.filter(
    (p) => p.price <= 0 || (p.old_price !== null && p.old_price !== undefined && p.price >= p.old_price)
  );
  if (broken.length === 0) {
    rows.push({
      title: "خصومات المنتجات كلها",
      bundlePrice: null,
      componentsSum: null,
      componentsLabel: `اتفحص ${activeProducts.length} منتج مفعّل`,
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
        مقارنة حية بين أسعار الباقات ومجموع مكوناتها من الكتالوج الحالي ({products.length} منتج
        منهم {products.filter((p) => p.is_active).length} مفعّل، والمتعطلة ظاهرة بعلامتها).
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
