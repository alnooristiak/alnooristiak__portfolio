"use client";

import { useState } from "react";
import { Check, Link2, MessageCircle, Share2 } from "lucide-react";

export function ProjectShareToolbar({
  slug,
  title,
  siteUrl,
  compact = false,
}: {
  slug: string;
  title: string;
  siteUrl?: string;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const getShareUrl = () => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/projects/${slug}`;
    }
    const base = (siteUrl || "https://alnooristiak.vercel.app").replace(
      /\/+$/,
      ""
    );
    return `${base}/projects/${slug}`;
  };

  const handleCopy = async () => {
    const url = getShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy project link:", url);
    }
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 font-mono text-xs text-slate-600 dark:text-slate-300 hover:border-primary hover:text-primary transition-colors"
        title="Copy direct project case study link"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-accent" />
            <span className="text-accent">Copied!</span>
          </>
        ) : (
          <>
            <Share2 className="h-3.5 w-3.5" />
            <span>Share</span>
          </>
        )}
      </button>
    );
  }

  const resolvedBase = (siteUrl || "https://alnooristiak.vercel.app").replace(
    /\/+$/,
    ""
  );
  const canonicalUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/projects/${slug}`
      : `${resolvedBase}/projects/${slug}`;
  const encodedUrl = encodeURIComponent(canonicalUrl);
  const encodedTitle = encodeURIComponent(`${title} — Al Noor Istiak Mahmud`);
  const encodedWhatsapp = encodeURIComponent(`${title}\n${canonicalUrl}`);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/10 px-3 py-1.5 font-mono text-xs font-semibold text-primary hover:bg-primary/20 transition-colors"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-accent" />
            <span className="text-accent">Copied!</span>
          </>
        ) : (
          <>
            <Link2 className="h-3.5 w-3.5" />
            <span>Copy Direct Link</span>
          </>
        )}
      </button>

      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 font-mono text-xs text-slate-700 dark:text-slate-200 hover:border-primary hover:text-primary transition-colors"
      >
        LinkedIn
      </a>

      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 font-mono text-xs text-slate-700 dark:text-slate-200 hover:border-primary hover:text-primary transition-colors"
      >
        X / Twitter
      </a>

      <a
        href={`https://wa.me/?text=${encodedWhatsapp}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 font-mono text-xs text-slate-700 dark:text-slate-200 hover:border-accent hover:text-accent transition-colors"
      >
        <MessageCircle className="h-3.5 w-3.5" />
        WhatsApp
      </a>
    </div>
  );
}
