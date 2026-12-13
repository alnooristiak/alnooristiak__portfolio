function matchDomain(host: string, base: string): boolean {
  return host === base || host.endsWith(`.${base}`);
}

function normalizeSourceLabel(raw: string): string {
  const lower = raw.trim().toLowerCase();
  if (!lower) return "";
  if (lower.includes("google")) return "Google Search";
  if (
    lower.includes("bing") ||
    lower.includes("duckduckgo") ||
    lower.includes("yahoo")
  ) {
    return "Bing / Search";
  }
  if (lower.includes("linkedin") || lower === "lnkd") return "LinkedIn";
  if (lower.includes("github")) return "GitHub";
  if (lower.includes("facebook") || lower === "fb") return "Facebook";
  if (lower.includes("instagram") || lower === "ig") return "Instagram";
  if (lower === "x" || lower.includes("twitter") || lower === "t.co") {
    return "X (Twitter)";
  }
  if (lower === "direct") return "Direct";
  return raw.trim().slice(0, 60);
}

export function classifyTrafficSource(
  referrer: string,
  pageUrl: string
): string {
  let pageHost = "";

  // 1. Check URL query parameters (utm_source, ref, source) first
  if (pageUrl && pageUrl.trim().length > 0) {
    try {
      const parsedUrl = new URL(
        pageUrl.startsWith("http") ? pageUrl : `https://example.com${pageUrl}`
      );
      pageHost = pageUrl.startsWith("http")
        ? parsedUrl.hostname.toLowerCase().replace(/^www\./, "")
        : "";

      const paramSource =
        parsedUrl.searchParams.get("utm_source") ||
        parsedUrl.searchParams.get("ref") ||
        parsedUrl.searchParams.get("source");

      if (paramSource && paramSource.trim().length > 0) {
        return normalizeSourceLabel(paramSource);
      }
    } catch {
      // Ignore malformed pageUrl
    }
  }

  // 2. Fall back to referrer hostname classification
  const trimmedRef = (referrer || "").trim();
  if (!trimmedRef || trimmedRef.toLowerCase() === "direct") {
    return "Direct";
  }

  // If already classified cleanly, preserve canonical label
  const preNormalized = normalizeSourceLabel(trimmedRef);
  if (!trimmedRef.includes("://") && !trimmedRef.includes(".")) {
    return preNormalized || "Direct";
  }

  try {
    const refUrl = new URL(
      trimmedRef.startsWith("http") ? trimmedRef : `https://${trimmedRef}`
    );
    const host = refUrl.hostname.toLowerCase().replace(/^www\./, "");

    if (!host || (pageHost && host === pageHost)) {
      return "Direct";
    }

    if (/^(?:[a-z0-9-]+\.)*google\.[a-z.]+$/i.test(host)) {
      return "Google Search";
    }
    if (
      matchDomain(host, "bing.com") ||
      matchDomain(host, "duckduckgo.com") ||
      matchDomain(host, "yahoo.com")
    ) {
      return "Bing / Search";
    }
    if (matchDomain(host, "linkedin.com") || matchDomain(host, "lnkd.in")) {
      return "LinkedIn";
    }
    if (matchDomain(host, "github.com")) {
      return "GitHub";
    }
    if (
      matchDomain(host, "facebook.com") ||
      matchDomain(host, "fb.com")
    ) {
      return "Facebook";
    }
    if (matchDomain(host, "instagram.com")) {
      return "Instagram";
    }
    if (
      matchDomain(host, "x.com") ||
      matchDomain(host, "t.co") ||
      matchDomain(host, "twitter.com")
    ) {
      return "X (Twitter)";
    }

    return host.slice(0, 80);
  } catch {
    return "Direct";
  }
}
