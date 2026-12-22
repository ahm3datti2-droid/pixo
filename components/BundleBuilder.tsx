"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Product } from "@/lib/types";
import { formatPrice, whatsappLink } from "@/lib/utils";

const STORAGE_KEY = "pixo-bundle";

const STORE_SLUG = "متجر-إلكتروني-بطلب-على-واتساب";
const SOCIAL_SLUG = "تصميمات-سوشيال-ميديا";
const REELS_SLUG = "مونتاج-ريلز";
const AI_SLUG = "pixo-ai-workforce";

interface BundleComponentDef {
  slug: string;
  /** لو موجود، قيمة المكوّن بتتاخد من باقة المنتج اللي اسمها فيه النص ده (زي «20» تصميم) */
  packageNameHint?: string;
}

/**
 * تركيب الباقات المجمعة: سلاج الباقة ← الخدمات اللي جواها.
 * الأسعار كلها بتتقرأ من الكتالوج (products) وقت التشغيل، مفيش أي سعر مكتوب هنا.
 * سعر الباقة نفسه شامل أول شهر تسويق، والتجديد الشهري هو سعر باقة التسويق اللي جواها.
 */
const BUNDLE_COMPONENTS: Record<string, BundleComponentDef[]> = {
  "باقة-البداية-الكاملة-متجر-تسويق": [{ slug: STORE_SLUG }, { slug: "باقة-تسويق-basic" }],
  "باقة-الانطلاقة": [
    { slug: STORE_SLUG },
    { slug: SOCIAL_SLUG, packageNameHint: "20" },
    { slug: REELS_SLUG, packageNameHint: "4" },
  ],
  "باقة-النمو": [{ slug: STORE_SLUG }, { slug: "باقة-تسويق-professional" }],
  "باقة-التوسع": [{ slug: STORE_SLUG }, { slug: "باقة-تسويق-premium" }],
};
const BUNDLE_SLUGS = Object.keys(BUNDLE_COMPONENTS);

function arabicIndicDigits(s: string): string {
  return s.replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);
}

/** قيمة مكوّن واحد داخل باقة، من الكتالوج: سعر الباقة المطابقة للاسم، وبعده أعلى باقة، وبعده سعر المنتج */
function componentValue(def: BundleComponentDef, bySlug: Map<string, Product>): number | null {
  const product = bySlug.get(def.slug);
  if (!product) return null;
  if (def.packageNameHint) {
    const hintAr = arabicIndicDigits(def.packageNameHint);
    const pkg = product.packages.find(
      (pk) => pk.name.includes(def.packageNameHint as string) || pk.name.includes(hintAr)
    );
    if (pkg) return pkg.price;
    if (product.packages.length > 0) return Math.max(...product.packages.map((pk) => pk.price));
  }
  return product.price;
}

interface BundleInfo {
  product: Product;
  componentSlugs: string[];
  /** مجموع قيم الخدمات لو اتشرت لوحدها */
  componentSum: number;
  saving: number;
  savingPct: number;
  /** التجديد الشهري بعد أول شهر: سعر باقة التسويق اللي جوه الباقة (اشتراك شهري) */
  renewal: number;
}

function getBundleInfo(slug: string, bySlug: Map<string, Product>): BundleInfo | null {
  const defs = BUNDLE_COMPONENTS[slug];
  const product = bySlug.get(slug);
  if (!defs || !product) return null;
  let componentSum = 0;
  let renewal = 0;
  for (const def of defs) {
    const comp = bySlug.get(def.slug);
    const value = componentValue(def, bySlug);
    if (!comp || value === null) return null;
    componentSum += value;
    if (comp.delivery_type === "subscription") renewal += value;
  }
  const saving = componentSum - product.price;
  return {
    product,
    componentSlugs: defs.map((d) => d.slug),
    componentSum,
    saving,
    savingPct: componentSum > 0 ? Math.round((saving / componentSum) * 100) : 0,
    renewal,
  };
}

/** رسوم الدعم الشهري لمنتج الذكاء الاصطناعي، من details.monthly_fee في الكتالوج */
function monthlyFee(product: Product): number {
  const fee = (product.details as { monthly_fee?: unknown } | null)?.monthly_fee;
  return typeof fee === "number" && fee > 0 ? fee : 0;
}

interface RenewalLine {
  label: string;
  amount: number;
}

interface Totals {
  /** المستحق الآن: الخدمات مرة واحدة + الباقات كاملة + إعداد الذكاء الاصطناعي + أول شهر من أي اشتراك تسويق */
  dueNow: number;
  renewalTotal: number;
  renewalLines: RenewalLine[];
}

