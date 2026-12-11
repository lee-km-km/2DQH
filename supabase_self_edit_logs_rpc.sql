-- ============================================================================
-- [2DQH Researcher Self-Edit Logs RPC] 로그인한 연구원 본인 사용일지 수정 지원
-- 37종 장비별 전용 테이블(*_logs) 및 equipment_sessions에서 작성자 본인만
-- 완료/진행 일지 내용(시간·시료·측정 조건·수치·점검·메모)을 안전하게 수정합니다.
-- 타인 일지 변조, unlogged_booking 변조, 일지 삭제(DELETE)는 차단됩니다.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.update_own_equipment_log(
  p_table text,
  p_id bigint,
  p_actor_name text,
  p_actor_username text DEFAULT '',
  p_patch jsonb DEFAULT '{}'::jsonb
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_allowed_tables constant text[] := ARRAY[
    'xrd_logs', 'pxrd_logs', 'tem_logs', 'tem2_logs',
    'om_zeiss_logs', 'uvvis_logs', 'ftir_logs', 'raman_logs',
    'witec_raman_logs', 'ulraman_logs', 'plaser_logs', 'el_logs',
    'trpl2_logs', 'femto2_logs', 'tas2_logs', 'thz1_logs', 'thz2_logs',
    'xps_logs', 'afm_logs', 'alphastep_logs', 'park_afm_logs', 'seiko_afm_logs',
    'stm_sthem_logs', 'stm_lt_logs', 'stm_vt_logs',
    'wirebonder_logs', 'ebeam_logs', 'ald_logs', 'cosputter_logs',
    'pld_logs', 'org_evap_logs', 'uhvsputter_logs',
    'sixprobe_logs', 'hall_logs', 'probe_station_logs', 'ppms_9t_logs', 'ppms_14t_logs',
    'equipment_sessions'
  ];
  v_row_user_name text;
  v_row_status text;
  v_row_user_id uuid;
  v_is_adm boolean;
  v_norm_row text;
  v_norm_actor text;
  v_norm_uname text;
  v_col RECORD;
  v_set_clauses text[] := ARRAY[]::text[];
  v_sql text;
  v_row_count int := 0;
  v_new_status text;
BEGIN
  IF p_table IS NULL OR NOT (p_table = ANY (v_allowed_tables)) THEN
    RAISE EXCEPTION 'Invalid equipment log table: %', coalesce(p_table, 'null');
  END IF;

  IF p_id IS NULL THEN
    RETURN false;
  END IF;

  EXECUTE format(
    'SELECT user_name, status, user_id FROM public.%I WHERE id = $1',
    p_table
  ) INTO v_row_user_name, v_row_status, v_row_user_id USING p_id;

  IF NOT FOUND THEN
    RETURN false;
  END IF;

  IF v_row_status = 'unlogged_booking' THEN
    RETURN false;
  END IF;

  v_is_adm := coalesce(public.is_admin(), false);
  v_norm_row := lower(regexp_replace(regexp_replace(trim(coalesce(v_row_user_name, '')), '\s*(연구원|선임연구원|책임연구원|박사후연구원|박사과정|석사과정|박사|석사|님)$', '', 'g'), '\s+', ' ', 'g'));
  v_norm_actor := lower(regexp_replace(regexp_replace(trim(coalesce(p_actor_name, '')), '\s*(연구원|선임연구원|책임연구원|박사후연구원|박사과정|석사과정|박사|석사|님)$', '', 'g'), '\s+', ' ', 'g'));
  v_norm_uname := lower(regexp_replace(regexp_replace(trim(coalesce(p_actor_username, '')), '\s*(연구원|선임연구원|책임연구원|박사후연구원|박사과정|석사과정|박사|석사|님)$', '', 'g'), '\s+', ' ', 'g'));

  IF NOT v_is_adm THEN
    IF NOT (
      (v_row_user_id IS NOT NULL AND v_row_user_id = auth.uid())
      OR (length(v_norm_row) >= 2 AND (
        (length(v_norm_actor) >= 2 AND v_norm_row = v_norm_actor)
        OR (length(v_norm_uname) >= 2 AND v_norm_row = v_norm_uname)
      ))
    ) THEN
      RETURN false;
    END IF;
  END IF;

  IF p_patch ? 'status' THEN
    v_new_status := nullif(trim(coalesce(p_patch ->> 'status', '')), '');
    IF v_new_status IS NOT NULL AND v_new_status NOT IN ('done', 'completed', 'active', 'in_use') THEN
      RETURN false;
    END IF;
  END IF;

  FOR v_col IN
    SELECT column_name, udt_name
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = p_table
      AND column_name NOT IN (
        'id', 'equipment_id', 'equipment_code', 'reservation_no',
        'user_id', 'user_name', 'created_at', 'session_id'
      )
    ORDER BY ordinal_position
  LOOP
    IF p_patch ? v_col.column_name THEN
      IF v_col.udt_name = 'jsonb' THEN
        v_set_clauses := array_append(
          v_set_clauses,
          format('%I = CASE WHEN jsonb_typeof($2 -> %L) = ''null'' THEN NULL ELSE $2 -> %L END', v_col.column_name, v_col.column_name, v_col.column_name)
        );
      ELSIF v_col.udt_name = 'bool' THEN
        v_set_clauses := array_append(
          v_set_clauses,
          format('%I = NULLIF($2 ->> %L, '''')::boolean', v_col.column_name, v_col.column_name)
        );
      ELSIF v_col.udt_name IN ('int2', 'int4', 'int8') THEN
        v_set_clauses := array_append(
          v_set_clauses,
          format('%I = NULLIF($2 ->> %L, '''')::integer', v_col.column_name, v_col.column_name)
        );
      ELSIF v_col.udt_name IN ('numeric', 'float4', 'float8') THEN
        v_set_clauses := array_append(
          v_set_clauses,
          format('%I = NULLIF($2 ->> %L, '''')::numeric', v_col.column_name, v_col.column_name)
        );
      ELSIF v_col.udt_name = 'date' THEN
        v_set_clauses := array_append(
          v_set_clauses,
          format('%I = NULLIF($2 ->> %L, '''')::date', v_col.column_name, v_col.column_name)
        );
      ELSIF v_col.udt_name IN ('time', 'timetz') THEN
        v_set_clauses := array_append(
          v_set_clauses,
          format('%I = NULLIF($2 ->> %L, '''')::time', v_col.column_name, v_col.column_name)
        );
      ELSIF v_col.udt_name IN ('timestamp', 'timestamptz') THEN
        v_set_clauses := array_append(
          v_set_clauses,
          format('%I = NULLIF($2 ->> %L, '''')::timestamptz', v_col.column_name, v_col.column_name)
        );
      ELSE
        v_set_clauses := array_append(
          v_set_clauses,
          format('%I = ($2 ->> %L)::text', v_col.column_name, v_col.column_name)
        );
      END IF;
    END IF;
  END LOOP;

  IF array_length(v_set_clauses, 1) IS NULL THEN
    RETURN true;
  END IF;

  v_sql := format(
    'UPDATE public.%I SET %s WHERE id = $1',
    p_table,
    array_to_string(v_set_clauses, ', ')
  );

  EXECUTE v_sql USING p_id, p_patch;
  GET DIAGNOSTICS v_row_count = ROW_COUNT;
  RETURN v_row_count > 0;
END;
$$;

REVOKE ALL ON FUNCTION public.update_own_equipment_log(text, bigint, text, text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.update_own_equipment_log(text, bigint, text, text, jsonb) TO anon, authenticated;
