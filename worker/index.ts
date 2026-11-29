import {
  EdgeRateLimiter,
  QuoteRequestSchema,
  generateCsrfToken,
  readBoundedJson,
  verifyCsrfTokens,
  verifySameOriginRequest,
  verifyTurnstileIfConfigured,
  withSecurityHeaders,
  type SecurityHeadersOptions,
} from "./security";

type WorkerEnv = Env & {
  TURNSTILE_SECRET?: string;
  TURNSTILE_SITE_KEY?: string;
};

const quoteRateLimiter = new EdgeRateLimiter(5, 60_000);
const MIN_FORM_FILL_MS = 1_500;

function jsonResponse(
  body: unknown,
  status: number,
  secOpts: SecurityHeadersOptions,
  extraHeaders?: Record<string, string>,
): Response {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    ...extraHeaders,
  });
  return withSecurityHeaders(
    new Response(JSON.stringify(body), { status, headers }),
    secOpts,
  );
}

export default {
  async fetch(
    request: Request,
    env: WorkerEnv,
    _ctx: ExecutionContext,
  ): Promise<Response> {
    const url = new URL(request.url);
    const isHttps = url.protocol === "https:";
    const isApi = url.pathname.startsWith("/api/");
    const secOpts: SecurityHeadersOptions = {
      isHttps,
      isApi,
      turnstileSiteKey: env.TURNSTILE_SITE_KEY,
    };

    try {
      if (url.pathname === "/api/security/status" && request.method === "GET") {
        return jsonResponse(
          {
            edgeProtected: true,
            cspEnforced: true,
            csrfProtection: "double-submit-hmac-cookie",
            turnstileEnabled: Boolean(env.TURNSTILE_SECRET && env.TURNSTILE_SITE_KEY),
            turnstileSiteKey: env.TURNSTILE_SITE_KEY ?? null,
            transport: isHttps ? "TLS 1.3 + HSTS" : "Local Preview",
          },
          200,
          secOpts,
        );
      }

      if (url.pathname === "/api/security/csrf" && request.method === "GET") {
        const csrfToken = generateCsrfToken();
        const cookieAttributes = [
          `vellaro_csrf=${csrfToken}`,
          "Path=/",
          "HttpOnly",
          "SameSite=Strict",
          "Max-Age=3600",
        ];
        if (isHttps) {
          cookieAttributes.push("Secure");
        }

        return jsonResponse(
          { csrfToken, expiresInSec: 3600 },
          200,
          secOpts,
          { "Set-Cookie": cookieAttributes.join("; ") },
        );
      }

      if (url.pathname === "/api/quote" && request.method === "POST") {
        if (!verifySameOriginRequest(request)) {
          return jsonResponse(
            { error: "Cross-origin request blocked by security policy." },
            403,
            secOpts,
          );
        }

        const contentType = request.headers.get("Content-Type")?.toLowerCase() ?? "";
        const requestedWith = request.headers.get("X-Requested-With");
        if (!contentType.startsWith("application/json") || requestedWith !== "fetch") {
          return jsonResponse(
            { error: "Invalid request headers or content type." },
            415,
            secOpts,
          );
        }

        const csrfValid = await verifyCsrfTokens(request);
        if (!csrfValid) {
          return jsonResponse(
            { error: "Security session expired. Please refresh and try again." },
            403,
            secOpts,
          );
        }

        const clientIp =
          request.headers.get("CF-Connecting-IP") ??
          request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ??
          "local-client";

        const rate = quoteRateLimiter.check(clientIp);
        if (!rate.allowed) {
          return jsonResponse(
            { error: "Too many consultation requests. Please wait before retrying." },
            429,
            secOpts,
            { "Retry-After": String(rate.retryAfterSec) },
          );
        }

        const bodyResult = await readBoundedJson(request);
        if (!bodyResult.ok) {
          return jsonResponse(
            { error: bodyResult.error },
            bodyResult.status,
            secOpts,
          );
        }

        const parsed = QuoteRequestSchema.safeParse(bodyResult.data);
        if (!parsed.success) {
          const fieldErrors = parsed.error.issues.map((issue) => ({
            field: issue.path.join(".") || "form",
            message: issue.message,
          }));
          return jsonResponse(
            { error: "Validation failed.", fieldErrors },
            422,
            secOpts,
          );
        }

        const now = Date.now();
        const elapsedMs = now - parsed.data.renderedAt;
        if (elapsedMs < MIN_FORM_FILL_MS || elapsedMs > 86_400_000) {
          return jsonResponse(
            { error: "Submission timing check failed. Please retry from the form." },
            400,
            secOpts,
          );
        }

        const turnstileOk = await verifyTurnstileIfConfigured(
          parsed.data.turnstileToken,
          env.TURNSTILE_SECRET,
          env.TURNSTILE_HOSTNAMES,
          request.headers.get("CF-Connecting-IP"),
        );
        if (!turnstileOk) {
          return jsonResponse(
            { error: "Human verification failed. Please complete the security check." },
            403,
            secOpts,
          );
        }

        const referenceId = `VB-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

        console.log(
          JSON.stringify({
            event: "consultation_request_accepted",
            referenceId,
            projectType: parsed.data.projectType,
            estimatedBudget: parsed.data.estimatedBudget,
            timeline: parsed.data.timeline,
          }),
        );

        return jsonResponse(
          {
            referenceId,
            receivedAt: new Date(now).toISOString(),
            projectType: parsed.data.projectType,
            message: "Your engineering brief has been securely received.",
          },
          201,
          secOpts,
        );
      }

      if (isApi) {
        return jsonResponse({ error: "API endpoint not found." }, 404, secOpts);
      }

      const assetResponse = await env.ASSETS.fetch(request);
      return withSecurityHeaders(assetResponse, secOpts);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      console.error(
        JSON.stringify({
          event: "worker_unhandled_error",
          path: url.pathname,
          method: request.method,
          error: errorMessage,
        }),
      );
      return jsonResponse({ error: "Internal server error." }, 500, secOpts);
    }
  },
} satisfies ExportedHandler<WorkerEnv>;
