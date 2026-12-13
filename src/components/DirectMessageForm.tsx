"use client";

import { useState } from "react";
import { MessageSquare, Send } from "lucide-react";
import { getStoredTrafficSource } from "@/components/TrafficTracker";
import { classifyTrafficSource } from "@/lib/traffic-source";

export function DirectMessageForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setFeedback("");

    try {
      const storedSource = getStoredTrafficSource();
      const traffic_source =
        storedSource && storedSource !== "Direct"
          ? storedSource
          : classifyTrafficSource(
              typeof document !== "undefined" ? document.referrer : "",
              typeof window !== "undefined" ? window.location.href : ""
            );

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          subject,
          message,
          traffic_source,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Unable to send message right now.");
        return;
      }

      setStatus("success");
      setFeedback(data.message || "Direct message delivered.");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setStatus("error");
      setFeedback("Network error while sending message.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface/90 p-6 shadow-sm"
    >
      <div className="flex items-center gap-2 font-mono text-xs text-accent mb-2">
        <MessageSquare className="h-4 w-4" />
        DIRECT UPLINK MESSAGE
      </div>
      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
        Send Direct Message
      </h3>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        Recruiting for Azure Data / Cloud / MLOps roles or architecture consulting? Send a direct message to my inbox.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name *"
          className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-primary focus:outline-none"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com *"
          className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-primary focus:outline-none"
        />
      </div>

      <div className="mt-3 space-y-3">
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject (e.g. Data Engineer Opportunity / Consulting)"
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-primary focus:outline-none"
        />
        <textarea
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Write your message..."
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-primary focus:outline-none"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <button
          type="submit"
          disabled={status === "submitting"}
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 font-mono text-xs font-semibold text-slate-950 hover:opacity-90 disabled:opacity-60 transition-opacity"
        >
          <Send className="h-3.5 w-3.5" />
          {status === "submitting" ? "Transmitting..." : "Send Direct Message"}
        </button>

        {feedback && (
          <p
            className={`font-mono text-xs ${
              status === "error" ? "text-rose-500" : "text-accent"
            }`}
          >
            {feedback}
          </p>
        )}
      </div>
    </form>
  );
}
