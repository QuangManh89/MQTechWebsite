import { getPublishedPosts, getSiteSettings } from "@/lib/site-data";

export const dynamic = "force-dynamic";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const [settings, posts] = await Promise.all([
    getSiteSettings(),
    getPublishedPosts(),
  ]);

  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    settings.siteUrl ||
    "https://suamaytinhbmt.id.vn"
  ).replace(/\/$/, "");

  const feedUrl = `${baseUrl}/feed.xml`;
  const lastBuildDate =
    posts.length > 0
      ? new Date(posts[0].updatedAt || posts[0].publishedAt).toUTCString()
      : new Date().toUTCString();

  const itemsXml = posts
    .map((post) => {
      const link = `${baseUrl}/bai-viet/${post.slug}`;
      const pubDate = new Date(post.publishedAt).toUTCString();
      const title = escapeXml(post.seoTitle || post.title);
      const description = escapeXml(post.seoDescription || post.excerpt || "");
      const category = escapeXml(post.category || "Kiến thức máy tính");

      return `    <item>
      <title>${title}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${category}</category>
      <description>${description}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(settings.brandName)} - Kiến thức &amp; Thủ thuật máy tính BMT</title>
    <link>${escapeXml(baseUrl)}</link>
    <description>${escapeXml(
      "Hướng dẫn sửa lỗi máy tính, Laptop, MacBook, cài Windows và tối ưu phần cứng từ đội ngũ kỹ thuật MQTech Buôn Ma Thuột."
    )}</description>
    <language>vi</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=1800, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
