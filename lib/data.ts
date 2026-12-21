import { unstable_cache } from "next/cache";
import { getPublicClient } from "./supabase";

/** وسوم كاش البيانات العامة — الأدمن بيبطلها فورا عند التعديل (revalidateTag) */
export const CACHE_TAGS = { catalog: "catalog", portfolio: "portfolio", testimonials: "testimonials", settings: "settings" } as const;
export const PUBLIC_REVALIDATE = 300;
import type { Category, PortfolioItem, Product, ProductDetailsContent, Testimonial } from "./types";

/* ------------------------------------------------------------------ */
/* البيانات الافتراضية: الموقع بيشتغل بيها لما Supabase مش متصل،      */
/* وبتتطابق مع supabase/seed.sql                                     */
/* ------------------------------------------------------------------ */

export const FALLBACK_CATEGORIES: Category[] = [
  { id: "cat-systems", name: "أنظمة ومواقع جاهزة", slug: "أنظمة-ومواقع-جاهزة", sort_order: 1 },
  { id: "cat-marketing", name: "باقات تسويق", slug: "باقات-تسويق", sort_order: 2 },
  { id: "cat-design", name: "تصميم وموشن جرافيك", slug: "تصميم-وموشن-جرافيك", sort_order: 3 },
  { id: "cat-templates", name: "قوالب للتحميل", slug: "قوالب-للتحميل", sort_order: 4 },
  { id: "cat-subscriptions", name: "اشتراكات شهرية", slug: "اشتراكات-شهرية", sort_order: 5 },
  { id: "cat-engagement", name: "زوّد تفاعل صفحتك", slug: "زوّد-تفاعل-صفحتك", sort_order: 6, parent_id: null, image_url: "/images/categories/page-engagement.jpg" },
  { id: "cat-engagement-followers", name: "تزويد متابعين", slug: "تزويد-متابعين", sort_order: 1, parent_id: "cat-engagement", image_url: "/images/categories/engagement-followers.jpg" },
  { id: "cat-engagement-likes", name: "تزويد لايكات", slug: "تزويد-لايكات", sort_order: 2, parent_id: "cat-engagement", image_url: "/images/categories/engagement-likes.jpg" },
  { id: "cat-engagement-views", name: "تزويد مشاهدات", slug: "تزويد-مشاهدات", sort_order: 3, parent_id: "cat-engagement", image_url: "/images/categories/engagement-views.jpg" },
  { id: "cat-engagement-support", name: "دعم صفحات", slug: "دعم-صفحات", sort_order: 4, parent_id: "cat-engagement", image_url: "/images/categories/engagement-support.jpg" },
  { id: "cat-restaurant-menus", name: "منيو المطاعم", slug: "منيو-المطاعم", sort_order: 7, parent_id: null, image_url: "/images/categories/restaurant-menus.jpg" },
];

function baseProduct(p: Partial<Product> & Pick<Product, "id" | "name" | "slug" | "category_id" | "delivery_type" | "price">): Product {
  return {
    category_name: null,
    short_description: "",
    description: "",
    features: [],
    old_price: null,
    demo_url: null,
    delivery_time: null,
    download_file_path: null,
    is_active: true,
    is_featured: false,
    is_new: false,
    badge: null,
    highlighted: false,
    details: null,
    sort_order: 1,
    created_at: "2026-11-26T00:00:00.000Z",
    images: [],
    packages: [],
    ...p,
  } as Product;
}

