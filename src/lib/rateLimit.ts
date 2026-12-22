interface IRateWindow {
  count: number;
  resetAt: number;
}

const windows = new Map<string, IRateWindow>();
const MAX_TRACKED_KEYS = 10_000;
const EVICT_TO_KEYS = 9_000;

export interface IRateLimitResult {
  limited: boolean;
  retryAfterSeconds: number;
}

const notLimited: IRateLimitResult = { limited: false, retryAfterSeconds: 0 };

// Bounded memory: drop expired windows first, then the oldest ones (Map keeps insertion order,
// and windows are re-inserted when they restart, so the front is least recently started).
const evictIfFull = (now: number) => {
  if (windows.size <= MAX_TRACKED_KEYS) {
    return;
  }
  for (const [key, window] of windows) {
    if (window.resetAt <= now) {
      windows.delete(key);
    }
  }
  for (const key of windows.keys()) {
    if (windows.size <= EVICT_TO_KEYS) {
      break;
    }
    windows.delete(key);
  }
};

// In-memory fixed window: enough for a single Node process (cPanel/Passenger app).
// Several instances would each count separately; move to a shared store if that changes.
export const checkRateLimit = (
  key: string,
  limit: number,
  windowMs: number,
): IRateLimitResult => {
  const now = Date.now();
  const current = windows.get(key);

  if (!current || current.resetAt <= now) {
    windows.delete(key);
    windows.set(key, { count: 1, resetAt: now + windowMs });
    evictIfFull(now);
    return notLimited;
  }

  current.count += 1;
  return {
    limited: current.count > limit,
    retryAfterSeconds: Math.ceil((current.resetAt - now) / 1000),
  };
};

const trustedProxyHops = (): number => {
  const hops = Number(process.env.TRUSTED_PROXY_HOPS ?? 1);
  return Number.isInteger(hops) && hops >= 0 ? hops : 1;
};

const IP_PATTERN = /^[0-9a-fA-F:.]{2,45}$/;
// A loopback "client" means a local proxy did not forward the real address; counting it would
// put every visitor in one bucket.
const LOOPBACK_PATTERN = /^(127\.|::1$|::ffff:127\.)/;
let warnedMissingIp = false;

// Each trusted proxy appends the address it received the request from, so the real client is
// the Nth entry from the right. Anything further left was written by the client and is spoofable.
// When no proxy sent the header, Next.js fills it with the socket address.
// Returns null when no trustworthy address exists (e.g. local dev, or a proxy hiding the client).
export const getClientIp = (headers: Headers): string | null => {
  const hops = trustedProxyHops();
  const forwarded = (headers.get("x-forwarded-for") ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
  const candidate = hops > 0 && forwarded.length >= hops ? forwarded[forwarded.length - hops] : "";

  if (IP_PATTERN.test(candidate) && !LOOPBACK_PATTERN.test(candidate)) {
    return candidate;
  }
  if (!warnedMissingIp && process.env.NODE_ENV === "production") {
    warnedMissingIp = true;
    console.warn(
      "No client IP in X-Forwarded-For: rate limits fall back to one shared bucket. Check TRUSTED_PROXY_HOPS and the proxy setup.",
    );
  }
  return null;
};

// Requests without a trustworthy IP (proxy misconfigured, or a local proxy hiding the client)
// share one bucket per scope with a higher ceiling: real visitors are not blocked by each other
// at normal traffic, but a flood can no longer bypass the limit entirely.
const UNIDENTIFIED_LIMIT_FACTOR = 10;

export const checkClientRateLimit = (
  headers: Headers,
  scope: string,
  limit: number,
  windowMs: number,
): IRateLimitResult => {
  const ip = getClientIp(headers);
  return ip
    ? checkRateLimit(`${scope}:${ip}`, limit, windowMs)
    : checkRateLimit(`${scope}:unidentified`, limit * UNIDENTIFIED_LIMIT_FACTOR, windowMs);
};

// Inquiries are mailed to the studio: few per visitor, and a site-wide cap that also holds when
// the client IP is unknown or spoofed, so the inbox can never be flooded.
const INQUIRY_CLIENT_LIMIT = 5;
const INQUIRY_GLOBAL_LIMIT = 50;
const INQUIRY_WINDOW_MS = 10 * 60 * 1000;

export const rejectIfInquiryRateLimited = (headers: Headers): Response | null => {
  const perClient = checkClientRateLimit(headers, "inquiry", INQUIRY_CLIENT_LIMIT, INQUIRY_WINDOW_MS);
  const result = perClient.limited
    ? perClient
    : checkRateLimit("inquiry:all", INQUIRY_GLOBAL_LIMIT, INQUIRY_WINDOW_MS);
  return result.limited
    ? Response.json(
        { error: "Too many requests. Try again later." },
        { status: 429, headers: { "Retry-After": String(result.retryAfterSeconds) } },
      )
    : null;
};

const API_LIMIT = 120;
const API_WINDOW_MS = 60 * 1000;

export const rejectIfRateLimited = (headers: Headers): Response | null => {
  const { limited, retryAfterSeconds } = checkClientRateLimit(
    headers,
    "api",
    API_LIMIT,
    API_WINDOW_MS,
  );
  return limited
    ? Response.json(
        { error: "Too many requests. Try again shortly." },
        { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } },
      )
    : null;
};

// Page renders (every page is rendered per request for the CSP nonce). 600/min per IP is ten
// per second, far above browsing, so shared addresses (offices, mobile carrier NAT) stay fine.
const PAGE_LIMIT = 600;
const PAGE_WINDOW_MS = 60 * 1000;

export const rejectIfPageRateLimited = (headers: Headers): Response | null => {
  const { limited, retryAfterSeconds } = checkClientRateLimit(
    headers,
    "page",
    PAGE_LIMIT,
    PAGE_WINDOW_MS,
  );
  return limited
    ? new Response("Too many requests. Try again shortly.", {
        status: 429,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Retry-After": String(retryAfterSeconds),
        },
      })
    : null;
};
