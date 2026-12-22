// Security regression tests for the fixes in docs/COMPLIANCE_AUDIT.md (SEC-*).
// Run after a build: npm run build && npm run test:security
// Starts two local `next start` servers (one with SMTP pointed at an in-process sink, one with no
// SMTP settings) and talks to them over HTTP. Nothing leaves this machine.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import net from "node:net";
import { after, before, describe, test } from "node:test";

const ROOT = new URL("..", import.meta.url).pathname;
const NEXT_BIN = new URL("../node_modules/.bin/next", import.meta.url).pathname;

// --- tiny SMTP sink: accepts everything, keeps the raw messages -----------------------------
const mails = [];
const startSmtpSink = () =>
  new Promise((resolve) => {
    const server = net.createServer((socket) => {
      let buffer = "";
      let inData = false;
      let data = [];
      socket.write("220 sink ESMTP\r\n");
      socket.on("data", (chunk) => {
        buffer += chunk.toString("utf8");
        let index;
        while ((index = buffer.indexOf("\r\n")) !== -1) {
          const line = buffer.slice(0, index);
          buffer = buffer.slice(index + 2);
          if (inData) {
            if (line === ".") {
              inData = false;
              mails.push(data.join("\r\n"));
              data = [];
              socket.write("250 queued\r\n");
            } else {
              data.push(line.startsWith("..") ? line.slice(1) : line);
            }
            continue;
          }
          const command = line.slice(0, 4).toUpperCase();
          if (command === "EHLO") socket.write("250-sink\r\n250 AUTH PLAIN\r\n");
          else if (command === "AUTH") socket.write("235 ok\r\n");
          else if (command === "DATA") {
            inData = true;
            socket.write("354 go\r\n");
          } else if (command === "QUIT") socket.end("221 bye\r\n");
          else socket.write("250 ok\r\n");
        }
      });
      socket.on("error", () => {});
    });
    server.listen(0, "127.0.0.1", () => resolve(server));
  });

