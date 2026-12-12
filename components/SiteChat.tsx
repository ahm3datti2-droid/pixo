"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { formatPrice, whatsappLink } from "@/lib/utils";
import { readAttribution } from "@/lib/attribution";
import {
  BUNDLE_COMPARE_SLUGS,
  BUDGETS,
  BUSINESS_TYPES,
  MARKETING_COMPARE_SLUGS,
  NEEDS,
  addToCart,
  computeCartTotals,
  isValidMobile,
  normalizeMobile,
  priceNote,
  productRenewal,
  recommend,
  type BudgetOption,
  type BusinessTypeOption,
  type NeedOption,
  type Recommendation,
} from "@/components/chat/chatEngine";

/**
 * مساعد مبيعات Pixo داخل الموقع — قواعد ثابتة بس، من غير أي نموذج
 * ذكاء اصطناعي. بيجاوب على الأسئلة الشائعة، ويرشح حلول بتدفق موجه
 * (نوع النشاط ← الاحتياج ← الميزانية)، ويقارن الباقات، ويبني عرض
 * سعر، ويسجل بيانات العميل بعد موافقته الصريحة بس.
 *
 * كل الأسعار والمزايا من كتالوج المنتجات الحقيقي اللي بيتبعت من
 * السيرفر. مفيش خصومات وهمية ولا عد تنازلي ولا أسعار مخترعة، وأي
 * سؤال مش متأكدين من إجابته بيتحوّل لواتساب بسياق المحادثة.
 * الكلام بصيغة المذكر، ومن غير علامات حذف في النصوص.
 */

type Msg =
  | { id: number; from: "bot" | "user"; kind: "text"; text: string; link?: { href: string; label: string } }
  | { id: number; from: "bot"; kind: "products"; items: Recommendation[] }
  | { id: number; from: "bot"; kind: "compare"; slugs: string[] };

type Stage =
  | "idle"
  | "askType"
  | "askNeed"
  | "askBudget"
  | "compareChoice"
  | "consent"
  | "leadName"
  | "leadPhone"
  | "leadRetry";

