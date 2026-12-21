(function () {
  var $ = function (id) { return document.getElementById(id); };
  var API = '/guru/api/presensi', S = null, sibuk = false;
  var NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var HARI_PENDEK = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  var BULAN_PENDEK = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var NAMA_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  function tgl(t) { var d = new Date(t + 'T00:00:00Z'); return NAMA_HARI[d.getUTCDay()] + ', ' + d.getUTCDate() + ' ' + NAMA_BULAN[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); }
  function pesan(t, ok) { var p = $('pesan'); p.textContent = t || ''; p.className = 'pesan ' + (ok ? 'ok' : 'err'); }
  function sel(tag, teks, kelas) { var e = document.createElement(tag); e.textContent = teks == null ? '' : teks; if (kelas) e.className = kelas; return e; }
  function gambar(s) {
    S = s;
    $('sapa').textContent = 'Selamat datang, ' + s.saya.nama + '.';
    $('who').textContent = s.saya.email;
    $('tgl').textContent = tgl(s.sekarang.tanggal);
    var h = s.hariIni, st = $('status');
    if (!h) st.textContent = 'Belum presensi. Batas masuk pukul ' + s.batasMasuk + ' WIB.';
    else if (h.masuk && !h.pulang) st.textContent = 'Masuk pukul ' + h.masuk + (h.status === 'terlambat' ? ' (terlambat)' : '') + '. Belum presensi pulang.';
    else if (h.masuk) st.textContent = 'Masuk ' + h.masuk + ', pulang ' + h.pulang + '. Presensi hari ini selesai.';
    else st.textContent = 'Hari ini tercatat: ' + h.status + (h.ket ? ' (' + h.ket + ')' : '') + '.';
    $('b-masuk').disabled = sibuk || !!h;
    $('b-pulang').disabled = sibuk || !(h && h.masuk && !h.pulang);
    $('k-izin').hidden = !!h;
    $('t-rekap').hidden = !s.saya.admin;
    var tb = $('riwayat'); tb.textContent = '';
    s.riwayat.forEach(function (r) {
      var tr = document.createElement('tr');
      var dd = new Date(r.tanggal + 'T00:00:00Z');
      tr.appendChild(sel('td', HARI_PENDEK[dd.getUTCDay()] + ', ' + dd.getUTCDate() + ' ' + BULAN_PENDEK[dd.getUTCMonth()]));
      var td = document.createElement('td'); td.appendChild(sel('span', r.status, 'lencana ' + r.status)); tr.appendChild(td);
      tr.appendChild(sel('td', r.masuk || '-')); tr.appendChild(sel('td', r.pulang || '-'));
      tb.appendChild(tr);
    });
    $('kosong').hidden = s.riwayat.length > 0;
  }
  function jam() { // jam dinding WIB di layar (hanya tampilan; waktu resmi dicatat server)
    var w = new Date(Date.now() + 7 * 3600 * 1000).toISOString();
    $('jam').textContent = w.slice(11, 16);
  }
  function lokasi() {
    return new Promise(function (res) {
      if (!navigator.geolocation) return res({});
      navigator.geolocation.getCurrentPosition(
        function (p) { res({ lat: p.coords.latitude, lng: p.coords.longitude }); },
        function () { res({}); }, { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 });
    });
  }
  function kirim(aksi) {
    if (sibuk) return;
    sibuk = true; $('b-masuk').disabled = $('b-pulang').disabled = true; pesan('Memproses…', true);
    var ambil = (aksi === 'masuk' || aksi === 'pulang') ? lokasi() : Promise.resolve({});
    ambil.then(function (l) {
      var b = { aksi: aksi, ket: $('ket').value }; if (l.lat != null) { b.lat = l.lat; b.lng = l.lng; }
      return fetch(API, { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) });
    }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (x) { sibuk = false; if (x.ok) { gambar(x.d); pesan(x.d.pesan, true); $('ket').value = ''; } else { gambar(S); pesan(x.d.pesan || 'Gagal.', false); } })
      .catch(function () { sibuk = false; if (S) gambar(S); pesan('Tidak dapat terhubung. Periksa internet Anda lalu coba lagi.', false); });
  }
  $('b-masuk').addEventListener('click', function () { kirim('masuk'); });
  $('b-pulang').addEventListener('click', function () { kirim('pulang'); });
  $('b-izin').addEventListener('click', function () { kirim('izin'); });
  $('b-sakit').addEventListener('click', function () { kirim('sakit'); });
  jam(); setInterval(jam, 15000);
  fetch(API, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(gambar)
    .catch(function () { $('sapa').textContent = 'Tidak dapat memuat data. Pastikan Anda masuk dengan akun guru sekolah, lalu muat ulang halaman.'; });
})();