export const FALLBACK_PRODUCTS: Product[] = [
  baseProduct({
    id: "prod-ai-workforce",
    images: [{ id: "img-prod-ai-workforce", product_id: "prod-ai-workforce", url: "/images/products/ai-workforce.jpg?v=2", sort_order: 1 }],
    name: "PIXO AI Workforce — فريقك الذكي",
    slug: "pixo-ai-workforce",
    category_id: "cat-systems",
    category_name: "أنظمة ومواقع جاهزة",
    delivery_type: "service",
    price: 12000,
    delivery_time: "يُتفق عليه عند التعاقد",
    is_featured: true,
    highlighted: true,
    sort_order: 1,
    short_description: "5 موظفين ذكاء اصطناعي لخدمة العملاء والمبيعات والتسويق والتقارير والعمليات، شغالين 24 ساعة وبتديرهم من لوحة تحكم واحدة.",
    description:
      "فريقك الجديد مش بشر. بنجهّز لك 5 موظفين ذكاء اصطناعي بيشتغلوا على بيزنسك 24 ساعة: خدمة عملاء، مبيعات، تسويق، تقارير، وعمليات، وكلهم بتتابعهم وتديرهم من لوحة تحكم واحدة.\n\nسعر الإعداد والدعم الفني الشهري موضحين في السعر المعروض في الصفحة. والدفع بيكون بعد التفعيل، وحدود الدعم وتكاليف التشغيل الخارجية والاستهلاك بنوضحها لك قبل التعاقد.",
    features: [
      "5 موظفين ذكاء اصطناعي: خدمة عملاء، مبيعات، تسويق، تقارير، عمليات",
      "شغالين 24 ساعة",
      "لوحة تحكم واحدة لإدارة الفريق",
      "دعم فني شهري",
      "الدفع بعد التفعيل",
    ],
    details: {
      monthly_fee: 500,
      included: {
        title: "الفريق فيه مين؟",
        items: [
          { title: "خدمة عملاء", desc: "بيرد على استفسارات العملاء الشائعة، واللي محتاج تدخل بشري بيتحوّل لك" },
          { title: "مبيعات", desc: "بيساعد في الرد على أسئلة المنتجات والأسعار ومتابعة العملاء المحتملين" },
          { title: "تسويق", desc: "بيساعد في أفكار ومحتوى الحملات والمنشورات" },
          { title: "تقارير", desc: "بيلخّص أرقام الشغل في تقارير واضحة تقدر تتابعها" },
          { title: "عمليات", desc: "بيساعد في تنظيم المهام والمتابعات اليومية" },
        ],
      },
      note: "الدفع بعد التفعيل. حدود الدعم وتكاليف التشغيل الخارجية والاستهلاك تُوضح قبل التعاقد، ولا يوجد استهلاك غير محدود دون اعتماد الإدارة.",
    },
  }),
  baseProduct({
    id: "prod-bundle-launch",
    images: [{ id: "img-prod-bundle-launch", product_id: "prod-bundle-launch", url: "/images/products/launch-bundle.jpg?v=2", sort_order: 1 }],
    name: "باقة الانطلاقة",
    slug: "باقة-الانطلاقة",
    category_id: "cat-systems",
    category_name: "أنظمة ومواقع جاهزة",
    delivery_type: "service",
    price: 7500,
    old_price: 8500,
    delivery_time: "يُتفق عليه عند الطلب",
    is_featured: true,
    badge: null,
    highlighted: true,
    sort_order: 2,
    short_description: "متجر إلكتروني كامل + 20 تصميم سوشيال ميديا + 4 ريلز بسعر أقل من شراء كل حاجة لوحدها، والمحتوى بيتسلّم مرة واحدة من غير إدارة شهرية.",
    description:
      "باقة الانطلاقة بتجمع لك الأساسيات اللي تبدأ بيها أونلاين في طلب واحد وبسعر أقل من شراء كل حاجة لوحدها: متجر إلكتروني كامل بطلب على واتساب، و20 تصميم سوشيال ميديا، و4 فيديوهات ريلز.\n\nالمحتوى بيتسلّم مرة واحدة جاهز للنشر، والباقة لا تشمل إدارة الصفحات أو النشر الشهري. لو محتاج إدارة ونشر كل شهر، تقدر تضيف باقة تسويق شهرية في أي وقت.",
    features: [
      "متجر إلكتروني كامل بطلب على واتساب (حتى 50 منتج)",
      "20 تصميم سوشيال ميديا",
      "4 فيديوهات ريلز",
      "تسليم المحتوى مرة واحدة",
      "لا تشمل إدارة الصفحات أو النشر الشهري",
      "سعر الباقة أقل من شراء كل حاجة لوحدها",
    ],
    details: {
      included: {
        title: "الباقة فيها إيه؟",
        items: [
          { title: "متجر إلكتروني كامل", desc: "متجر بطلب على واتساب، بتصميم بألوانك وحتى 50 منتج" },
          { title: "20 تصميم سوشيال ميديا", desc: "تصميمات جاهزة للنشر بألوان وهوية علامتك" },
          { title: "4 فيديوهات ريلز", desc: "مونتاج 4 ريلز من المواد اللي تبعتهالنا، جاهزة للنشر" },
        ],
      },
      note: "المحتوى بيتسلّم مرة واحدة، والباقة لا تشمل إدارة الصفحات أو النشر الشهري.",
    },
  }),
  baseProduct({
    id: "prod-bundle-growth",
    images: [{ id: "img-prod-bundle-growth", product_id: "prod-bundle-growth", url: "/images/products/growth-bundle.jpg?v=2", sort_order: 1 }],
    name: "باقة النمو",
    slug: "باقة-النمو",
    category_id: "cat-systems",
    category_name: "أنظمة ومواقع جاهزة",
    delivery_type: "service",
    price: 8999,
    old_price: 10000,
    delivery_time: "7 أيام",
    sort_order: 4,
    short_description: "متجر إلكتروني كامل + أول شهر من باقة التسويق Professional بسعر أقل من شراء كل حاجة لوحدها — وابدأ بحضور أقوى.",
    description:
      "باقة النمو للي عايز متجر وحضور تسويقي أقوى من أول شهر وبسعر أقل من شراء كل حاجة لوحدها: متجر إلكتروني كامل بطلب على واتساب + أول شهر من باقة التسويق Professional.\n\nبنسلّمك المتجر خلال 7 أيام، وبعدها بنبدأ شهر التسويق: 20 تصميمًا ومنشورًا و2 فيديو ريلز وكتابة محتوى وجدولة نشر وإدارة حملات إعلانية وتقرير أداء شهري. وبعد الشهر الأول، تجديد التسويق بسعر الباقة الشهرية المعروض في صفحة الباقة، ولا يتجدد تلقائيًا دون موافقة العميل. ميزانية الإعلانات غير مشمولة في سعر الإدارة.",
    features: [
      "متجر إلكتروني كامل بطلب على واتساب (حتى 50 منتج)",
      "أول شهر من باقة تسويق Professional: 20 تصميمًا ومنشورًا و2 فيديو ريلز",
      "كتابة المحتوى وجدولة النشر وإدارة الحملات الإعلانية",
      "تقرير أداء شهري",
      "تسليم المتجر خلال 7 أيام",
      "سعر الباقة أقل من شراء كل حاجة لوحدها",
      "ميزانية الإعلانات غير مشمولة",
    ],
    details: {
      note: "تجديد التسويق بعد الشهر الأول بسعر الباقة الشهرية ولا يتجدد تلقائيًا دون موافقة العميل. ميزانية الإعلانات غير مشمولة في سعر الإدارة",
    },
  }),
  baseProduct({
    id: "prod-bundle-expansion",
    images: [{ id: "img-prod-bundle-expansion", product_id: "prod-bundle-expansion", url: "/images/products/expansion-bundle.jpg?v=2", sort_order: 1 }],
    name: "باقة التوسع",
    slug: "باقة-التوسع",
    category_id: "cat-systems",
    category_name: "أنظمة ومواقع جاهزة",
    delivery_type: "service",
    price: 10999,
    old_price: 12500,
    delivery_time: "7 أيام",
    sort_order: 5,
    short_description: "متجر إلكتروني كامل + أول شهر من باقة التسويق Premium بسعر أقل من شراء كل حاجة لوحدها، مع إدارة تسويقية كاملة.",
    description:
      "باقة التوسع للبراندات اللي عايزة تبدأ بإدارة تسويقية كاملة من أول يوم وبسعر أقل من شراء كل حاجة لوحدها: متجر إلكتروني كامل بطلب على واتساب + أول شهر من باقة التسويق Premium.\n\nبنسلّمك المتجر خلال 7 أيام، وبعدها بنبدأ شهر التسويق: 30 تصميمًا ومنشورًا و4 فيديوهات ريلز وكتابة محتوى وجدولة نشر وإدارة حملات إعلانية ومدير حساب مخصص وتقرير أداء تفصيلي. وبعد الشهر الأول، تجديد التسويق بسعر الباقة الشهرية المعروض في صفحة الباقة، ولا يتجدد تلقائيًا دون موافقة العميل. ميزانية الإعلانات غير مشمولة في سعر الإدارة.",
    features: [
      "متجر إلكتروني كامل بطلب على واتساب (حتى 50 منتج)",
      "أول شهر من باقة تسويق Premium: 30 تصميمًا ومنشورًا و4 فيديوهات ريلز",
      "كتابة المحتوى وجدولة النشر وإدارة الحملات الإعلانية",
      "مدير حساب مخصص وتقرير أداء تفصيلي",
      "تسليم المتجر خلال 7 أيام",
      "سعر الباقة أقل من شراء كل حاجة لوحدها",
      "ميزانية الإعلانات غير مشمولة",
    ],
    details: {
      note: "تجديد التسويق بعد الشهر الأول بسعر الباقة الشهرية ولا يتجدد تلقائيًا دون موافقة العميل. ميزانية الإعلانات غير مشمولة في سعر الإدارة",
    },
  }),
  baseProduct({
    id: "prod-store-whatsapp",
    images: [{ id: "img-prod-store-whatsapp", product_id: "prod-store-whatsapp", url: "/images/christmas-headers/store-mobile.webp", sort_order: 1 }],
    name: "متجر إلكتروني بطلب على واتساب",
    slug: "متجر-إلكتروني-بطلب-على-واتساب",
    category_id: "cat-systems",
    category_name: "أنظمة ومواقع جاهزة",
    delivery_type: "service",
    price: 4500,
    old_price: 6000,
    delivery_time: "7 أيام",
    is_featured: true,
    sort_order: 6,
    short_description: "متجر إلكتروني كامل بمنتجاتك وأسعارك، والعميل يطلب بضغطة واحدة على واتساب.",
    description:
      "متجر إلكتروني جاهز ومناسب للمحلات والبراندات الصغيرة والمتوسطة. بنجهّز لك متجر يعرض منتجاتك بصور وأسعار واضحة، والعميل يختار اللي عايزه ويبعت الطلب مباشرة على واتساب من غير أي تعقيد أو بوابات دفع.\n\nالمتجر بيشتغل على الموبايل والكمبيوتر بنفس الجودة، وبيتظبط على ألوان وشعار علامتك التجارية، وبنسلمك معاه فيديو شرح بسيط عشان تقدر تضيف منتجات وتعدل الأسعار بنفسك في أي وقت.",
    features: [
      "تصميم متجاوب يشتغل على الموبايل والكمبيوتر",
      "إضافة حتى 50 منتج بصور وأسعار وأقسام",
      "زر طلب على واتساب لكل منتج وسلة طلبات",
      "ألوان وشعار علامتك التجارية",
      "ربط دومين خاص بك لو عندك",
      "فيديو شرح لإدارة المتجر بنفسك",
    ],
    packages: [
      {
        id: "pkg-store-basic",
        product_id: "prod-store-whatsapp",
        name: "أساسي",
        price: 4500,
        features: ["حتى 50 منتج", "طلب على واتساب", "تصميم جاهز بألوانك"],
        sort_order: 1,
      },
      {
        id: "pkg-store-pro",
        product_id: "prod-store-whatsapp",
        name: "احترافي",
        price: 6500,
        features: ["منتجات غير محدودة", "طلب على واتساب", "تصميم مخصص بالكامل", "صفحة عروض وخصومات", "ربط جوجل أناليتكس"],
        sort_order: 2,
      },
    ],
  }),
  baseProduct({
    id: "prod-store-pro",
    images: [{ id: "img-prod-store-pro", product_id: "prod-store-pro", url: "/images/works/mekkawy.jpg", sort_order: 1 }],
    name: "متجر إلكتروني احترافي",
    slug: "متجر-إلكتروني-احترافي",
    category_id: "cat-systems",
    category_name: "أنظمة ومواقع جاهزة",
    delivery_type: "service",
    price: 6500,
    delivery_time: "7 أيام",
    is_featured: true,
    sort_order: 7,
    short_description: "متجر إلكتروني بتصميم مخصص ومنتجات غير محدودة، والعميل يطلب بضغطة واحدة على واتساب.",
    description:
      "متجر إلكتروني احترافي للبراندات اللي عايزة حضور أقوى من المتجر الأساسي: تصميم مخصص بالكامل بألوان وهوية علامتك، ومنتجات غير محدودة بصور وأسعار وأقسام، وصفحة عروض وخصومات، والعميل يختار اللي عايزه ويبعت الطلب مباشرة على واتساب.\n\nالمتجر بيشتغل على الموبايل والكمبيوتر بنفس الجودة، وبنربطه بجوجل أناليتكس عشان تتابع زيارات متجرك، وبنسلمك معاه فيديو شرح بسيط عشان تدير منتجاتك وأسعارك بنفسك في أي وقت.",
    features: [
      "منتجات غير محدودة بصور وأسعار وأقسام",
      "تصميم مخصص بالكامل بألوان وهوية علامتك",
      "زر طلب على واتساب لكل منتج وسلة طلبات",
      "صفحة عروض وخصومات",
      "ربط جوجل أناليتكس",
      "ربط دومين خاص بك لو عندك",
      "فيديو شرح لإدارة المتجر بنفسك",
    ],
    details: {
      note: "رسوم التجديد والاستضافة والدومين تُوضح قبل تأكيد الطلب.",
    },
  }),
  baseProduct({
    id: "prod-company-website",
    images: [{ id: "img-prod-company-website", product_id: "prod-company-website", url: "/images/christmas-headers/website-mobile.webp", sort_order: 1 }],
    name: "تصميم مواقع الشركات",
    slug: "تصميم-مواقع-الشركات",
    category_id: "cat-systems",
    category_name: "أنظمة ومواقع جاهزة",
    delivery_type: "service",
    price: 0,
    delivery_time: "يُتفق عليه حسب نطاق الموقع",
    is_featured: true,
    sort_order: 8,
    short_description: "موقع تعريفي احترافي لشركتك يعرض خدماتك ويحوّل الزوار لطلبات تواصل — السعر حسب نطاق الموقع، اطلب عرض سعر.",
    description:
      "موقع إلكتروني مصمم خصيصاً لشركتك: صفحات تعريفية بالشركة وخدماتها، وتصميم بألوان وهوية علامتك، ونموذج تواصل وزر واتساب عشان الزائر يوصلك بضغطة واحدة.\n\nلأن كل شركة ليها احتياج مختلف في عدد الصفحات والمحتوى والخصائص، سعر موقع الشركات بيتحدد حسب النطاق المطلوب. اطلب عرض سعر وهنرجع لك بتكلفة واضحة قبل ما تبدأ، من غير أي التزام.",
    features: [
      "صفحات تعريفية بالشركة وخدماتها",
      "تصميم مخصص بألوان وهوية الشركة",
      "نموذج تواصل وزر واتساب",
      "تصميم متجاوب يشتغل على الموبايل والكمبيوتر",
      "ربط دومين خاص بالشركة",
      "السعر حسب نطاق الموقع — اطلب عرض سعر",
    ],
    details: {
      note: "السعر بيتحدد حسب نطاق الموقع وعدد الصفحات والخصائص المطلوبة. رسوم التجديد والاستضافة والدومين تُوضح في عرض السعر قبل تأكيد الطلب.",
    },
  }),
  baseProduct({
    id: "prod-menu-qr",
    images: [{ id: "img-prod-menu-qr", product_id: "prod-menu-qr", url: "/images/christmas-headers/menu-mobile.webp", sort_order: 1 }],
    name: "منيو ديجيتال QR للمطاعم والكافيهات",
    slug: "منيو-ديجيتال-qr-للمطاعم-والكافيهات",
    category_id: "cat-systems",
    category_name: "أنظمة ومواقع جاهزة",
    delivery_type: "service",
    price: 1200,
    old_price: 1800,
    delivery_time: "3 أيام",
    is_featured: true,
    sort_order: 9,
    short_description: "منيو إلكتروني شيك بكود QR على كل ترابيزة، يتحدث في ثواني من غير طباعة تاني.",
    description:
      "منيو ديجيتال أنيق لمطعمك أو الكافيه بتاعك. العميل يمسح كود الـ QR من على الترابيزة ويشوف المنيو كامل بالصور والأسعار على موبايله، من غير ما يستنى حد ومن غير منيو ورق يتبهدل.\n\nتقدر تغيّر الأسعار أو تضيف صنف جديد في أي وقت من لوحة تحكم بسيطة، والتعديل بيظهر فوراً لكل العملاء. وبنسلّمك ملف الـ QR جاهز للطباعة على الترابيزات والاستيكرات.",
    features: [
      "منيو بصور وأسعار وأقسام",
      "كود QR جاهز للطباعة",
      "تعديل الأسعار والأصناف في أي وقت",
      "تصميم بألوان وهوية مطعمك",
      "يعمل على أي موبايل من غير تطبيق",
      "زر طلب أو اتصال مباشر",
    ],
  }),
  baseProduct({
    id: "prod-restaurant-menu",
    images: [{ id: "img-prod-restaurant-menu", product_id: "prod-restaurant-menu", url: "/images/products/restaurant-menu.jpg", sort_order: 1 }],
    name: "تصميم منيو مطعم",
    slug: "تصميم-منيو-مطعم",
    category_id: "cat-restaurant-menus",
    category_name: "منيو المطاعم",
    delivery_type: "service",
    price: 300,
    delivery_time: "حسب الاتفاق بعد استلام الأصناف والأسعار",
    is_featured: true,
    is_new: true,
    badge: "جديد",
    sort_order: 1,
    short_description: "منيو مطعم مصمم باحتراف بألوان وهوية مطعمك، جاهز للطباعة والنشر على صفحتك.",
    description:
      "بنصمملك منيو مطعم كامل بشكل يشد العين ويبيع: الأصناف والأقسام والأسعار مرتبة وواضحة، وصور الأكل في مكانها، وأرقام التوصيل والعنوان ظاهرين.\n\nابعتلنا الأصناف والأسعار ولوجو المطعم، وهنسلّمك المنيو جاهز للطباعة والنشر على فيسبوك وإنستجرام وواتساب.",
    features: [
      "تصميم بألوان وهوية مطعمك",
      "الأصناف والأقسام والأسعار مرتبة وواضحة",
      "أرقام التوصيل والعنوان ظاهرين",
      "جاهز للطباعة والنشر على السوشيال",
      "تعديل الأسعار والأصناف عند الطلب",
    ],
  }),
  baseProduct({
    id: "prod-business-online-48h",
    images: [{ id: "img-prod-business-online-48h", product_id: "prod-business-online-48h", url: "/images/products/express-bundle-48h.jpg?v=2", sort_order: 1 }],
    name: "بيزنسك أونلاين في 48 ساعة",
    slug: "بيزنسك-أونلاين-في-48-ساعة",
    category_id: "cat-systems",
    category_name: "أنظمة ومواقع جاهزة",
    delivery_type: "service",
    price: 2500,
    delivery_time: "48 ساعة من استلام البيانات والدفع",
    is_featured: true,
    badge: "تسليم سريع",
    highlighted: true,
    sort_order: 10,
    short_description: "فاتح بيزنس جديد؟ في 48 ساعة هيبقى ليك لوجو وكارت ديجيتال وواتساب بيزنس متجهز وتسجيل على خرائط جوجل. تجهيز بداية، من غير موقع أو متجر كامل.",
    description:
      "كل اللي محتاجه عشان تبدأ أونلاين صح، في باقة واحدة وبسعر ثابت، ومن غير ما تستنى أسابيع.\n\nالباقة دي تجهيز بداية للبيزنس: لوجو وكارت ديجيتال وتجهيز واتساب بيزنس وتسجيل على خرائط جوجل. لا تشمل موقع أو متجر إلكتروني كامل، والكارت الديجيتال صفحة تعريف وتواصل واحدة، مش متجر بيع.",
    features: [
      "لوجو بسيط واحترافي",
      "كارت بيزنس ديجيتال",
      "تجهيز واتساب بيزنس",
      "تسجيل النشاط على خرائط جوجل",
      "لا تشمل موقع أو متجر إلكتروني كامل",
    ],
    details: {
      included: {
        title: "الباقة فيها إيه؟",
        items: [
          { title: "لوجو بسيط واحترافي", desc: "اقتراحين تختار منهم + تعديلين" },
          { title: "كارت بيزنس ديجيتال", desc: "صفحة واحدة فيها كل وسايل التواصل، بتتفتح من لينك أو QR" },
          { title: "تجهيز واتساب بيزنس", desc: "بروفايل كامل، كتالوج لحد 20 منتج، ورسايل ترحيب وردود تلقائية" },
          { title: "تسجيل النشاط على خرائط جوجل", desc: "عشان الزباين تلاقيك لما تدوّر" },
        ],
      },
      note: "تفعيل خرائط جوجل بيتم حسب خطوات التحقق اللي جوجل بتطلبها، وإحنا بنجهزلك كل حاجة ونساعدك فيها. الباقة لا تشمل موقع أو متجر إلكتروني كامل.",
      steps: {
        title: "إزاي بتشتغل؟",
        items: ["اطلب الباقة وادفع", "املأ بيانات البيزنس", "استلم كل حاجة خلال 48 ساعة"],
      },
      faq: [
        { q: "الـ 48 ساعة بتبدأ إمتى؟", a: "من وقت ما نستلم الدفع وكل بيانات البيزنس." },
        { q: "لو عندي لوجو بالفعل؟", a: "كلمنا على واتساب ونظبطلك الباقة من غير اللوجو." },
        { q: "ينفع أطوّرها بعدين لمتجر كامل؟", a: "أكيد، وبنحسبلك اللي دفعته في الباقة دي من سعر المتجر." },
      ],
      order: {
        require_business_name: true,
        fields: [
          { key: "activity_type", label: "نوع النشاط", type: "text", required: true, placeholder: "مثال: مطعم، صيدلية، محل ملابس" },
          { key: "business_whatsapp", label: "رقم واتساب البيزنس", type: "tel", required: true, placeholder: "01xxxxxxxxx" },
          { key: "address", label: "عنوان المحل أو المنطقة", type: "text", required: true, placeholder: "مثال: شارع الثلاثيني، الإسماعيلية" },
          { key: "social_link", label: "لينك صفحة فيسبوك أو إنستجرام", type: "url", required: false, placeholder: "https://facebook.com/..." },
          { key: "favorite_colors", label: "ألوان بتحبها", type: "text", required: false, placeholder: "مثال: أزرق وذهبي" },
        ],
      },
      success_message: "تم استلام طلبك ✓ العد التنازلي للـ 48 ساعة هيبدأ بعد تأكيد الدفع. لأي استفسار: واتساب 01117543009",
    },
  }),
  baseProduct({
    id: "prod-booking-system",
    images: [{ id: "img-prod-booking-system", product_id: "prod-booking-system", url: "/images/products/booking-system.jpg?v=2", sort_order: 1 }],
    name: "نظام حجز للعيادات والصالونات",
    slug: "نظام-حجز-للعيادات-والصالونات",
    category_id: "cat-systems",
    category_name: "أنظمة ومواقع جاهزة",
    delivery_type: "service",
    price: 3500,
    delivery_time: "7 أيام",
    is_featured: true,
    sort_order: 11,
    short_description: "صفحة حجز إلكترونية بمواعيدك المتاحة، والعميل يحجز بنفسه ويوصلك إشعار على واتساب.",
    description:
      "نظام حجز بسيط وعملي للعيادات وصالونات التجميل ومراكز العناية. بتحدد مواعيدك المتاحة والخدمات وأسعارها، والعميل يختار المعاد المناسب ويحجز بنفسه، ويوصلك إشعار فوري على واتساب بكل حجز جديد.\n\nالنظام بيقلل المكالمات واللخبطة في المواعيد، وبيخليك تشوف حجوزات اليوم كاملة في مكان واحد، مع إمكانية تأكيد أو إلغاء أي حجز من لوحة تحكم سهلة.",
    features: [
      "صفحة حجز بمواعيدك المتاحة",
      "إشعار واتساب فوري بكل حجز جديد",
      "جدول حجوزات اليوم والأسبوع",
      "تأكيد أو إلغاء الحجوزات من لوحة التحكم",
      "قائمة خدمات وأسعار",
      "صفحة تعريفية بعيادتك أو صالونك",
    ],
  }),
  baseProduct({
    id: "prod-logo-identity",
    images: [{ id: "img-prod-logo-identity", product_id: "prod-logo-identity", url: "/images/christmas-headers/identity-mobile.webp", sort_order: 1 }],
    name: "لوجو وهوية بصرية",
    slug: "لوجو-وهوية-بصرية",
    category_id: "cat-design",
    category_name: "تصميم وموشن جرافيك",
    delivery_type: "service",
    price: 2000,
    old_price: null,
    delivery_time: "3 أيام",
    is_featured: true,
    sort_order: 12,
    short_description: "لوجو احترافي وهوية بصرية كاملة تخلي علامتك التجارية مميزة من أول نظرة.",
    description:
      "لوجو مصمم خصيصاً لعلامتك التجارية، مش قالب جاهز. بنبدأ بفهم نشاطك وجمهورك، وبعدين نقدّم لك 3 أفكار مختلفة تختار منها، مع تعديلين مجاناً لحد ما توصل للنتيجة اللي تعجبك.\n\nبتستلم اللوجو بكل الصيغ اللي تحتاجها للسوشيال ميديا والمطبوعات، ولو اخترت باقة الهوية الكاملة بنسلّمك كمان الألوان والخطوط وتصاميم جاهزة للاستخدام على كل منصاتك.",
    features: [
      "3 أفكار لوجو مختلفة للاختيار",
      "تعديلان مجاناً بعد التسليم",
      "ملفات بكل الصيغ (PNG, SVG, PDF)",
      "نسخة ملونة ونسخة أبيض وأسود",
      "دليل ألوان وخطوط علامتك",
      "تسليم خلال 3 أيام عمل",
    ],
    packages: [
      {
        id: "pkg-logo-only",
        product_id: "prod-logo-identity",
        name: "لوجو فقط",
        price: 2000,
        features: ["3 أفكار للاختيار", "تعديلان مجاناً", "كل الصيغ"],
        sort_order: 1,
      },
      {
        id: "pkg-logo-full",
        product_id: "prod-logo-identity",
        name: "هوية كاملة",
        price: 3500,
        features: ["لوجو + دليل هوية", "كارت شخصي وليترهيد", "قوالب سوشيال ميديا", "غلاف فيسبوك وواتساب"],
        sort_order: 2,
      },
    ],
  }),
  baseProduct({
    id: "prod-social-designs",
    images: [
      { id: "img-prod-social-designs", product_id: "prod-social-designs", url: "/images/products/social-designs.jpg?v=2", sort_order: 1 },
    ],
    name: "تصميمات سوشيال ميديا",
    slug: "تصميمات-سوشيال-ميديا",
    category_id: "cat-design",
    category_name: "تصميم وموشن جرافيك",
    delivery_type: "service",
    price: 1500,
    delivery_time: "يُتفق عليه عند الطلب",
    sort_order: 13,
    short_description: "تصميمات سوشيال ميديا جاهزة للنشر بألوان وهوية علامتك — اختار 10 تصميمات أو 20 تصميمًا.",
    description:
      "تصميمات سوشيال ميديا متناسقة مع ألوان وهوية علامتك التجارية، جاهزة للنشر على فيسبوك وإنستجرام. اختار 10 تصميمات أو 20 تصميمًا حسب احتياجك، وبنسلّمها لك ملفات جاهزة للنشر مرة واحدة.\n\nالخدمة دي تصميم وتسليم مرة واحدة، ولا تشمل إدارة الصفحات أو جدولة النشر. لو محتاج إدارة شهرية كاملة، شوف باقات التسويق.",
    features: [
      "تصميمات بألوان وهوية علامتك التجارية",
      "مقاسات جاهزة لفيسبوك وإنستجرام",
      "ملفات جاهزة للنشر",
      "تسليم مرة واحدة",
      "لا تشمل إدارة الصفحات أو جدولة النشر",
    ],
    packages: [
      {
        id: "pkg-social-designs-10",
        product_id: "prod-social-designs",
        name: "10 تصميمات",
        price: 1500,
        features: ["10 تصميمات سوشيال ميديا", "تسليم مرة واحدة"],
        sort_order: 1,
      },
      {
        id: "pkg-social-designs-20",
        product_id: "prod-social-designs",
        name: "20 تصميمًا",
        price: 2500,
        features: ["20 تصميم سوشيال ميديا", "تسليم مرة واحدة"],
        sort_order: 2,
      },
    ],
    details: {
      note: "التصميمات بتتسلّم مرة واحدة جاهزة للنشر، والخدمة لا تشمل إدارة الصفحات أو جدولة النشر.",
    },
  }),
  baseProduct({
    id: "prod-reels-editing",
    images: [
      { id: "img-prod-reels-editing", product_id: "prod-reels-editing", url: "/images/products/reels-editing.jpg?v=2", sort_order: 1 },
    ],
    name: "مونتاج ريلز",
    slug: "مونتاج-ريلز",
    category_id: "cat-design",
    category_name: "تصميم وموشن جرافيك",
    delivery_type: "service",
    price: 500,
    delivery_time: "يُتفق عليه عند الطلب",
    sort_order: 14,
    short_description: "مونتاج ريلز من الفيديوهات والمواد اللي تبعتهالنا، جاهز للنشر على طول.",
    description:
      "ابعت لنا الفيديوهات والمواد اللي عندك، وإحنا نحوّلها لريلز ممنتج وجاهز للنشر: قص وترتيب للمشاهد ونصوص واضحة على الشاشة ومقاس عمودي مناسب للريلز.\n\nالمونتاج يعتمد على المواد المقدمة من العميل، والتصوير الميداني له عرض سعر منفصل.",
    features: [
      "مونتاج من المواد المقدمة من العميل",
      "قص وترتيب المشاهد",
      "نصوص واضحة على الشاشة",
      "مقاس عمودي جاهز للريلز",
      "التصوير الميداني له عرض سعر منفصل",
    ],
    packages: [
      {
        id: "pkg-reels-editing-1",
        product_id: "prod-reels-editing",
        name: "ريلز واحد",
        price: 500,
        features: ["مونتاج ريلز واحد من موادك"],
        sort_order: 1,
      },
      {
        id: "pkg-reels-editing-4",
        product_id: "prod-reels-editing",
        name: "4 ريلز",
        price: 1500,
        features: ["مونتاج 4 ريلز من موادك"],
        sort_order: 2,
      },
    ],
    details: {
      note: "يعتمد على المواد المقدمة من العميل، والتصوير الميداني له عرض سعر منفصل.",
    },
  }),
  baseProduct({
    id: "prod-motion-video",
    images: [{ id: "img-prod-motion-video", product_id: "prod-motion-video", url: "/images/products/motion-video.jpg?v=2", sort_order: 1 }],
    name: "فيديو موشن جرافيك لافتتاح محل",
    slug: "فيديو-موشن-جرافيك-لافتتاح-محل",
    category_id: "cat-design",
    category_name: "تصميم وموشن جرافيك",
    delivery_type: "service",
    price: 2500,
    delivery_time: "5 أيام",
    is_featured: false,
    sort_order: 15,
    short_description: "فيديو موشن جرافيك قصير ومبهر يعلن عن افتتاح محلك ويوصل لآلاف الناس.",
    description:
      "فيديو موشن جرافيك احترافي مدته من 30 إلى 45 ثانية، مصمم خصيصاً للإعلان عن افتتاح محلك أو إطلاق منتج جديد. الفيديو بيجمع بين الحركة والألوان والكتابة الواضحة عشان يوصل رسالتك في ثواني ويخلي الناس تتفاعل وتشارك.\n\nبنشتغل على سيناريو بسيط ومؤثر، وبنسلّمك الفيديو بجودة عالية وبمقاسات مناسبة للفيسبوك والإنستجرام وواتساب، مع نسخة موسيقى ونسخة بدون موسيقى لو حبيت.",
    features: [
      "فيديو 30–45 ثانية بجودة عالية",
      "سيناريو ونص إعلاني مؤثر",
      "مقاسات جاهزة للفيسبوك والإنستجرام وواتساب",
      "نسخة بموسيقى ونسخة بدون",
      "تعديل واحد مجاني بعد المعاينة",
      "تسليم خلال 5 أيام عمل",
    ],
  }),
  baseProduct({
    id: "prod-ai-product-photos",
    images: [
      { id: "img-prod-ai-product-photos", product_id: "prod-ai-product-photos", url: "/images/products/ai-product-photos.jpg?v=2", sort_order: 1 },
    ],
    name: "صور منتجات احترافية بالذكاء الاصطناعي",
    slug: "صور-منتجات-احترافية-بالذكاء-الاصطناعي",
    category_id: "cat-design",
    category_name: "تصميم وموشن جرافيك",
    delivery_type: "service",
    price: 350,
    delivery_time: "24 لـ 48 ساعة من استلام الصور",
    is_featured: true,
    is_new: true,
    sort_order: 16,
    short_description: "صوّر منتجك بموبايلك على أي خلفية، ونرجعهولك صورة ستوديو احترافية جاهزة للبيع.",
    description:
      "مش محتاج مصوّر ولا ستوديو. صوّر منتجك بموبايلك، وإحنا نحوّله لصور احترافية بخلفيات ستوديو أو مشاهد إعلانية، جاهزة لصفحتك ومتجرك وإعلاناتك.",
    features: [
      "خلفية ستوديو نضيفة أو مشهد إعلاني حسب اختيارك",
      "تحسين الإضاءة والألوان",
      "مقاسات جاهزة للبوست والستوري والمتجر",
      "تعديل واحد مجاني على كل صورة",
    ],
    packages: [
      {
        id: "pkg-ai-photos-5",
        product_id: "prod-ai-product-photos",
        name: "باقة 5 صور",
        price: 350,
        features: [],
        sort_order: 1,
      },
      {
        id: "pkg-ai-photos-15",
        product_id: "prod-ai-product-photos",
        name: "باقة 15 صورة",
        price: 900,
        features: [],
        sort_order: 2,
      },
      {
        id: "pkg-ai-photos-30",
        product_id: "prod-ai-product-photos",
        name: "باقة 30 صورة",
        price: 1600,
        features: [],
        sort_order: 3,
      },
    ],
    details: {
      steps: {
        title: "إزاي بتشتغل؟",
        items: ["اختار الباقة وادفع", "ابعتلنا صور منتجاتك من الموبايل", "استلم صورك الاحترافية خلال 48 ساعة"],
      },
      tips: {
        title: "عشان تطلع أحسن نتيجة",
        items: ["صوّر في مكان فيه إضاءة كويسة", "خلّي المنتج واضح وكامل في الصورة", "صوّر من أكتر من زاوية"],
      },
      faq: [
        { q: "لازم الصورة تكون احترافية؟", a: "لأ خالص، أي صورة واضحة من الموبايل كفاية." },
        { q: "ينفع أختار شكل الخلفية؟", a: "أيوه، اكتبلنا الستايل اللي تحبه أو ابعت صورة مثال." },
        { q: "ينفع للملابس والأكل؟", a: "أيوه، لأغلب المنتجات. ولو منتجك محتاج حاجة خاصة هنقولك قبل ما تدفع." },
      ],
      order: {
        product_count: true,
        styles: ["خلفية بيضاء ستوديو", "خلفية ملونة", "مشهد إعلاني", "سيبوها علينا"],
        product_photos: true,
      },
    },
  }),
  baseProduct({
    id: "prod-marketing-basic",
    images: [{ id: "img-prod-marketing-basic", product_id: "prod-marketing-basic", url: "/images/christmas-headers/social-mobile.webp", sort_order: 1 }],
    name: "باقة تسويق Basic",
    slug: "باقة-تسويق-basic",
    category_id: "cat-marketing",
    category_name: "باقات تسويق",
    delivery_type: "subscription",
    price: 3500,
    delivery_time: "شهري",
    is_featured: true,
    sort_order: 17,
    short_description: "إدارة صفحاتك على السوشيال ميديا: 12 تصميمًا ومنشورًا شهريًا، مع كتابة المحتوى وجدولة النشر وتقرير أداء شهري.",
    description:
      "باقة التسويق الأساسية للمشاريع اللي عايزة حضور ثابت على السوشيال ميديا من غير ما تشيل هم المحتوى والنشر. بنجهّز لك 12 تصميمًا ومنشورًا كل شهر، بنكتب المحتوى، وبننشره في مواعيده بجدولة منتظمة.\n\nكل شهر بتستلم تقرير أداء شهري يوضح وصول المنشورات والتفاعل، عشان تعرف صفحتك ماشية إزاي. ميزانية الإعلانات غير مشمولة في سعر الإدارة.",
    features: [
      "12 تصميمًا ومنشورًا",
      "كتابة المحتوى",
      "جدولة النشر",
      "تقرير أداء شهري",
      "ميزانية الإعلانات غير مشمولة",
    ],
    details: {
      note: "ميزانية الإعلانات غير مشمولة في سعر الإدارة",
    },
  }),
  baseProduct({
    id: "prod-marketing-pro",
    images: [{ id: "img-prod-marketing-pro", product_id: "prod-marketing-pro", url: "/images/products/marketing-pro.jpg?v=2", sort_order: 1 }],
    name: "باقة تسويق Professional",
    slug: "باقة-تسويق-professional",
    category_id: "cat-marketing",
    category_name: "باقات تسويق",
    delivery_type: "subscription",
    price: 5500,
    delivery_time: "شهري",
    is_featured: true,
    sort_order: 18,
    short_description: "20 تصميمًا ومنشورًا و2 فيديو ريلز شهريًا، مع كتابة المحتوى وجدولة النشر وإدارة الحملات الإعلانية وتقرير أداء شهري.",
    description:
      "باقة التسويق الاحترافية للمشاريع اللي عايزة حضور أقوى ووصول أكبر. بنجهّز لك 20 تصميمًا ومنشورًا و2 فيديو ريلز كل شهر، بنكتب المحتوى، وبننشره بجدولة منتظمة، وبندير حملاتك الإعلانية الممولة.\n\nكل شهر بتستلم تقرير أداء شهري يوضح نتائج المحتوى والحملات. ميزانية الإعلانات غير مشمولة في سعر الإدارة، وبتتدفع للمنصة الإعلانية مباشرة.",
    features: [
      "20 تصميمًا ومنشورًا",
      "2 فيديو ريلز",
      "كتابة المحتوى",
      "جدولة النشر",
      "إدارة الحملات الإعلانية",
      "تقرير أداء شهري",
      "ميزانية الإعلانات غير مشمولة",
    ],
    details: {
      note: "ميزانية الإعلانات غير مشمولة في سعر الإدارة",
    },
  }),
  baseProduct({
    id: "prod-marketing-premium",
    images: [{ id: "img-prod-marketing-premium", product_id: "prod-marketing-premium", url: "/images/products/marketing-premium.jpg?v=2", sort_order: 1 }],
    name: "باقة تسويق Premium",
    slug: "باقة-تسويق-premium",
    category_id: "cat-marketing",
    category_name: "باقات تسويق",
    delivery_type: "subscription",
    price: 8000,
    delivery_time: "شهري",
    is_featured: false,
    sort_order: 19,
    short_description: "إدارة تسويقية كاملة: 30 تصميمًا ومنشورًا و4 فيديوهات ريلز شهريًا، مع إدارة الحملات الإعلانية ومدير حساب مخصص وتقرير أداء تفصيلي.",
    description:
      "باقة التسويق الشاملة للبراندات اللي عايزة إدارة تسويقية كاملة من غير ما توظف فريق. مدير حساب مخصص لبيزنسك، ومحتوى وحملات إعلانية بتتجهز وتتدار كل شهر.\n\nالباقة بتشمل 30 تصميمًا ومنشورًا و4 فيديوهات ريلز شهريًا، مع كتابة المحتوى وجدولة النشر وإدارة الحملات الإعلانية، وتقرير أداء تفصيلي يوضح النتائج. ميزانية الإعلانات غير مشمولة في سعر الإدارة، وبتتدفع للمنصة الإعلانية مباشرة.",
    features: [
      "30 تصميمًا ومنشورًا",
      "4 فيديوهات ريلز",
      "كتابة المحتوى",
      "جدولة النشر",
      "إدارة الحملات الإعلانية",
      "مدير حساب مخصص",
      "تقرير أداء تفصيلي",
      "ميزانية الإعلانات غير مشمولة",
    ],
    details: {
      note: "ميزانية الإعلانات غير مشمولة في سعر الإدارة",
    },
  }),
  baseProduct({
    id: "prod-templates-restaurants",
    images: [{ id: "img-prod-templates-restaurants", product_id: "prod-templates-restaurants", url: "/images/products/templates-restaurants.jpg?v=2", sort_order: 1 }],
    name: "30 قالب بوست جاهز للمطاعم",
    slug: "30-قالب-بوست-جاهز-للمطاعم",
    category_id: "cat-templates",
    category_name: "قوالب للتحميل",
    delivery_type: "instant_download",
    price: 350,
    old_price: 550,
    delivery_time: "فوري بعد تأكيد الدفع",
    is_featured: true,
    sort_order: 20,
    short_description: "30 تصميم جاهز لبوستات المطاعم والكافيهات — عدّل النص والصورة وانشر في دقايق.",
    description:
      "حزمة من 30 قالب بوست احترافي مصمم خصيصاً للمطاعم والكافيهات: عروض، وجبات جديدة، خصومات، منيو اليوم، وتهاني المناسبات. كل قالب جاهز للتعديل — غيّر النص والصورة والأسعار وانشر في دقايق من غير ما تحتاج مصمم.\n\nالقوالب بصيغة Canva قابلة للتعديل أونلاين من الموبايل أو الكمبيوتر، وبمقاسات جاهزة للفيسبوك والإنستجرام. بتشتري مرة واحدة وتستخدمها على طول من غير أي اشتراك شهري.",
    features: [
      "30 قالب بوست بتصاميم متنوعة",
      "قابلة للتعديل على Canva مجاناً",
      "مقاسات فيسبوك وإنستجرام",
      "عروض ووجبات ومناسبات",
      "استخدام مدى الحياة بدون اشتراك",
      "تحميل فوري بعد تأكيد الدفع",
    ],
  }),
  baseProduct({
    id: "prod-chatgpt-plus",
    images: [{ id: "img-prod-chatgpt-plus", product_id: "prod-chatgpt-plus", url: "/images/products/chatgpt-plus.jpg?v=2", sort_order: 1 }],
    name: "اشتراك ChatGPT Plus شهري",
    slug: "اشتراك-chatgpt-plus-شهري",
    category_id: "cat-subscriptions",
    category_name: "اشتراكات شهرية",
    delivery_type: "subscription",
    price: 1200,
    delivery_time: "شهري",
    is_featured: true,
    sort_order: 21,
    short_description: "اشتراك ChatGPT Plus لمدة شهر كامل — أسرع وأقوى، مع أولوية في أوقات الضغط.",
    description:
      "اشتراك ChatGPT Plus لمدة شهر كامل، بنفعّله لك على حسابك بعد تأكيد الدفع. بتستفيد من سرعة أعلى في الردود وأولوية في الوصول وقت الضغط، مع مزايا باقة Plus الكاملة.\n\nبعد ما تطلب، بنتواصل معك على واتساب ونفعّل الاشتراك، ولو واجهتك أي مشكلة في التفعيل بنساعدك لحد ما يشتغل معك.",
    features: [
      "اشتراك لمدة شهر كامل (30 يوم)",
      "تفعيل على حسابك الحالي",
      "سرعة أعلى في الردود",
      "أولوية في الوصول وقت الضغط",
      "مزايا باقة Plus الكاملة",
      "دعم واتساب أثناء التفعيل",
    ],
  }),
  baseProduct({
    id: "prod-claude-plus",
    images: [{ id: "img-prod-claude-plus", product_id: "prod-claude-plus", url: "/images/products/claude-plus.jpg?v=2", sort_order: 1 }],
    name: "اشتراك Claude Plus شهري",
    slug: "اشتراك-claude-plus-شهري",
    category_id: "cat-subscriptions",
    category_name: "اشتراكات شهرية",
    delivery_type: "subscription",
    price: 1250,
    delivery_time: "شهري",
    is_featured: true,
    sort_order: 22,
    short_description: "اشتراك Claude Plus لمدة شهر كامل — مساعد ذكي للكتابة والبرمجة والتحليل.",
    description:
      "اشتراك Claude Plus لمدة شهر كامل، بنفعّله لك على حسابك بعد تأكيد الدفع. مساعد ذكي قوي في الكتابة والتلخيص والبرمجة وتحليل الملفات، مناسب للشغل والدراسة.\n\nبعد ما تطلب، بنتواصل معك على واتساب ونفعّل الاشتراك، ولو واجهتك أي مشكلة في التفعيل بنساعدك لحد ما يشتغل معك.",
    features: [
      "اشتراك لمدة شهر كامل (30 يوم)",
      "تفعيل على حسابك الحالي",
      "كتابة وتلخيص وتحليل ملفات",
      "مساعدة في البرمجة والكود",
      "مزايا باقة Plus الكاملة",
      "دعم واتساب أثناء التفعيل",
    ],
  }),
  baseProduct({
    id: "prod-black-friday",
    images: [{ id: "img-prod-black-friday", product_id: "prod-black-friday", url: "/images/products/black-friday.jpg?v=2", sort_order: 1 }],
    name: "عرض البلاك فرايدي",
    slug: "عرض-البلاك-فرايدي",
    category_id: "cat-systems",
    category_name: "أنظمة ومواقع جاهزة",
    delivery_type: "service",
    price: 7500,
    delivery_time: "حسب كل خدمة في الباقة",
    is_active: false,
    is_featured: false,
    is_new: true,
    badge: "بلاك فرايدي",
    highlighted: true,
    sort_order: 99,
    short_description: "موقع إلكتروني كامل + منيو ديجيتال أو نظام حجز أو كتالوج + لوجو وهوية + 5 موشن + 10 تصميمات — كل ده في عرض واحد، والعرض ممتد لحد 7 ديسمبر.",
    description:
      "كل اللي بيزنسك محتاجه عشان يبقى أونلاين، في عرض واحد وبسعر واحد: موقع إلكتروني كامل بطلب على واتساب، ومنيو ديجيتال QR لو مطعم أو كافيه (أو نظام حجز أونلاين للعيادات والصالونات والمراكز، أو كتالوج منتجات واتساب للمحلات والمتاجر)، ولوجو وهوية بصرية كاملة، و5 فيديوهات موشن قصيرة للسوشيال، و10 تصميمات سوشيال ميديا.\n\nالعرض ده امتداد من البلاك فرايدي وساري لحد 7 ديسمبر 2026 — بعدها كل خدمة بترجع لسعرها لوحدها.",
    features: [
      "موقع إلكتروني كامل بطلب على واتساب",
      "منيو ديجيتال أو نظام حجز أو كتالوج — حسب نشاطك",
      "لوجو وهوية بصرية كاملة",
      "5 فيديوهات موشن قصيرة للسوشيال",
      "10 تصميمات سوشيال ميديا",
    ],
    details: {
      included: {
        title: "العرض فيه إيه؟",
        items: [
          { title: "موقع إلكتروني كامل", desc: "متجر بطلب على واتساب، بتصميم بألوانك وصفحات منتجاتك" },
          { title: "منيو ديجيتال أو البديل", desc: "منيو QR للمطاعم والكافيهات — أو نظام حجز أونلاين للعيادات والصالونات والمراكز — أو كتالوج منتجات واتساب للمحلات والمتاجر" },
          { title: "لوجو وهوية بصرية", desc: "لوجو احترافي + ألوان وخطوط الهوية، بكل الصيغ" },
          { title: "5 موشن جرافيك", desc: "5 فيديوهات موشن قصيرة جاهزة للنشر على السوشيال" },
          { title: "10 تصميمات", desc: "10 تصميمات سوشيال ميديا بكتابة المحتوى" },
        ],
      },
      note: "العرض ممتد من البلاك فرايدي وساري لحد 7 ديسمبر 2026 — بعدها كل خدمة بترجع لسعرها لوحدها.",
      steps: {
        title: "إزاي بتشتغل؟",
        items: ["اطلب العرض وادفع", "املأ بيانات البيزنس واختار البديل المناسب لنشاطك", "استلم كل حاجة على مراحل حسب كل خدمة"],
      },
      faq: [
        { q: "العرض ساري لحد إمتى؟", a: "لحد 7 ديسمبر 2026، وبعدها كل خدمة بترجع لسعرها لوحدها." },
        { q: "أنا مش مطعم ولا كافيه، أخد إيه بدل المنيو؟", a: "بتاخد نظام حجز أونلاين لو عيادة أو صالون أو مركز، أو كتالوج منتجات واتساب لو محل أو متجر — بتختار البديل وانت بتملأ بيانات الطلب." },
        { q: "ينفع أطلب حاجة واحدة بس من العرض؟", a: "أكيد، كل خدمة متاحة لوحدها على المتجر بسعرها — بس سعر العرض أرخص من طلبهم منفصلين." },
      ],
      order: {
        require_business_name: true,
        fields: [
          { key: "activity_type", label: "نوع النشاط", type: "text", required: true, placeholder: "مثال: مطعم، صيدلية، محل ملابس" },
          { key: "menu_alternative", label: "البديل اللي عايزه بدل المنيو", type: "text", required: false, placeholder: "مثال: نظام حجز / كتالوج منتجات / منيو ديجيتال" },
          { key: "business_whatsapp", label: "رقم واتساب البيزنس", type: "tel", required: true, placeholder: "01xxxxxxxxx" },
          { key: "address", label: "عنوان المحل أو المنطقة", type: "text", required: true, placeholder: "مثال: شارع الثلاثيني، الإسماعيلية" },
          { key: "social_link", label: "لينك صفحة فيسبوك أو إنستجرام", type: "url", required: false, placeholder: "https://facebook.com/..." },
          { key: "favorite_colors", label: "ألوان بتحبها", type: "text", required: false, placeholder: "مثال: أزرق وذهبي" },
        ],
      },
      success_message: "تم استلام طلبك ✓ العرض ساري لحد 7 ديسمبر 2026. هنبدأ التنفيذ بعد تأكيد الدفع، وهنراجع معاك البديل المناسب لنشاطك. لأي استفسار: واتساب 01117543009",
    },
  }),
  baseProduct({
    id: "prod-bundle-starter",
    images: [{ id: "img-prod-bundle-starter", product_id: "prod-bundle-starter", url: "/images/products/bundle-starter.jpg?v=2", sort_order: 1 }],
    name: "باقة البداية الكاملة — متجر + تسويق",
    slug: "باقة-البداية-الكاملة-متجر-تسويق",
    category_id: "cat-systems",
    category_name: "أنظمة ومواقع جاهزة",
    delivery_type: "service",
    price: 6999,
    old_price: 8000,
    delivery_time: "7 أيام",
    is_featured: true,
    sort_order: 3,
    short_description: "متجر إلكتروني كامل + أول شهر من باقة التسويق Basic بسعر أقل من شراء كل حاجة لوحدها — وابدأ بيع من أول أسبوع.",
    description:
      "باقة البداية الكاملة للي عايز يبدأ بيزنس أونلاين صح من أول يوم وبسعر أقل من شراء كل حاجة لوحدها: متجر إلكتروني كامل بطلب على واتساب + أول شهر من باقة التسويق Basic.\n\nبنسلّمك المتجر خلال 7 أيام، وبعدها بنبدأ إدارة صفحاتك على السوشيال ميديا لمدة شهر كامل: 12 تصميمًا ومنشورًا وكتابة محتوى وجدولة نشر وتقرير أداء شهري. وبعد الشهر الأول، تجديد التسويق بسعر الباقة الشهرية المعروض في صفحة الباقة، ولا يتجدد تلقائيًا دون موافقة العميل. ميزانية الإعلانات غير مشمولة في سعر الإدارة.",
    features: [
      "متجر إلكتروني كامل بطلب على واتساب (حتى 50 منتج)",
      "أول شهر من باقة تسويق Basic: 12 تصميمًا ومنشورًا",
      "كتابة المحتوى وجدولة النشر",
      "تقرير أداء شهري",
      "تسليم المتجر خلال 7 أيام",
      "سعر الباقة أقل من شراء كل حاجة لوحدها",
      "ميزانية الإعلانات غير مشمولة",
    ],
    details: {
      note: "تجديد التسويق بعد الشهر الأول بسعر الباقة الشهرية ولا يتجدد تلقائيًا دون موافقة العميل. ميزانية الإعلانات غير مشمولة في سعر الإدارة",
    },
  }),
];

