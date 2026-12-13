"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LogOut, ShieldOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function UnauthorizedAdminView({ email }: { email: string }) {
  const router = useRouter();

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-grid-pattern bg-grid-24 px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-rose-500/40 bg-white dark:bg-surface p-8 shadow-xl space-y-5">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-400">
            <ShieldOff className="h-6 w-6" />
          </span>
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-rose-400">
              HTTP 403 // ACCESS DENIED
            </p>
            <h1 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
              Unauthorized Email — Contact Root Admin (`alnooristiak@gmail.com`)
            </h1>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4 font-mono text-xs space-y-1.5 text-slate-600 dark:text-slate-300">
          <div>
            <span className="text-slate-500">SIGNED IN AS: </span>
            <span className="text-rose-400 font-semibold">{email}</span>
          </div>
          <div>
            This account is authenticated with Supabase, but is not listed in{" "}
            <code>public.admin_users</code>.
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 font-mono text-xs text-slate-700 dark:text-slate-200 hover:border-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Portfolio
          </Link>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 font-mono text-xs font-semibold text-white hover:bg-rose-500"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
