-- ============================================================================
-- PANTAU SE — AKTIVASI WEB PUSH BACKGROUND (SUPABASE SQL EDITOR)
-- Jalankan script ini di Supabase Dashboard -> SQL Editor SETELAH:
--   1. Edge Function `send-web-push` di-deploy
--   2. Secrets VAPID & PUSH_WEBHOOK_SECRET diisi di Edge Function Secrets
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pg_net;
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- 1. Trigger Webhook: setiap ada Informasi Baru di Beranda (public.pusat_informasi),
--    langsung tembak Edge Function send-web-push agar masuk ke HP meski aplikasi ditutup.
CREATE OR REPLACE FUNCTION public.notify_beranda_web_push()
RETURNS TRIGGER AS $$
BEGIN
    PERFORM net.http_post(
        url := 'https://mvwlxtoymuynydkxpmst.supabase.co/functions/v1/send-web-push',
        headers := jsonb_build_object(
            'Content-Type', 'application/json',
            'x-push-secret', 'dc85a77334d41adc021b9d53974dcb041d2cd7ec82f10c52'
        ),
        body := jsonb_build_object(
            'mode', 'beranda',
            'record', to_jsonb(NEW)
        )
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_pusat_informasi_web_push ON public.pusat_informasi;
CREATE TRIGGER trg_pusat_informasi_web_push
AFTER INSERT ON public.pusat_informasi
FOR EACH ROW EXECUTE FUNCTION public.notify_beranda_web_push();

-- 2. Cron Harian pukul 07:00 WITA (= 23:00 UTC setiap hari) untuk pengingat dokumen kuning/expired
DO $$
BEGIN
    PERFORM cron.unschedule('pantau-se-daily-doc-push-07wita');
EXCEPTION WHEN OTHERS THEN
    NULL;
END $$;

SELECT cron.schedule(
    'pantau-se-daily-doc-push-07wita',
    '0 23 * * *',
    $$
    SELECT net.http_post(
        url := 'https://mvwlxtoymuynydkxpmst.supabase.co/functions/v1/send-web-push',
        headers := jsonb_build_object(
            'Content-Type', 'application/json',
            'x-push-secret', 'dc85a77334d41adc021b9d53974dcb041d2cd7ec82f10c52'
        ),
        body := jsonb_build_object('mode', 'daily_doc_check')
    );
    $$
);
