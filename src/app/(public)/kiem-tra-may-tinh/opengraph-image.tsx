import { ImageResponse } from "next/og";
import { getSiteSettings } from "@/lib/site-data";

export const runtime = "nodejs";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const TOOLS = [
  "Test Bàn Phím",
  "Test Màn Hình",
  "Test Loa Stereo",
  "Test Micro",
  "Test Webcam",
  "Đo Hiệu Năng CPU/GPU",
];

export default async function DeviceTestOpenGraphImage() {
  const settings = await getSiteSettings();
  const brandName = settings.brandName || "MQTech BMT";
  const hotline = settings.hotline || "0987 482 573";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "52px 64px",
          background: "linear-gradient(135deg, #0b1120 0%, #102040 55%, #1d4ed8 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: "999px",
              background: "rgba(56, 189, 248, 0.16)",
              border: "1px solid rgba(56, 189, 248, 0.45)",
              color: "#7dd3fc",
              fontSize: "22px",
              fontWeight: 700,
            }}
          >
            MIỄN PHÍ 100% • KHÔNG CẦN CÀI PHẦN MỀM
          </div>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "#cbd5e1" }}>
            suamaytinhbmt.id.vn
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
          <div
            style={{
              fontSize: "54px",
              fontWeight: 800,
              lineHeight: 1.14,
              letterSpacing: "-0.02em",
            }}
          >
            Kiểm Tra Máy Tính &amp; Laptop Online
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
            {TOOLS.map((item) => (
              <div
                key={item}
                style={{
                  display: "flex",
                  padding: "10px 18px",
                  borderRadius: "12px",
                  background: "rgba(255, 255, 255, 0.1)",
                  border: "1px solid rgba(255, 255, 255, 0.18)",
                  fontSize: "21px",
                  fontWeight: 600,
                  color: "#e2e8f0",
                }}
              >
                {item}
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255, 255, 255, 0.16)",
            paddingTop: "22px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <div style={{ fontSize: "28px", fontWeight: 800 }}>{brandName}</div>
            <div style={{ fontSize: "20px", color: "#93c5fd" }}>
              Công cụ chẩn đoán phần cứng &amp; sửa máy tính tại nhà BMT
            </div>
          </div>
          <div
            style={{
              display: "flex",
              padding: "12px 24px",
              borderRadius: "14px",
              background: "#c2410c",
              fontSize: "24px",
              fontWeight: 700,
            }}
          >
            Hotline: {hotline}
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
