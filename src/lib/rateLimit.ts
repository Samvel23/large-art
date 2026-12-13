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
      "Rate limiting skipped: no client IP in X-Forwarded-For. Check TRUSTED_PROXY_HOPS and the proxy setup.",
    );
  }
  return null;
};

// Without a trustworthy IP every visitor would share one bucket and block each other,
// so unidentified requests are not limited (fail open).
export const checkClientRateLimit = (
  headers: Headers,
  scope: string,
  limit: number,
  windowMs: number,
): IRateLimitResult => {
  const ip = getClientIp(headers);
  return ip ? checkRateLimit(`${scope}:${ip}`, limit, windowMs) : notLimited;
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
