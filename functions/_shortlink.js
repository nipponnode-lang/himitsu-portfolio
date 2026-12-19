// Short links mirroring REDIRECTS in the main server (server.py), so the
// Cloudflare Pages backup answers the same paths as himitsu.web.id.
import { SECURITY_HEADERS } from "./_wa-redirect.js";

export function shortlink(target) {
  const handler = () =>
    new Response(null, {
      status: 302,
      headers: {
        ...SECURITY_HEADERS,
        Location: target,
        "Cache-Control": "public, max-age=3600",
      },
    });
  return { onRequestGet: handler, onRequestHead: handler };
}
