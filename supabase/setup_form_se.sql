-- ============================================================================
-- PANTAU SE — Setup Tabel Form SE (Form Pengambilan Barang ala Google Form)
-- Jalankan script ini di Supabase SQL Editor (Project -> SQL Editor -> Run)
-- ============================================================================

-- 1. Tabel Header Form SE (dibuat, diedit, & dihapus oleh Admin)
CREATE TABLE IF NOT EXISTS public.form_se (
    id TEXT PRIMARY KEY,
    judul TEXT NOT NULL,
    deskripsi TEXT DEFAULT '',
    nama_barang TEXT DEFAULT '',
    kategori TEXT DEFAULT 'Pengambilan Barang',
    status TEXT NOT NULL DEFAULT 'open',        -- 'open' | 'closed'
    show_on_beranda BOOLEAN NOT NULL DEFAULT TRUE,
    photo_media_code TEXT DEFAULT '',           -- Kode media registry GAS (Google Drive)
    photo_url TEXT DEFAULT '',                  -- URL preview foto lampiran Form SE
    photo_drive_file_id TEXT DEFAULT '',        -- File ID Google Drive foto lampiran
    photo_name TEXT DEFAULT '',                 -- Nama file foto lampiran
    created_by TEXT DEFAULT '',
    created_by_nrp TEXT DEFAULT '',
    updated_by TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_form_se_updated_at ON public.form_se (updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_form_se_beranda_status ON public.form_se (show_on_beranda, status);

-- 2. Tabel Daftar Penerima & Record Pengambilan Barang per Form
CREATE TABLE IF NOT EXISTS public.form_se_items (
    id TEXT PRIMARY KEY,
    form_id TEXT NOT NULL REFERENCES public.form_se(id) ON DELETE CASCADE,
    recipient_nrp TEXT DEFAULT '',
    recipient_nama TEXT NOT NULL,
    recipient_jabatan TEXT DEFAULT '',
    item_note TEXT DEFAULT '',                  -- Keterangan tambahan (mis. ukuran, qty, warna)
    status TEXT NOT NULL DEFAULT 'belum',       -- 'belum' | 'sudah'
    taken_by_nrp TEXT DEFAULT '',
    taken_by_name TEXT DEFAULT '',
    is_taken_by_other BOOLEAN NOT NULL DEFAULT FALSE,
    taken_at TIMESTAMPTZ NULL,
    evidence_url TEXT DEFAULT '',               -- URL preview foto eviden di Google Drive
    evidence_drive_url TEXT DEFAULT '',         -- URL asli file Google Drive
    evidence_file_id TEXT DEFAULT '',           -- File ID Google Drive
    evidence_media_code TEXT DEFAULT '',        -- Kode media registry GAS
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_form_se_items_form_id ON public.form_se_items (form_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_form_se_items_status ON public.form_se_items (form_id, status);
CREATE INDEX IF NOT EXISTS idx_form_se_items_recipient_nrp ON public.form_se_items (recipient_nrp);

-- Pastikan kolom eviden tersedia bagi database yang sudah menjalankan versi SQL sebelumnya
ALTER TABLE public.form_se_items ADD COLUMN IF NOT EXISTS evidence_url TEXT DEFAULT '';
ALTER TABLE public.form_se_items ADD COLUMN IF NOT EXISTS evidence_drive_url TEXT DEFAULT '';
ALTER TABLE public.form_se_items ADD COLUMN IF NOT EXISTS evidence_file_id TEXT DEFAULT '';
ALTER TABLE public.form_se_items ADD COLUMN IF NOT EXISTS evidence_media_code TEXT DEFAULT '';

-- Pastikan kolom foto lampiran Form SE tersedia bagi database yang sudah menjalankan versi SQL sebelumnya
ALTER TABLE public.form_se ADD COLUMN IF NOT EXISTS photo_media_code TEXT DEFAULT '';
ALTER TABLE public.form_se ADD COLUMN IF NOT EXISTS photo_url TEXT DEFAULT '';
ALTER TABLE public.form_se ADD COLUMN IF NOT EXISTS photo_drive_file_id TEXT DEFAULT '';
ALTER TABLE public.form_se ADD COLUMN IF NOT EXISTS photo_name TEXT DEFAULT '';

-- 3. Aktifkan RLS dengan policy akses aplikasi (konsisten dengan tabel operasional PANTAU SE)
ALTER TABLE public.form_se ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.form_se_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "form_se_select_all" ON public.form_se;
CREATE POLICY "form_se_select_all"
    ON public.form_se FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "form_se_insert_all" ON public.form_se;
CREATE POLICY "form_se_insert_all"
    ON public.form_se FOR INSERT
    WITH CHECK (true);

DROP POLICY IF EXISTS "form_se_update_all" ON public.form_se;
CREATE POLICY "form_se_update_all"
    ON public.form_se FOR UPDATE
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS "form_se_delete_all" ON public.form_se;
CREATE POLICY "form_se_delete_all"
    ON public.form_se FOR DELETE
    USING (true);

DROP POLICY IF EXISTS "form_se_items_select_all" ON public.form_se_items;
CREATE POLICY "form_se_items_select_all"
    ON public.form_se_items FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "form_se_items_insert_all" ON public.form_se_items;
CREATE POLICY "form_se_items_insert_all"
    ON public.form_se_items FOR INSERT
    WITH CHECK (true);

DROP POLICY IF EXISTS "form_se_items_update_all" ON public.form_se_items;
CREATE POLICY "form_se_items_update_all"
    ON public.form_se_items FOR UPDATE
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS "form_se_items_delete_all" ON public.form_se_items;
CREATE POLICY "form_se_items_delete_all"
    ON public.form_se_items FOR DELETE
    USING (true);

-- 4. Aktifkan Realtime agar perubahan status pengambilan langsung sinkron di layar Admin & Manpower
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename = 'form_se'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.form_se;
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename = 'form_se_items'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.form_se_items;
    END IF;
END $$;
