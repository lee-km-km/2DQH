-- ============================================================================
-- [LabStock P0/P2 Security & Advisor Hardening] Supabase RLS 정책 보강 스크립트
-- Supabase Dashboard -> SQL Editor 또는 MCP apply_migration 으로 실행 (멱등 실행 가능).
-- - SESS 자동 동기화(scripts/sess_auto_sync.js)의 'SESS' 캐시 행 업데이트/삭제 유지
-- - 진행 중 사용(ACTIVE_USE) 및 연구실 예약(BOOKING) 생성·해제 동작 유지
-- - 완료된 연구장비 사용 일지 및 VIP_CONFIG, user_profiles 임의 변조/삭제 차단
-- - view_booking_summary SECURITY INVOKER 전환, 중복 인덱스·중복 정책·FK 인덱스 정리
-- ============================================================================

-- 1. public.equipment_sessions RLS 강화 (기존 permissive ALL 정책 전부 제거 후 재구성)
DO $$
DECLARE
  pol RECORD;
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'equipment_sessions'
  ) THEN
    ALTER TABLE public.equipment_sessions ENABLE ROW LEVEL SECURITY;

    FOR pol IN
      SELECT policyname FROM pg_policies
      WHERE schemaname = 'public' AND tablename = 'equipment_sessions'
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.equipment_sessions', pol.policyname);
    END LOOP;

    CREATE POLICY eq_sessions_select_public ON public.equipment_sessions
      FOR SELECT
      TO anon, authenticated
      USING (true);

    CREATE POLICY eq_sessions_insert_public ON public.equipment_sessions
      FOR INSERT
      TO anon, authenticated
      WITH CHECK (
        equipment_id IS NOT NULL
        AND (
          equipment_code IS DISTINCT FROM 'VIP_CONFIG'
          OR (SELECT coalesce(public.is_admin(), false))
        )
      );

    CREATE POLICY eq_sessions_update_safe ON public.equipment_sessions
      FOR UPDATE
      TO anon, authenticated
      USING (
        (user_id IS NOT NULL AND user_id = (SELECT auth.uid()))
        OR (SELECT coalesce(public.is_admin(), false))
        OR (
          equipment_id = 'SESS'
          AND equipment_code IN ('SESS_MONTH_CACHE', 'SESS_PORTAL_META')
        )
      )
      WITH CHECK (
        (user_id IS NOT NULL AND user_id = (SELECT auth.uid()))
        OR (SELECT coalesce(public.is_admin(), false))
        OR (
          equipment_id = 'SESS'
          AND equipment_code IN ('SESS_MONTH_CACHE', 'SESS_PORTAL_META')
        )
      );

    CREATE POLICY eq_sessions_delete_safe ON public.equipment_sessions
      FOR DELETE
      TO anon, authenticated
      USING (
        (user_id IS NOT NULL AND user_id = (SELECT auth.uid()))
        OR (SELECT coalesce(public.is_admin(), false))
        OR (
          equipment_id = 'SESS'
          AND equipment_code IN ('SESS_MONTH_CACHE', 'SESS_PORTAL_META')
        )
        OR equipment_code IN ('ACTIVE_USE', 'BOOKING')
      );
  END IF;
END $$;

-- 2. public.xrd_logs RLS 강화 (기존 ALL 정책 제거 후 완료 기록 보호)
DO $$
DECLARE
  pol RECORD;
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'xrd_logs'
  ) THEN
    ALTER TABLE public.xrd_logs ENABLE ROW LEVEL SECURITY;

    FOR pol IN
      SELECT policyname FROM pg_policies
      WHERE schemaname = 'public' AND tablename = 'xrd_logs'
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.xrd_logs', pol.policyname);
    END LOOP;

    CREATE POLICY xrd_logs_select_public ON public.xrd_logs
      FOR SELECT
      TO anon, authenticated
      USING (true);

    CREATE POLICY xrd_logs_insert_public ON public.xrd_logs
      FOR INSERT
      TO anon, authenticated
      WITH CHECK (length(trim(coalesce(user_name, ''))) >= 1);

    CREATE POLICY xrd_logs_update_safe ON public.xrd_logs
      FOR UPDATE
      TO anon, authenticated
      USING (
        (user_id IS NOT NULL AND user_id = (SELECT auth.uid()))
        OR (SELECT coalesce(public.is_admin(), false))
        OR status = 'in_use'
        OR end_time IS NULL
      )
      WITH CHECK (
        (user_id IS NOT NULL AND user_id = (SELECT auth.uid()))
        OR (SELECT coalesce(public.is_admin(), false))
        OR status IN ('in_use', 'done', 'completed')
      );

    CREATE POLICY xrd_logs_delete_safe ON public.xrd_logs
      FOR DELETE
      TO anon, authenticated
      USING (
        (user_id IS NOT NULL AND user_id = (SELECT auth.uid()))
        OR (SELECT coalesce(public.is_admin(), false))
        OR status = 'in_use'
        OR end_time IS NULL
      );
  END IF;
END $$;

