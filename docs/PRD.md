# Product Requirements Document (PRD) — PANTAU SE

**Nama Produk:** PANTAU SE (*Pusat Administrasi & Navigasi Terpadu Support Equipment*)  
**Platform:** Progressive Web App (PWA) — Desktop & Mobile Web (Android / iOS)  
**Arsitektur:** Zero-Build Modular SPA + Backend Hybrid (Supabase + Google Apps Script / Drive)  
**Versi Referensi Codebase:** `v1.0.189`

---

## 1. Tujuan Aplikasi, Target Pengguna, & Masalah yang Diselesaikan

### 1.1 Tujuan Aplikasi
Menyediakan satu pusat kendali operasional, administrasi, dan komunikasi yang terpadu untuk departemen **Support Equipment (SE)** — mencakup monitoring KPI, dokumen & kepatuhan manpower, utilitas & jam operasi unit (HM/UA), operasional lapangan (Lubetruck/Watertruck & Lifting), penjadwalan roster bulanan/harian, hingga notifikasi real-time langsung ke HP karyawan.

### 1.2 Target Pengguna
1. **Admin SE** (Akun built-in `admin` & karyawan NRP jabatan Administrasi) — Pengelola master data, upload laporan harian/mingguan, verifikasi pengajuan permit, publikasi informasi Beranda, dan pengaturan PIC Roster.
2. **Section Head (SH) & Group Leader (GL / Pengawas)** — Pemantau KPI SE & KPI Pengawas, absensi/ATR anak asuh, performa operasional, serta pengatur settingan Roster harian/bulanan sesuai hak PIC.
3. **Karyawan Lapangan** (Operator Crane, Operator Telehandler, Operator Forklift, Operator Exca & Dozer, Operator LT & WT, Driver Elf, Rigger & Helper Lowboy, Oilman, Washingman) — Penerima informasi Beranda, pemantau jadwal Roster Personal, pengingat masa berlaku dokumen (Permit/MCU/SIMPOL/SIO/LOTOTO/Ketinggian), dan pengaju perpanjangan Permit BIB/TIA langsung dari HP.

### 1.3 Masalah yang Diselesaikan
- **Fragmentasi data Excel & grup chat**: Menggabungkan data Manpower, ATR, Absensi, HM/UA, Komisioning, Operasional, dan Roster ke satu sumber kebenaran (*single source of truth*) yang sinkron lintas perangkat.
- **Keterlambatan perpanjangan dokumen kritis**: Sistem otomatis mendeteksi status *Aktif / Peringatan (Kuning) / Kritis-Expired (Merah)* serta mengirim notifikasi Web Push otomatis pukul 07:00 WITA ke HP karyawan.
- **Kesalahan settingan Roster (unit kosong, kurang MP, atau double settingan)**: Panel *Informasi Settingan* otomatis memvalidasi kuota manpower per shift per hari (termasuk area wajib Oilman seperti `W1, W2, HL, PU, HU, PT, PR, PS, SP, TA`).
- **Keterbatasan kuota & biaya cloud**: Arsitektur hybrid memisahkan data teks/tabel (Supabase) dari foto/eviden berat (Google Drive via GAS) dengan *hard guard* anti-base64 dan sinkronisasi delta hemat egress.

---

## 2. Pembagian Role & Hak Akses (RBAC)

| Role | Cara Login | Hak Akses Utama |
|---|---|---|
| **Admin (Built-in / Pure Admin)** | Username `admin` + password khusus | Full akses seluruh modul, CRUD semua data, Master Data, Atur PIC Roster, Posting Beranda. Pada *Roster Personal*, kalender pribadi tidak langsung tampil (harus cari NRP/nama terlebih dahulu). |
| **Admin (NRP Administrasi)** | NRP karyawan + password | Sama dengan Admin penuh, **plus** tetap menampilkan *Roster Personal* milik NRP sendiri secara langsung saat membuka menu Roster Personal. |
| **Section Head / Group Leader (Pengawas)** | NRP + password | Akses Dashboard KPI SE & KPI Pengawas, Performa, Utilitas, Operasional, Roster (edit sesuai PIC atau kategori), Beranda (baca & komentar), dan Profil pribadi. |
| **Karyawan / Operator / Crew** | NRP + password (default NRP, bisa diubah) | Beranda (hanya postingan sesuai target audiens), Profil pribadi (dokumen & pengajuan Permit BIB/TIA), Roster Personal, dan menu read-only yang diizinkan. |

---

## 3. Daftar Fitur Utama & Alur Pengguna (User Flow)

