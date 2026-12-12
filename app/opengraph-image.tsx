import { ImageResponse } from "next/og";

// The link-preview card for every page: the wordmark and what Numen is, in the site's ink and gold.
export const alt = "Numen: a free numerology calculator for your name and birth date";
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
          padding: "80px",
          background: "#0a0911",
          color: "#f3e9d2",
          border: "12px solid #d9a441",
        }}
      >
        <div style={{ fontSize: 150, color: "#ecc978", lineHeight: 1 }}>Numen</div>
        <div style={{ fontSize: 50, marginTop: 36 }}>A free numerology calculator</div>
        <div style={{ fontSize: 34, marginTop: 20, color: "#d9a441" }}>
          Life Path, Expression, Soul Urge, angel numbers and more
        </div>
      </div>
    ),
    size,
  );
}
