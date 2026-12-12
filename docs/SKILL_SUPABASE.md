---
name: supabase-engineering-skill
description: Standar implementasi Supabase (REST API, CRUD hemat egress, Realtime WebSocket, Auth/RBAC, Storage Hybrid, RLS, & Optimasi Kuota Free Tier) berdasarkan arsitektur produksi PANTAU SE.
---

# SKILL SUPABASE — Playbook & Rules Produksi (Target Aman Kuota 1 Bulan)

Gunakan skill ini sebagai **aturan wajib** setiap kali membangun atau mengintegrasikan **Supabase** pada aplikasi web/PWA baru. Seluruh pola diambil langsung dari implementasi produksi **PANTAU SE** (`js/app-cloud-sync.js`, `js/app-auth.js`, `supabase_schema.sql`) dan disempurnakan dengan aturan keras penghematan **Egress** & **Log Ingestion**.

> Untuk arsitektur **Notifikasi End-to-End** (Realtime Listener, Web Push VAPID, Service Worker, Edge Function, & Trigger `pg_net`/`pg_cron`), lihat dokumen pendamping: **[SKILL_NOTIFICATION.md](SKILL_NOTIFICATION.md)**.

---

## 1. Setup & Konfigurasi Client

### 1.1 Pendekatan Client (Zero-Build REST + Native WebSocket)
Aplikasi ini **tidak memuat SDK `@supabase/supabase-js` di frontend** agar bundle tetap ringan (zero-build) dan kontrol header HTTP/egress 100% eksplisit.
- **Frontend**: `fetch()` langsung ke PostgREST (`/rest/v1/<table>`) + `new WebSocket()` langsung ke Phoenix Realtime (`/realtime/v1/websocket`).
- **Backend / Edge Function (Deno)**: Menggunakan `https://esm.sh/@supabase/supabase-js@2.45.4` + `npm:web-push@3.6.7`.

### 1.2 Struktur Konfigurasi (`index.html` + `js/app-cloud-sync.js`)
```javascript
// 1) Inisialisasi di index.html (sebelum script modul)
window.APP_CONFIG = {
    SUPABASE_URL: 'https://<PROJECT_REF>.supabase.co',
    SUPABASE_ANON_KEY: '<SUPABASE_ANON_KEY>',
    GAS_UPLOAD_URL: 'https://script.google.com/macros/s/<DEPLOY_ID>/exec',
    GAS_API_TOKEN: '',
    VAPID_PUBLIC_KEY: '<VAPID_PUBLIC_KEY_BASE64URL>'
};

// 2) Getter terpusat di js/app-cloud-sync.js
function getAppConfig() {
    const winCfg = (typeof window !== 'undefined' && window.APP_CONFIG) ? window.APP_CONFIG : {};
    return {
        SUPABASE_URL: String(winCfg.SUPABASE_URL || '').trim().replace(/\/+$/, ''),
        SUPABASE_ANON_KEY: String(winCfg.SUPABASE_ANON_KEY || '').trim(),
        GAS_UPLOAD_URL: String(winCfg.GAS_UPLOAD_URL || '').trim(),
        GAS_API_TOKEN: String(winCfg.GAS_API_TOKEN || '').trim(),
        VAPID_PUBLIC_KEY: String(winCfg.VAPID_PUBLIC_KEY || '').trim()
    };
}
```

