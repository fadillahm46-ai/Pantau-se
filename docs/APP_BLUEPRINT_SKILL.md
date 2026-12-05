---
name: pantau-app-blueprint
description: Blueprint arsitektur, tech stack, desain UI Glassmorphism, pola coding, dan checklist build untuk membangun aplikasi web PWA Zero-Build + Supabase Hybrid setara standar PANTAU SE.
---

# APP BLUEPRINT SKILL — Standar Arsitektur & Engineering (Pola PANTAU SE)

Gunakan dokumen ini sebagai **panduan wajib (playbook & rules)** saat membangun aplikasi baru atau mengembangkan modul baru agar konsisten dengan standar arsitektur, performa, keamanan, dan desain UI/UX aplikasi **PANTAU SE**.

---

## 1. Tech Stack Baku

| Lapisan | Teknologi / Library | Catatan Wajib |
|---|---|---|
| **Core Frontend** | HTML5 + Vanilla JS Modular (ES6+) | **Zero-Build** (tanpa Vite/Webpack/React). Langsung jalan di static hosting (GitHub Pages, Netlify, Vercel, Cloudflare Pages). |
| **Styling** | Tailwind CSS (CDN) + `css/glass-theme.css` | Gunakan CSS Custom Properties (`--glass-*`, `--theme-accent-*`) untuk multi-tema. |
| **Tipografi & Ikon** | Google Fonts **Inter** + **FontAwesome 6.5.1** (CDN) | Skala font kompak untuk data density tinggi (`xs` s/d `3xl` dikustom di `tailwind.config`). |
| **Grafik** | **Chart.js 4.4.1** (UMD CDN) | Set `Chart.defaults.animation = false` & pakai render signature agar tidak berkedip/animasi berulang. |
| **Import/Export Excel** | **xlsx-js-style 1.2.0** (CDN) | Mendukung baca `.xlsx` & export `.xlsx` dengan styling warna, lebar kolom, dan header. |
| **PWA & Caching** | `manifest.json` + `sw.js` (Service Worker) | Network-First untuk HTML/JS lokal; Stale-While-Revalidate untuk aset statis; Bypass total API Supabase/GAS. |
| **Database & Realtime** | **Supabase** (PostgreSQL REST API + Native WebSocket) | Tanpa SDK berat jika tidak perlu; gunakan `fetch` REST langsung + `Prefer: return=minimal` agar super ringan & hemat egress. |
| **Push Notification** | **Supabase Edge Function** (Deno + `npm:web-push`) + `pg_net` + `pg_cron` | VAPID Web Push background (Android Chrome & iOS 16.4+ PWA Add to Home Screen). |
| **Media / Foto Storage** | **Google Apps Script (`code.gs`)** + Google Drive + Google Sheet | Semua gambar/foto/eviden masuk Drive via GAS; Supabase **hanya** menyimpan URL/kode teks. |

---

## 2. Struktur Folder Standar

```text
project-root/
├── index.html                          # Shell SPA, CDN, config window.APP_CONFIG, struktur section & modal
├── manifest.json                       # Manifest PWA (display: standalone, icons any + maskable)
├── sw.js                               # Service Worker (CACHE_VERSION + Web Push listener)
├── supabase_schema.sql                 # Skema tabel lengkap + index + RLS + Realtime publication
├── code.gs                             # Google Apps Script untuk upload/hapus media Google Drive
├── css/
│   └── glass-theme.css                 # Sistem 6 tema Glassmorphism + override Dark Glass & Mobile
├── icons/
│   ├── favicon.png
│   ├── icon-192.png / icon-512.png
│   ├── icon-maskable-192.png / icon-maskable-512.png
│   ├── brand-logo-light.png / brand-logo-dark.png
│   └── login-logo-light.png / login-logo-dark.png / login-hero-bg.jpg
├── js/
│   ├── app-core.js                     # State global, helper tanggal/format, navigasi SPA, utilitas utama
│   ├── app-cloud-sync.js               # Bridge Supabase REST, Hard Guard anti-foto, Cache, Realtime, Push Sub
│   ├── app-access-nav.js               # RBAC, navigasi Desktop/Mobile, Global Search, Notifikasi, Profil
│   ├── app-auth.js                     # Login/Logout, manajemen sesi, password
│   ├── app-table-bulk-select.js        # Utilitas checkbox bulk-select & pagination tabel bersama
│   └── app-<domain-module>.js          # Pecah per domain bisnis (maksimal ~200–350 KB/file agar mudah dirawat)
├── supabase/
│   ├── setup_web_push.sql              # Trigger pg_net + Cron pg_cron siap jalankan di SQL Editor
│   └── functions/
│       └── send-web-push/
│           └── index.ts                # Edge Function Web Push (VAPID)
└── docs/
    ├── PRD.md
    └── APP_BLUEPRINT_SKILL.md
```

