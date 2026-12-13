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
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface/90 p-6 shadow-sm"
    >
      <div className="flex items-center gap-2 font-mono text-xs text-primary mb-2">
        <Mail className="h-4 w-4" />
        ENGINEERING DISPATCH SUBSCRIPTION
      </div>
      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
        Subscribe to Azure, Data &amp; MLOps Deep-Dives
      </h3>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        Zero spam. Only architecture blueprints, Databricks optimizations, and Terraform modules.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name (optional)"
          className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-primary focus:outline-none"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="engineer@company.com"
          className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-primary focus:outline-none"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <button
          type="submit"
          disabled={status === "submitting"}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 font-mono text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60 transition-opacity"
        >
          <Send className="h-3.5 w-3.5" />
          {status === "submitting" ? "Dispatching..." : "Subscribe"}
        </button>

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
    </form>
  );
}
