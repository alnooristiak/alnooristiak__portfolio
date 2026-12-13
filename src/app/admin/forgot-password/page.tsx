"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured()) {
      setStatus("error");
      setMessage("Supabase is not configured.");
      return;
    }

    setStatus("sending");
    setMessage("");
    const supabase = createClient();

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/admin/reset-password`,
    });

    if (error) {
      setStatus("error");
      setMessage(error.message);
      return;
    }

    setStatus("sent");
    setMessage(
      "Password recovery link dispatched. Check your inbox to reset your password."
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-grid-pattern bg-grid-24 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-7 shadow-xl">
        <Link
          href="/admin/login"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-500 hover:text-primary mb-5"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
        </Link>

        <h1 className="text-lg font-bold text-slate-900 dark:text-white">
          Reset Admin Password
        </h1>
        <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
          Enter your admin email to receive a Supabase recovery link.
        </p>

        {message && (
          <div
            className={`mt-4 rounded-xl border p-3 font-mono text-xs ${
              status === "error"
                ? "border-rose-500/40 bg-rose-500/10 text-rose-400"
                : "border-accent/40 bg-accent/10 text-accent"
            }`}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@alnooristiak.dev"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-primary focus:outline-none"
          />
          <button
            type="submit"
            disabled={status === "sending"}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 font-mono text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
          >
            <Mail className="h-3.5 w-3.5" />
            {status === "sending" ? "Sending..." : "Send Recovery Link"}
          </button>
        </form>
      </div>
    </div>
  );
}
