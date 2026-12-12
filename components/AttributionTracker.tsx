"use client";

import { useEffect } from "react";
import { captureAttributionFromUrl } from "@/lib/attribution";

/**
 * بيلتقط مصدر الزيارة من الرابط (?ref= / utm_*) مرة واحدة عند تحميل
 * الصفحة، وبيحفظه في localStorage عشان يتلحق بأي طلب بعد كده.
 *
 * تسجيل الزيارة على السيرفر بيحصل بس لو الرابط الحالي فيه معاملات
 * تتبع فعلاً — الزيارات العادية والتنقل داخل الموقع مبيتسجلوش.
 * اللي بيتبعت أكواد ووسوم حملات ومسار الصفحة بس، من غير أي بيانات
 * شخصية، وأي فشل بيعدي في صمت من غير ما يأثر على الزائر.
 */

// علامة على مستوى الموديول عشان التسجيل يحصل مرة واحدة بس في تحميل
// الصفحة، حتى لو المكون اتركّب مرتين (React Strict Mode في التطوير).
let firedThisPageLoad = false;

export default function AttributionTracker() {
  useEffect(() => {
    if (firedThisPageLoad) return;
    firedThisPageLoad = true;

    const fresh = captureAttributionFromUrl();
    if (!fresh) return;

    const payload = JSON.stringify({
      affiliate_code: fresh.affiliate_code ?? null,
      utm_source: fresh.utm_source ?? null,
      utm_medium: fresh.utm_medium ?? null,
      utm_campaign: fresh.utm_campaign ?? null,
      landing_path: window.location.pathname.slice(0, 300),
    });

    try {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon("/api/track-visit", blob)) return;
    } catch {
      // نكمّل للبديل اللي تحت
    }
    fetch("/api/track-visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => undefined);
  }, []);

  return null;
}