---

## 3. Standar Desain UI/UX (6-Theme Glassmorphism)

### 3.1 Sistem Multi-Tema
- Terapkan tema sebelum render pertama lewat inline `<script>` di `<head>` (mencegah *flash of wrong theme*) pada `document.documentElement.setAttribute('data-pantau-theme', themeKey)`.
- Sediakan 6 preset tema konsisten: `porcelain-obsidian` (default), `warm-linen`, `emerald-glass`, `cloud-ice`, `obsidian-glass` (*Dark Glass*), dan `soft-pastel`.
- **Wajib uji kontras di `obsidian-glass` (Dark Glass)** untuk setiap komponen baru:
  - Kartu/panel: gunakan `rgba(255, 255, 255, 0.06–0.08)` + border `rgba(255, 255, 255, 0.12–0.16)` + teks `#F2F2F7` / `#EAE9F0`.
  - **Tabel di dalam modal** (`div[id^="modal-"] table`): WAJIB ikut aturan `--glass-row-bg`, `--glass-row-alt-bg`, `--glass-sticky-head-bg` agar baris `bg-white` tidak menjadi putih polos bertabrakan dengan teks putih.
  - **Header modal / kartu profil**: gunakan `var(--glass-hero-grad)` agar ikut berubah warna sesuai tema (jangan hardcode warna hijau/teal solid).

### 3.2 Navigasi Responsif Desktop & Mobile (PWA-Ready)
- **Viewport & Safe Area**: Wajib pakai `viewport-fit=cover, interactive-widget=resizes-content` + `env(safe-area-inset-bottom)` agar aman di notch & home indicator iPhone/Android; tandai mode install via class `is-pwa-standalone`.
- **Desktop**: Sidebar kiri auto-hide/expand dengan **kotak pencarian menu** di bawah logo. Active state sidebar/submenu dikontrol via atribut `data-nav-active="1"` & `data-sub-active="1"` (zero mutasi `classList`).
- **Mobile**:
  - Bottom Dock mengambang (4 tab utama) + **swipe horizontal** antar tab utama (pakai threshold `|dx| > |dy|` & abaikan swipe di dalam kontainer tabel/scroll horizontal agar tidak bentrok).
  - Haptic feedback ringan (`navigator.vibrate(10)`) pada tap navigasi.
  - Menu grup di Profil menggunakan pola **Accordion** (buka 1 grup → otomatis tutup grup lain).
  - Panel laporan/validasi samping menggunakan **slide drawer** yang bisa dibuka/tutup lewat tombol maupun gesture geser.

---

## 4. Pola Coding & Arsitektur Wajib

### 4.1 Performa SPA & Anti-Lag Perpindahan Menu (Wajib)
Agar perpindahan menu tetap instan (`< 16ms`) walau aplikasi memiliki puluhan tabel & grafik:
1. **Zero `classList` Mutation di Sidebar**: Jangan bongkar-pasang banyak class Tailwind saat pindah menu. Strip class default 1x di awal (`data-nav-stripped="1"`), lalu cukup ubah `btn.dataset.navActive = '1'/'0'` & `btn.dataset.subActive = '1'/'0'` yang di-style lewat CSS.
2. **Direct `style.display` Switching**: Pindah antar `.spa-section` menggunakan `style.display` (`setFastSpaSectionVisibility`) tanpa memutasi class pada `<body>` atau `<main>` (mencegah reflow seluruh DOM).
3. **Urutan `scrollTo` Anti Layout-Thrashing**: Panggil `window.scrollTo(0, 0)` **SEBELUM** mengubah `display` section besar agar tidak memicu *forced synchronous layout*.
4. **Deferred / Lazy Render per Section**: Tampilkan kerangka section lebih dulu secara instan, baru jalankan render tabel berat atau lazy-fetch Supabase di frame berikutnya (`requestAnimationFrame` / 1x per section).
5. **Render Signature Cache & Anti-Animasi Berulang**: Matikan `Chart.defaults.animation = false` dan simpan signature parameter/data terakhir (`_lastRenderSig`) agar grafik & tabel berat tidak di-render ulang saat user sekadar pindah halaman lalu kembali.
6. **Anti Nested `backdrop-filter: blur()`**: Pasang `backdrop-filter` hanya pada kontainer utama (sidebar/header/modal), **jangan** di dalam baris tabel atau puluhan tombol item yang ikut di-scroll agar GPU HP tidak drop FPS.
7. **Batas Render DOM (Pagination & Slice Cap)**: Batasi baris DOM aktif (`50` baris/halaman via `renderSharedPaginationBar` & `MAX_RENDER` pada panel alert), gunakan debounce pada pencarian, dan pada edit inline 1 sel cukup update DOM sel tersebut tanpa re-render seluruh tabel.

