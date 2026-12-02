# Simulasi Migrasi Data Pengajuan Surat Antarvendor di Kelurahan

**Kelompok 4 — Pengantar Ilmu Komputer**  
**Ketua Kelompok:** Habib Husein  
**Studi Kasus Fiktif:** Kelurahan Suka Maju (`KSM`)  
**Rujukan Materi:** Modul 13 *Dampak Sosial & Ketahanan Informasi*, Subbab 4 (*Keberlanjutan Ekologis dan Kedaulatan Digital*), hlm. 9–10.  
**Pertanyaan Studi Kasus (Kelompok 6):** *"Bagaimana pemerintah dapat berpindah vendor sambil menjaga data tetap dapat digunakan dan pelayanan publik tetap berjalan?"*

---

## Status Publikasi & URL

- **URL Aktif (GitHub Pages):** *Belum diterbitkan* — menunggu konfirmasi repositori GitHub dan proyek Supabase gratis khusus versi ini dari pemilik proyek.
- **Contoh URL GitHub Pages (bukan URL aktif):** `https://<username-github>.github.io/<nama-repo>/`
- **Contoh URL Supabase (bukan URL aktif):** `https://<id-proyek-supabase>.supabase.co`
- **Cadangan Presentasi Offline (1 Perangkat):** [offline.html](./offline.html) — berjalan mandiri di satu perangkat tanpa server maupun internet.

---

## Ringkasan Arsitektur & Fitur Utama

Aplikasi dirancang sederhana tanpa *build step* (HTML, CSS, JavaScript ES Modules murni) agar mudah dibaca, diuji, dan dijelaskan saat presentasi:

1. **Satu Tautan Utama untuk Pengunjung (HP) dan Admin (Laptop/Proyektor)** ([index.html](./index.html)):
   - **Pengunjung (HP):** Masuk otomatis menggunakan sesi anonim (`signInAnonymously`), tanpa akun bernama, tanpa kode kelas, dan tanpa isian identitas asli. Nomor pengajuan (`KSM-2026-0001`, dst.) terikat pada `owner_uid = auth.uid()` di kebijakan RLS PostgreSQL.
   - **Admin (Laptop):** Masuk melalui tombol **Panel Admin** dengan email + kata sandi. Hak admin diverifikasi sepenuhnya di sisi server melalui tabel `admin_users` dan fungsi `is_admin()`.
2. **Pemisahan Penyimpanan Sistem A & Sistem B + Standar Terbuka CSV**:
   - Satu basis data PostgreSQL dengan dua himpunan data terpisah: `vendor_a_requests` dan `vendor_b_requests`.
   - Jeda migrasi di sisi server (`MIGRATION_FROZEN`) menahan pengajuan baru dan perubahan status, **sementara pengecekan status surat oleh warga tetap tersedia melalui Sistem A**.
   - Cadangan (*backup*) JSON + checksum SHA-256 wajib disimpan sebelum ekspor CSV.
   - CSV ekspor memakai 7 kolom bisnis terdokumentasi dan menggunakan pseudonim `kode_pemilik` (`PEMILIK-XXXXXXXXXX`) yang dipetakan ulang di server (`owner_aliases`) sehingga **tidak memuat rahasia, token sesi, maupun identitas asli**.
3. **Deteksi Kegagalan Lengkap & Penguncian Peralihan (*Cutover Guard*)**:
   - Mendeteksi perubahan nilai kolom (mis. `status` berbeda walau jumlah baris sama), nomor hilang, nomor tambahan, nomor duplikat, dan file CSV rusak.
   - Menampilkan tabel ketidakcocokan (*Nomor, Jenis Temuan, Kolom, Nilai Sistem A, Nilai Sistem B*), menahan *cutover* di UI maupun server, dan menjaga data asal Sistem A tetap utuh tanpa menggandakan data di B.
   - Menggunakan `SELECT ... FOR UPDATE` agar konsisten saat halaman disegarkan, tombol ditekan dua kali, atau terjadi permintaan berbarengan.
4. **Kendali Penutupan Sesi & Reset Simulasi**:
   - Membedakan tegas **Tutup Pengajuan Baru** (`INTAKE_PAUSED` — cek status tetap berjalan) dari **Hentikan Seluruh Akses Pengunjung** (`PORTAL_SHUTDOWN` — seluruh baca & kirim diblokir RLS pascademo).
   - Menyediakan **Reset Data Simulasi** (konfirmasi `RESET SIMULASI`) yang hanya membersihkan data fiktif proyek ini tanpa menghapus akun admin atau layanan lain.

---

## Struktur Berkas Proyek

