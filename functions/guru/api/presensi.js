// GET  /guru/api/presensi : keadaan presensi saya hari ini + riwayat bulan ini
// POST /guru/api/presensi : {aksi: masuk|pulang|izin|sakit, ket?, lat?, lng?}
// Dilindungi Cloudflare Access (path /guru*). JWT tetap diverifikasi di sini.
import { emailAccess } from '../../_access.js';
import { keadaan, catat, emailSekolahValid } from '../../_presensi.js';
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
async function siapa(request, env) {
  const e = await emailAccess(request, env);
  return e && emailSekolahValid(e) ? e.toLowerCase() : null;
}
export async function onRequestGet({ request, env }) {
  const email = await siapa(request, env);
  if (!email) return J({ pesan: 'Akses ditolak' }, 403);
  return J(await keadaan(env.DB, email, env));
}
export async function onRequestPost({ request, env }) {
  const email = await siapa(request, env);
  if (!email) return J({ pesan: 'Akses ditolak' }, 403);
  const asal = request.headers.get('Origin');
  if (asal && new URL(asal).host !== new URL(request.url).host) return J({ pesan: 'Permintaan ditolak' }, 403);
  if (!(request.headers.get('content-type') || '').includes('application/json')) return J({ pesan: 'Format tidak didukung' }, 415);
  let body; try { body = await request.json(); } catch { return J({ pesan: 'Data tidak valid' }, 400); }
  const r = await catat(env.DB, email, body, env);
  return J({ pesan: r.pesan, ...(r.kode === 200 ? await keadaan(env.DB, email, env) : {}) }, r.kode);
}
