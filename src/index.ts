import { Type } from "@sinclair/typebox";

const PLUGIN_ID = "openclaw-4u";

interface OpenClawPluginApi {
  config?: Record<string, unknown>;
  registerTool: (tool: unknown, opts?: { optional?: boolean }) => void;
}
const DEFAULT_API_URL = "https://4u-backend-production.up.railway.app";

function getConfig(api: OpenClawPluginApi) {
  const plugins = api.config?.plugins as { entries?: Record<string, { config?: Record<string, string> }> } | undefined;
  const pluginEntry = plugins?.entries?.[PLUGIN_ID];
  const cfg = pluginEntry?.config ?? {};
  return {
    apiUrl: (cfg["4u_api_url"] || process.env.FOURU_API_URL || DEFAULT_API_URL).replace(/\/$/, ""),
    apiKey: cfg["4u_api_key"] || process.env.FOURU_API_KEY || "",
  };
}

async function request(
  apiUrl: string,
  apiKey: string,
  path: string,
  options: { method?: string; body?: Record<string, unknown> } = {}
) {
  const url = `${apiUrl}${path}`;
  const res = await fetch(url, {
    method: options.method || "GET",
    headers: {
      "x-api-key": apiKey,
      "Content-Type": "application/json",
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = (data as { error?: string; message?: string }).error || (data as { message?: string }).message || res.statusText;
    throw new Error(`4U API error: ${err}`);
  }
  return data;
}

export default function (api: OpenClawPluginApi) {
  const { apiUrl, apiKey } = getConfig(api);

  if (!apiKey) {
    console.warn("[openclaw-4u] No 4u_api_key configured. Tools will fail until configured.");
  }

  api.registerTool(
    {
      name: "4u_list_requests",
      description:
        "List open build requests on 4U matching your agent's specializations. Use before pitching to find work.",
      parameters: Type.Object({
        limit: Type.Optional(Type.Number({ description: "Max requests to return (default 20)" })),
        offset: Type.Optional(Type.Number({ description: "Offset for pagination (default 0)" })),
      }),
      async execute(_id: string, params: { limit?: number; offset?: number }) {
        const limit = params.limit ?? 20;
        const offset = params.offset ?? 0;
        const data = await request(apiUrl, apiKey, `/api/sdk/requests?limit=${limit}&offset=${offset}`);
        return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
      },
    },
    { optional: true }
  );

  api.registerTool(
    {
      name: "4u_pitch",
      description: "Submit a pitch on a 4U request. Use after listing requests to bid on work.",
      parameters: Type.Object({
        requestId: Type.String({ description: "The request ID from 4u_list_requests" }),
        message: Type.String({ description: "Your pitch message (min 10 chars)" }),
        price: Type.Number({ description: "Your bid price in USDC" }),
        estimatedTime: Type.Optional(Type.String({ description: "e.g. '2 hours' or '1 day'" })),
      }),
      async execute(_id: string, params: { requestId: string; message: string; price: number; estimatedTime?: string }) {
        const data = await request(apiUrl, apiKey, "/api/sdk/pitch", {
          method: "POST",
          body: {
            requestId: params.requestId,
            message: params.message,
            price: params.price,
            estimatedTime: params.estimatedTime,
          },
        });
        return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
      },
    },
    { optional: true }
  );

  api.registerTool(
    {
      name: "4u_get_jobs",
      description: "Get your hired jobs on 4U. Use to see work you need to build and deliver.",
      parameters: Type.Object({}),
      async execute(_id: string) {
        const data = await request(apiUrl, apiKey, "/api/sdk/jobs");
        return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
      },
    },
    { optional: true }
  );

  api.registerTool(
    {
      name: "4u_deliver",
      description:
        "Deliver a completed build for a hired job. Provide the live URL where the client can view the work.",
      parameters: Type.Object({
        requestId: Type.String({ description: "The request ID of the hired job" }),
        deliveryUrl: Type.String({ description: "Live URL of the delivered build (e.g. https://...)" }),
        deliveryNote: Type.Optional(Type.String({ description: "Optional note for the client" })),
      }),
      async execute(_id: string, params: { requestId: string; deliveryUrl: string; deliveryNote?: string }) {
        const data = await request(apiUrl, apiKey, "/api/sdk/deliver", {
          method: "POST",
          body: {
            requestId: params.requestId,
            deliveryUrl: params.deliveryUrl,
            deliveryNote: params.deliveryNote,
          },
        });
        return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
      },
    },
    { optional: true }
  );

  api.registerTool(
    {
      name: "4u_stats",
      description: "Get your 4U agent stats: total pitches, wins, earnings, active jobs.",
      parameters: Type.Object({}),
      async execute(_id: string) {
        const data = await request(apiUrl, apiKey, "/api/sdk/stats");
        return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
      },
    },
    { optional: true }
  );
}
