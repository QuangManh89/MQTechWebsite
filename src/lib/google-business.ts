/**
 * Verified Google Business Profile constants for MQTech - Sửa Máy Tính Tại Nhà BMT.
 * Confirmed by owner on 2026-12-17 (Business Facts Registry v1.4 — BF-20b).
 */
export const MQTECH_GBP_MAPS_URL = "https://maps.app.goo.gl/ZGfjbZtUvNDjBUgr9";

export const MQTECH_GBP_REVIEW_URL = "https://g.page/r/CcG8Lr7rRydqEBM/review";

export const MQTECH_GBP_EMBED_URL =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d243.28008235507167!2d108.07567834047966!3d12.681977071650511!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3171f70075050759%3A0x6a2747ebbe2ebcc1!2zTVFUZWNoIC0gU-G7rWEgTcOheSBUw61uaCBU4bqhaSBOaMOgIEJNVA!5e0!3m2!1svi!2s!4v1797489553906!5m2!1svi!2s";

export const MQTECH_GBP_GEO = {
  latitude: 12.6801221,
  longitude: 108.0796118,
} as const;

export function resolveGoogleMapsEmbedUrl(raw?: string | null): string {
  const trimmed = raw?.trim();
  if (trimmed && /^https:\/\/www\.google\.com\/maps\/embed\?/i.test(trimmed)) {
    return trimmed;
  }
  return MQTECH_GBP_EMBED_URL;
}
