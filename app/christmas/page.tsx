import type { Metadata } from "next";
import Link from "next/link";
import ChristmasOffers from "@/components/ChristmasOffers";
import { christmasCampaign, christmasIsActive } from "@/lib/christmas";

export const metadata: Metadata = {
  title: "عروض الكريسماس | Pixo",
  description: "عروض الكريسماس من Pixo: متجر إلكتروني، موقع شركات، منيو إلكتروني، هوية بصرية، وإدارة صفحات. الطلب على واتساب.",
  alternates: { canonical: "/christmas" },
};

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
