import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function fetchGoogleSuggest(query: string): Promise<string[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);

  try {
    const url = `https://suggestqueries.google.com/complete/search?client=firefox&hl=vi&gl=vn&q=${encodeURIComponent(
      trimmed
    )}`;
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
        Accept: "application/json",
      },
      signal: controller.signal,
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data?.[1])) return [];
    return data[1]
      .map((item: unknown) => String(item ?? "").trim())
      .filter(Boolean);
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

function dedupe(items: string[], excludeLower?: string): string[] {
  const seen = new Set<string>();
  if (excludeLower) seen.add(excludeLower);
  const out: string[] = [];
  for (const item of items) {
    const key = item.toLowerCase().trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item.trim());
  }
  return out;
}

const QUESTION_PATTERN =
  /(là gì|phải làm sao|có sửa được không|giá bao nhiêu|bao nhiêu tiền|tại sao|vì sao|cách |khắc phục|xử lý|nên |ở đâu|uy tín)/i;

const LOCAL_PATTERN = /(bmt|buôn ma thuột|buon ma thuot|đắk lắk|dak lak|tân lập|tân an|tân lợi)/i;

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rawQuery = req.nextUrl.searchParams.get("q") || "";
  const query = rawQuery.trim().slice(0, 100);

  if (query.length < 2) {
    return NextResponse.json(
      { error: "Vui lòng nhập ít nhất 2 ký tự để gợi ý từ khóa." },
      { status: 400 }
    );
  }

  const hasLocal = LOCAL_PATTERN.test(query);
  const lowerQuery = query.toLowerCase();

  const [directList, localList, questionList, priceList] = await Promise.all([
    fetchGoogleSuggest(query),
    hasLocal
      ? fetchGoogleSuggest(query.replace(/bmt/i, "buôn ma thuột"))
      : fetchGoogleSuggest(`${query} bmt`),
    fetchGoogleSuggest(`${query} phải làm sao`),
    fetchGoogleSuggest(`${query} giá bao nhiêu`),
  ]);

  const direct = dedupe(directList, lowerQuery).slice(0, 10);
  const local = dedupe(
    [...localList, ...directList.filter((item) => LOCAL_PATTERN.test(item))],
    lowerQuery
  ).slice(0, 8);
  const questions = dedupe(
    [
      ...questionList,
      ...priceList,
      ...directList.filter((item) => QUESTION_PATTERN.test(item)),
    ],
    lowerQuery
  ).slice(0, 8);

  return NextResponse.json({
    query,
    direct,
    local,
    questions,
  });
}
