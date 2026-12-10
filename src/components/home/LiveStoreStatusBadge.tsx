"use client";

import { useEffect, useState } from "react";

type StoreState = "open" | "opening_soon" | "closed";

interface ComputedStoreStatus {
  state: StoreState;
  text: string;
}

const OPEN_HOUR = 8;
const CLOSE_HOUR = 19;
const OPENING_SOON_WINDOW_MINUTES = 60; // 07:00 - 07:59

function getVietnamDateParts(date: Date): {
  weekday: string;
  hour: number;
  minute: number;
} {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Ho_Chi_Minh",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const parts = formatter.formatToParts(date);
  const weekday = parts.find((p) => p.type === "weekday")?.value ?? "Mon";
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
  return { weekday, hour, minute };
}

function computeStoreStatus(
  now: Date,
  isOpenOverride: boolean,
  workingHours: string
): ComputedStoreStatus {
  const hoursLabel = workingHours.trim() || "08:00 - 19:00 (Thứ 2 - 7)";

  if (!isOpenOverride) {
    return {
      state: "closed",
      text: "Đã đóng cửa • Nhận đặt lịch online, phản hồi sớm nhất",
    };
  }

  const { weekday, hour, minute } = getVietnamDateParts(now);
  const isSunday = weekday === "Sun";
  const currentMinutes = hour * 60 + minute;
  const openMinutes = OPEN_HOUR * 60; // 480 (08:00)
  const closeMinutes = CLOSE_HOUR * 60; // 1140 (19:00)
  const soonStartMinutes = openMinutes - OPENING_SOON_WINDOW_MINUTES; // 420 (07:00)

  if (isSunday) {
    return {
      state: "closed",
      text: "Đã đóng cửa (Nghỉ Chủ Nhật — Đặt trước vẫn hỗ trợ) • Nhận đặt lịch online",
    };
  }

  if (currentMinutes >= openMinutes && currentMinutes < closeMinutes) {
    return {
      state: "open",
      text: `Đang mở cửa • ${hoursLabel} • Sửa tại nhà BMT & tại tiệm`,
    };
  }

  if (currentMinutes >= soonStartMinutes && currentMinutes < openMinutes) {
    return {
      state: "opening_soon",
      text: `Sắp mở cửa lúc 08:00 • ${hoursLabel} • Nhận đặt lịch trước`,
    };
  }

  return {
    state: "closed",
    text: `Đã đóng cửa • Mở lại lúc 08:00 (${hoursLabel}) • Nhận đặt lịch online`,
  };
}

const STATE_STYLES: Record<
  StoreState,
  { badge: string; dot: string }
> = {
  open: {
    badge:
      "border-status-success-line bg-status-success-bg text-status-success-ink",
    dot: "bg-status-success-solid",
  },
  opening_soon: {
    badge:
      "border-status-warning-line bg-status-warning-bg text-status-warning-ink",
    dot: "bg-status-warning-solid",
  },
  closed: {
    badge:
      "border-status-danger-line bg-status-danger-bg text-status-danger-ink",
    dot: "bg-[var(--status-danger-solid)]",
  },
};

export function LiveStoreStatusBadge({
  isOpen,
  workingHours,
}: {
  isOpen: boolean;
  workingHours: string;
}) {
  const [status, setStatus] = useState<ComputedStoreStatus>(() =>
    computeStoreStatus(new Date(), isOpen, workingHours)
  );

  useEffect(() => {
    const update = () =>
      setStatus(computeStoreStatus(new Date(), isOpen, workingHours));
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, [isOpen, workingHours]);

  const style = STATE_STYLES[status.state];

  return (
    <div
      suppressHydrationWarning
      className={`inline-flex max-w-full items-center gap-2.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${style.badge}`}
    >
      <span
        aria-hidden="true"
        suppressHydrationWarning
        className={`h-2 w-2 shrink-0 rounded-full ${style.dot}`}
      />
      <span className="truncate" suppressHydrationWarning>
        {status.text}
      </span>
    </div>
  );
}
