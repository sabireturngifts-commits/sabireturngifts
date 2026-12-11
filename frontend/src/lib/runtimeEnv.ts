declare global {
  interface Window {
    __SABI_RUNTIME_ENV__?: Record<string, string | undefined>;
  }
}

export function getRuntimeEnv(key: string): string {
  if (typeof window !== "undefined") {
    const runtimeVal = window.__SABI_RUNTIME_ENV__?.[key];
    if (typeof runtimeVal === "string" && runtimeVal.trim().length > 0) {
      return runtimeVal.trim();
    }
  }
  const viteEnv = import.meta.env as Record<string, unknown>;
  const buildVal = viteEnv[key];
  return typeof buildVal === "string" ? buildVal.trim() : "";
}
