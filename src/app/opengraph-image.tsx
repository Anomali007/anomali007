import { ImageResponse } from "next/og";
export const alt = "Mali Franzese | Full-Stack & Applied AI Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          background: "#eaf0ed",
          color: "#17221f",
          padding: "65px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 23,
          }}
        >
          <span>FULL-STACK / APPLIED AI</span>
          <span>SF + REMOTE</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 600 }}>
            Mali Franzese<span style={{ color: "#bb3f33" }}>.</span>
          </div>
          <div style={{ fontSize: 35, marginTop: 25 }}>
            Products. Permissions. Proof.
          </div>
        </div>
        <div
          style={{
            display: "flex",
            borderTop: "1px solid #b3c5bb",
            paddingTop: 25,
            fontSize: 24,
          }}
        >
          TypeScript / React / Python / AWS
        </div>
      </div>
    ),
    size,
  );
}
