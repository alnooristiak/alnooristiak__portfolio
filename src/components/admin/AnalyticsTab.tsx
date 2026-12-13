"use client";

import { useMemo } from "react";
import {
  CheckCircle2,
  Compass,
  Download,
  Globe,
  Inbox,
  Mail,
  MailOpen,
  Monitor,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { classifyTrafficSource } from "@/lib/traffic-source";
import type {
  ContactMessage,
  NewsletterSubscriber,
  VisitorLog,
} from "@/types/database";

function getSourceBadgeClass(source: string): string {
  switch (source) {
    case "Google Search":
      return "border-sky-500/40 bg-sky-500/10 text-sky-400";
    case "LinkedIn":
      return "border-blue-500/40 bg-blue-500/10 text-blue-400";
    case "GitHub":
      return "border-purple-500/40 bg-purple-500/10 text-purple-300";
    case "Facebook":
      return "border-indigo-500/40 bg-indigo-500/10 text-indigo-400";
    case "Instagram":
      return "border-pink-500/40 bg-pink-500/10 text-pink-400";
    case "X (Twitter)":
      return "border-slate-500/40 bg-slate-500/15 text-slate-300";
    case "Direct":
      return "border-emerald-500/40 bg-emerald-500/10 text-accent";
    default:
      return "border-amber-500/40 bg-amber-500/10 text-amber-300";
  }
}

export function AnalyticsTab({
  subscribers,
  onSubscribersChange,
  contactMessages,
  onContactMessagesChange,
  visitorLogs,
  onNotify,
}: {
  subscribers: NewsletterSubscriber[];
  onSubscribersChange: (next: NewsletterSubscriber[]) => void;
  contactMessages: ContactMessage[];
  onContactMessagesChange: (next: ContactMessage[]) => void;
  visitorLogs: VisitorLog[];
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const unreadCount = useMemo(
    () => contactMessages.filter((m) => !m.is_read).length,
    [contactMessages]
  );

  const countryStats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const log of visitorLogs) {
      const key = log.country || "Unknown";
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [visitorLogs]);

  const deviceStats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const log of visitorLogs) {
      const key = log.device_type || "desktop";
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [visitorLogs]);

  const sourceStats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const log of visitorLogs) {
      const key = classifyTrafficSource(log.referrer || "", log.path || "");
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    const total = visitorLogs.length || 1;
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([source, count]) => ({
        source,
        count,
        pct: Math.round((count / total) * 100),
      }));
  }, [visitorLogs]);

  const exportCsv = () => {
    const headers = ["Email", "Name", "Source", "Subscribed At"];
    const rows = subscribers.map((s) => [
      `"${(s.email || "").replace(/"/g, '""')}"`,
      `"${(s.name || "").replace(/"/g, '""')}"`,
      `"${(s.source || "").replace(/"/g, '""')}"`,
      `"${s.subscribed_at}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `al-noor-istiak-subscribers-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const deleteSubscriber = async (id: string) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("newsletter_subscribers")
      .delete()
      .eq("id", id);
    if (error) onNotify(error.message, true);
    else {
      onSubscribersChange(subscribers.filter((s) => s.id !== id));
      onNotify("Subscriber removed.");
    }
  };

  const toggleReadMessage = async (msg: ContactMessage) => {
    const nextRead = !msg.is_read;
    const supabase = createClient();
    const { error } = await supabase
      .from("contact_messages")
      .update({ is_read: nextRead })
      .eq("id", msg.id);
    if (error) onNotify(error.message, true);
    else {
      onContactMessagesChange(
        contactMessages.map((m) =>
          m.id === msg.id ? { ...m, is_read: nextRead } : m
        )
      );
      onNotify(nextRead ? "Marked message as read." : "Marked message as unread.");
    }
  };

  const deleteMessage = async (id: string) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("contact_messages")
      .delete()
      .eq("id", id);
    if (error) onNotify(error.message, true);
    else {
      onContactMessagesChange(contactMessages.filter((m) => m.id !== id));
      onNotify("Message deleted from inbox.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-5">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Direct Inbox, Audience Subscribers &amp; Visitor Geolocation Telemetry
        </h2>
        <span className="mt-1 inline-block rounded-md border border-primary/25 bg-primary/10 px-2 py-0.5 font-mono text-[11px] text-primary">
          Collects from: Section 05 Direct Message Form, Newsletter Form &amp; Next.js Edge Geo Logger
        </span>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-5">
          <div className="flex items-center justify-between font-mono text-xs text-slate-500">
            <span>UNREAD MESSAGES</span>
            <Inbox className="h-4 w-4 text-accent" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-accent">
            {unreadCount}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-5">
          <div className="flex items-center justify-between font-mono text-xs text-slate-500">
            <span>TRACKED PAGE VIEWS</span>
            <Globe className="h-4 w-4 text-primary" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold">
            {visitorLogs.length}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-5">
          <div className="flex items-center justify-between font-mono text-xs text-slate-500">
            <span>TOP COUNTRY</span>
            <Globe className="h-4 w-4 text-accent" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold">
            {countryStats[0]?.[0] || "—"}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-5">
          <div className="flex items-center justify-between font-mono text-xs text-slate-500">
            <span>SUBSCRIBERS</span>
            <Mail className="h-4 w-4 text-primary" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold">
            {subscribers.length}
          </div>
        </div>
      </div>

      {/* Direct Contact Message Inbox */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Direct Contact Message Inbox ({contactMessages.length})
              </h3>
              {unreadCount > 0 && (
                <span className="rounded-full bg-accent/20 border border-accent/40 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-accent">
                  {unreadCount} Unread
                </span>
              )}
            </div>
            <p className="font-mono text-xs text-slate-500">
              Submitted via Section 05 Send Direct Message form (`/api/contact`).
            </p>
          </div>
        </div>

        {contactMessages.length === 0 ? (
          <p className="font-mono text-xs text-slate-500 py-4 text-center">
            No direct messages received yet.
          </p>
        ) : (
          <div className="space-y-3">
            {contactMessages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-xl border p-4 space-y-2 transition-colors ${
                  msg.is_read
                    ? "border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40"
                    : "border-accent/50 bg-accent/5"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      {!msg.is_read && (
                        <span className="rounded bg-accent px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                          NEW
                        </span>
                      )}
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {msg.subject || "Portfolio Direct Inquiry"}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${getSourceBadgeClass(
                          msg.traffic_source || "Direct"
                        )}`}
                      >
                        Source: {msg.traffic_source || "Direct"}
                      </span>
                    </div>
                    <div className="mt-0.5 font-mono text-xs text-slate-500">
                      From: <span className="text-slate-700 dark:text-slate-200">{msg.name}</span> ·{" "}
                      <a
                        href={`mailto:${msg.email}`}
                        className="text-primary hover:underline"
                      >
                        {msg.email}
                      </a>{" "}
                      · {new Date(msg.created_at).toLocaleString()}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleReadMessage(msg)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-[11px] ${
                        msg.is_read
                          ? "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                          : "border-accent/50 bg-accent/15 text-accent font-semibold"
                      }`}
                    >
                      {msg.is_read ? (
                        <>
                          <MailOpen className="h-3 w-3" /> Mark Unread
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-3 w-3" /> Mark Read
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMessage(msg.id)}
                      className="rounded-lg border border-rose-500/40 p-1.5 text-rose-400 hover:bg-rose-500/10"
                      title="Delete message"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed pt-1 border-t border-slate-200/70 dark:border-slate-800/70">
                  {msg.message}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Top Traffic Sources, Country & Device Breakdown */}
      <div className="grid gap-5 grid-cols-1 md:grid-cols-3">
        <div className="min-w-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-5">
          <h3 className="font-mono text-xs font-semibold uppercase text-primary mb-3 flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5" /> Top Traffic Sources
          </h3>
          {sourceStats.length === 0 ? (
            <p className="font-mono text-xs text-slate-500">
              No source attribution data yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {sourceStats.map(({ source, count, pct }) => (
                <div key={source} className="space-y-1 font-mono text-xs">
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${getSourceBadgeClass(
                        source
                      )}`}
                    >
                      {source}
                    </span>
                    <span className="text-slate-600 dark:text-slate-300 font-bold">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-5">
          <h3 className="font-mono text-xs font-semibold uppercase text-primary mb-3">
            Visitor Countries (Vercel Edge Geo)
          </h3>
          {countryStats.length === 0 ? (
            <p className="font-mono text-xs text-slate-500">
              No geolocation logs recorded yet.
            </p>
          ) : (
            <div className="space-y-2">
              {countryStats.map(([country, count]) => (
                <div
                  key={country}
                  className="flex items-center justify-between font-mono text-xs border-b border-slate-200 dark:border-slate-800 pb-1.5"
                >
                  <span>{country}</span>
                  <span className="text-accent font-bold">{count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-5">
          <h3 className="font-mono text-xs font-semibold uppercase text-primary mb-3 flex items-center gap-1.5">
            <Monitor className="h-3.5 w-3.5" /> Device Breakdown
          </h3>
          {deviceStats.length === 0 ? (
            <p className="font-mono text-xs text-slate-500">
              No device logs recorded yet.
            </p>
          ) : (
            <div className="space-y-2">
              {deviceStats.map(([dev, count]) => (
                <div
                  key={dev}
                  className="flex items-center justify-between font-mono text-xs border-b border-slate-200 dark:border-slate-800 pb-1.5"
                >
                  <span className="capitalize">{dev}</span>
                  <span className="text-primary font-bold">{count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Newsletter Subscribers + CSV Export */}
      <div className="min-w-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Newsletter Subscribers ({subscribers.length})
            </h3>
            <p className="font-mono text-xs text-slate-500">
              Submitted via Section 05 Engineering Dispatch form (`/api/newsletter`).
            </p>
          </div>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 font-mono text-xs font-semibold text-slate-950 hover:opacity-90"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Subscribed</th>
                <th className="py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {subscribers.map((sub) => (
                <tr
                  key={sub.id}
                  className="border-b border-slate-100 dark:border-slate-800/70"
                >
                  <td className="py-2 pr-4">{sub.email}</td>
                  <td className="py-2 pr-4 text-slate-500">{sub.name || "—"}</td>
                  <td className="py-2 pr-4 text-slate-500">
                    {new Date(sub.subscribed_at).toLocaleDateString()}
                  </td>
                  <td className="py-2 text-right">
                    <button
                      type="button"
                      onClick={() => deleteSubscriber(sub.id)}
                      className="text-rose-400 hover:text-rose-300"
                      title="Remove subscriber"
                    >
                      <Trash2 className="h-3.5 w-3.5 inline" />
                    </button>
                  </td>
                </tr>
              ))}
              {subscribers.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-4 text-center text-slate-500">
                    No subscribers yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Geolocation Telemetry Logs */}
      <div className="min-w-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface p-4 sm:p-5">
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
          Recent Visitor Geolocation Logs
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 pr-3">Time</th>
                <th className="py-2 pr-3">Country / City</th>
                <th className="py-2 pr-3">Device / Browser</th>
                <th className="py-2 pr-3">Path</th>
                <th className="py-2">Traffic Source</th>
              </tr>
            </thead>
            <tbody>
              {visitorLogs.slice(0, 30).map((log) => {
                const cleanSource = classifyTrafficSource(
                  log.referrer || "",
                  log.path || ""
                );
                return (
                  <tr
                    key={log.id}
                    className="border-b border-slate-100 dark:border-slate-800/70"
                  >
                    <td className="py-2 pr-3 text-slate-500 whitespace-nowrap">
                      {new Date(log.visited_at).toLocaleString()}
                    </td>
                    <td className="py-2 pr-3">
                      {log.country} · {log.city}
                    </td>
                    <td className="py-2 pr-3">
                      {log.device_type} ({log.browser} / {log.os})
                    </td>
                    <td className="py-2 pr-3 text-primary">{log.path}</td>
                    <td className="py-2">
                      <span
                        className={`inline-block rounded border px-2 py-0.5 text-[10px] font-semibold ${getSourceBadgeClass(
                          cleanSource
                        )}`}
                      >
                        {cleanSource}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {visitorLogs.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-4 text-center text-slate-500">
                    No visitor telemetry captured yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
