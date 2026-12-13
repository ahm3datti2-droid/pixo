"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { trackPixelCustom } from "@/lib/pixel";
import { formatPrice, whatsappLink } from "@/lib/utils";

/**
 * نماذج متاجر تجريبية — عرض بس، مش متاجر حقيقية.
 * كل الأسعار والمنتجات هنا تجريبية، ومفيش طلبات بتتسجل.
 * رسالة الواتساب بتتعرض كنص جاهز ومكتوب عليها تجريبي،
 * والعميل هو اللي بيختار يبعتها أو لا.
 * الصور مرسومة بـ SVG وتدرجات لونية من الكود، من غير صور خارجية.
 */

type ShapeKind =
  | "shirt" | "dress" | "shoes" | "bag" | "sunglasses"
  | "perfume" | "phone" | "headphones" | "watch"
  | "pillow" | "blanket" | "lamp" | "sofa"
  | "lipstick" | "jar" | "serum" | "brush"
  | "burger" | "pizza" | "drink" | "cake";

interface DemoColor { name: string; hex: string; }

interface DemoProduct {
  id: string;
  name: string;
  price: number;
  category: string;
  shape: ShapeKind;
  from: string;
  to: string;
  desc: string;
  sizes?: string[];
  colors?: DemoColor[];
  badge?: string;
}

interface DemoModel {
  id: string;
  name: string;
  storeName: string;
  tagline: string;
  desc: string;
  from: string;
  to: string;
  categories: string[];
  products: DemoProduct[];
}

const CLOTHING_SIZES = ["S", "M", "L", "XL"];
const SHOE_SIZES = ["41", "42", "43", "44", "45"];
const BED_SIZES = ["مفرد", "مزدوج", "كينج"];
const FOOD_SIZES = ["صغير", "وسط", "كبير"];

