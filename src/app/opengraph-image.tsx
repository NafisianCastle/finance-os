import { ImageResponse } from "next/og";

// Preview card for links shared on social apps and chat. English only: the
// built-in font has no Bangla glyphs.
export const alt = "Finance OS: track your money in taka, even offline";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "#0a6b57",
          color: "white",
        }}
      >
        <div style={{ fontSize: 40, opacity: 0.85 }}>Finance OS</div>
        <div style={{ fontSize: 80, fontWeight: 700, marginTop: 24, lineHeight: 1.1 }}>
          Track your money in taka, even offline
        </div>
        <div style={{ fontSize: 34, marginTop: 32, opacity: 0.85 }}>
          Free · bKash, Nagad, bank and cash · English and Bangla
        </div>
      </div>
    ),
    size
  );
}
