"use client";

import { useState } from "react";
import { Mail, Send } from "lucide-react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setMessage("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Unable to subscribe right now.");
        return;
      }

      setStatus("success");
      setMessage(
        data.message || "Subscribed to Al Noor Istiak Engineering Dispatch."
      );
      setEmail("");
      setName("");
    } catch {
      setStatus("error");
      setMessage("Network error while subscribing.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface/90 p-5 sm:p-6 shadow-sm"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="space-y-1 max-w-xl">
          <div className="flex items-center gap-2 font-mono text-xs text-primary">
            <Mail className="h-4 w-4 shrink-0" />
            <span>ENGINEERING DISPATCH SUBSCRIPTION</span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Subscribe to Azure, Data &amp; MLOps Deep-Dives
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Zero spam. Only architecture blueprints, Databricks optimizations, and Terraform modules.
          </p>
        </div>

        <div className="w-full lg:max-w-2xl space-y-2.5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name (optional)"
              aria-label="Your name (optional)"
              className="md:col-span-4 w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-primary focus:outline-none"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="engineer@company.com"
              aria-label="Email address"
              className="md:col-span-5 w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-primary focus:outline-none"
            />
            <button
              type="submit"
              disabled={status === "submitting"}
              className="md:col-span-3 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 font-mono text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60 transition-opacity"
            >
              <Send className="h-3.5 w-3.5 shrink-0" />
              <span>{status === "submitting" ? "Sending..." : "Subscribe"}</span>
            </button>
          </div>

          {message && (
            <p
              className={`font-mono text-xs ${
                status === "error" ? "text-rose-500" : "text-accent"
              }`}
            >
              {message}
            </p>
          )}
        </div>
      </div>
    </form>
  );
}