const MODELS: DemoModel[] = [
  {
    id: "clothes", name: "متجر ملابس", storeName: "بوتيك الديمو",
    tagline: "ملابس رجالي وحريمي بمقاسات وألوان",
    desc: "نموذج لمتجر ملابس فيه أقسام ومقاسات وألوان لكل منتج، والطلب بيتبعت على واتساب بالمقاس واللون المختارين.",
    from: "#6C4DFF", to: "#00D4F5",
    categories: ["رجالي", "حريمي", "أحذية وإكسسوارات"],
    products: [
      { id: "c1", name: "تيشيرت قطن أساسي", price: 350, category: "رجالي", shape: "shirt", from: "#6C4DFF", to: "#9D7BFF", desc: "قطن مريح للبس اليومي، خامة ثابتة بعد الغسيل.", sizes: CLOTHING_SIZES, colors: [{ name: "أبيض", hex: "#f5f5f7" }, { name: "أسود", hex: "#17171f" }, { name: "كحلي", hex: "#1e3a8a" }], badge: "الأكثر طلباً في النموذج" },
      { id: "c2", name: "قميص كتان صيفي", price: 650, category: "رجالي", shape: "shirt", from: "#0ea5b7", to: "#00D4F5", desc: "كتان خفيف مناسب للحر، قصة مريحة وأكمام طويلة.", sizes: CLOTHING_SIZES, colors: [{ name: "بيج", hex: "#d6c3a3" }, { name: "أبيض", hex: "#f5f5f7" }, { name: "زيتي", hex: "#4d5b3a" }] },
      { id: "c3", name: "فستان سهرة أنيق", price: 1450, category: "حريمي", shape: "dress", from: "#db2777", to: "#f472b6", desc: "فستان بقصة انسيابية وخامة لامعة خفيفة للمناسبات.", sizes: CLOTHING_SIZES, colors: [{ name: "عنابي", hex: "#7f1d3a" }, { name: "أسود", hex: "#17171f" }, { name: "ذهبي", hex: "#c9a227" }] },
      { id: "c4", name: "عباية يومية عملية", price: 890, category: "حريمي", shape: "dress", from: "#334155", to: "#64748b", desc: "خامة عملية مريحة للخروج اليومي، جيوب جانبية.", sizes: CLOTHING_SIZES, colors: [{ name: "أسود", hex: "#17171f" }, { name: "رمادي", hex: "#6b7280" }, { name: "كحلي", hex: "#1e3a8a" }] },
      { id: "c5", name: "سنيكرز رياضي", price: 1200, category: "أحذية وإكسسوارات", shape: "shoes", from: "#f97316", to: "#fbbf24", desc: "نعل مريح للمشي الطويل وخامة تسمح بالتهوية.", sizes: SHOE_SIZES, colors: [{ name: "أبيض", hex: "#f5f5f7" }, { name: "رمادي", hex: "#6b7280" }] },
      { id: "c6", name: "شنطة يد جلد", price: 980, category: "أحذية وإكسسوارات", shape: "bag", from: "#92400e", to: "#d97706", desc: "جلد عملي بحجم مناسب لليومي، حزام كتف قابل للتعديل.", colors: [{ name: "بني", hex: "#7c4a21" }, { name: "أسود", hex: "#17171f" }, { name: "بيج", hex: "#d6c3a3" }] },
      { id: "c7", name: "نظارة شمس عصرية", price: 450, category: "أحذية وإكسسوارات", shape: "sunglasses", from: "#0f172a", to: "#475569", desc: "عدسات تحمي من الشمس وإطار خفيف مريح.", colors: [{ name: "أسود", hex: "#17171f" }, { name: "بني", hex: "#7c4a21" }] },
      { id: "c8", name: "هودي شتوي مبطن", price: 780, category: "رجالي", shape: "shirt", from: "#1d4ed8", to: "#38bdf8", desc: "بطانة دافئة وجيب أمامي، مناسب لأيام الشتاء.", sizes: CLOTHING_SIZES, colors: [{ name: "كحلي", hex: "#1e3a8a" }, { name: "رمادي", hex: "#6b7280" }, { name: "أسود", hex: "#17171f" }] },
    ],
  },
  {
    id: "perfumes", name: "متجر عطور", storeName: "عطور الديمو",
    tagline: "عطور شرقية ومنعشة بأحجام مختلفة",
    desc: "نموذج لمتجر عطور فيه أقسام حسب نوع الرائحة واختيار حجم الزجاجة، والطلب بيتبعت على واتساب بالحجم المختار.",
    from: "#7c2d12", to: "#d97706",
    categories: ["شرقي", "منعش", "عود وبخور"],
    products: [
      { id: "p1", name: "عطر العنبر الملكي", price: 950, category: "شرقي", shape: "perfume", from: "#92400e", to: "#f59e0b", desc: "عنبر ومسك وفانيليا، ثبات عالي ومناسب للسهرات.", sizes: ["50 مل", "100 مل"], badge: "الأكثر طلباً في النموذج" },
      { id: "p2", name: "عطر الورد الطائفي", price: 820, category: "شرقي", shape: "perfume", from: "#be185d", to: "#f472b6", desc: "ورد وعود خفيف برائحة ناعمة تناسب كل يوم.", sizes: ["50 مل", "100 مل"] },
      { id: "p3", name: "عطر نسيم البحر", price: 640, category: "منعش", shape: "perfume", from: "#0369a1", to: "#38bdf8", desc: "حمضيات وملح البحر، انتعاش صيفي خفيف.", sizes: ["50 مل", "100 مل"] },
      { id: "p4", name: "عطر الليمون والنعناع", price: 520, category: "منعش", shape: "perfume", from: "#15803d", to: "#4ade80", desc: "ليمون ونعناع وزنجبيل، بداية يوم نشيطة.", sizes: ["50 مل", "100 مل"] },
      { id: "p5", name: "دهن عود فاخر", price: 1600, category: "عود وبخور", shape: "perfume", from: "#451a03", to: "#92400e", desc: "عود مركز بلمسة عنبر، نقطة واحدة تكفي.", sizes: ["6 مل", "12 مل"] },
      { id: "p6", name: "بخور العود المعطر", price: 430, category: "عود وبخور", shape: "jar", from: "#78350f", to: "#b45309", desc: "قطع بخور معطرة برائحة دافئة للبيت والمجالس.", sizes: ["علبة صغيرة", "علبة كبيرة"] },
      { id: "p7", name: "عطر المسك الأبيض", price: 580, category: "شرقي", shape: "perfume", from: "#94a3b8", to: "#cbd5e1", desc: "مسك نظيف وهادئ، مناسب بعد الشاور ولليومي.", sizes: ["50 مل", "100 مل"] },
      { id: "p8", name: "عطر زهر البرتقال", price: 610, category: "منعش", shape: "perfume", from: "#ea580c", to: "#fdba74", desc: "زهر برتقال وياسمين برائحة مشرقة وخفيفة.", sizes: ["50 مل", "100 مل"] },
    ],
  },
  {
    id: "phones", name: "متجر موبايلات", storeName: "موبايلات الديمو",
    tagline: "موبايلات وسماعات وساعات ذكية",
    desc: "نموذج لمتجر موبايلات وإكسسوارات فيه اختيار مساحة التخزين واللون، والطلب بيتبعت على واتساب بالمواصفات المختارة.",
    from: "#0B0B14", to: "#6C4DFF",
    categories: ["موبايلات", "سماعات", "ساعات وإكسسوارات"],
    products: [
      { id: "m1", name: "موبايل بشاشة كبيرة", price: 14500, category: "موبايلات", shape: "phone", from: "#1e293b", to: "#6C4DFF", desc: "شاشة واسعة وبطارية قوية وكاميرا واضحة لليومي.", sizes: ["128 جيجا", "256 جيجا"], colors: [{ name: "أسود", hex: "#17171f" }, { name: "أزرق", hex: "#2563eb" }], badge: "الأكثر طلباً في النموذج" },
      { id: "m2", name: "موبايل اقتصادي عملي", price: 7200, category: "موبايلات", shape: "phone", from: "#0f766e", to: "#2dd4bf", desc: "أداء ثابت للاستخدام اليومي بسعر مناسب.", sizes: ["64 جيجا", "128 جيجا"], colors: [{ name: "أخضر", hex: "#15803d" }, { name: "رمادي", hex: "#6b7280" }] },
      { id: "m3", name: "سماعات لاسلكية بعزل ضوضاء", price: 1850, category: "سماعات", shape: "headphones", from: "#111827", to: "#4b5563", desc: "عزل ضوضاء وبطارية طويلة وصوت نقي للمكالمات والموسيقى.", colors: [{ name: "أسود", hex: "#17171f" }, { name: "أبيض", hex: "#f5f5f7" }] },
      { id: "m4", name: "سماعات أذن صغيرة", price: 950, category: "سماعات", shape: "headphones", from: "#6C4DFF", to: "#00D4F5", desc: "حجم صغير وثبات مريح، علبة شحن سريعة.", colors: [{ name: "أبيض", hex: "#f5f5f7" }, { name: "أسود", hex: "#17171f" }] },
      { id: "m5", name: "ساعة ذكية رياضية", price: 3200, category: "ساعات وإكسسوارات", shape: "watch", from: "#7c3aed", to: "#db2777", desc: "قياس نشاط ونوم وإشعارات على معصمك طول اليوم.", colors: [{ name: "أسود", hex: "#17171f" }, { name: "وردي", hex: "#ec4899" }, { name: "كحلي", hex: "#1e3a8a" }] },
      { id: "m6", name: "شاحن سريع مع كابل", price: 420, category: "ساعات وإكسسوارات", shape: "phone", from: "#f59e0b", to: "#f97316", desc: "شحن سريع آمن وكابل متين بطول مناسب." },
      { id: "m7", name: "جراب حماية شفاف", price: 220, category: "ساعات وإكسسوارات", shape: "phone", from: "#38bdf8", to: "#a5f3fc", desc: "حماية من الخدوش والصدمات الخفيفة من غير ما يخفي لون الموبايل.", colors: [{ name: "شفاف", hex: "#e5e7eb" }, { name: "أسود", hex: "#17171f" }] },
      { id: "m8", name: "موبايل بكاميرا احترافية", price: 21900, category: "موبايلات", shape: "phone", from: "#581c87", to: "#a855f7", desc: "كاميرا قوية للتصوير الليلي وشاشة سريعة الاستجابة.", sizes: ["256 جيجا", "512 جيجا"], colors: [{ name: "بنفسجي", hex: "#7c3aed" }, { name: "أسود", hex: "#17171f" }] },
    ],
  },
  {
    id: "furnishings", name: "متجر مفروشات", storeName: "مفروشات الديمو",
    tagline: "بطاطين وملايات ومفارش بمقاسات السرير",
    desc: "نموذج لمتجر مفروشات فيه اختيار مقاس السرير واللون لكل منتج، والطلب بيتبعت على واتساب بالمقاس المختار.",
    from: "#9d174d", to: "#f59e0b",
    categories: ["بطاطين", "ملايات ومفارش", "ديكور منزلي"],
    products: [
      { id: "f1", name: "بطانية شتوية ثقيلة", price: 1150, category: "بطاطين", shape: "blanket", from: "#7f1d3a", to: "#db2777", desc: "دفا عالي وخامة ناعمة، مناسبة لأبرد أيام الشتاء.", sizes: BED_SIZES, colors: [{ name: "عنابي", hex: "#7f1d3a" }, { name: "رمادي", hex: "#6b7280" }, { name: "بيج", hex: "#d6c3a3" }], badge: "الأكثر طلباً في النموذج" },
      { id: "f2", name: "بطانية خفيفة للصيف", price: 620, category: "بطاطين", shape: "blanket", from: "#0ea5b7", to: "#67e8f9", desc: "خفيفة ومريحة في التكييف، سهلة الغسيل والتجفيف.", sizes: BED_SIZES, colors: [{ name: "سماوي", hex: "#38bdf8" }, { name: "أبيض", hex: "#f5f5f7" }] },
      { id: "f3", name: "طقم ملايات قطن", price: 890, category: "ملايات ومفارش", shape: "pillow", from: "#6C4DFF", to: "#c4b5fd", desc: "قطن ناعم على الجلد، ملاية وأكياس مخدات متناسقة.", sizes: BED_SIZES, colors: [{ name: "أبيض", hex: "#f5f5f7" }, { name: "لافندر", hex: "#c4b5fd" }, { name: "وردي", hex: "#f9a8d4" }] },
      { id: "f4", name: "مفرش عرايس مطرز", price: 1750, category: "ملايات ومفارش", shape: "pillow", from: "#b45309", to: "#fbbf24", desc: "تطريز أنيق وخامة فاخرة لجهاز العرايس والمناسبات.", sizes: ["مزدوج", "كينج"], colors: [{ name: "أوف وايت", hex: "#f3ead8" }, { name: "ذهبي", hex: "#c9a227" }] },
      { id: "f5", name: "مخدة طبية مريحة", price: 480, category: "ملايات ومفارش", shape: "pillow", from: "#94a3b8", to: "#cbd5e1", desc: "دعم مريح للرقبة والرأس أثناء النوم." },
      { id: "f6", name: "أباجورة مكتب عصرية", price: 730, category: "ديكور منزلي", shape: "lamp", from: "#f59e0b", to: "#fde68a", desc: "إضاءة دافئة قابلة للتوجيه، شكل بسيط يناسب أي ركن." },
      { id: "f7", name: "كنبة صغيرة لغرفة المعيشة", price: 6800, category: "ديكور منزلي", shape: "sofa", from: "#334155", to: "#64748b", desc: "قماش عملي وحشو مريح، مقاس مناسب للمساحات الصغيرة.", colors: [{ name: "رمادي", hex: "#6b7280" }, { name: "كحلي", hex: "#1e3a8a" }, { name: "بيج", hex: "#d6c3a3" }] },
      { id: "f8", name: "لحاف فايبر دافئ", price: 1320, category: "بطاطين", shape: "blanket", from: "#1d4ed8", to: "#60a5fa", desc: "حشو فايبر موزع بالتساوي وغطاء قطني مريح.", sizes: BED_SIZES, colors: [{ name: "أزرق", hex: "#2563eb" }, { name: "أبيض", hex: "#f5f5f7" }] },
    ],
  },
  {
    id: "beauty", name: "متجر تجميل", storeName: "تجميل الديمو",
    tagline: "مكياج وعناية بالبشرة والشعر",
    desc: "نموذج لمتجر تجميل فيه درجات ألوان للمكياج وأقسام للعناية، والطلب بيتبعت على واتساب بالدرجة المختارة.",
    from: "#db2777", to: "#f9a8d4",
    categories: ["مكياج", "عناية بالبشرة", "عناية بالشعر"],
    products: [
      { id: "b1", name: "أحمر شفاه ثابت", price: 320, category: "مكياج", shape: "lipstick", from: "#be123c", to: "#fb7185", desc: "لون غني وثبات طويل من غير ما ينشف الشفايف.", colors: [{ name: "أحمر", hex: "#dc2626" }, { name: "وردي", hex: "#ec4899" }, { name: "نود", hex: "#c89b7b" }], badge: "الأكثر طلباً في النموذج" },
      { id: "b2", name: "كريم أساس خفيف", price: 540, category: "مكياج", shape: "jar", from: "#d6a05a", to: "#f3d5a8", desc: "تغطية طبيعية خفيفة تناسب الاستخدام اليومي.", colors: [{ name: "فاتح", hex: "#f3d5a8" }, { name: "متوسط", hex: "#d6a05a" }, { name: "قمحي", hex: "#a9743f" }] },
      { id: "b3", name: "ماسكارا مكثفة", price: 290, category: "مكياج", shape: "brush", from: "#17171f", to: "#4b5563", desc: "كثافة وطول واضحين من غير تكتل." },
      { id: "b4", name: "سيروم فيتامين سي", price: 680, category: "عناية بالبشرة", shape: "serum", from: "#f97316", to: "#fdba74", desc: "يساعد على إشراق البشرة وتوحيد لونها مع الاستخدام المنتظم.", sizes: ["30 مل", "50 مل"] },
      { id: "b5", name: "كريم ترطيب يومي", price: 410, category: "عناية بالبشرة", shape: "jar", from: "#0ea5b7", to: "#a5f3fc", desc: "ترطيب خفيف سريع الامتصاص للبشرة العادية والمختلطة." },
      { id: "b6", name: "غسول وجه لطيف", price: 260, category: "عناية بالبشرة", shape: "serum", from: "#38bdf8", to: "#bae6fd", desc: "ينظف بلطف من غير ما يسبب جفاف أو شد." },
      { id: "b7", name: "زيت أرجان للشعر", price: 460, category: "عناية بالشعر", shape: "serum", from: "#b45309", to: "#fbbf24", desc: "لمعان ونعومة وتقليل هيشان، نقاط قليلة على الأطراف.", sizes: ["50 مل", "100 مل"] },
      { id: "b8", name: "ماسك ترميم الشعر", price: 390, category: "عناية بالشعر", shape: "jar", from: "#7c3aed", to: "#c4b5fd", desc: "ترطيب عميق للشعر الجاف والتالف مرة أسبوعياً." },
    ],
  },
  {
    id: "menu", name: "منيو مطعم", storeName: "مطعم الديمو",
    tagline: "منيو ديجيتال بأقسام وأحجام وأسعار",
    desc: "نموذج لمنيو مطعم ديجيتال فيه أقسام وأحجام للأصناف، والطلب بيتبعت على واتساب جاهز بالمقاس والكمية.",
    from: "#b45309", to: "#ef4444",
    categories: ["مشويات", "بيتزا", "مشروبات وحلو"],
    products: [
      { id: "r1", name: "كفتة مشوية على الفحم", price: 240, category: "مشويات", shape: "burger", from: "#92400e", to: "#f97316", desc: "كفتة بلدي مشوية على الفحم مع عيش وسلطة وطحينة.", sizes: FOOD_SIZES, badge: "الأكثر طلباً في النموذج" },
      { id: "r2", name: "فراخ مشوية متبلة", price: 280, category: "مشويات", shape: "burger", from: "#b45309", to: "#fbbf24", desc: "تتبيلة خاصة وشوي على الفحم، بتتقدم مع أرز وسلطة.", sizes: FOOD_SIZES },
      { id: "r3", name: "بيتزا مارجريتا", price: 170, category: "بيتزا", shape: "pizza", from: "#dc2626", to: "#f59e0b", desc: "صلصة طماطم وجبنة موزاريلا وريحان طازج.", sizes: FOOD_SIZES },
      { id: "r4", name: "بيتزا فراخ باربكيو", price: 230, category: "بيتزا", shape: "pizza", from: "#9a3412", to: "#fb923c", desc: "قطع فراخ وصوص باربكيو وجبنة موزاريلا.", sizes: FOOD_SIZES },
      { id: "r5", name: "برجر لحم كلاسيك", price: 190, category: "مشويات", shape: "burger", from: "#78350f", to: "#d97706", desc: "قطعة لحم مشوية وخس وطماطم وصوص خاص، مع بطاطس.", sizes: ["سنجل", "دبل"] },
      { id: "r6", name: "عصير مانجو فريش", price: 70, category: "مشروبات وحلو", shape: "drink", from: "#f59e0b", to: "#fde68a", desc: "مانجو طبيعي يتعمل طازج عند الطلب.", sizes: FOOD_SIZES },
      { id: "r7", name: "ميلك شيك شوكولاتة", price: 95, category: "مشروبات وحلو", shape: "drink", from: "#451a03", to: "#92400e", desc: "آيس كريم وصوص شوكولاتة غني.", sizes: FOOD_SIZES },
      { id: "r8", name: "تشيز كيك فراولة", price: 110, category: "مشروبات وحلو", shape: "cake", from: "#db2777", to: "#f9a8d4", desc: "قاعدة بسكويت وكريمة جبن وصوص فراولة.", sizes: ["قطعة", "كاملة"] },
    ],
  },
];

