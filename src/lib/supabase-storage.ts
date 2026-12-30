import "server-only";

type StorageResponse<T> = { ok?: boolean; snapshot?: { payload?: T } | null };

export async function readFootballSnapshot<T>(key: string): Promise<T | null> {
  const url = process.env.SUPABASE_STORAGE_FUNCTION_URL;
  const apiKey = process.env.SUPABASE_ANON_KEY;
  if (!url || !apiKey) return null;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: apiKey, Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ action: "get_snapshot", key }),
      cache: "no-store",
      signal: AbortSignal.timeout(3500),
    });
    if (!response.ok) return null;
    const result = await response.json() as StorageResponse<T>;
    if (!result.ok || !result.snapshot || result.snapshot.payload === undefined) return null;
    return result.snapshot.payload;
  } catch {
    return null;
  }
}
