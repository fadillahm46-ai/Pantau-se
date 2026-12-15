# Riwayat & Laporan Audit Menyeluruh Sistem PANTAU SE

**Tanggal Audit:** 15 Desember 2026  
**Cakupan Audit:** Seluruh sistem PANTAU SE (~75.000+ baris kode: 14 file `js/*.js`, `index.html`, `css/glass-theme.css`, `sw.js`, `server.js`, `supabase/functions/send-web-push/index.ts`, `supabase_schema.sql`, serta `supabase/setup_*.sql`).  
**Status Eksekusi:** Selesai diterapkan (Paket 1, Paket 2, dan Paket 3). Wajib hard-refresh browser (`Ctrl+Shift+R`) untuk memuat Service Worker `v1.0.347` serta menjalankan skrip SQL pada Bagian 3.

---

## 1. Ringkasan Kesehatan Sistem Saat Audit

| Dimensi Audit | Status Awal | Temuan Utama |
|---|---|---|
| **Integritas Dasar Kode** | Baik | 1.626 fungsi unik (0 duplikat), 0 broken handler di `index.html`, 0 emoji non-ASCII. Ditemukan 2 `ReferenceError` laten & CRUD Big Crane belum tersinkron ke cloud. |
| **Efisiensi Egress & Kuota Supabase** | Perlu Optimasi Prioritas | Zero base64 ke Supabase & `return=minimal` sudah baik, namun ada amplifikasi Realtime N^2 tiap 25 dtk (`pantau_presence_pong`), cache > 2,6 MB silent-skip, pull penuh tabel besar, & auto-pull P2H/Form SE/Searching kurang hemat. |
| **Keamanan & Akses Role** | Kritis | Reset password tanpa verifikasi + wildcard `ilike`, password plaintext ikut tertarik & tersiar via Broadcast, modal Manpower bisa diakses GL/Section untuk ubah jabatan ke Admin, `escapeJsString` rentan XSS pada `"`, dan `server.js` mengekspos file backend/docs. |
| **Kepatuhan `AGENTS.md` (SQL & Konfirmasi)** | Sebagian | `setup_p2h_siaga.sql` masih mengaktifkan RLS + policy; mode upload `replace_all` belum memakai `openConfirmDeleteModal`. |
| **PWA & Caching** | Menengah | Mismatch query `?v=326`/`?v=327` pada pre-cache `sw.js` (480+ KB miss saat offline). |

---

## 2. Daftar Temuan Lengkap & Lokasi File

### Paket 1 · Efisiensi Supabase, Realtime, Caching, & PWA
1. **Amplifikasi Pesan Realtime N^2 tiap 25 detik**: `js/app-cloud-sync.js:5621-5626` mengirim `pantau_presence_pong` berkala meski Native Presence sudah aktif.
2. **Double Delivery & Kebocoran Kolom `password`**: `js/app-cloud-sync.js:4500-4524` (Broadcast `manpower` ikut mengirim `password`), `js/app-cloud-sync.js:3277` (query `manpower` menarik `password` untuk role non-Admin), `js/app-cloud-sync.js:1630` (upsert `manpower` tanpa `returnCols`), `js/app-cloud-sync.js:3900-3906` (duplikasi `kpi_pengawas*`), dan `js/app-cloud-sync.js:4037` (tab `searching` langsung menarik 14 tabel sebelum user mengetik).
3. **Silent-Skip Cache > 2,6 MB & Grup Lazy Tanpa Cache**: `js/app-cloud-sync.js:3137-3163` melewati simpan cache saat ukuran > 2,6 MB dan grup lazy tidak tersimpan ke IndexedDB.
4. **Query Log Perubahan Roster**: `js/app-cloud-sync.js:5740-5790` menggunakan `select=*`, tanpa cooldown, dan mengunci flag 404 permanen sampai reload.
5. **P2H Siaga**: `js/app-p2h.js:319-334` menimpa `komisioningState` global dengan hanya 4 kolom; `js/app-p2h.js:499-561`, `737-762`, `2300-2304` belum ada in-flight dedup, belum cek WS sehat, dan selalu auto-pull saat boot bagi semua role.
6. **Delta Sync Form SE Non-Admin**: `js/app-form-se.js:925-1035` memakai margin clock skew 30 dtk dan gagal menarik `form_se_items` form baru saat `hasPickupForms === true` / `itemsRows === []`.
7. **Service Worker**: `sw.js:115` belum memakai `{ ignoreSearch: true }` untuk `?v=326`/`?v=327`, dan `googleusercontent.com` belum masuk `BYPASS_HOSTS`.
8. **Edge Function Web Push**: `supabase/functions/send-web-push/index.ts:161-170` auth fail-open jika secret kosong, `262-278` full select `manpower`/`pengajuan_permit`/`doc_notif_log` tanpa filter `nrp` aktif, dan `124-151` belum batching concurrency.

