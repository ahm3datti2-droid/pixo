"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Logo from "@/components/Logo";

const SEEN_KEY = "pixo-intro-seen";

/** خدمات تقدر تدوس عليها من شاشة الترحيب — بتفتح المنتج على طول */
const CHIPS = [
  { icon: "🛍️", label: "متجر إلكتروني", href: "/products/متجر-إلكتروني-بطلب-على-واتساب" },
  { icon: "⚡", label: "بيزنسك أونلاين في 48 ساعة", href: "/products/بيزنسك-أونلاين-في-48-ساعة" },
  { icon: "📈", label: "زوّد تفاعل صفحتك", href: "/products?category=زوّد-تفاعل-صفحتك" },
  { icon: "📱", label: "منيو ديجيتال QR", href: "/products/منيو-ديجيتال-qr-للمطاعم-والكافيهات" },
  { icon: "🤖", label: "صور منتجات بالذكاء الاصطناعي", href: "/products/صور-منتجات-احترافية-بالذكاء-الاصطناعي" },
];

/**
 * شاشة ترحيب تفاعلية على الرئيسية: بتظهر مرة واحدة في كل زيارة،
 * الزائر يدوس على خدمة فيفتحها على طول، أو يدوس «ادخل المتجر» فيشوف الموقع.
 */
export default function IntroSplash() {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      if (!sessionStorage.getItem(SEEN_KEY)) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  useEffect(() => {
    if (!visible) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [visible]);

  function dismiss() {
    if (leaving) return;
    setLeaving(true);
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* تجاهل — الشاشة هتتقفل برضه */
    }
    window.setTimeout(() => setVisible(false), 350);
  }

  if (!mounted || !visible) return null;

  return (
    <div
      role="dialog"
      aria-label="أهلاً بيك في Pixo"
      className={`fixed inset-0 z-[100] overflow-y-auto bg-night text-white transition-opacity duration-300 ${leaving ? "opacity-0" : "opacity-100"}`}
    >
      {/* خلفية متحركة: توهج + شبكة بيكسل */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="animate-drift absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-primary/40 blur-3xl" />
        <div className="animate-drift absolute bottom-0 left-0 h-96 w-96 rounded-full bg-accent/25 blur-3xl" style={{ animationDelay: "-4s" }} />
        <div
          className="absolute inset-0 opacity-[0.13]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
      </div>

      <div className="relative mx-auto flex min-h-full w-full max-w-3xl flex-col items-center justify-center px-5 py-12 text-center">
        <div className="animate-fade-up">
          <Logo className="h-20 w-20 rounded-3xl shadow-2xl shadow-primary/40" />
        </div>
        <p className="animate-fade-up mt-6 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold backdrop-blur" style={{ animationDelay: "0.08s" }}>
          أهلاً بيك في Pixo 👋
        </p>
        <h1 className="animate-fade-up mt-5 text-4xl font-extrabold leading-[1.3] sm:text-5xl" style={{ animationDelay: "0.16s" }}>
          بيزنسك يستاهل{" "}
          <span className="bg-gradient-to-l from-accent to-primary bg-clip-text text-transparent">يتشاف</span>
        </h1>
        <p className="animate-fade-up mt-4 max-w-xl text-lg leading-relaxed text-white/80" style={{ animationDelay: "0.24s" }}>
          متجر إلكتروني، منيو QR، تزويد متابعين، لوجو وهوية — كل اللي محتاجه عشان تبيع أونلاين. دوس على اللي عايزه وهيفتح على طول:
        </p>

        <div className="animate-fade-up mt-8 flex flex-wrap items-center justify-center gap-3" style={{ animationDelay: "0.32s" }}>
          {CHIPS.map((chip, i) => (
            <Link
              key={chip.href}
              href={chip.href}
              onClick={dismiss}
              className="animate-float rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm font-bold backdrop-blur transition hover:scale-105 hover:border-accent/60 hover:bg-white/20"
              style={{ animationDelay: `${i * 0.35}s` }}
            >
              {chip.icon} {chip.label}
            </Link>
          ))}
        </div>

        <div className="animate-fade-up mt-10" style={{ animationDelay: "0.4s" }}>
          <button
            type="button"
            onClick={dismiss}
            className="rounded-full bg-accent px-8 py-4 text-lg font-extrabold text-night shadow-xl shadow-cyan-500/30 transition hover:brightness-95"
          >
            ادخل المتجر ←
          </button>
          <div>
            <button
              type="button"
              onClick={dismiss}
              className="mt-4 text-sm font-semibold text-white/60 underline-offset-4 hover:text-white hover:underline"
            >
              تخطي
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
