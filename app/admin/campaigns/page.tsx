"use client";

import { useEffect, useMemo, useState } from "react";
import { adminFetch } from "@/lib/admin-client";
import { formatPrice } from "@/lib/utils";

interface CampaignRow {
  utm_source: string;
  utm_campaign: string;
  visits: number;
  inquiries: number;
  orders: number;
  sales_value: number;
  conversion_rate: number | null;
}

// المنصات التلاتة وقيم utm_source الثابتة بتاعتها
const PLATFORMS = [
  { label: "دليل خدمات الإسماعيلية", source: "ismailia-directory" },
  { label: "خدمات التل الكبير", source: "tel-kebir" },
  { label: "أوربانو", source: "urbano" },
] as const;

const SOURCE_LABELS: Record<string, string> = Object.fromEntries(
  PLATFORMS.map((p) => [p.source, p.label])
);

const LANDING_PATHS = [
  { path: "/", label: "الصفحة الرئيسية" },
  { path: "/products", label: "كل المنتجات" },
  { path: "/consultation", label: "استشارة مجانية" },
  { path: "/ai-workforce", label: "PIXO AI Workforce" },
  { path: "/bundle", label: "الباقات" },
] as const;

const SITE_BASE = "https://www.pixoeg.store";

const inputClass =
  "w-full rounded-2xl border border-line bg-white px-4 py-2.5 text-sm text-ink outline-none transition focus:border-primary dark:border-white/15 dark:bg-white/5 dark:text-white";
const labelClass = "mb-1.5 block text-sm font-bold text-ink dark:text-white";

/** تنضيف قيم UTM: حروف صغيرة ومسافات تبقى شرطات، عشان التقارير ما تتفتتش */
function cleanUtm(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, "-");
}