### Paket 2 · Keamanan & Bug Kritis
1. **HTTP Server**: `server.js:49-92, 122` masih bisa mengunduh `supabase/`, `docs/`, `AGENTS.md`, `_perf_bench2.html`, dan `decodeURIComponent` rawan crash `URIError`.
2. **Autentikasi & Reset Password**: `js/app-auth.js:802-958` mengizinkan reset password tanpa verifikasi password lama, wildcard `*` pada `ilike`, tidak cek `res.ok`, dan `localStorage` password override (`58-68, 308`) terus menimpa password baru dari cloud.
3. **Privilege Escalation & Import Manpower**: `js/app-manpower-performa.js:5190-5424` belum ada guard role Admin pada edit Manpower/password/hapus, belum cek duplikat NRP & hapus NRP lama, `replace_all` belum konfirmasi (`5640`), `append` ikut push baris skip (`5701`), dan 2 baris masih memakai em-dash.
4. **Rental BIB & Big Crane**: `js/app-core.js:5339-5379` rawan race condition double INSERT pada edit cepat; `5986-6332` CRUD `big_crane_timeframe` tidak tersimpan ke Supabase/cache; upload HM/UA belum menaikkan `window._pantauDataRev`.
5. **Bulk Delete Table**: `js/app-table-bulk-select.js:360` lempar `ReferenceError: keys is not defined`, `338-395` bulk delete Big Crane / Master Jabatan / Master Perusahaan tidak menghapus di Supabase, dan `746` fallback eksekusi langsung tanpa konfirmasi.
6. **Form SE Dinamis**: `js/app-form-se-types.js:1958-1961` lempar `ReferenceError: prevScrollTop is not defined`, `1020-1029` kunci jawaban bergeser bila ada opsi kosong, `2068` jawaban kosong dianggap benar jika kunci = 0, `1528` `respondent_perusahaan` kosong, dan `1694` input search belum di-escape.
7. **Operasional SE**: `js/app-operasional-se.js:747-815, 1158-1220` mode `replace_all` tanpa konfirmasi & upload Lifting belum dedup/naikkan `_pantauDataRev`.

### Paket 3 · Kepatuhan `AGENTS.md`, SQL, & Polish UI
1. **Roster ALL, Swap, Undo, & Log**: `js/app-roster-info-master.js` — hardening `escapeJsString` (`7617`), escape `item.judul` (`10188`), swap NAMA hanya untuk bulan aktif (tidak merusak histori bulan-bulan lampau), perbaikan fokus Enter input NAMA, validasi akses PIC di `applyRosterUndoRedoAction`, isolasi shortcut `Ctrl+Z` pada tab Roster ALL, pembatasan `replace_all` Roster sesuai sub-menu & izin PIC + konfirmasi, konfirmasi `replace_all` Master & `commitRosterOffEdit`, ganti `window.confirm()`, format periode terbaca (`Des 2026`) di Modal Log, dan perbaikan bug minor komentar/DOM.
2. **Roster Views**: `js/app-roster-views.js:2297-2298` `hasLocalSaved` selalu `true`, `2533-2544` salah routing unit LT/WT ke bay jika lokasi memuat `LS02`/`HAULING & SUPPORT`, dan `4136-4144` search belum filter `allowedDailyFormats`.
3. **KPI Dashboards**: `js/app-kpi-dashboards.js:3363-3514` skala bar SQI (0-5) & label chart tim, konfirmasi untuk `restoreAllHiddenKpiPengawas` & drag-drop, serta cleanup listener drag.
4. **ATR Punishment & Navigasi**: `js/app-atr-punishment.js` null-check `#modal-punish-title`, anti-double-submit, `try/catch`, lookup `editId`, `sanitizeSafeMediaUrl`; `js/app-access-nav.js` ID `pantau-notif-drawer`, hapus auto-pull P2H saat render sidebar GL, dan blokir fallback base64 ke `pushPermitSubmissionToSupabase`.
5. **Skrip SQL (`AGENTS.md`)**: `supabase/setup_p2h_siaga.sql` (ubah ke `DISABLE ROW LEVEL SECURITY` + `GRANT ALL` + `NOTIFY pgrst`), `supabase/setup_web_push.sql` (hapus secret hardcoded + pastikan RLS/GRANT/NOTIFY), `supabase/setup_form_se.sql` (`ALTER TABLE` sebelum index), dan `supabase_schema.sql` (`NOTIFY pgrst, 'reload schema';`).