### 4.2 Keamanan Frontend & Sanitasi XSS
- **WAJIB `escapeHtml()`** pada setiap teks dari input user, Excel, atau database sebelum dimasukkan ke `innerHTML`.
- **WAJIB `escapeJsString()`** pada setiap nilai dinamis yang disisipkan ke atribut inline `onclick="..."`.

### 4.3 Standar Tabel Enterprise & Multi-Export
- **Sticky Header & Sticky Left Columns**: Header `z-20`, kolom kiri `z-10` dengan background adaptif tema agar tidak tembus pandang saat scroll horizontal.
- **Utilitas Bersama**: Gunakan satu mekanisme untuk bulk-select (`app-table-bulk-select.js`), sorting kolom (`toggleGenericTableSort`), pagination (`renderSharedPaginationBar`), dan export Excel berwarna (`xlsx-js-style` + auto width `!cols`).

### 4.4 Autentikasi Permanen & Pemisahan Akun Personal
- Simpan sesi dual-layer (`localStorage` + `IndexedDB` + `navigator.storage.persist()`) agar tidak mudah ter-logout di HP PWA.
- Pisahkan perilaku akun **pure built-in admin** (`admin`) vs **admin berbasis NRP karyawan** pada fitur personal (kalender/profil pribadi hanya auto-tampil untuk akun yang memiliki NRP karyawan).

### 4.5 Pola Sinkronisasi Cloud, Notifikasi, & Kuota
Detail lengkap implementasi Supabase, hemat kuota Egress/Log Ingestion, dan sistem notifikasi End-to-End (Realtime + Web Push VAPID) mengacu pada 2 skill pendamping:
- **[SKILL_SUPABASE.md](SKILL_SUPABASE.md)** — REST helper (`Prefer: return=minimal`), Hard Guard anti-foto, Batching 100 baris, Local Cache + Delta Sync, RLS, & Strategi Hemat Kuota 1 Bulan.
- **[SKILL_NOTIFICATION.md](SKILL_NOTIFICATION.md)** — 3-Layer Notification, Web Push VAPID (`sw.js`), Edge Function `send-web-push`, Trigger `pg_net` & Cron `pg_cron`.

### 4.6 Pola Upload Excel Aman (*Safe Overwrite*)
Setiap fitur upload Excel wajib menyediakan pilihan mode simpan: **Timpa Data Lama (`overwrite`)** dan **Tambah Data Baru Saja (`append`)** (plus `replace_all` jika diperlukan), dengan aturan ketat:
1. **Jangan pernah menimpa kolom manual** (contoh: nilai aktual manual, catatan validasi, link media, password custom) dengan `null` atau `''` dari file Excel.
2. Jika sel di file Excel kosong pada mode `overwrite`, **pertahankan nilai lama (`prev`)** yang sudah ada.
3. Selalu tampilkan **pratinjau tabel** + statistik (valid/diabaikan) + progress bar visual sebelum & saat menyimpan ke Supabase.

### 4.7 Versioning Cache PWA (`sw.js`)
- **WAJIB** menaikkan `CACHE_VERSION` (mis. `'v1.0.189'` → `'v1.0.190'`) setiap kali ada perubahan pada file JS, CSS, atau HTML agar browser/HP pengguna langsung mengambil versi terbaru.

---

## 5. Checklist Build Proyek Baru dari Nol

1. **Inisialisasi Struktur & Aset**:
   - Buat folder `css/`, `js/`, `icons/`, `supabase/functions/`, `docs/`.
   - Siapkan `manifest.json`, ikon PWA (`192`, `512`, `maskable`), dan logo varian Light + Dark.
2. **Setup Shell HTML & Sistem Tema**:
   - Buat `index.html` dengan inline anti-FOUC theme loader, Tailwind CDN, FontAwesome, Chart.js, SheetJS (`xlsx-js-style`).
   - Buat `css/glass-theme.css` lengkap dengan 6 tema (termasuk `obsidian-glass` untuk main, sidebar, modal, dan tabel modal).
