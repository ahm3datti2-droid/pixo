/**
 * تتبع مصدر الزيارة (Attribution) — على المتصفح بس.
 *
 * لما الزائر يدخل من رابط فيه ?ref=CODE (رابط شريك تسويق) أو معاملات
 * utm_* (حملة إعلانية)، بنحفظ المصدر في localStorage لمدة 30 يوم.
 * لو عمل طلب أو طلب استشارة خلال المدة دي، المصدر بيتبعت مع الطلب
 * عشان نعرف الطلب جاي منين ونحسب عمولة الشريك لو فيه.
 *
 * مفيش أي بيانات شخصية بتتخزن هنا — أكواد ووسوم حملات بس.
 */

export interface Attribution {
  affiliate_code?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
}

const STORAGE_KEY = "pixo-attribution";
/** مدة صلاحية المصدر المحفوظ: 30 يوم من لحظة الالتقاط */
const TTL_MS = 30 * 24 * 60 * 60 * 1000;

/** حدود الطول — نفس الحدود اللي السيرفر بيتحقق منها */
const MAX_LENGTHS: Record<keyof Attribution, number> = {
  affiliate_code: 64,
  utm_source: 120,
  utm_medium: 120,
  utm_campaign: 120,
};

interface StoredAttribution extends Attribution {
  captured_at: number;
}

function cleanField(key: keyof Attribution, value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim().slice(0, MAX_LENGTHS[key]);
  return trimmed || undefined;
}

function pickFields(source: Partial<Record<keyof Attribution, unknown>>): Attribution {
  const result: Attribution = {};
  const code = cleanField("affiliate_code", source.affiliate_code);
  if (code) result.affiliate_code = code;
  const utmSource = cleanField("utm_source", source.utm_source);
  if (utmSource) result.utm_source = utmSource;
  const utmMedium = cleanField("utm_medium", source.utm_medium);
  if (utmMedium) result.utm_medium = utmMedium;
  const utmCampaign = cleanField("utm_campaign", source.utm_campaign);
  if (utmCampaign) result.utm_campaign = utmCampaign;
  return result;
}

function hasAnyField(attribution: Attribution): boolean {
  return Boolean(
    attribution.affiliate_code ||
      attribution.utm_source ||
      attribution.utm_medium ||
      attribution.utm_campaign
  );
}

/**
 * بيقرأ المصدر المحفوظ لو لسه صالح (أقل من 30 يوم).
 * بيرجع null لو مفيش مصدر محفوظ أو انتهت مدته أو البيانات تالفة.
 */
export function readAttribution(): Attribution | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredAttribution> | null;
    if (!parsed || typeof parsed !== "object") {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    const capturedAt = typeof parsed.captured_at === "number" ? parsed.captured_at : 0;
    if (!capturedAt || Date.now() - capturedAt > TTL_MS) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    const attribution = pickFields(parsed);
    return hasAnyField(attribution) ? attribution : null;
  } catch {
    return null;
  }
}

/**
 * بيلتقط المصدر من رابط الصفحة الحالية (?ref= و utm_*) وبيحفظه.
 *
 * الحقول اللي جت في الرابط بتحدّث المحفوظ، والحقول اللي مجتش بتفضل
 * زي ما هي لو لسه صالحة — كده لو الزائر دخل من رابط شريك وبعدين
 * دخل من إعلان، كود الشريك مبيضيعش.
 *
 * بيرجع القيم اللي جت في الرابط ده بس (مش المدموجة)، أو null لو
 * الرابط مفيهوش أي معاملات تتبع — عشان اللي بينادي يعرف هل دي
 * زيارة جديدة من حملة/شريك تستاهل تتسجل ولا زيارة عادية.
 */
export function captureAttributionFromUrl(): Attribution | null {
  if (typeof window === "undefined") return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const fresh = pickFields({
      affiliate_code: params.get("ref") ?? undefined,
      utm_source: params.get("utm_source") ?? undefined,
      utm_medium: params.get("utm_medium") ?? undefined,
      utm_campaign: params.get("utm_campaign") ?? undefined,
    });
    if (!hasAnyField(fresh)) return null;

    const stored: StoredAttribution = {
      ...(readAttribution() ?? {}),
      ...fresh,
      captured_at: Date.now(),
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    } catch {
      // التخزين ممكن يفشل (وضع خاص أو مساحة مليانة) — الزيارة
      // بتتسجل برضه، بس المصدر مش هيتلحق بالطلبات الجاية.
    }
    return fresh;
  } catch {
    return null;
  }
}
