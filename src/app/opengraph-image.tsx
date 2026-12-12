import { ImageResponse } from "next/og";

export const alt = "Stained on purpose. Test fabrics, stain swatches and dishwasher plates. Sanjay Shah & Associates, Vapi, India, since 1982.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  const teeth = Array.from({ length: 16 });
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#e3e4e2", padding: 64, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
          <div style={{ fontSize: 26, color: "#47515b", letterSpacing: 2 }}>SANJAY SHAH &amp; ASSOCIATES · TEST FAB INDIA</div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 118, fontWeight: 800, color: "#1a222b", lineHeight: 0.92, letterSpacing: -4 }}>
            <span>Stained</span>
            <span>on purpose.</span>
          </div>
          <div style={{ fontSize: 30, color: "#1a222b" }}>Test fabrics, stain swatches and dishwasher plates. Vapi, India, since 1982.</div>
        </div>
        <div style={{ display: "flex", width: 330, alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 280, height: 340, background: "#f7f7f3", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", boxShadow: "0 10px 24px rgba(0,0,0,0.15)" }}>
            <div style={{ display: "flex", position: "absolute", top: -8, left: 0, right: 0 }}>
              {teeth.map((_, i) => <div key={i} style={{ width: 17.5, height: 16, background: "#f7f7f3", transform: "rotate(45deg) scale(0.7)" }} />)}
            </div>
            <div style={{ width: 130, height: 120, borderRadius: "48% 52% 44% 56%", background: "#D69A12" }} />
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: 14, background: "#253585" }} />
      </div>
    ),
    size,
  );
}
