import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * سجل نشاط الأدمن — بيتسجل بعد كل تعديل ناجح في لوحة التحكم
 * (مين عمل إيه وإمتى) وبيتعرض في صفحة /admin/activity.
 *
 * التسجيل أفضل جهد: عمره ما بيوقف العملية الأصلية ولا بيرمي خطأ.
 * لو جدول admin_activity لسه مش موجود (الهجرة ما اتشغلتش) التسجيل
 * بيتجاهل بصمت والتعديل نفسه بيكمل عادي.
 */
export async function logAdminActivity(
  admin: SupabaseClient,
  email: string,
  action: string,
  entity: string,
  entityId?: string | null,
  details?: Record<string, unknown> | string | null
): Promise<void> {
  try {
    const row = {
      admin_email: email,
      action,
      entity,
      entity_id: entityId ?? null,
      details: details ?? null,
    };
    const { error } = await admin.from("admin_activity").insert(row);
    if (error && details != null && typeof details === "object") {
      // عمود details ممكن يكون text مش jsonb — جرّب كنص JSON قبل ما تستسلم
      await admin
        .from("admin_activity")
        .insert({ ...row, details: JSON.stringify(details) });
    }
  } catch {
    // التسجيل مبيوقفش الشغل أبداً
  }
}

interface DbError {
  code?: string;
  message?: string;
}

/** الجدول لسه متعملش (الهجرة ما اتشغلتش) — بنرد 503 صريحة بدل خطأ عام */
export function isMissingTableError(error: DbError | null): boolean {
  if (!error) return false;
  if (error.code === "42P01" || error.code === "PGRST205") return true;
  const message = (error.message ?? "").toLowerCase();
  return (
    message.includes("could not find the table") ||
    message.includes("does not exist") ||
    message.includes("schema cache")
  );
}
