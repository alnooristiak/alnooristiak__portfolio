import { NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

const PUBLIC_ADMIN_AUTH_ROUTES = new Set([
  "/admin/login",
  "/admin/forgot-password",
  "/admin/reset-password",
]);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const { supabaseResponse, supabase, user } = await updateSession(request);

  // Protect /admin routes (when Supabase is configured)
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
          supabase
            .from("site_settings")
            .select("require_2fa")
            .eq("id", 1)
            .maybeSingle(),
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

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|xml|txt)$).*)",
  ],
};
