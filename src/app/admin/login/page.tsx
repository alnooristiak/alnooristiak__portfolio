"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/admin";
  const mfaRequiredParam = searchParams.get("mfa") === "required";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [mfaStep, setMfaStep] = useState(false);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const configured = isSupabaseConfigured();

  useEffect(() => {
    if (!configured || !mfaRequiredParam) return;
    const checkFactors = async () => {
      const supabase = createClient();
      const { data } = await supabase.auth.mfa.listFactors();
      const verified = data?.totp?.find((f) => f.status === "verified");
      if (verified) {
        setFactorId(verified.id);
        setMfaStep(true);
      }
    };
    checkFactors();
  }, [configured, mfaRequiredParam]);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!configured) {
      setError("Supabase environment variables are not configured yet.");
      return;
    }

    setLoading(true);
    setError("");
    const supabase = createClient();

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
      return;
    }

    // Check if user has a verified TOTP factor (2FA enabled)
    const { data: factorsData } = await supabase.auth.mfa.listFactors();
    const verifiedTotp = factorsData?.totp?.find(
      (f) => f.status === "verified"
    );

    if (verifiedTotp) {
      setFactorId(verifiedTotp.id);
      setMfaStep(true);
      setLoading(false);
      return;
    }

    router.push(redirectPath);
    router.refresh();
  };

  const handleVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!factorId) return;

    const cleanCode = totpCode.replace(/\D/g, "");
    if (cleanCode.length !== 6) {
      setError("Please enter a valid 6-digit numeric authenticator code.");
      return;
    }

    setLoading(true);
    setError("");
    const supabase = createClient();

    const { data: challengeData, error: challengeErr } =
      await supabase.auth.mfa.challenge({ factorId });

    if (challengeErr || !challengeData) {
      setError(challengeErr?.message || "Failed to initiate 2FA challenge.");
      setLoading(false);
      return;
    }

    const { error: verifyErr } = await supabase.auth.mfa.verify({
      factorId,
      challengeId: challengeData.id,
      code: cleanCode,
    });

    if (verifyErr) {
      setError(verifyErr.message);
      setLoading(false);
      return;
    }

    await supabase.auth.refreshSession();
    router.push(redirectPath);
    router.refresh();
  };

  return (
    <div className="min-h-screen overflow-x-hidden flex items-center justify-center bg-grid-pattern bg-grid-24 px-4 py-8 sm:py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-5 sm:p-7 shadow-xl">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-500 hover:text-primary mb-5"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Control Plane
        </Link>

        <div className="flex items-center gap-2.5 mb-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 border border-primary/40 text-primary">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">
              Admin Control Plane Auth
            </h1>
            <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              Supabase Auth + Optional TOTP 2FA
            </p>
          </div>
        </div>

        {!configured && (
          <div className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 font-mono text-xs text-amber-300">
            Supabase env vars not set. Configure{" "}
            <code>NEXT_PUBLIC_SUPABASE_URL</code> &amp;{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in <code>.env.local</code>{" "}
            to enable login.
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 font-mono text-xs text-rose-400">
            {error}
          </div>
        )}

        {!mfaStep ? (
          <form onSubmit={handlePasswordLogin} className="mt-6 space-y-4">
            <div>
              <label className="block font-mono text-xs text-slate-600 dark:text-slate-300 mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@alnooristiak.dev"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-slate-600 dark:text-slate-300 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between text-xs font-mono">
              <Link
                href="/admin/forgot-password"
                className="text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 font-mono text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
            >
              <Lock className="h-3.5 w-3.5" />
              {loading ? "Authenticating..." : "Sign In to CMS"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyMfa} className="mt-6 space-y-4">
            <div className="rounded-xl border border-primary/30 bg-primary/10 p-3 font-mono text-xs text-sky-300">
              2FA is active on this account. Enter the 6-digit code from your authenticator app.
            </div>
            <div>
              <label className="block font-mono text-xs text-slate-600 dark:text-slate-300 mb-1.5">
                6-Digit TOTP Code
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                placeholder="123456"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 font-mono text-center text-lg tracking-widest text-slate-900 dark:text-white focus:border-primary focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 font-mono text-xs font-semibold text-slate-950 hover:opacity-90 disabled:opacity-60"
            >
              <KeyRound className="h-3.5 w-3.5" />
              {loading ? "Verifying 2FA..." : "Verify & Enter Control Plane"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center font-mono text-xs text-slate-500">
          Loading Auth Module...
        </div>
      }
    >
      <LoginFormInner />
    </Suspense>
  );
}
