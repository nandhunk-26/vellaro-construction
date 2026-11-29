import { describe, expect, it } from "vitest";
import worker from "./index";
import {
  EdgeRateLimiter,
  QuoteRequestSchema,
  buildSecurityHeaders,
  constantTimeEqual,
  generateCsrfToken,
  readBoundedJson,
  sanitizeText,
  verifyCsrfTokens,
  verifySameOriginRequest,
} from "./security";

describe("Security Controls", () => {
  it("builds strict CSP without unsafe-inline or unsafe-eval", () => {
    const headers = buildSecurityHeaders({ isHttps: true, isApi: false });
    const csp = headers.get("Content-Security-Policy") ?? "";
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("style-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toContain("unsafe-inline");
    expect(csp).not.toContain("unsafe-eval");
    expect(headers.get("X-Frame-Options")).toBe("DENY");
    expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(headers.get("Strict-Transport-Security")).toContain("max-age=63072000");
  });

  it("verifies double-submit CSRF tokens in constant time", async () => {
    const token = generateCsrfToken();
    expect(token).toMatch(/^[a-f0-9]{64}$/);
    expect(await constantTimeEqual(token, token)).toBe(true);
    expect(await constantTimeEqual(token, "0".repeat(64))).toBe(false);

    const validReq = new Request("https://vellaro.example/api/quote", {
      method: "POST",
      headers: {
        Cookie: `vellaro_csrf=${token}`,
        "X-CSRF-Token": token,
      },
    });
    expect(await verifyCsrfTokens(validReq)).toBe(true);

    const forgedReq = new Request("https://vellaro.example/api/quote", {
      method: "POST",
      headers: {
        Cookie: `vellaro_csrf=${token}`,
        "X-CSRF-Token": "a".repeat(64),
      },
    });
    expect(await verifyCsrfTokens(forgedReq)).toBe(false);
  });

  it("blocks cross-origin POST requests", () => {
    const sameOriginReq = new Request("https://vellaro.example/api/quote", {
      method: "POST",
      headers: {
        Origin: "https://vellaro.example",
        "Sec-Fetch-Site": "same-origin",
      },
    });
    expect(verifySameOriginRequest(sameOriginReq)).toBe(true);

    const evilOriginReq = new Request("https://vellaro.example/api/quote", {
      method: "POST",
      headers: {
        Origin: "https://evil.example",
        "Sec-Fetch-Site": "cross-site",
      },
    });
    expect(verifySameOriginRequest(evilOriginReq)).toBe(false);
  });

  it("rejects oversized JSON payloads before buffering unbounded memory", async () => {
    const largePayload = JSON.stringify({ scopeDetails: "x".repeat(20_000) });
    const req = new Request("https://vellaro.example/api/quote", {
      method: "POST",
      body: largePayload,
    });
    const res = await readBoundedJson(req, 16_384);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.status).toBe(413);
    }
  });

  it("sanitizes control characters and enforces honeypot + schema validation", () => {
    expect(sanitizeText("Hello\u0000   World\n!")).toBe("Hello World !");

    const valid = QuoteRequestSchema.safeParse({
      fullName: "Elena Vance",
      company: "Vance Holdings",
      email: "elena@vance.build",
      phone: "+1 (310) 555-0148",
      projectType: "Commercial Build",
      estimatedBudget: "$2M - $5M",
      timeline: "Next Quarter (3-6 mo)",
      scopeDetails: "18,000 sq ft architectural concrete and mass-timber pavilion.",
      website: "",
      renderedAt: Date.now() - 5000,
    });
    expect(valid.success).toBe(true);

    const botTrigger = QuoteRequestSchema.safeParse({
      fullName: "Bot",
      email: "bot@spam.test",
      phone: "1234567",
      projectType: "Commercial Build",
      estimatedBudget: "$250K - $750K",
      timeline: "Immediate (1-3 mo)",
      scopeDetails: "Automated spam inquiry payload for testing honeypot.",
      website: "https://spam.example",
      renderedAt: Date.now() - 5000,
    });
    expect(botTrigger.success).toBe(false);
  });

  it("enforces per-IP rate limiting", () => {
    const limiter = new EdgeRateLimiter(2, 60_000);
    const t0 = 1_700_000_000_000;
    expect(limiter.check("203.0.113.10", t0).allowed).toBe(true);
    expect(limiter.check("203.0.113.10", t0 + 1000).allowed).toBe(true);
    const blocked = limiter.check("203.0.113.10", t0 + 2000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
    expect(limiter.check("203.0.113.10", t0 + 61_000).allowed).toBe(true);
  });

  it("handles full Worker security lifecycle (headers, CSRF, and quote submission)", async () => {
    const mockEnv = {
      ENVIRONMENT: "production" as const,
      TURNSTILE_HOSTNAMES: "vellaro-construction.kumarpop2001.workers.dev" as const,
      ASSETS: {
        fetch: async () =>
          new Response("<!doctype html><html></html>", {
            status: 200,
            headers: { "Content-Type": "text/html" },
          }),
      } as unknown as Fetcher,
    };
    const mockCtx = {} as ExecutionContext;

    const htmlRes = await worker.fetch(
      new Request("https://vellaro-construction.workers.dev/"),
      mockEnv,
      mockCtx,
    );
    expect(htmlRes.status).toBe(200);
    expect(htmlRes.headers.get("X-Frame-Options")).toBe("DENY");
    expect(htmlRes.headers.get("Content-Security-Policy")).toContain("default-src 'self'");

    const csrfRes = await worker.fetch(
      new Request("https://vellaro-construction.workers.dev/api/security/csrf"),
      mockEnv,
      mockCtx,
    );
    expect(csrfRes.status).toBe(200);
    const setCookie = csrfRes.headers.get("Set-Cookie") ?? "";
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie).toContain("SameSite=Strict");
    expect(setCookie).toContain("Secure");
    const { csrfToken } = (await csrfRes.json()) as { csrfToken: string };

    const rejectedRes = await worker.fetch(
      new Request("https://vellaro-construction.workers.dev/api/quote", {
        method: "POST",
        headers: {
          Origin: "https://vellaro-construction.workers.dev",
          "Content-Type": "application/json",
          "X-Requested-With": "fetch",
        },
        body: JSON.stringify({}),
      }),
      mockEnv,
      mockCtx,
    );
    expect(rejectedRes.status).toBe(403);

    const validRes = await worker.fetch(
      new Request("https://vellaro-construction.workers.dev/api/quote", {
        method: "POST",
        headers: {
          Origin: "https://vellaro-construction.workers.dev",
          "Sec-Fetch-Site": "same-origin",
          "Content-Type": "application/json",
          "X-Requested-With": "fetch",
          Cookie: `vellaro_csrf=${csrfToken}`,
          "X-CSRF-Token": csrfToken,
        },
        body: JSON.stringify({
          fullName: "Elena Vance",
          company: "Vance Holdings",
          email: "elena@vance.build",
          phone: "+1 (310) 555-0148",
          projectType: "Commercial Build",
          estimatedBudget: "$2M - $5M",
          timeline: "Next Quarter (3-6 mo)",
          scopeDetails: "18,000 sq ft architectural concrete and mass-timber pavilion.",
          website: "",
          renderedAt: Date.now() - 4000,
        }),
      }),
      mockEnv,
      mockCtx,
    );
    expect(validRes.status).toBe(201);
    const created = (await validRes.json()) as { referenceId: string };
    expect(created.referenceId).toMatch(/^VB-[A-F0-9]{8}$/);
  });
});
