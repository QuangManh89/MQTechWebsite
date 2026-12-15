export const BLOG_CATEGORIES = [
  "Hướng Dẫn & Thủ Thuật",
  "Ca Sửa Thật",
  "Dịch Vụ Tại Nhà",
  "Bảng Giá & Tư Vấn",
  "Cẩm Nang MacBook",
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

const CANONICAL_SET = new Set<string>(BLOG_CATEGORIES);

/**
 * Approved per-slug category mapping for legacy posts that move to
 * Ca Sửa Thật, Dịch Vụ Tại Nhà, or Bảng Giá & Tư Vấn.
 * Only applied when the DB row still holds a legacy (non-canonical) category,
 * so future edits in Admin always take precedence.
 */
const SLUG_CATEGORY_OVERRIDES: Record<string, BlogCategory> = {
  // Ca Sửa Thật (4 bài)
  "pin-laptop-bi-phu-dau-hieu-cach-xu-ly-bmt": "Ca Sửa Thật",
  "thay-man-hinh-laptop-dell-bmt-bang-gia-lay-lien": "Ca Sửa Thật",
  "sua-ban-le-laptop-bi-gay-bung-vo-buon-ma-thuot": "Ca Sửa Thật",
  "man-hinh-laptop-chop-soc-kien-lam-to-bmt": "Ca Sửa Thật",

  // Dịch Vụ Tại Nhà (3 bài chuyển từ Thủ Thuật Windows / Bảo Dưỡng Phần Cứng)
  "cai-win-tai-nha-phuong-tan-lap-tan-an-bmt": "Dịch Vụ Tại Nhà",
  "dich-vu-cai-win-10-11-phan-mem-tai-nha-bmt": "Dịch Vụ Tại Nhà",
  "ve-sinh-laptop-tai-nha-phuong-tan-lap-tan-an-buon-ma-thuot": "Dịch Vụ Tại Nhà",

  // Bảng Giá & Tư Vấn (4 bài chuyển từ Bảo Dưỡng Phần Cứng / Nâng Cấp Máy)
  "thay-man-hinh-laptop-buon-ma-thuot": "Bảng Giá & Tư Vấn",
  "thay-pin-laptop-dell-buon-ma-thuot": "Bảng Giá & Tư Vấn",
  "thay-pin-laptop-buon-ma-thuot": "Bảng Giá & Tư Vấn",
  "bang-gia-nang-cap-ssd-tai-nha-bmt-tan-lap-tan-an": "Bảng Giá & Tư Vấn",
};

function normalizeLookupKey(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const LEGACY_CATEGORY_MAP: Record<string, BlogCategory> = {
  // Canonical names (normalized)
  "huong dan thu thuat": "Hướng Dẫn & Thủ Thuật",
  "ca sua that": "Ca Sửa Thật",
  "dich vu tai nha": "Dịch Vụ Tại Nhà",
  "bang gia tu van": "Bảng Giá & Tư Vấn",
  "cam nang macbook": "Cẩm Nang MacBook",

  // Legacy categories -> 5 canonical groups
  "thu thuat windows": "Hướng Dẫn & Thủ Thuật",
  "thu thuat van phong": "Hướng Dẫn & Thủ Thuật",
  "huong dan game thu": "Hướng Dẫn & Thủ Thuật",
  "kien thuc chung": "Hướng Dẫn & Thủ Thuật",
  "bao duong phan cung": "Hướng Dẫn & Thủ Thuật",
  "nang cap may": "Hướng Dẫn & Thủ Thuật",
  "sua chua": "Ca Sửa Thật",
  "sua chua tai nha bmt": "Dịch Vụ Tại Nhà",
};

export function isCanonicalBlogCategory(value: string): value is BlogCategory {
  return CANONICAL_SET.has(value);
}

/**
 * Resolves any stored post category (legacy or canonical) into one of the 5 canonical groups.
 */
export function resolvePostCategory(
  rawCategory: string | null | undefined,
  slug?: string | null
): BlogCategory {
  const trimmed = (rawCategory || "").trim();
  if (isCanonicalBlogCategory(trimmed)) {
    return trimmed;
  }

  const normalizedSlug = (slug || "").trim().toLowerCase();
  if (normalizedSlug && SLUG_CATEGORY_OVERRIDES[normalizedSlug]) {
    return SLUG_CATEGORY_OVERRIDES[normalizedSlug];
  }

  const key = normalizeLookupKey(trimmed);
  if (key && LEGACY_CATEGORY_MAP[key]) {
    return LEGACY_CATEGORY_MAP[key];
  }

  return "Hướng Dẫn & Thủ Thuật";
}

/**
 * Maps a URL query parameter (?danh-muc=... or ?category=...) from either
 * new or legacy category names to a valid filter value, never returning an empty filter.
 */
export function resolveFilterCategoryParam(
  param: string | null | undefined
): "Tất cả" | BlogCategory {
  if (!param) return "Tất cả";
  const trimmed = param.trim();
  if (!trimmed) return "Tất cả";

  const key = normalizeLookupKey(trimmed);
  if (key === "tat ca" || key === "all") return "Tất cả";
  if (isCanonicalBlogCategory(trimmed)) return trimmed;
  if (LEGACY_CATEGORY_MAP[key]) return LEGACY_CATEGORY_MAP[key];

  return "Tất cả";
}

export interface PostTypeBadge {
  label: string;
  className: string;
}

const POST_TYPE_BADGES: Record<BlogCategory, PostTypeBadge> = {
  "Ca Sửa Thật": {
    label: "Ca thật",
    className:
      "border-status-warning-line bg-status-warning-bg text-status-warning-ink",
  },
  "Hướng Dẫn & Thủ Thuật": {
    label: "Hướng dẫn",
    className:
      "border-status-info-line bg-status-info-bg text-status-info-ink",
  },
  "Dịch Vụ Tại Nhà": {
    label: "Dịch vụ",
    className:
      "border-status-success-line bg-status-success-bg text-status-success-ink",
  },
  "Bảng Giá & Tư Vấn": {
    label: "Bảng giá",
    className: "border-brand/25 bg-brand-light text-brand-hover",
  },
  "Cẩm Nang MacBook": {
    label: "MacBook",
    className: "border-line-strong bg-surface-muted text-navy",
  },
};

export function getPostTypeBadge(category: BlogCategory): PostTypeBadge {
  return POST_TYPE_BADGES[category];
}

/**
 * Default sort priority for `/bai-viet` when viewing "Tất cả" with no active search:
 * 0: Ca Sửa Thật & Hướng Dẫn & Thủ Thuật (displayed first)
 * 1: Cẩm Nang MacBook (knowledge middle tier)
 * 2: Dịch Vụ Tại Nhà & Bảng Giá & Tư Vấn (displayed after)
 */
export function getDefaultSortTier(category: BlogCategory): number {
  if (category === "Ca Sửa Thật" || category === "Hướng Dẫn & Thủ Thuật") {
    return 0;
  }
  if (category === "Cẩm Nang MacBook") {
    return 1;
  }
  return 2;
}
