import { NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase-admin";
import { leadSchema } from "@/lib/validation";
import { rateLimitResponse } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const admin = getAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "خدمة الاستشارات مش متاحة حالياً — كلمنا واتساب" },
      { status: 503 }
    );
  }

  // حدّ معدل ضد السبام: 5 طلبات في الدقيقة لنفس الـ IP
  const limited = rateLimitResponse(req, "leads", 5);
  if (limited) return limited;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "بيانات الطلب مش صحيحة" },
      { status: 400 }
    );
  }
  const input = parsed.data;

  // Honeypot
  if (input.website && input.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  // الوقت المناسب للمكالمة والرسالة بيتحفظوا مع بعض في notes
  const notesParts: string[] = [];
  if (input.call_time) notesParts.push(`الوقت المناسب للمكالمة: ${input.call_time}`);
  if (input.message) notesParts.push(input.message);

  const { error } = await admin.from("leads").insert({
    name: input.name,
    phone: input.phone,
    business_type: input.business_type || null,
    governorate: null,
    city: input.city || null,
    service: input.service || null,
    budget: input.budget ?? null,
    source: "consultation",
    notes: notesParts.length > 0 ? notesParts.join("\n") : null,
    status: "new",
  });
  if (error) {
    return NextResponse.json(
      { error: "تعذر حفظ طلبك دلوقتي — حاول تاني أو كلمنا واتساب" },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
