import { ImageResponse } from "next/og";
import { getServiceBySlug, getSiteSettings } from "@/lib/site-data";
import { getCategoryLabel } from "@/lib/utils";

export const runtime = "nodejs";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function ServiceOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [service, settings] = await Promise.all([
    getServiceBySlug(slug),
    getSiteSettings(),
  ]);

  const title = service?.title || "Dịch vụ sửa máy tính tại nhà BMT";
  const category = service ? getCategoryLabel(service.category) : "Dịch vụ kỹ thuật";
  const priceLabel =
    service && settings.showExactPrices && service.priceFrom
      ? service.priceFrom
      : "Kiểm tra miễn phí • Báo giá trước";
  const warranty = service?.warranty ? `Bảo hành: ${service.warranty}` : "Bảo hành điện tử";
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
          background: "linear-gradient(135deg, #0b1120 0%, #0f172a 52%, #1e3a8a 100%)",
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
              background: "rgba(37, 99, 235, 0.25)",
              border: "1px solid rgba(96, 165, 250, 0.45)",
              color: "#93c5fd",
              fontSize: "24px",
              fontWeight: 700,
            }}
          >
            {category}
          </div>
          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: "999px",
              background: "rgba(16, 185, 129, 0.18)",
              border: "1px solid rgba(52, 211, 153, 0.4)",
              color: "#6ee7b7",
              fontSize: "22px",
              fontWeight: 700,
            }}
          >
            {warranty}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: title.length > 58 ? "48px" : "58px",
              fontWeight: 800,
              lineHeight: 1.15,
              color: "#ffffff",
              letterSpacing: "-0.02em",
            }}
          >
            {title.length > 100 ? `${title.slice(0, 97)}...` : title}
          </div>
          <div style={{ fontSize: "28px", fontWeight: 700, color: "#38bdf8" }}>
            {priceLabel}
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
            <div style={{ fontSize: "20px", color: "#cbd5e1" }}>
              Thường có mặt 15 - 30 phút nội thành TP. Buôn Ma Thuột, Đắk Lắk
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
              color: "#ffffff",
            }}
          >
            Gọi ngay: {hotline}
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
