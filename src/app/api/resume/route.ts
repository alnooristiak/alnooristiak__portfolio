import { NextResponse } from "next/server";
import { getPortfolioData } from "@/lib/data";

export const dynamic = "force-dynamic";

const DEFAULT_CLEAN_FILENAME =
  "Al-Noor-Istiak-Mahmud-Resume-Data-Engineer.pdf";

function buildCleanResumeFilename(resumeUrl: string): string {
  try {
    const pathname = resumeUrl.startsWith("http")
      ? new URL(resumeUrl).pathname
      : resumeUrl.split("?")[0];
    const rawBase = decodeURIComponent(pathname.split("/").pop() || "").trim();
    if (!rawBase || !rawBase.toLowerCase().endsWith(".pdf")) {
      return DEFAULT_CLEAN_FILENAME;
    }

    // Strip leading numeric timestamp prefix (e.g., 1797171399944-)
    const withoutTimestamp = rawBase.replace(/^\d+-/, "");
    const withoutExt = withoutTimestamp.replace(/\.pdf$/i, "");
    const normalized = withoutExt
      .replace(/--+/g, "-")
      .replace(/dataengineer/gi, "data-engineer");

    const titleCased = normalized
      .split("-")
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join("-");

    return titleCased ? `${titleCased}.pdf` : DEFAULT_CLEAN_FILENAME;
  } catch {
    return DEFAULT_CLEAN_FILENAME;
  }
}

export async function GET(request: Request) {
  const { settings } = await getPortfolioData();
  const resumeUrl =
    settings.resume_url?.trim() ||
    process.env.NEXT_PUBLIC_RESUME_URL?.trim() ||
    "";

  if (settings.show_resume === false || !resumeUrl) {
    return NextResponse.json(
      { error: "Resume PDF is not currently published." },
      { status: 404 }
    );
  }

  try {
    const targetUrl = resumeUrl.startsWith("http")
      ? resumeUrl
      : new URL(resumeUrl, request.url).toString();

    const upstream = await fetch(targetUrl, { cache: "no-store" });
    if (!upstream.ok) {
      return NextResponse.json(
        { error: "Unable to fetch resume PDF from storage." },
        { status: 502 }
      );
    }

    const buffer = await upstream.arrayBuffer();
    const cleanFilename = buildCleanResumeFilename(resumeUrl);

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${cleanFilename}"`,
        "Cache-Control": "public, max-age=300",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to download resume PDF." },
      { status: 500 }
    );
  }
}
