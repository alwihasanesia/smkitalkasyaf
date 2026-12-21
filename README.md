# Situs SMK IT Al-Kasyaf

Situs statis (HTML, CSS, JavaScript) untuk SMK IT Al-Kasyaf, Kebonpedes, Kabupaten Sukabumi.
Tidak memerlukan proses build: seluruh berkas langsung dilayani oleh GitHub Pages.

## Menerbitkan di GitHub Pages
1. Buat repositori publik, misalnya `smkitalkasyaf`, lalu unggah seluruh isi folder ini.
2. Buka Settings, lalu Pages. Pada Source pilih "Deploy from a branch", branch `main`, folder `/ (root)`.
3. Tunggu satu sampai dua menit. Alamat situs: `https://<akun>.github.io/smkitalkasyaf/`.

Untuk alamat `https://<akun>.github.io/` langsung, beri nama repositori `<akun>.github.io`.
Semua tautan di dalam situs memakai alamat relatif, jadi situs berjalan di kedua bentuk alamat itu.

## Domain sendiri (smkitalkasyaf.my.id)
Berkas `CNAME` sudah berisi `smkitalkasyaf.my.id`. Di pengelola domain, buat rekaman DNS:
- `A` untuk `@` ke `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
- `CNAME` untuk `www` ke `<akun>.github.io`

Lalu di Settings, Pages, isi Custom domain dan centang Enforce HTTPS setelah sertifikat terbit. Jika memakai domain sendiri, alamat `<akun>.github.io/<repositori>/` akan dialihkan ke domain itu.

## Mengubah isi
- Teks: `index.html`
- Tampilan: `assets/css/style.css`
- Perilaku (bola dunia, tab kelas, formulir WhatsApp): `assets/js/main.js`
- Nomor WhatsApp: cari `6285862814767` di `index.html` dan `assets/js/main.js`.

## Sumber data
Alamat, NPSN, izin operasional, sarana: Dapodik sekolah (2026). Visi, misi, dan tujuan: dokumen Visi, Misi, dan Tujuan sekolah.
Program kepesantrenan, program unggulan, PKL, ekstrakurikuler, dan muatan lokal: Kurikulum Satuan Pendidikan SMK IT Al-Kasyaf 2026/2027. Struktur mata pelajaran XI dan XII: struktur kurikulum baru yang berlaku mulai Semester Genap 2026/2027.
Font (Bricolage Grotesque, Source Serif 4, Reem Kufi) berlisensi SIL OFL dan disimpan di `assets/fonts`.
