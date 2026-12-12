import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getAdminClient } from "@/lib/supabase-admin";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "فاتورة اشتراك",
  description: "فاتورة دفع اشتراك في Pixo جاهزة للطباعة أو الحفظ PDF.",
  robots: { index: false, follow: false },
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const METHOD_LABELS: Record<string, string> = {
  instapay: "InstaPay",
  vodafone_cash: "Vodafone Cash",
  cash: "نقدي",
  transfer: "تحويل",
};

const PRINT_CSS = `
@media print {
  @page { size: A4; margin: 14mm; }
  html, body { background: #ffffff !important; }
  body * { visibility: hidden; }
  .invoice-doc, .invoice-doc * { visibility: visible; }
  .invoice-doc {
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
  .invoice-doc * {
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
}
`;

interface DbError {
  code?: string;
  message?: string;
}

function isMissingTable(error: DbError | null): boolean {
  if (!error) return false;
  if (error.code === "42P01" || error.code === "PGRST205") return true;
  const message = (error.message ?? "").toLowerCase();
  return (
    message.includes("could not find the table") ||
    message.includes("does not exist") ||
    message.includes("schema cache")
  );
}

/** تنسيق تاريخ من غير ما المنطقة الزمنية تزحزحه يوم */
function formatDate(value: unknown): string {
  if (typeof value !== "string" || !value) return "غير مسجل";
  const dateOnly = value.slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateOnly) && !value.includes("T")) {
    return new Intl.DateTimeFormat("ar-EG", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${dateOnly}T00:00:00Z`));
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "غير مسجل";
  return new Intl.DateTimeFormat("ar-EG", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Cairo",
  }).format(parsed);
}

function Notice({ title, body }: { title: string; body: string }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-line bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-white/5">
        <h1 className="font-heading text-2xl font-extrabold text-ink dark:text-white">{title}</h1>
        <p className="mx-auto mt-3 max-w-md leading-relaxed text-secondary dark:text-slate-400">{body}</p>
        <Link
          href="/my-subscription"
          className="mt-6 inline-block rounded-full bg-primary px-7 py-3 font-bold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark"
        >
          متابعة اشتراكي
        </Link>
      </div>
    </div>
  );
}

export default async function InvoicePage({
  params,
}: {
  params: Promise<{ paymentId: string }>;
}) {
  const { paymentId } = await params;

  // الفاتورة بتتفتح بمعرّف الدفعة نفسه (UUID مش قابل للتخمين)،
  // وأي معرّف غلط أو غير موجود بياخد نفس الرسالة الموحّدة
  const notFound = (
    <Notice
      title="الفاتورة دي مش موجودة"
      body="اتأكد إن رابط الفاتورة كامل زي ما وصلك، أو تابع اشتراكك برقم موبايلك وكود الاشتراك."
    />
  );
  if (!UUID_RE.test(paymentId)) return notFound;

  const admin = getAdminClient();
  if (!admin) {
    return (
      <Notice
        title="الفواتير مش متاحة دلوقتي"
        body="الموقع لسه مش متصل بقاعدة البيانات، فمش قادرين نعرض الفاتورة. كلمنا على واتساب 01117543009 وهنبعتلك نسختك."
      />
    );
  }

  const { data: payment, error: paymentError } = await admin
    .from("subscription_payments")
    .select("id, subscription_id, amount, method, period_start, period_end, paid_at, notes")
    .eq("id", paymentId)
    .maybeSingle();
  if (paymentError) {
    if (isMissingTable(paymentError)) {
      return (
        <Notice
          title="الفواتير لسه مش جاهزة"
          body="جداول الاشتراكات لسه ما اتفعّلتش على قاعدة البيانات. كلمنا على واتساب 01117543009 وهنبعتلك نسخة الفاتورة."
        />
      );
    }
    return notFound;
  }
  if (!payment) return notFound;

  const { data: subscription, error: subscriptionError } = await admin
    .from("subscriptions")
    .select("code, client_name, phone, plan_name")
    .eq("id", payment.subscription_id)
    .maybeSingle();
  if (subscriptionError && isMissingTable(subscriptionError)) {
    return (
      <Notice
        title="الفواتير لسه مش جاهزة"
        body="جداول الاشتراكات لسه ما اتفعّلتش على قاعدة البيانات. كلمنا على واتساب 01117543009 وهنبعتلك نسخة الفاتورة."
      />
    );
  }
  if (!subscription) return notFound;

  const amount = Number(payment.amount ?? 0);
  const methodLabel = METHOD_LABELS[String(payment.method ?? "")] ?? String(payment.method ?? "");

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <style>{PRINT_CSS}</style>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <h1 className="font-heading text-2xl font-extrabold text-ink dark:text-white">فاتورة اشتراك</h1>
        <button
          type="button"
          id="invoice-print"
          className="rounded-full bg-primary px-7 py-3 font-bold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark"
        >
          حفظ PDF / طباعة
        </button>
      </div>
      {/* زر الطباعة من غير مكوّن عميل منفصل — الصفحة نفسها سيرفر */}
      <script
        dangerouslySetInnerHTML={{
          __html:
            "document.getElementById('invoice-print')?.addEventListener('click',function(){window.print()});",
        }}
      />

      {/* المستند نفسه أبيض دايماً زي الورق، حتى في الوضع الليلي، وبيتطبع نضيف على A4 */}
      <article className="invoice-doc rounded-3xl border border-line bg-white p-6 text-ink shadow-xl sm:p-10">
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
            <h2 className="font-heading text-2xl font-extrabold text-deep">فاتورة</h2>
            <p className="mt-1 text-sm text-secondary">
              كود الاشتراك:{" "}
              <span dir="ltr" className="font-bold text-ink">
                {String(subscription.code ?? "")}
              </span>
            </p>
          </div>
        </header>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm font-bold text-secondary">العميل</p>
            <p className="mt-1 text-lg font-extrabold">{String(subscription.client_name ?? "")}</p>
            {subscription.phone ? (
              <p className="mt-0.5 text-sm text-secondary" dir="ltr">
                {String(subscription.phone)}
              </p>
            ) : null}
          </div>
          <div>
            <p className="text-sm font-bold text-secondary">تاريخ الدفع</p>
            <p className="mt-1 text-lg font-extrabold">{formatDate(payment.paid_at)}</p>
            {methodLabel ? <p className="mt-0.5 text-sm text-secondary">طريقة الدفع: {methodLabel}</p> : null}
          </div>
        </div>

        <table className="mt-6 w-full border-collapse text-right">
          <thead>
            <tr className="border-b-2 border-line">
              <th className="py-3 pl-4 font-heading font-extrabold">البند</th>
              <th className="w-36 py-3 font-heading font-extrabold">المبلغ</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-line align-top">
              <td className="py-3.5 pl-4">
                <span className="font-bold">{String(subscription.plan_name ?? "")}</span>
                <span className="mt-0.5 block text-sm leading-relaxed text-secondary">
                  فترة الاشتراك من {formatDate(payment.period_start)} إلى {formatDate(payment.period_end)}
                </span>
              </td>
              <td className="py-3.5 font-bold whitespace-nowrap">{formatPrice(amount)}</td>
            </tr>
          </tbody>
        </table>

        <p className="mt-6 flex justify-between gap-4 border-t-2 border-primary-light pt-3 text-xl font-extrabold">
          <span>المبلغ المدفوع</span>
          <span className="text-deep">{formatPrice(amount)}</span>
        </p>

        {payment.notes ? (
          <p className="mt-4 rounded-2xl bg-primary-light/50 px-4 py-3 text-sm leading-relaxed">
            <span className="font-bold">ملاحظات: </span>
            {String(payment.notes)}
          </p>
        ) : null}

        <footer className="mt-8 border-t border-line pt-5 text-sm leading-relaxed text-secondary">
          <p>شكراً لاشتراكك مع Pixo. التجديد بيكون بالسعر الشهري المعلن، ولا يتم تلقائياً دون موافقتك.</p>
          <p className="mt-1">
            لمتابعة اشتراكك أو طلب التجديد:{" "}
            <span dir="ltr" className="font-bold text-ink">
              www.pixoeg.store/my-subscription
            </span>{" "}
            — أو واتساب{" "}
            <span dir="ltr" className="font-bold text-ink">
              01117543009
            </span>
          </p>
        </footer>
      </article>
    </div>
  );
}
