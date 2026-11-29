import { z } from "zod";

export const MAX_JSON_BODY_BYTES = 16_384;
const CSRF_HEX_REGEX = /^[a-f0-9]{64}$/;
const CONTROL_CHARS_REGEX = /[\u0000-\u001F\u007F]/g;

export interface SecurityHeadersOptions {
  isHttps: boolean;
  isApi: boolean;
  turnstileSiteKey?: string;
}

/**
 * Strips ASCII control characters and normalizes internal whitespace.
 */
export function sanitizeText(value: string): string {
  return value.replace(CONTROL_CHARS_REGEX, " ").replace(/\s+/g, " ").trim();
}

/**
 * Builds strict security headers for HTML/static and API responses.
 */
export function buildSecurityHeaders(options: SecurityHeadersOptions): Headers {
  const headers = new Headers();
  const turnstileOrigin = options.turnstileSiteKey
    ? " https://challenges.cloudflare.com"
    : "";

  const cspDirectives = [
    "default-src 'self'",
    `script-src 'self'${turnstileOrigin}`,
    "style-src 'self'",
    "font-src 'self'",
    "img-src 'self' data:",
    "connect-src 'self'",
    `frame-src ${options.turnstileSiteKey ? "https://challenges.cloudflare.com" : "'none'"}`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ];

  if (options.isHttps) {
    cspDirectives.push("upgrade-insecure-requests");
    headers.set(
      "Strict-Transport-Security",
      "max-age=63072000; includeSubDomains; preload",
    );
  }

  headers.set("Content-Security-Policy", cspDirectives.join("; "));
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  );
  headers.set("Cross-Origin-Opener-Policy", "same-origin");
  headers.set("Cross-Origin-Resource-Policy", "same-origin");
  headers.set("X-DNS-Prefetch-Control", "off");

  if (options.isApi) {
    headers.set("Cache-Control", "no-store, max-age=0");
    headers.set("Pragma", "no-cache");
  }

  return headers;
}

/**
 * Clones a response and merges strict security headers onto it.
 */
export function withSecurityHeaders(
  response: Response,
  options: SecurityHeadersOptions,
): Response {
  const nextHeaders = new Headers(response.headers);
  const securityHeaders = buildSecurityHeaders(options);
  securityHeaders.forEach((value, key) => {
    nextHeaders.set(key, value);
  });

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: nextHeaders,
  });
}

/**
 * Generates a cryptographically secure 32-byte hex token.
 */
export function generateCsrfToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Constant-time string comparison via SHA-256 hashing + crypto.subtle.timingSafeEqual.
 */
export async function constantTimeEqual(a: string, b: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(a)),
    crypto.subtle.digest("SHA-256", encoder.encode(b)),
  ]);
  const subtleWithTiming = crypto.subtle as SubtleCrypto & {
    timingSafeEqual?: (a: BufferSource, b: BufferSource) => boolean;
  };
  if (typeof subtleWithTiming.timingSafeEqual === "function") {
    return subtleWithTiming.timingSafeEqual(hashA, hashB);
  }
  const viewA = new Uint8Array(hashA);
  const viewB = new Uint8Array(hashB);
  let diff = viewA.length ^ viewB.length;
  for (let i = 0; i < viewA.length; i += 1) {
    diff |= viewA[i] ^ viewB[i];
  }
  return diff === 0;
}

/**
 * Parses a specific cookie value from the Cookie header.
 */
export function readCookie(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const segments = cookieHeader.split(";");
  for (const segment of segments) {
    const eqIndex = segment.indexOf("=");
    if (eqIndex === -1) continue;
    const key = segment.slice(0, eqIndex).trim();
    if (key === name) {
      return segment.slice(eqIndex + 1).trim();
    }
  }
  return null;
}

/**
 * Validates same-origin request metadata for state-changing API endpoints.
 */
export function verifySameOriginRequest(request: Request): boolean {
  const expectedOrigin = new URL(request.url).origin;
  const origin = request.headers.get("Origin");
  if (origin && origin !== expectedOrigin) {
    return false;
  }

  const secFetchSite = request.headers.get("Sec-Fetch-Site");
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return false;
  }

  if (!origin) {
    const referer = request.headers.get("Referer");
    if (referer) {
      try {
        if (new URL(referer).origin !== expectedOrigin) {
          return false;
        }
      } catch {
        return false;
      }
    }
  }

  return true;
}

/**
 * Validates double-submit CSRF cookie and X-CSRF-Token header in constant time.
 */
export async function verifyCsrfTokens(request: Request): Promise<boolean> {
  const headerToken = request.headers.get("X-CSRF-Token")?.trim() ?? "";
  const cookieToken = readCookie(request.headers.get("Cookie"), "vellaro_csrf") ?? "";

  if (!CSRF_HEX_REGEX.test(headerToken) || !CSRF_HEX_REGEX.test(cookieToken)) {
    return false;
  }

  return constantTimeEqual(headerToken, cookieToken);
}

