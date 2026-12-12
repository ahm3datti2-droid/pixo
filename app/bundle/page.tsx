import { Suspense } from "react";
import type { Metadata } from "next";
import { fetchProducts } from "@/lib/data";
import BundleBuilder from "@/components/BundleBuilder";
import { pageSeo } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  ...pageSeo("/bundle"),
  title: "كوّن باقتك",
  description: "اختار الخدمات اللي عايزها من Pixo وشوف الإجمالي فوراً، واطلب الباقة على واتساب.",
};

export default async function BundlePage() {
  const products = await fetchProducts();
  const blackFriday = products.find((p) => p.slug === "عرض-البلاك-فرايدي") ?? null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14">
      <h1 className="font-heading text-3xl font-extrabold text-ink dark:text-white">كوّن باقتك</h1>
      <p className="mt-2 text-secondary dark:text-slate-400">
        جمّع الخدمات اللي بيزنسك محتاجها في باقة واحدة، واطلبها على واتساب برسالة جاهزة.
      </p>
      <div className="mt-8">
        <Suspense
          fallback={
            <p className="rounded-3xl border border-line bg-white p-8 text-center font-bold text-secondary dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
              بنجهز الخدمات
            </p>
          }
        >
          <BundleBuilder products={products} blackFriday={blackFriday} />
        </Suspense>
      </div>
    </div>
  );
}
