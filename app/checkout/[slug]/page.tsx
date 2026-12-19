import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchProductBySlugFresh } from "@/lib/data";
import { getSettingsFresh } from "@/lib/settings";
import CheckoutForm from "@/components/CheckoutForm";
import PixelEvent from "@/components/PixelEvent";
import { formatPrice, whatsappLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "إتمام الطلب",
  description: "أكمل بياناتك وادفع بإنستاباي أو فودافون كاش لاستلام طلبك من Pixo.",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ package?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const product = await fetchProductBySlugFresh(decodeURIComponent(slug));
  if (!product) notFound();
  const settings = await getSettingsFresh();
  const initialPackageId = sp.package ?? null;
  const validPackage = product.packages.some((p) => p.id === initialPackageId) ? initialPackageId : null;
  const selectedPackage = product.packages.find((p) => p.id === validPackage) ?? null;
  // العنوان والملخص لازم يعرضوا سعر الباقة المختارة نفسه، مش السعر الأساسي
  const displayPrice = selectedPackage ? selectedPackage.price : product.price;

  // منتجات عرض السعر وAI Workforce مفيهاش دفع مقدم ولا إتمام طلب مباشر
  const isQuoteOnly = product.price <= 0;
  const isAiWorkforce = product.slug === "pixo-ai-workforce";
  if (isQuoteOnly || isAiWorkforce) {
    const waHref = whatsappLink(
      settings.whatsapp_number,
      isQuoteOnly
        ? `أهلاً Pixo، عايز عرض سعر لخدمة ${product.name}`
        : `أهلاً Pixo، عايز أفعّل ${product.name}`,
    );
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-14">
        <div className="rounded-3xl border border-slate-100 bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-white/5">
          <h1 className="font-heading text-3xl font-extrabold text-ink dark:text-white">
            {isQuoteOnly ? "اطلب عرض سعر" : "اطلب التفعيل"}
          </h1>
          <p className="mx-auto mt-3 max-w-xl leading-relaxed text-secondary dark:text-slate-400">
            {isQuoteOnly
              ? `خدمة «${product.name}» سعرها بيتحدد حسب نطاق التنفيذ المطلوب، فمفيش دفع مباشر من الصفحة دي. سيب بياناتك في صفحة الاستشارة وهنرجع لك بعرض سعر واضح قبل أي التزام.`
              : `خدمة «${product.name}» الدفع فيها بيكون بعد التفعيل، فمفيش دفع مقدم ولا تحويل ولا إيصال مطلوب منك دلوقتي. سيب بياناتك في صفحة الاستشارة وهنكلمك نجهز التفعيل على طبيعة نشاطك.`}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/consultation"
              className="rounded-full bg-gradient-to-l from-primary to-primary-dark px-7 py-3.5 font-extrabold text-white shadow-lg shadow-primary/30 transition hover:brightness-110"
            >
              {isQuoteOnly ? "اطلب عرض سعر" : "اطلب التفعيل"}
            </Link>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#25D366] px-7 py-3.5 font-extrabold text-white shadow-lg shadow-green-500/25 transition hover:brightness-95"
            >
              كلمنا واتساب
            </a>
            <Link
              href={`/products/${encodeURIComponent(product.slug)}`}
              className="rounded-full border border-slate-200 px-7 py-3.5 font-extrabold text-primary transition hover:border-primary/50 dark:border-white/15 dark:text-accent"
            >
              ارجع لصفحة المنتج
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14">
      <h1 className="font-heading text-3xl font-extrabold text-ink dark:text-white">إتمام الطلب</h1>
      <p className="mt-2 text-secondary dark:text-slate-400">
        بتطلب: <span className="font-bold text-ink dark:text-white">{product.name}</span>
        {selectedPackage ? (
          <>
            {" "}— باقة <span className="font-bold text-ink dark:text-white">{selectedPackage.name}</span>
          </>
        ) : null}{" "}
        — <span className="font-bold text-primary dark:text-accent">{formatPrice(displayPrice)}</span>
        {product.delivery_type === "subscription" ? " / شهرياً" : ""}
      </p>
      <div className="mt-8">
        <PixelEvent
          event="InitiateCheckout"
          params={{ content_ids: [product.slug], content_name: product.name, content_type: "product", value: displayPrice, currency: "EGP" }}
        />
        <CheckoutForm product={product} settings={settings} initialPackageId={validPackage} />
      </div>
    </div>
  );
}
