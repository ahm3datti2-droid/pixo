"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { formatPrice, whatsappLink } from "@/lib/utils";

/**
 * مساعد Pixo داخل الموقع — قواعد ثابتة بس، من غير أي نموذج ذكاء اصطناعي.
 * كل الأسعار والمدد بتتاخد من كتالوج المنتجات الحقيقي اللي بيتبعت من
 * السيرفر. أي سؤال مش متأكدين من إجابته بيتحوّل لواتساب — مفيش تخمين.
 * الكلام بصيغة المذكر.
 */

type Msg = { from: "bot" | "user"; text: string; link?: { href: string; label: string } };
/** إجابة البوت — من غير `from`، اللي بيتضاف عند الإرسال */
type BotReply = Omit<Msg, "from">;

const QUICK_CHIPS = ["الأسعار", "اطلب متجر", "تتبع طلبي", "واتساب"];

/** كلمات مفتاحية لكل منتج — بتتطابق مع اسم المنتج الحقيقي */
const PRODUCT_KEYWORDS: Array<{ slug: string; words: string[] }> = [
  { slug: "متجر-إلكتروني-بطلب-على-واتساب", words: ["متجر", "ستور", "محل", "متجر إلكتروني"] },
  { slug: "منيو-ديجيتال-qr-للمطاعم-والكافيهات", words: ["منيو", "مطعم", "كافيه", "كافيهات", "qr"] },
  { slug: "بيزنسك-أونلاين-في-48-ساعة", words: ["48 ساعة", "بيزنس أونلاين", "باقة 48"] },
  { slug: "نظام-حجز-للعيادات-والصالونات", words: ["حجز", "عيادة", "صالون", "نظام حجز"] },
  { slug: "لوجو-وهوية-بصرية", words: ["لوجو", "هوية", "شعار"] },
  { slug: "فيديو-موشن-جرافيك-لافتتاح-محل", words: ["موشن", "فيديو", "جرافيك"] },
  { slug: "صور-منتجات-احترافية-بالذكاء-الاصطناعي", words: ["صور منتجات", "تصوير منتجات", "صور احترافية"] },
  { slug: "باقة-تسويق-basic", words: ["تسويق", "باقة تسويق", "إدارة صفحات"] },
  { slug: "30-قالب-بوست-جاهز-للمطاعم", words: ["قالب", "قوالب", "بوست"] },
  { slug: "اشتراك-chatgpt-plus-شهري", words: ["chatgpt", "شات جي بي تي"] },
  { slug: "اشتراك-claude-plus-شهري", words: ["claude", "كلود"] },
  { slug: "عرض-البلاك-فرايدي", words: ["بلاك", "فرايدي", "عرض البلاك"] },
  { slug: "باقة-البداية-الكاملة-متجر-تسويق", words: ["باقة البداية", "باقة كاملة"] },
];

function findProduct(text: string, products: Product[]): Product | null {
  for (const entry of PRODUCT_KEYWORDS) {
    if (entry.words.some((w) => text.includes(w))) {
      const p = products.find((pr) => pr.slug === entry.slug);
      if (p) return p;
    }
  }
  return null;
}

function productAnswer(p: Product): BotReply {
  const parts = [`${p.name} سعره ${formatPrice(p.price)}.`];
  if (p.delivery_time) parts.push(`مدة التسليم: ${p.delivery_time}.`);
  if (p.short_description) parts.push(p.short_description);
  return {
    text: parts.join(" "),
    link: { href: `/products/${encodeURIComponent(p.slug)}`, label: "شوف التفاصيل واطلب" },
  };
}

