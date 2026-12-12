"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatPrice, whatsappLink } from "@/lib/utils";

export interface QuoteItem {
  name: string;
  slug: string;
  price: number;
  shortDescription: string;
  /** ملحوظة نوع الرسوم (اشتراك شهري، باقة مجمعة، إعداد مرة واحدة) */
  note?: string | null;
}

export interface QuoteData {
  items: QuoteItem[];
  subtotal: number;
  discount: number;
  total: number;
  /** بنود التجديد الشهري منفصلة عن المستحق الآن */
  monthlyItems: { name: string; price: number }[];
  monthlyTotal: number;
  couponCode: string | null;
  /** ملحوظة صادقة عن الكوبون لو معرفناش نتحقق منه أو طلع غير صالح */
  couponNote: string | null;
  bundleHref: string;
}

const PRINT_CSS = `
@media print {
  @page { size: A4; margin: 14mm; }
  html, body { background: #ffffff !important; }
  body * { visibility: hidden; }
  .quote-doc, .quote-doc * { visibility: visible; }
  .quote-doc {
    position: absolute;
    top: 0;
    right: 0;
    left: 0;
    width: 100%;
    margin: 0 !important;
    border: none !important;
    box-shadow: none !important;
    background: #ffffff !important;
    color: #141419 !important;
  }
  .quote-doc * {
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
}
`;

