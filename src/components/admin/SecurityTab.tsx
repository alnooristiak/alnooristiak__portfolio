"use client";

import { useEffect, useState } from "react";
import {
  KeyRound,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type {
  AdminRole,
  AdminUserRecord,
  SiteSettings,
} from "@/types/database";

type TotpFactor = {
  id: string;
  friendly_name?: string;
  status: string;
};

const ROOT_ADMIN_EMAIL = "alnooristiak@gmail.com";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function RoleBadge({ role }: { role: AdminRole }) {
  if (role === "root") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-400">
        <Lock className="h-3 w-3" /> LOCKED · ROOT OWNER
      </span>
    );
  }
  if (role === "admin") {
    return (
      <span className="rounded-md border border-primary/40 bg-primary/15 px-2 py-0.5 font-mono text-[10px] font-bold text-primary">
        ADMIN
      </span>
    );
  }
  return (
    <span className="rounded-md border border-accent/40 bg-accent/15 px-2 py-0.5 font-mono text-[10px] font-bold text-accent">
      EDITOR
    </span>
  );
}

export function SecurityTab({
  settings,
  onSettingsChange,
  currentAdminRole,
  currentUserEmail,
  adminUsers,
  onAdminUsersChange,
  onNotify,
}: {
  settings: SiteSettings;
  onSettingsChange: (next: SiteSettings) => void;
  currentAdminRole: AdminRole;
  currentUserEmail: string;
  adminUsers: AdminUserRecord[];
  onAdminUsersChange: (next: AdminUserRecord[]) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [factors, setFactors] = useState<TotpFactor[]>([]);
  const [qrCode, setQrCode] = useState<string>("");
  const [secret, setSecret] = useState<string>("");
  const [pendingFactorId, setPendingFactorId] = useState<string>("");
  const [verifyCode, setVerifyCode] = useState<string>("");
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminRole, setNewAdminRole] = useState<"admin" | "editor">("editor");
  const [busy, setBusy] = useState(false);

  const canManageTeam =
    currentAdminRole === "root" || currentAdminRole === "admin";
  const isRoot = currentAdminRole === "root";

  const loadFactors = async () => {
    const supabase = createClient();
    const { data } = await supabase.auth.mfa.listFactors();
    const verifiedOnly = ((data?.totp as TotpFactor[]) || []).filter(
      (f) => f.status === "verified"
    );
    setFactors(verifiedOnly);
  };

  useEffect(() => {
    loadFactors();
  }, []);

  const toggleRequire2FA = async () => {
    const nextVal = !settings.require_2fa;
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("site_settings")
      .upsert({ id: 1, require_2fa: nextVal });
    setBusy(false);

    if (error) {
      onNotify(error.message, true);
      return;
    }

    onSettingsChange({ ...settings, require_2fa: nextVal });
    onNotify(
      nextVal
        ? "Two-Factor Authentication enforcement enabled."
        : "Two-Factor Authentication enforcement turned OFF."
    );
  };

  const startEnrollTotp = async () => {
    setBusy(true);
    const supabase = createClient();

    // Unenroll any leftover unverified TOTP factors so stale secrets never conflict
    const { data: existingData } = await supabase.auth.mfa.listFactors();
    const allFactors = [
      ...((existingData?.all as Array<TotpFactor & { factor_type?: string }>) || []),
      ...((existingData?.totp as Array<TotpFactor & { factor_type?: string }>) || []),
    ];
    const seenIds = new Set<string>();
    for (const f of allFactors) {
      if (f.id && f.status === "unverified" && !seenIds.has(f.id)) {
        seenIds.add(f.id);
        await supabase.auth.mfa.unenroll({ factorId: f.id });
      }
    }

    const { data, error } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: `Admin Authenticator ${new Date().toISOString().slice(11, 19)}`,
    });
    setBusy(false);

    if (error || !data) {
      onNotify(error?.message || "Failed to start 2FA enrollment.", true);
      return;
    }

    setPendingFactorId(data.id);
    setQrCode(data.totp.qr_code);
    setSecret(data.totp.secret);
    setVerifyCode("");
  };

  const handleVerifyTotp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingFactorId) return;

    const cleanCode = verifyCode.replace(/\D/g, "");
    if (cleanCode.length !== 6) {
      onNotify("Enter a valid 6-digit numeric TOTP code.", true);
      return;
    }

    setBusy(true);
    const supabase = createClient();

    const { data: challengeData, error: challengeErr } =
      await supabase.auth.mfa.challenge({ factorId: pendingFactorId });

    if (challengeErr || !challengeData) {
      setBusy(false);
      onNotify(
        challengeErr?.message || "Failed to start 2FA verification challenge.",
        true
      );
      return;
    }

    const { error: verifyErr } = await supabase.auth.mfa.verify({
      factorId: pendingFactorId,
      challengeId: challengeData.id,
      code: cleanCode,
    });

    if (verifyErr) {
      setBusy(false);
      onNotify(verifyErr.message, true);
      return;
    }

    await supabase.auth.refreshSession();
    setBusy(false);
    setQrCode("");
    setSecret("");
    setPendingFactorId("");
    setVerifyCode("");
    await loadFactors();
    onNotify("Authenticator 2FA verified and activated!");
  };

  const unenrollFactor = async (id: string) => {
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.auth.mfa.unenroll({ factorId: id });
    setBusy(false);

    if (error) {
      onNotify(error.message, true);
      return;
    }
    await loadFactors();
    onNotify("2FA factor removed.");
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageTeam) {
      onNotify("Only Root Owner or Admins can add authorized emails.", true);
      return;
    }

    const email = newAdminEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      onNotify("Please enter a valid email address.", true);
      return;
    }
    if (email === ROOT_ADMIN_EMAIL) {
      onNotify("Root Owner alnooristiak@gmail.com is permanent and immutable.", true);
      return;
    }

    const assignedRole: "admin" | "editor" =
      newAdminRole === "admin" && isRoot ? "admin" : "editor";

    setBusy(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("admin_users")
      .insert({
        email,
        role: assignedRole,
        added_by: currentUserEmail || ROOT_ADMIN_EMAIL,
      })
      .select()
      .single();
    setBusy(false);

    if (error) {
      onNotify(error.message, true);
      return;
    }

    if (data) {
      onAdminUsersChange([...adminUsers, data as AdminUserRecord]);
    }
    setNewAdminEmail("");
    setNewAdminRole("editor");
    onNotify(`Added "${email}" as ${assignedRole.toUpperCase()}.`);
  };

  const handleChangeRole = async (
    target: AdminUserRecord,
    nextRole: "admin" | "editor"
  ) => {
    if (target.email.toLowerCase() === ROOT_ADMIN_EMAIL) {
      onNotify("Root Owner role cannot be changed.", true);
      return;
    }
    if (!isRoot) {
      onNotify("Only the Root Owner can promote or demote Admin roles.", true);
      return;
    }
    if (!UUID_REGEX.test(target.id)) return;

    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("admin_users")
      .update({ role: nextRole })
      .eq("id", target.id);
    setBusy(false);

    if (error) {
      onNotify(error.message, true);
      return;
    }

    onAdminUsersChange(
      adminUsers.map((a) => (a.id === target.id ? { ...a, role: nextRole } : a))
    );
    onNotify(`Updated "${target.email}" to ${nextRole.toUpperCase()}.`);
  };

  const handleRemoveAdmin = async (target: AdminUserRecord) => {
    if (target.email.toLowerCase() === ROOT_ADMIN_EMAIL) {
      onNotify("Root Owner alnooristiak@gmail.com cannot be deleted.", true);
      return;
    }
    if (!canManageTeam) return;
    if (target.role === "admin" && !isRoot) {
      onNotify("Only Root Owner can remove Admin accounts.", true);
      return;
    }

    if (!UUID_REGEX.test(target.id)) {
      onAdminUsersChange(adminUsers.filter((a) => a.id !== target.id));
      return;
    }

    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("admin_users")
      .delete()
      .eq("id", target.id);
    setBusy(false);

    if (error) {
      onNotify(error.message, true);
      return;
    }

    onAdminUsersChange(adminUsers.filter((a) => a.id !== target.id));
    onNotify(`Removed "${target.email}" from authorized admin access.`);
  };

  return (
    <div className="space-y-6">
      {/* 1. Admin Access & Role Management */}
      <div className="min-w-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Admin Access &amp; Role Management
              </h2>
            </div>
            <span className="inline-block rounded-md border border-primary/25 bg-primary/10 px-2 py-0.5 font-mono text-[11px] text-primary">
              Controls who can log into /admin and their permission level
            </span>
          </div>

          <div className="font-mono text-xs text-slate-500">
            Your Role:{" "}
            <span className="font-bold text-primary uppercase">
              {currentAdminRole === "root" ? "Root Owner" : currentAdminRole}
            </span>
          </div>
        </div>

        {!canManageTeam ? (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 font-mono text-xs text-amber-300">
            Read-Only Mode: Editors can manage portfolio content, projects, skills, and gallery, while team access control is restricted to Admins and Root Owner.
          </div>
        ) : (
          <form
            onSubmit={handleAddAdmin}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-3"
          >
            <div className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
              Add Admin Email
            </div>
            <div className="grid gap-3 sm:grid-cols-12">
              <input
                type="email"
                required
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
                placeholder="teammate@example.com"
                className="sm:col-span-6 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
              />
              <select
                value={newAdminRole}
                onChange={(e) =>
                  setNewAdminRole(
                    e.target.value === "admin" && isRoot ? "admin" : "editor"
                  )
                }
                className="sm:col-span-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-xs"
              >
                <option value="editor">Editor (CMS &amp; Content)</option>
                {isRoot && (
                  <option value="admin">Admin (Full Access)</option>
                )}
              </select>
              <button
                type="submit"
                disabled={busy}
                className="sm:col-span-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2 font-mono text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
              >
                <UserPlus className="h-3.5 w-3.5" /> Add Email
              </button>
            </div>
            <p className="font-mono text-[11px] text-slate-500">
              Note: Newly added emails must also have a login account created in{" "}
              <strong>Supabase Authentication → Users</strong> (or via invite/signup) to sign in at{" "}
              <code>/admin/login</code>.
            </p>
          </form>
        )}

        {/* Authorized Admins Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2.5 pr-4">Email</th>
                <th className="py-2.5 pr-4">Role</th>
                <th className="py-2.5 pr-4">Added By</th>
                <th className="py-2.5 pr-4">Added On</th>
                <th className="py-2.5 text-right">Controls</th>
              </tr>
            </thead>
            <tbody>
              {adminUsers.map((member) => {
                const isImmutableRoot =
                  member.email.trim().toLowerCase() === ROOT_ADMIN_EMAIL ||
                  member.role === "root";
                const canModifyRow =
                  !isImmutableRoot &&
                  canManageTeam &&
                  (isRoot || member.role === "editor");

                return (
                  <tr
                    key={member.id}
                    className="border-b border-slate-100 dark:border-slate-800/70"
                  >
                    <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white">
                      {member.email}
                    </td>
                    <td className="py-3 pr-4">
                      <RoleBadge role={member.role} />
                    </td>
                    <td className="py-3 pr-4 text-slate-500">
                      {member.added_by || "system"}
                    </td>
                    <td className="py-3 pr-4 text-slate-500 whitespace-nowrap">
                      {new Date(member.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 text-right">
                      {isImmutableRoot ? (
                        <span className="text-[11px] text-amber-400">
                          Immutable
                        </span>
                      ) : canModifyRow ? (
                        <div className="inline-flex items-center gap-2">
                          {isRoot && (
                            <select
                              disabled={busy}
                              value={member.role}
                              onChange={(e) =>
                                handleChangeRole(
                                  member,
                                  e.target.value === "admin"
                                    ? "admin"
                                    : "editor"
                                )
                              }
                              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 text-[11px]"
                            >
                              <option value="editor">Editor</option>
                              <option value="admin">Admin</option>
                            </select>
                          )}
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleRemoveAdmin(member)}
                            className="rounded-lg border border-rose-500/40 p-1.5 text-rose-400 hover:bg-rose-500/10"
                            title="Remove access"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-500">
                          Restricted
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Global 2FA On/Off Switch */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          {settings.require_2fa ? (
            <ShieldCheck className="h-6 w-6 text-accent mt-0.5" />
          ) : (
            <ShieldAlert className="h-6 w-6 text-amber-400 mt-0.5" />
          )}
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Two-Factor Authentication (2FA) Switch
            </h2>
            <span className="mt-1 inline-block rounded-md border border-primary/25 bg-primary/10 px-2 py-0.5 font-mono text-[11px] text-primary">
              Applies to: `/admin/login` Session Verification &amp; Middleware AAL2 Guard
            </span>
            <p className="font-mono text-xs text-slate-500 dark:text-slate-400 mt-1">
              Toggle 2FA enforcement for Admin Control Plane sessions. Enroll a TOTP authenticator below when ON.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={toggleRequire2FA}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 font-mono text-xs font-semibold transition-colors ${
            settings.require_2fa
              ? "bg-accent text-slate-950"
              : "border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200"
          }`}
        >
          2FA Policy: {settings.require_2fa ? "ON" : "OFF"}
        </button>
      </div>

      {/* 3. TOTP Authenticator Management */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              TOTP Authenticator Devices
            </h3>
            <p className="font-mono text-xs text-slate-500">
              Used during `/admin/login` 6-digit verification (Google Authenticator, 1Password, Authy, Microsoft Authenticator).
            </p>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={startEnrollTotp}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 font-mono text-xs font-semibold text-white hover:opacity-90"
          >
            <KeyRound className="h-3.5 w-3.5" /> Enroll New Authenticator
          </button>
        </div>

        {factors.length > 0 && (
          <div className="space-y-2">
            {factors.map((f) => (
              <div
                key={f.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 px-4 py-3 font-mono text-xs"
              >
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {f.friendly_name || "TOTP Factor"}
                  </span>
                  <span className="ml-2 rounded bg-accent/15 px-2 py-0.5 text-[10px] text-accent">
                    {f.status}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => unenrollFactor(f.id)}
                  className="inline-flex items-center gap-1 text-rose-400 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Disable
                </button>
              </div>
            ))}
          </div>
        )}

        {qrCode && (
          <form
            onSubmit={handleVerifyTotp}
            className="rounded-xl border border-primary/40 bg-slate-950 p-4 sm:p-5 space-y-4 text-slate-100"
          >
            <div className="font-mono text-xs text-sky-300">
              Scan this QR code with your authenticator app, then enter the 6-digit code:
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-6">
              <div className="rounded-xl bg-white p-3 w-[204px] h-[204px] shrink-0 flex items-center justify-center self-center sm:self-start">
                {qrCode.startsWith("<svg") ? (
                  <div
                    className="w-[180px] h-[180px]"
                    dangerouslySetInnerHTML={{ __html: qrCode }}
                  />
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={qrCode}
                    alt="2FA TOTP QR Code"
                    width={180}
                    height={180}
                    className="h-[180px] w-[180px] object-contain"
                  />
                )}
              </div>
              <div className="space-y-3 flex-1 min-w-0">
                <div className="font-mono text-[11px] text-slate-400">
                  Manual Setup Secret:
                  <div className="mt-1 rounded bg-slate-900 px-3 py-1.5 text-emerald-300 select-all break-all">
                    {secret}
                  </div>
                </div>
                <div className="flex flex-col xs:flex-row sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={8}
                    required
                    value={verifyCode}
                    onChange={(e) => setVerifyCode(e.target.value)}
                    placeholder="000000"
                    className="w-full sm:w-40 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-center tracking-widest text-white"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full sm:w-auto rounded-xl bg-accent px-4 py-2 font-mono text-xs font-semibold text-slate-950"
                  >
                    {busy ? "Verifying..." : "Verify & Activate"}
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
