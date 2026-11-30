import { getSiteSettings } from "@/lib/site-data";

export function getIndexNowKey(): string {
  return (process.env.INDEXNOW_KEY || "").trim();
}

export async function notifyIndexNow(paths: string[]): Promise<void> {
  const key = getIndexNowKey();
  if (!key || paths.length === 0) return;

  try {
    const settings = await getSiteSettings();
    const baseUrl = (
      process.env.NEXT_PUBLIC_SITE_URL ||
      settings.siteUrl ||
      "https://suamaytinhbmt.id.vn"
    ).replace(/\/$/, "");

    const parsedBase = new URL(baseUrl);
    if (
      parsedBase.hostname === "localhost" ||
      parsedBase.hostname === "127.0.0.1"
    ) {
      return;
    }

    const urlList = Array.from(
      new Set(
        paths
          .filter(Boolean)
          .map((p) => (p.startsWith("http") ? p : `${baseUrl}${p.startsWith("/") ? p : `/${p}`}`))
      )
    );

    if (urlList.length === 0) return;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);

    try {
      await fetch("https://api.indexnow.org/indexnow", {
        method: "POST",
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
        body: JSON.stringify({
          host: parsedBase.host,
          key,
          keyLocation: `${baseUrl}/api/indexnow-key`,
          urlList,
        }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }
  } catch (error) {
    console.warn("[IndexNow] Ping skipped:", error instanceof Error ? error.message : error);
  }
}
