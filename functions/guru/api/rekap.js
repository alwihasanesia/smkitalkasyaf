// GET  /guru/api/rekap?bulan=YYYY-MM[&format=csv] : rekap presensi seluruh guru (khusus admin)
// POST /guru/api/rekap {email, nama} : mengubah nama tampil guru (khusus admin)
import { emailAccess } from '../../_access.js';
import { rekap, wib, adalahAdmin, emailSekolahValid } from '../../_presensi.js';
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
async function admin(request, env) {
  const e = await emailAccess(request, env);
  return e && emailSekolahValid(e) && adalahAdmin(e, env) ? e.toLowerCase() : null;
}
export async function onRequestGet({ request, env }) {
  if (!(await admin(request, env))) return J({ pesan: 'Khusus admin' }, 403);
  const u = new URL(request.url);
  const r = await rekap(env.DB, u.searchParams.get('bulan') || wib().bulan);
  if (!r) return J({ pesan: 'Bulan tidak valid' }, 400);
  if (u.searchParams.get('format') === 'csv') {
    const esc = (v) => { let s = v == null ? '' : String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    const kol = ['tanggal', 'nama', 'email', 'status', 'masuk', 'pulang', 'ket'];
    const csv = '\ufeff' + [kol.join(','), ...r.detail.map((d) => kol.map((k) => esc(d[k])).join(','))].join('\r\n');
    return new Response(csv, { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="presensi-guru-${r.bulan}.csv"`, 'cache-control': 'no-store' } });
  }
  return J(r);
}
export async function onRequestPost({ request, env }) {
  if (!(await admin(request, env))) return J({ pesan: 'Khusus admin' }, 403);
  const asal = request.headers.get('Origin');
  if (asal && new URL(asal).host !== new URL(request.url).host) return J({ pesan: 'Permintaan ditolak' }, 403);
  let b; try { b = await request.json(); } catch { return J({ pesan: 'Data tidak valid' }, 400); }
  const email = String(b.email || '').toLowerCase(), nama = String(b.nama || '').trim().slice(0, 80);
  if (!emailSekolahValid(email) || nama.length < 2) return J({ pesan: 'Data tidak valid' }, 400);
  await env.DB.prepare('UPDATE guru SET nama = ? WHERE email = ?').bind(nama, email).run();
  return J({ pesan: 'Nama diperbarui' });
}
