import type { NextConfig } from "next";

// Sent on every response (pages, API, static files). The page CSP with its per-request nonce is
// set in src/proxy.ts; API responses are data only, so they get a CSP that allows nothing.
const securityHeaders = [
  // Browsers that reached the site over HTTPS keep using HTTPS for a year. No includeSubDomains:
  // other largeart.org subdomains are not managed here.
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Legacy twin of CSP frame-ancestors 'none'.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), " +
      "hid=(), midi=(), accelerometer=(), gyroscope=(), magnetometer=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // The Next.js dev tools badge and panel exist only under `next dev`; hide them there too.
  // Production (`next build` + `next start`) never ships them.
  devIndicators: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "largeart.org",
        pathname: "/items/**",
      },
    ],
  },
  headers: async () => [
    { source: "/:path*", headers: securityHeaders },
    {
      source: "/api/:path*",
      headers: [{ key: "Content-Security-Policy", value: "default-src 'none'; frame-ancestors 'none'" }],
    },
  ],
};

export default nextConfig;
