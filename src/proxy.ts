import { NextResponse, type NextRequest } from "next/server";
import { rejectIfPageRateLimited } from "./lib/rateLimit";

// Strict, nonce-based Content Security Policy (docs/DESIGN_SYSTEM.md, "Security headers").
// A fresh nonce per page view; Next.js reads it from the request's CSP header and puts it on
// its own inline scripts, and the root layout puts it on the theme script. Pages therefore
// render per request. Other security headers come from next.config.ts for every response.
const buildCsp = (nonce: string): string => {
  const isDev = process.env.NODE_ENV === "development";
  return [
    "default-src 'self'",
    // 'strict-dynamic' lets the nonced Next.js bootstrap load its chunks; dev needs eval for
    // React's error overlays.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' 'nonce-${nonce}'`,
    `style-src-elem 'self' 'nonce-${nonce}'`,
    // React writes CSS custom properties (--i, --count) as style attributes; attributes cannot
    // carry a nonce and cannot run script.
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "manifest-src 'self'",
    "worker-src 'self'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
};

export const proxy = (request: NextRequest) => {
  const limited = rejectIfPageRateLimited(request.headers);
  if (limited) {
    return limited;
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = buildCsp(nonce);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
};

export const config = {
  matcher: [
    {
      // Pages only: API routes return JSON, and static files and optimized images carry the
      // headers from next.config.ts.
      source: "/((?!api|_next/static|_next/image|favicon.ico|images/|items/|.*\\.(?:png|jpg|jpeg|webp|svg|ico|txt)$).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
