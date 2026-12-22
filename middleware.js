// Basic Auth gate for every path (site, data.json, gifs).
// Any username is accepted; the password is checked against its SHA-256 hash.
export const config = { matcher: '/:path*', runtime: 'nodejs' };

const PASSWORD_SHA256 = '3b34c6906f7eece822ea010af5ad778c45f86cfbed167b84e33b9f3f293f98b8';

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export default async function middleware(request) {
  const header = request.headers.get('authorization') || '';
  if (header.startsWith('Basic ')) {
    try {
      const decoded = atob(header.slice(6));
      const password = decoded.slice(decoded.indexOf(':') + 1);
      if ((await sha256Hex(password)) === PASSWORD_SHA256) {
        return; // authorized: continue to the static file
      }
    } catch (_) {
      // malformed header falls through to 401
    }
  }
  return new Response('Password required', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="gif-worldcup", charset="UTF-8"',
      'Cache-Control': 'no-store',
    },
  });
}
