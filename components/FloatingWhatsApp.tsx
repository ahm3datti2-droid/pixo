"use client";

import { useEffect, useRef, useState } from "react";
import WhatsAppButton from "./WhatsAppButton";
import { whatsappLink } from "@/lib/utils";

/**
 * زر تواصل عائم واحد بيجمع واتساب والمساعد الذكي في قائمة صغيرة.
 * اختيار المساعد بيبعت حدث pixo:open-chat و SiteChat بيفتح على أساسه.
 * مكانه فوق شريط التنقل السفلي على الموبايل عشان مفيش تداخل.
 */
export default function FloatingWhatsApp({ whatsappNumber }: { whatsappNumber: string }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open]);

  const openChat = () => {
    setOpen(false);
    window.dispatchEvent(new CustomEvent("pixo:open-chat"));
  };

  const itemClass =
    "flex w-full items-center gap-2.5 rounded-[18px] px-2.5 py-2 text-start transition-colors duration-200 hover:bg-primary-light/80 dark:hover:bg-white/10";

  return (
    <div ref={rootRef} className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-3 z-50 md:bottom-6 md:right-6">
      {open ? (
        <div
          role="menu"
          aria-label="طرق التواصل"
          className="glass-nav animate-fade-up absolute bottom-full right-0 mb-2.5 w-60 max-w-[calc(100vw-1.5rem)] rounded-[24px] p-1.5"
        >
          <WhatsAppButton
            href={whatsappLink(whatsappNumber, "أهلاً Pixo، عايز أستفسر عن منتجاتكم")}
            source="floating-whatsapp"
            className={itemClass}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/50 bg-[#25D366] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_6px_14px_-8px_rgba(37,211,102,0.8)]">
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.6-6.1c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.3-.6.8-.8 1-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4 0-.5.1-.7l.4-.5c.1-.2.1-.3 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.9 2.9 4.5 4 .6.3 1.1.4 1.5.6.6.2 1.2.2 1.6.1.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
              </svg>
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold text-ink dark:text-white">واتساب</span>
              <span className="block text-xs text-secondary dark:text-slate-400">
                كلمنا مباشرة وهنرد عليك
              </span>
            </span>
          </WhatsAppButton>

          <button type="button" role="menuitem" onClick={openChat} className={itemClass}>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center glass-icon rounded-full text-primary dark:text-violet-200">
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                <path d="M12 3C6.5 3 2 6.9 2 11.8c0 2.7 1.4 5.1 3.7 6.7L5 22l3.9-2.1c1 .3 2 .4 3.1.4 5.5 0 10-3.9 10-8.5S17.5 3 12 3zm-2.5 8.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z" />
              </svg>
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold text-ink dark:text-white">المساعد الذكي</span>
              <span className="block text-xs text-secondary dark:text-slate-400">
                أسعار وترشيحات على طول
              </span>
            </span>
          </button>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "إغلاق قائمة التواصل" : "تواصل معنا"}
        aria-expanded={open}
        aria-haspopup="menu"
        className="glass-icon-dark relative flex h-[52px] w-[52px] items-center justify-center rounded-full bg-gradient-to-bl from-primary/90 to-royal/90 text-white shadow-[0_12px_28px_-12px_rgba(108,77,255,0.75)] transition-all duration-200 hover:-translate-y-0.5 sm:h-14 sm:w-14"
      >
        {open ? (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="h-6 w-6"
            aria-hidden="true"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true">
            <path d="M12 3C6.5 3 2 6.9 2 11.8c0 2.7 1.4 5.1 3.7 6.7L5 22l3.9-2.1c1 .3 2 .4 3.1.4 5.5 0 10-3.9 10-8.5S17.5 3 12 3zm-2.5 8.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z" />
          </svg>
        )}
        <span
          className="absolute -top-0.5 start-0 h-3 w-3 rounded-full border-2 border-white bg-[#25D366] dark:border-night"
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