### 3.1 Beranda (Pusat Informasi)
- **Fitur**: Feed pengumuman berkategori (*Operasional, Safety, HRGA, Umum*), target audiens (*Semua Karyawan* atau multi-pilihan jabatan), lampiran multi-foto (via GAS/Drive), lampiran link, reaksi/like, diskusi komentar dengan pengaturan *chat enabled* & *cooldown* (detik/menit/jam).
- **Alur Pengguna**:
  1. Admin klik **Tambah Informasi Baru** → pilih audiens, judul, deskripsi, foto/link, aturan chat → simpan ke `pusat_informasi`.
  2. Database Trigger Supabase (`trg_pusat_informasi_web_push`) otomatis menembak Edge Function `send-web-push` → notifikasi masuk ke HP karyawan sesuai target audiens walau aplikasi ditutup.
  3. Karyawan tap notifikasi → aplikasi langsung membuka detail informasi di Beranda.

### 3.2 Dashboard
1. **KPI SE** — 4 tab terintegrasi:
   - *Lifting*, *LT / WT*, *UA Weekly*, dan *ATR* (target minimum `98.50%`, rekap mingguan & MTD per perusahaan PPA/BJM/SRJ).
   - Grafik Chart.js tanpa animasi berulang saat berpindah tab/halaman (`Chart.defaults.animation = false` + render signature cache).
2. **KPI Pengawas** — Papan monitoring mingguan **1 SH dan 10 GL** dengan kartu visual, ranking/achievement, dan warna status adaptif.
3. **Dokumen Analisis** — Ringkasan otomatis seluruh dokumen Manpower (Permit BIB/TIA, MCU, LOTOTO, SIMPOL, SIO, Sert. Ketinggian) dan Komisioning Unit (khusus unit `lt_wt` & `lifting`) yang mendekati expired atau sudah expired, lengkap dengan badge peringatan di sidebar.

### 3.3 Data Manpower
1. **Dokumen Manpower** — Tabel induk personil (NRP, Nama, Jabatan, Perusahaan, Domisili, Kontak, Email, Awal MCU, MCU Ulang otomatis +9 bulan, dan masa berlaku dokumen), detail modal adaptif tema, edit inline/modal, upload bukti foto dokumen (GAS), serta Import/Export Excel `.xlsx` berwarna dengan *safe merge* (sel kosong Excel tidak menghapus data manual yang sudah ada).
2. **Pengajuan Permit** — Daftar tracking pengajuan Permit BIB & TIA dari karyawan (status tahap, bukti foto, timestamp, atur link pengajuan via `master_link_dokumen`). Ketika tanggal masa berlaku permit karyawan diperbarui (via edit manual, import Excel, atau sync), baris pengajuan permit tersebut otomatis terhapus (dianggap selesai).

### 3.4 Performa Manpower
1. **Data ATR** — Sub-view *Monitoring*, *ATR Weekly*, *ATR Monthly*, dan *Riwayat Punishment (SP)* beserta upload eviden foto.
2. **Data Absensi Harian** — Upload Excel absensi harian, validasi status & catatan manual (`note` dipertahankan saat overwrite), serta panel samping **Report Absensi** (khusus karyawan abnormal urutan `NC → Izin → Sakit → Telat` A–Z, judul 2 baris center).
3. **Input KPI Pengawas** — Input mingguan untuk SH & GL: SAP, Closing Rate, SQI (angka bebas tanpa batas persen), sedangkan **ATR Individu** dan **ATR Anak Asuh** ditarik & dirata-ratakan otomatis dari **ATR Weekly**.

### 3.5 Utilitas & Operasi Unit
1. **HM & UA**:
   - *HM Daily*: Upload Excel SS6 (`HM Awal SS6`), input manual inline `HM Awal Aktual` (mendukung ekspresi offset `offset+meter` yang menyimpan `hm_tambahan` unit), hitung deviasi otomatis. Upload overwrite hanya memperbarui `HM Awal SS6` dan **tidak menimpa `HM Awal Aktual` manual**.
   - *UA Unit*: Rekap harian + panel samping **Report UA Unit** (Harian Shift 1/2/Target/Dev + Weekly `Week N (dd Mon - dd Mon YYYY)` ACV/Target/Dev, judul 2 baris center).
   - *UA Weekly* & *UA MTD*: Rekap agregasi mingguan (7 hari penuh) & bulanan.
