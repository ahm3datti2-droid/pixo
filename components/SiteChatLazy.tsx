"use client";

/**
 * تحميل كسول للمساعد الذكي: الكود والكتالوج بتاعه مبيتحملوش مع
 * الصفحة، بيتحملوا وقت الخمول أو أول ما العميل يطلب فتحه من زر
 * التواصل العائم (حدث pixo:open-chat) — الزر نفسه بيظهر فورا،
 * وHTML الصفحة مبيشيلش بيانات المنتجات كلها.
 */
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/types";

const SiteChat = dynamic(() => import("@/components/SiteChat"), { ssr: false });

export default function SiteChatLazy(props: {
  whatsappNumber: string;
  instapay: string;
  vodafoneCash: string;
}) {
  const [products, setProducts] = useState<Product[] | null>(null);
  const loading = useRef(false);
  const pendingOpen = useRef(false);

  useEffect(() => {
    const load = () => {
      if (loading.current) return;
      loading.current = true;
      fetch("/api/chat-catalog")
        .then((r) => r.json())
        .then((d) => setProducts((d.products ?? []) as Product[]))
        .catch(() => setProducts([]));
    };
    const onOpen = () => {
      pendingOpen.current = true;
      load();
    };
    window.addEventListener("pixo:open-chat", onOpen);
    const idle = window.setTimeout(load, 3500);
    return () => {
      window.removeEventListener("pixo:open-chat", onOpen);
      window.clearTimeout(idle);
    };
  }, []);

  useEffect(() => {
    if (products && pendingOpen.current) {
      pendingOpen.current = false;
      // نعيد إطلاق الحدث بعد ما الشات يركب ويسجل المستمع بتاعه
      const t = window.setTimeout(() => window.dispatchEvent(new CustomEvent("pixo:open-chat")), 120);
      return () => window.clearTimeout(t);
    }
  }, [products]);

  if (!products) return null;
  return <SiteChat products={products} {...props} />;
}