```text
.
├── index.html                                 # Antarmuka utama (Loket Pengunjung + Panel Admin)
├── offline.html                               # Cadangan simulasi offline mandiri (1 perangkat)
├── config.example.js                          # Contoh konfigurasi publik (tanpa rahasia)
├── config.js                                  # Konfigurasi aktif antarmuka
├── assets/
│   ├── styles.css                             # Tata letak responsif HP & proyektor
│   └── js/
│       ├── app.js                             # Pengendali UI Loket & Panel Admin
│       ├── csv.js                             # Parser/generator CSV RFC-4180 & pembuat uji gagal
│       ├── reconcile.js                       # Label status & logika rekonsiliasi A vs B
│       ├── supabase-adapter.js                # Adapter produksi Supabase (Auth + RPC)
│       └── http-sim-adapter.js                # Adapter pengujian lokal lintas sesi
├── supabase/
│   ├── 01_schema.sql                          # Skema tabel, sequence, dan constraint
│   ├── 02_rls_and_rpc.sql                     # Kebijakan RLS & seluruh RPC atomik/idempoten
│   ├── 03_create_admin.sql                    # Template penetapan satu akun admin di server
│   └── 04_policy_tests.sql                    # 9 uji kebijakan RLS PostgreSQL (dalam ROLLBACK)
├── scripts/
│   └── local-dev-server.ps1                   # Server uji lokal + emulator kebijakan RLS/RPC
├── tests/
│   └── run-all-tests.ps1                      # 18 uji otomatis Chrome multi-sesi + tangkapan layar
├── bukti-uji/
│   ├── hasil-pengujian.json                   # Hasil uji aktual terstruktur (JSON)
│   ├── tabel-hasil-pengujian.md               # Tabel langkah, harapan, hasil, bukti, status
│   ├── fixtures-csv/                          # Contoh CSV benar, backup JSON, dan CSV uji gagal
│   └── screenshots/                           # 10 tangkapan layar aktual pengujian
├── docs/
│   ├── arsitektur-dan-alur.md                 # Mesin status, arsitektur, dan kamus kolom CSV
│   ├── panduan-deployment-supabase-github.md  # Langkah deployment Supabase + GitHub Pages
│   ├── panduan-penutupan-akses.md             # Panduan pemilik: penutupan akses & reset simulasi
│   └── skenario-demo-dan-tanya-jawab.md       # Skenario presentasi 7 menit & jawaban dosen
└── Laporan-Proyek-PIK-Kelompok4.docx          # Laporan akademis Word lengkap dengan tangkapan layar
```

---

## Perbedaan Konfigurasi Publik vs Kunci Administratif

- **Konfigurasi Publik (`config.js` — boleh di GitHub Pages):** `SUPABASE_URL` dan `SUPABASE_ANON_KEY` (atau *Publishable Key*). Keamanan ditegakkan oleh kebijakan RLS di PostgreSQL, bukan dengan menyembunyikan kunci klien.
- **Kunci Administratif & Rahasia (TIDAK BOLEH di kode/Git/chat):** `SUPABASE_SERVICE_ROLE_KEY` (*Secret Key*), kata sandi database, serta kata sandi akun admin Supabase Auth. Aplikasi ini tidak membutuhkan `service_role` key di sisi klien.

---

## Cara Menjalankan & Menguji di Lokal (Komputer Sendiri)

### 1. Menjalankan Server Uji Lokal (Interaktif)
```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File ".\scripts\local-dev-server.ps1" -Port 8787
```
Lalu buka `http://127.0.0.1:8787/index.html` di browser:
- Tab normal untuk **Loket Pengunjung 1**, jendela *Incognito* untuk **Pengunjung 2**, dan tab `#admin` untuk **Panel Admin** (kredensial uji lokal default hanya untuk localhost: `admin@kelurahan-simulasi.local` / `SimulasiLokal!2026`).

### 2. Menjalankan Seluruh Pengujian Otomatis (18 Kasus Uji + 10 Tangkapan Layar)
```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File ".\tests\run-all-tests.ps1"
```

### 3. Membuka Cadangan Simulasi Offline (1 Perangkat)
Klik ganda [offline.html](./offline.html) langsung dari File Explorer (tanpa perlu server lokal maupun internet). Versi ini secara eksplisit ditandai sebagai simulasi satu perangkat.

---

## Panduan Lanjutan

- **Deployment ke Supabase & GitHub Pages + Uji HP & Laptop:** [docs/panduan-deployment-supabase-github.md](./docs/panduan-deployment-supabase-github.md)
- **Arsitektur, State Machine & Kamus CSV:** [docs/arsitektur-dan-alur.md](./docs/arsitektur-dan-alur.md)
- **Skenario Demonstrasi & Jawaban Pertanyaan Dosen:** [docs/skenario-demo-dan-tanya-jawab.md](./docs/skenario-demo-dan-tanya-jawab.md)
- **Panduan Penutupan Akses Publik (Khusus Pemilik):** [docs/panduan-penutupan-akses.md](./docs/panduan-penutupan-akses.md)
- **Tabel Hasil Pengujian Lokal Aktual:** [bukti-uji/tabel-hasil-pengujian.md](./bukti-uji/tabel-hasil-pengujian.md)
