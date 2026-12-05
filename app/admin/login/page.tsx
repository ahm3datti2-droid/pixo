"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getBrowserClient } from "@/lib/supabase";
import { adminFetch } from "@/lib/admin-client";
import Logo from "@/components/Logo";

type BrowserClient = NonNullable<ReturnType<typeof getBrowserClient>>;

/** بيبدأ تحدي TOTP لو الحساب عنده عامل متفعّل — بيرجع null لو مفيش عامل. */
async function beginTotpChallenge(
  supabase: BrowserClient
): Promise<{ factorId: string; challengeId: string } | null> {
  const { data: factors } = await supabase.auth.mfa.listFactors();
  const factor = factors?.totp?.find((f) => f.status === "verified");
  if (!factor) return null;
  const { data: challenge, error } = await supabase.auth.mfa.challenge({ factorId: factor.id });
  if (error || !challenge) return null;
  return { factorId: factor.id, challengeId: challenge.id };
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // خطوة التحقق بخطوتين — بتظهر بس لو الحساب مفعّل عليه TOTP
  const [mfaStep, setMfaStep] = useState(false);
  const [factorId, setFactorId] = useState("");
  const [challengeId, setChallengeId] = useState("");
  const [code, setCode] = useState("");

  // لو فيه جلسة أصلاً (مثلاً الحارس رجّعك هنا عشان الـ TOTP)،
  // اعرض خطوة الكود على طول من غير ما تطلب كلمة السر تاني.
  useEffect(() => {
    (async () => {
      const supabase = getBrowserClient();
      if (!supabase) return;
      const { data } = await supabase.auth.getSession();
      if (!data.session) return;
      const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal?.nextLevel === "aal2") {
        const started = await beginTotpChallenge(supabase);
        if (started) {
          setFactorId(started.factorId);
          setChallengeId(started.challengeId);
          setMfaStep(true);
        }
      } else if (aal?.currentLevel === "aal2") {
        const res = await adminFetch("/api/admin/me");
        if (res.ok) router.replace("/admin");
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function finishLogin(supabase: BrowserClient) {
    const res = await adminFetch("/api/admin/me");
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      await supabase.auth.signOut();
      setError((data as { error?: string }).error ?? "الإيميل ده مش أدمن");
      return;
    }
    router.replace("/admin");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const supabase = getBrowserClient();
    if (!supabase) {
      setError("Supabase مش مضبوط — ضيف مفاتيح Supabase في ملف .env.local (شوف README)");
      return;
    }
    setLoading(true);
    try {
      const { error: signError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (signError) {
        setError("الإيميل أو كلمة السر غلط — حاول تاني");
        return;
      }
      const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal?.nextLevel === "aal2") {
        const started = await beginTotpChallenge(supabase);
        if (!started) {
          await supabase.auth.signOut();
          setError("التحقق بخطوتين مطلوب بس مفيش جهاز مسجّل على الحساب — كلّم الأدمن");
          return;
        }
        setFactorId(started.factorId);
        setChallengeId(started.challengeId);
        setMfaStep(true);
        return;
      }
      await finishLogin(supabase);
    } catch {
      setError("تعذر الاتصال بالسيرفر — حاول تاني");
    } finally {
      setLoading(false);
    }
  }

  async function submitCode(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const supabase = getBrowserClient();
    if (!supabase) return;
    if (code.trim().length !== 6) {
      setError("اكتب الكود الـ 6 أرقام من تطبيق الـ Authenticator");
      return;
    }
    setLoading(true);
    try {
      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId,
        challengeId,
        code: code.trim(),
      });
      if (verifyError) {
        setError("الكود غلط أو انتهت صلاحيته — اكتب الكود الحالي من التطبيق");
        return;
      }
      await finishLogin(supabase);
    } catch {
      setError("تعذر الاتصال بالسيرفر — حاول تاني");
    } finally {
      setLoading(false);
    }
  }

  async function backToPassword() {
    const supabase = getBrowserClient();
    if (supabase) await supabase.auth.signOut();
    setMfaStep(false);
    setCode("");
    setError("");
  }

  const inputCls =
    "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-white/15 dark:bg-white/5 dark:text-white";

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-white/5">
        <div className="flex justify-center">
          <Logo className="h-10 w-auto" />
        </div>
        <h1 className="mt-5 text-center text-2xl font-extrabold text-ink dark:text-white">دخول لوحة الأدمن</h1>
        {mfaStep ? (
          <>
            <p className="mt-2 text-center text-sm text-slate-500 dark:text-slate-400">
              الحساب ده عليه تحقق بخطوتين — اكتب الكود الـ 6 أرقام من تطبيق الـ Authenticator
            </p>
            <form onSubmit={submitCode} className="mt-6 space-y-4">
              <div>
                <label htmlFor="login-code" className="mb-1.5 block text-sm font-bold text-ink dark:text-white">
                  كود التحقق
                </label>
                <input
                  id="login-code"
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
              {error && (
                <p className="rounded-2xl bg-rose-50 p-3 text-sm font-semibold text-rose-600 dark:bg-rose-500/10">{error}</p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-primary py-3.5 font-extrabold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark disabled:opacity-60"
              >
                {loading ? "جاري التحقق…" : "تأكيد الكود"}
              </button>
              <button
                type="button"
                onClick={backToPassword}
                className="w-full text-center text-sm font-bold text-slate-400 transition hover:text-primary"
              >
                ← رجوع لتسجيل الدخول
              </button>
            </form>
          </>
        ) : (
          <>
            <p className="mt-2 text-center text-sm text-slate-500 dark:text-slate-400">
              سجّل دخولك بالإيميل وكلمة السر اللي عملتهم في Supabase
            </p>
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="login-email" className="mb-1.5 block text-sm font-bold text-ink dark:text-white">
                  الإيميل
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputCls}
                  placeholder="admin@pixo.com"
                  dir="ltr"
                  style={{ textAlign: "right" }}
                />
              </div>
              <div>
                <label htmlFor="login-password" className="mb-1.5 block text-sm font-bold text-ink dark:text-white">
                  كلمة السر
                </label>
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputCls}
                  placeholder="••••••••"
                  dir="ltr"
                  style={{ textAlign: "right" }}
                />
              </div>
              {error && (
                <p className="rounded-2xl bg-rose-50 p-3 text-sm font-semibold text-rose-600 dark:bg-rose-500/10">{error}</p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-primary py-3.5 font-extrabold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark disabled:opacity-60"
              >
                {loading ? "جاري تسجيل الدخول…" : "تسجيل الدخول"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