export const FALLBACK_PORTFOLIO: PortfolioItem[] = [
  { id: "work-karim-khattab", title: "كريم خطاب", image_url: "/images/works/karim-khattab.jpg", link: "https://www.karimkhattab.net", category: "موقع شخصي لإعلامي — برامج وبودكاست ابن كارك", sort_order: 0, created_at: "2026-12-20T00:00:00.000Z" },
  { id: "work-spicy-menu", title: "منيو مطعم سبايسي", image_url: "/images/works/spicy-menu.jpg", link: "https://www.pixoeg.store/products/تصميم-منيو-مطعم", category: "منيو المطاعم — مطعم سبايسي، بلبيس", sort_order: 0, created_at: "2026-12-22T00:00:00.000Z" },
  { id: "work-ismailia-hub", title: "دليل خدمات الإسماعيلية", image_url: "/images/works/ismailia-hub.jpg", link: "https://www.ismailiahub.com", category: "دليل خدمات — 341 خدمة موثقة", sort_order: 1, created_at: "2026-11-26T00:00:00.000Z" },
  { id: "work-urbano", title: "أوربانو", image_url: "/images/works/urbano.jpg", link: "https://urbano1.app", category: "دليل خدمات — 148 مكان موثق", sort_order: 2, created_at: "2026-11-26T00:00:00.000Z" },
  { id: "work-telkebir", title: "خدمات التل الكبير", image_url: "/images/works/telkebir.jpg", link: "https://www.telkebir.com", category: "دليل خدمات + مواعيد قطارات", sort_order: 3, created_at: "2026-11-26T00:00:00.000Z" },
  { id: "work-ezz-gallery", title: "Ezz Gallery", image_url: "/images/works/ezz-gallery.jpg", link: "https://ezzgallery.com", category: "متجر إلكتروني — ديكور وهدايا", sort_order: 4, created_at: "2026-11-26T00:00:00.000Z" },
  { id: "work-darsak-ar", title: "درسك AR", image_url: "/images/works/darsak-ar.jpg", link: "https://www.drsak.online", category: "دروس واقع معزز للمعلمين", sort_order: 6, created_at: "2026-11-26T00:00:00.000Z" },
  { id: "work-ebnely", title: "ابنيلي", image_url: "/images/works/ebnely.jpg", link: "https://ebnely.vercel.app", category: "دليل أسعار التشطيب في مصر", sort_order: 7, created_at: "2026-11-26T00:00:00.000Z" },
  { id: "work-nexora-bi", title: "NEXORA BI", image_url: "/images/works/nexora-bi.jpg", link: "https://nexora-business-intelligence.vercel.app", category: "منصة ذكاء أعمال", sort_order: 8, created_at: "2026-11-26T00:00:00.000Z" },
  { id: "work-ims", title: "نظام الإدارة المتكامل", image_url: "/images/works/ims.jpg", link: "https://integrated-management-system-flame.vercel.app", category: "نظام إدارة مؤسسة تعليمية", sort_order: 9, created_at: "2026-11-26T00:00:00.000Z" },
  { id: "work-al-hakamdar", title: "AL-HAKAMDAR STORE", image_url: "/images/works/al-hakamdar.jpg", link: "https://www.alhakamdar.store", category: "متجر موبايلات — جديد ومستعمل وإكسسوارات وصيانة", sort_order: 10, created_at: "2026-12-04T00:00:00.000Z" },
  { id: "work-mekkawy", title: "مكاوي للمفروشات", image_url: "/images/works/mekkawy.jpg", link: "https://www.mekkawy-ismalia.store", category: "متجر مفروشات — بطاطين وملايات ومفارش عرايس", sort_order: 11, created_at: "2026-12-04T00:00:00.000Z" },
  { id: "work-heba-ramadan", title: "هبة رمضان", image_url: "/images/works/heba-ramadan.jpg", link: "https://www.hebaramadan.com", category: "أتيليه فساتين زفاف وميكب — حجز موعد أونلاين", sort_order: 12, created_at: "2026-12-08T00:00:00.000Z" },
];

