# Tutorial Build APK Capacitor FCM

Panduan langkah demi langkah membungkus aplikasi web menjadi **Android APK** dengan **Capacitor + Native Firebase Cloud Messaging (FCM)** agar notifikasi masuk instan di latar belakang (termasuk saat layar mati atau di-swipe ke atas) dan tampilan aplikasi otomatis ikut update mengikuti web hosting HTTPS tanpa install ulang APK.

---

## Persiapan Tools & Akun (Semua Gratis)

**Akun Online:**
- **Firebase Console** (`console.firebase.google.com`) — untuk `google-services.json` & Service Account JSON (FCM HTTP v1).
- **Supabase** (`supabase.com`) — database & Edge Function `send-web-push`.
- **Hosting HTTPS Statis** (GitHub Pages / Netlify / Vercel / Cloudflare Pages) — URL web aplikasi Anda.
- **GitHub** (`github.com`) — untuk repository & build APK otomatis via GitHub Actions (jika tidak pakai Android Studio).

**Software di Laptop:**
- **Node.js (LTS v20/v22)** — wajib untuk menjalankan CLI Capacitor.
- **Git** — wajib untuk push kode ke GitHub.
- **Android Studio + JDK 17** — opsional (hanya jika ingin build `.apk` lokal di laptop; bisa dilewati jika build lewat GitHub Actions).

---

## Langkah 1 — Setup Firebase Console

1. Buka **Firebase Console** → klik **Add project** → beri nama project (mis. `pantau-se-app`).
2. Di halaman utama project, klik ikon **Android** (Add app):
   - **Android package name**: `com.pantause.app` *(harus sama persis dengan `appId` di Capacitor)*.
   - **App nickname**: `PANTAU SE`.
   - Klik **Register app**.
3. Klik **Download `google-services.json`** dan simpan file tersebut.
4. Buat Service Account Key untuk server Supabase:
   - Buka **Project Settings** (ikon gerigi) → tab **Service accounts**.
   - Klik **Generate new private key** → unduh file `.json`.
   - Jangan masukkan file JSON ini ke GitHub atau kode frontend; file ini khusus untuk **Supabase Edge Function Secrets**.

---

## Langkah 2 — Inisialisasi Proyek Capacitor

Buat folder terpisah khusus pembungkus Android (mis. `mobile-apk/`):

```powershell
mkdir mobile-apk
cd mobile-apk
npm init -y
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/push-notifications
npx cap init "PANTAU SE" "com.pantause.app" --web-dir www
```

Buat folder `www/` berisi `www/index.html` sederhana sebagai fallback, lalu ubah `capacitor.config.json`:

```json
{
  "appId": "com.pantause.app",
  "appName": "PANTAU SE",
  "webDir": "www",
  "server": {
    "url": "https://<DOMAIN-HOSTING-WEB-ANDA>",
    "cleartext": false
  },
  "plugins": {
    "PushNotifications": {
      "presentationOptions": ["badge", "sound", "alert"]
    }
  }
}
```

Tambahkan platform Android:

```powershell
npx cap add android
```

1. Salin file **`google-services.json`** ke `mobile-apk/android/app/google-services.json`.
2. Ganti ikon aplikasi di `mobile-apk/android/app/src/main/res/mipmap-*/` dengan ikon aplikasi Anda.
3. Pastikan izin notifikasi Android 13+ ada di `mobile-apk/android/app/src/main/AndroidManifest.xml`:
   ```xml
   <uses-permission android:name="android.permission.INTERNET" />
   <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
   ```
4. Sinkronkan konfigurasi Android:
   ```powershell
   npx cap sync android
   ```

---

## Langkah 3 — Daftarkan Token FCM Native di Web App

Tambahkan fungsi berikut di kode frontend (`js/app-access-nav.js`) dan panggil setelah user berhasil login (tepat di samping `syncWebPushSubscriptionToSupabase()`):

