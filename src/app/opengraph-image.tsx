import { ImageResponse } from "next/og";

export const alt = "Setwise: class tests that look like the real exam";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, background: "#F7F7F8", backgroundImage: "radial-gradient(circle at 12px 12px, #C7CBD5 1.4px, transparent 2px)", backgroundSize: "24px 24px" }}>
        <div style={{ display: "flex", fontSize: 34, fontWeight: 700, color: "#23439A" }}>Setwise</div>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 700, color: "#15171C", letterSpacing: -2, lineHeight: 1.05, marginTop: 20, maxWidth: 900 }}>Class tests that look like the real exam</div>
        <div style={{ display: "flex", fontSize: 32, color: "#3D4452", marginTop: 26 }}>Original CCEA-style papers with mark schemes, in about two minutes.</div>
      </div>
    ),
    size,
  );
}
