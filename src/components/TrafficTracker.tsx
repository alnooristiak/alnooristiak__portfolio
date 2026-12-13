"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { classifyTrafficSource } from "@/lib/traffic-source";

export const SESSION_SOURCE_KEY = "portfolio_traffic_source";

export function getStoredTrafficSource(): string {
  if (typeof window === "undefined") return "Direct";
  return window.sessionStorage.getItem(SESSION_SOURCE_KEY) || "Direct";
}

export function TrafficTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;

    const pageUrl = window.location.href;
    const rawReferrer = document.referrer || "";
    const classified = classifyTrafficSource(rawReferrer, pageUrl);

    const existingSessionSource =
      window.sessionStorage.getItem(SESSION_SOURCE_KEY);

    if (!existingSessionSource || classified !== "Direct") {
      window.sessionStorage.setItem(
        SESSION_SOURCE_KEY,
        existingSessionSource && classified === "Direct"
          ? existingSessionSource
          : classified
      );
    }

    const trackedKey = `portfolio_tracked:${pathname}`;
    if (window.sessionStorage.getItem(trackedKey)) return;
    window.sessionStorage.setItem(trackedKey, "1");

    const sourceToLog =
      window.sessionStorage.getItem(SESSION_SOURCE_KEY) || classified;

    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: pathname,
        pageUrl,
        referrer: rawReferrer || sourceToLog,
      }),
      keepalive: true,
    }).catch(() => {
      // Telemetry failures must never disrupt browsing
    });
  }, [pathname]);

  return null;
}
