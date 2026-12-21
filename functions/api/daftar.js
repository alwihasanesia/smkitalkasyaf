// POST /api/daftar : menerima formulir SPMB dan menyimpannya ke D1 (binding: DB).
// Variabel rahasia opsional: TURNSTILE_SECRET (jika diisi, token Turnstile wajib valid).
const FIELDS = {
  nama: [1, 100, true], jk: [1, 20, true], nisn: [10, 10, true], tmplahir: [1, 60, true], tgllahir: [10, 10, true],
  agama: [1, 20, true], anak: [0, 30, false], alamat: [1, 300, true], hp: [9, 14, true], email: [0, 100, false],
  asal: [1, 100, true], lulus: [1, 20, true], ayah: [1, 100, true], ibu: [1, 100, true], kerja: [0, 100, false],
  hpwali: [9, 14, true], gel: [1, 60, true], kk: [1, 40, true], tinggal: [1, 20, true], info: [0, 60, false],
};
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export async function onRequestPost({ request, env }) {
  let b;
  try { b = await request.json(); } catch { return json({ ok: false, pesan: 'Data tidak terbaca.' }, 400); }
  if (b.website) return json({ ok: true }); // pot madu: bot mengisi kolom tersembunyi

  const row = {};
  for (const [k, [min, max, req]] of Object.entries(FIELDS)) {
    const v = String(b[k] ?? '').trim();
    if ((req && !v) || v.length < (req ? min : 0) || v.length > max) return json({ ok: false, pesan: `Isian "${k}" tidak valid.` }, 400);
    row[k] = v || null;
  }
  if (!/^\d{10}$/.test(row.nisn)) return json({ ok: false, pesan: 'NISN harus 10 angka.' }, 400);
  if (!/^0\d{8,13}$/.test(row.hp) || !/^0\d{8,13}$/.test(row.hpwali)) return json({ ok: false, pesan: 'Nomor HP tidak valid.' }, 400);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(row.tgllahir)) return json({ ok: false, pesan: 'Tanggal lahir tidak valid.' }, 400);
  if (row.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) return json({ ok: false, pesan: 'Surel tidak valid.' }, 400);

  if (env.TURNSTILE_SECRET) {
    const fd = new FormData();
    fd.append('secret', env.TURNSTILE_SECRET);
    fd.append('response', String(b.token || ''));
    const ip = request.headers.get('CF-Connecting-IP'); if (ip) fd.append('remoteip', ip);
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: fd });
    const t = await r.json().catch(() => ({}));
    if (!t.success) return json({ ok: false, pesan: 'Verifikasi anti-spam gagal. Muat ulang halaman lalu coba lagi.' }, 400);
  }

  try {
    const cols = Object.keys(row);
    await env.DB.prepare(`INSERT INTO pendaftar (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`).bind(...cols.map((c) => row[c])).run();
  } catch (e) {
    if (String(e).includes('UNIQUE')) return json({ ok: false, pesan: 'NISN ini sudah terdaftar untuk tahun pelajaran ini. Hubungi panitia bila ada kesalahan.' }, 409);
    return json({ ok: false, pesan: 'Server sedang bermasalah. Gunakan tombol WhatsApp.' }, 500);
  }
  return json({ ok: true });
}