---

## 3. File SQL yang Wajib Dijalankan Ulang di Supabase SQL Editor
Setelah perbaikan selesai, jalankan file berikut di **Supabase -> SQL Editor**:
1. `supabase/setup_p2h_siaga.sql` (menonaktifkan RLS sesuai standar PANTAU SE, memberi GRANT, dan menyegarkan schema cache)
2. `supabase/setup_form_se.sql` (jika belum dijalankan ulang setelah penambahan kolom `form_se_responses`)
3. `supabase/setup_roster_change_logs.sql` (tabel riwayat perubahan Roster)
4. `supabase/setup_web_push.sql` (pastikan mengganti `<PUSH_WEBHOOK_SECRET>` / placeholder secret sebelum run jika mengaktifkan cron & trigger web push)

---

## 4. Ringkasan File yang Dimodifikasi
- **Hemat Supabase, PWA & Edge Function (Paket 1):** `js/app-cloud-sync.js`, `js/app-p2h.js`, `js/app-form-se.js`, `sw.js` (`v1.0.347`), `supabase/functions/send-web-push/index.ts`
- **Keamanan & Bug Kritis (Paket 2):** `server.js`, `js/app-auth.js`, `js/app-manpower-performa.js`, `js/app-core.js`, `js/app-table-bulk-select.js`, `js/app-form-se-types.js`, `js/app-operasional-se.js`
- **Kepatuhan `AGENTS.md`, SQL, & Polish UI (Paket 3):** `js/app-roster-info-master.js`, `js/app-roster-views.js`, `js/app-kpi-dashboards.js`, `js/app-atr-punishment.js`, `js/app-access-nav.js`, `supabase/setup_p2h_siaga.sql`, `supabase/setup_web_push.sql`, `supabase/setup_form_se.sql`, `supabase_schema.sql`

---

## 5. Checklist Audit Berkala (Bulanan / Setiap Rilis Besar)
- [ ] **Supabase Dashboard -> Usage**: Pantau kuota *Realtime Messages*, *Database Egress*, dan *REST Requests*.
- [ ] **Pengecekan Query & Realtime**: Pastikan tidak ada `select=*` tanpa `limit` pada tabel JSONB besar (`roster_bulanan`, `form_se_items`, `form_se_responses`, `p2h_siaga`) dan kolom `password` tidak pernah dikirim ke client non-Admin atau Broadcast.
- [ ] **Payload Guard Base64**: Verifikasi `sanitizeSupabasePayloadNoPhotos` tetap memblokir 100% `data:image` / base64 sebelum masuk Supabase.
- [ ] **Kepatuhan `AGENTS.md`**: Setiap skrip SQL baru wajib `DISABLE ROW LEVEL SECURITY`, `GRANT ALL`, `ALTER TABLE` sebelum `CREATE INDEX`, `NOTIFY pgrst, 'reload schema';`, serta setiap aksi hapus/reset/hilangkan/pindah wajib memakai modal konfirmasi.
- [ ] **Pemeriksaan Kode & Cache**: Jalankan scan otomatis duplikat fungsi, handler `onclick` di HTML/JS, keseimbangan delimiter JS, dan pastikan `CACHE_VERSION` di `sw.js` dinaikkan setiap deploy.