### 1.3 Daftar Environment Variables / Secrets Wajib
| Lokasi | Variabel | Fungsi |
|---|---|---|
| **Frontend** (`window.APP_CONFIG`) | `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `VAPID_PUBLIC_KEY`, `GAS_UPLOAD_URL` | Koneksi publik REST/Realtime, registrasi Push HP, & upload media Drive. |
| **Supabase Edge Function Secrets** | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `PUSH_WEBHOOK_SECRET` | **Rahasia server-side** (DILARANG keras ditaruh di frontend!). |

---

## 2. Pola Query & CRUD (Hemat Egress & Anti-Error)

### 2.1 Header Standar & Hard Guard Anti-Foto
```javascript
function buildSupabaseHeaders(extra = {}) {
    const cfg = getAppConfig();
    return {
        apikey: cfg.SUPABASE_ANON_KEY,
        Authorization: `Bearer ${cfg.SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        ...extra
    };
}

// WAJIB dijalankan sebelum setiap POST/UPSERT/PATCH
function isForbiddenInlineMediaString(val) {
    if (typeof val !== 'string') return false;
    const s = val.trim();
    return /^data:(?:image|audio|video|application\/octet-stream|application\/pdf)/i.test(s)
        || /^data:[^;]{0,60};base64,/i.test(s)
        || /^blob:/i.test(s);
}
```

### 2.2 SELECT (Kolom Spesifik + Auto-Pagination > 1.000 Baris)
Supabase PostgREST membatasi maksimal **1.000 baris per HTTP GET**.
```javascript
async function supabaseSelect(table, query) {
    const cfg = getAppConfig();
    const baseUrl = `${cfg.SUPABASE_URL}/rest/v1/${encodeURIComponent(table)}`;
    // WAJIB kirim kolom spesifik: mis. 'select=id,nrp,nama,updated_at&limit=500'
    const res = await fetch(`${baseUrl}?${query}`, {
        method: 'GET',
        headers: buildSupabaseHeaders()
    });
    if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(`Supabase SELECT ${table} gagal (${res.status}): ${errText}`);
    }
    return res.json();
}
```
> Jika dataset butuh `> 1.000` baris (mis. riwayat operasional), lakukan loop `offset` per `1000` baris dan berhenti segera saat `batch.length < chunkLimit`.

### 2.3 UPSERT / INSERT (Default `Prefer: return=minimal`)
Menghemat egress **50%–90%** karena server tidak mengirim balik seluruh payload yang baru ditulis.
```javascript
async function supabaseUpsert(table, rows, onConflict = '', options = {}) {
    const rawList = Array.isArray(rows) ? rows : [rows];
    if (!rawList.length) return [];
    const safePayload = sanitizeSupabasePayloadNoPhotos(rawList, table);
    const returnData = Boolean(options.returnData);
    const returnCols = (returnData && options.returnCols) ? String(options.returnCols).trim() : '';

    const qsParts = [];
    if (onConflict) qsParts.push(`on_conflict=${encodeURIComponent(onConflict)}`);
    if (returnCols) qsParts.push(`select=${encodeURIComponent(returnCols)}`);
    const qs = qsParts.length ? `?${qsParts.join('&')}` : '';

    const prefer = onConflict
        ? `resolution=merge-duplicates,return=${returnData ? 'representation' : 'minimal'}`
        : `return=${returnData ? 'representation' : 'minimal'}`;

    const cfg = getAppConfig();
    const res = await fetch(`${cfg.SUPABASE_URL}/rest/v1/${encodeURIComponent(table)}${qs}`, {
        method: 'POST',
        headers: buildSupabaseHeaders({ Prefer: prefer }),
        body: JSON.stringify(safePayload),
        keepalive: Boolean(options.keepalive && JSON.stringify(safePayload).length < 60000)
    });
    if (!res.ok) throw new Error(`Supabase UPSERT ${table} gagal (${res.status}): ${await res.text().catch(() => '')}`);
    return (!returnData || res.status === 204) ? true : res.json().catch(() => true);
}
```

### 2.4 PATCH & DELETE
```javascript
// PATCH sebagian kolom (hemat payload)
async function supabasePatch(table, filterQuery, patchObj, options = {}) {
    const safePatch = sanitizeSupabasePayloadNoPhotos(patchObj, table);
    const cfg = getAppConfig();
    const res = await fetch(`${cfg.SUPABASE_URL}/rest/v1/${encodeURIComponent(table)}?${filterQuery}`, {
        method: 'PATCH',
        headers: buildSupabaseHeaders({ Prefer: options.returnData ? 'return=representation' : 'return=minimal' }),
        body: JSON.stringify(safePatch)
    });
    if (!res.ok) throw new Error(`Supabase PATCH ${table} gagal (${res.status})`);
    return options.returnData ? res.json().catch(() => true) : true;
}

// DELETE berdasarkan filter eksplisit (WAJIB ada filterQuery!)
async function supabaseDelete(table, filterQuery) {
    if (!filterQuery) throw new Error('DELETE ditolak: filterQuery wajib diisi.');
    const cfg = getAppConfig();
    const res = await fetch(`${cfg.SUPABASE_URL}/rest/v1/${encodeURIComponent(table)}?${filterQuery}`, {
        method: 'DELETE',
        headers: buildSupabaseHeaders({ Prefer: 'return=minimal' })
    });
    if (!res.ok) throw new Error(`Supabase DELETE ${table} gagal (${res.status})`);
    return true;
}
```

### 2.5 Pola Loading, Batching, & Error Handling
- **Batching**: Untuk upload massal (Excel), kirim dalam batch **100 baris per request** (`for (let i = 0; i < payload.length; i += 100)`) + deduplikasi key sebelum kirim (`dedupSupabaseRowsByKey`).
- **Loading UI**: Bungkus proses upload/simpan dengan wrapper visual progress (`runWithUploadButtonLoading`) agar tombol otomatis `disabled` (mencegah double-submit).
- **Error Handling**: Bungkus setiap operasi cloud dengan `try/catch`, catat `console.warn`, kembalikan `null` jika gagal, dan beri umpan balik jelas ke user via `showToast(..., 'error')` atau `alert` jika data kritis gagal tersimpan.

---

## 3. Autentikasi & Role / Akses (RBAC)

### 3.1 Pola di PANTAU SE (`js/app-auth.js` & `js/app-access-nav.js`)
- **Custom Permanent Auth (Tanpa Supabase Auth)**: Login memakai akun `admin` built-in atau `NRP + Password` dari tabel `public.manpower`.
- **Dual-Layer Session Persistence**: Sesi disimpan di `localStorage` + `IndexedDB` (`PantauSE_AuthDB`) + `navigator.storage.persist()` agar tidak mudah terhapus di HP PWA.
- **Proteksi UI & Role**:
  - Role dinormalisasi (`admin`, `section`, `gl`, `karyawan`) untuk menentukan menu yang tampil, hak edit (mis. PIC Roster), dan lazy-load tabel yang hanya relevan dengan role tersebut.
  - **Catatan Penting**: Jika aplikasi baru membutuhkan keamanan tingkat tinggi per user langsung di database, gunakan **Supabase Auth (`auth.users`)** + **RLS berbasis `auth.uid()` / JWT claims** (lihat Bagian 6).

---

## 4. Sistem Notifikasi (End-to-End)

Ringkasan 3 jalur notifikasi yang berjalan bersamaan di aplikasi ini:
1. **In-App Toast & Notification Drawer**: Umpan balik instan aksi user + daftar notifikasi dokumen & Beranda.
2. **Foreground Realtime (WebSocket)**: 1 koneksi WebSocket gabungan (*Broadcast* `<100ms` + *Postgres Changes WAL*) dengan heartbeat 25 detik, zombie-socket watchdog, reconnect exponential backoff, dan auto-pause saat tab ditutup/hidden.
3. **Background Web Push (HP Tertutup / Layar Terkunci)**: `PushManager` (VAPID) → tabel `push_subscriptions` → Database Trigger `pg_net` & Cron `pg_cron` (07:00 WITA) → Supabase Edge Function `send-web-push` → `sw.js` (`push` & `notificationclick`).

> Baca panduan lengkap, skema SQL, kode Edge Function, dan checklist Android/iOS di **[SKILL_NOTIFICATION.md](SKILL_NOTIFICATION.md)**.

---

## 5. Fitur Khusus: Hybrid Storage (GAS + Google Drive) & Edge Functions

### 5.1 Pola Penyimpanan Foto/File (Zero Supabase Storage Egress)
Untuk menghindari pembengkakan Storage & Egress Supabase:
1. Kompresi gambar di client (canvas resize/JPEG quality) sebelum upload.
2. Kirim ke endpoint **Google Apps Script (`code.gs`)** (`action: 'upload'`).
3. GAS menyimpan file ke Google Drive, mencatat di Google Spreadsheet, dan mengembalikan `{ mediaCode: 'PSE-...', url: 'https://...', fileId }`.
4. Simpan **hanya metadata URL & `mediaCode`** ke Supabase (`media_registry` & kolom `photo_url` / `media_links`), dilindungi constraint SQL:
   ```sql
   CHECK (photo_url NOT ILIKE 'data:%' AND photo_url NOT ILIKE 'blob:%') NOT VALID
   ```

### 5.2 Edge Function (`supabase/functions/send-web-push/index.ts`)
- Runtime Deno + `Deno.serve()`.
- Proteksi akses via header rahasia `x-push-secret` dibandingkan dengan `Deno.env.get('PUSH_WEBHOOK_SECRET')`.
- Set **Verify JWT = OFF** di Dashboard Supabase bila dipanggil dari `pg_net` Database Trigger / `pg_cron`.

---

## 6. Standar Skema & Keamanan (RLS)

### 6.1 Konvensi Penamaan Tabel & Kolom
- Nama tabel & kolom: `snake_case` (`hm_ua_daily`, `pusat_informasi`, `push_subscriptions`).
- **Kolom Wajib di Setiap Tabel**:
  - `id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY`
  - Key unik bisnis (`record_key TEXT NOT NULL UNIQUE`, `nrp`, `sub_key`, atau `endpoint`) untuk mendukung `UPSERT ... ON CONFLICT`.
  - `created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`
  - `updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()` + trigger `BEFORE UPDATE` (`set_updated_at()`) untuk **Delta Sync**!
- **Index Wajib**: Buat index pada kolom filter utama (`tanggal`, `nrp`, `updated_at DESC`).
- **Realtime Publication**: Setiap tabel yang butuh sinkronisasi live wajib `REPLICA IDENTITY FULL` dan masuk `supabase_realtime`.

### 6.2 Checklist Row Level Security (RLS) untuk Proyek Baru
> *Catatan Audit*: PANTAU SE menonaktifkan RLS (`DISABLE ROW LEVEL SECURITY`) karena menggunakan custom auth NRP non-JWT di jaringan internal. **Untuk proyek baru yang memakai Supabase Auth atau terbuka ke publik, WAJIB aktifkan RLS:**
- [ ] `ALTER TABLE public.<tabel> ENABLE ROW LEVEL SECURITY;`
- [ ] Pisahkan policy `SELECT`, `INSERT`, `UPDATE`, `DELETE` secara eksplisit (hindari `USING (true)` untuk operasi tulis publik).
- [ ] Untuk tabel **notifikasi / `push_subscriptions`**: user hanya boleh `SELECT/INSERT/UPDATE/DELETE` baris miliknya (`auth.uid() = user_id`), sedangkan Edge Function memakai `SUPABASE_SERVICE_ROLE_KEY` (bypass RLS secara aman di server).
- [ ] Tambahkan `CHECK` constraint anti-base64 pada semua kolom URL/JSON media.

---

## 7. Strategi Hemat Kuota (Egress & Log Ingestion — Target Aman 1 Bulan)

### 7.1 Hasil Audit Pola Codebase Saat Ini
- **Sudah Sangat Hemat**: `Prefer: return=minimal` default, Hard Guard anti-foto/base64, Local Snapshot Cache (`localStorage`), Delta Sync (`updated_at > watermark`), 1 koneksi WebSocket tunggal, dan auto-disconnect saat `pagehide`/`hidden`.
- **Titik yang Harus Diperketat di Proyek Baru**:
  - Hindari default parameter `query = 'select=*'` di helper `supabaseSelect` — paksa pemanggil selalu menulis daftar kolom eksplisit.
  - Hindari fallback polling agresif saat WebSocket putus; gunakan backoff panjang (`>= 60 detik`) dan stop otomatis saat tab `document.hidden`.

### 7.2 Hard Rules Hemat Egress
1. **DILARANG `select=*`**: Selalu sebutkan kolom spesifik (`select=id,nrp,nama,status,updated_at`) via konstanta `SELECT_COLS` per tabel.
2. **WAJIB Pagination / `.limit()`**: Jangan pernah tarik seluruh tabel histori tanpa batas; gunakan `limit` + `offset` atau filter tanggal/bulan aktif.
3. **WAJIB Local Cache + Delta Sync**: Simpan data master & snapshot di `localStorage`/state; saat boot muat dari cache instan lalu fetch **hanya baris dengan `updated_at > lastWatermark`**.
4. **Update State Lokal, Jangan Re-Fetch Tabel**: Saat 1 baris ditambah/diubah/dihapus, update array/map di memori + cache lokal langsung — **dilarang** memanggil ulang `SELECT` seluruh tabel.
5. **Kompresi & Pisahkan Media**: Kompresi foto di client (max 1280px, JPEG 0.75) dan simpan file biner di Google Drive (GAS) atau bucket terpisah dengan cache-control panjang — jangan pernah taruh base64 di database.
6. **Gunakan `Prefer: return=minimal`**: Pada semua `INSERT`, `UPSERT`, `PATCH`, `DELETE` (kecuali benar-benar butuh `id` baru, dan tetap batasi `returnCols: 'id'`).

### 7.3 Hard Rules Hemat Log Ingestion
1. **DILARANG Polling Interval Pendek**: Haram menggunakan `setInterval` fetch ke Supabase (mis. tiap 5–15 detik). Gunakan **1 koneksi Realtime WebSocket** atau catch-up hanya saat event `visibilitychange`/`online`.
2. **WAJIB Debounce Pencarian & Filter**: Minimal `250ms–400ms` untuk pencarian ke server (lebih baik filter di memori lokal jika dataset sudah di-cache).
3. **WAJIB Batch Write**: Gabungkan 100 baris dalam 1 request `UPSERT` (bukan loop 100 request satu per satu yang membanjiri API logs).
4. **Realtime Spesifik & Cleanup**: Gunakan 1 channel/socket bersama, pasang filter event/tabel seperlunya, dan **wajib `unsubscribe` / `close()`** saat halaman unmount atau `document.hidden`.
5. **Efisiensi Edge Function & Auth**: Panggil Edge Function hanya pada event penting (mis. trigger INSERT pengumuman / cron 1x sehari), jangan dipanggil di loop client; hindari refresh token auth berulang yang tidak perlu.

---

## 8. Aturan Wajib (Rules untuk AI)

### DO's (Wajib Dipatuhi AI)
- **SELALU (Khusus Proyek PANTAU SE)** nonaktifkan RLS pada setiap tabel baru dengan `ALTER TABLE public.<nama_tabel> DISABLE ROW LEVEL SECURITY;` serta berikan `GRANT ALL PRIVILEGES ON TABLE public.<nama_tabel> TO anon, authenticated, service_role;` agar status tabel **UNRESTRICTED** (konsisten dengan `supabase_schema.sql` dan `AGENTS.md`).
- **SELALU** letakkan `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` sebelum `CREATE INDEX` dan tutup script migrasi dengan `NOTIFY pgrst, 'reload schema';`.
- **SELALU** tentukan kolom eksplisit di setiap query `SELECT` (`select=col1,col2,...`).
- **SELALU** gunakan `Prefer: return=minimal` pada write/upsert/patch/delete.
- **SELALU** sediakan `updated_at` + trigger `set_updated_at()` dan index pada setiap tabel baru.
- **SELALU** kirim operasi massal dalam batch (50–100 baris) + deduplikasi key.
- **SELALU** gunakan normalisasi parameter defensif di fungsi `push*ToSupabase` (tangani objek maupun tuple).
- **SELALU** tutup/unsubscribe koneksi Realtime saat tab tersembunyi atau keluar halaman.

### DON'Ts (Dilarang Keras untuk AI)
- **JANGAN (Khusus Proyek PANTAU SE)** mengaktifkan `ENABLE ROW LEVEL SECURITY` atau membuat `CREATE POLICY` pada tabel baru di PANTAU SE kecuali user meminta secara eksplisit.
- **JANGAN** menulis `select=*` pada query produksi.
- **JANGAN** menyimpan `base64`, `data:image`, atau `blob:` ke kolom Supabase.
- **JANGAN** menaruh `SUPABASE_SERVICE_ROLE_KEY`, `VAPID_PRIVATE_KEY`, atau `PUSH_WEBHOOK_SECRET` di kode frontend.
- **JANGAN** membuat `setInterval` polling pendek ke REST API Supabase.
- **JANGAN** melakukan loop `await supabaseUpsert(table, [singleRow])` di dalam `forEach`/`for` — kumpulkan dulu lalu batch upsert.
- **JANGAN** membiarkan `DELETE` atau `PATCH` tanpa `filterQuery` yang jelas.
