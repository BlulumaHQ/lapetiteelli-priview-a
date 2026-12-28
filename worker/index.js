// Cloudflare Worker for lapetiteelli.com: www redirect, noindex on temporary hosts.
// Build with STATIC=1; unknown URLs open the app (not_found_handling in wrangler.static.jsonc).
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "www.lapetiteelli.com") return Response.redirect("https://lapetiteelli.com" + url.pathname + url.search, 301);
    let res = await env.ASSETS.fetch(request);
    if (/\.(workers|designpreview)\.dev$/.test(url.hostname)) {
      res = new Response(res.body, res);
      res.headers.set("X-Robots-Tag", "noindex, nofollow");
    }
    return res;
  },
};