export default function SiteChat({
  products,
  whatsappNumber,
  instapay,
  vodafoneCash,
}: {
  products: Product[];
  whatsappNumber: string;
  instapay: string;
  vodafoneCash: string;
}) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([
    {
      from: "bot",
      text: "أهلاً بيك في Pixo! أنا مساعد الموقع — اسألني عن الأسعار أو إزاي تطلب، أو اختار من الأزرار اللي تحت.",
    },
  ]);
  const listRef = useRef<HTMLDivElement>(null);

  const bySlug = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of products) map.set(p.slug, p);
    return map;
  }, [products]);

  function answer(raw: string): BotReply {
    const text = raw.trim().toLowerCase();

    if (!text) return { text: "اكتب سؤالك وأنا أجاوبك." };
    if (/^(سلام|اهلا|أهلا|مرحبا|هاي|السلام عليكم)/.test(text)) {
      return { text: "أهلاً بيك! عايز تعرف سعر خدمة معينة، ولا إزاي تطلب؟" };
    }
    if (text.includes("واتساب")) {
      return {
        text: "تقدر تكلمنا واتساب على 01117543009 في أي وقت — دوس على الزر اللي تحت.",
        link: { href: whatsappLink(whatsappNumber, "أهلاً Pixo، عايز أستفسر"), label: "كلمنا واتساب" },
      };
    }
    if (text.includes("تتبع") || text.includes("حالة طلب") || text.includes("طلبي فين")) {
      return {
        text: "تقدر تتابع طلبك برقم الطلب ورقم الموبايل من صفحة تتبع طلبك.",
        link: { href: "/track", label: "تتبع طلبك" },
      };
    }
    if (text.includes("استرجاع") || text.includes("استرداد") || text.includes("إلغاء طلب")) {
      return {
        text: "سياسة الاسترجاع: المنتجات الرقمية الفورية غير قابلة للاسترجاع بعد إرسال رابط التحميل، والخدمات غير قابلة للاسترجاع بعد بدء التنفيذ.",
        link: { href: "/refund", label: "اقرأ سياسة الاسترجاع" },
      };
    }
    if (text.includes("دفع") || text.includes("إنستاباي") || text.includes("انستاباي") || text.includes("فودافون")) {
      return {
        text: `الدفع بإنستاباي على ${instapay} أو فودافون كاش على ${vodafoneCash} — وبعد التحويل بترفع صورة الإيصال في صفحة الطلب.`,
      };
    }
    if (text.includes("إزاي أطلب") || text.includes("ازاي اطلب") || text.includes("اطلب") || text.includes("أطلب") || text.includes("عايز أطلب")) {
      const store = bySlug.get("متجر-إلكتروني-بطلب-على-واتساب");
      if (text.includes("متجر") && store) return productAnswer(store);
      return {
        text: "اختار المنتج اللي عايزه من صفحة المنتجات، اضغط «اطلب دلوقتي»، املى بياناتك، وادفع بإنستاباي أو فودافون كاش، وبعدين ارفع سكرين شوت التحويل.",
        link: { href: "/products", label: "تصفح المنتجات" },
      };
    }
    if (text.includes("بلاك") || text.includes("فرايدي")) {
      const bf = bySlug.get("عرض-البلاك-فرايدي");
      if (bf) {
        const note = bf.details?.note ? ` ${bf.details.note}` : "";
        return {
          text: `عرض البلاك فرايدي: ${formatPrice(bf.price)}.${note}`,
          link: { href: `/products/${encodeURIComponent(bf.slug)}`, label: "شوف العرض" },
        };
      }
    }
    if (text.includes("بكام") || text.includes("سعر") || text.includes("أسعار") || text.includes("تكلفة")) {
      const matched = findProduct(text, products);
      if (matched) return productAnswer(matched);
      const keys = ["متجر-إلكتروني-بطلب-على-واتساب", "منيو-ديجيتال-qr-للمطاعم-والكافيهات", "بيزنسك-أونلاين-في-48-ساعة", "لوجو-وهوية-بصرية"];
      const lines = keys
        .map((s) => bySlug.get(s))
        .filter((p): p is Product => !!p)
        .map((p) => `${p.name}: ${formatPrice(p.price)}`);
      return {
        text: lines.length > 0 ? `دي أسعار أشهر الخدمات عندنا:\n${lines.join("\n")}` : "كلمنا واتساب وهنبعتلك قائمة الأسعار.",
        link: { href: "/products", label: "شوف كل الأسعار" },
      };
    }
    if (text.includes("امتى") || text.includes("مدة") || text.includes("تسليم") || text.includes("هيوصل")) {
      const matched = findProduct(text, products);
      if (matched && matched.delivery_time) {
        return { text: `${matched.name} مدة التسليم: ${matched.delivery_time}.` };
      }
      if (matched) return { text: `مدة تسليم ${matched.name} مش مكتوبة — كلمنا واتساب وهنقولك بالظبط.` };
      return { text: "مدة التسليم بتختلف حسب الخدمة ومكتوبة على صفحة كل منتج — قولي اسم الخدمة وأنا أقولك مدتها." };
    }

    const matched = findProduct(text, products);
    if (matched) return productAnswer(matched);

    return {
      text: "معلش، مش متأكد من الإجابة على ده بالظبط — كلمنا واتساب وهنرد عليك على طول.",
      link: { href: whatsappLink(whatsappNumber, "أهلاً Pixo، عندي سؤال"), label: "كلمنا واتساب" },
    };
  }

  function send(text: string) {
    const clean = text.trim();
    if (!clean) return;
    setMessages((prev) => [...prev, { from: "user", text: clean }, { from: "bot", ...answer(clean) }]);
    setInput("");
    requestAnimationFrame(() => {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
    });
  }

  const waHref = whatsappLink(whatsappNumber, "أهلاً Pixo، عايز أستفسر عن منتجاتكم");

  return (
    <>
      {/* زر فتح الشات — يمين الشاشة، عكس زر الواتساب اللي على الشمال */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "إغلاق المساعد" : "فتح المساعد"}
        className="fixed bottom-24 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-xl shadow-primary/25 transition-all duration-300 hover:bg-primary-dark motion-safe:hover:scale-105 md:bottom-5"
      >
        {open ? (
          <span className="text-2xl font-bold" aria-hidden="true">✕</span>
        ) : (
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7" aria-hidden="true">
            <path d="M12 3C6.5 3 2 6.9 2 11.8c0 2.7 1.4 5.1 3.7 6.7L5 22l3.9-2.1c1 .3 2 .4 3.1.4 5.5 0 10-3.9 10-8.5S17.5 3 12 3zm-2.5 8.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z" />
          </svg>
        )}
      </button>

      {open && (
        <div className="fixed bottom-44 right-4 z-50 flex w-[min(92vw,380px)] flex-col overflow-hidden rounded-[28px] border border-line bg-white shadow-2xl dark:border-white/10 dark:bg-night sm:right-5 md:bottom-24">
          <div className="flex items-center justify-between bg-primary px-5 py-4 text-white">
            <div>
              <p className="font-extrabold">مساعد Pixo</p>
              <p className="text-xs text-white/80">بيرد على أسئلتك عن الأسعار والطلبات</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="إغلاق" className="rounded-full px-2 py-1 text-xl font-bold hover:bg-white/15">
              ✕
            </button>
          </div>

          <div ref={listRef} className="flex max-h-[55vh] min-h-64 flex-col gap-2 overflow-y-auto bg-mist p-4 dark:bg-white/5">
            {messages.map((m, i) => (
              <div key={i} className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.from === "user" ? "self-start bg-primary text-white" : "self-end bg-white text-ink shadow-[0_2px_24px_-8px_rgba(20,20,25,0.08)] dark:bg-white/10 dark:text-white"}`}>
                <p className="whitespace-pre-line">{m.text}</p>
                {m.link && (
                  <Link href={m.link.href} onClick={() => setOpen(false)} className="mt-2 inline-block rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-white">
                    {m.link.label} ←
                  </Link>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 border-t border-line bg-white px-4 py-3 dark:border-white/10 dark:bg-night">
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => send(chip === "واتساب" ? "واتساب" : chip)}
                className="rounded-full border border-primary/30 bg-primary-light px-3 py-1.5 text-xs font-bold text-primary transition hover:bg-primary hover:text-white dark:bg-primary/15 dark:text-accent"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            className="flex gap-2 border-t border-line bg-white p-3 dark:border-white/10 dark:bg-night"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="اكتب سؤالك هنا"
              aria-label="اكتب سؤالك"
              className="min-w-0 flex-1 rounded-full border border-line bg-white px-4 py-2.5 text-sm text-ink outline-none focus:border-primary dark:border-white/15 dark:bg-white/5 dark:text-white"
            />
            <button type="submit" className="shrink-0 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white transition hover:bg-primary-dark">
              إرسال
            </button>
          </form>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="border-t border-line bg-white px-4 py-2.5 text-center text-xs font-bold text-[#25D366] dark:border-white/10 dark:bg-night"
          >
            أو كلمنا واتساب على 01117543009
          </a>
        </div>
      )}
    </>
  );
}
