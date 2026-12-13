import type { Product } from "./types";

/**
 * ملحوظة (إعادة تصميم v2): تجاوز الرسومات اتلغى بقرار أحمد — الكروت
 * وصفحة المنتج بيعرضوا صور البانر الحقيقية بتاعة المنتج من قاعدة
 * البيانات أو الـfallback (public/images/products/*.jpg) زي ما هي.
 * الخريطة فاضية عمداً والملف باقي بس عشان أي import قديم ما يكسرش،
 * وproductImage بترجع أول صورة حقيقية للمنتج أو null.
 */
export const PRODUCT_ILLUSTRATIONS: Record<string, string> = {};

/** أول صورة بانر حقيقية للمنتج من بياناته، وإلا null */
export function productImage(product: Pick<Product, "slug" | "images">): string | null {
  return product.images?.[0]?.url ?? null;
}
