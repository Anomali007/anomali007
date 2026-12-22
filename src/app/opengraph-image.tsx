import { MFMark } from "@/components/mf-mark";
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
          background: "#090806",
          color: "#E7DECE",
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
          <div style={{ display: "flex", color: "#E6BB72" }}><MFMark size={104} /></div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 600 }}>
            Mali Franzese<span style={{ color: "#E6BB72" }}>.</span>
          </div>
          <div style={{ fontSize: 35, marginTop: 25 }}>
            I build software from first demo to handoff.
          </div>
        </div>
        <div
          style={{
            display: "flex",
            borderTop: "1px solid #635A4D",
            paddingTop: 25,
            fontSize: 24,
          }}
        >
          Central Texas / malifranzese.com
        </div>
      </div>
    ),
    size,
  );
}
