import type { Product } from "./types";

/**
 * رسومات المنتجات الموحدة (800x600، خلفية فاتحة، من غير أسعار أو نصوص تسويقية).
 * البانرات القديمة لسه موجودة في public/images/products/ كنسخة احتياطية،
 * لكن الكروت وصفحة المنتج بيعرضوا الرسمة دي أول صورة.
 * أي منتج مش في الخريطة بيقع على صورة قاعدة البيانات زي ما هو.
 */
const ILLUS = "/images/products-illus";

export const PRODUCT_ILLUSTRATIONS: Record<string, string> = {
  "pixo-ai-workforce": `${ILLUS}/ai-workforce.svg`,
  "باقة-الانطلاقة": `${ILLUS}/bundle.svg`,
  "باقة-النمو": `${ILLUS}/bundle.svg`,
  "باقة-التوسع": `${ILLUS}/bundle.svg`,
  "باقة-البداية-الكاملة-متجر-تسويق": `${ILLUS}/bundle.svg`,
  "عرض-البلاك-فرايدي": `${ILLUS}/bundle.svg`,
  "متجر-إلكتروني-بطلب-على-واتساب": `${ILLUS}/store.svg`,
  "منيو-ديجيتال-qr-للمطاعم-والكافيهات": `${ILLUS}/menu-qr.svg`,
  "بيزنسك-أونلاين-في-48-ساعة": `${ILLUS}/express-48.svg`,
  "نظام-حجز-للعيادات-والصالونات": `${ILLUS}/booking.svg`,
  "لوجو-وهوية-بصرية": `${ILLUS}/branding.svg`,
  "تصميمات-سوشيال-ميديا": `${ILLUS}/social-designs.svg`,
  "مونتاج-ريلز": `${ILLUS}/reels.svg`,
  "فيديو-موشن-جرافيك-لافتتاح-محل": `${ILLUS}/motion.svg`,
  "صور-منتجات-احترافية-بالذكاء-الاصطناعي": `${ILLUS}/ai-photos.svg`,
  "باقة-تسويق-basic": `${ILLUS}/marketing.svg`,
  "باقة-تسويق-professional": `${ILLUS}/marketing-pro.svg`,
  "باقة-تسويق-premium": `${ILLUS}/marketing-premium.svg`,
  "30-قالب-بوست-جاهز-للمطاعم": `${ILLUS}/templates.svg`,
  "اشتراك-chatgpt-plus-شهري": `${ILLUS}/chatgpt.svg`,
  "اشتراك-claude-plus-شهري": `${ILLUS}/claude.svg`,
  // نظام ERP: السلاج مش موجود في ملفات supabase/*.sql (المنتج من قاعدة البيانات بس)،
  // فمغطيين الصيغ المحتملة لحد ما يتأكد السلاج الحقيقي.
  "نظام-erp": `${ILLUS}/erp.svg`,
  "erp": `${ILLUS}/erp.svg`,
  "نظام-الإدارة-المتكامل": `${ILLUS}/erp.svg`,
  "نظام-إدارة-الأعمال": `${ILLUS}/erp.svg`,
};

/** رسمة المنتج لو موجودة، وإلا أول صورة من قاعدة البيانات، وإلا null */
export function productImage(product: Pick<Product, "slug" | "images">): string | null {
  return PRODUCT_ILLUSTRATIONS[product.slug] ?? product.images?.[0]?.url ?? null;
}
