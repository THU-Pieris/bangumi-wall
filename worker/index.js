// Cloudflare Worker: CORS proxy for the Bangumi next API (next.bgm.tv/p1).
//
// The upstream API sends no CORS headers, so a static page cannot call it
// directly. This worker forwards one read-only endpoint and adds them.
//
// Requests are always forwarded anonymously (no cookies, no Authorization).
// That is what makes upstream leave NSFW subjects out of the response, so
// never forward credentials here.

const UPSTREAM = 'https://next.bgm.tv'
const ALLOWED_PATH = /^\/p1\/users\/[^/]+\/collections\/subjects$/
const ALLOWED_QUERY = ['subjectType', 'type', 'limit', 'offset']
const CACHE_SECONDS = 300

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Max-Age': '86400',
}

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json; charset=utf-8' },
  })
}

export default {
  async fetch(request) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders })
    }

    if (request.method !== 'GET') {
      return json({ error: 'method not allowed' }, 405)
    }

    const url = new URL(request.url)

    if (!ALLOWED_PATH.test(url.pathname)) {
      return json({ error: 'not found' }, 404)
    }

    const upstreamUrl = new URL(url.pathname, UPSTREAM)
    for (const key of ALLOWED_QUERY) {
      const value = url.searchParams.get(key)
      if (value !== null) upstreamUrl.searchParams.set(key, value)
    }

    let upstream
    try {
      upstream = await fetch(upstreamUrl, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'bangumi-wall-proxy/1.0',
        },
      })
    } catch {
      return json({ error: 'upstream unreachable' }, 502)
    }

    const headers = new Headers(corsHeaders)
    headers.set('Content-Type', upstream.headers.get('Content-Type') ?? 'application/json; charset=utf-8')
    if (upstream.ok) {
      headers.set('Cache-Control', `public, max-age=${CACHE_SECONDS}`)
    }

    return new Response(upstream.body, { status: upstream.status, headers })
  },
}