export default function AdminCampaignsPage() {
  const [source, setSource] = useState<string>(PLATFORMS[0].source);
  const [medium, setMedium] = useState("referral");
  const [campaign, setCampaign] = useState("");
  const [landingPath, setLandingPath] = useState<string>("/");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  const [rows, setRows] = useState<CampaignRow[]>([]);
  const [capped, setCapped] = useState(false);
  const [cap, setCap] = useState(5000);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const campaignUrl = useMemo(() => {
    const params = new URLSearchParams();
    params.set("utm_source", source);
    const cleanMedium = cleanUtm(medium);
    if (cleanMedium) params.set("utm_medium", cleanMedium);
    const cleanCampaign = cleanUtm(campaign);
    if (cleanCampaign) params.set("utm_campaign", cleanCampaign);
    return `${SITE_BASE}${landingPath}?${params.toString()}`;
  }, [source, medium, campaign, landingPath]);

  async function copyUrl() {
    setCopyError("");
    try {
      await navigator.clipboard.writeText(campaignUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError("النسخ التلقائي ما اشتغلش — حدّد الرابط وانسخه يدوياً");
    }
  }

  async function load() {
    setLoading(true);
    try {
      const res = await adminFetch("/api/admin/campaigns");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError((data as { error?: string }).error ?? "تعذر جلب تقرير الحملات");
        setRows([]);
      } else {
        setError("");
        const payload = data as { rows?: CampaignRow[]; capped?: boolean; cap?: number };
        setRows(payload.rows ?? []);
        setCapped(payload.capped ?? false);
        setCap(payload.cap ?? 5000);
      }
    } catch {
      setError("تعذر الاتصال بالسيرفر — جرّب تاني");
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const totals = useMemo(
    () =>
      rows.reduce(
        (acc, row) => ({
          visits: acc.visits + row.visits,
          inquiries: acc.inquiries + row.inquiries,
          orders: acc.orders + row.orders,
          sales_value: acc.sales_value + row.sales_value,
        }),
        { visits: 0, inquiries: 0, orders: 0, sales_value: 0 }
      ),
    [rows]
  );

  return (
    <div>
      <h1 className="font-heading text-2xl font-extrabold text-ink dark:text-white">الحملات</h1>
      <p className="mt-2 text-secondary dark:text-slate-400">
        روابط تتبع لمنصاتنا التلاتة وتقرير حقيقي بالزيارات والاستفسارات والطلبات اللي جت منها.
      </p>

      <p className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm font-semibold leading-relaxed text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
        تنبيه قانوني: لا يجوز استخدام بيانات أصحاب الأنشطة المسجلة على المنصات لأغراض التسويق
        دون أساس قانوني أو موافقة صريحة منهم. الروابط دي لقياس الزيارات والمبيعات فقط.
      </p>

      <section className="mt-6 rounded-3xl border border-line bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5">
        <h2 className="font-heading text-lg font-extrabold text-ink dark:text-white">منشئ روابط الحملات</h2>
        <p className="mt-1 text-sm text-secondary dark:text-slate-400">
          اختار المنصة واسم الحملة والصفحة اللي الزائر هينزل عليها، وانسخ الرابط وحطه في المنصة.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="campaign-source" className={labelClass}>المنصة</label>
            <select
              id="campaign-source"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className={inputClass}
            >
              {PLATFORMS.map((platform) => (
                <option key={platform.source} value={platform.source}>
                  {platform.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="campaign-medium" className={labelClass}>الوسيط (utm_medium)</label>
            <input
              id="campaign-medium"
              value={medium}
              onChange={(e) => setMedium(e.target.value)}
              placeholder="referral"
              dir="ltr"
              className={`${inputClass} text-left`}
            />
          </div>
          <div>
            <label htmlFor="campaign-name" className={labelClass}>اسم الحملة (utm_campaign)</label>
            <input
              id="campaign-name"
              value={campaign}
              onChange={(e) => setCampaign(e.target.value)}
              placeholder="ramadan-2026"
              dir="ltr"
              className={`${inputClass} text-left`}
            />
          </div>
          <div>
            <label htmlFor="campaign-landing" className={labelClass}>صفحة الهبوط</label>
            <select
              id="campaign-landing"
              value={landingPath}
              onChange={(e) => setLandingPath(e.target.value)}
              className={inputClass}
            >
              {LANDING_PATHS.map((landing) => (
                <option key={landing.path} value={landing.path}>
                  {landing.label} ({landing.path})
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-secondary dark:text-slate-400">
          استخدم حروف إنجليزية صغيرة وشرطات في اسم الحملة، وخليه ثابت لنفس الحملة عشان أرقامها
          تتجمع في سطر واحد في التقرير. لو سبت اسم الحملة فاضي الرابط هيتبني من غيره.
        </p>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            readOnly
            value={campaignUrl}
            dir="ltr"
            aria-label="رابط الحملة"
            onFocus={(e) => e.target.select()}
            className="w-full flex-1 rounded-2xl border border-line bg-mist px-4 py-2.5 text-left text-sm font-semibold text-ink outline-none dark:border-white/15 dark:bg-white/5 dark:text-white"
          />
          <button
            type="button"
            onClick={copyUrl}
            className={`shrink-0 rounded-full px-6 py-2.5 text-sm font-bold text-white transition ${
              copied ? "bg-emerald-500" : "bg-primary hover:brightness-95"
            }`}
          >
            {copied ? "اتنسخ ✓" : "نسخ الرابط"}
          </button>
        </div>
        {copyError && (
          <p className="mt-2 text-sm font-semibold text-rose-600 dark:text-rose-300">{copyError}</p>
        )}
      </section>

      <section className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-extrabold text-ink dark:text-white">تقرير الحملات</h2>
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className="rounded-full border border-line bg-white px-4 py-2 text-sm font-bold text-slate-600 transition hover:bg-primary-light hover:text-primary disabled:opacity-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-300"
          >
            تحديث الأرقام
          </button>
        </div>

        {capped && !error && (
          <p className="mt-3 rounded-2xl bg-amber-50 p-4 text-sm font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
            الأرقام دي محسوبة من أحدث {cap.toLocaleString("ar-EG")} سجل في كل جدول، فممكن تكون
            أقل من الإجمالي الحقيقي لو الحجم عدّى السقف ده.
          </p>
        )}

        {loading ? (
          <p className="mt-4 rounded-3xl border border-line bg-white p-6 text-center text-sm font-semibold text-secondary shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
            جاري تحميل التقرير
          </p>
        ) : error ? (
          <p className="mt-4 rounded-3xl border border-rose-200 bg-rose-50 p-6 text-center text-sm font-semibold text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
            {error}
          </p>
        ) : rows.length === 0 ? (
          <p className="mt-4 rounded-3xl border border-line bg-white p-6 text-center text-sm font-semibold leading-relaxed text-secondary shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
            لسه مفيش زيارات أو استفسارات أو طلبات جاية من روابط حملات. انسخ رابط من فوق وحطه في
            المنصة، وأول ما حد يدخل منه الأرقام هتظهر هنا.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-3xl border border-line bg-white shadow-sm dark:border-white/10 dark:bg-white/5">
            <table className="w-full min-w-[760px] text-right text-sm">
              <thead>
                <tr className="border-b border-line bg-mist dark:border-white/10 dark:bg-white/5">
                  <th className="px-4 py-3 font-extrabold text-ink dark:text-white">المنصة</th>
                  <th className="px-4 py-3 font-extrabold text-ink dark:text-white">الحملة</th>
                  <th className="px-4 py-3 font-extrabold text-ink dark:text-white">الزيارات</th>
                  <th className="px-4 py-3 font-extrabold text-ink dark:text-white">الاستفسارات</th>
                  <th className="px-4 py-3 font-extrabold text-ink dark:text-white">الطلبات</th>
                  <th className="px-4 py-3 font-extrabold text-ink dark:text-white">قيمة المبيعات</th>
                  <th className="px-4 py-3 font-extrabold text-ink dark:text-white">نسبة التحويل</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={`${row.utm_source}-${row.utm_campaign}`}
                    className="border-b border-line align-top last:border-0 dark:border-white/10"
                  >
                    <td className="px-4 py-4">
                      <p className="font-heading font-extrabold text-ink dark:text-white">
                        {SOURCE_LABELS[row.utm_source] ?? row.utm_source}
                      </p>
                      <p className="mt-0.5 text-xs text-secondary dark:text-slate-400" dir="ltr">
                        {row.utm_source}
                      </p>
                    </td>
                    <td className="px-4 py-4 font-bold text-ink dark:text-white">
                      {row.utm_campaign ? (
                        <span dir="ltr">{row.utm_campaign}</span>
                      ) : (
                        <span className="text-secondary dark:text-slate-400">من غير اسم حملة</span>
                      )}
                    </td>
                    <td className="px-4 py-4 font-bold text-ink dark:text-white">{row.visits.toLocaleString("ar-EG")}</td>
                    <td className="px-4 py-4 font-bold text-ink dark:text-white">{row.inquiries.toLocaleString("ar-EG")}</td>
                    <td className="px-4 py-4 font-bold text-ink dark:text-white">{row.orders.toLocaleString("ar-EG")}</td>
                    <td className="whitespace-nowrap px-4 py-4 font-bold text-ink dark:text-white">
                      {formatPrice(row.sales_value)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 font-bold text-ink dark:text-white">
                      {row.conversion_rate !== null ? `${row.conversion_rate.toFixed(1)}٪` : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-line bg-mist dark:border-white/10 dark:bg-white/5">
                  <td className="px-4 py-3 font-extrabold text-ink dark:text-white" colSpan={2}>
                    الإجمالي
                  </td>
                  <td className="px-4 py-3 font-extrabold text-ink dark:text-white">{totals.visits.toLocaleString("ar-EG")}</td>
                  <td className="px-4 py-3 font-extrabold text-ink dark:text-white">{totals.inquiries.toLocaleString("ar-EG")}</td>
                  <td className="px-4 py-3 font-extrabold text-ink dark:text-white">{totals.orders.toLocaleString("ar-EG")}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-extrabold text-ink dark:text-white">
                    {formatPrice(totals.sales_value)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-extrabold text-ink dark:text-white">
                    {totals.visits > 0 ? `${((totals.orders / totals.visits) * 100).toFixed(1)}٪` : "—"}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
        <p className="mt-3 text-xs leading-relaxed text-secondary dark:text-slate-400">
          نسبة التحويل = الطلبات ÷ الزيارات. الاستفسارات هي العملاء المحتملون اللي سجلوا من رابط
          الحملة، وقيمة المبيعات مجموع إجمالي الطلبات المنسوبة للحملة.
        </p>
      </section>
    </div>
  );
}
