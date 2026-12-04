import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export interface ScoredKeyword {
  keyword: string;
  tier: "high" | "medium" | "longtail";
  score: number;
}

interface KeywordResponsePayload {
  query: string;
  totalCount: number;
  direct: ScoredKeyword[];
  local: ScoredKeyword[];
  questions: ScoredKeyword[];
}

const CACHE_TTL_MS = 15 * 60 * 1000;
const MAX_CACHE_ENTRIES = 120;
const keywordCache = new Map<
  string,
  { expiresAt: number; payload: KeywordResponsePayload }
>();

function getCachedKeywords(key: string): KeywordResponsePayload | null {
  const entry = keywordCache.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    keywordCache.delete(key);
    return null;
  }
  return entry.payload;
}

function setCachedKeywords(key: string, payload: KeywordResponsePayload): void {
  if (keywordCache.has(key)) {
    keywordCache.delete(key);
  }
  keywordCache.set(key, {
    expiresAt: Date.now() + CACHE_TTL_MS,
    payload,
  });
  while (keywordCache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = keywordCache.keys().next().value;
    if (oldestKey === undefined) break;
    keywordCache.delete(oldestKey);
  }
}

async function fetchGoogleSuggest(query: string): Promise<string[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);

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

const QUESTION_PATTERN =
  /(là gì|là bị gì|phải làm sao|làm sao|có sửa được không|có nên|giá bao nhiêu|bao nhiêu tiền|tại sao|vì sao|cách |khắc phục|xử lý|fix |hướng dẫn|ở đâu)/i;

const LOCAL_PATTERN =
  /(bmt|buôn ma thuột|buon ma thuot|đắk lắk|dak lak|tân lập|tân an|tân lợi|ea tam|tây nguyên)/i;

function buildExpansionQueries(query: string): {
  primary: string[];
  local: string[];
  modifiers: string[];
  alphabet: string[];
} {
  const lower = query.toLowerCase();
  const hasLocal = LOCAL_PATTERN.test(lower);

  // Strip Vietnamese filler words like "bị" to broaden narrow queries (e.g., "excel bị not responding" -> "excel not responding")
  const simplified = query
    .replace(/\b(bị|hay bị|thường bị|lỗi bị)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  const primary = [query];
  if (simplified && simplified.toLowerCase() !== lower && simplified.length >= 3) {
    primary.push(simplified);
  }

  const local: string[] = [];
  if (hasLocal) {
    if (/buôn ma thuột|buon ma thuot/i.test(query)) {
      local.push(query.replace(/buôn ma thuột|buon ma thuot/gi, "bmt"));
      local.push(query.replace(/buôn ma thuột|buon ma thuot/gi, "đắk lắk"));
    } else if (/bmt/i.test(query)) {
      local.push(query.replace(/bmt/gi, "buôn ma thuột"));
      local.push(query.replace(/bmt/gi, "đắk lắk"));
    } else {
      local.push(`${query} bmt`);
    }
    local.push(`${query} tại nhà`);
  } else {
    local.push(`${query} bmt`, `${query} buôn ma thuột`);
  }

  const baseForMod = simplified.length >= 3 ? simplified : query;
  const modifiers = [
    `cách sửa ${query}`,
    `lỗi ${baseForMod}`,
    `khắc phục ${baseForMod}`,
    `${query} giá bao nhiêu`,
    `${query} phải làm sao`,
  ];

  // Top 4 high-frequency Vietnamese starting letters for Alphabet Soup expansion
  const letters = ["c", "k", "t", "l"];
  const alphabet = letters.map((ch) => `${query} ${ch}`);

  return { primary, local, modifiers, alphabet };
}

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

  const lowerQuery = query.toLowerCase();
  const cachedPayload = getCachedKeywords(lowerQuery);
  if (cachedPayload) {
    return NextResponse.json({
      ...cachedPayload,
      cached: true,
    });
  }

  const plan = buildExpansionQueries(query);

  // Deduplicate outgoing seed queries
  const seedJobs: Array<{ q: string; weight: number }> = [];
  const seenSeeds = new Set<string>();
  const addJob = (q: string, weight: number) => {
    const k = q.toLowerCase().trim();
    if (!k || seenSeeds.has(k)) return;
    seenSeeds.add(k);
    seedJobs.push({ q: q.trim(), weight });
  };

  for (const q of plan.primary) addJob(q, 3);
  for (const q of plan.local) addJob(q, 2);
  for (const q of plan.modifiers) addJob(q, 2);
  for (const q of plan.alphabet) addJob(q, 1);

  const rawResults = await Promise.all(
    seedJobs.map(async (job) => ({
      weight: job.weight,
      items: await fetchGoogleSuggest(job.q),
    }))
  );

  // Aggregate & score every unique suggestion across all calls
  const scoreMap = new Map<
    string,
    { keyword: string; score: number; hits: number; bestRank: number }
  >();

  for (const batch of rawResults) {
    batch.items.forEach((item, idx) => {
      const clean = item.replace(/\s+/g, " ").trim();
      const key = clean.toLowerCase();
      if (!key || key === lowerQuery || clean.length < 4) return;

      // Higher Google Suggest rank (idx 0..9) + higher seed weight = higher relative popularity
      const rankScore = Math.max(1, 10 - idx) * batch.weight;
      const existing = scoreMap.get(key);
      if (existing) {
        existing.score += rankScore;
        existing.hits += 1;
        existing.bestRank = Math.min(existing.bestRank, idx);
      } else {
        scoreMap.set(key, {
          keyword: clean,
          score: rankScore,
          hits: 1,
          bestRank: idx,
        });
      }
    });
  }

  const allScored: ScoredKeyword[] = Array.from(scoreMap.values())
    .sort((a, b) => b.score - a.score || a.bestRank - b.bestRank)
    .map((entry) => {
      let tier: ScoredKeyword["tier"] = "longtail";
      if (entry.score >= 22 || (entry.hits >= 2 && entry.bestRank <= 2)) {
        tier = "high";
      } else if (entry.score >= 12 || entry.bestRank <= 4) {
        tier = "medium";
      }
      return {
        keyword: entry.keyword,
        tier,
        score: entry.score,
      };
    });

  // Strict cross-bucket deduplication: each keyword appears in ONLY ONE bucket
  const questions: ScoredKeyword[] = [];
  const local: ScoredKeyword[] = [];
  const direct: ScoredKeyword[] = [];

  for (const item of allScored) {
    const kw = item.keyword;
    if (QUESTION_PATTERN.test(kw) && questions.length < 14) {
      questions.push(item);
    } else if (LOCAL_PATTERN.test(kw) && local.length < 14) {
      local.push(item);
    } else if (direct.length < 20) {
      direct.push(item);
    }
  }

  const payload: KeywordResponsePayload = {
    query,
    totalCount: direct.length + local.length + questions.length,
    direct,
    local,
    questions,
  };

  if (payload.totalCount > 0) {
    setCachedKeywords(lowerQuery, payload);
  }

  return NextResponse.json({
    ...payload,
    cached: false,
  });
}