/**
 * Reads a request body as JSON while enforcing a strict byte limit.
 */
export async function readBoundedJson(
  request: Request,
  maxBytes: number = MAX_JSON_BODY_BYTES,
): Promise<{ ok: true; data: unknown } | { ok: false; status: number; error: string }> {
  const contentLength = request.headers.get("Content-Length");
  if (contentLength) {
    const parsedLength = Number(contentLength);
    if (!Number.isFinite(parsedLength) || parsedLength > maxBytes) {
      return { ok: false, status: 413, error: "Payload exceeds maximum allowed size." };
    }
  }

  if (!request.body) {
    return { ok: false, status: 400, error: "Request body is required." };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        return { ok: false, status: 413, error: "Payload exceeds maximum allowed size." };
      }
      chunks.push(value);
    }
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    const text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: false }).decode(combined);
    return { ok: true, data: JSON.parse(text) as unknown };
  } catch {
    return { ok: false, status: 400, error: "Malformed JSON request payload." };
  }
}

export const QuoteRequestSchema = z.object({
  fullName: z
    .string()
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(2, "Full name must be at least 2 characters.")
        .max(80, "Full name must be 80 characters or fewer.")
        .regex(/^[a-zA-Z0-9 .,'-]+$/, "Full name contains unsupported characters."),
    ),
  company: z
    .string()
    .transform(sanitizeText)
    .pipe(z.string().max(100, "Company name must be 100 characters or fewer."))
    .optional()
    .default(""),
  email: z
    .string()
    .transform((v) => sanitizeText(v).toLowerCase())
    .pipe(z.string().email("Please enter a valid work email address.").max(120)),
  phone: z
    .string()
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(7, "Phone number is too short.")
        .max(24, "Phone number is too long.")
        .regex(/^[0-9+()\s.-]+$/, "Phone number contains unsupported characters."),
    ),
  projectType: z.enum([
    "Commercial Build",
    "Custom Residence",
    "Structural Engineering",
    "Renovation & Retrofit",
  ]),
  estimatedBudget: z.enum(["$250K - $750K", "$750K - $2M", "$2M - $5M", "$5M+"]),
  timeline: z.enum(["Immediate (1-3 mo)", "Next Quarter (3-6 mo)", "Planning (6-12 mo)"]),
  scopeDetails: z
    .string()
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(15, "Please provide at least 15 characters describing your project scope.")
        .max(1500, "Project scope must be 1500 characters or fewer."),
    ),
  website: z.string().max(0, "Automated submission rejected.").optional().default(""),
  renderedAt: z.number().int().positive(),
  turnstileToken: z.string().max(2048).optional(),
});

export type ValidatedQuoteRequest = z.infer<typeof QuoteRequestSchema>;

interface RateBucket {
  count: number;
  resetAt: number;
}

/**
 * Lightweight per-isolate sliding-window rate limiter keyed by client IP.
 */
export class EdgeRateLimiter {
  private readonly buckets = new Map<string, RateBucket>();

  constructor(
    private readonly maxRequests: number = 5,
    private readonly windowMs: number = 60_000,
  ) {}

  check(key: string, now: number = Date.now()): { allowed: boolean; retryAfterSec: number } {
    const existing = this.buckets.get(key);
    if (!existing || now >= existing.resetAt) {
      if (this.buckets.size > 1000) {
        this.buckets.clear();
      }
      this.buckets.set(key, { count: 1, resetAt: now + this.windowMs });
      return { allowed: true, retryAfterSec: 0 };
    }

    if (existing.count >= this.maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
      return { allowed: false, retryAfterSec };
    }

    existing.count += 1;
    return { allowed: true, retryAfterSec: 0 };
  }
}

/**
 * Verifies Cloudflare Turnstile token when TURNSTILE_SECRET is configured.
 */
export async function verifyTurnstileIfConfigured(
  token: string | undefined,
  secret: string | undefined,
  allowedHostnamesCsv: string | undefined,
  remoteIp: string | null,
): Promise<boolean> {
  if (!secret) {
    return true;
  }

  if (typeof token !== "string" || token.length === 0 || token.length > 2048) {
    return false;
  }

  const expectedHostnames = new Set(
    (allowedHostnamesCsv ?? "")
      .split(",")
      .map((h) => h.trim())
      .filter(Boolean),
  );

  if (expectedHostnames.size === 0) {
    return false;
  }

  try {
    const form = new URLSearchParams({
      secret,
      response: token,
    });
    if (remoteIp) {
      form.set("remoteip", remoteIp);
    }

    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        signal: AbortSignal.timeout(10_000),
        body: form,
      },
    );

    if (!response.ok) return false;
    const result = (await response.json()) as {
      success?: boolean;
      action?: string;
      hostname?: string;
    };

    return Boolean(
      result.success === true &&
        result.action === "quote" &&
        result.hostname &&
        expectedHostnames.has(result.hostname),
    );
  } catch {
    return false;
  }
}