/* ------------------------------------------------------------------ */
/* دوال الجلب: Supabase أولاً، والبيانات الافتراضية عند عدم التوفر     */
/* ------------------------------------------------------------------ */

type DbProductRow = Record<string, unknown> & {
  product_images?: Array<Record<string, unknown>>;
  packages?: Array<Record<string, unknown>>;
  categories?: { name?: string } | null;
};

function mapProduct(row: DbProductRow): Product {
  const images = Array.isArray(row.product_images)
    ? row.product_images.map((im) => ({
        id: String(im.id),
        product_id: String(im.product_id),
        url: String(im.url),
        sort_order: Number(im.sort_order ?? 0),
      }))
    : [];
  const packages = Array.isArray(row.packages)
    ? row.packages.map((pk) => ({
        id: String(pk.id),
        product_id: String(pk.product_id),
        name: String(pk.name),
        price: Number(pk.price),
        features: Array.isArray(pk.features) ? (pk.features as string[]) : [],
        sort_order: Number(pk.sort_order ?? 0),
      }))
    : [];
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    category_id: row.category_id ? String(row.category_id) : null,
    category_name: row.categories?.name ?? null,
    delivery_type: row.delivery_type as Product["delivery_type"],
    short_description: String(row.short_description ?? ""),
    description: String(row.description ?? ""),
    features: Array.isArray(row.features) ? (row.features as string[]) : [],
    price: Number(row.price),
    old_price: row.old_price != null ? Number(row.old_price) : null,
    demo_url: row.demo_url ? String(row.demo_url) : null,
    delivery_time: row.delivery_time ? String(row.delivery_time) : null,
    download_file_path: row.download_file_path ? String(row.download_file_path) : null,
    is_active: Boolean(row.is_active ?? true),
    is_featured: Boolean(row.is_featured ?? false),
    is_new: Boolean(row.is_new ?? false),
    badge: row.badge ? String(row.badge) : null,
    highlighted: Boolean(row.highlighted ?? false),
    details: (row.details as ProductDetailsContent | null) ?? null,
    sort_order: Number(row.sort_order ?? 0),
    created_at: String(row.created_at ?? ""),
    images,
    packages,
  };
}

