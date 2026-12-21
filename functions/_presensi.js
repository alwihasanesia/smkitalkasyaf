// Logika presensi guru. Dipisahkan dari rute supaya bisa diuji tanpa Cloudflare.
const ADMIN_BAWAAN = 'alwi@smkitalkasyaf.my.id';

export function wib(now = new Date()) {
  const t = new Date(now.getTime() + 7 * 3600 * 1000).toISOString();
  return { tanggal: t.slice(0, 10), jam: t.slice(11, 16), bulan: t.slice(0, 7) };
}
export function adalahAdmin(email, env) {
  const daftar = String(env.ADMIN_EMAILS || ADMIN_BAWAAN).toLowerCase().split(',').map((x) => x.trim()).filter(Boolean);
  return daftar.includes(String(email).toLowerCase());
}
export function emailSekolahValid(email) {
  return /^[^@\s]+@smkitalkasyaf\.my\.id$/i.test(email || '');
}
function jarakMeter(a, b, c, d) {
  const R = 6371000, r = (x) => (x * Math.PI) / 180;
  const h = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function namaDariEmail(email) {
  return email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}
export async function pastikanGuru(db, email) {
  await db.prepare('INSERT OR IGNORE INTO guru (email, nama) VALUES (?, ?)').bind(email, namaDariEmail(email)).run();
  return db.prepare('SELECT email, nama, aktif FROM guru WHERE email = ?').bind(email).first();
}
export async function keadaan(db, email, env, now = new Date()) {
  const w = wib(now);
  const guru = await pastikanGuru(db, email);
  const hariIni = await db.prepare('SELECT masuk, pulang, status, ket FROM presensi_guru WHERE email = ? AND tanggal = ?').bind(email, w.tanggal).first();
  const { results } = await db.prepare('SELECT tanggal, masuk, pulang, status, ket FROM presensi_guru WHERE email = ? AND tanggal LIKE ? ORDER BY tanggal DESC').bind(email, w.bulan + '-%').all();
  return {
    saya: { email, nama: guru.nama, admin: adalahAdmin(email, env) },
    sekarang: w,
    batasMasuk: env.JAM_MASUK || '07:15',
    lokasiWajib: !!(env.SEKOLAH_LAT && env.SEKOLAH_LNG),
    hariIni: hariIni || null,
    riwayat: results,
  };
}
// Mengembalikan {status, pesan, ...}; status HTTP dipetakan oleh rute.
export async function catat(db, email, body, env, now = new Date()) {
  const w = wib(now);
  const aksi = String(body.aksi || '');
  const ket = String(body.ket || '').trim().slice(0, 300);
  await pastikanGuru(db, email);
  const ada = await db.prepare('SELECT id, masuk, pulang, status FROM presensi_guru WHERE email = ? AND tanggal = ?').bind(email, w.tanggal).first();

  if (aksi === 'masuk' || aksi === 'pulang') {
    let lat = Number(body.lat), lng = Number(body.lng);
    const adaLokasi = Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && body.lat !== null && body.lat !== '';
    if (env.SEKOLAH_LAT && env.SEKOLAH_LNG) {
      if (!adaLokasi) return { kode: 400, pesan: 'Lokasi diperlukan. Izinkan akses lokasi pada browser, lalu coba lagi.' };
      const radius = Number(env.SEKOLAH_RADIUS) || 200;
      const j = jarakMeter(Number(env.SEKOLAH_LAT), Number(env.SEKOLAH_LNG), lat, lng);
      if (j > radius) return { kode: 403, pesan: `Anda berada sekitar ${Math.round(j)} m dari sekolah. Presensi hanya bisa dilakukan dalam radius ${radius} m.` };
    }
    if (!adaLokasi) { lat = null; lng = null; }
    if (aksi === 'masuk') {
      if (ada) return { kode: 409, pesan: ada.masuk ? `Anda sudah presensi masuk pukul ${ada.masuk}.` : `Hari ini Anda sudah tercatat ${ada.status}.` };
      const status = w.jam > (env.JAM_MASUK || '07:15') ? 'terlambat' : 'hadir';
      await db.prepare('INSERT INTO presensi_guru (email, tanggal, masuk, status, ket, lat, lng) VALUES (?,?,?,?,?,?,?)').bind(email, w.tanggal, w.jam, status, ket || null, lat, lng).run();
      return { kode: 200, pesan: status === 'terlambat' ? `Presensi masuk tercatat pukul ${w.jam} (terlambat).` : `Presensi masuk tercatat pukul ${w.jam}.` };
    }
    if (!ada || !ada.masuk) return { kode: 409, pesan: 'Belum ada presensi masuk hari ini.' };
    if (ada.pulang) return { kode: 409, pesan: `Anda sudah presensi pulang pukul ${ada.pulang}.` };
    await db.prepare('UPDATE presensi_guru SET pulang = ? WHERE id = ?').bind(w.jam, ada.id).run();
    return { kode: 200, pesan: `Presensi pulang tercatat pukul ${w.jam}.` };
  }
  if (aksi === 'izin' || aksi === 'sakit') {
    if (ada) return { kode: 409, pesan: 'Hari ini sudah ada catatan presensi.' };
    if (ket.length < 3) return { kode: 400, pesan: 'Tuliskan keterangan singkat.' };
    await db.prepare('INSERT INTO presensi_guru (email, tanggal, status, ket) VALUES (?,?,?,?)').bind(email, w.tanggal, aksi, ket).run();
    return { kode: 200, pesan: `Tercatat: ${aksi}.` };
  }
  return { kode: 400, pesan: 'Aksi tidak dikenal.' };
}
export async function rekap(db, bulan) {
  if (!/^\d{4}-\d{2}$/.test(bulan)) return null;
  const { results: guru } = await db.prepare('SELECT email, nama FROM guru WHERE aktif = 1 ORDER BY nama').all();
  const { results: baris } = await db.prepare('SELECT email, tanggal, masuk, pulang, status, ket FROM presensi_guru WHERE tanggal LIKE ? ORDER BY tanggal, email').bind(bulan + '-%').all();
  const per = new Map(guru.map((g) => [g.email, { email: g.email, nama: g.nama, hadir: 0, terlambat: 0, izin: 0, sakit: 0 }]));
  for (const b of baris) {
    if (!per.has(b.email)) per.set(b.email, { email: b.email, nama: namaDariEmail(b.email), hadir: 0, terlambat: 0, izin: 0, sakit: 0 });
    per.get(b.email)[b.status]++;
  }
  const nama = new Map([...per].map(([k, v]) => [k, v.nama]));
  return { bulan, ringkasan: [...per.values()], detail: baris.map((b) => ({ ...b, nama: nama.get(b.email) })) };
}
