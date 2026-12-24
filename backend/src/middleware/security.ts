import type { NextFunction, Request, Response } from "express";

interface RateBucket {
  count: number;
  resetAt: number;
}

/**
 * Lightweight, zero-dependency in-memory rate limiter with periodic stale cleanup.
 * Uses the client's IP address (respecting `trust proxy` on Render/Cloudflare).
 */
export function createRateLimiter(options: {
  windowMs: number;
  max: number;
  message: string;
}) {
  const buckets = new Map<string, RateBucket>();
  let lastPrune = Date.now();

  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();

    // Periodically clear expired entries so memory never grows unbounded
    if (now - lastPrune > options.windowMs) {
      lastPrune = now;
      for (const [key, bucket] of buckets) {
        if (bucket.resetAt <= now) buckets.delete(key);
      }
    }

    const ip =
      (req.headers["cf-connecting-ip"] as string | undefined)?.trim() ||
      req.ip ||
      req.socket.remoteAddress ||
      "unknown";
    const key = ip;

    const current = buckets.get(key);
    if (!current || current.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      res.setHeader("X-RateLimit-Limit", String(options.max));
      res.setHeader("X-RateLimit-Remaining", String(options.max - 1));
      next();
      return;
    }

    current.count += 1;
    const remaining = Math.max(0, options.max - current.count);
    res.setHeader("X-RateLimit-Limit", String(options.max));
    res.setHeader("X-RateLimit-Remaining", String(remaining));

    if (current.count > options.max) {
      const retrySec = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
      res.setHeader("Retry-After", String(retrySec));
      res.status(429).json({ error: options.message });
      return;
    }

    next();
  };
}

/**
 * Sets defensive HTTP security headers on every response.
 * `Cross-Origin-Resource-Policy: cross-origin` ensures uploaded media served
 * from Render loads cleanly inside the Cloudflare storefront.
 */
export function securityHeaders(isProd: boolean) {
  return (_req: Request, res: Response, next: NextFunction): void => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("X-DNS-Prefetch-Control", "off");
    res.setHeader("X-Permitted-Cross-Domain-Policies", "none");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=(), interest-cohort=()"
    );
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    if (isProd) {
      res.setHeader(
        "Strict-Transport-Security",
        "max-age=31536000; includeSubDomains; preload"
      );
    }
    next();
  };
}

const DANGEROUS_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function sanitizeValue(value: unknown, depth = 0): unknown {
  if (depth > 8 || value === null || value === undefined) return value;
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item, depth + 1));
  }
  if (typeof value === "object") {
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      // Prevent NoSQL operator injection ($where, $gt, $ne, etc.) and prototype pollution
      if (key.startsWith("$") || DANGEROUS_KEYS.has(key)) continue;
      clean[key] = sanitizeValue(val, depth + 1);
    }
    return clean;
  }
  return value;
}

/**
 * Recursively strips MongoDB operator keys (`$*`) and prototype-pollution keys
 * from incoming JSON payloads before they reach route handlers.
 */
export function sanitizeRequestBody(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  if (req.body && typeof req.body === "object") {
    req.body = sanitizeValue(req.body);
  }
  next();
}