const PRODUCT_SELECT = "*, product_images(*), packages(*), categories(name)";

/** المنتجات الافتراضية مرتبة بـ sort_order زي ما قاعدة البيانات بترجعها */
function fallbackProducts(onlyActive: boolean): Product[] {
  return FALLBACK_PRODUCTS.filter((p) => !onlyActive || p.is_active).sort((a, b) => a.sort_order - b.sort_order);
}

async function fetchCategoriesUncached(): Promise<Category[]> {
  try {
    const supabase = getPublicClient();
    if (!supabase) return FALLBACK_CATEGORIES;
    const { data, error } = await supabase.from("categories").select("*").order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return FALLBACK_CATEGORIES;
    return data as Category[];
  } catch {
    return FALLBACK_CATEGORIES;
  }
}

async function fetchProductsUncached(onlyActive = true): Promise<Product[]> {
  try {
    const supabase = getPublicClient();
    if (!supabase) return fallbackProducts(onlyActive);
    let q = supabase.from("products").select(PRODUCT_SELECT).order("sort_order", { ascending: true });
    if (onlyActive) q = q.eq("is_active", true);
    const { data, error } = await q;
    if (error || !data || data.length === 0) return fallbackProducts(onlyActive);
    return (data as DbProductRow[]).map(mapProduct);
  } catch {
    return fallbackProducts(onlyActive);
  }
}

