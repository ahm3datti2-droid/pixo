"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * ظهور تدريجي ناعم عند دخول العنصر مجال الرؤية — مرة واحدة فقط.
 * المحتوى ظاهر افتراضيا في ترميز الخادم، فلا يختفي من غير جافاسكريبت.
 * الإخفاء المؤقت يحصل بعد التركيب فقط وللعناصر اللي لسه تحت الشاشة.
 * يحترم إعداد تقليل الحركة في نظام المستخدم.
 */
export default function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "armed" | "shown">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      typeof IntersectionObserver === "undefined"
    ) {
      return;
    }
    // Already in (or near) view on mount: keep it visible, no hide-then-show flash.
    if (el.getBoundingClientRect().top <= window.innerHeight * 0.92) {
      return;
    }
    setState("armed");
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setState("shown");
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: state === "shown" ? `${delay}ms` : undefined }}
      className={`${className} ${
        state === "armed"
          ? "translate-y-2 opacity-0"
          : state === "shown"
            ? "translate-y-0 opacity-100 transition-all duration-300 ease-out"
            : ""
      }`}
    >
      {children}
    </div>
  );
}