/** رسم المنتج بـ SVG أبيض على تدرج لوني — من غير أي صور خارجية */
function ShapeArt({ shape }: { shape: ShapeKind }) {
  const common = { fill: "rgba(255,255,255,0.92)" } as const;
  const accent = { fill: "rgba(255,255,255,0.45)" } as const;
  switch (shape) {
    case "shirt":
      return <path {...common} d="M36 20 18 30l7 17 8-4v39h34V43l8 4 7-17-18-10q-14 11-28 0Z" />;
    case "dress":
      return <path {...common} d="M40 14l6 20-9 50h26l-9-50 6-20-6-2q-4 7-8 0l-6 2Z" />;
    case "shoes":
      return (
        <>
          <path {...common} d="M12 66q0-12 15-16l19-12q6 12 20 16l17 6q5 2 5 7v3H12v-4Z" />
          <rect x="12" y="74" width="76" height="6" rx="3" {...accent} />
        </>
      );
    case "bag":
      return (
        <>
          <path d="M38 40v-7a12 12 0 0 1 24 0v7" fill="none" stroke="rgba(255,255,255,0.92)" strokeWidth="6" />
          <rect x="26" y="40" width="48" height="44" rx="7" {...common} />
          <rect x="26" y="54" width="48" height="6" {...accent} />
        </>
      );
    case "sunglasses":
      return (
        <>
          <rect x="12" y="40" width="32" height="24" rx="10" {...common} />
          <rect x="56" y="40" width="32" height="24" rx="10" {...common} />
          <rect x="42" y="46" width="16" height="6" rx="3" {...common} />
        </>
      );
    case "perfume":
      return (
        <>
          <rect x="41" y="14" width="18" height="14" rx="3" {...accent} />
          <rect x="45" y="28" width="10" height="10" {...common} />
          <rect x="34" y="38" width="32" height="48" rx="7" {...common} />
          <circle cx="50" cy="62" r="9" {...accent} />
        </>
      );
    case "phone":
      return (
        <>
          <rect x="33" y="10" width="34" height="80" rx="8" {...common} />
          <rect x="38" y="18" width="24" height="58" rx="4" {...accent} />
          <circle cx="50" cy="83" r="3" {...accent} />
        </>
      );
    case "headphones":
      return (
        <>
          <path d="M24 66V50a26 26 0 0 1 52 0v16" fill="none" stroke="rgba(255,255,255,0.92)" strokeWidth="8" strokeLinecap="round" />
          <rect x="15" y="58" width="17" height="28" rx="8" {...common} />
          <rect x="68" y="58" width="17" height="28" rx="8" {...common} />
        </>
      );
    case "watch":
      return (
        <>
          <rect x="41" y="8" width="18" height="84" rx="8" {...accent} />
          <circle cx="50" cy="50" r="21" {...common} />
          <path d="M50 38v12l9 6" fill="none" stroke="rgba(11,11,20,0.55)" strokeWidth="5" strokeLinecap="round" />
        </>
      );
    case "pillow":
      return (
        <>
          <rect x="15" y="28" width="70" height="46" rx="16" {...common} />
          <rect x="24" y="37" width="52" height="28" rx="11" fill="none" stroke="rgba(11,11,20,0.25)" strokeWidth="3" strokeDasharray="6 5" />
        </>
      );
    case "blanket":
      return (
        <>
          <rect x="17" y="30" width="66" height="46" rx="9" {...common} />
          <rect x="17" y="44" width="66" height="7" {...accent} />
          <rect x="17" y="59" width="66" height="7" {...accent} />
        </>
      );
    case "lamp":
      return (
        <>
          <path {...common} d="M34 16h32l9 30H25l9-30Z" />
          <rect x="47" y="46" width="6" height="30" {...common} />
          <rect x="33" y="76" width="34" height="7" rx="3.5" {...common} />
        </>
      );
    case "sofa":
      return (
        <>
          <rect x="20" y="34" width="60" height="30" rx="10" {...accent} />
          <rect x="12" y="52" width="76" height="24" rx="10" {...common} />
          <rect x="20" y="78" width="8" height="9" {...common} />
          <rect x="72" y="78" width="8" height="9" {...common} />
        </>
      );
    case "lipstick":
      return (
        <>
          <path {...common} d="M42 46V24q8-9 16-6v28H42Z" />
          <rect x="39" y="46" width="22" height="10" {...accent} />
          <rect x="37" y="56" width="26" height="32" rx="4" {...common} />
        </>
      );
    case "jar":
      return (
        <>
          <rect x="29" y="32" width="42" height="12" rx="5" {...accent} />
          <rect x="26" y="44" width="48" height="42" rx="10" {...common} />
          <rect x="36" y="58" width="28" height="6" rx="3" {...accent} />
        </>
      );
    case "serum":
      return (
        <>
          <rect x="44" y="12" width="12" height="16" rx="4" {...accent} />
          <rect x="47" y="28" width="6" height="12" {...common} />
          <rect x="35" y="40" width="30" height="48" rx="8" {...common} />
          <circle cx="50" cy="64" r="7" {...accent} />
        </>
      );
    case "brush":
      return (
        <>
          <rect x="45" y="12" width="10" height="30" rx="5" {...common} />
          <rect x="42" y="42" width="16" height="46" rx="6" {...accent} />
        </>
      );
    case "burger":
      return (
        <>
          <path {...common} d="M18 46a32 20 0 0 1 64 0H18Z" />
          <rect x="15" y="52" width="70" height="8" rx="4" {...accent} />
          <rect x="18" y="64" width="64" height="9" rx="4.5" {...common} />
          <path {...common} d="M20 78h60a8 8 0 0 1-8 8H28a8 8 0 0 1-8-8Z" />
        </>
      );
    case "pizza":
      return (
        <>
          <path {...common} d="M14 24h72L50 88 14 24Z" />
          <circle cx="38" cy="40" r="6" {...accent} />
          <circle cx="60" cy="44" r="6" {...accent} />
          <circle cx="50" cy="62" r="6" {...accent} />
        </>
      );
    case "drink":
      return (
        <>
          <path d="M58 12 48 36" stroke="rgba(255,255,255,0.92)" strokeWidth="7" strokeLinecap="round" />
          <path {...common} d="M30 34h40l-5 54H35l-5-54Z" />
          <rect x="27" y="28" width="46" height="8" rx="4" {...accent} />
        </>
      );
    case "cake":
      return (
        <>
          <rect x="47" y="14" width="6" height="18" rx="3" {...accent} />
          <circle cx="50" cy="11" r="5" {...common} />
          <rect x="24" y="36" width="52" height="20" rx="6" {...accent} />
          <rect x="17" y="56" width="66" height="26" rx="7" {...common} />
        </>
      );
  }
}