2. **Rental BIB** — Monitoring unit rental & perhitungan tarif/jam.
3. **Time Frame Big Crane** — Pencatatan timeline operasional Big Crane (`MC7001`, `GR501`, dll.).
4. **Data Komisioning Unit** — Masa berlaku Komisioning BIB, TIA, TMA khusus unit kategori **LT/WT** dan **Lifting** (terfilter di tabel, export Excel, dan Dokumen Analisis).

### 3.6 Operasional SE
- **Lubetruck / Watertruck** & **Lifting** — Upload multi-sheet Excel, deduplikasi per `dedupKey`, filter periode, dan sinkronisasi ke Dashboard KPI SE.

### 3.7 Roster SE
1. **Roster ALL** — Grid jadwal bulanan berbasis kategori jabatan (All, Pengawas, Operator Crane, Operator LT/WT, Oilman, Washingman, Rigger & Lowboy, dll.):
   - Filter Bulan, Tahun, dan **Filter Tanggal** (menampilkan 1 kolom tanggal terpilih saja atau seluruh bulan).
   - Drag-and-drop urutan baris, mode blok (drag/Ctrl/Shift copy-paste), penanda unit kustom per tanggal, ringkasan footer Shift 1 & Shift 2.
   - Panel kanan **Informasi Settingan** (validasi real-time *Unit Kosong*, *Kurang MP*, *Double Settingan*, *Belum Settingan*), termasuk 10 area wajib Oilman (`W1, W2, HL, PU, HU, PT, PR, PS, SP, TA`; wajib 2 MP/shift: `W1, W2, HL, PU, PT, TA`; wajib 1 MP/shift: `HU, PR, PS, SP`).
2. **Roster Personal** — Tampilan kalender bulanan interaktif per karyawan.
3. **Roster Daily** — Tampilan settingan operasional harian per Shift 1 (`DWS`) dan Shift 2 (`NWS`); bagian `D. INDUKSI` khusus ditampilkan pada Shift 1.

### 3.8 Master Data, Navigasi, & Mode Mobile
- **Master Data**: Jabatan, Perusahaan, Unit/Komisioning, Kode Roster (warna & arti sistem), Kode SPI, Tanggal Merah, Link Dokumen.
- **Desktop**: Sidebar auto-hide/expand dengan **kotak pencarian menu** di bawah logo `PANTAUSE` (filter menu & submenu real-time).
- **Mobile PWA**: Bottom Dock 4 tab utama (*Beranda, Searching, Roster, Profil*) dengan **swipe kiri/kanan** antar tab, *Global Searching* cepat, kartu **Profil** proporsional (avatar +30%, nama/NRP ringkas tanpa prefix `NRP:`, info kontak rapi), dan menu dropdown **Accordion** (membuka 1 grup otomatis menutup grup lain).

---

## 4. Struktur Halaman, Komponen UI, & Standar Desain

### 4.1 Layout Utama
- **Desktop (`>= 1024px`)**: Fixed Left Glass Sidebar (`#desktop-sidebar`, expandable/auto-hide) + Sticky Top Header + Main SPA Content Canvas (`.spa-section`) + Optional Right Slide Drawer (Informasi Settingan Roster, Report Absensi, Report UA Unit).
- **Mobile (`< 1024px`)**: Sticky Compact Top Header + Full-width Scrollable Content + Fixed Floating Glass Bottom Dock (`#mobile-bottom-nav`).

### 4.2 Sistem Tema (6 Tema Glassmorphism — `css/glass-theme.css`)
Dikontrol melalui atribut `html[data-pantau-theme="..."]` + `body.theme-glass` dengan CSS custom properties (`--glass-*`, `--theme-accent-*`):
1. `porcelain-obsidian` *(Default)* — Bersih, netral, aksen obsidian.
2. `warm-linen` — Hangat, krem linen lembut.
3. `emerald-glass` — Segar, aksen hijau zamrud.
4. `cloud-ice` — Dingin, biru es lembut.
5. `obsidian-glass` (*Dark Glass*) — Mode gelap transparan dengan aksen hijau lime `#B6E682` dan kontras teks tinggi di seluruh tabel, modal, chip, dan badge.
6. `soft-pastel` — Pastel lembut dengan kontras teks gelap.

### 4.3 Komponen Standar
- **Tabel Data**: Header sticky, sorting multi-kolom, bulk-select checkbox (`app-table-bulk-select.js`), pagination bar bersama (`renderSharedPaginationBar`), dan export Excel berwarna (`xlsx-js-style`).
- **Modal**: Overlay `div[id^="modal-"].fixed.inset-0` dengan header adaptif tema, form validasi, dan visual progress bar saat upload ke Supabase (`runWithUploadButtonLoading`).
- **Toast & Notifikasi**: Toast non-blocking (`showToast`) + Drawer Notifikasi + Native Push Notification.

