import "server-only";

type StorageResponse<T> = { ok?: boolean; snapshot?: { payload?: T } | null; error?: string };

async function callStorage<T>(body: Record<string, unknown>): Promise<T | null> {
  const url = process.env.SUPABASE_STORAGE_FUNCTION_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: key, Authorization: `Bearer ${key}` },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(3500),
    });
    if (!response.ok) return null;
    return await response.json() as T;
  } catch {
    return null;
  }
}

export async function readFootballSnapshot<T>(key: string): Promise<T | null> {
  const result = await callStorage<StorageResponse<T>>({ action: "get_snapshot", key });
  if (!result?.ok || !result.snapshot || result.snapshot.payload === undefined) return null;
  return result.snapshot.payload;
}

export async function writeFootballSnapshot<T>(key: string, payload: T, ttlSeconds = 1800): Promise<boolean> {
  const result = await callStorage<{ ok?: boolean; saved?: boolean }>({ action: "put_snapshot", key, payload, ttlSeconds });
  return result?.ok === true && result.saved === true;
}

export async function getFootballQuotaStatus(): Promise<unknown | null> {
  const result = await callStorage<{ ok?: boolean; usage?: unknown }>({ action: "usage_status" });
  return result?.ok ? result.usage ?? null : null;
}
