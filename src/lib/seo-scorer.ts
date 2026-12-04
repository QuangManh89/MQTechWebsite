export type SeoCheckStatus = "pass" | "warn" | "fail";
export type SeoGrade = "good" | "ok" | "poor";

export interface SeoCheckItem {
  id: string;
  label: string;
  status: SeoCheckStatus;
  points: number;
  maxPoints: number;
  message: string;
  critical?: boolean;
}

export interface SeoAnalysisInput {
  id?: number;
  title?: string | null;
  slug?: string | null;
  excerpt?: string | null;
  content?: string | null;
  coverImage?: string | null;
  galleryImages?: string | null;
  focusKeyword?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
}

export interface ExistingPostKeywordRef {
  id: number;
  title: string;
  slug?: string;
  focusKeyword?: string | null;
}

export interface SeoAnalysisResult {
  score: number;
  grade: SeoGrade;
  wordCount: number;
  keywordCount: number;
  keywordDensity: number;
  internalLinkCount: number;
  faqCount: number;
  effectiveTitle: string;
  effectiveDescription: string;
  cannibalizationMatches: Array<{ id: number; title: string }>;
  groups: {
    basic: SeoCheckItem[];
    additional: SeoCheckItem[];
    readability: SeoCheckItem[];
  };
  failingCriticalChecks: SeoCheckItem[];
}

