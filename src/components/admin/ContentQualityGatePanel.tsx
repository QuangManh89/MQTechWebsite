"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import type {
  QualityFinding,
  QualityGateReport,
} from "@/lib/content-quality-gate";

interface ContentQualityGatePanelProps {
  report: QualityGateReport;
  seoScore: number;
}

function FindingCard({ finding }: { finding: QualityFinding }) {
  const isCritical = finding.severity === "critical";

  return (
    <div
      className={`rounded-xl border p-3 text-xs space-y-1.5 ${
        isCritical
          ? "border-rose-200 bg-rose-50/70 text-rose-950"
          : "border-amber-200 bg-amber-50/70 text-amber-950"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="font-bold leading-snug">{finding.title}</p>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
            isCritical
              ? "bg-rose-600 text-white"
              : "bg-amber-600 text-white"
          }`}
        >
          {isCritical ? "Critical Fail" : "Rà soát"}
        </span>
      </div>

      <p className="text-[10px] font-semibold opacity-75">
        {finding.moduleRef} • Vị trí: {finding.location}
      </p>

      <div className="space-y-1 pt-0.5 text-[11px] leading-relaxed">
        <p>
          <span className="font-bold">Phát hiện: </span>
          <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[10px] break-all">
            {finding.detected}
          </code>
        </p>
        <p>
          <span className="font-bold">Giải thích: </span>
          {finding.explanation}
        </p>
        <p>
          <span className="font-bold">Đề xuất: </span>
          {finding.suggestion}
        </p>
      </div>
    </div>
  );
}

export function ContentQualityGatePanel({
  report,
  seoScore,
}: ContentQualityGatePanelProps) {
  const [expanded, setExpanded] = useState(true);

  const isBlocked = report.status === "BLOCKED";
  const isReview = report.status === "REVIEW";

  const containerStyle = isBlocked
    ? "border-rose-300 bg-rose-50/40"
    : isReview
      ? "border-amber-300 bg-amber-50/40"
      : "border-emerald-300 bg-emerald-50/40";

  const badgeStyle = isBlocked
    ? "bg-rose-600 text-white"
    : isReview
      ? "bg-amber-500 text-white"
      : "bg-emerald-600 text-white";

  const statusLabel = isBlocked
    ? `BLOCKED (${report.criticalFails.length} Critical Fail)`
    : isReview
      ? `Cần rà soát (${report.warnings.length} cảnh báo)`
      : "Đạt sơ bộ Quality Gate";

  return (
    <section
      aria-label="MQTech Content Quality Gate v1.0"
      className={`rounded-2xl border p-4 shadow-xs space-y-3 ${containerStyle}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 min-w-0">
          {isBlocked ? (
            <ShieldAlert
              className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
              aria-hidden="true"
            />
          ) : isReview ? (
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
              aria-hidden="true"
            />
          ) : (
            <ShieldCheck
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
          )}
          <div className="min-w-0">
            <h3 className="font-heading text-sm font-bold text-navy">
              MQTech Quality Gate v1.0
            </h3>
            <p className="text-[11px] text-ink-muted">
              Phát hiện → Giải thích → Đề xuất → Chờ duyệt
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted hover:text-navy"
          title={expanded ? "Thu gọn" : "Mở rộng"}
        >
          {expanded ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold ${badgeStyle}`}
        >
          {statusLabel}
        </span>
        {isBlocked && seoScore >= 80 && (
          <span className="text-[11px] font-semibold text-rose-700">
            Điểm SEO {seoScore}/100 không vượt qua cổng Critical Fail.
          </span>
        )}
      </div>

      {expanded && (
        <div className="space-y-2.5">
          {report.criticalFails.length === 0 && report.warnings.length === 0 ? (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-white/80 p-3 text-xs text-emerald-900">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              <div className="space-y-0.5">
                <p className="font-semibold">
                  Không phát hiện vi phạm Critical Fail hoặc cảnh báo tự động nào.
                </p>
                <p className="text-[11px] text-emerald-800/90">
                  Vẫn cần kiểm tra chuyên môn, bằng chứng ảnh thật và ngày cập nhật theo quy trình Human Approval Gate trước khi xuất bản.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2 max-h-[340px] overflow-y-auto pr-0.5">
              {report.criticalFails.map((f) => (
                <FindingCard key={f.id} finding={f} />
              ))}
              {report.warnings.map((w) => (
                <FindingCard key={w.id} finding={w} />
              ))}
            </div>
          )}

          <p className="text-[10px] text-ink-muted leading-snug border-t border-line/60 pt-2">
            Nguyên tắc: Quality Gate chỉ phát hiện &amp; giải thích — <strong>không tự động sửa nội dung</strong> và <strong>không tự duyệt bài có rủi ro</strong>.
          </p>
        </div>
      )}
    </section>
  );
}
