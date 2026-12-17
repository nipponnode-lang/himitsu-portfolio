// Receives Content-Security-Policy violation reports (report-only mode).
// Logs a compact summary visible in Cloudflare Pages function logs.
export async function onRequestPost({ request }) {
  try {
    const body = await request.text();
    const report = JSON.parse(body);
    const r = report["csp-report"] || report.body || report;
    console.log("CSP report:", JSON.stringify({
      document: r["document-uri"] || r.documentURL,
      directive: r["violated-directive"] || r.effectiveDirective,
      blocked: r["blocked-uri"] || r.blockedURL,
    }));
  } catch (e) {
    console.log("CSP report (unparsed)");
  }
  return new Response(null, { status: 204 });
}