-- 3. public.user_profiles 권한 상승 및 임의 삭제 차단
DO $$
DECLARE
  pol RECORD;
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'user_profiles'
  ) THEN
    ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

    FOR pol IN
      SELECT policyname FROM pg_policies
      WHERE schemaname = 'public' AND tablename = 'user_profiles'
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.user_profiles', pol.policyname);
    END LOOP;

    CREATE POLICY user_profiles_select_public ON public.user_profiles
      FOR SELECT
      TO anon, authenticated
      USING (true);

    CREATE POLICY user_profiles_insert_non_admin ON public.user_profiles
      FOR INSERT
      TO anon, authenticated
      WITH CHECK (
        lower(coalesce(username, '')) NOT IN ('2dqh', 'admin', '2dqh2024@gmail.com')
        AND (coalesce(role, 'researcher') <> 'admin' OR (SELECT coalesce(public.is_admin(), false)))
      );

    CREATE POLICY user_profiles_update_safe ON public.user_profiles
      FOR UPDATE
      TO anon, authenticated
      USING (
        (SELECT coalesce(public.is_admin(), false))
        OR (
          lower(coalesce(username, '')) NOT IN ('2dqh', 'admin', '2dqh2024@gmail.com')
          AND coalesce(role, 'researcher') <> 'admin'
        )
      )
      WITH CHECK (
        (SELECT coalesce(public.is_admin(), false))
        OR (
          lower(coalesce(username, '')) NOT IN ('2dqh', 'admin', '2dqh2024@gmail.com')
          AND coalesce(role, 'researcher') <> 'admin'
        )
      );

    CREATE POLICY user_profiles_delete_admin_only ON public.user_profiles
      FOR DELETE
      TO authenticated
      USING ((SELECT coalesce(public.is_admin(), false)));
  END IF;
END $$;

-- 4. Advisor 보안·성능 보강 (security_invoker 뷰, 중복 정책·인덱스 통합, FK 커버 인덱스)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.views
    WHERE table_schema = 'public' AND table_name = 'view_booking_summary'
  ) THEN
    EXECUTE 'ALTER VIEW public.view_booking_summary SET (security_invoker = true)';
  END IF;
END $$;

DROP INDEX IF EXISTS public.idx_loans_unique_active_asset;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'assets'
  ) THEN
    DROP POLICY IF EXISTS assets_public_read ON public.assets;
    DROP POLICY IF EXISTS assets_admin_manage ON public.assets;
    DROP POLICY IF EXISTS assets_admin_insert ON public.assets;
    DROP POLICY IF EXISTS assets_admin_update ON public.assets;
    DROP POLICY IF EXISTS assets_admin_delete ON public.assets;

    CREATE POLICY assets_admin_insert ON public.assets
      FOR INSERT TO authenticated
      WITH CHECK ((SELECT coalesce(public.is_admin(), false)));
    CREATE POLICY assets_admin_update ON public.assets
      FOR UPDATE TO authenticated
      USING ((SELECT coalesce(public.is_admin(), false)))
      WITH CHECK ((SELECT coalesce(public.is_admin(), false)));
    CREATE POLICY assets_admin_delete ON public.assets
      FOR DELETE TO authenticated
      USING ((SELECT coalesce(public.is_admin(), false)));
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'consumables'
  ) THEN
    DROP POLICY IF EXISTS consumables_admin_manage ON public.consumables;
    DROP POLICY IF EXISTS consumables_admin_insert ON public.consumables;
    DROP POLICY IF EXISTS consumables_admin_update ON public.consumables;
    DROP POLICY IF EXISTS consumables_admin_delete ON public.consumables;

    CREATE POLICY consumables_admin_insert ON public.consumables
      FOR INSERT TO authenticated
      WITH CHECK ((SELECT coalesce(public.is_admin(), false)));
    CREATE POLICY consumables_admin_update ON public.consumables
      FOR UPDATE TO authenticated
      USING ((SELECT coalesce(public.is_admin(), false)))
      WITH CHECK ((SELECT coalesce(public.is_admin(), false)));
    CREATE POLICY consumables_admin_delete ON public.consumables
      FOR DELETE TO authenticated
      USING ((SELECT coalesce(public.is_admin(), false)));
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'loans'
  ) THEN
    DROP POLICY IF EXISTS loans_read_public ON public.loans;
    DROP POLICY IF EXISTS loans_insert_public_or_anon ON public.loans;
    DROP POLICY IF EXISTS loans_insert_own ON public.loans;
    DROP POLICY IF EXISTS loans_update_owner_or_admin ON public.loans;
    DROP POLICY IF EXISTS loans_update_public ON public.loans;
    DROP POLICY IF EXISTS loans_update_safe ON public.loans;

    CREATE POLICY loans_update_safe ON public.loans
      FOR UPDATE
      TO anon, authenticated
      USING (returned_at IS NULL OR (SELECT coalesce(public.is_admin(), false)))
      WITH CHECK (true);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS equipment_sessions_user_id_idx ON public.equipment_sessions (user_id);
CREATE INDEX IF NOT EXISTS reorder_requests_consumable_id_idx ON public.reorder_requests (consumable_id);
CREATE INDEX IF NOT EXISTS xrd_logs_user_id_idx ON public.xrd_logs (user_id);
