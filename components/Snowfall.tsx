"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * جو شتوي: ثلج نازل خفيف فوق محتوى الصفحات العامة بس (مش /admin).
 * Canvas ثابت pointer-events-none و z-index تحت الهيدر والشات.
 * بيحترم prefers-reduced-motion، وبيوقف لما التبويب مخفي،
 * وعدد الندف أقل على الموبايل. الاختيار بيتحفظ في localStorage
 * وزر SnowToggle في الهيدر بيبدّل الحالة عبر حدث مخصص.
 */

const STORAGE_KEY = "pixo-snow";
const CHANGE_EVENT = "pixo-snow-change";

function snowEnabled() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

type Flake = {
  x: number;
  y: number;
  r: number;
  speed: number;
  sway: number;
  phase: number;
  alpha: number;
};

export default function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname() ?? "/";
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(snowEnabled());
    const onChange = () => setEnabled(snowEnabled());
    window.addEventListener(CHANGE_EVENT, onChange);
    return () => window.removeEventListener(CHANGE_EVENT, onChange);
  }, []);

  useEffect(() => {
    if (!enabled || isAdmin) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let raf = 0;
    let running = false;
    let last = 0;
    let dark = document.documentElement.classList.contains("dark");

    const makeFlakes = () => {
      const count = width < 640 ? 35 : Math.min(90, Math.round(width / 14));
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1 + Math.random() * 2.4,
        speed: 18 + Math.random() * 42,
        sway: 8 + Math.random() * 22,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.3 + Math.random() * 0.55,
      }));
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      makeFlakes();
    };

    const draw = (time: number) => {
      if (!running) return;
      const dt = Math.min((time - last) / 1000, 0.05);
      last = time;
      ctx.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        flake.y += flake.speed * dt;
        flake.phase += dt * 0.9;
        const x = flake.x + Math.sin(flake.phase) * flake.sway * 0.35;
        if (flake.y - flake.r > height) {
          flake.y = -flake.r;
          flake.x = Math.random() * width;
        }
        ctx.beginPath();
        ctx.arc(x, flake.y, flake.r, 0, Math.PI * 2);
        ctx.fillStyle = dark
          ? `rgba(255, 255, 255, ${flake.alpha})`
          : `rgba(116, 138, 224, ${flake.alpha * 0.55})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };

    const start = () => {
      if (running || document.hidden || reduced.matches) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(draw);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, width, height);
    };

    const onVisibility = () => (document.hidden ? stop() : start());
    const onReduced = () => (reduced.matches ? stop() : start());
    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 150);
    };
    const themeObserver = new MutationObserver(() => {
      dark = document.documentElement.classList.contains("dark");
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    resize();
    start();
    document.addEventListener("visibilitychange", onVisibility);
    reduced.addEventListener("change", onReduced);
    window.addEventListener("resize", onResize);
    return () => {
      stop();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reduced.removeEventListener("change", onReduced);
      window.removeEventListener("resize", onResize);
      window.clearTimeout(resizeTimer);
    };
  }, [enabled, isAdmin]);

  if (!enabled || isAdmin) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30"
    />
  );
}

export function SnowToggle() {
  const pathname = usePathname() ?? "/";
  const [enabled, setEnabled] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setEnabled(snowEnabled());
    const onChange = () => setEnabled(snowEnabled());
    window.addEventListener(CHANGE_EVENT, onChange);
    return () => window.removeEventListener(CHANGE_EVENT, onChange);
  }, []);

  if (pathname === "/admin" || pathname.startsWith("/admin/")) return null;
  if (!mounted) {
    return (
      <span
        className="inline-block h-9 w-9 rounded-full border border-slate-200 dark:border-white/15 sm:h-10 sm:w-10"
        aria-hidden="true"
      />
    );
  }

  function toggle() {
    const next = !enabled;
    setEnabled(next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
    } catch {
      /* تجاهل */
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  const label = enabled ? "إيقاف الثلج" : "تشغيل الثلج";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      aria-pressed={enabled}
      title={label}
      className={`flex h-9 w-9 items-center justify-center rounded-full border transition sm:h-10 sm:w-10 ${
        enabled
          ? "border-primary/40 bg-primary-light/70 text-primary dark:border-violet-300/40 dark:bg-white/10 dark:text-violet-200"
          : "border-slate-200 bg-white text-slate-400 hover:border-primary hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-slate-400 dark:hover:border-accent dark:hover:text-accent"
      }`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path d="M12 2v20" />
        <path d="m4.9 4.9 14.2 14.2" />
        <path d="m19.1 4.9-14.2 14.2" />
        <path d="M12 2l-2 3M12 2l2 3M12 22l-2-3M12 22l2-3" />
        <path d="M4.9 4.9 8.4 5.6M4.9 4.9l.7 3.5M19.1 19.1l-3.5-.7M19.1 19.1l-.7-3.5" />
        <path d="M19.1 4.9 15.6 5.6M19.1 4.9l-.7 3.5M4.9 19.1l3.5-.7M4.9 19.1l.7-3.5" />
      </svg>
    </button>
  );
}
