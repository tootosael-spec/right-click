// Deployment trigger: no runtime behavior change.
export interface Env {
  DB: D1Database;
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method !== "GET") {
      return json({ ok: false, error: "Method not allowed" }, 405);
    }

    if (url.pathname === "/api/health") {
      try {
        const result = await env.DB
          .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
          .all<{ name: string }>();

        return json({
          ok: true,
          service: "right-click-api",
          database: "connected",
          tables: result.results?.map((row) => row.name) ?? [],
          tableCount: result.results?.length ?? 0,
        });
      } catch {
        return json({
          ok: false,
          service: "right-click-api",
          database: "unavailable",
        }, 503);
      }
    }

    return json({ ok: false, error: "Not found" }, 404);
  },
};
