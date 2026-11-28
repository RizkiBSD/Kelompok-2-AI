-- ============================================================================
-- Konfirmasi pembayaran manual, notifikasi lowongan Plus, prioritas pesan Plus.
-- Aman dijalankan ulang.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Paket hanya bisa diaktifkan oleh admin lewat persetujuan pembayaran.
--    Pengguna tetap boleh menurunkan paket ke free (jeda langganan).
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.protect_profile_privileged_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;
  IF NOT public.is_admin() THEN
    IF NEW.role IS DISTINCT FROM OLD.role
       OR NEW.is_verified IS DISTINCT FROM OLD.is_verified THEN
      RAISE EXCEPTION 'Role dan status verifikasi hanya dapat diubah oleh admin';
    END IF;
    IF NEW.plan_type IS DISTINCT FROM OLD.plan_type
       OR NEW.plan_until IS DISTINCT FROM OLD.plan_until
       OR NEW.partner_plan_type IS DISTINCT FROM OLD.partner_plan_type
       OR NEW.partner_plan_until IS DISTINCT FROM OLD.partner_plan_until THEN
      IF NOT (NEW.plan_type = 'free' AND NEW.plan_until = 0
              AND NEW.partner_plan_type = 'free' AND NEW.partner_plan_until = 0) THEN
        RAISE EXCEPTION 'Paket berbayar hanya aktif setelah pembayaran disetujui admin';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 2. Pengaturan pembayaran (diedit admin). QRIS diganti tiap transaksi.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.payment_settings (
  id              integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  bank_name       text NOT NULL DEFAULT 'SeaBank',
  bank_account    text NOT NULL DEFAULT '901348997178',
  ewallet_number  text NOT NULL DEFAULT '0895375521153',
  qris_version    bigint NOT NULL DEFAULT 0,
  note            text NOT NULL DEFAULT '',
  updated_at      timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.payment_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.payment_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS payment_settings_read_all ON public.payment_settings;
CREATE POLICY payment_settings_read_all ON public.payment_settings
  FOR SELECT TO anon, authenticated USING (id = 1);

DROP POLICY IF EXISTS payment_settings_admin_update ON public.payment_settings;
CREATE POLICY payment_settings_admin_update ON public.payment_settings
  FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. Bukti pembayaran dan konfirmasi.
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('payment_proofs', 'payment_proofs', false, 5242880,
        ARRAY['image/jpeg', 'image/png', 'application/pdf'])
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('payment_qris', 'payment_qris', true, 5242880,
        ARRAY['image/jpeg', 'image/png'])
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS payment_proofs_insert_own ON storage.objects;
CREATE POLICY payment_proofs_insert_own ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'payment_proofs'
    AND (storage.foldername(name))[1] = 'proofs'
    AND (storage.foldername(name))[2] = auth.uid()::text
  );

DROP POLICY IF EXISTS payment_proofs_select_own ON storage.objects;
CREATE POLICY payment_proofs_select_own ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'payment_proofs'
    AND (storage.foldername(name))[1] = 'proofs'
    AND (storage.foldername(name))[2] = auth.uid()::text
  );

DROP POLICY IF EXISTS payment_proofs_select_admin ON storage.objects;
CREATE POLICY payment_proofs_select_admin ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'payment_proofs' AND public.is_admin());

DROP POLICY IF EXISTS payment_qris_admin_manage ON storage.objects;
CREATE POLICY payment_qris_admin_manage ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'payment_qris' AND public.is_admin())
  WITH CHECK (bucket_id = 'payment_qris' AND public.is_admin());

