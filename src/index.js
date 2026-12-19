// Serves WARP subscription files stored in KV.
// /<SUB_TOKEN>/warp.yaml     -> KV key "sub"     (FlClash / Mihomo)
// /<SUB_TOKEN>/warp-ios.yaml -> KV key "sub-ios" (iOS Stash, CN direct split routing)
// /<SUB_TOKEN>/warp-sr.conf  -> KV key "sub-sr"  (iOS Shadowrocket config, CN direct split routing)
// SUB_TOKEN is a Cloudflare secret; subscription contents live only in KV.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const routes = {
      [`/${env.SUB_TOKEN}/warp.yaml`]: { key: 'sub', type: 'text/yaml; charset=utf-8', name: 'warp.yaml' },
      [`/${env.SUB_TOKEN}/warp-ios.yaml`]: { key: 'sub-ios', type: 'text/yaml; charset=utf-8', name: 'warp-ios.yaml' },
      [`/${env.SUB_TOKEN}/warp-sr.conf`]: { key: 'sub-sr', type: 'text/plain; charset=utf-8', name: 'warp-sr.conf' },
    };
    const route = routes[url.pathname];
    if (!route) {
      return new Response('Not Found', { status: 404 });
    }
    const body = await env.SUB_KV.get(route.key);
    if (!body) {
      return new Response('subscription not ready', { status: 503 });
    }
    return new Response(body, {
      headers: {
        'Content-Type': route.type,
        'Cache-Control': 'no-store',
        'Profile-Update-Interval': '24',
        'Content-Disposition': `attachment; filename="${route.name}"`,
      },
    });
  },
};
