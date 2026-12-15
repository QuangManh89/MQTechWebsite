"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  Copy,
  Edit3,
  Eye,
  Heading2,
  Heading3,
  HelpCircle,
  Images,
  List,
  Plus,
  Quote,
  RefreshCw,
  Save,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Table2,
  Trash2,
  Upload,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import type { Post } from "@/db/schema";
import { ConfirmDialog, ModalDialog } from "@/components/ui/ModalDialog";
import { ArticleBody } from "@/components/blog/ArticleBody";
import { useAdminRole } from "@/components/admin/AdminShell";
import { RankMathSeoPanel } from "@/components/admin/RankMathSeoPanel";
import { ContentQualityGatePanel } from "@/components/admin/ContentQualityGatePanel";
import {
  evaluateContentQualityGate,
  type QualityGateReport,
} from "@/lib/content-quality-gate";
import { analyzePostSeo, slugifyVietnamese } from "@/lib/seo-scorer";
import {
  BLOG_CATEGORIES,
  resolvePostCategory,
} from "@/lib/blog-categories";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB

interface GalleryItem {
  url: string;
  caption?: string;
  name?: string;
}

export default function AdminPostsPage() {
  const router = useRouter();
  const userRole = useAdminRole();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Partial<Post> | null>(null);
  const [deletingTarget, setDeletingTarget] = useState<Post | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editorTab, setEditorTab] = useState<"edit" | "preview">("edit");
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [qualityFilter, setQualityFilter] = useState<
    "all" | "BLOCKED" | "REVIEW" | "READY" | "DRAFT"
  >("all");
  const [approvedFingerprint, setApprovedFingerprint] = useState<string | null>(
    null
  );

  const load = useCallback(async () => {
    setLoadError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/posts");
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!res.ok) {
        setLoadError("Không thể tải danh sách bài viết.");
        return;
      }
      const data = await res.json();
      setPosts(data.posts || []);
    } catch {
      setLoadError("Mất kết nối máy chủ khi tải bài viết.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  // Gallery items for current editing post
  const currentGallery: GalleryItem[] = useMemo(() => {
    if (!editing?.galleryImages) return [];
    try {
      const parsed = JSON.parse(editing.galleryImages);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [editing?.galleryImages]);

  const updateGallery = (items: GalleryItem[]) => {
    if (!editing) return;
    setEditing({
      ...editing,
      galleryImages: JSON.stringify(items),
    });
  };

  // Upload single cover image
  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    if (file.size > MAX_UPLOAD_BYTES) {
      toast.error("Ảnh vượt quá giới hạn 5MB. Vui lòng nén ảnh trước khi tải lên.");
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        // Update cover and also add to gallery if not present
        const newCoverUrl = data.url;
        const existsInGallery = currentGallery.some((item) => item.url === newCoverUrl);
        const updatedGallery = existsInGallery
          ? currentGallery
          : [
              ...currentGallery,
              {
                url: newCoverUrl,
                caption: file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " "),
                name: file.name,
              },
            ];

        setEditing({
          ...editing,
          coverImage: newCoverUrl,
          galleryImages: JSON.stringify(updatedGallery),
        });
        toast.success(`Đã tải ảnh bìa (${data.provider})`);
      } else {
        toast.error(data.error || "Upload thất bại");
      }
    } catch {
      toast.error("Lỗi kết nối mạng khi tải ảnh.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  // Upload multiple images into Article Media Tray
  async function handleBatchUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0 || !editing) return;

    for (let i = 0; i < files.length; i++) {
      if (files[i].size > MAX_UPLOAD_BYTES) {
        toast.error(`Ảnh "${files[i].name}" vượt quá 5MB. Vui lòng nén ảnh trước khi tải lên.`);
        return;
      }
    }

    setUploading(true);
    try {
      const fd = new FormData();
      for (let i = 0; i < files.length; i++) {
        fd.append("files", files[i]);
      }
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok) {
        const uploadedList: Array<{ url: string; name: string; provider: string }> =
          data.urls || (data.url ? [{ url: data.url, name: "Ảnh tải lên", provider: data.provider }] : []);

        const newItems: GalleryItem[] = uploadedList.map((item) => ({
          url: item.url,
          caption: item.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " "),
          name: item.name,
        }));

        const updated = [...currentGallery, ...newItems];
        updateGallery(updated);

        // If coverImage is empty, auto-set first uploaded as coverImage
        if (!editing.coverImage && newItems[0]?.url) {
          setEditing((prev) => (prev ? { ...prev, coverImage: newItems[0].url } : null));
        }

        toast.success(`Đã tải lên ${newItems.length} ảnh lên Cloudflare R2!`);
      } else {
        toast.error(data.error || "Upload thất bại");
      }
    } catch {
      toast.error("Lỗi kết nối mạng khi tải ảnh.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  // Insert text / markdown at cursor position
  const insertTextAtCursor = (textToInsert: string) => {
    const textarea = document.getElementById("postContent") as HTMLTextAreaElement | null;
    if (!textarea || !editing) {
      setEditing((prev) =>
        prev
          ? {
              ...prev,
              content: (prev.content || "") + textToInsert,
            }
          : null
      );
      return;
    }
    const start = textarea.selectionStart ?? textarea.value.length;
    const end = textarea.selectionEnd ?? textarea.value.length;
    const currentVal = editing.content || "";
    const newVal =
      currentVal.substring(0, start) + textToInsert + currentVal.substring(end);
    setEditing({ ...editing, content: newVal });

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + textToInsert.length,
        start + textToInsert.length
      );
    }, 50);
  };

  const insertImageMarkdown = (item: GalleryItem) => {
    const altText = item.caption || item.name || "Hình ảnh minh họa";
    insertTextAtCursor(`\n\n![${altText}](${item.url})\n\n`);
    toast.success("Đã chèn ảnh vào nội dung bài viết");
  };

  const setAsCover = (url: string) => {
    if (!editing) return;
    setEditing({ ...editing, coverImage: url });
    toast.success("Đã đặt làm ảnh bìa bài viết");
  };

  const copyUrl = (url: string) => {
    void navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    toast.success("Đã sao chép link ảnh");
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  const removeFromGallery = (url: string) => {
    const updated = currentGallery.filter((item) => item.url !== url);
    updateGallery(updated);
    toast.success("Đã xóa ảnh khỏi kho bài viết");
  };

  // Memoize SEO scores & MQTech Quality Gate reports for post cards
  const postSeoMap = useMemo(() => {
    const map = new Map<number, ReturnType<typeof analyzePostSeo>>();
    for (const p of posts) {
      map.set(p.id, analyzePostSeo(p, posts));
    }
    return map;
  }, [posts]);

  const postQualityMap = useMemo(() => {
    const map = new Map<number, QualityGateReport>();
    for (const p of posts) {
      map.set(p.id, evaluateContentQualityGate(p));
    }
    return map;
  }, [posts]);

  const qualitySummary = useMemo(() => {
    let blocked = 0;
    let review = 0;
    let ready = 0;
    let draft = 0;
    for (const p of posts) {
      if (!p.isPublished) draft += 1;
      const q = postQualityMap.get(p.id);
      if (q?.status === "BLOCKED") blocked += 1;
      else if (q?.status === "REVIEW") review += 1;
      else ready += 1;
    }
    return { blocked, review, ready, draft };
  }, [posts, postQualityMap]);

  const filteredPosts = useMemo(() => {
    if (qualityFilter === "all") return posts;
    if (qualityFilter === "DRAFT") return posts.filter((p) => !p.isPublished);
    return posts.filter(
      (p) => postQualityMap.get(p.id)?.status === qualityFilter
    );
  }, [posts, postQualityMap, qualityFilter]);

  // Real-time Rank Math SEO & Quality Gate analysis for current editing post
  const editingSeoAnalysis = useMemo(() => {
    if (!editing) return null;
    return analyzePostSeo(editing, posts);
  }, [editing, posts]);

  const editingQualityReport = useMemo(() => {
    if (!editing) return null;
    return evaluateContentQualityGate(editing);
  }, [editing]);

  const isPublishingBlocked = Boolean(
    editing &&
      editing.isPublished !== false &&
      editingQualityReport?.status === "BLOCKED"
  );

  const isHumanApproved = Boolean(
    editingQualityReport &&
      approvedFingerprint !== null &&
      approvedFingerprint === editingQualityReport.fingerprint
  );

  async function submitPostPayload(overrideIsPublished?: boolean) {
    if (!editing) return;
    const willPublish =
      overrideIsPublished !== undefined
        ? overrideIsPublished
        : editing.isPublished !== false;

    if (
      willPublish &&
      editingQualityReport?.status === "BLOCKED" &&
      !isHumanApproved
    ) {
      toast.error(
        "Bài viết đang bị chặn bởi Quality Gate (Critical Fail). Hãy sửa lỗi, lưu bản nháp, hoặc xác nhận Human Approval Gate."
      );
      return;
    }

    setSaving(true);
    try {
      const isNew = !editing.id;
      const sanitizedPayload = {
        ...editing,
        isPublished: willPublish,
        title: (editing.title || "").trim(),
        slug: (editing.slug || "").trim(),
        excerpt: (editing.excerpt || "").trim(),
        content: (editing.content || "").trim(),
        category: resolvePostCategory(editing.category, editing.slug),
        coverImage: (editing.coverImage || "").trim(),
        authorName: (editing.authorName || "").trim(),
        focusKeyword: (editing.focusKeyword || "").trim(),
        seoTitle: (editing.seoTitle || "").trim(),
        seoDescription: (editing.seoDescription || "").trim(),
      };
      const res = await fetch("/api/admin/posts", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sanitizedPayload),
      });
      if (res.ok) {
        toast.success(
          !willPublish
            ? "Đã lưu bản nháp bài viết"
            : isNew
              ? "Đã xuất bản bài viết"
              : "Đã cập nhật bài viết"
        );
        setEditing(null);
        setApprovedFingerprint(null);
        await load();
      } else {
        toast.error("Không thể lưu bài viết. Kiểm tra Slug không bị trùng.");
      }
    } catch {
      toast.error("Lỗi kết nối mạng khi lưu bài viết.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    await submitPostPayload();
  }

  async function confirmDelete() {
    if (!deletingTarget) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/posts?id=${deletingTarget.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Đã xóa bài viết");
        setDeletingTarget(null);
        await load();
      } else {
        toast.error("Không thể xóa bài viết.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-navy">
            Quản lý Bài viết SEO &amp; Kiến thức
          </h1>
          <p className="text-sm text-ink-muted mt-0.5">
            Viết bài chia sẻ kỹ thuật, hướng dẫn sửa chữa máy tính kèm nhiều hình ảnh trực quan tại Buôn Ma Thuột.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing({
              title: "",
              slug: "",
              category: "Hướng Dẫn & Thủ Thuật",
              excerpt: "",
              content: "",
              coverImage: "",
              galleryImages: "[]",
              authorName: "Kỹ thuật MQTech BMT",
              readTimeMinutes: 5,
              featured: false,
              isPublished: false,
              focusKeyword: "",
              seoTitle: "",
              seoDescription: "",
            });
            setApprovedFingerprint(null);
            setEditorTab("edit");
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-ink-inverse hover:bg-brand-hover shadow-sm"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Viết bài mới</span>
        </button>
      </div>

      {loadError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-status-danger-line bg-status-danger-bg p-4 text-sm text-status-danger-ink"
        >
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-status-danger-ink" aria-hidden="true" />
            {loadError}
          </span>
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-status-danger-solid px-4 py-2 text-xs font-semibold text-ink-inverse hover:bg-status-danger-hover"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Thử lại</span>
          </button>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-line bg-surface p-10 text-center text-sm text-ink-muted">
          Đang tải danh sách bài viết...
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-10 text-center text-sm text-ink-muted">
          Chưa có bài viết nào được tạo. Hãy bấm Viết bài mới để bắt đầu xây dựng chuyên mục Kiến thức SEO.
        </div>
      ) : (
        <div className="space-y-4">
          {/* MQTech Quality Gate Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-3.5 shadow-xs">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => setQualityFilter("all")}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1 font-semibold transition-colors ${
                  qualityFilter === "all"
                    ? "border-navy bg-navy text-ink-inverse"
                    : "border-line bg-surface-subtle text-ink-body hover:border-brand/40"
                }`}
              >
                <span>Tất cả ({posts.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setQualityFilter("BLOCKED")}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1 font-semibold transition-colors ${
                  qualityFilter === "BLOCKED"
                    ? "border-rose-600 bg-rose-600 text-white"
                    : "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                }`}
              >
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Critical Fail ({qualitySummary.blocked})</span>
              </button>
              <button
                type="button"
                onClick={() => setQualityFilter("REVIEW")}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1 font-semibold transition-colors ${
                  qualityFilter === "REVIEW"
                    ? "border-amber-600 bg-amber-600 text-white"
                    : "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cần rà soát ({qualitySummary.review})</span>
              </button>
              <button
                type="button"
                onClick={() => setQualityFilter("READY")}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1 font-semibold transition-colors ${
                  qualityFilter === "READY"
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Đạt sơ bộ ({qualitySummary.ready})</span>
              </button>
              {qualitySummary.draft > 0 && (
                <button
                  type="button"
                  onClick={() => setQualityFilter("DRAFT")}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1 font-semibold transition-colors ${
                    qualityFilter === "DRAFT"
                      ? "border-slate-700 bg-slate-700 text-white"
                      : "border-line bg-surface-subtle text-ink-muted hover:text-navy"
                  }`}
                >
                  <span>Bản nháp ({qualitySummary.draft})</span>
                </button>
              )}
            </div>
            <p className="text-[11px] text-ink-muted">
              Quality Gate v1.0: chỉ phát hiện &amp; chờ duyệt, không tự sửa hàng loạt.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
          {filteredPosts.map((post) => {
            let galleryCount = 0;
            try {
              if (post.galleryImages) {
                const arr = JSON.parse(post.galleryImages);
                if (Array.isArray(arr)) galleryCount = arr.length;
              }
            } catch {}

            const postSeo = postSeoMap.get(post.id) ?? analyzePostSeo(post, posts);
            const postQuality =
              postQualityMap.get(post.id) ?? evaluateContentQualityGate(post);
            const seoBadgeClass =
              postQuality.status === "BLOCKED"
                ? "bg-surface-subtle text-ink-muted border-line line-through"
                : postSeo.score >= 80
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : postSeo.score >= 50
                    ? "bg-amber-50 text-amber-700 border-amber-200"
                    : "bg-rose-50 text-rose-700 border-rose-200";

            return (
              <div
                key={post.id}
                className="flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition-all hover:border-brand/40"
              >
                <div className="flex gap-4 p-5 min-w-0">
                  {post.coverImage ? (
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      width={224}
                      height={192}
                      loading="lazy"
                      decoding="async"
                      className="h-24 w-28 shrink-0 rounded-xl object-cover bg-surface-muted border border-line"
                    />
                  ) : (
                    <div className="flex h-24 w-28 shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line bg-surface-subtle text-[10px] font-medium text-ink-muted text-center px-2">
                      <Images className="h-4 w-4 text-ink-subtle" aria-hidden="true" />
                      <span>Chờ ảnh R2</span>
                    </div>
                  )}
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="inline-flex rounded-full bg-brand-light px-2.5 py-0.5 text-xs font-semibold text-brand">
                        {resolvePostCategory(post.category, post.slug)}
                      </span>
                      {!post.isPublished && (
                        <span className="inline-flex items-center rounded-full border border-slate-300 bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                          Bản nháp
                        </span>
                      )}
                      {postQuality.status === "BLOCKED" ? (
                        <span
                          title={`Bị chặn bởi ${postQuality.criticalFails.length} lỗi Critical Fail — điểm SEO không tự phê duyệt bài có rủi ro`}
                          className="inline-flex items-center gap-1 rounded-full border border-rose-300 bg-rose-600 px-2 py-0.5 text-[11px] font-bold text-white"
                        >
                          <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                          <span>BLOCKED ({postQuality.criticalFails.length})</span>
                        </span>
                      ) : postQuality.status === "REVIEW" ? (
                        <span
                          title={`Có ${postQuality.warnings.length} mục cần rà soát theo chuẩn v1.0`}
                          className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800"
                        >
                          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                          <span>Rà soát ({postQuality.warnings.length})</span>
                        </span>
                      ) : (
                        <span
                          title="Không phát hiện Critical Fail hay cảnh báo tự động"
                          className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700"
                        >
                          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                          <span>QG Sơ bộ</span>
                        </span>
                      )}
                      <span
                        title={
                          postQuality.status === "BLOCKED"
                            ? "Điểm SEO chỉ mang tính tham khảo — bài đang bị chặn bởi Quality Gate"
                            : post.focusKeyword
                              ? `Từ khóa chính: ${post.focusKeyword}`
                              : "Chưa đặt Từ khóa chính (Focus Keyword)"
                        }
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold font-mono ${seoBadgeClass}`}
                      >
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        <span>SEO {postSeo.score}/100</span>
                      </span>
                      {galleryCount > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-ink-muted border border-line">
                          <Images className="h-3 w-3 text-brand" />
                          <span>{galleryCount} ảnh</span>
                        </span>
                      )}
                    </div>
                    <h2 className="font-heading text-base font-bold text-navy line-clamp-2 break-words">
                      {post.title}
                    </h2>
                    <p className="text-xs text-ink-muted line-clamp-2 break-words">
                      {post.excerpt}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-line-subtle px-5 py-2.5 bg-surface-subtle/50">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(post);
                      setApprovedFingerprint(null);
                      setEditorTab("edit");
                    }}
                    className="min-h-11 rounded-lg px-2 text-xs font-semibold text-brand hover:underline"
                  >
                    Chỉnh sửa &amp; Kiểm duyệt
                  </button>
                  {userRole === "ADMIN" && (
                    <button
                      type="button"
                      aria-label={`Xóa bài viết ${post.title}`}
                      onClick={() => setDeletingTarget(post)}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink-subtle hover:bg-status-danger-bg hover:text-status-danger-ink"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          </div>
        </div>
      )}

      {/* Post Edit / Create Modal */}
      <ModalDialog
        open={Boolean(editing)}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
        title={editing?.id ? "Chỉnh sửa bài viết & Tối ưu SEO" : "Đăng bài viết chuẩn SEO mới"}
        description="Soạn thảo nội dung kỹ thuật, xem trước Google SERP và chấm điểm SEO real-time chuẩn Rank Math."
        maxWidthClass="max-w-6xl"
      >
        {editing && editingSeoAnalysis && (
          <form onSubmit={handleSave} className="space-y-5 text-sm">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] items-start">
              {/* LEFT COLUMN: Content Editor */}
              <div className="space-y-5 min-w-0">
            {/* Title & Slug */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="postTitle"
                  className="block text-xs font-semibold text-ink-muted mb-1"
                >
                  Tiêu đề bài viết *
                </label>
                <input
                  id="postTitle"
                  required
                  maxLength={200}
                  placeholder="Vệ Sinh Laptop Đúng Chuẩn Tránh Cháy Chip..."
                  value={editing.title || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, title: e.target.value })
                  }
                  className="min-h-11 w-full rounded-xl border border-line px-3.5 py-2.5 text-base sm:text-sm focus:border-brand focus:outline-none"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="postSlug"
                    className="block text-xs font-semibold text-ink-muted"
                  >
                    Slug URL *
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const generated = slugifyVietnamese(editing.title || "");
                      if (!generated) {
                        toast.error("Hãy nhập Tiêu đề bài viết trước khi tạo Slug.");
                        return;
                      }
                      setEditing({ ...editing, slug: generated });
                      toast.success("Đã tạo Slug chuẩn không dấu");
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline"
                  >
                    <Wand2 className="h-3 w-3" aria-hidden="true" />
                    <span>Tạo slug</span>
                  </button>
                </div>
                <input
                  id="postSlug"
                  required
                  maxLength={200}
                  placeholder="ve-sinh-laptop-dung-chuan"
                  value={editing.slug || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, slug: e.target.value })
                  }
                  className="min-h-11 w-full rounded-xl border border-line px-3.5 py-2.5 font-mono text-xs focus:border-brand focus:outline-none"
                />
              </div>
            </div>

            {/* Category, Author, Read time */}
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="postCategory"
                  className="block text-xs font-semibold text-ink-muted mb-1"
                >
                  Chuyên mục *
                </label>
                <select
                  id="postCategory"
                  required
                  value={resolvePostCategory(editing.category, editing.slug)}
                  onChange={(e) =>
                    setEditing({ ...editing, category: e.target.value })
                  }
                  className="min-h-11 w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-base sm:text-sm focus:border-brand focus:outline-none"
                >
                  {BLOG_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="postAuthor"
                  className="block text-xs font-semibold text-ink-muted mb-1"
                >
                  Tác giả
                </label>
                <input
                  id="postAuthor"
                  maxLength={80}
                  value={editing.authorName || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, authorName: e.target.value })
                  }
                  className="min-h-11 w-full rounded-xl border border-line px-3.5 py-2.5 text-base sm:text-sm focus:border-brand focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="postReadMinutes"
                  className="block text-xs font-semibold text-ink-muted mb-1"
                >
                  Số phút đọc
                </label>
                <input
                  id="postReadMinutes"
                  type="number"
                  min={1}
                  max={60}
                  value={editing.readTimeMinutes || 5}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      readTimeMinutes: Number(e.target.value),
                    })
                  }
                  className="min-h-11 w-full rounded-xl border border-line px-3.5 py-2.5 text-base sm:text-sm focus:border-brand focus:outline-none"
                />
              </div>
            </div>

            {/* Cover Image row */}
            <div className="rounded-2xl border border-line bg-surface-subtle/50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="postCoverImage"
                  className="block text-xs font-semibold text-ink-muted"
                >
                  Ảnh bìa bài viết chính (Cover Image){" "}
                  {editing.isPublished !== false ? "*" : "(tùy chọn khi lưu bản nháp)"}
                </label>
                <span className="text-[11px] text-ink-muted">Tối đa 5MB / file</span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  id="postCoverImage"
                  required={editing.isPublished !== false}
                  placeholder={
                    editing.isPublished !== false
                      ? "Tải ảnh thật lên Cloudflare R2 bên phải hoặc dán URL..."
                      : "Có thể để trống khi lưu bản nháp chờ ảnh thật..."
                  }
                  value={editing.coverImage || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, coverImage: e.target.value })
                  }
                  className="min-h-11 flex-1 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-xs focus:border-brand focus:outline-none"
                />
                <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-xs font-semibold text-navy hover:bg-surface-muted transition-colors">
                  <Upload className="h-4 w-4 text-brand" aria-hidden="true" />
                  <span>{uploading ? "Đang tải..." : "Tải ảnh bìa R2"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleCoverUpload}
                  />
                </label>
              </div>
            </div>

            {/* ARTICLE MEDIA TRAY (Kho ảnh bài viết) */}
            <div className="rounded-2xl border border-brand/20 bg-brand-light/10 p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Images className="h-5 w-5 text-brand" aria-hidden="true" />
                  <div>
                    <h3 className="font-heading text-sm font-bold text-navy">
                      Kho ảnh bài viết (Media Tray)
                    </h3>
                    <p className="text-xs text-ink-muted">
                      Tải lên nhiều ảnh minh họa cùng lúc lên Cloudflare R2 để chèn vào nội dung.
                    </p>
                  </div>
                </div>

                <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-ink-inverse hover:bg-brand-hover shadow-sm transition-colors">
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>{uploading ? "Đang tải ảnh..." : "+ Tải lên nhiều ảnh (R2)"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={handleBatchUpload}
                    disabled={uploading}
                  />
                </label>
              </div>

              {currentGallery.length === 0 ? (
                <div className="rounded-xl border border-dashed border-line bg-surface p-6 text-center text-xs text-ink-muted">
                  Chưa có ảnh phụ nào trong bài viết. Bấm nút <strong>+ Tải lên nhiều ảnh</strong> để thêm sơ đồ, ảnh chụp màn hình hoặc hình ảnh thực tế sửa chữa.
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 max-h-[300px] overflow-y-auto pr-1">
                  {currentGallery.map((item, idx) => {
                    const isCover = editing.coverImage === item.url;
                    return (
                      <div
                        key={idx}
                        className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-line bg-surface shadow-xs p-2.5 space-y-2"
                      >
                        <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-surface-muted border border-line-subtle">
                          <img
                            src={item.url}
                            alt={item.caption || "Ảnh minh họa"}
                            className="h-full w-full object-cover"
                          />
                          {isCover && (
                            <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                              <Star className="h-2.5 w-2.5 fill-current" />
                              <span>Ảnh bìa</span>
                            </span>
                          )}
                        </div>

                        <div className="space-y-1">
                          <p className="text-[11px] font-medium text-navy truncate" title={item.name || item.url}>
                            {item.name || `Ảnh ${idx + 1}`}
                          </p>
                          <div className="grid grid-cols-2 gap-1.5 pt-1">
                            <button
                              type="button"
                              onClick={() => insertImageMarkdown(item)}
                              title="Chèn mã ảnh vào nội dung"
                              className="inline-flex min-h-[34px] items-center justify-center gap-1 rounded-lg bg-brand-light px-2 py-1 text-[11px] font-semibold text-brand hover:bg-brand-light/80 transition-colors"
                            >
                              <Plus className="h-3 w-3" />
                              <span>Chèn vào bài</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setAsCover(item.url)}
                              title="Đặt làm ảnh đại diện bài viết"
                              className="inline-flex min-h-[34px] items-center justify-center gap-1 rounded-lg border border-line bg-surface px-2 py-1 text-[11px] font-medium text-ink-muted hover:border-brand/40 hover:text-brand transition-colors"
                            >
                              <Star className="h-3 w-3" />
                              <span>Đặt làm bìa</span>
                            </button>
                          </div>
                          <div className="flex items-center justify-between pt-1 border-t border-line-subtle">
                            <button
                              type="button"
                              onClick={() => copyUrl(item.url)}
                              className="inline-flex items-center gap-1 text-[10px] text-ink-muted hover:text-navy"
                            >
                              {copiedUrl === item.url ? (
                                <>
                                  <Check className="h-3 w-3 text-emerald-600" />
                                  <span className="text-emerald-600">Đã copy link</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  <span>Copy URL</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => removeFromGallery(item.url)}
                              className="text-[10px] text-status-danger-ink hover:underline"
                            >
                              Xóa khỏi kho
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Excerpt */}
            <div>
              <label
                htmlFor="postExcerpt"
                className="block text-xs font-semibold text-ink-muted mb-1"
              >
                Tóm tắt ngắn (Excerpt) *
              </label>
              <textarea
                id="postExcerpt"
                required
                rows={2}
                maxLength={500}
                placeholder="Tóm tắt 1-2 câu nêu bật vấn đề kỹ thuật để kích thích người đọc..."
                value={editing.excerpt || ""}
                onChange={(e) =>
                  setEditing({ ...editing, excerpt: e.target.value })
                }
                className="w-full rounded-xl border border-line px-3.5 py-2.5 text-base sm:text-sm focus:border-brand focus:outline-none"
              />
            </div>

            {/* Content Editor Toolbar & Tabs */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setEditorTab("edit")}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      editorTab === "edit"
                        ? "bg-navy text-ink-inverse"
                        : "text-ink-muted hover:bg-surface-subtle"
                    }`}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Soạn thảo nội dung</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorTab("preview")}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      editorTab === "preview"
                        ? "bg-navy text-ink-inverse"
                        : "text-ink-muted hover:bg-surface-subtle"
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Xem trước (Preview)</span>
                  </button>
                </div>

                {/* Quick markdown insert tools (only show in edit tab) */}
                {editorTab === "edit" && (
                  <div className="flex items-center gap-1 flex-wrap">
                    <button
                      type="button"
                      onClick={() => insertTextAtCursor("\n\n## Tiêu đề mục chính (H2)\n\n")}
                      title="Chèn Tiêu đề H2"
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1 text-xs text-ink-muted hover:border-brand/40 hover:text-brand"
                    >
                      <Heading2 className="h-3 w-3" />
                      <span>H2</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => insertTextAtCursor("\n\n### Tiểu mục (H3)\n\n")}
                      title="Chèn Tiểu mục H3"
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1 text-xs text-ink-muted hover:border-brand/40 hover:text-brand"
                    >
                      <Heading3 className="h-3 w-3" />
                      <span>H3</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        insertTextAtCursor(
                          "\n\n| Hạng mục / Triệu chứng | Chi phí tham khảo | Thời gian & Điều kiện |\n| :--- | :--- | :---: |\n| Kiểm tra chẩn đoán lỗi | Miễn phí tại tiệm (tại nhà 50.000đ nếu không sửa) | 15 – 30 phút |\n| Dịch vụ sửa chữa chính | Báo giá trước khi làm | Theo tình trạng máy |\n\n"
                        )
                      }
                      title="Chèn Bảng đối chiếu Markdown"
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1 text-xs text-ink-muted hover:border-brand/40 hover:text-brand"
                    >
                      <Table2 className="h-3 w-3" />
                      <span>Bảng</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        insertTextAtCursor(
                          "\n\n## Câu Hỏi Thường Gặp\n\n**1. Quy trình kiểm tra và sao lưu dữ liệu tại MQTech BMT ra sao?**\n\nKỹ thuật viên kiểm tra sức khỏe ổ cứng, xác nhận thư mục cần giữ cùng khách, sao lưu sang thiết bị/vùng độc lập và kiểm tra mở lại tệp trước khi can thiệp theo sự đồng ý của khách.\n\n**2. Chính sách bảo hành và hỗ trợ sau dịch vụ như thế nào?**\n\nLinh kiện thay mới được bảo hành rõ ràng theo từng hạng mục (pin/màn hình/bàn phím 3–6 tháng; RAM/SSD/PSU 36 tháng; vệ sinh & cài Windows hỗ trợ kỹ thuật 1 tuần, không áp dụng bảo hành). Tra cứu phiếu bảo hành điện tử theo SĐT tại [trang tra cứu bảo hành](/tra-cuu).\n\n"
                        )
                      }
                      title="Chèn mẫu FAQ tự bật FAQPage JSON-LD"
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-brand/30 bg-brand-light/40 px-2.5 py-1 text-xs font-semibold text-brand hover:bg-brand-light"
                    >
                      <HelpCircle className="h-3 w-3" />
                      <span>FAQ</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => insertTextAtCursor("\n\n> Lưu ý kỹ thuật quan trọng: ...\n\n")}
                      title="Chèn Hộp ghi chú / Lưu ý"
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1 text-xs text-ink-muted hover:border-brand/40 hover:text-brand"
                    >
                      <Quote className="h-3 w-3" />
                      <span>Ghi chú</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => insertTextAtCursor("\n\n- Điểm lưu ý 1\n- Điểm lưu ý 2\n- Điểm lưu ý 3\n\n")}
                      title="Chèn danh sách gạch đầu dòng"
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1 text-xs text-ink-muted hover:border-brand/40 hover:text-brand"
                    >
                      <List className="h-3 w-3" />
                      <span>Danh sách</span>
                    </button>
                  </div>
                )}
              </div>

              {editorTab === "edit" ? (
                <div>
                  <textarea
                    id="postContent"
                    required
                    rows={9}
                    placeholder="Nội dung bài viết. Bạn có thể bấm nút 'Chèn vào bài' ở kho ảnh trên để chèn ảnh ![mô tả](url) vào đây..."
                    value={editing.content || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, content: e.target.value })
                    }
                    className="w-full rounded-xl border border-line p-3.5 font-mono text-xs leading-relaxed focus:border-brand focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-ink-muted">
                    Hỗ trợ cú pháp Markdown: <code>### Tiêu đề</code>, <code>![Mô tả ảnh](https://...)</code>, <code>&gt; Ghi chú</code>, <code>- Gạch đầu dòng</code>.
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-line bg-surface p-4 max-h-[420px] overflow-y-auto">
                  <ArticleBody
                    content={editing.content || "*Chưa có nội dung soạn thảo*"}
                    coverImage={editing.coverImage || ""}
                    title={editing.title || "Tiêu đề bài viết xem trước"}
                    galleryImagesJson={editing.galleryImages}
                  />
                </div>
              )}
            </div>

              </div>

              {/* RIGHT COLUMN: Sticky MQTech Quality Gate + Rank Math SEO Scorer */}
              <div className="space-y-4 lg:sticky lg:top-0 lg:max-h-[calc(90dvh-9rem)] lg:overflow-y-auto lg:pr-1">
                {editingQualityReport && (
                  <ContentQualityGatePanel
                    report={editingQualityReport}
                    seoScore={editingSeoAnalysis.score}
                  />
                )}
                <RankMathSeoPanel
                  analysis={editingSeoAnalysis}
                  focusKeyword={editing.focusKeyword || ""}
                  postTitle={editing.title || ""}
                  slug={editing.slug || ""}
                  seoTitle={editing.seoTitle || ""}
                  seoDescription={editing.seoDescription || ""}
                  onChangeFocusKeyword={(val) =>
                    setEditing({ ...editing, focusKeyword: val })
                  }
                  onChangeSeoTitle={(val) =>
                    setEditing({ ...editing, seoTitle: val })
                  }
                  onChangeSeoDescription={(val) =>
                    setEditing({ ...editing, seoDescription: val })
                  }
                  onInsertFaqQuestion={(rawQuestion) => {
                    const formattedQ =
                      rawQuestion.charAt(0).toUpperCase() +
                      rawQuestion.slice(1).replace(/\?+$/, "") +
                      "?";
                    const current = (editing.content || "").trimEnd();
                    const hasFaqHeading = /^##\s+Câu\s+Hỏi\s+Thường\s+Gặp\s*$/im.test(
                      current
                    );
                    const snippet = hasFaqHeading
                      ? `\n\n### ${formattedQ}\n\nTrả lời ngắn gọn, đúng trọng tâm tại đây...`
                      : `\n\n## Câu Hỏi Thường Gặp\n\n### ${formattedQ}\n\nTrả lời ngắn gọn, đúng trọng tâm tại đây...`;
                    setEditing({ ...editing, content: `${current}${snippet}` });
                    toast.success("Đã chèn câu hỏi vào mục FAQ cuối bài!");
                  }}
                />
              </div>
            </div>

            {/* Publish Status Toggle (Draft vs Public) */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-subtle/60 px-4 py-3">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-navy">
                  Trạng thái xuất bản bài viết
                </p>
                <p className="text-[11px] text-ink-muted">
                  Bài đang có lỗi Critical Fail luôn có thể lưu dưới dạng Bản nháp để biên tập tiếp.
                </p>
              </div>
              <div className="inline-flex rounded-full border border-line bg-surface p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setEditing({ ...editing, isPublished: false })}
                  className={`rounded-full px-3.5 py-1.5 transition-colors ${
                    editing.isPublished === false
                      ? "bg-slate-700 text-white"
                      : "text-ink-muted hover:text-navy"
                  }`}
                >
                  Lưu bản nháp
                </button>
                <button
                  type="button"
                  onClick={() => setEditing({ ...editing, isPublished: true })}
                  className={`rounded-full px-3.5 py-1.5 transition-colors ${
                    editing.isPublished !== false
                      ? "bg-brand text-ink-inverse"
                      : "text-ink-muted hover:text-navy"
                  }`}
                >
                  Xuất bản công khai
                </button>
              </div>
            </div>

            {/* Human Approval Gate when publishing a post with Critical Fails */}
            {isPublishingBlocked && editingQualityReport && (
              <div
                role="alert"
                className="rounded-xl border border-rose-300 bg-rose-50/90 p-4 text-xs text-rose-950 space-y-3"
              >
                <div className="flex items-start gap-2.5">
                  <ShieldAlert
                    className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 space-y-1">
                    <p className="font-bold text-sm text-rose-900">
                      Human Approval Gate — Phát hiện {editingQualityReport.criticalFails.length} lỗi Critical Fail
                    </p>
                    <p className="text-[11px] leading-relaxed text-rose-800">
                      Theo chuẩn <strong>MQTech Content Quality Standard v1.0</strong>, công cụ chấm điểm SEO không được phép tự phê duyệt bài có rủi ro. Vui lòng xem giải thích và đề xuất ở cột Quality Gate bên phải để chỉnh sửa hoặc lưu bản nháp.
                    </p>
                    <ul className="list-disc pl-4 space-y-0.5 text-[11px] font-medium">
                      {editingQualityReport.criticalFails.map((cf) => (
                        <li key={cf.id}>
                          {cf.title} ({cf.moduleRef})
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <label className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-white/90 p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isHumanApproved}
                    onChange={(e) =>
                      setApprovedFingerprint(
                        e.target.checked ? editingQualityReport.fingerprint : null
                      )
                    }
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-rose-300 accent-rose-600"
                  />
                  <span className="text-[11px] leading-relaxed text-rose-950">
                    <strong>Xác nhận phê duyệt thủ công (Human Approval Gate):</strong> Tôi (Chủ tiệm / Kỹ thuật viên) đã kiểm chứng thực tế toàn bộ ngữ cảnh bài viết, xác nhận các cảnh báo trên là ngoại lệ hợp lệ và chịu trách nhiệm xuất bản công khai.
                  </span>
                </label>
              </div>
            )}

            {/* Soft SEO Warning Banner (non-blocking) */}
            {(editingSeoAnalysis.score < 70 ||
              editingSeoAnalysis.cannibalizationMatches.length > 0) && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-900"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                  aria-hidden="true"
                />
                <div className="min-w-0 space-y-1">
                  <p className="font-bold">
                    Gợi ý SEO trước khi lưu (Điểm SEO hiện tại: {editingSeoAnalysis.score}/100):
                  </p>
                  <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
                    {editingSeoAnalysis.cannibalizationMatches.length > 0 && (
                      <li>
                        Trùng Từ khóa chính với bài{" "}
                        <strong>
                          {editingSeoAnalysis.cannibalizationMatches[0].title}
                        </strong>
                        .
                      </li>
                    )}
                    {editingSeoAnalysis.failingCriticalChecks.map((check) => (
                      <li key={check.id}>{check.message}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Submit Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              {isPublishingBlocked && (
                <button
                  type="button"
                  disabled={saving || uploading}
                  onClick={() => void submitPostPayload(false)}
                  className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border-2 border-navy bg-surface px-5 py-3 font-semibold text-navy hover:bg-navy hover:text-ink-inverse transition-all disabled:opacity-60"
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  <span>{saving ? "Đang lưu..." : "Lưu bản nháp an toàn"}</span>
                </button>
              )}
              <button
                type="submit"
                disabled={
                  saving ||
                  uploading ||
                  (isPublishingBlocked && !isHumanApproved)
                }
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-brand py-3 px-6 font-semibold text-ink-inverse hover:bg-brand-hover shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>
                  {saving
                    ? "Đang lưu..."
                    : editing.isPublished === false
                      ? "Lưu bản nháp"
                      : isPublishingBlocked && !isHumanApproved
                        ? "Bị chặn bởi Quality Gate (chờ sửa hoặc duyệt)"
                        : "Lưu & Xuất bản bài viết"}
                </span>
              </button>
            </div>
          </form>
        )}
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deletingTarget)}
        onOpenChange={(open) => {
          if (!open) setDeletingTarget(null);
        }}
        title="Xóa bài viết này?"
        description={`Bài viết "${deletingTarget?.title ?? ""}" sẽ bị xóa khỏi chuyên mục Kiến thức.`}
        loading={saving}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