function computeTotals(chosen: Product[], bySlug: Map<string, Product>): Totals {
  let dueNow = 0;
  const renewalLines: RenewalLine[] = [];
  for (const p of chosen) {
    dueNow += p.price;
    if (BUNDLE_COMPONENTS[p.slug]) {
      const info = getBundleInfo(p.slug, bySlug);
      if (info && info.renewal > 0) {
        renewalLines.push({ label: `${p.name} — تجديد التسويق الشهري`, amount: info.renewal });
      }
    } else if (p.slug === AI_SLUG) {
      const fee = monthlyFee(p);
      if (fee > 0) renewalLines.push({ label: `${p.name} — دعم شهري`, amount: fee });
    } else if (p.delivery_type === "subscription") {
      renewalLines.push({ label: `${p.name} — تجديد شهري`, amount: p.price });
    }
  }
  return {
    dueNow,
    renewalTotal: renewalLines.reduce((sum, line) => sum + line.amount, 0),
    renewalLines,
  };
}

/**
 * تنضيف اختيار جاي من رابط أو من التخزين المحلي: نشيل أي خدمة موجودة أصلًا
 * جوه باقة مختارة، وأي باقة بتشارك مكوّن مع باقة مختارة قبلها،
 * عشان مفيش خدمة تتحسب مرتين.
 */
function sanitizeSelection(slugs: string[], bySlug: Map<string, Product>): string[] {
  const ids: string[] = [];
  const chosenSlugs = new Set<string>();
  for (const slug of slugs) {
    const product = bySlug.get(slug);
    if (!product || chosenSlugs.has(slug)) continue;
    const defs = BUNDLE_COMPONENTS[slug];
    if (defs) {
      const conflict = [...chosenSlugs].some((s) =>
        BUNDLE_COMPONENTS[s]?.some((d) => defs.some((dd) => dd.slug === d.slug))
      );
      if (conflict) continue;
      for (const def of defs) {
        if (chosenSlugs.has(def.slug)) {
          chosenSlugs.delete(def.slug);
          const compId = bySlug.get(def.slug)?.id;
          const idx = compId ? ids.indexOf(compId) : -1;
          if (idx >= 0) ids.splice(idx, 1);
        }
      }
    } else {
      const insideBundle = [...chosenSlugs].some((s) =>
        BUNDLE_COMPONENTS[s]?.some((d) => d.slug === slug)
      );
      if (insideBundle) continue;
    }
    chosenSlugs.add(slug);
    ids.push(product.id);
  }
  return ids;
}

/** اقتراحات مكملة حسب سلاج الخدمة المختارة — منتجات حقيقية بس، من غير أسعار مخترعة */
const COMPLEMENTS: Record<string, string[]> = {
  "متجر-إلكتروني-بطلب-على-واتساب": [
    "صور-منتجات-احترافية-بالذكاء-الاصطناعي",
    SOCIAL_SLUG,
    REELS_SLUG,
    "باقة-تسويق-basic",
    "لوجو-وهوية-بصرية",
  ],
  "بيزنسك-أونلاين-في-48-ساعة": [
    "صور-منتجات-احترافية-بالذكاء-الاصطناعي",
    SOCIAL_SLUG,
    "باقة-تسويق-basic",
    "لوجو-وهوية-بصرية",
  ],
  "منيو-ديجيتال-qr-للمطاعم-والكافيهات": [
    "30-قالب-بوست-جاهز-للمطاعم",
    SOCIAL_SLUG,
    "باقة-تسويق-basic",
    "فيديو-موشن-جرافيك-لافتتاح-محل",
  ],
  "نظام-حجز-للعيادات-والصالونات": ["باقة-تسويق-basic", SOCIAL_SLUG, "لوجو-وهوية-بصرية"],
  "لوجو-وهوية-بصرية": [SOCIAL_SLUG, "فيديو-موشن-جرافيك-لافتتاح-محل", "30-قالب-بوست-جاهز-للمطاعم"],
  "فيديو-موشن-جرافيك-لافتتاح-محل": ["لوجو-وهوية-بصرية", SOCIAL_SLUG, "30-قالب-بوست-جاهز-للمطاعم"],
  "صور-منتجات-احترافية-بالذكاء-الاصطناعي": [SOCIAL_SLUG, "باقة-تسويق-basic", "لوجو-وهوية-بصرية"],
  "باقة-تسويق-basic": [SOCIAL_SLUG, REELS_SLUG, "صور-منتجات-احترافية-بالذكاء-الاصطناعي", "30-قالب-بوست-جاهز-للمطاعم"],
  "باقة-تسويق-professional": [SOCIAL_SLUG, REELS_SLUG, "صور-منتجات-احترافية-بالذكاء-الاصطناعي", "30-قالب-بوست-جاهز-للمطاعم"],
  "باقة-تسويق-premium": [SOCIAL_SLUG, REELS_SLUG, "صور-منتجات-احترافية-بالذكاء-الاصطناعي", "30-قالب-بوست-جاهز-للمطاعم"],
  [SOCIAL_SLUG]: [REELS_SLUG, "باقة-تسويق-basic", "صور-منتجات-احترافية-بالذكاء-الاصطناعي"],
  [REELS_SLUG]: [SOCIAL_SLUG, "باقة-تسويق-basic"],
  "30-قالب-بوست-جاهز-للمطاعم": [SOCIAL_SLUG, "باقة-تسويق-basic", "صور-منتجات-احترافية-بالذكاء-الاصطناعي"],
  "باقة-البداية-الكاملة-متجر-تسويق": [SOCIAL_SLUG, REELS_SLUG, "صور-منتجات-احترافية-بالذكاء-الاصطناعي"],
  "باقة-الانطلاقة": ["باقة-تسويق-basic", "صور-منتجات-احترافية-بالذكاء-الاصطناعي", "لوجو-وهوية-بصرية"],
  "باقة-النمو": [SOCIAL_SLUG, REELS_SLUG, "صور-منتجات-احترافية-بالذكاء-الاصطناعي"],
  "باقة-التوسع": [SOCIAL_SLUG, REELS_SLUG, "صور-منتجات-احترافية-بالذكاء-الاصطناعي"],
  [AI_SLUG]: ["باقة-تسويق-basic", SOCIAL_SLUG],
};
const DEFAULT_COMPLEMENTS = ["باقة-تسويق-basic", SOCIAL_SLUG];

