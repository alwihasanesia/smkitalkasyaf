// Memverifikasi JWT Cloudflare Access (header Cf-Access-Jwt-Assertion).
// Variabel lingkungan: ACCESS_TEAM_DOMAIN (contoh: "namatim.cloudflareaccess.com") dan ACCESS_AUD (Application Audience tag;
// boleh lebih dari satu, dipisah koma, karena tiap aplikasi Access punya AUD sendiri).
const b64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), (c) => c.charCodeAt(0));
const dec = (s) => JSON.parse(new TextDecoder().decode(b64u(s)));

export async function emailAccess(request, env) {
  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token || !env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const head = dec(parts[0]), pay = dec(parts[1]);
    if (head.alg !== 'RS256') return null;
    const aud = Array.isArray(pay.aud) ? pay.aud : [pay.aud];
    const diizinkan = String(env.ACCESS_AUD).split(',').map((x) => x.trim()).filter(Boolean);
    if (!aud.some((a) => diizinkan.includes(a))) return null;
    if (pay.iss !== `https://${env.ACCESS_TEAM_DOMAIN}`) return null;
    if (!pay.exp || pay.exp * 1000 < Date.now()) return null;
    const r = await fetch(`https://${env.ACCESS_TEAM_DOMAIN}/cdn-cgi/access/certs`, { cf: { cacheTtl: 3600, cacheEverything: true } });
    const jwk = (await r.json()).keys.find((k) => k.kid === head.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
    return ok ? (pay.email || 'ok') : null;
  } catch { return null; }
}
