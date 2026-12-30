import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const headers = {
  "Content-Type": "application/json",
  "apikey": serviceKey,
  "Authorization": `Bearer ${serviceKey}`,
};

function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

async function rpc(name: string, body: Record<string, unknown>) {
  const response = await fetch(`${supabaseUrl}/rest/v1/rpc/${name}`, {
    method: "POST", headers, body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`DATABASE_RPC_${response.status}`);
  return await response.json();
}

Deno.serve(async (request: Request) => {
  if (request.method !== "POST") return reply({ error: "METHOD_NOT_ALLOWED" }, 405);
  try {
    const input = await request.json();
    if (input?.action === "usage_status") {
      return reply({ ok: true, usage: await rpc("football_usage_status", {}) });
    }
    if (input?.action === "get_snapshot") {
      const key = input?.key;
      if (typeof key !== "string" || !/^app:[a-z0-9:_-]{1,100}$/.test(key)) return reply({ error: "INVALID_CACHE_KEY" }, 400);
      const allowed = await rpc("reserve_football_usage", { p_operation: "read", p_units: 1 });
      if (allowed !== true) return reply({ error: "FREE_TIER_READ_BUDGET_REACHED" }, 429);
      const url = new URL(`${supabaseUrl}/rest/v1/cache_snapshots`);
      url.searchParams.set("select", "cache_key,payload,source_version,generated_at,expires_at");
      url.searchParams.set("cache_key", `eq.${key}`);
      url.searchParams.set("limit", "1");
      const response = await fetch(url, { headers: { ...headers, "Accept-Profile": "football_private" } });
      if (!response.ok) throw new Error(`SNAPSHOT_READ_${response.status}`);
      const rows = await response.json();
      const row = rows?.[0] ?? null;
      if (row?.expires_at && Date.parse(row.expires_at) <= Date.now()) return reply({ ok: true, snapshot: null, expired: true });
      return reply({ ok: true, snapshot: row });
    }
    // Public-key writes are intentionally disabled. Enable only after a private
    // server-to-server credential can be provisioned securely.
    return reply({ error: "ACTION_NOT_ENABLED" }, 403);
  } catch (error) {
    return reply({ error: error instanceof Error ? error.message : "STORAGE_UNAVAILABLE" }, 503);
  }
});
