"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Google Analytics 4 — بيشتغل بس لو NEXT_PUBLIC_GA_ID مضبوط في البيئة
// (قيمته بتبدأ بـ G- وبتتاخد من GA4 Admin ثم Data Streams).
// لو مش مضبوط، الكومبوننت مش بيرندر أي حاجة ومفيش أي طلبات بتتبعت لجوجل.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export default function GoogleAnalytics() {
  const pathname = usePathname();

  // تتبع تغيير الصفحة في التنقل الداخلي (App Router مش بيعيد تحميل الصفحة)
  useEffect(() => {
    if (!GA_ID || typeof window.gtag !== "function") return;
    window.gtag("config", GA_ID, { page_path: pathname });
  }, [pathname]);

  if (!GA_ID) return null;

  return (
    <>
      <Script
        id="ga4-loader"
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
      />
      <Script
        id="ga4-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_ID}');`,
        }}
      />
    </>
  );
}