export function removeVietnameseDiacritics(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

export function normalizeForMatch(input: string): string {
  return removeVietnameseDiacritics(input)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function slugifyVietnamese(input: string): string {
  return removeVietnameseDiacritics(input)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeKeywordForOverlap(input: string): string {
  return normalizeForMatch(input)
    .replace(/\bbuon ma thuot\b/g, "bmt")
    .replace(/\bdak lak\b/g, "daklak")
    .replace(/\s+/g, " ")
    .trim();
}

function computeTokenJaccard(aNorm: string, bNorm: string): number {
  const aTokens = aNorm.split(" ").filter(Boolean);
  const bTokens = bNorm.split(" ").filter(Boolean);
  if (aTokens.length === 0 || bTokens.length === 0) return 0;
  const setA = new Set(aTokens);
  const setB = new Set(bTokens);
  let intersection = 0;
  for (const token of setA) {
    if (setB.has(token)) intersection += 1;
  }
  const union = setA.size + setB.size - intersection;
  return union > 0 ? intersection / union : 0;
}

function stripMarkdownToPlainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, " $1 ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, " $1 ")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_`>|~]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeInternalPath(rawUrl: string): string {
  const withoutOrigin = rawUrl
    .trim()
    .replace(/^https?:\/\/(?:www\.)?suamaytinhbmt\.id\.vn/i, "");
  const lower = (withoutOrigin || "/").toLowerCase();
  const [pathOnly] = lower.split(/[?#]/);
  if (!pathOnly || pathOnly === "/") return "/";
  return pathOnly.replace(/\/+$/, "") || "/";
}

function findWholePhraseIndex(haystackNorm: string, keywordNorm: string): number {
  if (!haystackNorm || !keywordNorm) return -1;
  const escaped = keywordNorm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(?:^|\\s)(${escaped})(?=\\s|$)`);
  const match = regex.exec(haystackNorm);
  if (!match || match.index === undefined) return -1;
  return match[0].startsWith(" ") ? match.index + 1 : match.index;
}

function countKeywordMatchRatio(haystackNorm: string, keywordNorm: string): number {
  if (!keywordNorm || !haystackNorm) return 0;
  if (findWholePhraseIndex(haystackNorm, keywordNorm) !== -1) return 1;
  const kwTokens = keywordNorm.split(" ").filter((t) => t.length >= 2);
  if (kwTokens.length === 0) return 0;
  const haystackSet = new Set(haystackNorm.split(" "));
  const matched = kwTokens.filter((t) => haystackSet.has(t)).length;
  return matched / kwTokens.length;
}

function countOccurrences(haystackNorm: string, keywordNorm: string): number {
  if (!haystackNorm || !keywordNorm) return 0;
  const escaped = keywordNorm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(?:^|\\s)${escaped}(?=\\s|$)`, "g");
  const matches = haystackNorm.match(regex);
  return matches ? matches.length : 0;
}

function countFaqQuestions(markdown: string): number {
  const normalized = markdown.replace(/\r\n?/g, "\n");
  const faqHeadingMatch = normalized.match(
    /^##\s+(?:\d+\.\s*)?(?:Câu\s+Hỏi\s+Thường\s+Gặp|FAQ)(?:\s*[^\n]*)?$/im
  );
  if (!faqHeadingMatch || faqHeadingMatch.index === undefined) return 0;

  const afterHeading = normalized.slice(
    faqHeadingMatch.index + faqHeadingMatch[0].length
  );
  const sectionEndMatch = afterHeading.match(/\n(?:---+|##\s+)/);
  const faqBlock = sectionEndMatch
    ? afterHeading.slice(0, sectionEndMatch.index)
    : afterHeading;

  const questionRegex =
    /(?:^|\n)(?:\*\*\s*(?:\d+\.\s*)?([^*\n]+\?)\s*\*\*|###\s*(?:\d+\.\s*)?([^\n]+\?))\s*\n+([\s\S]*?)(?=\n(?:\*\*\s*(?:\d+\.\s*)?[^*\n]+\?\s*\*\*|###\s*(?:\d+\.\s*)?[^\n]+\?)|$)/g;

  let validCount = 0;
  let match: RegExpExecArray | null;
  while ((match = questionRegex.exec(faqBlock)) !== null) {
    const q = (match[1] || match[2] || "").trim();
    const a = (match[3] || "").trim();
    if (q && a) validCount += 1;
  }
  return validCount;
}

export function analyzePostSeo(
  input: SeoAnalysisInput,
  existingPosts: ExistingPostKeywordRef[] = []
): SeoAnalysisResult {
  const title = (input.title || "").trim();
  const slug = (input.slug || "").trim();
  const excerpt = (input.excerpt || "").trim();
  const content = (input.content || "").replace(/\r\n?/g, "\n").trim();
  const coverImage = (input.coverImage || "").trim();
  const focusKeyword = (input.focusKeyword || "").trim();
  const effectiveTitle = (input.seoTitle || "").trim() || title;
  const effectiveDescription = (input.seoDescription || "").trim() || excerpt;

  const kwNorm = normalizeForMatch(focusKeyword);
  const hasKeyword = kwNorm.length >= 2;
  const kwOverlapNorm = normalizeKeywordForOverlap(focusKeyword);
  const kwOverlapTokens = kwOverlapNorm ? kwOverlapNorm.split(" ").filter(Boolean) : [];

  const contentWithoutCode = content.replace(/```[\s\S]*?```/g, "");
  const plainText = stripMarkdownToPlainText(content);
  const words = plainText ? plainText.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const first100WordsNorm = normalizeForMatch(words.slice(0, 100).join(" "));
  const fullContentNorm = normalizeForMatch(plainText);

  const kwWordLen = kwNorm ? kwNorm.split(" ").length : 0;
  const keywordCount = hasKeyword ? countOccurrences(fullContentNorm, kwNorm) : 0;
  const keywordDensity =
    wordCount > 0 && keywordCount > 0
      ? Number((((keywordCount * kwWordLen) / wordCount) * 100).toFixed(2))
      : 0;

  let naturalHits = keywordCount;
  if (hasKeyword && kwWordLen >= 4) {
    const sentencePlain = contentWithoutCode
      .replace(/!\[([^\]]*)\]\([^)]+\)/g, " $1 ")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, " $1 ")
      .replace(/^#{1,6}\s+/gm, "")
      .replace(/[*_`>|~]/g, " ");
    const segments = sentencePlain
      .split(/[.!?\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    naturalHits = segments.filter(
      (seg) => countKeywordMatchRatio(normalizeForMatch(seg), kwNorm) >= 0.75
    ).length;
  }

  // Smarter cannibalization detection across other posts
  const cannibalizationMatches = hasKeyword
    ? existingPosts
        .filter((p) => {
          if (input.id && p.id === input.id) return false;
          const otherKw = normalizeKeywordForOverlap(p.focusKeyword || "");
          if (otherKw.length >= 2) {
            return (
              otherKw === kwOverlapNorm ||
              computeTokenJaccard(kwOverlapNorm, otherKw) >= 0.8
            );
          }
          if (p.slug && kwOverlapTokens.length >= 3) {
            const otherSlugNorm = normalizeKeywordForOverlap(
              p.slug.replace(/-/g, " ")
            );
            return (
              otherSlugNorm.length >= 2 &&
              (otherSlugNorm === kwOverlapNorm ||
                computeTokenJaccard(kwOverlapNorm, otherSlugNorm) >= 0.85)
            );
          }
          return false;
        })
        .map((p) => ({ id: p.id, title: p.title }))
    : [];

  // Extract headings, internal links, images, tables/lists, FAQ, H1s, paragraphs
  const headingMatches = [...contentWithoutCode.matchAll(/^(#{2,3})\s+(.+)$/gm)];
  const h2Count = headingMatches.filter((m) => m[1] === "##").length;
  const headingHasKeyword =
    hasKeyword &&
    headingMatches.some(
      (m) => countKeywordMatchRatio(normalizeForMatch(m[2]), kwNorm) >= 0.75
    );

  const duplicateH1Matches = [...contentWithoutCode.matchAll(/^#\s+.+/gm)];
  const duplicateH1Count = duplicateH1Matches.length;

  const internalLinkMatches = [
    ...contentWithoutCode.matchAll(
      /\[[^\]]+\]\((\/(?:dich-vu|bai-viet|bang-gia|dat-lich|kiem-tra-may-tinh|tra-cuu|lien-he|gioi-thieu)[^)\s]*|https?:\/\/(?:www\.)?suamaytinhbmt\.id\.vn[^)\s]*)\)/gi
    ),
  ];
  const uniqueInternalPaths = new Set<string>();
  for (const m of internalLinkMatches) {
    const rawUrl = (m[1] || "").trim();
    if (rawUrl) {
      uniqueInternalPaths.add(normalizeInternalPath(rawUrl));
    }
  }
  const internalLinkCount = uniqueInternalPaths.size;
  const hasMoneyPageLink = [...uniqueInternalPaths].some((path) =>
    /^\/(?:dich-vu|bang-gia|dat-lich)(?:\/|$)/.test(path)
  );

  const inlineImageMatches = [
    ...contentWithoutCode.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g),
  ];
  const bodyMediaUrls = new Set<string>();
  for (const m of inlineImageMatches) {
    const src = (m[2] || "").trim();
    if (src && src !== coverImage) bodyMediaUrls.add(src);
  }
  try {
    if (input.galleryImages) {
      const parsed = JSON.parse(input.galleryImages);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          const url =
            item && typeof item.url === "string" ? item.url.trim() : "";
          if (url && url !== coverImage) {
            bodyMediaUrls.add(url);
          }
        }
      }
    }
  } catch {
    // ignore invalid gallery JSON
  }
  const bodyMediaCount = bodyMediaUrls.size;
  const hasBlankInlineAlt = inlineImageMatches.some(
    (m) => (m[1] || "").trim().length === 0
  );

  const faqCount = countFaqQuestions(content);

  const hasMarkdownTable = /^\|.+\|\s*\n\|[\s:|-]+\|/m.test(contentWithoutCode);
  const hasList = /^(?:[-*]|\d+\.)\s+/m.test(contentWithoutCode);

  const longParagraphCount = contentWithoutCode
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter((block) => {
      if (!block) return false;
      if (/^(?:#|\||(?:[-*]|\d+\.)\s|>|!\[|---+$)/.test(block)) return false;
      const blockPlain = stripMarkdownToPlainText(block);
      const blockWords = blockPlain ? blockPlain.split(/\s+/).filter(Boolean) : [];
      return blockWords.length > 150;
    }).length;

  // =========================================================================
  // GROUP 1: BASIC SEO (45 points)
  // =========================================================================
  const basic: SeoCheckItem[] = [];

  // 1. Focus keyword set (5 pts)
  basic.push({
    id: "focus-keyword-set",
    label: "Từ khóa chính (Focus Keyword)",
    status: hasKeyword ? "pass" : "fail",
    points: hasKeyword ? 5 : 0,
    maxPoints: 5,
    critical: true,
    message: hasKeyword
      ? `Đang tối ưu cho "${focusKeyword}".`
      : "Chưa nhập Từ khóa chính — hãy điền cụm từ khách hay tìm trên Google.",
  });

  // 2. Keyword in SEO Title (10 pts)
  const titleNorm = normalizeForMatch(effectiveTitle);
  const titleIdx = hasKeyword ? findWholePhraseIndex(titleNorm, kwNorm) : -1;
  const titleRatio = hasKeyword ? countKeywordMatchRatio(titleNorm, kwNorm) : 0;
  if (!hasKeyword) {
    basic.push({
      id: "kw-in-title",
      label: "Từ khóa trong SEO Title",
      status: "fail",
      points: 0,
      maxPoints: 10,
      critical: true,
      message: "Nhập Từ khóa chính để kiểm tra SEO Title.",
    });
  } else if (titleIdx !== -1 && titleIdx <= Math.floor(titleNorm.length * 0.6)) {
    basic.push({
      id: "kw-in-title",
      label: "Từ khóa trong SEO Title",
      status: "pass",
      points: 10,
      maxPoints: 10,
      message: "Tuyệt vời! Từ khóa chính nằm ngay phần đầu SEO Title.",
    });
  } else if (titleIdx !== -1 || titleRatio >= 0.75) {
    basic.push({
      id: "kw-in-title",
      label: "Từ khóa trong SEO Title",
      status: "warn",
      points: 7,
      maxPoints: 10,
      message:
        "Từ khóa đã có trong SEO Title, nên đưa gần đầu tiêu đề hơn để tăng CTR.",
    });
  } else {
    basic.push({
      id: "kw-in-title",
      label: "Từ khóa trong SEO Title",
      status: "fail",
      points: 0,
      maxPoints: 10,
      critical: true,
      message: "Chưa thấy Từ khóa chính trong SEO Title.",
    });
  }

  // 3. Keyword in SEO Description (5 pts — not critical)
  const descNorm = normalizeForMatch(effectiveDescription);
  const descRatio = hasKeyword ? countKeywordMatchRatio(descNorm, kwNorm) : 0;
  basic.push({
    id: "kw-in-desc",
    label: "Từ khóa trong SEO Description",
    status: !hasKeyword ? "fail" : descRatio >= 0.75 ? "pass" : "fail",
    points: hasKeyword && descRatio >= 0.75 ? 5 : 0,
    maxPoints: 5,
    message: !hasKeyword
      ? "Nhập Từ khóa chính để kiểm tra mô tả."
      : descRatio >= 0.75
        ? "Từ khóa chính đã xuất hiện trong SEO Description."
        : "Hãy chèn tự nhiên Từ khóa chính vào SEO Description để tăng CTR.",
  });

  // 4. Keyword in Slug URL (7 pts)
  const slugNorm = normalizeForMatch(slug.replace(/-/g, " "));
  const slugRatio = hasKeyword ? countKeywordMatchRatio(slugNorm, kwNorm) : 0;
  basic.push({
    id: "kw-in-slug",
    label: "Từ khóa trong Slug URL",
    status: !hasKeyword ? "fail" : slugRatio >= 0.75 ? "pass" : "fail",
    points: hasKeyword && slugRatio >= 0.75 ? 7 : 0,
    maxPoints: 7,
    message: !hasKeyword
      ? "Nhập Từ khóa chính để kiểm tra URL."
      : slugRatio >= 0.75
        ? `Slug "/bai-viet/${slug}" khớp tốt với từ khóa chính.`
        : "Slug URL chưa chứa đủ từ khóa chính — hãy bấm 'Tạo slug' hoặc chỉnh gọn lại.",
  });

  // 5. Keyword in first 100 words (10 pts)
  const introRatio = hasKeyword
    ? countKeywordMatchRatio(first100WordsNorm, kwNorm)
    : 0;
  basic.push({
    id: "kw-in-intro",
    label: "Từ khóa trong 100 từ đầu tiên",
    status: !hasKeyword ? "fail" : introRatio >= 0.75 ? "pass" : "fail",
    points: hasKeyword && introRatio >= 0.75 ? 10 : 0,
    maxPoints: 10,
    message: !hasKeyword
      ? "Nhập Từ khóa chính để kiểm tra đoạn mở đầu."
      : introRatio >= 0.75
        ? "Đoạn mở đầu đã chứa từ khóa chính — tốt cho Direct Answer & AI Overviews."
        : "Nên nhắc đến Từ khóa chính và trả lời trực diện ngay trong 100 từ đầu (Direct Answer / AI Overviews).",
  });

  // 6. Content word count (8 pts)
  const wcStatus: SeoCheckStatus =
    wordCount >= 600 ? "pass" : wordCount >= 350 ? "warn" : "fail";
  basic.push({
    id: "word-count",
    label: "Độ dài nội dung bài viết",
    status: wcStatus,
    points: wordCount >= 600 ? 8 : wordCount >= 350 ? 5 : 0,
    maxPoints: 8,
    critical: wordCount < 350,
    message:
      wordCount >= 600
        ? `Nội dung đạt ${wordCount} từ (đủ chiều sâu Helpful Content ≥ 600 từ).`
        : wordCount >= 350
          ? `Hiện có ${wordCount} từ — nên bổ sung chi tiết lên ≥ 600 từ để tăng độ hữu ích.`
          : `Nội dung quá mỏng (${wordCount} từ) — cần tối thiểu 350–600 từ để tránh Thin Content.`,
  });

  // =========================================================================
  // GROUP 2: ADDITIONAL SEO (35 points)
  // =========================================================================
  const additional: SeoCheckItem[] = [];

  // 7. Keyword in H2/H3 (5 pts)
  additional.push({
    id: "kw-in-heading",
    label: "Từ khóa trong tiêu đề phụ (H2/H3)",
    status: headingHasKeyword ? "pass" : "fail",
    points: headingHasKeyword ? 5 : 0,
    maxPoints: 5,
    message: headingHasKeyword
      ? "Đã có tiêu đề phụ (## / ###) chứa từ khóa chính."
      : "Hãy đưa từ khóa chính vào ít nhất 1 tiêu đề phụ (## hoặc ###).",
  });

  // 8. Natural keyword usage / Anti-stuffing (5 pts)
  let densityStatus: SeoCheckStatus = "fail";
  let densityPoints = 0;
  let densityMsg = "Nhập Từ khóa chính và nội dung để kiểm tra mức độ tự nhiên.";
  if (hasKeyword && wordCount > 0) {
    if (keywordDensity > 3.5) {
      densityStatus = "fail";
      densityPoints = 0;
      densityMsg = `Cảnh báo nhồi nhét từ khóa (${keywordDensity}%, ${keywordCount} lần) — cần giảm xuống ≤ 3.0% để tránh vi phạm Spam Policies.`;
    } else if (naturalHits >= 2 && keywordDensity <= 3.0) {
      densityStatus = "pass";
      densityPoints = 5;
      densityMsg = `Từ khóa xuất hiện tự nhiên (${naturalHits} đoạn khớp, mật độ ${keywordDensity}%) — không bị nhồi từ khóa.`;
    } else if (
      naturalHits === 1 ||
      (keywordDensity > 3.0 && keywordDensity <= 3.5)
    ) {
      densityStatus = "warn";
      densityPoints = 3;
      densityMsg =
        keywordDensity > 3.0
          ? `Mật độ hơi cao (${keywordDensity}%) — nên giảm nhẹ xuống ≤ 3.0% để câu văn tự nhiên hơn.`
          : `Từ khóa mới xuất hiện tự nhiên ở 1 chỗ (mật độ ${keywordDensity}%) — nên nhắc thêm 1–2 lần theo ngữ cảnh.`;
    } else {
      densityStatus = "fail";
      densityPoints = 0;
      densityMsg = `Chưa thấy từ khóa xuất hiện tự nhiên trong nội dung (${keywordCount} lần khớp chính xác).`;
    }
  }
  additional.push({
    id: "kw-density",
    label: "Sử dụng từ khóa tự nhiên (Chống nhồi)",
    status: densityStatus,
    points: densityPoints,
    maxPoints: 5,
    message: densityMsg,
  });

  // 9. Internal links (7 pts)
  const linkStatus: SeoCheckStatus =
    internalLinkCount >= 2 && hasMoneyPageLink
      ? "pass"
      : internalLinkCount >= 1
        ? "warn"
        : "fail";
  additional.push({
    id: "internal-links",
    label: "Liên kết nội bộ (Internal Links)",
    status: linkStatus,
    points: linkStatus === "pass" ? 7 : linkStatus === "warn" ? 4 : 0,
    maxPoints: 7,
    critical: internalLinkCount === 0,
    message:
      linkStatus === "pass"
        ? `Tốt! Có ${internalLinkCount} liên kết nội bộ duy nhất (bao gồm trang dịch vụ/bảng giá/đặt lịch).`
        : internalLinkCount >= 1
          ? !hasMoneyPageLink
            ? `Có ${internalLinkCount} link nội bộ duy nhất nhưng chưa trỏ tới trang chuyển đổi — hãy thêm link tới /dich-vu/..., /bang-gia hoặc /dat-lich.`
            : "Mới có 1 link nội bộ duy nhất — hãy thêm ít nhất 1 liên kết nội bộ khác tới dịch vụ hoặc bài liên quan."
          : "Chưa có liên kết nội bộ — hãy chèn link về /dich-vu/..., /bang-gia hoặc /dat-lich.",
  });

  // 10. Cover image, E-E-A-T body photos & Alt text (7 pts)
  const hasCover = coverImage.length > 0;
  const imgStatus: SeoCheckStatus =
    hasCover && bodyMediaCount >= 1 && !hasBlankInlineAlt
      ? "pass"
      : hasCover
        ? "warn"
        : "fail";
  additional.push({
    id: "media-alt",
    label: "Ảnh bìa, Ảnh thực tế (E-E-A-T) & Alt Text",
    status: imgStatus,
    points: imgStatus === "pass" ? 7 : imgStatus === "warn" ? 4 : 0,
    maxPoints: 7,
    message: !hasCover
      ? "Thiếu ảnh bìa bài viết (Cover Image)."
      : bodyMediaCount === 0 && hasBlankInlineAlt
        ? "Thiếu ảnh thực tế trong bài (E-E-A-T) và có ảnh thiếu Alt text ![mô tả](url)."
        : bodyMediaCount === 0
          ? "Đã có ảnh bìa nhưng thiếu ảnh thực tế trong bài/gallery — hãy thêm ít nhất 1 ảnh chụp thật để tăng tín hiệu E-E-A-T."
          : hasBlankInlineAlt
            ? "Có ảnh chèn trong bài chưa điền mô tả Alt ![mô tả](url)."
            : `Tốt! Có ảnh bìa + ${bodyMediaCount} ảnh thực tế (E-E-A-T) với đầy đủ thuộc tính Alt.`,
  });

  // 11. FAQ section for AI Overviews & FAQPage JSON-LD (6 pts)
  const faqStatus: SeoCheckStatus =
    faqCount >= 2 ? "pass" : faqCount === 1 ? "warn" : "fail";
  additional.push({
    id: "faq-schema",
    label: "Mục FAQ (AI Overviews & FAQPage Schema)",
    status: faqStatus,
    points: faqCount >= 2 ? 6 : faqCount === 1 ? 3 : 0,
    maxPoints: 6,
    message:
      faqCount >= 2
        ? `Tuyệt vời! Nhận diện ${faqCount} câu hỏi → Hỗ trợ AI Overviews, ChatGPT Search & tự động xuất FAQPage JSON-LD.`
        : faqCount === 1
          ? "Mới có 1 câu hỏi trong mục FAQ — bổ sung thêm ít nhất 1 câu (≥ 2 câu) để tối ưu AI Overviews, ChatGPT Search & FAQPage JSON-LD."
          : "Chưa có mục '## Câu Hỏi Thường Gặp' / '## FAQ' (≥ 2 câu kèm trả lời) — thêm mục này để hỗ trợ AI Overviews, ChatGPT Search & FAQPage JSON-LD.",
  });

  // 12. No duplicate H1 inside markdown body (5 pts)
  additional.push({
    id: "no-duplicate-h1",
    label: "Không trùng thẻ H1 trong bài",
    status: duplicateH1Count === 0 ? "pass" : "fail",
    points: duplicateH1Count === 0 ? 5 : 0,
    maxPoints: 5,
    message:
      duplicateH1Count === 0
        ? "Cấu trúc tiêu đề chuẩn: không có thẻ H1 (#) trùng lặp trong nội dung."
        : `Phát hiện ${duplicateH1Count} dòng dùng thẻ H1 (#) trong bài — hãy đổi thành H2 (##) vì tiêu đề bài viết đã là <h1>.`,
  });

  // =========================================================================
  // GROUP 3: TITLE & READABILITY (20 points)
  // =========================================================================
  const readability: SeoCheckItem[] = [];

  // 13. SEO Title length (7 pts)
  const titleLen = effectiveTitle.length;
  const titleLenStatus: SeoCheckStatus =
    titleLen >= 45 && titleLen <= 60
      ? "pass"
      : (titleLen >= 35 && titleLen < 45) || (titleLen > 60 && titleLen <= 70)
        ? "warn"
        : "fail";
  readability.push({
    id: "title-length",
    label: "Độ dài SEO Title (45–60 ký tự)",
    status: titleLenStatus,
    points: titleLenStatus === "pass" ? 7 : titleLenStatus === "warn" ? 4 : 0,
    maxPoints: 7,
    message:
      titleLenStatus === "pass"
        ? `Chuẩn hiển thị Google (${titleLen}/60 ký tự).`
        : titleLen < 45
          ? `Hơi ngắn (${titleLen} ký tự) — nên viết 45–60 ký tự để tận dụng không gian SERP.`
          : `Hơi dài (${titleLen} ký tự) — Google có thể cắt bớt bằng dấu "...".`,
  });

  // 14. SEO Description length (6 pts)
  const descLen = effectiveDescription.length;
  const descLenStatus: SeoCheckStatus =
    descLen >= 130 && descLen <= 160
      ? "pass"
      : (descLen >= 100 && descLen < 130) || (descLen > 160 && descLen <= 175)
        ? "warn"
        : "fail";
  readability.push({
    id: "desc-length",
    label: "Độ dài SEO Description (130–160 ký tự)",
    status: descLenStatus,
    points: descLenStatus === "pass" ? 6 : descLenStatus === "warn" ? 3 : 0,
    maxPoints: 6,
    message:
      descLenStatus === "pass"
        ? `Chuẩn đoạn mô tả Google (${descLen}/160 ký tự).`
        : descLen < 130
          ? `Hơi ngắn (${descLen} ký tự) — nên viết 130–160 ký tự kèm ưu đãi/khu vực BMT.`
          : `Hơi dài (${descLen} ký tự) — nên rút gọn dưới 160 ký tự để không bị cắt.`,
  });

  // 15. Structured readability & Mobile UX (7 pts)
  const readStructStatus: SeoCheckStatus =
    h2Count >= 2 && (hasMarkdownTable || hasList) && longParagraphCount === 0
      ? "pass"
      : h2Count >= 1
        ? "warn"
        : "fail";
  let readStructMsg: string;
  if (readStructStatus === "pass") {
    readStructMsg = `Cấu trúc chuẩn Mobile (${h2Count} mục H2${hasMarkdownTable ? ", có Bảng đối chiếu" : ""}${hasList ? ", có Danh sách" : ""}, đoạn văn gọn dễ đọc).`;
  } else if (readStructStatus === "warn") {
    const reasons: string[] = [];
    if (longParagraphCount > 0) {
      reasons.push(
        `có ${longParagraphCount} đoạn văn quá dài (> 150 từ) — hãy tách thành các đoạn ngắn 2–4 dòng cho dễ đọc trên Mobile`
      );
    }
    if (h2Count < 2) {
      reasons.push("nên chia ít nhất 2 mục H2 (##)");
    }
    if (!hasMarkdownTable && !hasList) {
      reasons.push("nên bổ sung bảng đối chiếu hoặc danh sách gạch đầu dòng");
    }
    readStructMsg = `Bố cục cần tối ưu thêm: ${reasons.join("; ")}.`;
  } else {
    readStructMsg =
      "Chưa có tiêu đề phụ H2 (##) — hãy chia bài thành ít nhất 2 mục H2 kèm bảng hoặc danh sách và đoạn văn ngắn (≤ 150 từ) cho Mobile.";
  }
  readability.push({
    id: "readability-structure",
    label: "Bố cục & Trải nghiệm đọc Mobile",
    status: readStructStatus,
    points:
      readStructStatus === "pass" ? 7 : readStructStatus === "warn" ? 4 : 0,
    maxPoints: 7,
    message: readStructMsg,
  });

  const allChecks = [...basic, ...additional, ...readability];
  const score = Math.min(
    100,
    allChecks.reduce((sum, item) => sum + item.points, 0)
  );
  const grade: SeoGrade = score >= 80 ? "good" : score >= 50 ? "ok" : "poor";

  const criticalFailures = allChecks.filter(
    (item) => item.status === "fail" && item.critical
  );
  const failingCriticalChecks = (
    criticalFailures.length > 0
      ? criticalFailures
      : allChecks.filter((item) => item.status !== "pass")
  ).slice(0, 3);

  return {
    score,
    grade,
    wordCount,
    keywordCount,
    keywordDensity,
    internalLinkCount,
    faqCount,
    effectiveTitle,
    effectiveDescription,
    cannibalizationMatches,
    groups: {
      basic,
      additional,
      readability,
    },
    failingCriticalChecks,
  };
}
