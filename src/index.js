// Serves WARP subscription files stored in KV.
// /<SUB_TOKEN>/warp.yaml     -> KV key "sub"     (FlClash / Mihomo)
// /<SUB_TOKEN>/warp-ios.yaml -> KV key "sub-ios" (iOS Stash, CN direct split routing)
// SUB_TOKEN is a Cloudflare secret; subscription contents live only in KV.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const routes = {
      [`/${env.SUB_TOKEN}/warp.yaml`]: 'sub',
      [`/${env.SUB_TOKEN}/warp-ios.yaml`]: 'sub-ios',
    };
    const key = routes[url.pathname];
    if (!key) {
      return new Response('Not Found', { status: 404 });
    }
    const yaml = await env.SUB_KV.get(key);
    if (!yaml) {
      return new Response('subscription not ready', { status: 503 });
    }
    return new Response(yaml, {
      headers: {
        'Content-Type': 'text/yaml; charset=utf-8',
        'Cache-Control': 'no-store',
        'Profile-Update-Interval': '24',
        'Content-Disposition': 'attachment; filename="warp.yaml"',
      },
    });
  },
};
