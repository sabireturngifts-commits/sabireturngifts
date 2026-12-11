const PUBLIC_RUNTIME_KEYS = [
  "VITE_APP_NAME",
  "VITE_APP_MODE",
  "VITE_API_URL",
  "VITE_BACKEND_URL",
  "VITE_DEFAULT_CURRENCY",
  "VITE_WHATSAPP_NUMBER",
  "VITE_MEMBER_DISCOUNT_PERCENT",
  "VITE_STOREFRONT_URL",
  "VITE_GOOGLE_CLIENT_ID",
];

function buildPublicRuntimeEnv(env) {
  const payload = {};
  for (const key of PUBLIC_RUNTIME_KEYS) {
    const raw = env && typeof env[key] === "string" ? env[key].trim() : "";
    if (!raw) continue;
    if (key === "VITE_GOOGLE_CLIENT_ID" && raw.startsWith("GOCSPX-")) {
      continue;
    }
    payload[key] = raw;
  }

  // Also allow setting GOOGLE_CLIENT_ID directly in Cloudflare Runtime Variables
  if (!payload.VITE_GOOGLE_CLIENT_ID && env && typeof env.GOOGLE_CLIENT_ID === "string") {
    const fallbackClientId = env.GOOGLE_CLIENT_ID.trim();
    if (fallbackClientId && !fallbackClientId.startsWith("GOCSPX-")) {
      payload.VITE_GOOGLE_CLIENT_ID = fallbackClientId;
    }
  }

  return payload;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/runtime-config.js") {
      const config = buildPublicRuntimeEnv(env);
      const body = `window.__SABI_RUNTIME_ENV__ = ${JSON.stringify(config)};`;
      return new Response(body, {
        status: 200,
        headers: {
          "content-type": "application/javascript; charset=utf-8",
          "cache-control": "no-store, max-age=0",
        },
      });
    }

    return env.ASSETS.fetch(request);
  },
};
