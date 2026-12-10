-- ============================================================================
-- [LabStock P0 Security Hardening] Supabase RLS 정책 보강 스크립트
-- Supabase Dashboard -> SQL Editor 에서 실행하세요 (멱등 실행 가능).
-- - SESS 자동 동기화(scripts/sess_auto_sync.js)의 'SESS' 캐시 행은 유지
-- - 일반 연구원 사용 일지(equipment_id <> 'SESS')에 대한 익명(anon) 임의 수정 차단
-- - user_profiles 권한 상승(role = 'admin') 및 비관리자 삭제 차단
-- ============================================================================

-- 1. public.equipment_sessions RLS 강화
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'equipment_sessions'
  ) THEN
    ALTER TABLE public.equipment_sessions ENABLE ROW LEVEL SECURITY;

    DROP POLICY IF EXISTS eq_sessions_update ON public.equipment_sessions;
    CREATE POLICY eq_sessions_update ON public.equipment_sessions
      FOR UPDATE
      USING (
        user_id = (SELECT auth.uid())
        OR (SELECT coalesce(public.is_admin(), false))
        OR (
          auth.role() = 'anon'
          AND equipment_id = 'SESS'
          AND equipment_code IN ('SESS_MONTH_CACHE', 'SESS_PORTAL_META')
        )
      )
      WITH CHECK (
        user_id = (SELECT auth.uid())
        OR (SELECT coalesce(public.is_admin(), false))
        OR (
          auth.role() = 'anon'
          AND equipment_id = 'SESS'
          AND equipment_code IN ('SESS_MONTH_CACHE', 'SESS_PORTAL_META')
        )
      );

    DROP POLICY IF EXISTS eq_sessions_delete ON public.equipment_sessions;
    CREATE POLICY eq_sessions_delete ON public.equipment_sessions
      FOR DELETE
      USING (
        user_id = (SELECT auth.uid())
        OR (SELECT coalesce(public.is_admin(), false))
        OR (
          auth.role() = 'anon'
          AND equipment_id = 'SESS'
          AND equipment_code IN ('SESS_MONTH_CACHE', 'SESS_PORTAL_META')
        )
      );
  END IF;
END $$;

-- 2. public.user_profiles 권한 상승 및 임의 삭제 차단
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
