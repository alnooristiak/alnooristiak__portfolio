import { ImageResponse } from "next/og";
import { getPortfolioData } from "@/lib/data";

export const alt =
  "Al Noor Istiak Mahmud — Junior Data Engineer | Azure, PySpark, Databricks & Workflow Automation";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const { settings } = await getPortfolioData();
  const primary = settings.theme_config.primaryColor || "#0078D4";
  const accent = settings.theme_config.accentColor || "#10B981";
  const displayName =
    settings.full_name === "Al Noor Istiak"
      ? "Al Noor Istiak Mahmud"
      : settings.full_name;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "#090D16",
          color: "#F8FAFC",
          border: `2px solid ${primary}`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontSize: "20px",
              color: accent,
            }}
          >
            <div
              style={{
                display: "flex",
                width: "14px",
                height: "14px",
                borderRadius: "7px",
                background: accent,
              }}
            />
            <div>AZURE CLOUD CONTROL PLANE // PORTFOLIO</div>
          </div>
          <div style={{ display: "flex", fontSize: "18px", color: "#94A3B8" }}>
            alnooristiak.vercel.app
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              display: "flex",
              fontSize: "60px",
              fontWeight: 800,
              lineHeight: 1.08,
            }}
          >
            {displayName}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "28px",
              color: "#38BDF8",
              fontWeight: 600,
            }}
          >
            Junior Data Engineer | Azure, PySpark, Databricks &amp; Workflow Automation
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "21px",
              color: "#CBD5E1",
              maxWidth: "960px",
              lineHeight: 1.4,
            }}
          >
            {settings.tagline}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "14px",
            fontSize: "17px",
            color: "#E2E8F0",
          }}
        >
          {[
            "Azure Data Factory",
            "PySpark",
            "Databricks",
            "Delta Lake",
            "ADLS Gen2",
            "Apps Script",
          ].map((chip) => (
            <div
              key={chip}
              style={{
                display: "flex",
                padding: "10px 16px",
                borderRadius: "8px",
                background: "#111827",
                border: "1px solid #1E293B",
              }}
            >
              {chip}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