interface AppliedCoupon {
  code: string;
  discount: number;
  total: number;
  /** المستحق الآن اللي اتحقق الكوبون عليه آخر مرة من السيرفر */
  amount: number;
}

function parseItemsParam(raw: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => {
      try {
        return decodeURIComponent(s.trim());
      } catch {
        return s.trim();
      }
    })
    .filter(Boolean);
}

function itemsQuery(slugs: string[]): string {
  return slugs.map((s) => encodeURIComponent(s)).join(",");
}

export default function BundleBuilder({ products }: { products: Product[] }) {
  const searchParams = useSearchParams();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [hydrated, setHydrated] = useState(false);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const initDone = useRef(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const bySlug = useMemo(() => new Map(products.map((p) => [p.slug, p])), [products]);
  const chosen = useMemo(() => products.filter((p) => selected.has(p.id)), [products, selected]);
  const chosenSlugs = useMemo(() => chosen.map((p) => p.slug), [chosen]);
  const totals = useMemo(() => computeTotals(chosen, bySlug), [chosen, bySlug]);
  /** الكوبون بيتحقق ويتخصم من المستحق الآن بس، التجديد الشهري بره الخصم */
  const total = totals.dueNow;

  const bundleInfos = useMemo(() => {
    const map = new Map<string, BundleInfo>();
    for (const slug of BUNDLE_SLUGS) {
      const info = getBundleInfo(slug, bySlug);
      if (info) map.set(slug, info);
    }
    return map;
  }, [bySlug]);

  const selectedBundles = useMemo(
    () => chosen.filter((p) => BUNDLE_COMPONENTS[p.slug]),
    [chosen]
  );

  /** كل خدمة موجودة جوه باقة مختارة، مربوطة بالباقة بتاعتها — عشان نمنع إضافتها لوحدها */
  const componentOwner = useMemo(() => {
    const map = new Map<string, Product>();
    for (const bundle of selectedBundles) {
      for (const def of BUNDLE_COMPONENTS[bundle.slug]) map.set(def.slug, bundle);
    }
    return map;
  }, [selectedBundles]);

  /**
   * اقتراح تلقائي: لو كل مكوّنات باقة مختارة لوحدها والباقة أرخص من مجموعهم،
   * نقترح الاستبدال بيها. بيشتغل كمان لو فيه خدمات زيادة بره الباقة، الزيادة بتفضل زي ما هي.
   */
  const suggestion = useMemo(() => {
    let best: BundleInfo | null = null;
    for (const info of bundleInfos.values()) {
      if (selected.has(info.product.id)) continue;
      if (info.saving <= 0) continue;
      if (!info.componentSlugs.every((slug) => chosenSlugs.includes(slug))) continue;
      const conflict = selectedBundles.some((b) =>
        BUNDLE_COMPONENTS[b.slug].some((d) => info.componentSlugs.includes(d.slug))
      );
      if (conflict) continue;
      if (!best || info.saving > best.saving) best = info;
    }
    return best;
  }, [bundleInfos, selected, chosenSlugs, selectedBundles]);

  const validateCoupon = useCallback(
    async (code: string, amount: number): Promise<boolean> => {
      if (!code.trim() || amount <= 0) return false;
      setCouponLoading(true);
      try {
        const res = await fetch("/api/coupons/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: code.trim(), amount }),
        });
        const data = (await res.json().catch(() => null)) as
          | { valid?: boolean; code?: string; discount?: number; total?: number; error?: string }
          | null;
        if (res.ok && data?.valid) {
          setCoupon({
            code: data.code ?? code.trim(),
            discount: data.discount ?? 0,
            total: data.total ?? amount,
            amount,
          });
          setCouponError(null);
          return true;
        }
        setCoupon(null);
        setCouponError(data?.error ?? "الكوبون غير صالح");
        return false;
      } catch {
        setCoupon(null);
        setCouponError("معرفناش نتحقق من الكوبون دلوقتي، جرب تاني");
        return false;
      } finally {
        setCouponLoading(false);
      }
    },
    []
  );

  // الاستعادة أول ما الصفحة تفتح: رابط المشاركة بيكسب، وبعده المحفوظ في المتصفح
  useEffect(() => {
    if (initDone.current) return;
    initDone.current = true;
    const urlSlugs = parseItemsParam(searchParams.get("items"));
    const urlCoupon = searchParams.get("coupon")?.trim() ?? "";
    let slugs = urlSlugs;
    if (slugs.length === 0) {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as unknown;
        if (Array.isArray(saved)) slugs = saved.filter((s): s is string => typeof s === "string");
      } catch {
        slugs = [];
      }
    }
    const ids = sanitizeSelection(slugs, bySlug);
    if (ids.length > 0) setSelected(new Set(ids));
    if (urlCoupon) setCouponInput(urlCoupon);
    setHydrated(true);
    // الكوبون اللي جاي في الرابط بيتحقق منه من السيرفر على المستحق الآن
    if (urlCoupon && ids.length > 0) {
      const amount = computeTotals(
        products.filter((p) => ids.includes(p.id)),
        bySlug
      ).dueNow;
      if (amount > 0) void validateCoupon(urlCoupon, amount);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // حفظ الاختيار + تحديث الرابط من غير إعادة تحميل
  useEffect(() => {
    if (!hydrated) return;
    try {
      if (chosenSlugs.length > 0) localStorage.setItem(STORAGE_KEY, JSON.stringify(chosenSlugs));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // التخزين المحلي ممكن يكون مقفول، الباقة بتشتغل عادي من غيره
    }
    // بنبني الرابط يدوياً عشان الشكل يفضل ?items=slug1,slug2
    // (URLSearchParams هيشفّر الفواصل وعلامات % تاني)
    const parts: string[] = [];
    if (chosenSlugs.length > 0) parts.push(`items=${itemsQuery(chosenSlugs)}`);
    if (coupon) parts.push(`coupon=${encodeURIComponent(coupon.code)}`);
    const next = parts.length > 0 ? `${window.location.pathname}?${parts.join("&")}` : window.location.pathname;
    if (next !== `${window.location.pathname}${window.location.search}`) {
      window.history.replaceState(null, "", next);
    }
  }, [hydrated, chosenSlugs, coupon]);

  // لو المستحق الآن اتغير بعد تطبيق الكوبون، بنعيد التحقق من السيرفر على الرقم الجديد
  useEffect(() => {
    if (!hydrated || !coupon) return;
    if (total <= 0) {
      setCoupon(null);
      setCouponError(null);
      return;
    }
    if (coupon.amount === total) return;
    const code = coupon.code;
    const timer = setTimeout(() => {
      void validateCoupon(code, total);
    }, 800);
    return () => clearTimeout(timer);
  }, [hydrated, coupon, total, validateCoupon]);

  function toggle(id: string) {
    const product = products.find((p) => p.id === id);
    if (!product) return;
    if (selected.has(id)) {
      setNotice(null);
      setSelected((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      return;
    }
    const defs = BUNDLE_COMPONENTS[product.slug];
    if (defs) {
      // باقة تانية مختارة بتشاركها مكوّن (المتجر مثلاً): مينفعش يتجمعوا
      const conflictBundle = selectedBundles.find((b) =>
        BUNDLE_COMPONENTS[b.slug].some((d) => defs.some((dd) => dd.slug === d.slug))
      );
      if (conflictBundle) {
        const shared = defs.find((d) =>
          BUNDLE_COMPONENTS[conflictBundle.slug].some((dd) => dd.slug === d.slug)
        );
        const sharedName = shared ? bySlug.get(shared.slug)?.name : null;
        setNotice(
          `باقة «${product.name}» وباقة «${conflictBundle.name}» فيهم نفس الخدمة${
            sharedName ? ` (${sharedName})` : ""
          }، فمينفعش يتجمعوا مع بعض عشان متدفعش تمنها مرتين. شيل واحدة الأول لو عايز تبدّل.`
        );
        return;
      }
      // مكوّنات الباقة مختارة لوحدها: بنستبدلهم بالباقة على طول
      const replaced = defs.filter((d) => chosenSlugs.includes(d.slug));
      setSelected((prev) => {
        const next = new Set(prev);
        for (const def of replaced) {
          const compId = bySlug.get(def.slug)?.id;
          if (compId) next.delete(compId);
        }
        next.add(id);
        return next;
      });
      setNotice(
        replaced.length > 0
          ? `استبدلنا ${replaced
              .map((d) => `«${bySlug.get(d.slug)?.name}»`)
              .join(" و")} بباقة «${product.name}» عشان متدفعش تمن نفس الخدمة مرتين.`
          : null
      );
      return;
    }
    const owner = componentOwner.get(product.slug);
    if (owner) {
      setNotice(
        `الخدمة دي موجودة أصلًا داخل باقة «${owner.name}» المختارة، فمش هتتضاف لوحدها عشان متدفعش تمنها مرتين. شيل الباقة الأول لو عايز تضيفها لوحدها.`
      );
      return;
    }
    setNotice(null);
    setSelected((prev) => new Set(prev).add(id));
  }

  function swapToBundle(info: BundleInfo) {
    setSelected((prev) => {
      const next = new Set(prev);
      for (const slug of info.componentSlugs) {
        const compId = bySlug.get(slug)?.id;
        if (compId) next.delete(compId);
      }
      next.add(info.product.id);
      return next;
    });
    setNotice(
      `تمام، استبدلنا الخدمات دي بباقة «${info.product.name}» ووفّرت ${formatPrice(info.saving)}.`
    );
  }

  function clearBundle() {
    setSelected(new Set());
    setNotice(null);
    setCoupon(null);
    setCouponInput("");
    setCouponError(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // تجاهل
    }
  }

  function bundleUrl(path: string): string {
    const parts = [`items=${itemsQuery(chosenSlugs)}`];
    if (coupon) parts.push(`coupon=${encodeURIComponent(coupon.code)}`);
    return `${path}?${parts.join("&")}`;
  }

  async function copyShareLink() {
    const url = `${window.location.origin}${bundleUrl(window.location.pathname)}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 2500);
  }

  async function applyCoupon() {
    const code = couponInput.trim();
    if (!code) {
      setCouponError("اكتب كود الكوبون الأول");
      return;
    }
    if (total <= 0) {
      setCouponError("اختار خدمة الأول وبعدين طبّق الكوبون");
      return;
    }
    await validateCoupon(code, total);
  }

  function removeCoupon() {
    setCoupon(null);
    setCouponInput("");
    setCouponError(null);
  }

  const suggestions = useMemo(() => {
    if (chosen.length === 0) return [];
    const seen = new Set<string>(chosenSlugs);
    const out: Product[] = [];
    const push = (slug: string) => {
      if (seen.has(slug) || out.length >= 3) return;
      // خدمة موجودة أصلًا جوه باقة مختارة، أو باقة بتتعارض مع باقة مختارة: منقترحهاش
      if (componentOwner.has(slug)) return;
      const defs = BUNDLE_COMPONENTS[slug];
      if (
        defs &&
        selectedBundles.some((b) =>
          BUNDLE_COMPONENTS[b.slug].some((d) => defs.some((dd) => dd.slug === d.slug))
        )
      ) {
        return;
      }
      const p = bySlug.get(slug);
      if (!p) return;
      seen.add(slug);
      out.push(p);
    };
    for (const p of chosen) {
      for (const slug of COMPLEMENTS[p.slug] ?? []) push(slug);
    }
    if (out.length === 0) {
      for (const slug of DEFAULT_COMPLEMENTS) push(slug);
    }
    return out;
  }, [chosen, chosenSlugs, bySlug, componentOwner, selectedBundles]);

  const couponApplied = coupon !== null && coupon.amount === total;
  const finalTotal = couponApplied && coupon ? coupon.total : total;

  function itemNote(p: Product): string | null {
    if (BUNDLE_COMPONENTS[p.slug]) {
      const info = bundleInfos.get(p.slug);
      if (info && info.saving > 0) {
        return `وفّرت ${formatPrice(info.saving)} (${info.savingPct}%) عن شراء الخدمات لوحدها`;
      }
      return null;
    }
    if (p.slug === AI_SLUG) return "إعداد مرة واحدة";
    if (p.delivery_type === "subscription") return "أول شهر، وبيتجدد شهرياً";
    return null;
  }

  const waMessage =
    chosen.length === 0
      ? ""
      : `أهلاً Pixo، عايز أطلب الباقة دي:\n${chosen
          .map((p) => {
            const note = itemNote(p);
            return `- ${p.name}: ${formatPrice(p.price)}${note ? ` (${note})` : ""}`;
          })
          .join("\n")}\nالمستحق الآن: ${formatPrice(total)}${
          couponApplied && coupon
            ? `\nكوبون الخصم: ${coupon.code} (خصم ${formatPrice(coupon.discount)})\nالمستحق الآن بعد الخصم: ${formatPrice(finalTotal)}`
            : ""
        }${
          totals.renewalTotal > 0
            ? `\nالتجديد الشهري: ${formatPrice(totals.renewalTotal)}\n${totals.renewalLines
                .map((line) => `- ${line.label}: ${formatPrice(line.amount)}`)
                .join("\n")}`
            : ""
        }`;

  return (
    <div>
      <h2 className="text-xl font-extrabold text-ink dark:text-white">اختار الخدمات اللي عايزها</h2>
      <p className="mt-1 text-slate-500 dark:text-slate-400">
        علّم على أي خدمة، والمستحق الآن والتجديد الشهري بيتحدثوا فوراً. والأسعار دي هي أسعار المتجر
        الحقيقية، من غير أي خصم وهمي.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => {
          const on = selected.has(p.id);
          const info = bundleInfos.get(p.slug);
          const owner = !on ? componentOwner.get(p.slug) : undefined;
          const fee = p.slug === AI_SLUG ? monthlyFee(p) : 0;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => toggle(p.id)}
              aria-pressed={on}
              className={`rounded-3xl border-2 p-5 text-right shadow-sm transition ${
                on
                  ? "border-primary bg-primary-light/60 dark:bg-primary/15"
                  : "border-slate-100 bg-white hover:border-primary/40 dark:border-white/10 dark:bg-white/5"
              } ${owner ? "opacity-70" : ""}`}
            >
              <span className="flex items-start justify-between gap-2">
                <span className="font-bold leading-snug text-ink dark:text-white">{p.name}</span>
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-sm font-extrabold ${
                    on ? "border-primary bg-primary text-white" : "border-slate-300 text-transparent dark:border-white/20"
                  }`}
                >
                  ✓
                </span>
              </span>
              {p.category_name && <span className="mt-1 block text-xs font-bold text-slate-400">{p.category_name}</span>}
              <span className="mt-2 block text-sm leading-relaxed text-slate-500 dark:text-slate-400">{p.short_description}</span>
              <span className="mt-3 block text-lg font-extrabold text-primary dark:text-accent">
                {formatPrice(p.price)}
                {!info && p.slug !== AI_SLUG && p.delivery_type === "subscription" && (
                  <span className="text-sm font-bold text-slate-400"> شهرياً</span>
                )}
                {p.slug === AI_SLUG && (
                  <span className="text-sm font-bold text-slate-400"> إعداد مرة واحدة</span>
                )}
              </span>
              {info && info.saving > 0 && (
                <span className="mt-2 block rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                  وفّر {formatPrice(info.saving)} ({info.savingPct}%) عن شراء الخدمات لوحدها
                </span>
              )}
              {info && info.renewal > 0 && (
                <span className="mt-2 block text-xs font-bold text-slate-400">
                  شاملة أول شهر تسويق، والتجديد {formatPrice(info.renewal)} شهرياً بعد كده
                </span>
              )}
              {fee > 0 && (
                <span className="mt-2 block text-xs font-bold text-slate-400">
                  + {formatPrice(fee)} شهرياً دعم وتشغيل
                </span>
              )}
              {!info && p.slug !== AI_SLUG && p.delivery_type === "subscription" && (
                <span className="mt-2 block text-xs font-bold text-slate-400">
                  أول شهر مستحق الآن، وبيتجدد شهرياً بنفس السعر
                </span>
              )}
              {owner && (
                <span className="mt-2 block text-xs font-extrabold text-amber-700 dark:text-amber-300">
                  موجودة أصلًا داخل باقة «{owner.name}»
                </span>
              )}
            </button>
          );
        })}
      </div>

      {suggestions.length > 0 && (
        <section className="mt-10">
          <h3 className="font-heading text-lg font-extrabold text-ink dark:text-white">ممكن تحتاج كمان</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            خدمات بتكمّل اللي اخترته، بأسعارها الحقيقية من المتجر.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {suggestions.map((p) => (
              <div
                key={p.id}
                className="flex flex-col rounded-3xl border border-line bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5"
              >
                <p className="font-bold leading-snug text-ink dark:text-white">{p.name}</p>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  {p.short_description}
                </p>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="text-lg font-extrabold text-primary dark:text-accent">
                    {formatPrice(p.price)}
                    {p.delivery_type === "subscription" && !BUNDLE_COMPONENTS[p.slug] && (
                      <span className="text-sm font-bold text-slate-400"> شهرياً</span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggle(p.id)}
                    className="rounded-full bg-primary-light px-5 py-2 font-bold text-deep transition hover:bg-primary hover:text-white dark:bg-primary/20 dark:text-white dark:hover:bg-primary"
                  >
                    ضيف
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="sticky bottom-[92px] z-30 mt-8 rounded-3xl border border-slate-100 bg-white p-4 shadow-xl dark:border-white/10 dark:bg-night lg:bottom-4 lg:p-5">
        {notice && (
          <div
            role="alert"
            className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-500/30 dark:bg-amber-500/10"
          >
            <p className="flex-1 text-sm font-bold leading-relaxed text-amber-800 dark:text-amber-200">
              {notice}
            </p>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="rounded-full border border-amber-300 px-4 py-1.5 text-sm font-bold text-amber-800 transition hover:bg-amber-100 dark:border-amber-500/40 dark:text-amber-200 dark:hover:bg-amber-500/20"
            >
              تمام
            </button>
          </div>
        )}

        {suggestion && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
            <p className="flex-1 font-bold leading-relaxed text-emerald-800 dark:text-emerald-200">
              نفس الخدمات دي موجودة في باقة «{suggestion.product.name}» بسعر أقل — هتوفر{" "}
              {formatPrice(suggestion.saving)} ({suggestion.savingPct}%)
            </p>
            <button
              type="button"
              onClick={() => swapToBundle(suggestion)}
              className="rounded-full bg-emerald-600 px-6 py-2.5 font-bold text-white shadow-lg transition hover:bg-emerald-700"
            >
              استبدل بالباقة
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-slate-400">
              {chosen.length === 0 ? "مفيش خدمات مختارة لسه" : `${chosen.length} خدمة مختارة`}
            </p>
            <p className="mt-1 text-2xl font-extrabold text-ink dark:text-white">
              المستحق الآن: <span className="text-primary dark:text-accent">{formatPrice(finalTotal)}</span>
            </p>
            {coupon && (
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                قبل الخصم {formatPrice(total)} — خصم الكوبون {formatPrice(coupon.discount)}
              </p>
            )}
            {totals.renewalTotal > 0 && (
              <p className="mt-1 text-sm font-bold text-slate-500 dark:text-slate-400">
                التجديد الشهري: {formatPrice(totals.renewalTotal)} — بيبدأ من الشهر الجاي
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
          {chosen.length > 0 && (
            <button
              type="button"
              onClick={() => setSummaryOpen((v) => !v)}
              aria-label={summaryOpen ? "إغلاق تفاصيل الباقة" : "عرض تفاصيل الباقة"}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-lg font-extrabold text-ink transition hover:border-primary hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-white"
            >
              {summaryOpen ? "✕" : "⌃"}
            </button>
          )}
          {chosen.length > 0 ? (
            <a
              href={whatsappLink("01117543009", waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#25D366] px-7 py-3.5 font-bold text-white shadow-lg transition hover:brightness-95"
            >
              اطلب الباقة على واتساب
            </a>
          ) : (
            <span className="rounded-full bg-slate-200 px-7 py-3.5 font-bold text-slate-500 dark:bg-white/10 dark:text-slate-400">
              اختار خدمة الأول
            </span>
          )}
          </div>
        </div>

        {summaryOpen && chosen.length > 0 && (
          <ul className="mt-4 max-h-[45vh] space-y-1 overflow-y-auto border-t border-slate-100 pt-3 text-sm dark:border-white/10">
            {chosen.map((p) => {
              const note = itemNote(p);
              return (
                <li key={p.id} className="flex justify-between gap-3 text-slate-600 dark:text-slate-300">
                  <span>
                    {p.name}
                    {note && (
                      <span
                        className={`block text-xs font-bold ${
                          BUNDLE_COMPONENTS[p.slug]
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-slate-400"
                        }`}
                      >
                        {note}
                      </span>
                    )}
                  </span>
                  <span className="font-bold">{formatPrice(p.price)}</span>
                </li>
              );
            })}
            {coupon && (
              <li className="flex justify-between gap-3 font-bold text-emerald-600 dark:text-emerald-400">
                <span>
                  خصم كوبون <span dir="ltr">{coupon.code}</span>
                </span>
                <span>- {formatPrice(coupon.discount)}</span>
              </li>
            )}
            <li className="flex justify-between gap-3 border-t border-slate-100 pt-2 font-extrabold text-ink dark:border-white/10 dark:text-white">
              <span>المستحق الآن</span>
              <span>{formatPrice(finalTotal)}</span>
            </li>
          </ul>
        )}

        {summaryOpen && totals.renewalLines.length > 0 && (
          <div className="mt-4 border-t border-slate-100 pt-3 dark:border-white/10">
            <p className="text-sm font-extrabold text-ink dark:text-white">التجديد الشهري</p>
            <ul className="mt-2 space-y-1 text-sm">
              {totals.renewalLines.map((line) => (
                <li key={line.label} className="flex justify-between gap-3 text-slate-600 dark:text-slate-300">
                  <span>{line.label}</span>
                  <span className="font-bold">{formatPrice(line.amount)}</span>
                </li>
              ))}
              <li className="flex justify-between gap-3 border-t border-slate-100 pt-2 font-extrabold text-ink dark:border-white/10 dark:text-white">
                <span>إجمالي التجديد الشهري</span>
                <span>{formatPrice(totals.renewalTotal)}</span>
              </li>
            </ul>
          </div>
        )}

        {summaryOpen && chosen.length > 0 && (
          <div className="mt-4 border-t border-slate-100 pt-4 dark:border-white/10">
            {coupon ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-bold text-emerald-600 dark:text-emerald-400">
                  الكوبون <span dir="ltr">{coupon.code}</span> اتطبق على المستحق الآن، خصم{" "}
                  {formatPrice(coupon.discount)}
                </p>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="rounded-full border border-line px-4 py-1.5 text-sm font-bold text-secondary transition hover:border-red-300 hover:text-red-600 dark:border-white/15 dark:text-slate-300 dark:hover:text-red-400"
                >
                  إزالة الكوبون
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="bundle-coupon" className="font-bold text-ink dark:text-white">
                  عندك كوبون خصم؟
                </label>
                <input
                  id="bundle-coupon"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void applyCoupon();
                  }}
                  placeholder="اكتب الكود"
                  className="min-w-0 flex-1 rounded-full border border-line bg-mist px-4 py-2.5 text-ink outline-none transition focus:border-primary dark:border-white/15 dark:bg-white/5 dark:text-white sm:max-w-56"
                />
                <button
                  type="button"
                  onClick={() => void applyCoupon()}
                  disabled={couponLoading}
                  className="rounded-full bg-primary px-6 py-2.5 font-bold text-white transition hover:bg-primary-dark disabled:opacity-60"
                >
                  {couponLoading ? "جاري التحقق" : "تطبيق"}
                </button>
              </div>
            )}
            {couponError && (
              <p role="alert" className="mt-2 text-sm font-bold text-red-600 dark:text-red-400">
                {couponError}
              </p>
            )}
          </div>
        )}

        {summaryOpen && chosen.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-white/10">
            <Link
              href={bundleUrl("/quote")}
              className="rounded-full bg-deep px-6 py-2.5 font-bold text-white shadow-lg shadow-primary/25 transition hover:bg-primary"
            >
              تحميل عرض سعر
            </Link>
            <button
              type="button"
              onClick={() => void copyShareLink()}
              className="rounded-full border border-line bg-white px-6 py-2.5 font-bold text-ink transition hover:border-primary hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:text-accent"
            >
              {copied ? "اتنسخ الرابط" : "نسخ رابط الباقة"}
            </button>
            <button
              type="button"
              onClick={clearBundle}
              className="rounded-full border border-line bg-white px-6 py-2.5 font-bold text-secondary transition hover:border-red-300 hover:text-red-600 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:text-red-400"
            >
              مسح الباقة
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
