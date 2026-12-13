import type { Product } from "@/lib/types";
import { DELIVERY_TYPE_LABELS } from "@/lib/utils";

/**
 * صورة بانر المنتج الحقيقية من قاعدة البيانات أو الـfallback
 * (public/images/products/*.jpg) — بتتعرض كاملة بـobject-contain على
 * خلفية فاتحة عشان نص البانر ما يتقصش، ومن غير أي زوم عند المرور.
 * لو المنتج مالوش صورة خالص بيظهر بديل متدرج بحرف المنتج الأول.
 */
const GRADIENTS = [
  "from-violet-600 via-[#6C4DFF] to-cyan-400",
  "from-[#6C4DFF] to-[#00CFF0]",
  "from-indigo-600 to-cyan-400",
  "from-fuchsia-600 via-violet-600 to-cyan-400",
  "from-violet-700 to-sky-400",
];

function gradientFor(name: string): string {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return GRADIENTS[h % GRADIENTS.length];
}

export default function ProductVisual({
  product,
  className = "",
  big = false,
}: {
  product: Product;
  className?: string;
  big?: boolean;
}) {
  const src = product.images?.[0]?.url ?? null;
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={product.name}
        width={800}
        height={600}
        loading="lazy"
        decoding="async"
        className={`bg-[#F6F2FF] object-contain ${className}`}
      />
    );
  }
  const initial = product.name.trim().charAt(0);
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br ${gradientFor(product.name)} ${className}`}
      aria-label={product.name}
    >
      <div className="absolute -left-8 -top-8 h-32 w-32 rounded-full bg-white/15" />
      <div className="absolute -bottom-10 -right-6 h-40 w-40 rounded-full bg-white/10" />
      {/* موتيف مربعات البكسل */}
      <div className="absolute right-4 top-4 grid grid-cols-3 gap-1 opacity-70" aria-hidden="true">
        <span className="h-2 w-2 rounded-[2px] bg-white/80" />
        <span className="h-2 w-2 rounded-[2px] bg-white/30" />
        <span className="h-2 w-2 rounded-[2px] bg-[#00CFF0]" />
        <span className="h-2 w-2 rounded-[2px] bg-white/30" />
        <span className="h-2 w-2 rounded-[2px] bg-white/60" />
        <span className="h-2 w-2 rounded-[2px] bg-white/20" />
      </div>
      <span className={`relative font-heading font-extrabold text-white drop-shadow ${big ? "text-8xl" : "text-6xl"}`}>{initial}</span>
      <span className="glass-icon-dark absolute bottom-3 right-3 rounded-full px-3 py-1 text-xs font-semibold text-white">
        {DELIVERY_TYPE_LABELS[product.delivery_type]}
      </span>
    </div>
  );
}