```javascript
async function syncNativeFcmTokenToSupabase() {
    const cap = window.Capacitor;
    const Push = cap?.Plugins?.PushNotifications;
    if (!cap || !cap.isNativePlatform || !cap.isNativePlatform() || !Push) return null;

    const permStatus = await Push.checkPermissions();
    let receive = permStatus.receive;
    if (receive === 'prompt') {
        const req = await Push.requestPermissions();
        receive = req.receive;
    }
    if (receive !== 'granted') return null;

    // Channel notifikasi prioritas tinggi (Android 8+)
    if (typeof Push.createChannel === 'function') {
        await Push.createChannel({
            id: 'pantau_se_high',
            name: 'Informasi & Pengingat',
            description: 'Notifikasi instan Beranda dan pengingat dokumen',
            importance: 5,
            visibility: 1,
            sound: 'default',
            vibration: true
        }).catch(() => {});
    }

    Push.addListener('registration', async (tokenObj) => {
        const fcmToken = String(tokenObj?.value || '').trim();
        if (!fcmToken) return;
        const sess = typeof getPantauAuthSession === 'function' ? getPantauAuthSession() : null;
        const nrp = String(sess?.nrp || '').trim().toUpperCase();
        if (!nrp) return;

        await pushWebPushSubscriptionToSupabase({
            endpoint: `fcm://${fcmToken}`,
            nrp,
            nama: sess?.nama || '',
            role: typeof getNormalizedAccessRole === 'function' ? getNormalizedAccessRole() : 'karyawan',
            p256dh: 'FCM_NATIVE',
            auth: 'FCM_NATIVE',
            userAgent: 'Android-Capacitor-APK'
        });
    });

    Push.addListener('pushNotificationActionPerformed', (action) => {
        const data = action?.notification?.data || {};
        if (data.targetSection && typeof navigateTo === 'function') {
            navigateTo(data.targetSection);
        }
    });

    await Push.register();
    return true;
}
```

---

## Langkah 4 — Tambah Pengiriman FCM HTTP v1 di Supabase Edge Function

1. Buka **Supabase Dashboard → Edge Functions → Secrets**, tambahkan secret baru:
   - **Name**: `FIREBASE_SERVICE_ACCOUNT_JSON`
   - **Value**: Seluruh isi file JSON Service Account dari Firebase (Langkah 1).
2. Di `supabase/functions/send-web-push/index.ts`, pisahkan daftar subscriber aktif menjadi 2 jalur:
   - **`endpoint` diawali `fcm://`**: Ambil token (`endpoint.slice(6)`), kirim ke **FCM HTTP v1 API**:
     `https://fcm.googleapis.com/v1/projects/<PROJECT_ID>/messages:send`
     dengan payload:
     ```json
     {
       "message": {
         "token": "<FCM_TOKEN>",
         "notification": {
           "title": "PANTAU SE — Info Baru",
           "body": "Judul pengumuman..."
         },
         "android": {
           "priority": "HIGH",
           "notification": {
             "channel_id": "pantau_se_high",
             "sound": "default"
           }
         },
         "data": {
           "targetSection": "informasi",
           "infoId": "123"
         }
       }
     }
     ```
   - **`endpoint` diawali `https://`**: Tetap kirim lewat `webpush.sendNotification(..., { TTL: 86400, urgency: 'high' })` untuk iPhone PWA & Desktop.
   - Jika FCM merespons `UNREGISTERED` / `404`, set `is_active = false` di `push_subscriptions`.

---

## Langkah 5 — Build File `.apk`

Pilih salah satu metode berikut:

### Cara A — Lewat Android Studio (Lokal)
1. Dari folder `mobile-apk/`, jalankan:
   ```powershell
   npx cap open android
   ```
2. Tunggu Gradle Sync selesai.
3. Pilih menu **Build → Build Bundle(s) / APK(s) → Build APK(s)** (atau **Generate Signed Bundle / APK** untuk rilis produksi).
4. Ambil file hasil build di `mobile-apk/android/app/build/outputs/apk/debug/app-debug.apk` (atau `release/app-release.apk`).

### Cara B — Lewat GitHub Actions (Cloud Gratis, Tanpa Android Studio)
1. Push folder `mobile-apk/` ke repository GitHub.
2. Encode `google-services.json` ke base64 lalu simpan di **GitHub → Settings → Secrets → Actions** dengan nama `GOOGLE_SERVICES_JSON_B64`.
3. Buat workflow `.github/workflows/build-apk.yml` yang menjalankan `ubuntu-latest` + Node 20 + JDK 17 + decode `google-services.json` + `./gradlew assembleDebug` lalu upload artifact `.apk`.
4. Jalankan workflow di tab **GitHub → Actions** dan unduh file `.apk` dari bagian **Artifacts**.

---

## Langkah 6 — Uji Coba di HP Android

1. Install file `.apk` di HP Android, login dengan NRP, dan klik **Izinkan** saat popup notifikasi muncul.
2. Cek tabel `push_subscriptions` di Supabase — pastikan muncul baris baru dengan `endpoint` berawalan `fcm://...` dan `is_active = true`.
3. Tutup layar atau swipe ke atas APK dari Recent Apps, lalu buat **Informasi Baru** di Beranda dari laptop — notifikasi wajib langsung masuk dalam hitungan detik.
4. Klik notifikasi tersebut dan pastikan aplikasi langsung membuka halaman Beranda.
