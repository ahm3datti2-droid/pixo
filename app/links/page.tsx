import type { Metadata } from "next";
import Image from "next/image";
import { pageSeo } from "@/lib/seo";

export const metadata: Metadata = pageSeo("/links", {
  title: "روابط Pixo الرسمية",
  description:
    "كل روابط Pixo الرسمية في مكان واحد: الموقع، فيسبوك، إنستجرام، تيك توك وواتساب 01117543009.",
});

const LINKS = [
  { label: "الموقع الرسمي", sub: "pixoeg.store", href: "https://www.pixoeg.store", emoji: "🌐" },
  { label: "فيسبوك", sub: "facebook.com/pixo.egypt", href: "https://www.facebook.com/pixo.egypt", emoji: "📘" },
  { label: "إنستجرام", sub: "@pixo_egy", href: "https://www.instagram.com/pixo_egy", emoji: "📸" },
  { label: "تيك توك", sub: "@pixo_egy", href: "https://www.tiktok.com/@pixo_egy", emoji: "🎵" },
  { label: "واتساب", sub: "01117543009", href: "https://wa.me/201117543009", emoji: "💬" },
  { label: "الإيميل", sub: "info@pixoeg.store", href: "mailto:info@pixoeg.store", emoji: "✉️" },
];

export default function LinksPage() {
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-primary/15 via-transparent to-cyan/10" />
      <div className="relative mx-auto max-w-md px-4 py-12 text-center sm:py-16">
        <Image
          src="/icon.jpg"
          alt="Pixo"
          width={96}
          height={96}
          className="mx-auto rounded-[28px] shadow-xl ring-4 ring-primary/20"
          priority
        />
        <h1 className="mt-5 font-heading text-3xl font-extrabold text-ink dark:text-white">Pixo</h1>
        <p className="mt-2 text-secondary dark:text-slate-400">حلول ديجيتال جاهزة لبيزنس أقوى 💜</p>
        <div className="mt-8 space-y-3">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target={link.href.startsWith("mailto:") ? undefined : "_blank"}
              rel="noopener noreferrer"
              className="flex items-center gap-4 rounded-3xl border border-primary/15 bg-white/70 px-5 py-4 text-right shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg dark:bg-white/5"
            >
              <span className="text-2xl" aria-hidden="true">{link.emoji}</span>
              <span className="flex-1">
                <span className="block font-heading font-extrabold text-ink dark:text-white">{link.label}</span>
                <span className="block text-sm text-secondary dark:text-slate-400">{link.sub}</span>
              </span>
              <span className="text-primary" aria-hidden="true">‹</span>
            </a>
          ))}
        </div>
        <p className="mt-8 text-sm text-secondary dark:text-slate-500">كل روابطنا الرسمية هنا، أي رابط تاني مش تبعنا.</p>
      </div>
    </div>
  );
}