---

## 5. Arsitektur Data, Integrasi Backend/API, & Aturan Bisnis

### 5.1 Arsitektur Penyimpanan Hybrid
1. **Supabase PostgreSQL (30 Tabel — `supabase_schema.sql`)**:
   - *Manpower & Dokumen*: `manpower`, `master_link_dokumen`, `pengajuan_permit`, `doc_notif_log`
   - *Performa & KPI*: `atr_weekly`, `atr_monthly`, `atr_punishment_history`, `absensi_harian`, `kpi_pengawas`, `kpi_pengawas_board`
   - *Unit & Operasional*: `komisioning_unit`, `hm_ua_daily`, `ua_weekly_upload`, `ua_mtd_upload`, `rental_bib`, `big_crane_timeframe`, `operasional_lt_wt`, `operasional_lifting`
   - *Roster*: `roster_bulanan`, `roster_daily_log`, `roster_pic`
   - *Komunikasi & Push*: `pusat_informasi`, `pusat_informasi_komentar`, `push_subscriptions`
   - *Master & Media Registry*: `master_jabatan`, `master_perusahaan`, `master_kode_roster`, `master_kode_spi`, `master_tgl_merah`, `media_registry`
2. **Strategi Hemat Egress Supabase**:
   - *Hard Guard Anti-Foto*: Dilarang keras mengirim `data:image`, `base64`, atau `blob:` ke Supabase.
   - `Prefer: return=minimal` pada operasi write/upsert/patch.
   - Local Snapshot Cache (`localStorage`) + Delta Sync berbasis `updated_at`.
   - Dual-channel Realtime WebSocket (Broadcast + Postgres Changes).
3. **Google Apps Script (`code.gs`) + Google Drive + Google Spreadsheet**:
   - Semua file foto/gambar di-upload ke Google Drive via endpoint `GAS_UPLOAD_URL`, dicatat di Spreadsheet dengan kode unik `PSE-YYYYMMDD-XXXXXX`, dan hanya URL/kode teksnya yang disimpan di Supabase.
4. **Web Push Background (VAPID)**:
   - Client subscribe ke `PushManager` menggunakan `VAPID_PUBLIC_KEY` → simpan ke `push_subscriptions`.
   - `pg_net` trigger (`trg_pusat_informasi_web_push`) & `pg_cron` (07:00 WITA / `0 23 * * *` UTC) memanggil Edge Function `send-web-push` dengan header `x-push-secret`.

### 5.2 Aturan Bisnis Kunci (Business Logic)
- **MCU Otomatis**: Masa berlaku `MCU Ulang` dihitung otomatis **9 bulan** dari `Awal MCU`.
- **Auto-Clear Pengajuan Permit**: Saat tanggal `PERMIT_BIB` atau `PERMIT_TIA` karyawan diperbarui, status pengajuan permit aktifnya otomatis dibersihkan di local state & Supabase.
- **Teks Status Permit PPD**: *"Berkas diterima PPD. Admin akan menginfokan jika permit sudah terbit."* (berlaku untuk BIB & TIA).
- **Safe Overwrite Upload**: Upload Excel dalam mode *Timpa Data Lama* hanya memperbarui kolom dari file Excel dan **wajib mempertahankan data manual** (`hm_aktual` di HM Daily, `note` di Absensi, tanggal/kontak/email/password di Manpower & Komisioning jika sel Excel kosong).
- **Komisioning Unit Scope**: Hanya merekap unit kategori `lt_wt` dan `lifting`.
- **Roster Daily Induksi**: Bagian `D. INDUKSI` hanya tampil pada Shift 1 (`DWS`), tidak tampil pada Shift 2 (`NWS`).
- **Validasi Kuota Oilman**: 10 area wajib (`W1, W2, HL, PU, HU, PT, PR, PS, SP, TA`); wajib minimal **2 MP/shift** untuk `W1, W2, HL, PU, PT, TA`, dan minimal **1 MP/shift** untuk `HU, PR, PS, SP`.
- **Frekuensi Pengingat Dokumen (07:00 WITA)**:
  - Permit BIB & TIA (memiliki link pengajuan): diingatkan setiap jeda 1 hari sampai selesai mengajukan (`step >= 3`).
  - Dokumen lain (MCU, LOTOTO, SIMPOL, SIO, Sert. Ketinggian): diingatkan 1x saat mulai kuning, lalu 1x lagi saat sisa ≤ 10 hari.
