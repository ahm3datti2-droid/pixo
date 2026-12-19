import type { Metadata } from "next";
import { pageSeo } from "@/lib/seo";
import Link from "next/link";
import ChristmasOffers from "@/components/ChristmasOffers";
import { christmasCampaign, christmasIsActive } from "@/lib/christmas";

export const metadata: Metadata = pageSeo("/christmas", {
  title: "عروض الكريسماس على تصميم المواقع والمتاجر",
  description:
    "عروض الكريسماس من Pixo: تصميم متجر إلكتروني، موقع شركات، منيو إلكتروني للمطاعم، هوية بصرية، وإدارة صفحات، بأسعار العرض المعلنة والطلب على واتساب.",
});

export default function ChristmasPage() {
  if (!christmasIsActive()) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <h1 className="text-3xl font-extrabold text-ink dark:text-white">عروض الكريسماس</h1>
        <p className="mt-4 text-secondary dark:text-slate-300">
          {christmasCampaign.status === "ended"
            ? "عروض الكريسماس انتهت، لكن خدماتنا شغالة طول السنة بنفس الجودة."
            : "العروض لسه بتتجهز، تابعنا وقريب هتلاقيها هنا."}
        </p>
        <Link
          href="/products"
          className="mt-7 inline-flex rounded-full bg-gradient-to-l from-primary to-royal px-7 py-3 font-extrabold text-white shadow-md shadow-primary/30"
        >
          شوف خدماتنا الحالية
        </Link>
      </section>
    );
  }
  return <ChristmasOffers />;
}
