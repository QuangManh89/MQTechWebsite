import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, JetBrains_Mono, Manrope } from "next/font/google";
import { Toaster } from "sonner";
import { getSiteSettings } from "@/lib/site-data";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-heading",
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "700"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#2563EB",
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    settings.siteUrl ||
    "https://suamaytinhbmt.id.vn"
  ).replace(/\/$/, "");

  return {
    metadataBase: new URL(baseUrl),
    alternates: {
      canonical: "./",
      types: {
        "application/rss+xml": `${baseUrl}/feed.xml`,
      },
    },
    title: {
      default:
        "MQTech - Sửa Máy Tính Tại Nhà BMT (Tân Lập, Tân An, Buôn Ma Thuột)",
      template: "%s | MQTech - Sửa Máy Tính Tại Nhà BMT",
    },
    description:
      "Dịch vụ sửa máy tính tại nhà BMT, cài Win 10/11, sửa Laptop, MacBook, vệ sinh tra keo và nâng cấp SSD/RAM. Có mặt siêu tốc 15 - 20 phút tại P. Tân Lập, P. Tân An & trung tâm TP. Buôn Ma Thuột.",
    keywords: [
      "sửa máy tính tại nhà BMT",
      "sửa máy tính phường Tân Lập",
      "sửa máy tính phường Tân An",
      "cài win tại nhà Buôn Ma Thuột",
      "sửa laptop Buôn Ma Thuột",
      "sửa macbook Đắk Lắk",
      "vệ sinh laptop BMT",
      "MQTech Computer Service",
    ],
    verification: settings.googleSiteVerification
      ? { google: settings.googleSiteVerification }
      : undefined,
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "48x48" },
        { url: "/favicon.svg", type: "image/svg+xml" },
      ],
      apple: "/apple-touch-icon.png",
    },
    manifest: "/site.webmanifest",
    openGraph: {
      type: "website",
      locale: "vi_VN",
      url: baseUrl,
      siteName: settings.brandName,
      title:
        "MQTech - Sửa Máy Tính Tại Nhà BMT (Tân Lập, Tân An, Buôn Ma Thuột)",
      description:
        "Có mặt siêu tốc 15 - 20 phút tại P. Tân Lập, P. Tân An và trung tâm TP. Buôn Ma Thuột. Kiểm tra miễn phí, báo giá trước khi sửa, bảo hành điện tử minh bạch.",
      images: [{ url: "/brand/og-banner.png", width: 1200, height: 630 }],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${manrope.variable} ${ibmPlexSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <link
          rel="preconnect"
          href="https://images.unsplash.com"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
      </head>
      <body className="font-body bg-surface text-ink antialiased">
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