/** كلمات مفتاحية لكل منتج — بتتطابق مع اسم المنتج الحقيقي */
const PRODUCT_KEYWORDS: Array<{ slug: string; words: string[] }> = [
  { slug: "متجر-إلكتروني-بطلب-على-واتساب", words: ["متجر", "ستور", "متجر إلكتروني"] },
  { slug: "منيو-ديجيتال-qr-للمطاعم-والكافيهات", words: ["منيو", "qr"] },
  { slug: "بيزنسك-أونلاين-في-48-ساعة", words: ["48 ساعة", "بيزنس أونلاين", "باقة 48"] },
  { slug: "نظام-حجز-للعيادات-والصالونات", words: ["نظام حجز"] },
  { slug: "لوجو-وهوية-بصرية", words: ["لوجو", "هوية", "شعار"] },
  { slug: "فيديو-موشن-جرافيك-لافتتاح-محل", words: ["موشن", "فيديو موشن"] },
  { slug: "صور-منتجات-احترافية-بالذكاء-الاصطناعي", words: ["صور منتجات", "تصوير منتجات", "صور احترافية"] },
  { slug: "باقة-تسويق-basic", words: ["باقة تسويق basic", "تسويق basic", "إدارة صفحات"] },
  { slug: "باقة-تسويق-professional", words: ["باقة تسويق professional", "تسويق professional"] },
  { slug: "باقة-تسويق-premium", words: ["باقة تسويق premium", "تسويق premium"] },
  { slug: "30-قالب-بوست-جاهز-للمطاعم", words: ["قالب", "قوالب", "بوست"] },
  { slug: "اشتراك-chatgpt-plus-شهري", words: ["chatgpt", "شات جي بي تي"] },
  { slug: "اشتراك-claude-plus-شهري", words: ["claude", "كلود"] },
  { slug: "تصميمات-سوشيال-ميديا", words: ["تصميمات سوشيال", "تصميم بوستات", "تصميمات"] },
  { slug: "مونتاج-ريلز", words: ["مونتاج", "ريلز", "ريل"] },
  { slug: "pixo-ai-workforce", words: ["ai workforce", "فريق ذكاء", "موظفين ذكاء", "فريقك الجديد"] },
  { slug: "باقة-الانطلاقة", words: ["باقة الانطلاقة", "الانطلاقة"] },
  { slug: "باقة-النمو", words: ["باقة النمو"] },
  { slug: "باقة-التوسع", words: ["باقة التوسع"] },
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
  const [stage, setStage] = useState<Stage>("idle");
  const [selType, setSelType] = useState<BusinessTypeOption | null>(null);
  const [selNeed, setSelNeed] = useState<NeedOption | null>(null);
  const [selBudget, setSelBudget] = useState<BudgetOption | null>(null);
  const [recommended, setRecommended] = useState<Recommendation[]>([]);
  const [cartSlugs, setCartSlugs] = useState<string[]>([]);
  const [leadName, setLeadName] = useState("");
  const [pendingLead, setPendingLead] = useState<{ name: string; phone: string } | null>(null);
  const [leadOffered, setLeadOffered] = useState(false);
  const [leadDone, setLeadDone] = useState(false);
  const [sending, setSending] = useState(false);
  const idRef = useRef(1);
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: 0,
      from: "bot",
      kind: "text",
      text: "أهلاً بيك في Pixo! أنا مساعد الموقع — اسألني عن الأسعار أو إزاي تطلب، أو دوس «رشحلي حل» وأنا أرشحلك أنسب خدمة لنشاطك وميزانيتك بأسعارها الحقيقية.",
    },
  ]);
  const listRef = useRef<HTMLDivElement>(null);

  const bySlug = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of products) map.set(p.slug, p);
    return map;
  }, [products]);

  const cart = useMemo(
    () => cartSlugs.map((s) => bySlug.get(s)).filter((p): p is Product => !!p),
    [cartSlugs, bySlug]
  );
  const totals = useMemo(() => computeCartTotals(cart, bySlug), [cart, bySlug]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, cartSlugs, open, stage]);

  function nextId(): number {
    idRef.current += 1;
    return idRef.current;
  }

  function pushUser(text: string) {
    setMessages((prev) => [...prev, { id: nextId(), from: "user", kind: "text", text }]);
  }

  function pushBotText(text: string, link?: { href: string; label: string }) {
    setMessages((prev) => [...prev, { id: nextId(), from: "bot", kind: "text", text, link }]);
  }

  /** ملخص سياق المحادثة لرسالة واتساب أو لملاحظات تسجيل البيانات */
  function contextSummary(): string {
    const parts: string[] = [];
    if (selType) parts.push(`نوع النشاط: ${selType.label}`);
    if (selNeed) parts.push(`الاحتياج: ${selNeed.label}`);
    if (selBudget) parts.push(`الميزانية: ${selBudget.label} ج.م`);
    if (recommended.length > 0) {
      parts.push(`الترشيحات: ${recommended.map((r) => r.product.name).join("، ")}`);
    }
    return parts.join("\n");
  }

  function cartSummaryText(): string {
    const lines = cart.map((p) => {
      const note = priceNote(p, bySlug);
      return `- ${p.name}: ${formatPrice(p.price)}${note ? ` (${note})` : ""}`;
    });
    let text = `عرض السعر بتاعك:\n${lines.join("\n")}\nالمستحق الآن: ${formatPrice(totals.dueNow)}`;
    if (totals.renewalTotal > 0) {
      text += `\nالتجديد الشهري: ${formatPrice(totals.renewalTotal)}، بيبدأ من الشهر الجاي\n${totals.renewalLines
        .map((line) => `- ${line.label}: ${formatPrice(line.amount)}`)
        .join("\n")}`;
    }
    if (totals.unknownRenewalNames.length > 0) {
      text += `\nالتجديد الشهري لـ ${totals.unknownRenewalNames.join(" و")} هنأكدهولك على واتساب قبل ما تدفع أي حاجة.`;
    }
    return text;
  }

  function whatsappSummary(): string {
    const context = contextSummary();
    if (cart.length > 0) {
      return `أهلاً Pixo، ده عرض السعر اللي عملته من مساعد الموقع:\n${cartSummaryText()}${context ? `\n${context}` : ""}`;
    }
    if (context) return `أهلاً Pixo، كنت بتكلم مع مساعد الموقع ودي اختياراتي:\n${context}`;
    return "أهلاً Pixo، عايز أستفسر عن منتجاتكم";
  }

  /* ---------------------------------------------------------------- */
  /* التدفق الموجه للترشيح                                              */
  /* ---------------------------------------------------------------- */

  function startGuided() {
    setStage("askType");
    pushBotText("تمام، خلينا نرشحلك أنسب حل. نشاطك أقرب لإيه؟ اختار من الأزرار اللي تحت.");
  }

  function chooseType(option: BusinessTypeOption) {
    setSelType(option);
    setStage("askNeed");
    pushBotText("تمام. وإيه أهم حاجة محتاجها دلوقتي؟");
  }

  function chooseNeed(option: NeedOption) {
    setSelNeed(option);
    setStage("askBudget");
    pushBotText("وآخر حاجة، ميزانيتك التقريبية في حدود كام؟");
  }

  function chooseBudget(option: BudgetOption) {
    setSelBudget(option);
    setStage("idle");
    if (!selType || !selNeed) {
      startGuided();
      return;
    }
    const results = recommend(selType, selNeed, option, bySlug);
    setRecommended(results);
    if (results.length === 0) {
      pushBotText(
        "بصراحة مش لاقي ترشيح مناسب من الكتالوج الحالي لاختياراتك — كلمنا واتساب وهنرشحلك الأنسب بنفسنا.",
        { href: whatsappLink(whatsappNumber, whatsappSummary()), label: "كلمنا واتساب" }
      );
      return;
    }
    const noneWithinBudget =
      option.max !== null && results.every((r) => !r.withinBudget);
    pushBotText(
      noneWithinBudget
        ? `بصراحة مفيش اختيار داخل ميزانيتك (${option.label} ج.م) بالظبط، فدي أقرب اختيارات ليها بأسعارها الحقيقية من المتجر، وانت قرر براحتك:`
        : `على حسب نشاطك (${selType.label}) واحتياجك (${selNeed.label}) وميزانيتك (${option.label} ج.م)، دي أنسب اختيارات من خدماتنا بأسعارها الحقيقية:`
    );
    setMessages((prev) => [...prev, { id: nextId(), from: "bot", kind: "products", items: results }]);
    if (!leadOffered && !leadDone) offerLead();
  }

  function cancelGuided() {
    setStage("idle");
    pushBotText("تمام، وقفنا الترشيح. اسألني عن أي خدمة أو سعر، أو دوس «رشحلي حل» لو حبيت نكمل في أي وقت.");
  }

  /* ---------------------------------------------------------------- */
  /* المقارنة                                                          */
  /* ---------------------------------------------------------------- */

  function showCompare(kind: "marketing" | "bundles") {
    setStage("idle");
    const slugs = (kind === "marketing" ? MARKETING_COMPARE_SLUGS : BUNDLE_COMPARE_SLUGS).filter(
      (s) => bySlug.has(s)
    );
    if (slugs.length === 0) {
      pushBotText("الباقات دي مش متاحة في الكتالوج الحالي — كلمنا واتساب وهنبعتلك التفاصيل والأسعار.", {
        href: whatsappLink(whatsappNumber, "أهلاً Pixo، عايز أعرف تفاصيل وأسعار الباقات"),
        label: "كلمنا واتساب",
      });
      return;
    }
    pushBotText(
      kind === "marketing"
        ? "دي باقات التسويق الشهرية عندنا بمزاياها وأسعارها الحقيقية من المتجر، قارن بينها براحتك:"
        : "دي الباقات المجمعة عندنا بأسعارها الحقيقية من المتجر، والتجديد الشهري مكتوب تحت كل باقة لو ليها تجديد:"
    );
    setMessages((prev) => [...prev, { id: nextId(), from: "bot", kind: "compare", slugs }]);
  }

  /* ---------------------------------------------------------------- */
  /* عرض السعر                                                         */
  /* ---------------------------------------------------------------- */

  function addItem(slug: string) {
    const result = addToCart(cartSlugs, slug, bySlug);
    const product = bySlug.get(slug);
    if (!product) return;
    if (!result.added) {
      if (result.notice) pushBotText(result.notice);
      return;
    }
    setCartSlugs(result.cart);
    const nextCart = result.cart
      .map((s) => bySlug.get(s))
      .filter((p): p is Product => !!p);
    const nextTotals = computeCartTotals(nextCart, bySlug);
    let text = `ضفنا «${product.name}» لعرض السعر بتاعك. المستحق الآن: ${formatPrice(nextTotals.dueNow)}`;
    if (nextTotals.renewalTotal > 0) {
      text += `، والتجديد الشهري: ${formatPrice(nextTotals.renewalTotal)} بيبدأ من الشهر الجاي`;
    }
    text += ". تقدر تفتح عرض السعر الكامل أو تبعته واتساب من الكارت اللي تحت.";
    if (result.notice) text = `${result.notice} ${text}`;
    pushBotText(text);
    if (!leadOffered && !leadDone && stage === "idle") offerLead();
  }

  function removeItem(slug: string) {
    setCartSlugs((prev) => prev.filter((s) => s !== slug));
  }

  function showCart() {
    if (cart.length === 0) {
      pushBotText("عرض السعر بتاعك فاضي لسه — دوس «رشحلي حل» ونرشحلك، أو قارن الباقات وضيف اللي يعجبك.");
      return;
    }
    pushBotText(cartSummaryText(), {
      href: `/quote?items=${cartSlugs.map((s) => encodeURIComponent(s)).join(",")}`,
      label: "افتح عرض السعر",
    });
  }

  /* ---------------------------------------------------------------- */
  /* تسجيل البيانات — بعد موافقة صريحة بس                              */
  /* ---------------------------------------------------------------- */

  function offerLead() {
    setLeadOffered(true);
    setStage("consent");
    pushBotText(
      "تحب نسجل بياناتك ونكلمك نشرحلك الاختيارات ونظبط معاك اللي يناسبك؟ هنحتاج اسمك ورقم موبايلك بس، ومش هنسجل أي حاجة من غير موافقتك."
    );
  }

  function declineLead() {
    setStage("idle");
    pushBotText("تمام، براحتك خالص ومفيش أي بيانات اتسجلت. لو حبيت تكلمنا في أي وقت، زر الواتساب تحت على طول.", {
      href: whatsappLink(whatsappNumber, whatsappSummary()),
      label: "كلمنا واتساب",
    });
  }

  function startLeadCapture() {
    setStage("leadName");
    pushBotText("تمام، اكتب اسمك:");
  }

  function cancelLead() {
    setStage("idle");
    setLeadName("");
    setPendingLead(null);
    pushBotText("تمام، لغينا التسجيل ومفيش أي بيانات اتسجلت. تقدر تكلمنا واتساب في أي وقت.", {
      href: whatsappLink(whatsappNumber, whatsappSummary()),
      label: "كلمنا واتساب",
    });
  }

  async function submitLead(name: string, phone: string) {
    if (sending) return;
    setSending(true);
    const serviceNames =
      cart.length > 0 ? cart.map((p) => p.name) : recommended.map((r) => r.product.name);
    const messageParts = [contextSummary()];
    if (cart.length > 0) messageParts.push(cartSummaryText());
    const payload = {
      name,
      phone: normalizeMobile(phone),
      business_type: selType?.label ?? "",
      budget: selBudget?.max ?? null,
      service: serviceNames.join("، ").slice(0, 120),
      message: messageParts.filter(Boolean).join("\n").slice(0, 1000),
      source: "chat",
      ...(readAttribution() ?? {}),
    };
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (res.ok && data?.ok) {
        setLeadDone(true);
        setPendingLead(null);
        setLeadName("");
        setStage("idle");
        pushBotText(
          `تمام يا ${name}، سجلنا بياناتك وهنكلمك على ${normalizeMobile(phone)} في أقرب وقت. ولو عايز تبدأ على طول، كلمنا واتساب دلوقتي.`,
          { href: whatsappLink(whatsappNumber, whatsappSummary()), label: "كلمنا واتساب" }
        );
        return;
      }
      setPendingLead({ name, phone });
      setStage("leadRetry");
      pushBotText(
        `${data?.error ?? "معرفناش نسجل بياناتك دلوقتي"} — تقدر تحاول تاني، أو كلمنا واتساب على طول وهنرد عليك.`,
        { href: whatsappLink(whatsappNumber, whatsappSummary()), label: "كلمنا واتساب" }
      );
    } catch {
      setPendingLead({ name, phone });
      setStage("leadRetry");
      pushBotText("حصلت مشكلة في الاتصال ومعرفناش نسجل بياناتك — تقدر تحاول تاني، أو كلمنا واتساب على طول.", {
        href: whatsappLink(whatsappNumber, whatsappSummary()),
        label: "كلمنا واتساب",
      });
    } finally {
      setSending(false);
    }
  }

  /* ---------------------------------------------------------------- */
  /* الأسئلة الحرة                                                     */
  /* ---------------------------------------------------------------- */

  function productAnswer(p: Product) {
    const parts = [`${p.name} سعره ${formatPrice(p.price)}.`];
    const note = priceNote(p, bySlug);
    if (note) parts.push(`${note}.`);
    if (p.delivery_time) parts.push(`مدة التسليم: ${p.delivery_time}.`);
    if (p.short_description) parts.push(p.short_description);
    pushBotText(parts.join(" "), {
      href: `/products/${encodeURIComponent(p.slug)}`,
      label: "شوف التفاصيل واطلب",
    });
  }

  function answerFreeText(raw: string) {
    const text = raw.trim().toLowerCase();
    if (!text) {
      pushBotText("اكتب سؤالك وأنا أجاوبك.");
      return;
    }
    if (/^(سلام|اهلا|أهلا|مرحبا|هاي|السلام عليكم)/.test(text)) {
      pushBotText("أهلاً بيك! عايز تعرف سعر خدمة معينة، ولا أرشحلك حل على حسب نشاطك وميزانيتك؟");
      return;
    }
    if (text.includes("واتساب")) {
      pushBotText(`تقدر تكلمنا واتساب على ${whatsappNumber} في أي وقت — دوس على الزر اللي تحت.`, {
        href: whatsappLink(whatsappNumber, whatsappSummary()),
        label: "كلمنا واتساب",
      });
      return;
    }
    if (text.includes("تتبع") || text.includes("حالة طلب") || text.includes("طلبي فين")) {
      pushBotText("تقدر تتابع طلبك برقم الطلب ورقم الموبايل من صفحة تتبع طلبك.", {
        href: "/track",
        label: "تتبع طلبك",
      });
      return;
    }
    if (text.includes("استرجاع") || text.includes("استرداد") || text.includes("إلغاء طلب") || text.includes("الغاء طلب")) {
      pushBotText(
        "سياسة الاسترجاع: المنتجات الرقمية الفورية غير قابلة للاسترجاع بعد إرسال رابط التحميل، والخدمات غير قابلة للاسترجاع بعد بدء التنفيذ.",
        { href: "/refund", label: "اقرأ سياسة الاسترجاع" }
      );
      return;
    }
    if (text.includes("دفع") || text.includes("إنستاباي") || text.includes("انستاباي") || text.includes("فودافون")) {
      pushBotText(
        `الدفع بإنستاباي على ${instapay} أو فودافون كاش على ${vodafoneCash} — وبعد التحويل بترفع صورة الإيصال في صفحة الطلب.`
      );
      return;
    }
    if (text.includes("خصم") || text.includes("كوبون") || text.includes("عرض خاص") || text.includes("تخفيض")) {
      pushBotText(
        "الأسعار اللي شايفها هنا هي أسعار المتجر الحقيقية من غير أي خصم وهمي. لو معاك كود كوبون، تقدر تطبقه وتتحقق منه في صفحة بناء الباقة قبل ما تدفع.",
        {
          href:
            cartSlugs.length > 0
              ? `/bundle?items=${cartSlugs.map((s) => encodeURIComponent(s)).join(",")}`
              : "/bundle",
          label: "افتح صفحة الباقة",
        }
      );
      return;
    }
    if (
      text.includes("إزاي أطلب") ||
      text.includes("ازاي اطلب") ||
      text.includes("اطلب") ||
      text.includes("أطلب") ||
      text.includes("عايز أطلب")
    ) {
      const store = bySlug.get("متجر-إلكتروني-بطلب-على-واتساب");
      if (text.includes("متجر") && store) {
        productAnswer(store);
        return;
      }
      pushBotText(
        "اختار المنتج اللي عايزه من صفحة المنتجات، اضغط «اطلب دلوقتي»، املى بياناتك، وادفع بإنستاباي أو فودافون كاش، وبعدين ارفع سكرين شوت التحويل.",
        { href: "/products", label: "تصفح المنتجات" }
      );
      return;
    }
    if (text.includes("بكام") || text.includes("سعر") || text.includes("أسعار") || text.includes("اسعار") || text.includes("تكلفة")) {
      const matched = findProduct(text, products);
      if (matched) {
        productAnswer(matched);
        return;
      }
      const keys = [
        "متجر-إلكتروني-بطلب-على-واتساب",
        "منيو-ديجيتال-qr-للمطاعم-والكافيهات",
        "بيزنسك-أونلاين-في-48-ساعة",
        "لوجو-وهوية-بصرية",
      ];
      const lines = keys
        .map((s) => bySlug.get(s))
        .filter((p): p is Product => !!p)
        .map((p) => `${p.name}: ${formatPrice(p.price)}`);
      pushBotText(
        lines.length > 0
          ? `دي أسعار أشهر الخدمات عندنا:\n${lines.join("\n")}\nولو عايز ترشيح على حسب نشاطك وميزانيتك، دوس «رشحلي حل».`
          : "كلمنا واتساب وهنبعتلك قائمة الأسعار.",
        { href: "/products", label: "شوف كل الأسعار" }
      );
      return;
    }
    if (text.includes("امتى") || text.includes("مدة") || text.includes("تسليم") || text.includes("هيوصل")) {
      const matched = findProduct(text, products);
      if (matched && matched.delivery_time) {
        pushBotText(`${matched.name} مدة التسليم: ${matched.delivery_time}.`);
        return;
      }
      if (matched) {
        pushBotText(`مدة تسليم ${matched.name} مش مكتوبة — كلمنا واتساب وهنقولك بالظبط.`, {
          href: whatsappLink(whatsappNumber, `أهلاً Pixo، عايز أعرف مدة تسليم ${matched.name}`),
          label: "كلمنا واتساب",
        });
        return;
      }
      pushBotText("مدة التسليم بتختلف حسب الخدمة ومكتوبة على صفحة كل منتج — قولي اسم الخدمة وأنا أقولك مدتها.");
      return;
    }

    const matched = findProduct(text, products);
    if (matched) {
      productAnswer(matched);
      return;
    }

    pushBotText("معلش، مش متأكد من الإجابة على ده بالظبط — كلمنا واتساب وهنرد عليك على طول، وهنبعت معاك سؤالك وسياق كلامنا هنا.", {
      href: whatsappLink(
        whatsappNumber,
        `أهلاً Pixo، عندي سؤال: ${raw.trim().slice(0, 300)}${contextSummary() ? `\n${contextSummary()}` : ""}`
      ),
      label: "كلمنا واتساب",
    });
  }

  /* ---------------------------------------------------------------- */
  /* توجيه أي نص جاي من المستخدم أو من زر سريع                          */
  /* ---------------------------------------------------------------- */

  function matchOption<T extends { label: string; words: string[] }>(
    text: string,
    options: T[]
  ): T | null {
    const clean = text.trim().toLowerCase();
    return (
      options.find((o) => o.label.toLowerCase() === clean) ??
      options.find((o) => o.words.some((w) => clean.includes(w.toLowerCase()))) ??
      null
    );
  }

  function handleText(raw: string) {
    const clean = raw.trim();
    if (!clean || sending) return;
    pushUser(clean);
    setInput("");
    const text = clean.toLowerCase();

    // مراحل تسجيل البيانات: النص هنا اسم أو رقم، مش سؤال
    if (stage === "leadName") {
      if (text.includes("إلغاء") || text.includes("الغاء") || text === "لا") {
        cancelLead();
        return;
      }
      if (clean.length < 2) {
        pushBotText("اكتب اسمك بحرفين على الأقل عشان نعرف نناديك بيه:");
        return;
      }
      setLeadName(clean);
      setStage("leadPhone");
      pushBotText(`تشرفنا يا ${clean}. اكتب رقم موبايلك المصري بصيغة 01xxxxxxxxx عشان نكلمك عليه:`);
      return;
    }
    if (stage === "leadPhone") {
      if (text.includes("إلغاء") || text.includes("الغاء") || text === "لا") {
        cancelLead();
        return;
      }
      if (!isValidMobile(clean)) {
        pushBotText(
          "الرقم ده مش مظبوط. اكتبه بصيغة 01xxxxxxxxx، يعني 11 رقم بيبدأ بـ 010 أو 011 أو 012 أو 015، وتقدر تكتبه بأرقام عربية أو ببادئة +20:"
        );
        return;
      }
      void submitLead(leadName, clean);
      return;
    }
    if (stage === "leadRetry") {
      if (text.includes("حاول") && pendingLead) {
        void submitLead(pendingLead.name, pendingLead.phone);
        return;
      }
      if (text.includes("لا") || text.includes("شكرا") || text.includes("شكراً")) {
        setPendingLead(null);
        setStage("idle");
        pushBotText("تمام، براحتك. تقدر تكلمنا واتساب في أي وقت من الزر اللي تحت.");
        return;
      }
      answerFreeText(clean);
      return;
    }
    if (stage === "consent") {
      if (text.includes("أيوه") || text.includes("ايوه") || text.includes("سجل بياناتي") || text === "تمام") {
        startLeadCapture();
        return;
      }
      if (text.includes("لا") || text.includes("شكرا") || text.includes("شكراً")) {
        declineLead();
        return;
      }
      // سؤال حر أثناء عرض التسجيل: نجاوب ونرجع للوضع العادي من غير تسجيل
      setStage("idle");
      routeIntent(clean);
      return;
    }

    // مراحل الترشيح الموجه: الزر أو كلمة مطابقة، وغير كده سؤال حر
    if (stage === "askType" || stage === "askNeed" || stage === "askBudget") {
      if (text.includes("إلغاء") || text.includes("الغاء") || text.includes("وقف")) {
        cancelGuided();
        return;
      }
      if (stage === "askType") {
        const option = matchOption(clean, BUSINESS_TYPES);
        if (option) return chooseType(option);
      } else if (stage === "askNeed") {
        const option = matchOption(clean, NEEDS);
        if (option) return chooseNeed(option);
      } else {
        const option = matchOption(clean, BUDGETS);
        if (option) return chooseBudget(option);
      }
      answerFreeText(clean);
      pushBotText(
        stage === "askType"
          ? "ولما تبقى جاهز، اختار نوع نشاطك من الأزرار اللي تحت عشان أكمل الترشيح."
          : stage === "askNeed"
            ? "ولما تبقى جاهز، اختار أهم احتياج ليك من الأزرار اللي تحت عشان أكمل الترشيح."
            : "ولما تبقى جاهز، اختار ميزانيتك التقريبية من الأزرار اللي تحت عشان أكمل الترشيح."
      );
      return;
    }

    routeIntent(clean);
  }

  function routeIntent(clean: string) {
    const text = clean.toLowerCase();

    if (text.includes("قارن")) {
      if (text.includes("تسويق")) return showCompare("marketing");
      if (text.includes("مجمعة") || text.includes("باقات") || text.includes("باقة")) {
        return showCompare("bundles");
      }
      setStage("compareChoice");
      pushBotText("تحب تقارن باقات التسويق الشهرية ولا الباقات المجمعة؟");
      return;
    }
    if (stage === "compareChoice") setStage("idle");

    if (
      text.includes("رشحلي") ||
      text.includes("رشح لي") ||
      text.includes("اقترح") ||
      text.includes("عايز حل") ||
      text.includes("مش عارف أبدأ") ||
      text.includes("مش عارف ابدأ") ||
      text.includes("ساعدني أختار") ||
      text.includes("ساعدني اختار")
    ) {
      startGuided();
      return;
    }
    if (text.includes("عرض السعر") || text.includes("السلة") || text.includes("اختياراتي")) {
      showCart();
      return;
    }
    if (
      text.includes("سجل بياناتي") ||
      text.includes("كلمني") ||
      text.includes("اتصل بيا") ||
      text.includes("عايز مكالمة") ||
      text.includes("استشارة")
    ) {
      if (leadDone) {
        pushBotText("بياناتك متسجلة عندنا أصلاً وهنكلمك في أقرب وقت. ولو عايز تبدأ دلوقتي، كلمنا واتساب.", {
          href: whatsappLink(whatsappNumber, whatsappSummary()),
          label: "كلمنا واتساب",
        });
        return;
      }
      offerLead();
      return;
    }

    answerFreeText(clean);
  }

  /* ---------------------------------------------------------------- */
  /* الأزرار السريعة حسب المرحلة                                       */
  /* ---------------------------------------------------------------- */

  function chips(): string[] {
    switch (stage) {
      case "askType":
        return [...BUSINESS_TYPES.map((t) => t.label), "إلغاء"];
      case "askNeed":
        return [...NEEDS.map((n) => n.label), "إلغاء"];
      case "askBudget":
        return [...BUDGETS.map((b) => b.label), "إلغاء"];
      case "compareChoice":
        return ["قارن باقات التسويق", "قارن الباقات المجمعة"];
      case "consent":
        return ["أيوه، سجل بياناتي", "لا، شكراً"];
      case "leadName":
      case "leadPhone":
        return ["إلغاء التسجيل"];
      case "leadRetry":
        return ["حاول تاني", "لا، شكراً"];
      default: {
        const base = [
          "رشحلي حل",
          "قارن باقات التسويق",
          "قارن الباقات المجمعة",
          "الأسعار",
          "اطلب متجر",
          "تتبع طلبي",
          "واتساب",
        ];
        if (cart.length > 0) base.push(`عرض السعر (${cart.length})`);
        if ((cart.length > 0 || recommended.length > 0) && !leadDone) {
          base.push("سجل بياناتي ونكلمك");
        }
        return base;
      }
    }
  }

  const quoteHref = `/quote?items=${cartSlugs.map((s) => encodeURIComponent(s)).join(",")}`;
  const waHref = whatsappLink(whatsappNumber, whatsappSummary());

  function productCard(p: Product, extra?: { why?: string; withinBudget?: boolean }) {
    const inCart = cartSlugs.includes(p.slug);
    const note = priceNote(p, bySlug);
    const renewal = productRenewal(p, bySlug);
    return (
      <div
        key={p.slug}
        className="rounded-2xl border border-line bg-mist p-3 dark:border-white/10 dark:bg-white/5"
      >
        <p className="font-bold leading-snug text-ink dark:text-white">{p.name}</p>
        {extra?.why && (
          <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{extra.why}</p>
        )}
        <p className="mt-2 text-base font-extrabold text-primary dark:text-accent">
          {formatPrice(p.price)}
          {note && <span className="text-xs font-bold text-slate-400"> — {note}</span>}
        </p>
        {renewal.amount > 0 && (
          <p className="mt-0.5 text-xs font-bold text-slate-400">
            التجديد الشهري: {formatPrice(renewal.amount)}
          </p>
        )}
        {extra?.withinBudget !== undefined && selBudget?.max !== null && selBudget !== null && (
          <span
            className={`mt-2 inline-block rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
              extra.withinBudget
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                : "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
            }`}
          >
            {extra.withinBudget ? "داخل ميزانيتك" : "أعلى من ميزانيتك"}
          </span>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => addItem(p.slug)}
            disabled={inCart}
            className="rounded-full bg-primary px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-primary-dark disabled:cursor-default disabled:bg-emerald-600"
          >
            {inCart ? "في عرض السعر" : "ضيف لعرض السعر"}
          </button>
          <Link
            href={`/products/${encodeURIComponent(p.slug)}`}
            onClick={() => setOpen(false)}
            className="rounded-full border border-primary/30 bg-white px-3.5 py-1.5 text-xs font-bold text-primary transition hover:bg-primary hover:text-white dark:bg-white/5 dark:text-accent"
          >
            شوف التفاصيل
          </Link>
        </div>
      </div>
    );
  }

  function compareCard(p: Product) {
    const features = (p.features ?? []).filter(Boolean);
    const shown = features.slice(0, 10);
    return (
      <div key={p.slug} className="rounded-2xl border border-line bg-mist p-3 dark:border-white/10 dark:bg-white/5">
        <p className="font-bold leading-snug text-ink dark:text-white">{p.name}</p>
        <p className="mt-1 text-base font-extrabold text-primary dark:text-accent">
          {formatPrice(p.price)}
          {p.delivery_type === "subscription" && (
            <span className="text-xs font-bold text-slate-400"> شهرياً</span>
          )}
        </p>
        {(() => {
          const renewal = productRenewal(p, bySlug);
          const note = priceNote(p, bySlug);
          return (
            <>
              {note && <p className="mt-0.5 text-xs font-bold text-slate-400">{note}</p>}
              {renewal.amount > 0 && p.delivery_type !== "subscription" && (
                <p className="mt-0.5 text-xs font-bold text-slate-400">
                  التجديد الشهري: {formatPrice(renewal.amount)}
                </p>
              )}
            </>
          );
        })()}
        {shown.length > 0 ? (
          <ul className="mt-2 space-y-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {shown.map((f) => (
              <li key={f} className="flex gap-1.5">
                <span className="font-extrabold text-emerald-600 dark:text-emerald-400" aria-hidden="true">
                  ✓
                </span>
                <span>{f}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {p.short_description || "تفاصيل الباقة موجودة على صفحة المنتج."}
          </p>
        )}
        {features.length > shown.length && (
          <p className="mt-1.5 text-xs font-bold text-slate-400">
            وباقي المزايا موجودة على صفحة المنتج.
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => addItem(p.slug)}
            disabled={cartSlugs.includes(p.slug)}
            className="rounded-full bg-primary px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-primary-dark disabled:cursor-default disabled:bg-emerald-600"
          >
            {cartSlugs.includes(p.slug) ? "في عرض السعر" : "ضيف لعرض السعر"}
          </button>
          <Link
            href={`/products/${encodeURIComponent(p.slug)}`}
            onClick={() => setOpen(false)}
            className="rounded-full border border-primary/30 bg-white px-3.5 py-1.5 text-xs font-bold text-primary transition hover:bg-primary hover:text-white dark:bg-white/5 dark:text-accent"
          >
            شوف التفاصيل
          </Link>
        </div>
      </div>
    );
  }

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
        {!open && cart.length > 0 && (
          <span className="absolute -left-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-emerald-600 px-1 text-xs font-extrabold text-white">
            {cart.length}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed bottom-44 right-4 z-50 flex w-[min(92vw,380px)] flex-col overflow-hidden rounded-[28px] border border-line bg-white shadow-2xl dark:border-white/10 dark:bg-night sm:right-5 md:bottom-24">
          <div className="flex items-center justify-between bg-primary px-5 py-4 text-white">
            <div>
              <p className="font-extrabold">مساعد Pixo</p>
              <p className="text-xs text-white/80">بيرشحلك الحل المناسب بأسعار حقيقية من المتجر</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="إغلاق" className="rounded-full px-2 py-1 text-xl font-bold hover:bg-white/15">
              ✕
            </button>
          </div>

          <div
            ref={listRef}
            aria-live="polite"
            className="flex max-h-[50vh] min-h-64 flex-col gap-2 overflow-y-auto bg-mist p-4 dark:bg-white/5"
          >
            {messages.map((m) => {
              if (m.kind === "products") {
                return (
                  <div key={m.id} className="flex w-full flex-col gap-2 self-end">
                    {m.items.map((r) =>
                      productCard(r.product, { why: r.why, withinBudget: r.withinBudget })
                    )}
                  </div>
                );
              }
              if (m.kind === "compare") {
                return (
                  <div key={m.id} className="flex w-full flex-col gap-2 self-end">
                    {m.slugs
                      .map((s) => bySlug.get(s))
                      .filter((p): p is Product => !!p)
                      .map((p) => compareCard(p))}
                  </div>
                );
              }
              return (
                <div
                  key={m.id}
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    m.from === "user"
                      ? "self-start bg-primary text-white"
                      : "self-end bg-white text-ink shadow-[0_2px_24px_-8px_rgba(20,20,25,0.08)] dark:bg-white/10 dark:text-white"
                  }`}
                >
                  <p className="whitespace-pre-line">{m.text}</p>
                  {m.link &&
                    (m.link.href.startsWith("http") ? (
                      <a
                        href={m.link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-block rounded-full bg-[#25D366] px-3 py-1.5 text-xs font-bold text-white"
                      >
                        {m.link.label} ←
                      </a>
                    ) : (
                      <Link
                        href={m.link.href}
                        onClick={() => setOpen(false)}
                        className="mt-2 inline-block rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-white"
                      >
                        {m.link.label} ←
                      </Link>
                    ))}
                </div>
              );
            })}
            {sending && (
              <div className="max-w-[85%] self-end rounded-2xl bg-white px-4 py-2.5 text-sm text-ink shadow-[0_2px_24px_-8px_rgba(20,20,25,0.08)] dark:bg-white/10 dark:text-white">
                جاري تسجيل بياناتك، لحظة واحدة
              </div>
            )}
          </div>

          {cart.length > 0 && (
            <div className="max-h-[32vh] overflow-y-auto border-t border-line bg-white px-4 py-3 dark:border-white/10 dark:bg-night">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-extrabold text-ink dark:text-white">عرض السعر بتاعك</p>
                <button
                  type="button"
                  onClick={() => setCartSlugs([])}
                  className="text-xs font-bold text-slate-400 transition hover:text-red-600 dark:hover:text-red-400"
                >
                  مسح الكل
                </button>
              </div>
              <ul className="mt-2 space-y-1.5 text-sm">
                {cart.map((p) => {
                  const note = priceNote(p, bySlug);
                  return (
                    <li key={p.slug} className="flex items-start justify-between gap-2 text-slate-600 dark:text-slate-300">
                      <span className="min-w-0">
                        <span className="block truncate font-bold text-ink dark:text-white">{p.name}</span>
                        {note && <span className="block text-xs font-bold text-slate-400">{note}</span>}
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        <span className="font-bold">{formatPrice(p.price)}</span>
                        <button
                          type="button"
                          onClick={() => removeItem(p.slug)}
                          aria-label={`شيل ${p.name} من عرض السعر`}
                          className="rounded-full border border-line px-2 py-0.5 text-xs font-bold text-slate-400 transition hover:border-red-300 hover:text-red-600 dark:border-white/15 dark:hover:text-red-400"
                        >
                          ✕
                        </button>
                      </span>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-2.5 space-y-1 border-t border-line pt-2.5 text-sm dark:border-white/10">
                <p className="flex justify-between font-extrabold text-ink dark:text-white">
                  <span>المستحق الآن</span>
                  <span className="text-primary dark:text-accent">{formatPrice(totals.dueNow)}</span>
                </p>
                {totals.renewalLines.map((line) => (
                  <p key={line.label} className="flex justify-between gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                    <span>{line.label}</span>
                    <span>{formatPrice(line.amount)}</span>
                  </p>
                ))}
                {totals.renewalTotal > 0 && (
                  <p className="flex justify-between font-extrabold text-ink dark:text-white">
                    <span>التجديد الشهري</span>
                    <span>{formatPrice(totals.renewalTotal)}</span>
                  </p>
                )}
                {totals.unknownRenewalNames.length > 0 && (
                  <p className="text-xs font-bold leading-relaxed text-amber-700 dark:text-amber-300">
                    التجديد الشهري لـ {totals.unknownRenewalNames.join(" و")} هنأكدهولك على واتساب
                    قبل ما تدفع أي حاجة.
                  </p>
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link
                  href={quoteHref}
                  onClick={() => setOpen(false)}
                  className="rounded-full bg-deep px-4 py-2 text-xs font-bold text-white shadow-lg shadow-primary/25 transition hover:bg-primary"
                >
                  افتح عرض السعر
                </Link>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-[#25D366] px-4 py-2 text-xs font-bold text-white transition hover:brightness-95"
                >
                  ابعته واتساب
                </a>
                {!leadDone && stage === "idle" && (
                  <button
                    type="button"
                    onClick={offerLead}
                    className="rounded-full border border-primary/30 bg-primary-light px-4 py-2 text-xs font-bold text-primary transition hover:bg-primary hover:text-white dark:bg-primary/15 dark:text-accent"
                  >
                    سجل بياناتي ونكلمك
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2 border-t border-line bg-white px-4 py-3 dark:border-white/10 dark:bg-night">
            {chips().map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={sending}
                onClick={() => handleText(chip)}
                className="rounded-full border border-primary/30 bg-primary-light px-3 py-1.5 text-xs font-bold text-primary transition hover:bg-primary hover:text-white disabled:opacity-50 dark:bg-primary/15 dark:text-accent"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            className="flex gap-2 border-t border-line bg-white p-3 dark:border-white/10 dark:bg-night"
            onSubmit={(e) => {
              e.preventDefault();
              handleText(input);
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={sending}
              type={stage === "leadPhone" ? "tel" : "text"}
              autoComplete={stage === "leadName" ? "name" : stage === "leadPhone" ? "tel" : "off"}
              placeholder={
                sending
                  ? "جاري تسجيل بياناتك"
                  : stage === "leadName"
                    ? "اكتب اسمك هنا"
                    : stage === "leadPhone"
                      ? "01xxxxxxxxx"
                      : "اكتب سؤالك هنا"
              }
              aria-label={
                stage === "leadName" ? "اكتب اسمك" : stage === "leadPhone" ? "اكتب رقم موبايلك" : "اكتب سؤالك"
              }
              className="min-w-0 flex-1 rounded-full border border-line bg-white px-4 py-2.5 text-sm text-ink outline-none focus:border-primary disabled:opacity-50 dark:border-white/15 dark:bg-white/5 dark:text-white"
            />
            <button
              type="submit"
              disabled={sending}
              className="shrink-0 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white transition hover:bg-primary-dark disabled:opacity-50"
            >
              إرسال
            </button>
          </form>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="border-t border-line bg-white px-4 py-2.5 text-center text-xs font-bold text-[#25D366] dark:border-white/10 dark:bg-night"
          >
            أو كلمنا واتساب على {whatsappNumber}
          </a>
        </div>
      )}
    </>
  );
}