CREATE TABLE IF NOT EXISTS public.payment_confirmations (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product      text NOT NULL CHECK (product IN ('plus', 'mitra')),
  plan_id      text NOT NULL,
  amount       integer NOT NULL,
  method       text NOT NULL CHECK (method IN ('qris', 'ewallet', 'transfer')),
  proof_path   text NOT NULL,
  status       text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  note         text NOT NULL DEFAULT '',
  reviewed_by  uuid REFERENCES auth.users(id),
  reviewed_at  timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS payment_confirmations_user_idx
  ON public.payment_confirmations (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS payment_confirmations_status_idx
  ON public.payment_confirmations (status, created_at DESC);

ALTER TABLE public.payment_confirmations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS payments_select_own_or_admin ON public.payment_confirmations;
CREATE POLICY payments_select_own_or_admin ON public.payment_confirmations
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS payments_insert_own_pending ON public.payment_confirmations;
CREATE POLICY payments_insert_own_pending ON public.payment_confirmations
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND status = 'pending');

DROP POLICY IF EXISTS payments_admin_update ON public.payment_confirmations;
CREATE POLICY payments_admin_update ON public.payment_confirmations
  FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Nominal harus sesuai daftar harga; bukti harus berada di folder milik sendiri.
CREATE OR REPLACE FUNCTION public.validate_payment_submission() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  expected integer;
  prefix text;
BEGIN
  expected := CASE
    WHEN NEW.product = 'plus'  AND NEW.plan_id = 'bulanan'      THEN 29000
    WHEN NEW.product = 'plus'  AND NEW.plan_id = 'triwulan'     THEN 75000
    WHEN NEW.product = 'plus'  AND NEW.plan_id = 'semester'     THEN 139000
    WHEN NEW.product = 'mitra' AND NEW.plan_id = 'mitra-bulanan' THEN 49000
    WHEN NEW.product = 'mitra' AND NEW.plan_id = 'mitra-3bulan'  THEN 129000
    WHEN NEW.product = 'mitra' AND NEW.plan_id = 'mitra-6bulan'  THEN 239000
    ELSE NULL
  END;
  IF expected IS NULL OR NEW.amount <> expected THEN
    RAISE EXCEPTION 'Nominal pembayaran tidak sesuai paket yang dipilih';
  END IF;
  prefix := 'proofs/' || NEW.user_id::text || '/';
  IF left(NEW.proof_path, length(prefix)) <> prefix THEN
    RAISE EXCEPTION 'Bukti pembayaran harus berada di folder akun sendiri';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS payment_validate_submission ON public.payment_confirmations;
CREATE TRIGGER payment_validate_submission
  BEFORE INSERT ON public.payment_confirmations
  FOR EACH ROW EXECUTE FUNCTION public.validate_payment_submission();

-- Persetujuan admin mengaktifkan paket di profil dan mengirim notifikasi.
CREATE OR REPLACE FUNCTION public.apply_approved_payment() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  days integer;
  until_ms bigint;
  plan_label text;
BEGIN
  IF NEW.status IS DISTINCT FROM 'approved' OR OLD.status = 'approved' THEN
    RETURN NEW;
  END IF;

  days := CASE
    WHEN NEW.plan_id IN ('bulanan', 'mitra-bulanan') THEN 30
    WHEN NEW.plan_id IN ('triwulan', 'mitra-3bulan') THEN 90
    WHEN NEW.plan_id IN ('semester', 'mitra-6bulan') THEN 180
    ELSE 30
  END;
  until_ms := (extract(epoch from now()) * 1000)::bigint + days * 86400000::bigint;
  plan_label := CASE WHEN NEW.product = 'mitra' THEN 'Mitra Pro' ELSE 'Sifela Plus' END;

  IF NEW.product = 'mitra' THEN
    UPDATE public.profiles
       SET partner_plan_type = 'pro', partner_plan_until = until_ms
     WHERE id = NEW.user_id;
  ELSE
    UPDATE public.profiles
       SET plan_type = 'plus', plan_until = until_ms
     WHERE id = NEW.user_id;
  END IF;

  INSERT INTO public.notifications (user_id, title, body, href)
  VALUES (NEW.user_id, 'Pembayaran disetujui',
          plan_label || ' aktif pada akun Anda. Terima kasih.', '#profil');

  NEW.reviewed_at := coalesce(NEW.reviewed_at, now());
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS payment_apply_approved ON public.payment_confirmations;
CREATE TRIGGER payment_apply_approved
  BEFORE UPDATE OF status ON public.payment_confirmations
  FOR EACH ROW EXECUTE FUNCTION public.apply_approved_payment();

CREATE OR REPLACE FUNCTION public.notify_rejected_payment() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF NEW.status = 'rejected' AND OLD.status IS DISTINCT FROM 'rejected' THEN
    INSERT INTO public.notifications (user_id, title, body, href)
    VALUES (NEW.user_id, 'Pembayaran perlu diperiksa',
            coalesce(nullif(trim(NEW.note), ''), 'Bukti pembayaran belum dapat diverifikasi. Silakan kirim ulang.'),
            '#premium');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS payment_notify_rejected ON public.payment_confirmations;
CREATE TRIGGER payment_notify_rejected
  AFTER UPDATE OF status ON public.payment_confirmations
  FOR EACH ROW EXECUTE FUNCTION public.notify_rejected_payment();

-- ----------------------------------------------------------------------------
-- 4. Plus: notifikasi lowongan sesuai minat.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.notify_plus_job_alert() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  target uuid;
BEGIN
  IF NEW.status IS DISTINCT FROM 'approved' THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'UPDATE' AND OLD.status = 'approved' THEN
    RETURN NEW;
  END IF;

  FOR target IN
    SELECT p.id FROM public.profiles p
    WHERE p.plan_type = 'plus'
      AND p.plan_until > (extract(epoch from now()) * 1000)::bigint
      AND (p.city = NEW.city OR p.city = 'semua' OR NEW.city IS NULL)
      AND (cardinality(p.interests) = 0 OR p.interests && ARRAY[NEW.category]::text[])
  LOOP
    INSERT INTO public.notifications (user_id, title, body, href)
    VALUES (target, 'Lowongan sesuai minat',
            coalesce(NEW.title, 'Lowongan baru') || ' di ' || coalesce(NEW.company_name, 'Mitra Sifela'),
            '#lowongan/' || NEW.id::text);
  END LOOP;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS jobs_notify_plus_alert ON public.jobs;
CREATE TRIGGER jobs_notify_plus_alert
  AFTER INSERT OR UPDATE OF status ON public.jobs
  FOR EACH ROW EXECUTE FUNCTION public.notify_plus_job_alert();

-- ----------------------------------------------------------------------------
-- 5. Plus: pesan dari pelanggan Plus ditandai prioritas di ruang mitra.
-- ----------------------------------------------------------------------------
ALTER TABLE public.messages
  ADD COLUMN IF NOT EXISTS priority boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.set_message_priority() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  is_plus boolean := false;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = NEW.sender_id
      AND plan_type = 'plus'
      AND plan_until > (extract(epoch from now()) * 1000)::bigint
  ) INTO is_plus;
  NEW.priority := coalesce(is_plus, false);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS messages_set_priority ON public.messages;
CREATE TRIGGER messages_set_priority
  BEFORE INSERT ON public.messages
  FOR EACH ROW EXECUTE FUNCTION public.set_message_priority();

CREATE OR REPLACE FUNCTION public.notify_new_message() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  jtitle text;
BEGIN
  SELECT title INTO jtitle FROM public.jobs WHERE id = NEW.job_id;
  INSERT INTO public.notifications (user_id, title, body, href)
  VALUES (NEW.recipient_id,
          CASE WHEN NEW.priority THEN 'Pesan prioritas' ELSE 'Pesan baru' END,
          coalesce(jtitle, 'Percakapan Sifela'), '#pesan');
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 6. Realtime untuk perubahan status pembayaran.
-- ----------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public'
      AND tablename = 'payment_confirmations'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.payment_confirmations;
  END IF;
END $$;
