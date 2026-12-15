import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  CalendarCheck,
  Clock,
  User,
} from "lucide-react";
import {
  getPostBySlug,
  getPublishedPosts,
  getSiteSettings,
} from "@/lib/site-data";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { ArticleBody } from "@/components/blog/ArticleBody";
import {
  buildArticleJsonLd,
  buildFaqJsonLd,
  serializeJsonLd,
} from "@/lib/json-ld";
import {
  getPostTypeBadge,
  resolvePostCategory,
} from "@/lib/blog-categories";

export const revalidate = 300;
export const dynamicParams = true;

function stripMarkdownInline(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function extractFaqItems(
  markdown: string
): Array<{ question: string; answer: string }> {
  const normalized = markdown.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const faqHeadingMatch = normalized.match(
    /^##\s+(?:\d+\.\s*)?(?:Câu\s+Hỏi\s+Thường\s+Gặp|FAQ)(?:\s*[^\n]*)?$/im
  );
  if (!faqHeadingMatch || faqHeadingMatch.index === undefined) return [];

  const afterHeading = normalized.slice(
    faqHeadingMatch.index + faqHeadingMatch[0].length
  );
  const sectionEndMatch = afterHeading.match(/\n(?:---+|##\s+)/);
  const faqBlock = sectionEndMatch
    ? afterHeading.slice(0, sectionEndMatch.index)
    : afterHeading;

  const items: Array<{ question: string; answer: string }> = [];
  const questionRegex =
    /(?:^|\n)(?:\*\*\s*(?:\d+\.\s*)?([^*\n]+\?)\s*\*\*|###\s*(?:\d+\.\s*)?([^\n]+\?))\s*\n+([\s\S]*?)(?=\n(?:\*\*\s*(?:\d+\.\s*)?[^*\n]+\?\s*\*\*|###\s*(?:\d+\.\s*)?[^\n]+\?)|$)/g;

  let match: RegExpExecArray | null;
  while ((match = questionRegex.exec(faqBlock)) !== null) {
    const rawQuestion = match[1] || match[2] || "";
    const rawAnswer = match[3] || "";
    const question = stripMarkdownInline(rawQuestion);
    const answer = stripMarkdownInline(rawAnswer);
    if (question && answer) {
      items.push({ question, answer });
    }
  }

  return items;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [post, settings] = await Promise.all([
    getPostBySlug(slug),
    getSiteSettings(),
  ]);
  if (!post) return { title: "Không tìm thấy bài viết" };

  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    settings.siteUrl ||
    "https://suamaytinhbmt.id.vn"
  ).replace(/\/$/, "");
  const canonicalUrl = `${baseUrl}/bai-viet/${post.slug}`;
  const metaTitle = post.seoTitle || post.title;
  const metaDescription = post.seoDescription || post.excerpt;
  const hasBrand = /mqtech/i.test(metaTitle);
  const renderedTitle =
    hasBrand || metaTitle.length > 48
      ? metaTitle
      : `${metaTitle} | MQTech BMT`;

  return {
    title: { absolute: renderedTitle },
    description: metaDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "article",
      locale: "vi_VN",
      siteName: "MQTech - Sửa Máy Tính Tại Nhà BMT",
      url: canonicalUrl,
      title: renderedTitle,
      description: metaDescription,
      publishedTime: new Date(post.publishedAt).toISOString(),
      modifiedTime: new Date(post.updatedAt).toISOString(),
      ...(post.coverImage
        ? { images: [{ url: post.coverImage, alt: post.title }] }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: renderedTitle,
      description: metaDescription,
      ...(post.coverImage ? { images: [post.coverImage] } : {}),
    },
  };
}

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, settings, allPosts] = await Promise.all([
    getPostBySlug(slug),
    getSiteSettings(),
    getPublishedPosts(),
  ]);

  if (!post) notFound();

  let galleryList: Array<{ url: string; caption?: string }> = [];
  try {
    if (post.galleryImages) {
      const parsed = JSON.parse(post.galleryImages);
      if (Array.isArray(parsed)) galleryList = parsed;
    }
  } catch {
    galleryList = [];
  }

  const allImages = [
    post.coverImage,
    ...galleryList.map((g) => g.url),
  ].filter(Boolean);

  const formattedDate = new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(post.publishedAt));

  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    settings.siteUrl ||
    "https://suamaytinhbmt.id.vn"
  ).replace(/\/$/, "");
  const canonicalUrl = `${baseUrl}/bai-viet/${post.slug}`;

  const displayCategory = resolvePostCategory(post.category, post.slug);
  const postTypeBadge = getPostTypeBadge(displayCategory);

  const otherPosts = allPosts.filter((p) => p.id !== post.id);
  const sameCategoryPosts = otherPosts.filter(
    (p) => resolvePostCategory(p.category, p.slug) === displayCategory
  );
  const otherCategoryPosts = otherPosts.filter(
    (p) => resolvePostCategory(p.category, p.slug) !== displayCategory
  );
  const relatedPosts = [...sameCategoryPosts, ...otherCategoryPosts].slice(
    0,
    3
  );

  const articleJsonLd = buildArticleJsonLd({
    canonicalUrl,
    title: post.title,
    description: post.excerpt,
    images:
      allImages.length > 0
        ? allImages.map((url) => (url.startsWith("/") ? `${baseUrl}${url}` : url))
        : [`${baseUrl}/brand/og-banner.png`],
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt,
    authorName: post.authorName,
    brandName: settings.brandName,
    baseUrl,
    articleSection: displayCategory,
  });

  const faqItems = extractFaqItems(post.content);
  const faqJsonLd = faqItems.length > 0 ? buildFaqJsonLd(faqItems) : null;

  return (
    <article className="bg-surface py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd) }}
        />
      )}

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Breadcrumb
          items={[
            { label: "Kiến thức", href: "/bai-viet" },
            { label: post.title },
          ]}
        />

        <header className="space-y-4 mt-2">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-ink-muted">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-bold ${postTypeBadge.className}`}
            >
              {postTypeBadge.label}
            </span>
            <Link
              href={`/bai-viet?danh-muc=${encodeURIComponent(displayCategory)}`}
              className="inline-flex rounded-full bg-surface-subtle border border-line-subtle px-3 py-0.5 font-semibold text-navy hover:border-brand/40 hover:text-brand transition-colors"
            >
              {displayCategory}
            </Link>
            <span className="inline-flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
              <span>{post.authorName}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Calendar className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
              <time dateTime={new Date(post.publishedAt).toISOString()}>
                {formattedDate}
              </time>
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Clock className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
              <span>{post.readTimeMinutes} phút đọc</span>
            </span>
          </div>

          <h1 className="font-heading text-3xl font-bold tracking-tight text-navy sm:text-4xl lg:leading-[1.18] break-words">
            {post.title}
          </h1>
        </header>

        <ArticleBody
          content={post.content}
          coverImage={post.coverImage}
          title={post.title}
          galleryImagesJson={post.galleryImages}
          category={post.category}
          hotline={settings.hotline}
          hotlineRaw={settings.hotlineRaw}
          bookingDiscount={settings.bookingDiscount}
        />

        <div className="mt-14 rounded-2xl bg-navy p-7 text-ink-inverse shadow-lg flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="font-heading text-lg font-bold">
              Cần hỗ trợ kiểm tra máy tại Buôn Ma Thuột?
            </p>
            <p className="text-sm text-ink-inverse-muted mt-1 break-words">
              Liên hệ {settings.brandName} — Hotline{" "}
              <span className="font-mono tabular-nums text-ink-inverse">
                {settings.hotline}
              </span>{" "}
              hoặc đặt lịch sửa tận nhà ngay.
            </p>
          </div>
          <Link
            href="/dat-lich"
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-ink-inverse shrink-0 shadow-lg shadow-black/25 hover:bg-brand-hover"
          >
            <CalendarCheck className="h-4 w-4" aria-hidden="true" />
            <span>Đặt lịch ngay</span>
          </Link>
        </div>

        {relatedPosts.length > 0 && (
          <section
            aria-label="Bài viết liên quan"
            className="mt-14 border-t border-line pt-12"
          >
            <div className="flex items-center justify-between gap-4 mb-6">
              <h2 className="font-heading text-xl font-bold text-navy sm:text-2xl">
                Bài viết kỹ thuật khác
              </h2>
              <Link
                href="/bai-viet"
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-hover"
              >
                <span>Xem thêm</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {relatedPosts.map((rel) => {
                const relCategory = resolvePostCategory(rel.category, rel.slug);
                const relBadge = getPostTypeBadge(relCategory);
                return (
                  <Link
                    key={rel.id}
                    href={`/bai-viet/${rel.slug}`}
                    className="group flex min-w-0 flex-col justify-between rounded-2xl border border-line bg-surface p-6 shadow-card transition-[transform,border-color] hover:-translate-y-1 hover:border-brand/40"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-bold ${relBadge.className}`}
                        >
                          {relBadge.label}
                        </span>
                        <span className="inline-flex rounded-full bg-surface-subtle border border-line-subtle px-2.5 py-0.5 text-xs font-medium text-ink-muted">
                          {relCategory}
                        </span>
                      </div>
                      <h3 className="font-heading text-lg font-bold text-navy group-hover:text-brand transition-colors break-words">
                        {rel.title}
                      </h3>
                      <p className="text-sm text-ink-muted line-clamp-2 break-words">
                        {rel.excerpt}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand">
                      Đọc tiếp{" "}
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
