import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  isServerSupabaseConfigured,
} from "@/lib/supabase/server";
import { classifyTrafficSource } from "@/lib/traffic-source";

function parseUserAgent(ua: string) {
  const lower = ua.toLowerCase();
  let device_type = "desktop";
  if (/ipad|tablet|playbook|silk/i.test(lower)) {
    device_type = "tablet";
  } else if (/mobile|iphone|ipod|android.*mobile|windows phone/i.test(lower)) {
    device_type = "mobile";
  } else if (/bot|crawler|spider|slurp|googlebot|bingbot/i.test(lower)) {
    device_type = "bot";
  }

  let browser = "Other";
  if (lower.includes("edg/")) browser = "Edge";
  else if (lower.includes("chrome/")) browser = "Chrome";
  else if (lower.includes("firefox/")) browser = "Firefox";
  else if (lower.includes("safari/") && !lower.includes("chrome/"))
    browser = "Safari";

  let os = "Other";
  if (lower.includes("windows")) os = "Windows";
  else if (lower.includes("mac os")) os = "macOS";
  else if (lower.includes("android")) os = "Android";
  else if (lower.includes("iphone") || lower.includes("ipad")) os = "iOS";
  else if (lower.includes("linux")) os = "Linux";

  return { device_type, browser, os };
}

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .slice(0, 12)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const path = String(body?.path || "/").slice(0, 200);
    const pageUrl = String(body?.pageUrl || "").slice(0, 600);
    const clientReferrer = String(body?.referrer || "").slice(0, 400);
    const headerReferrer = request.headers.get("referer") || "";

    const source = classifyTrafficSource(
      clientReferrer || headerReferrer,
      pageUrl
    );

    const ua = request.headers.get("user-agent") || "";
    const { device_type, browser, os } = parseUserAgent(ua);

    if (device_type === "bot" || path.startsWith("/admin")) {
      return NextResponse.json({ ok: true, skipped: true, source });
    }

    if (!isServerSupabaseConfigured()) {
      return NextResponse.json({ ok: true, persisted: false, source });
    }

    const country =
      request.headers.get("x-vercel-ip-country") ||
      request.headers.get("cf-ipcountry") ||
      "Local/Unknown";
    const city = decodeURIComponent(
      request.headers.get("x-vercel-ip-city") || "Unknown"
    );
    const region = request.headers.get("x-vercel-ip-country-region") || "";
    const forwardedFor =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "0.0.0.0";
    const ip_hash = await sha256Hex(forwardedFor);

    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from("visitor_logs").insert({
      path,
      country,
      city,
      region,
      device_type,
      browser,
      os,
      referrer: source,
      ip_hash,
    });

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, persisted: true, source });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
