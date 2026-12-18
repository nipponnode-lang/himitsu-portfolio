// Fixed destination; only a sanitized `text` param is forwarded.
// No user input can change the host, number, or path (no open redirect).
const WA_BASE = "https://wa.me/6285123395842";

export function waRedirect(request) {
  const url = new URL(request.url);
  let text = url.searchParams.get("text") || "";
  text = text.replace(/\r\n?/g, "\n");
  text = [...text].filter((ch) => ch === "\n" || ch === "\t" || ch.codePointAt(0) >= 32).join("");
  text = text.trim().slice(0, 1000);
  const location = text ? `${WA_BASE}?text=${encodeURIComponent(text)}` : WA_BASE;
  return new Response(null, {
    status: 302,
    headers: { Location: location, "Cache-Control": "public, max-age=3600" },
  });
}
