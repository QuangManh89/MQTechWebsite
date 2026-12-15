"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Search } from "lucide-react";
import type { Post } from "@/db/schema";
import { cn } from "@/lib/utils";
import { ResponsiveImage } from "@/components/ui/ResponsiveImage";
import {
  BLOG_CATEGORIES,
  getDefaultSortTier,
  getPostTypeBadge,
  resolveFilterCategoryParam,
  resolvePostCategory,
  type BlogCategory,
} from "@/lib/blog-categories";

interface NormalizedPost {
  post: Post;
  category: BlogCategory;
  publishedTime: number;
}

export function BlogExplorer({ posts }: { posts: Post[] }) {
  const [query, setQuery] = useState("");
  const [selectedCat, setSelectedCat] = useState<"Tất cả" | BlogCategory>(
    "Tất cả"
  );

  // Support deep links & legacy ?danh-muc=... / ?category=... parameters seamlessly
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const rawParam = params.get("danh-muc") ?? params.get("category");
    if (rawParam) {
      const mapped = resolveFilterCategoryParam(rawParam);
      setSelectedCat(mapped);
    }
  }, []);

  function handleSelectCategory(cat: "Tất cả" | BlogCategory) {
    setSelectedCat(cat);
    const url = new URL(window.location.href);
    url.searchParams.delete("category");
    if (cat === "Tất cả") {
      url.searchParams.delete("danh-muc");
    } else {
      url.searchParams.set("danh-muc", cat);
    }
    window.history.replaceState(null, "", url.pathname + url.search);
  }

  const normalizedPosts = useMemo<NormalizedPost[]>(
    () =>
      posts.map((post) => ({
        post,
        category: resolvePostCategory(post.category, post.slug),
        publishedTime: new Date(post.publishedAt).getTime() || 0,
      })),
    [posts]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<BlogCategory, number> = {
      "Hướng Dẫn & Thủ Thuật": 0,
      "Ca Sửa Thật": 0,
      "Dịch Vụ Tại Nhà": 0,
      "Bảng Giá & Tư Vấn": 0,
      "Cẩm Nang MacBook": 0,
    };
    for (const item of normalizedPosts) {
      counts[item.category] += 1;
    }
    return counts;
  }, [normalizedPosts]);

  const filterButtons: Array<{ label: "Tất cả" | BlogCategory; count: number }> =
    useMemo(
      () => [
        { label: "Tất cả", count: normalizedPosts.length },
        ...BLOG_CATEGORIES.map((cat) => ({
          label: cat,
          count: categoryCounts[cat],
        })),
      ],
      [categoryCounts, normalizedPosts.length]
    );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = normalizedPosts.filter(({ post, category }) => {
      const matchCat = selectedCat === "Tất cả" || category === selectedCat;
      const matchSearch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });

    // Default "Tất cả" without search: prioritize Ca Sửa Thật & Hướng Dẫn first,
    // then MacBook, then Dịch Vụ Tại Nhà & Bảng Giá; newest first within each tier.
    // Specific category filter: sort purely by newest publishedAt.
    return [...list].sort((a, b) => {
      if (selectedCat === "Tất cả" && !q) {
        const tierDiff =
          getDefaultSortTier(a.category) - getDefaultSortTier(b.category);
        if (tierDiff !== 0) return tierDiff;
      }
      return b.publishedTime - a.publishedTime;
    });
  }, [normalizedPosts, query, selectedCat]);

  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-md">
          <label htmlFor="blog-search-input" className="sr-only">
            Tìm kiếm bài viết kỹ thuật
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
          />
          <input
            id="blog-search-input"
            type="search"
            maxLength={120}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm bài viết: màn hình xanh, vệ sinh laptop..."
            className="min-h-11 w-full rounded-full border border-line bg-surface py-3 pl-11 pr-4 text-base text-navy sm:text-sm"
          />
        </div>

        <div
          role="group"
          aria-label="Lọc chuyên mục bài viết"
          className="flex flex-wrap gap-2"
        >
          {filterButtons.map(({ label, count }) => {
            const active = selectedCat === label;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectCategory(label)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm",
                  active
                    ? "bg-brand text-ink-inverse"
                    : "border border-line bg-surface text-ink-muted hover:border-brand/40 hover:text-navy"
                )}
              >
                <span>{label}</span>
                <span
                  className={cn(
                    "font-mono text-[11px] tabular-nums",
                    active ? "text-ink-inverse/85" : "text-ink-subtle"
                  )}
                >
                  ({count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        Đang hiển thị {filtered.length} bài viết.
      </p>

      {filtered.length === 0 ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-line bg-surface-subtle p-10 text-center space-y-4"
        >
          <p className="text-sm text-ink-muted break-words">
            Không tìm thấy bài viết phù hợp với bộ lọc hiện tại.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              handleSelectCategory("Tất cả");
            }}
            className="inline-flex min-h-11 items-center rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-ink-inverse hover:bg-brand-hover"
          >
            Xóa bộ lọc tìm kiếm
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {featured && (() => {
            const badge = getPostTypeBadge(featured.category);
            return (
              <Link
                href={`/bai-viet/${featured.post.slug}`}
                className="group grid overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition-[transform,border-color,box-shadow] hover:-translate-y-1 hover:border-brand/40 hover:shadow-card-hover lg:grid-cols-2"
              >
                <div className="h-64 overflow-hidden bg-surface-muted lg:h-full">
                  <ResponsiveImage
                    src={featured.post.coverImage}
                    alt={featured.post.title}
                    width={800}
                    height={500}
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex min-w-0 flex-col justify-between p-6 sm:p-8">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold",
                          badge.className
                        )}
                      >
                        {badge.label}
                      </span>
                      <span className="inline-flex rounded-full bg-surface-subtle border border-line-subtle px-3 py-0.5 text-xs font-medium text-ink-muted">
                        {featured.category}
                      </span>
                    </div>
                    <h2 className="font-heading text-2xl font-bold text-navy group-hover:text-brand transition-colors break-words">
                      {featured.post.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-ink-muted break-words">
                      {featured.post.excerpt}
                    </p>
                  </div>
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {featured.post.authorName} • {featured.post.readTimeMinutes} phút đọc
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-brand">
                      Đọc bài <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })()}

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {rest.map(({ post, category }) => {
              const badge = getPostTypeBadge(category);
              return (
                <Link
                  key={post.id}
                  href={`/bai-viet/${post.slug}`}
                  className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition-[transform,border-color,box-shadow] hover:-translate-y-1 hover:border-brand/40 hover:shadow-card-hover"
                >
                  <div className="h-48 overflow-hidden bg-surface-muted">
                    <ResponsiveImage
                      src={post.coverImage}
                      alt={post.title}
                      width={640}
                      height={384}
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between p-6">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold",
                            badge.className
                          )}
                        >
                          {badge.label}
                        </span>
                        <span className="inline-flex rounded-full bg-surface-subtle border border-line-subtle px-2.5 py-0.5 text-xs font-medium text-ink-muted">
                          {category}
                        </span>
                      </div>
                      <h3 className="font-heading text-lg font-bold text-navy group-hover:text-brand transition-colors break-words">
                        {post.title}
                      </h3>
                      <p className="text-sm text-ink-muted line-clamp-3 break-words">
                        {post.excerpt}
                      </p>
                    </div>
                    <div className="mt-5 flex items-center justify-between text-xs text-ink-muted">
                      <span>{post.readTimeMinutes} phút đọc</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-brand">
                        Đọc thêm <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