function ProductVisual({ product, className = "h-36" }: { product: DemoProduct; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={{ background: `linear-gradient(140deg, ${product.from}, ${product.to})` }}
    >
      <span className="absolute -top-8 -start-8 h-28 w-28 rounded-full bg-white/15" />
      <span className="absolute -bottom-10 -end-6 h-32 w-32 rounded-full bg-black/10" />
      <svg viewBox="0 0 100 100" className="relative h-24 w-24 drop-shadow-lg">
        <ShapeArt shape={product.shape} />
      </svg>
    </div>
  );
}

interface CartItem {
  key: string;
  product: DemoProduct;
  variant: string;
  qty: number;
}

type SortKey = "featured" | "price-asc" | "price-desc";

export default function DemoStore({
  whatsappNumber,
  initialModel,
}: {
  whatsappNumber: string;
  initialModel?: string;
}) {
  const [activeModelId, setActiveModelId] = useState<string | null>(
    initialModel && MODELS.some((m) => m.id === initialModel) ? initialModel : null
  );
  const [category, setCategory] = useState<string>("الكل");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("featured");
  const [carts, setCarts] = useState<Record<string, CartItem[]>>({});
  const [selected, setSelected] = useState<DemoProduct | null>(null);
  const [selSize, setSelSize] = useState("");
  const [selColor, setSelColor] = useState("");
  const [selQty, setSelQty] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [copied, setCopied] = useState(false);

  const model = MODELS.find((m) => m.id === activeModelId) ?? null;
  const cart = model ? carts[model.id] ?? [] : [];
  const total = cart.reduce((sum, i) => sum + i.product.price * i.qty, 0);
  const count = cart.reduce((sum, i) => sum + i.qty, 0);

  // حدث ViewDemo عند فتح صفحة الديمو وكل نموذج
  const lastViewed = useRef<string | null>(null);
  useEffect(() => {
    const key = activeModelId ?? "hub";
    if (lastViewed.current === key) return;
    lastViewed.current = key;
    trackPixelCustom("ViewDemo", { model: key });
  }, [activeModelId]);

  // إغلاق نافذة المنتج بزر Escape
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  const visibleProducts = useMemo(() => {
    if (!model) return [];
    const q = query.trim();
    const list = model.products.filter((p) => {
      if (category !== "الكل" && p.category !== category) return false;
      if (q && !`${p.name} ${p.category} ${p.desc}`.includes(q)) return false;
      return true;
    });
    if (sort === "price-asc") return [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [model, category, query, sort]);

  function openModel(id: string) {
    setActiveModelId(id);
    setCategory("الكل");
    setQuery("");
    setSort("featured");
    setShowPreview(false);
  }

  function openProduct(product: DemoProduct) {
    setSelected(product);
    setSelSize(product.sizes?.[0] ?? "");
    setSelColor(product.colors?.[0]?.name ?? "");
    setSelQty(1);
  }

  function addToCart(product: DemoProduct, variant: string, qty: number) {
    if (!model) return;
    const key = `${product.id}|${variant}`;
    setCarts((prev) => {
      const items = prev[model.id] ?? [];
      const existing = items.find((i) => i.key === key);
      const next = existing
        ? items.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i))
        : [...items, { key, product, variant, qty }];
      return { ...prev, [model.id]: next };
    });
    setShowPreview(false);
  }

  function setItemQty(key: string, qty: number) {
    if (!model) return;
    setCarts((prev) => ({
      ...prev,
      [model.id]: (prev[model.id] ?? [])
        .map((i) => (i.key === key ? { ...i, qty } : i))
        .filter((i) => i.qty > 0),
    }));
  }

  const orderMessage =
    model && cart.length > 0
      ? [
          `طلب تجريبي من نموذج ${model.storeName} على موقع Pixo:`,
          ...cart.map(
            (i) =>
              `- ${i.product.name}${i.variant ? ` (${i.variant})` : ""} × ${i.qty} = ${formatPrice(i.product.price * i.qty)}`
          ),
          `الإجمالي التجريبي: ${formatPrice(total)}`,
          ...(name.trim() ? [`الاسم: ${name.trim()}`] : []),
          ...(phone.trim() ? [`الموبايل: ${phone.trim()}`] : []),
        ].join("\n")
      : "";

  function copyMessage() {
    navigator.clipboard?.writeText(orderMessage).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  /* ------------------------- مركز النماذج ------------------------- */
  if (!model) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {MODELS.map((m) => (
          <article
            key={m.id}
            className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-sm dark:border-white/10 dark:bg-white/5"
          >
            <div
              aria-hidden="true"
              className="relative flex h-40 items-center justify-center gap-2 overflow-hidden"
              style={{ background: `linear-gradient(140deg, ${m.from}, ${m.to})` }}
            >
              <span className="absolute -top-10 -start-10 h-32 w-32 rounded-full bg-white/15" />
              <span className="absolute -bottom-12 -end-8 h-36 w-36 rounded-full bg-black/10" />
              {m.products.slice(0, 3).map((p) => (
                <svg key={p.id} viewBox="0 0 100 100" className="relative h-24 w-24 drop-shadow-lg">
                  <ShapeArt shape={p.shape} />
                </svg>
              ))}
            </div>
            <div className="flex flex-1 flex-col p-5">
              <p className="text-xs font-bold text-amber-600 dark:text-amber-300">نموذج تجريبي</p>
              <h3 className="mt-1 font-heading text-2xl font-extrabold text-ink dark:text-white">{m.name}</h3>
              <p className="mt-1 font-semibold text-primary dark:text-accent">{m.tagline}</p>
              <p className="mt-2 text-sm leading-relaxed text-secondary dark:text-slate-300">{m.desc}</p>
              <div className="mb-5 mt-4 flex flex-wrap gap-1.5">
                {m.categories.map((c) => (
                  <span key={c} className="rounded-full bg-primary-light px-2.5 py-1 text-xs font-bold text-primary dark:bg-primary/20 dark:text-accent">
                    {c}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => openModel(m.id)}
                className="mt-auto w-full rounded-full bg-primary py-3 font-extrabold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark"
              >
                افتح النموذج وجرّب الطلب
              </button>
            </div>
          </article>
        ))}
      </div>
    );
  }

  /* ------------------------- نموذج متجر واحد ------------------------- */
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setActiveModelId(null)}
          className="rounded-full border border-line bg-white px-5 py-2.5 text-sm font-bold text-ink transition hover:border-primary hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-white"
        >
          كل النماذج التجريبية
        </button>
        <div className="flex flex-wrap gap-2">
          {MODELS.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={m.id === model.id}
              onClick={() => openModel(m.id)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                m.id === model.id
                  ? "bg-primary text-white shadow-md shadow-primary/30"
                  : "border border-line bg-white text-ink hover:border-primary hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-white"
              }`}
            >
              {m.name}
            </button>
          ))}
        </div>
      </div>

      <div
        className="relative mt-6 overflow-hidden rounded-[2rem] p-7 text-white sm:p-10"
        style={{ background: `linear-gradient(135deg, ${model.from}, ${model.to})` }}
      >
        <span aria-hidden="true" className="absolute -top-16 -end-10 h-48 w-48 rounded-full bg-white/15" />
        <span aria-hidden="true" className="absolute -bottom-20 start-1/3 h-48 w-48 rounded-full bg-black/10" />
        <div className="relative">
          <p className="inline-block rounded-full bg-black/25 px-3.5 py-1 text-xs font-bold">
            نموذج تجريبي — مش متجر حقيقي والأسعار للعرض بس
          </p>
          <h2 className="mt-4 font-heading text-3xl font-extrabold text-white sm:text-4xl">{model.storeName}</h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-white/90">{model.desc}</p>
        </div>
      </div>

      {/* بحث وفلترة وترتيب */}
      <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="relative flex-1">
          <span className="sr-only">ابحث في منتجات النموذج</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن منتج في النموذج"
            className="w-full rounded-full border border-line bg-white py-3 pe-4 ps-12 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-white/15 dark:bg-white/5 dark:text-white"
          />
        </label>
        <label className="flex items-center gap-2 text-sm font-bold text-ink dark:text-white">
          الترتيب
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="rounded-full border border-line bg-white px-4 py-3 text-sm font-semibold text-ink outline-none focus:border-primary dark:border-white/15 dark:bg-white/5 dark:text-white"
          >
            <option value="featured">الافتراضي</option>
            <option value="price-asc">السعر من الأقل</option>
            <option value="price-desc">السعر من الأعلى</option>
          </select>
        </label>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="أقسام النموذج">
        {["الكل", ...model.categories].map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
            className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${
              category === c
                ? "bg-night text-white dark:bg-white dark:text-night"
                : "border border-line bg-white text-ink hover:border-primary hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-white"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* المنتجات */}
      {visibleProducts.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-line bg-white p-10 text-center dark:border-white/15 dark:bg-white/5">
          <p className="font-heading text-lg font-extrabold text-ink dark:text-white">مفيش منتجات مطابقة لبحثك</p>
          <p className="mt-2 text-sm text-secondary dark:text-slate-400">جرّب كلمة تانية أو اختار قسم مختلف.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("الكل");
            }}
            className="mt-5 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-white transition hover:bg-primary-dark"
          >
            عرض كل المنتجات
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visibleProducts.map((product) => (
            <article
              key={product.id}
              className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-sm dark:border-white/10 dark:bg-white/5"
            >
              <button type="button" onClick={() => openProduct(product)} className="block text-start" aria-label={`تفاصيل ${product.name}`}>
                <ProductVisual product={product} />
              </button>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs font-bold text-primary dark:text-accent">{product.category}</p>
                <h3 className="mt-1 font-heading text-lg font-extrabold leading-snug text-ink dark:text-white">
                  {product.name}
                </h3>
                {product.badge && (
                  <p className="mt-1.5 w-fit rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-500/15 dark:text-amber-200">
                    {product.badge}
                  </p>
                )}
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-secondary dark:text-slate-300">
                  {product.desc}
                </p>
                <p className="mt-3 text-lg font-extrabold text-primary dark:text-accent">
                  {formatPrice(product.price)}{" "}
                  <span className="text-xs font-bold text-slate-400">سعر تجريبي</span>
                </p>
                <div className="mt-auto flex gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => openProduct(product)}
                    className="flex-1 rounded-full border border-line py-2.5 text-sm font-bold text-ink transition hover:border-primary hover:text-primary dark:border-white/15 dark:text-white"
                  >
                    التفاصيل
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      addToCart(
                        product,
                        [product.sizes?.[0], product.colors?.[0]?.name].filter(Boolean).join(" — "),
                        1
                      )
                    }
                    className="flex-1 rounded-full bg-primary py-2.5 text-sm font-extrabold text-white shadow-md shadow-primary/25 transition hover:bg-primary-dark"
                  >
                    أضف للسلة
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* السلة ومعاينة طلب الواتساب */}
      <section className="mt-10 rounded-3xl border border-line bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5 sm:p-8">
        <h3 className="font-heading text-xl font-extrabold text-ink dark:text-white">
          سلة النموذج التجريبي ({count})
        </h3>
        {cart.length === 0 ? (
          <p className="mt-2 leading-relaxed text-secondary dark:text-slate-400">
            السلة فاضية — ضيف منتج من اللي فوق وجرّب إتمام الطلب، هتشوف رسالة الواتساب اللي هتوصلك في متجرك الحقيقي.
          </p>
        ) : (
          <>
            <ul className="mt-5 space-y-3">
              {cart.map((item) => (
                <li key={item.key} className="flex flex-wrap items-center gap-3 rounded-2xl bg-mist p-4 dark:bg-white/5">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-ink dark:text-white">{item.product.name}</p>
                    {item.variant && <p className="text-sm text-secondary dark:text-slate-400">{item.variant}</p>}
                    <p className="text-sm font-semibold text-primary dark:text-accent">
                      {formatPrice(item.product.price)} للقطعة — سعر تجريبي
                    </p>
                  </div>
                  <div className="flex items-center gap-2 rounded-full border border-line bg-white px-1.5 py-1 dark:border-white/15 dark:bg-white/5">
                    <button
                      type="button"
                      aria-label={`زيادة كمية ${item.product.name}`}
                      onClick={() => setItemQty(item.key, item.qty + 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-lg font-bold text-white"
                    >
                      +
                    </button>
                    <span className="min-w-6 text-center font-extrabold text-ink dark:text-white">{item.qty}</span>
                    <button
                      type="button"
                      aria-label={`تقليل كمية ${item.product.name}`}
                      onClick={() => setItemQty(item.key, item.qty - 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-lg font-bold text-ink dark:bg-white/10 dark:text-white"
                    >
                      −
                    </button>
                  </div>
                  <p className="w-28 text-end font-extrabold text-ink dark:text-white">
                    {formatPrice(item.product.price * item.qty)}
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-5 flex justify-between border-t border-line pt-4 font-heading text-lg font-extrabold text-ink dark:border-white/10 dark:text-white">
              <span>الإجمالي التجريبي</span>
              <span>{formatPrice(total)}</span>
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="اسمك (اختياري — بيظهر في نص الرسالة بس)"
                className="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm text-ink outline-none focus:border-primary dark:border-white/15 dark:bg-white/5 dark:text-white"
              />
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="موبايلك (اختياري — بيظهر في نص الرسالة بس)"
                inputMode="tel"
                dir="ltr"
                style={{ textAlign: "right" }}
                className="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm text-ink outline-none focus:border-primary dark:border-white/15 dark:bg-white/5 dark:text-white"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowPreview(true)}
              className="mt-5 w-full rounded-full bg-primary py-3.5 font-extrabold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark"
            >
              إتمام الطلب التجريبي ومعاينة رسالة الواتساب
            </button>

            {showPreview && (
              <div className="mt-6 rounded-3xl bg-emerald-50 p-5 dark:bg-emerald-500/10 sm:p-6">
                <p className="font-extrabold text-emerald-700 dark:text-emerald-300">
                  دي رسالة الواتساب اللي كانت هتتبعت لو ده متجرك الحقيقي:
                </p>
                <pre dir="rtl" className="mt-3 whitespace-pre-wrap rounded-2xl bg-white p-4 text-sm leading-relaxed text-ink dark:bg-night dark:text-white">
                  {orderMessage}
                </pre>
                <p className="mt-3 text-sm font-bold text-amber-700 dark:text-amber-300">
                  الطلب ده تجريبي — مفيش طلب حقيقي اتسجل، والرسالة مكتوب عليها تجريبي.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a
                    href={whatsappLink(whatsappNumber, orderMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-[#25D366] px-6 py-3 font-extrabold text-white shadow-md shadow-green-500/25 transition hover:brightness-95"
                  >
                    ابعت الطلب التجريبي على واتساب
                  </a>
                  <button
                    type="button"
                    onClick={copyMessage}
                    className="rounded-full bg-night px-6 py-3 font-bold text-white transition hover:opacity-90 dark:bg-white dark:text-night"
                  >
                    {copied ? "تم نسخ نص الرسالة" : "نسخ نص الرسالة"}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* دعوة لطلب متجر مشابه */}
      <section className="mt-10 overflow-hidden rounded-[2rem] bg-gradient-to-l from-primary to-[#2b1a7a] p-8 text-center text-white sm:p-12">
        <h3 className="font-heading text-2xl font-extrabold text-white sm:text-3xl">
          عايز {model.id === "menu" ? "منيو" : "متجر"} زي ده لنشاطك؟
        </h3>
        <p className="mx-auto mt-3 max-w-xl leading-relaxed text-white/85">
          بنجهّزه بمنتجاتك وأسعارك وألوان علامتك، وطلبات عملائك توصلك جاهزة على واتساب.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/store-offer" className="rounded-full bg-accent px-8 py-3.5 font-extrabold text-night transition hover:brightness-95">
            اطلب متجر زي ده
          </Link>
          {model.id === "menu" && (
            <Link href="/demo/menu" className="rounded-full bg-white px-8 py-3.5 font-bold text-primary transition hover:bg-white/90">
              افتح المنيو التجريبي الكامل
            </Link>
          )}
          <Link href="/consultation" className="rounded-full border border-white/40 px-8 py-3.5 font-bold text-white transition hover:border-accent hover:text-accent">
            اطلب استشارة مجانية
          </Link>
        </div>
      </section>

      {/* نافذة تفاصيل المنتج */}
      {selected && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-night/70 p-3 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label={`تفاصيل ${selected.name}`}
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[2rem] bg-white shadow-2xl dark:bg-night"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <ProductVisual product={selected} className="h-52" />
              <button
                type="button"
                aria-label="إغلاق تفاصيل المنتج"
                onClick={() => setSelected(null)}
                className="absolute end-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-night/60 text-white transition hover:bg-night/80"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className="h-5 w-5" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 sm:p-7">
              <p className="text-xs font-bold text-primary dark:text-accent">
                {selected.category} — نموذج تجريبي
              </p>
              <h3 className="mt-1 font-heading text-2xl font-extrabold text-ink dark:text-white">{selected.name}</h3>
              <p className="mt-2 leading-relaxed text-secondary dark:text-slate-300">{selected.desc}</p>
              <p className="mt-4 text-2xl font-extrabold text-primary dark:text-accent">
                {formatPrice(selected.price)}{" "}
                <span className="text-sm font-bold text-slate-400">سعر تجريبي</span>
              </p>

              {selected.sizes && selected.sizes.length > 0 && (
                <div className="mt-6">
                  <p className="text-sm font-bold text-ink dark:text-white">
                    {model.id === "menu" || model.id === "perfumes" || model.id === "beauty" ? "الحجم" : "المقاس"}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {selected.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        aria-pressed={selSize === size}
                        onClick={() => setSelSize(size)}
                        className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${
                          selSize === size
                            ? "bg-primary text-white shadow-md shadow-primary/30"
                            : "border border-line text-ink hover:border-primary hover:text-primary dark:border-white/15 dark:text-white"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {selected.colors && selected.colors.length > 0 && (
                <div className="mt-6">
                  <p className="text-sm font-bold text-ink dark:text-white">
                    اللون: <span className="text-primary dark:text-accent">{selColor}</span>
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2.5">
                    {selected.colors.map((color) => (
                      <button
                        key={color.name}
                        type="button"
                        aria-label={`اختيار لون ${color.name}`}
                        aria-pressed={selColor === color.name}
                        onClick={() => setSelColor(color.name)}
                        className={`h-11 w-11 rounded-full border-2 transition ${
                          selColor === color.name
                            ? "border-primary ring-2 ring-primary/30"
                            : "border-line dark:border-white/20"
                        }`}
                        style={{ backgroundColor: color.hex }}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-7 flex items-center gap-3">
                <div className="flex items-center gap-2 rounded-full border border-line px-1.5 py-1 dark:border-white/15">
                  <button
                    type="button"
                    aria-label="زيادة الكمية"
                    onClick={() => setSelQty((q) => q + 1)}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-lg font-bold text-white"
                  >
                    +
                  </button>
                  <span className="min-w-7 text-center font-extrabold text-ink dark:text-white">{selQty}</span>
                  <button
                    type="button"
                    aria-label="تقليل الكمية"
                    onClick={() => setSelQty((q) => Math.max(1, q - 1))}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-lg font-bold text-ink dark:bg-white/10 dark:text-white"
                  >
                    −
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    addToCart(selected, [selSize, selColor].filter(Boolean).join(" — "), selQty);
                    setSelected(null);
                  }}
                  className="flex-1 rounded-full bg-primary py-3.5 font-extrabold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark"
                >
                  أضف للسلة — {formatPrice(selected.price * selQty)}
                </button>
              </div>
              <p className="mt-3 text-center text-xs font-semibold text-amber-600 dark:text-amber-300">
                منتج تجريبي للعرض بس — مفيش طلب حقيقي بيتنفذ من النموذج ده.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