async function fetchProductBySlugUncached(slug: string): Promise<Product | null> {
  try {
    const supabase = getPublicClient();
    if (!supabase) return FALLBACK_PRODUCTS.find((p) => p.slug === slug && p.is_active) ?? null;
    const { data, error } = await supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();
    if (error || !data) return FALLBACK_PRODUCTS.find((p) => p.slug === slug && p.is_active) ?? null;
    return mapProduct(data as DbProductRow);
  } catch {
    return FALLBACK_PRODUCTS.find((p) => p.slug === slug && p.is_active) ?? null;
  }
}

async function fetchPortfolioUncached(): Promise<PortfolioItem[]> {
  try {
    const supabase = getPublicClient();
    if (!supabase) return FALLBACK_PORTFOLIO;
    const { data, error } = await supabase.from("portfolio").select("*").order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return FALLBACK_PORTFOLIO;
    return data as PortfolioItem[];
  } catch {
    return FALLBACK_PORTFOLIO;
  }
}

/** آراء العملاء: بتظهر على الموقع بس لو فيه آراء حقيقية في قاعدة البيانات */
async function fetchTestimonialsUncached(): Promise<Testimonial[]> {
  try {
    const supabase = getPublicClient();
    if (!supabase) return [];
    const { data, error } = await supabase.from("testimonials").select("*").order("created_at", { ascending: false });
    if (error || !data) return [];
    return data as Testimonial[];
  } catch {
    return [];
  }
}

