import { NextFetchEvent, NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

const PUBLIC_ADMIN_AUTH_ROUTES = new Set([
  "/admin/login",
  "/admin/forgot-password",
  "/admin/reset-password",
]);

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
  else if (lower.includes("safari/") && !lower.includes("chrome/")) browser = "Safari";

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

export async function middleware(request: NextRequest, event: NextFetchEvent) {
  const { pathname } = request.nextUrl;

  const { supabaseResponse, supabase, user } = await updateSession(request);

  // 1. Protect /admin routes (when Supabase is configured)
  if (pathname.startsWith("/admin") && !PUBLIC_ADMIN_AUTH_ROUTES.has(pathname)) {
    if (supabase && !user) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Enforce 2FA (AAL2) if enabled in site_settings or user has verified TOTP factors
    if (supabase && user) {
      try {
        const [{ data: aalData }, { data: settingsData }] = await Promise.all([
          supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
          supabase.from("site_settings").select("require_2fa").eq("id", 1).maybeSingle(),
        ]);

        const needsMfa =
          (aalData?.nextLevel === "aal2" && aalData?.currentLevel !== "aal2") ||
          (settingsData?.require_2fa && aalData?.currentLevel !== "aal2");

        if (needsMfa && aalData?.nextLevel === "aal2") {
          const mfaUrl = new URL("/admin/login", request.url);
          mfaUrl.searchParams.set("mfa", "required");
          return NextResponse.redirect(mfaUrl);
        }
      } catch {
        // Proceed gracefully if MFA metadata check cannot complete
      }
    }
  }

  // 2. Lightweight non-blocking Visitor Geolocation Tracking for public pages
  const isTrackablePage =
    !pathname.startsWith("/admin") &&
    !pathname.startsWith("/api") &&
    !pathname.startsWith("/_next") &&
    !pathname.includes(".") &&
    request.headers.get("purpose") !== "prefetch" &&
    request.headers.get("next-router-prefetch") !== "1";

  if (supabase && isTrackablePage) {
    const ua = request.headers.get("user-agent") || "";
    const { device_type, browser, os } = parseUserAgent(ua);

    if (device_type !== "bot") {
      const country =
        request.headers.get("x-vercel-ip-country") ||
        request.headers.get("cf-ipcountry") ||
        "Local/Unknown";
      const city = decodeURIComponent(
        request.headers.get("x-vercel-ip-city") || "Unknown"
      );
      const region = request.headers.get("x-vercel-ip-country-region") || "";
      const referrer = request.headers.get("referer") || "Direct";
      const forwardedFor =
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "0.0.0.0";

      event.waitUntil(
        (async () => {
          try {
            const ip_hash = await sha256Hex(forwardedFor);
            await supabase.from("visitor_logs").insert({
              path: pathname,
              country,
              city,
              region,
              device_type,
              browser,
              os,
              referrer: referrer.slice(0, 240),
              ip_hash,
            });
          } catch {
            // Telemetry should never interrupt user navigation
          }
        })()
      );
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|xml|txt)$).*)",
  ],
};
