import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#090D16",
          borderRadius: "36px",
          border: "4px solid #38BDF8",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: "78px",
            fontWeight: 800,
            color: "#38BDF8",
            letterSpacing: "-0.04em",
            lineHeight: 1,
          }}
        >
          AI
        </div>
        <div
          style={{
            display: "flex",
            marginTop: "10px",
            width: "56px",
            height: "6px",
            borderRadius: "3px",
            background: "#10B981",
          }}
        />
      </div>
    ),
    { ...size }
  );
}
