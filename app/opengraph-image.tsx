import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#0B0B0F",
          color: "#F7F5F0",
        }}
      >
        <div
          style={{
            fontSize: 28,
            fontWeight: 700,
            color: "#F5B942",
            marginBottom: 16,
          }}
        >
          HAQDAAR • VOICE-FIRST RADAR
        </div>
        <div
          style={{
            fontSize: 64,
            fontWeight: 900,
            lineHeight: 1.1,
            marginBottom: 24,
          }}
        >
          Aapka haq, aapki awaaz se.
        </div>
        <div style={{ fontSize: 28, color: "#A1A1AA" }}>
          Unclaimed government schemes & corporate perks in 20 seconds.
        </div>
      </div>
    ),
    { ...size }
  );
}