3. **Setup Database & Cloud Bridge**:
   - Rancang `supabase_schema.sql` (semua tabel memiliki `updated_at TIMESTAMPTZ`, index kolom filter, dan terdaftar di `supabase_realtime`).
   - Implementasikan `js/app-cloud-sync.js` (REST helper, hard guard anti-base64, local cache, realtime listener).
   - Deploy `code.gs` (Google Apps Script) untuk penyimpanan foto/media ke Google Drive.
4. **Setup Autentikasi, RBAC, & Navigasi**:
   - Implementasikan `app-auth.js` (login, sesi, ganti password) & `app-access-nav.js` (RBAC per role, desktop sidebar + menu search, mobile bottom dock + swipe, global search).
5. **Bangun Modul Bisnis Modular**:
   - Pisahkan setiap domain ke file `js/app-<modul>.js` (jaga ukuran file `< 400 KB` agar mudah diedit & dirawat).
   - Terapkan pagination bersama, bulk-select, safe Excel import/export, dan validasi bisnis.
6. **Aktifkan PWA & Web Push Background**:
   - Konfigurasi `sw.js` (cache strategy + push handler).
   - Generate VAPID keys → masukkan public key ke `app-cloud-sync.js` → deploy Edge Function `send-web-push` → isi Secrets → jalankan `setup_web_push.sql`.
7. **Verifikasi Akhir**:
   - Uji seluruh halaman di tema terang & **Dark Glass (`obsidian-glass`)**.
   - Uji mode Desktop & Mobile (termasuk PWA Add to Home Screen & background push saat aplikasi ditutup).
   - Uji skenario *edit manual → refresh → upload overwrite* untuk memastikan tidak ada data yang hilang.

---

## 6. Do's & Don'ts (Aturan Wajib & Larangan)

### DO's (Wajib Dilakukan)
- **SELALU** naikkan `CACHE_VERSION` di `sw.js` pada setiap release/perubahan kode.
- **SELALU** jaga ukuran setiap file HTML/JS tetap modular (`< 450 KB` per file) agar ringan di editor & alat AI.
- **SELALU** uji kontras warna teks, badge, input, dan tabel modal di tema `obsidian-glass` (Dark Glass).
- **SELALU** pertahankan field input manual saat melakukan *Excel Upload Overwrite*.
- **SELALU** kirim foto/file biner ke Google Drive via GAS (`code.gs`), dan simpan hanya URL/kode teks di Supabase.
- **SELALU** sediakan fallback defensif pada mapper data & fungsi sinkronisasi cloud.
- **SELALU** bungkus data dinamis di `innerHTML` dengan `escapeHtml()` dan parameter inline JS dengan `escapeJsString()`.
- **SELALU** pakai `data-nav-active`/`data-sub-active` + `style.display` + pagination agar perpindahan menu ringan tanpa lag.

### DON'Ts (Dilarang Keras)
- **JANGAN** menumpuk `backdrop-filter: blur()` di dalam baris tabel atau puluhan item sidebar yang di-scroll.
- **JANGAN** merender ribuan baris DOM sekaligus tanpa pagination atau batas `MAX_RENDER`.
- **JANGAN** pernah menyimpan `base64` / `data:image` / `blob:` ke tabel Supabase.
- **JANGAN** pernah menaruh `VAPID_PRIVATE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, atau `PUSH_WEBHOOK_SECRET` di file frontend (`index.html` / `js/*.js`).
- **JANGAN** mengandalkan Realtime WebSocket untuk notifikasi saat aplikasi ditutup — gunakan **Web Push (VAPID + Edge Function + `pg_net`)**.
- **JANGAN** menimpa seluruh objek (`{ ...prev, ...item }`) secara mentah dari Excel jika `item` berisi field kosong (`''` / `null`) yang dapat menghapus data lama.
- **JANGAN** lupa mendaftarkan tabel baru ke `supabase_realtime` publication jika membutuhkan sinkronisasi lintas perangkat secara langsung.
- **JANGAN** membiarkan Chart.js me-render ulang animasi terus-menerus saat pengguna berpindah halaman/tab.
- **DILARANG KERAS** menambahkan emoji di awal, pertengahan, maupun akhiran teks (baik di UI aplikasi, label, notifikasi, komentar kode, maupun respons), **kecuali diminta secara eksplisit oleh pembuat** — gunakan ikon vektor (FontAwesome) untuk elemen visual UI.