/* ------------------------------------------------------------------ */
/* نسخ مكاشة للصفحات العامة: ISR كل 5 دقائق + إبطال فوري من الأدمن   */
/* ------------------------------------------------------------------ */

export const fetchCategories = unstable_cache(fetchCategoriesUncached, ["categories"], {
  revalidate: PUBLIC_REVALIDATE,
  tags: [CACHE_TAGS.catalog],
});

const fetchActiveProductsCached = unstable_cache(() => fetchProductsUncached(true), ["products-active"], {
  revalidate: PUBLIC_REVALIDATE,
  tags: [CACHE_TAGS.catalog],
});

/** المنتجات النشطة مكاشة؛ onlyActive=false (الأدمن) دايما طازة */
export async function fetchProducts(onlyActive = true): Promise<Product[]> {
  if (!onlyActive) return fetchProductsUncached(false);
  return fetchActiveProductsCached();
}

export const fetchProductBySlug = unstable_cache(fetchProductBySlugUncached, ["product-by-slug"], {
  revalidate: PUBLIC_REVALIDATE,
  tags: [CACHE_TAGS.catalog],
});

/** نسخة طازة لصفحة إتمام الطلب — السعر لازم يكون لحظي */
export const fetchProductBySlugFresh = fetchProductBySlugUncached;

export const fetchPortfolio = unstable_cache(fetchPortfolioUncached, ["portfolio"], {
  revalidate: PUBLIC_REVALIDATE,
  tags: [CACHE_TAGS.portfolio],
});

export const fetchTestimonials = unstable_cache(fetchTestimonialsUncached, ["testimonials"], {
  revalidate: PUBLIC_REVALIDATE,
  tags: [CACHE_TAGS.testimonials],
});