// --- app servers ---------------------------------------------------------------------------
const freePort = () =>
  new Promise((resolve) => {
    const probe = net.createServer();
    probe.listen(0, "127.0.0.1", () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });

const startApp = async (env) => {
  const port = await freePort();
  const child = spawn(NEXT_BIN, ["start", "-p", String(port), "-H", "127.0.0.1"], {
    cwd: ROOT,
    env: { ...process.env, NODE_ENV: "production", TRUSTED_PROXY_HOPS: "1", ...env },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let log = "";
  child.stdout.on("data", (chunk) => (log += chunk));
  child.stderr.on("data", (chunk) => (log += chunk));
  const base = `http://127.0.0.1:${port}`;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      await fetch(`${base}/legal`);
      return { base, child, log: () => log };
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }
  child.kill();
  throw new Error(`next start did not come up:\n${log}`);
};

const SMTP_ENV_KEYS = ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS", "SMTP_FROM", "INQUIRY_TO"];
const withoutSmtp = () =>
  Object.fromEntries(SMTP_ENV_KEYS.map((key) => [key, ""]));

let sink;
let app;
let appWithoutMail;

before(async () => {
  sink = await startSmtpSink();
  app = await startApp({
    SMTP_HOST: "127.0.0.1",
    SMTP_PORT: String(sink.address().port),
    SMTP_USER: "test",
    SMTP_PASS: "test",
    SMTP_FROM: "site@example.org",
    INQUIRY_TO: "inbox@example.org",
  });
  appWithoutMail = await startApp(withoutSmtp());
});

after(() => {
  app?.child.kill();
  appWithoutMail?.child.kill();
  sink?.close();
});

// --- helpers -------------------------------------------------------------------------------
let clientCounter = 0;
// Simulates the address the trusted proxy appends (rightmost X-Forwarded-For entry).
const newClient = () => `203.0.113.${(clientCounter += 1)}`;

const validInquiry = (overrides = {}) => ({
  name: "Test Visitor",
  email: "visitor@example.org",
  phone: "",
  message: "Hello from the security test.",
  topic: "contact",
  consent: true,
  website: "",
  ...overrides,
});

const postInquiry = (server, body, headers = {}) =>
  fetch(`${server.base}/api/inquiries`, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });

const waitForMails = async (count) => {
  for (let attempt = 0; attempt < 50 && mails.length < count; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
};

// --- SEC-3/4/5: security headers and nonce CSP ---------------------------------------------
describe("response headers", () => {
  test("pages send a nonce CSP that changes per request and matches the inline script", async () => {
    const first = await fetch(`${app.base}/`);
    const second = await fetch(`${app.base}/`);
    const csp = first.headers.get("content-security-policy");
    assert.ok(csp, "CSP header missing");
    const nonce = csp.match(/'nonce-([^']+)'/)?.[1];
    const nonce2 = second.headers.get("content-security-policy")?.match(/'nonce-([^']+)'/)?.[1];
    assert.ok(nonce, "no nonce in CSP");
    assert.notEqual(nonce, nonce2, "nonce must differ per request");
    assert.match(csp, /script-src 'self' 'nonce-[^']+' 'strict-dynamic'/);
    assert.doesNotMatch(csp, /script-src[^;]*'unsafe-inline'/);
    assert.doesNotMatch(csp, /'unsafe-eval'/);
    assert.match(csp, /frame-ancestors 'none'/);
    assert.match(csp, /object-src 'none'/);
    assert.match(csp, /form-action 'self'/);
    const html = await first.text();
    const scripts = [...html.matchAll(/<script\b[^>]*>/g)].map((match) => match[0]);
    assert.ok(scripts.length > 0);
    for (const tag of scripts) {
      assert.ok(tag.includes(`nonce="${nonce}"`), `script without the nonce: ${tag.slice(0, 80)}`);
    }
  });

  test("html is served in Armenian by default", async () => {
    const html = await (await fetch(`${app.base}/`)).text();
    assert.match(html, /<html[^>]*\blang="hy"/);
  });

  for (const path of ["/", "/legal", "/api/inquiries"]) {
    test(`static security headers on ${path}`, async () => {
      const response = await fetch(`${app.base}${path}`);
      assert.equal(response.headers.get("x-powered-by"), null);
      assert.equal(response.headers.get("strict-transport-security"), "max-age=31536000");
      assert.equal(response.headers.get("x-content-type-options"), "nosniff");
      assert.equal(response.headers.get("x-frame-options"), "DENY");
      assert.equal(response.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
      assert.match(response.headers.get("permissions-policy") ?? "", /camera=\(\)/);
      assert.equal(response.headers.get("cross-origin-opener-policy"), "same-origin");
    });
  }

  test("API responses get a deny-all CSP", async () => {
    const response = await fetch(`${app.base}/api/inquiries`);
    assert.match(response.headers.get("content-security-policy") ?? "", /default-src 'none'/);
  });
});

// --- SEC-2: inquiries are delivered, validated and protected ---------------------------------
describe("inquiry endpoint", () => {
  test("cross-site requests are refused (Origin)", async () => {
    const response = await postInquiry(app, validInquiry(), {
      origin: "https://attacker.example",
      "x-forwarded-for": newClient(),
    });
    assert.equal(response.status, 403);
  });

  test("cross-site requests are refused (Sec-Fetch-Site)", async () => {
    const response = await postInquiry(app, validInquiry(), {
      "sec-fetch-site": "cross-site",
      "x-forwarded-for": newClient(),
    });
    assert.equal(response.status, 403);
  });

  test("an opaque Origin (sandboxed frame) is refused", async () => {
    const response = await postInquiry(app, validInquiry(), {
      origin: "null",
      "x-forwarded-for": newClient(),
    });
    assert.equal(response.status, 403);
  });

  test("a same-origin inquiry is mailed to the inbox, with header injection neutralised", async () => {
    const before = mails.length;
    const response = await postInquiry(
      app,
      validInquiry({ name: "Eve\r\nBcc: victim@example.org" }),
      { origin: app.base, "sec-fetch-site": "same-origin", "x-forwarded-for": newClient() },
    );
    assert.equal(response.status, 201);
    await waitForMails(before + 1);
    const raw = mails.at(-1);
    assert.ok(raw, "no mail reached the sink");
    const headers = raw.split("\r\n\r\n")[0];
    assert.match(headers, /^To: inbox@example\.org$/m);
    assert.match(headers, /^Reply-To: visitor@example\.org$/m);
    assert.doesNotMatch(headers, /^Bcc:/im, "injected Bcc header reached the mail");
    const subject = headers.match(/^Subject: .*(?:\r\n[ \t].*)*/m)?.[0] ?? "";
    assert.match(subject.replace(/\r\n[ \t]/g, " "), /Eve Bcc: victim@example\.org/);
  });

  test("consent is required (personal data law Art. 9)", async () => {
    const response = await postInquiry(app, validInquiry({ consent: false }), {
      "x-forwarded-for": newClient(),
    });
    assert.equal(response.status, 400);
  });

  test("the honeypot answers 201 but sends no mail", async () => {
    const before = mails.length;
    const response = await postInquiry(app, validInquiry({ website: "https://spam.example" }), {
      "x-forwarded-for": newClient(),
    });
    assert.equal(response.status, 201);
    await new Promise((resolve) => setTimeout(resolve, 500));
    assert.equal(mails.length, before);
  });

  test("without SMTP settings the endpoint says unavailable instead of pretending", async () => {
    const response = await postInquiry(appWithoutMail, validInquiry(), {
      "x-forwarded-for": newClient(),
    });
    assert.equal(response.status, 503);
  });

  test("one client is limited to 5 inquiries per 10 minutes", async () => {
    const client = newClient();
    const statuses = [];
    for (let i = 0; i < 6; i += 1) {
      const response = await postInquiry(app, validInquiry({ consent: false }), {
        "x-forwarded-for": client,
      });
      statuses.push(response.status);
      if (response.status === 429) assert.ok(Number(response.headers.get("retry-after")) > 0);
    }
    assert.deepEqual(statuses, [400, 400, 400, 400, 400, 429]);
  });

  test("rotating spoofed X-Forwarded-For entries does not escape the limit", async () => {
    const realClient = newClient();
    const statuses = [];
    for (let i = 0; i < 6; i += 1) {
      const response = await postInquiry(app, validInquiry({ consent: false }), {
        "x-forwarded-for": `198.51.100.${i + 1}, ${realClient}`,
      });
      statuses.push(response.status);
    }
    assert.equal(statuses.at(-1), 429);
  });

  // Runs last: it uses up the global budget of this server.
  test("a global cap stops floods from many addresses and from unknown addresses", async () => {
    let limitedAt = 0;
    for (let i = 1; i <= 60; i += 1) {
      const response = await postInquiry(app, validInquiry({ consent: false }), {
        "x-forwarded-for": newClient(),
      });
      if (response.status === 429) {
        limitedAt = i;
        break;
      }
      assert.equal(response.status, 400);
    }
    assert.ok(limitedAt > 0, "no global limit within 60 distinct clients");
    // No forwarded address at all (loopback socket): the per-client limit cannot apply,
    // the global cap still does.
    const anonymous = await postInquiry(app, validInquiry({ consent: false }));
    assert.equal(anonymous.status, 429);
  });
});

// --- input handling: SQL injection and malformed values --------------------------------------
describe("catalog input handling", () => {
  const injections = [
    "' OR '1'='1",
    "1' UNION SELECT login,password_hash FROM users -- ",
    "1; DROP TABLE items; --",
    "1' AND (SELECT SLEEP(3)) -- ",
    "%' AND SLEEP(3) AND '%'='",
    "\\'",
    "__proto__",
    "constructor",
  ];
  const get = (path) =>
    fetch(`${app.base}${path}`, { headers: { "x-forwarded-for": newClient() } });

  test("injection payloads never cause a server error, a delay or a full listing", async (t) => {
    const plain = await get("/api/items");
    if (plain.status !== 200) {
      t.skip("catalog database not reachable; start it to run this test");
      return;
    }
    const { total: allItems } = await plain.json();
    for (const payload of injections) {
      for (const param of ["q", "publisher", "category", "grade", "sort", "page", "pageSize"]) {
        const started = performance.now();
        const response = await get(`/api/items?${param}=${encodeURIComponent(payload)}`);
        const body = await response.text();
        assert.ok([200, 400].includes(response.status), `${param}=${payload}: ${response.status}`);
        assert.ok(performance.now() - started < 2000, `${param}=${payload} was slow (time-based injection?)`);
        assert.doesNotMatch(body, /sql|syntax|mysql|maria|ER_/i, `${param}=${payload} leaked a DB error`);
        if (response.status === 200) {
          assert.ok(JSON.parse(body).total < allItems, `${param}=${payload} returned every item`);
        }
      }
      const byId = await get(`/api/items/${encodeURIComponent(payload)}`);
      assert.equal(byId.status, 400);
    }
  });

  test("an unknown sort value is rejected, not passed to ORDER BY", async () => {
    const response = await get("/api/items?sort=Item_name%3BDROP");
    assert.equal(response.status, 400);
  });
});

// --- flood limits ---------------------------------------------------------------------------
describe("flood limits", () => {
  test("one address gets 429 after 600 page requests a minute", async () => {
    const client = newClient();
    const statuses = await Promise.all(
      Array.from({ length: 601 }, () =>
        fetch(`${app.base}/legal`, { headers: { "x-forwarded-for": client } }).then(async (r) => {
          await r.arrayBuffer();
          return r.status;
        }),
      ),
    );
    assert.equal(statuses.filter((status) => status === 429).length, 1);
    // Other visitors are not affected.
    const other = await fetch(`${app.base}/legal`, { headers: { "x-forwarded-for": newClient() } });
    assert.equal(other.status, 200);
  });

  test("requests without a usable client IP share one capped bucket instead of bypassing limits", async () => {
    // Loopback socket, no forwarded address: the API limit is 120/min per client, 1200 shared.
    const statuses = [];
    for (let batch = 0; batch < 13; batch += 1) {
      const results = await Promise.all(
        Array.from({ length: 100 }, () =>
          fetch(`${appWithoutMail.base}/api/categories`).then(async (r) => {
            await r.arrayBuffer();
            return r.status;
          }),
        ),
      );
      statuses.push(...results);
    }
    assert.ok(statuses.includes(429), "no limit for requests without a client IP");
    assert.equal(statuses.filter((status) => status === 429).length, 100);
  });
});
