// Browsers send Origin on every POST and Sec-Fetch-Site on every request; a page on another site
// can still auto-submit a multipart form here (a CORS "simple request"), so both are checked.
// Requests without either header come from non-browser clients, which CSRF cannot use.
export const isCrossSiteRequest = (headers: Headers): boolean => {
  const fetchSite = headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return true;
  }

  const origin = headers.get("origin");
  if (!origin) {
    return false;
  }
  if (origin === "null") {
    return true;
  }

  const host = headers.get("host");
  try {
    return !host || new URL(origin).host !== host;
  } catch {
    return true;
  }
};

// Header values from users go into email headers: CR/LF would start a new header, and other
// control or format characters (bidi overrides, zero-width) only hide what the text says.
export const toHeaderSafeText = (value: string, maxLength: number): string =>
  value
    .replace(/[\p{Cc}\p{Cf}]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
