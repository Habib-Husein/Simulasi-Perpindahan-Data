/**
 * config.example.js
 * Salin file ini menjadi config.js dan isi nilai PUBLIK dari proyek Supabase Anda.
 *
 * PENTING — PEMISAHAN KONFIGURASI PUBLIK VS RAHASIA:
 * - SUPABASE_URL dan SUPABASE_ANON_KEY (atau Publishable Key) adalah konfigurasi PUBLIK.
 *   Keduanya aman diletakkan di aplikasi statis GitHub Pages karena seluruh akses data
 *   dibatasi oleh kebijakan Row Level Security (RLS) dan fungsi RPC di server PostgreSQL.
 * - JANGAN PERNAH meletakkan SUPABASE_SERVICE_ROLE_KEY (Secret Key), database password,
 *   atau kata sandi admin di file ini maupun di repositori Git!
 */
window.APP_CONFIG = {
  // Nama kelurahan fiktif pada studi kasus
  KELURAHAN_NAME: "Kelurahan Suka Maju (Simulasi Fiktif)",
  INSTITUTION_CODE: "KSM",

  // Mode operasi:
  // - "supabase"  : Terhubung langsung ke proyek Supabase (untuk GitHub Pages / demo lintas perangkat)
  // - "local-sim" : Terhubung ke server simulasi lokal (untuk pengujian otomatis lokal)
  // - "unconfigured" : Menunggu pengisian SUPABASE_URL & SUPABASE_ANON_KEY oleh pemilik
  MODE: "supabase",

  // Isi dari Supabase Dashboard -> Project Settings -> API
  SUPABASE_URL: "https://GANTI-ID-PROYEK-ANDA.supabase.co",
  SUPABASE_ANON_KEY: "GANTI_DENGAN_PUBLISHABLE_ATAU_ANON_KEY_PUBLIK_ANDA",

  // URL CDN pinned untuk @supabase/supabase-js v2 (hanya dimuat saat MODE === "supabase")
  SUPABASE_CDN_URL: "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm"
};