export default function QuoteView({ quote }: { quote: QuoteData }) {
  const [clientName, setClientName] = useState("");
  const [today] = useState(() =>
    new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "long", year: "numeric" }).format(new Date())
  );

  if (quote.items.length === 0) {
    return (
      <div className="rounded-3xl border border-line bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-white/5">
        <h2 className="font-heading text-xl font-extrabold text-ink dark:text-white">مفيش خدمات في عرض السعر ده</h2>
        <p className="mx-auto mt-2 max-w-md leading-relaxed text-secondary dark:text-slate-400">
          الرابط ده مش فيه خدمات مختارة، أو الخدمات اللي فيه مش موجودة في المتجر دلوقتي. كوّن باقتك الأول وبعدين
          حمّل عرض السعر.
        </p>
        <Link
          href="/bundle"
          className="mt-6 inline-block rounded-full bg-primary px-7 py-3 font-bold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark"
        >
          كوّن باقتك
        </Link>
      </div>
    );
  }

  const waMessage = `أهلاً Pixo، ده عرض السعر اللي كوّنته من الموقع:\n${quote.items
    .map((i) => `- ${i.name}: ${formatPrice(i.price)}`)
    .join("\n")}\nالمستحق الآن: ${formatPrice(quote.total)}${
    quote.couponCode ? `\nكوبون الخصم: ${quote.couponCode}` : ""
  }${
    quote.monthlyTotal > 0
      ? `\nالتجديد الشهري: ${formatPrice(quote.monthlyTotal)} (${quote.monthlyItems
          .map((i) => `${i.name}: ${formatPrice(i.price)}`)
          .join("، ")})`
      : ""
  }`;

  return (
    <div>
      <style>{PRINT_CSS}</style>

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 print:hidden">
        <div className="min-w-56 flex-1 sm:max-w-xs">
          <label htmlFor="quote-client" className="mb-1.5 block text-sm font-bold text-ink dark:text-white">
            اسم العميل (اختياري)
          </label>
          <input
            id="quote-client"
            type="text"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="اكتب اسمك أو اسم البيزنس"
            className="w-full rounded-2xl border border-line bg-white px-4 py-2.5 text-ink outline-none transition focus:border-primary dark:border-white/15 dark:bg-white/5 dark:text-white"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-full bg-primary px-7 py-3 font-bold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark"
          >
            حفظ PDF / طباعة
          </button>
          <Link
            href={quote.bundleHref}
            className="rounded-full border border-line bg-white px-6 py-3 font-bold text-ink transition hover:border-primary hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:text-accent"
          >
            عدّل الباقة
          </Link>
        </div>
      </div>

      {/* المستند نفسه أبيض دايماً زي الورق، حتى في الوضع الليلي، وبيتطبع نضيف على A4 */}
      <article className="quote-doc rounded-3xl border border-line bg-white p-6 text-ink shadow-xl sm:p-10">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-primary-light pb-6">
          <div className="flex items-center gap-3">
            <Image
              src="/images/pixo-logo.jpg"
              alt="Pixo"
              width={1640}
              height={720}
              className="h-12 w-auto rounded-xl object-cover"
              priority
            />
            <div>
              <p className="font-latin text-xl font-extrabold tracking-tight">Pixo</p>
              <p className="text-sm text-secondary" dir="ltr">
                www.pixoeg.store
              </p>
            </div>
          </div>
          <div className="text-left">
            <h2 className="font-heading text-2xl font-extrabold text-deep">عرض سعر</h2>
            <p className="mt-1 text-sm text-secondary" suppressHydrationWarning>
              التاريخ: {today}
            </p>
          </div>
        </header>

        {clientName.trim() && (
          <p className="mt-6 text-base">
            <span className="font-bold text-secondary">مقدم إلى: </span>
            <span className="font-extrabold">{clientName.trim()}</span>
          </p>
        )}

        <table className="mt-6 w-full border-collapse text-right">
          <thead>
            <tr className="border-b-2 border-line">
              <th className="py-3 pl-4 font-heading font-extrabold">الخدمة</th>
              <th className="w-32 py-3 font-heading font-extrabold">السعر</th>
            </tr>
          </thead>
          <tbody>
            {quote.items.map((item) => (
              <tr key={item.slug} className="border-b border-line align-top">
                <td className="py-3.5 pl-4">
                  <span className="font-bold">{item.name}</span>
                  {item.shortDescription && (
                    <span className="mt-0.5 block text-sm leading-relaxed text-secondary">
                      {item.shortDescription}
                    </span>
                  )}
                  {item.note && (
                    <span className="mt-1 inline-block rounded-full bg-primary-light px-2.5 py-0.5 text-xs font-bold text-deep">
                      {item.note}
                    </span>
                  )}
                </td>
                <td className="py-3.5 font-bold whitespace-nowrap">{formatPrice(item.price)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-6 space-y-2 text-base">
          <p className="flex justify-between gap-4">
            <span className="text-secondary">المجموع الفرعي</span>
            <span className="font-bold">{formatPrice(quote.subtotal)}</span>
          </p>
          {quote.discount > 0 && quote.couponCode && (
            <p className="flex justify-between gap-4 font-bold text-emerald-600">
              <span>
                خصم كوبون <span dir="ltr">{quote.couponCode}</span>
              </span>
              <span>- {formatPrice(quote.discount)}</span>
            </p>
          )}
          <p className="flex justify-between gap-4 border-t-2 border-primary-light pt-3 text-xl font-extrabold">
            <span>المستحق الآن</span>
            <span className="text-deep">{formatPrice(quote.total)}</span>
          </p>
          {quote.monthlyTotal > 0 && (
            <div className="mt-4 rounded-2xl bg-primary-light/50 px-4 py-3">
              <p className="font-heading font-extrabold text-deep">التجديد الشهري (منفصل عن المستحق الآن)</p>
              {quote.monthlyItems.map((item) => (
                <p key={item.name} className="mt-1.5 flex justify-between gap-4 text-sm">
                  <span className="text-secondary">{item.name}</span>
                  <span className="font-bold">{formatPrice(item.price)} / شهر</span>
                </p>
              ))}
              <p className="mt-2 flex justify-between gap-4 border-t border-primary-light pt-2 font-extrabold">
                <span>إجمالي التجديد الشهري</span>
                <span className="text-deep">{formatPrice(quote.monthlyTotal)} / شهر</span>
              </p>
              <p className="mt-1 text-xs leading-relaxed text-secondary">
                التجديد بيكون بالسعر الشهري المعلن، ولا يتم تلقائيًا دون موافقة العميل.
              </p>
            </div>
          )}
        </div>

        {quote.couponNote && (
          <p className="mt-4 rounded-2xl bg-primary-light/60 px-4 py-3 text-sm font-bold text-deep">
            {quote.couponNote}
          </p>
        )}

        <footer className="mt-8 border-t border-line pt-5 text-sm leading-relaxed text-secondary">
          <p>الأسعار دي أسعار الكتالوج الحالية وقابلة للتأكيد عند تأكيد الطلب.</p>
          <p className="mt-1">
            للطلب أو الاستفسار على واتساب:{" "}
            <span dir="ltr" className="font-bold text-ink">
              01117543009
            </span>{" "}
            — أو من الموقع{" "}
            <span dir="ltr" className="font-bold text-ink">
              www.pixoeg.store
            </span>
          </p>
        </footer>
      </article>

      <div className="mt-6 text-center print:hidden">
        <a
          href={whatsappLink("01117543009", waMessage)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block rounded-full bg-[#25D366] px-7 py-3.5 font-bold text-white shadow-lg transition hover:brightness-95"
        >
          ابعت عرض السعر على واتساب واطلب
        </a>
      </div>
    </div>
  );
}
