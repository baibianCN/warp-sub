// Serves the WARP subscription YAML stored in KV at /<SUB_TOKEN>/warp.yaml
// SUB_TOKEN is a Cloudflare secret; the subscription content lives only in KV.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const expected = `/${env.SUB_TOKEN}/warp.yaml`;
    if (url.pathname !== expected) {
      return new Response('Not Found', { status: 404 });
    }
    const yaml = await env.SUB_KV.get('sub');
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
