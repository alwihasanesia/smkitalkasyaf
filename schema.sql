-- Skema D1 untuk pendaftaran SPMB SMK IT Al-Kasyaf
CREATE TABLE IF NOT EXISTS pendaftar (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  dibuat     TEXT    NOT NULL DEFAULT (datetime('now')),
  tahun      TEXT    NOT NULL DEFAULT '2027/2028',
  nama       TEXT NOT NULL,
  jk         TEXT NOT NULL,
  nisn       TEXT NOT NULL,
  tmplahir   TEXT NOT NULL,
  tgllahir   TEXT NOT NULL,
  agama      TEXT NOT NULL,
  anak       TEXT,
  alamat     TEXT NOT NULL,
  hp         TEXT NOT NULL,
  email      TEXT,
  asal       TEXT NOT NULL,
  lulus      TEXT NOT NULL,
  ayah       TEXT NOT NULL,
  ibu        TEXT NOT NULL,
  kerja      TEXT,
  hpwali     TEXT NOT NULL,
  gel        TEXT NOT NULL,
  kk         TEXT NOT NULL,
  tinggal    TEXT NOT NULL,
  info       TEXT,
  status     TEXT NOT NULL DEFAULT 'baru'
);
CREATE INDEX IF NOT EXISTS idx_pendaftar_dibuat ON pendaftar(dibuat);
CREATE UNIQUE INDEX IF NOT EXISTS idx_pendaftar_nisn_tahun ON pendaftar(nisn, tahun);
