// Fixed destination; only a sanitized `text` param is forwarded.
// No user input can change the host, number, or path (no open redirect).
const WA_BASE = "https://wa.me/6285123395842";

// Pages Functions responses do not inherit _headers, so the security
// headers the main server sends are repeated here.
export const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "SAMEORIGIN",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "Reporting-Endpoints": 'csp="/csp-report"',
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; " +
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; " +
    "img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' https://cloudflareinsights.com; " +
    "frame-src 'self' blob:; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; report-uri /csp-report",
};

export function waRedirect(request) {
  const url = new URL(request.url);
  let text = url.searchParams.get("text") || "";
  text = text.replace(/\r\n?/g, "\n");
  // Drop control chars and lone surrogates (encodeURIComponent throws on
  // those), then truncate by code point so an emoji pair is never split.
  text = [...text]
    .filter((ch) => {
      const cp = ch.codePointAt(0);
      return (ch === "\n" || ch === "\t" || cp >= 32) && !(cp >= 0xd800 && cp <= 0xdfff);
    })
    .join("");
  text = [...text.trim()].slice(0, 1000).join("").replace(/\u200d+$/, "");
  const location = text ? `${WA_BASE}?text=${encodeURIComponent(text)}` : WA_BASE;
  return new Response(null, {
    status: 302,
    headers: {
      ...SECURITY_HEADERS,
      Location: location,
      // A redirect carrying a message must never be cached/shared.
      "Cache-Control": text ? "no-store" : "public, max-age=3600",
    },
  });
}
