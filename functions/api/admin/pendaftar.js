// GET /api/admin/pendaftar : daftar pendaftar (JSON, atau CSV dengan ?format=csv).
// Dilindungi Cloudflare Access pada path /admin/* dan /api/admin/*. JWT diverifikasi di sini sehingga hostname pages.dev pun aman.
import { emailAccess } from '../../_access.js';
const COLS = ['id','dibuat','nama','jk','nisn','tmplahir','tgllahir','agama','anak','alamat','hp','email','asal','lulus','ayah','ibu','kerja','hpwali','gel','kk','tinggal','info','status'];
export async function onRequestGet({ request, env }) {
  const surel = await emailAccess(request, env); // memverifikasi tanda tangan JWT Access, bukan sekadar header
  if (!surel) return new Response('Akses ditolak', { status: 403 });
  const { results } = await env.DB.prepare(`SELECT ${COLS.join(',')} FROM pendaftar ORDER BY id DESC LIMIT 2000`).all();
  if (new URL(request.url).searchParams.get('format') === 'csv') {
    const esc = (v) => { let s = v == null ? '' : String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    const csv = '\ufeff' + [COLS.join(','), ...results.map((r) => COLS.map((c) => esc(r[c])).join(','))].join('\r\n');
    return new Response(csv, { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="pendaftar-spmb.csv"', 'cache-control': 'no-store' } });
  }
  return new Response(JSON.stringify(results), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
}
