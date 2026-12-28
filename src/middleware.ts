import { NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

const PUBLIC_ADMIN_AUTH_ROUTES = new Set([
  "/admin/login",
  "/admin/forgot-password",
  "/admin/reset-password",
]);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Bypass Supabase network calls on /admin/login and password recovery routes
  if (PUBLIC_ADMIN_AUTH_ROUTES.has(pathname)) {
    return NextResponse.next({ request });
  }

  const { supabaseResponse, supabase, user, authTimedOut } =
    await updateSession(request);

  // If auth timed out cleanly, fall back to Server Component verification instead of 504
  if (authTimedOut) {
    return supabaseResponse;
  }

  if (supabase && !user) {
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Enforce 2FA (AAL2) with bounded timeout when enabled
  if (supabase && user) {
    try {
      const [{ data: aalData }, { data: settingsData }] = await Promise.race([
        Promise.all([
          supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
          supabase
            .from("site_settings")
            .select("require_2fa")
            .eq("id", 1)
            .maybeSingle(),
        ]),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("MFA check timeout")), 3000)
        ),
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
      // Proceed gracefully if MFA metadata check times out or fails
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/admin/:path*"],
};
