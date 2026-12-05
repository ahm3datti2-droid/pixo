"use client";

import { useEffect, useState } from "react";
import { getBrowserClient } from "@/lib/supabase";

type BrowserClient = NonNullable<ReturnType<typeof getBrowserClient>>;

/**
 * صفحة الأمان — تفعيل / إلغاء التحقق بخطوتين (TOTP) لحساب الأدمن.
 *
 * التفعيل اختياري: طول ما مفيش عامل مسجّل، الدخول بيشتغل بكلمة السر بس
 * زي النهاردة — فمفيش خطر إن حد يتقفل برّه لوحه. أول ما تفعّل الـ TOTP،
 * كل دخول بعد كده هيطلب الكود من تطبيق الـ Authenticator.
 *
 * ملاحظة: إلغاء العامل بيسجّل خروجك من كل الجلسات (سلوك Supabase) —
 * هتحتاج تدخل تاني بكلمة السر بس.
 */
export default function AdminSecurityPage() {
  const [status, setStatus] = useState<"loading" | "off" | "on">("loading");
  const [factorId, setFactorId] = useState("");
  const [enrolling, setEnrolling] = useState(false);
  const [secret, setSecret] = useState("");
  const [uri, setUri] = useState("");
  const [code, setCode] = useState("");
  const [confirmUnenroll, setConfirmUnenroll] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [copied, setCopied] = useState("");

  useEffect(() => {
    (async () => {
      const supabase = getBrowserClient();
      if (!supabase) return;
      const { data } = await supabase.auth.mfa.listFactors();
      const verified = data?.totp?.find((f) => f.status === "verified");
      if (verified) {
        setFactorId(verified.id);
        setStatus("on");
      } else {
        setStatus("off");
      }
    })();
  }, []);

  function copyText(text: string, key: string) {
    navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopied(key);
    setTimeout(() => setCopied(""), 2000);
  }

  async function startEnroll() {
    const supabase = getBrowserClient();
    if (!supabase) return;
    setError("");
    setMsg("");
    setLoading(true);
    try {
      const { data, error: enrollError } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "Pixo Admin",
      });
      if (enrollError || !data) {
        setError("تعذر بدء التفعيل — حاول تاني");
        return;
      }
      setFactorId(data.id);
      setSecret(data.totp.secret);
      setUri(data.totp.uri);
      setEnrolling(true);
    } catch {
      setError("تعذر الاتصال بالسيرفر — حاول تاني");
    } finally {
      setLoading(false);
    }
  }

  async function confirmEnroll(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getBrowserClient();
    if (!supabase) return;
    if (code.trim().length !== 6) {
      setError("اكتب الكود الـ 6 أرقام اللي ظهر في التطبيق");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const { data: challenge, error: chError } = await supabase.auth.mfa.challenge({ factorId });
      if (chError || !challenge) {
        setError("تعذر بدء التحقق — حاول تاني");
        return;
      }
      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId,
        challengeId: challenge.id,
        code: code.trim(),
      });
      if (verifyError) {
        setError("الكود غلط أو انتهت صلاحيته — اكتب الكود الحالي من التطبيق");
        return;
      }
      setStatus("on");
      setEnrolling(false);
      setMsg("تم تفعيل التحقق بخطوتين ✓ — من الدخول الجاي هيطلب منك الكود كل مرة.");
    } catch {
      setError("تعذر الاتصال بالسيرفر — حاول تاني");
    } finally {
      setLoading(false);
    }
  }

  async function unenroll() {
    const supabase = getBrowserClient();
    if (!supabase) return;
    setError("");
    setLoading(true);
    try {
      const { error: unError } = await supabase.auth.mfa.unenroll({ factorId });
      if (unError) {
        setError("تعذر الإلغاء — حاول تاني");
        return;
      }
      setStatus("off");
      setConfirmUnenroll(false);
      setMsg("تم إلغاء التحقق بخطوتين — الدخول هيرجع بكلمة السر بس. ملاحظة: تم تسجيل خروجك من كل الجلسات.");
    } catch {
      setError("تعذر الاتصال بالسيرفر — حاول تاني");
    } finally {
      setLoading(false);
    }
  }

  const inputCls =
    "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-white/15 dark:bg-white/5 dark:text-white";

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" aria-label="جاري التحميل…" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-ink dark:text-white">الأمان — التحقق بخطوتين</h1>
        <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          بيضيف طبقة حماية لدخول لوحة الأدمن: بعد كلمة السر، هيطلب كود من تطبيق Authenticator على موبايلك.
        </p>
      </div>

      {msg && (
        <p className="rounded-2xl bg-emerald-50 p-4 text-sm font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
          {msg}
        </p>
      )}
      {error && (
        <p className="rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-600 dark:bg-rose-500/10">{error}</p>
      )}

      {status === "on" && !enrolling && (
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6 dark:border-emerald-500/30 dark:bg-emerald-500/10">
          <p className="text-lg font-extrabold text-emerald-700 dark:text-emerald-300">التحقق بخطوتين مفعّل ✓</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            كل دخول للوحة الأدمن هيطلب الكود الـ 6 أرقام من تطبيق الـ Authenticator. احتفظ بجهازك معاك — لو ضاع
            التطبيق من غير نسخة احتياطية، هتحتاج تدخل Supabase Dashboard عشان تلغي العامل.
          </p>
          {confirmUnenroll ? (
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={unenroll}
                disabled={loading}
                className="rounded-full bg-rose-500 px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-95 disabled:opacity-60"
              >
                {loading ? "جاري الإلغاء…" : "أكّد الإلغاء"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmUnenroll(false)}
                className="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-600 dark:border-white/15 dark:bg-white/5 dark:text-slate-300"
              >
                تراجع
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmUnenroll(true)}
              className="mt-4 rounded-full border border-rose-300 bg-white px-5 py-2.5 text-sm font-bold text-rose-600 transition hover:bg-rose-50 dark:border-rose-500/40 dark:bg-white/5"
            >
              إلغاء التحقق بخطوتين
            </button>
          )}
        </div>
      )}

      {status === "off" && !enrolling && (
        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5">
          <p className="text-lg font-extrabold text-ink dark:text-white">التحقق بخطوتين مش مفعّل</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            الدخول حالياً بكلمة السر بس. فعّل الـ TOTP عشان لو حد عرف كلمة السر، ميدخلش لوحة الأدمن من غير موبايلك.
          </p>
          <button
            type="button"
            onClick={startEnroll}
            disabled={loading}
            className="mt-4 rounded-full bg-primary px-6 py-3 font-extrabold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark disabled:opacity-60"
          >
            {loading ? "جاري…" : "تفعيل التحقق بخطوتين"}
          </button>
        </div>
      )}

      {enrolling && (
        <form
          onSubmit={confirmEnroll}
          className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5"
        >
          <p className="text-lg font-extrabold text-ink dark:text-white">اربط تطبيق الـ Authenticator</p>
          <ol className="mt-3 list-decimal space-y-2 pr-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <li>افتح تطبيق Authenticator على موبايلك (Google Authenticator أو Microsoft Authenticator).</li>
            <li>اختار «إضافة حساب» ثم «إدخال مفتاح الإعداد يدوياً».</li>
            <li>انسخ المفتاح اللي تحت والصقه في التطبيق (الاسم: Pixo Admin).</li>
            <li>اكتب الكود الـ 6 أرقام اللي هيظهر لك في التطبيق واضغط «تأكيد التفعيل».</li>
          </ol>
          <div className="mt-4 rounded-2xl bg-mist p-4 dark:bg-white/10">
            <p className="text-xs font-bold text-slate-400">مفتاح الإعداد (سري — متبعتوش لحد)</p>
            <div className="mt-2 flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 dark:bg-night">
              <span className="break-all font-mono text-sm font-bold text-ink dark:text-white" dir="ltr">
                {secret}
              </span>
              <button
                type="button"
                onClick={() => copyText(secret, "secret")}
                className="shrink-0 rounded-full bg-primary px-4 py-2 text-xs font-bold text-white"
              >
                {copied === "secret" ? "تم النسخ ✓" : "نسخ"}
              </button>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              أو انسخ الرابط الكامل (otpauth) لو التطبيق عندك بيدعم الاستيراد منه:
            </p>
            <div className="mt-2 flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 dark:bg-night">
              <span className="break-all font-mono text-xs text-slate-500 dark:text-slate-300" dir="ltr">
                {uri}
              </span>
              <button
                type="button"
                onClick={() => copyText(uri, "uri")}
                className="shrink-0 rounded-full bg-primary px-4 py-2 text-xs font-bold text-white"
              >
                {copied === "uri" ? "تم النسخ ✓" : "نسخ"}
              </button>
            </div>
          </div>
          <div className="mt-4">
            <label htmlFor="mfa-code" className="mb-1.5 block text-sm font-bold text-ink dark:text-white">
              الكود من التطبيق
            </label>
            <input
              id="mfa-code"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, "").slice(0, 6))}
              className={inputCls}
              placeholder="123456"
              inputMode="numeric"
              autoComplete="one-time-code"
              dir="ltr"
              style={{ textAlign: "center", letterSpacing: "0.5em", fontSize: "1.25rem" }}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="mt-4 w-full rounded-full bg-primary py-3.5 font-extrabold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark disabled:opacity-60"
          >
            {loading ? "جاري التأكيد…" : "تأكيد التفعيل"}
          </button>
          <button
            type="button"
            onClick={() => {
              setEnrolling(false);
              setSecret("");
              setUri("");
              setCode("");
              setError("");
            }}
            className="mt-3 w-full text-center text-sm font-bold text-slate-400 transition hover:text-primary"
          >
            إلغاء
          </button>
        </form>
      )}
    </div>
  );
}
