# Aturan Wajib Workspace PANTAU SE

Aturan ini berlaku permanen untuk setiap pembuatan atau pembaruan skema SQL Supabase di proyek **PANTAU SE**.

## 1. Status RLS Tabel Supabase (`DISABLE ROW LEVEL SECURITY`)
- **WAJIB `DISABLE ROW LEVEL SECURITY`** pada setiap tabel baru yang ditambahkan ke database Supabase PANTAU SE:
  ```sql
  ALTER TABLE public.<nama_tabel> DISABLE ROW LEVEL SECURITY;
  GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
  GRANT ALL PRIVILEGES ON TABLE public.<nama_tabel> TO anon, authenticated, service_role;
  ```
- Seluruh tabel operasional PANTAU SE menggunakan status **UNRESTRICTED** (RLS nonaktif, konsisten dengan `supabase_schema.sql`) karena aplikasi menggunakan autentikasi NRP internal tanpa Supabase Auth JWT.
- **DILARANG** menambahkan `ENABLE ROW LEVEL SECURITY` atau `CREATE POLICY` pada tabel baru di PANTAU SE kecuali diminta secara eksplisit oleh user.

## 2. Urutan Migrasi Idempoten & PostgREST Schema Cache
- Letakkan selalu semua statement `ALTER TABLE public.<nama_tabel> ADD COLUMN IF NOT EXISTS ...;` tepat setelah `CREATE TABLE IF NOT EXISTS ...` dan **sebelum** statement `CREATE INDEX IF NOT EXISTS ...` yang merujuk kolom tersebut.
- Akhiri script migrasi SQL dengan `NOTIFY pgrst, 'reload schema';` agar PostgREST schema cache langsung mengenali tabel atau kolom baru.
