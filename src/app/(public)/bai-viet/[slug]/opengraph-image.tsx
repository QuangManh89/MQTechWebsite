import { ImageResponse } from "next/og";
import { getPostBySlug, getSiteSettings } from "@/lib/site-data";

export const runtime = "nodejs";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function PostOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, settings] = await Promise.all([
    getPostBySlug(slug),
    getSiteSettings(),
  ]);

  const title = post?.title || "Kiến thức sửa máy tính & Laptop BMT";
  const category = post?.category || "Kiến thức kỹ thuật";
  const readTime = post?.readTimeMinutes ? `${post.readTimeMinutes} phút đọc` : "Hướng dẫn chi tiết";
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
          padding: "56px 64px",
          background: "linear-gradient(135deg, #0b1120 0%, #13213c 55%, #1d4ed8 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "10px 22px",
              borderRadius: "999px",
              background: "rgba(56, 189, 248, 0.16)",
              border: "1px solid rgba(56, 189, 248, 0.4)",
              color: "#7dd3fc",
              fontSize: "24px",
              fontWeight: 700,
            }}
          >
            <span>{category}</span>
          </div>
          <div style={{ fontSize: "22px", color: "#cbd5e1", fontWeight: 600 }}>
            {readTime}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: title.length > 68 ? "46px" : "56px",
              fontWeight: 800,
              lineHeight: 1.18,
              color: "#ffffff",
              letterSpacing: "-0.02em",
            }}
          >
            {title.length > 110 ? `${title.slice(0, 107)}...` : title}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255, 255, 255, 0.16)",
            paddingTop: "24px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <div style={{ fontSize: "28px", fontWeight: 800, color: "#ffffff" }}>
              {brandName}
            </div>
            <div style={{ fontSize: "20px", color: "#93c5fd" }}>
              Sửa máy tính &amp; Laptop tại nhà TP. Buôn Ma Thuột
            </div>
          </div>
          <div
            style={{
              display: "flex",
              padding: "12px 24px",
              borderRadius: "14px",
              background: "#2563eb",
              fontSize: "24px",
              fontWeight: 700,
              color: "#ffffff",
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
