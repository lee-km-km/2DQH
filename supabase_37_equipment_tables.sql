-- ============================================================================
-- [IBS 2DQH] 37종 연구장비 독립 워크스페이스 & 개별 *_logs 테이블 + equipment_configs
-- 멱등(Idempotent) 실행 가능 · 역할 기반 RLS + Auth InitPlan/Advisor 최적화 적용
-- ============================================================================

-- 1. 36개 신규 장비별 전용 *_logs 테이블 생성 (xrd_logs는 기존 테이블 그대로 보존)
DO $$
DECLARE
  item RECORD;
  tbl TEXT;
  pfx TEXT;
  seq_name TEXT;
BEGIN
  FOR item IN
    SELECT * FROM (VALUES
      ('pxrd_logs',        'EQ-PXRD-01',      'P-XRD'),
      ('tem_logs',         'EQ-TEM-01',       'TEM'),
      ('tem2_logs',        'EQ-TEM-02',       'TEM2'),
      ('om_zeiss_logs',    'EQ-OM-ZEISS',     'OMZEISS'),
      ('uvvis_logs',       'EQ-UVVIS-01',     'UVVIS'),
      ('ftir_logs',        'EQ-FTIR-01',      'FTIR'),
      ('raman_logs',       'EQ-RAMAN-01',     'RAMAN'),
      ('witec_raman_logs', 'EQ-WITEC-RAMAN',  'WITEC'),
      ('ulraman_logs',     'EQ-ULRAMAN-01',   'ULRAMAN'),
      ('plaser_logs',      'EQ-PLASER-01',    'PLASER'),
      ('el_logs',          'EQ-EL-01',        'EL'),
      ('trpl2_logs',       'EQ-TRPL-02',      'TRPL2'),
      ('femto2_logs',      'EQ-FEMTO-02',     'FEMTO2'),
      ('tas2_logs',        'EQ-TAS-02',       'TAS2'),
      ('thz1_logs',        'EQ-THZ-01',       'THZ1'),
      ('thz2_logs',        'EQ-THZ-02',       'THZ2'),
      ('xps_logs',         'EQ-XPS-01',       'XPS'),
      ('afm_logs',         'EQ-AFM-01',       'AFM'),
      ('alphastep_logs',   'EQ-ALPHASTEP-01', 'ALPHA'),
      ('park_afm_logs',    'EQ-PARK-AFM',     'PAFM'),
      ('seiko_afm_logs',   'EQ-SEIKO-AFM',    'SAFM'),
      ('stm_sthem_logs',   'EQ-STM-STHEM',    'STHEM'),
      ('stm_lt_logs',      'EQ-STM-LT',       'LTSTM'),
      ('stm_vt_logs',      'EQ-STM-VT',       'VTSTM'),
      ('wirebonder_logs',  'EQ-BONDER-01',    'BONDER'),
      ('ebeam_logs',       'EQ-EBEAM-01',     'EBEAM'),
      ('ald_logs',         'EQ-ALD-01',       'ALD'),
      ('cosputter_logs',   'EQ-COSPUTTER-01', 'COSPUT'),
      ('pld_logs',         'EQ-PLD-01',       'PLD'),
      ('org_evap_logs',    'EQ-ORG-EVAP',     'ORGEVAP'),
      ('uhvsputter_logs',  'EQ-UHVSPUTTER-01','UHVSPUT'),
      ('sixprobe_logs',    'EQ-6PROBE-01',    '6PROBE'),
      ('hall_logs',        'EQ-HALL-01',      'HALL'),
      ('probe_station_logs','EQ-PROBE-01',    'PROBE'),
      ('ppms_9t_logs',     'EQ-PPMS-9T',      'PPMS9T'),
      ('ppms_14t_logs',    'EQ-PPMS-14T',     'PPMS14T')
    ) AS t(table_name, eq_id, prefix)
  LOOP
    tbl := item.table_name;
    pfx := item.prefix;

    EXECUTE format($sql$
      CREATE TABLE IF NOT EXISTS public.%I (
        id BIGSERIAL PRIMARY KEY,
        session_id TEXT UNIQUE DEFAULT (%L || '-' || floor(extract(epoch from now()))::text || '-' || floor(random() * 100000)::text),
        equipment_id TEXT NOT NULL DEFAULT %L,
        equipment_code TEXT NOT NULL DEFAULT %L,
        reservation_no TEXT NOT NULL DEFAULT '',
        used_on DATE NOT NULL DEFAULT CURRENT_DATE,
        start_time TIME NOT NULL DEFAULT '10:00',
        end_time TIME,
        duration_min INTEGER DEFAULT 60,
        status TEXT NOT NULL DEFAULT 'done',
        user_name TEXT NOT NULL,
        affiliation TEXT NOT NULL DEFAULT '2DQH',
        professor TEXT NOT NULL DEFAULT '',
        sample_name TEXT NOT NULL DEFAULT '',
        sample_count INTEGER NOT NULL DEFAULT 1,
        scan_type TEXT NOT NULL DEFAULT '',
        purpose TEXT NOT NULL DEFAULT '',
        parameters JSONB NOT NULL DEFAULT '{}'::jsonb,
        memo TEXT NOT NULL DEFAULT '',
        notes TEXT NOT NULL DEFAULT '',
        user_id UUID,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    $sql$, tbl, pfx, item.eq_id, pfx);

    -- 기존/수동 생성 테이블에도 누락 코어 컬럼 보강
    EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS equipment_id TEXT NOT NULL DEFAULT %L', tbl, item.eq_id);
    EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS equipment_code TEXT NOT NULL DEFAULT %L', tbl, pfx);
    EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS reservation_no TEXT NOT NULL DEFAULT ''''', tbl);
    EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS scan_type TEXT NOT NULL DEFAULT ''''', tbl);
    EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS purpose TEXT NOT NULL DEFAULT ''''', tbl);
    EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS parameters JSONB NOT NULL DEFAULT ''{}''::jsonb', tbl);
    EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS memo TEXT NOT NULL DEFAULT ''''', tbl);
    EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS notes TEXT NOT NULL DEFAULT ''''', tbl);
    EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS user_id UUID', tbl);
    EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()', tbl);

    -- 인덱스
    EXECUTE format('CREATE INDEX IF NOT EXISTS %I ON public.%I (used_on DESC, start_time DESC)', tbl || '_used_on_idx', tbl);
    EXECUTE format('CREATE INDEX IF NOT EXISTS %I ON public.%I (user_id)', tbl || '_user_id_idx', tbl);

    -- 권한 & 강화 RLS
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tbl);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO anon, authenticated, service_role', tbl);
    seq_name := pg_get_serial_sequence(format('public.%I', tbl), 'id');
    IF seq_name IS NOT NULL THEN
      EXECUTE format('GRANT USAGE, SELECT ON SEQUENCE %s TO anon, authenticated, service_role', seq_name);
    END IF;

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', tbl || '_all_policy', tbl);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', tbl || '_select_public', tbl);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', tbl || '_insert_public', tbl);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', tbl || '_update_safe', tbl);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', tbl || '_delete_safe', tbl);

    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR SELECT TO anon, authenticated USING (true)',
      tbl || '_select_public', tbl
    );
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR INSERT TO anon, authenticated WITH CHECK (length(trim(coalesce(user_name, ''''))) >= 1)',
      tbl || '_insert_public', tbl
    );
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR UPDATE TO anon, authenticated USING ((user_id IS NOT NULL AND user_id = (SELECT auth.uid())) OR (SELECT coalesce(public.is_admin(), false)) OR status IN (''in_use'', ''active'', ''unlogged_booking'') OR end_time IS NULL) WITH CHECK ((user_id IS NOT NULL AND user_id = (SELECT auth.uid())) OR (SELECT coalesce(public.is_admin(), false)) OR status IN (''in_use'', ''active'', ''done'', ''completed'', ''unlogged_booking''))',
      tbl || '_update_safe', tbl
    );
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR DELETE TO anon, authenticated USING ((user_id IS NOT NULL AND user_id = (SELECT auth.uid())) OR (SELECT coalesce(public.is_admin(), false)) OR status IN (''in_use'', ''active'', ''unlogged_booking'') OR end_time IS NULL)',
      tbl || '_delete_safe', tbl
    );

    -- Realtime Publication 등록
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = tbl
    ) THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', tbl);
    END IF;
  END LOOP;
END $$;

-- 2. 기존 스키마 정의 10대 장비 테이블 고유 Typed 컬럼 보강
ALTER TABLE public.tem_logs
  ADD COLUMN IF NOT EXISTS col_vacuum NUMERIC(6,2),
  ADD COLUMN IF NOT EXISTS emission_current_ua NUMERIC(6,1),
  ADD COLUMN IF NOT EXISTS acc_voltage TEXT,
  ADD COLUMN IF NOT EXISTS cold_trap_ok BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS gun_align_ok BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS valves_closed_ok BOOLEAN DEFAULT true;

ALTER TABLE public.afm_logs
  ADD COLUMN IF NOT EXISTS laser_sum NUMERIC(5,2),
  ADD COLUMN IF NOT EXISTS drive_amp NUMERIC(6,1),
  ADD COLUMN IF NOT EXISTS scan_mode TEXT,
  ADD COLUMN IF NOT EXISTS tip_mounted_ok BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS tune_ok BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS parked_ok BOOLEAN DEFAULT true;

ALTER TABLE public.raman_logs
  ADD COLUMN IF NOT EXISTS laser_power_pct NUMERIC(5,1),
  ADD COLUMN IF NOT EXISTS integration_time_sec NUMERIC(6,2),
  ADD COLUMN IF NOT EXISTS laser_wavelength TEXT,
  ADD COLUMN IF NOT EXISTS objective_lens TEXT,
  ADD COLUMN IF NOT EXISTS si_calib_ok BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS shutter_ok BOOLEAN DEFAULT true;

ALTER TABLE public.ftir_logs
  ADD COLUMN IF NOT EXISTS resolution NUMERIC(5,1),
  ADD COLUMN IF NOT EXISTS accum_scans INTEGER,
  ADD COLUMN IF NOT EXISTS accessory TEXT,
  ADD COLUMN IF NOT EXISTS purge_ok BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS background_ok BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS crystal_cleaned_ok BOOLEAN DEFAULT true;

ALTER TABLE public.ebeam_logs
  ADD COLUMN IF NOT EXISTS base_vacuum_torr NUMERIC(7,2),
  ADD COLUMN IF NOT EXISTS dep_rate_angs NUMERIC(5,2),
  ADD COLUMN IF NOT EXISTS target_source TEXT,
  ADD COLUMN IF NOT EXISTS cooling_ok BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS pocket_ok BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS shutter_ok BOOLEAN DEFAULT true;

ALTER TABLE public.ald_logs
  ADD COLUMN IF NOT EXISTS chamber_temp_c NUMERIC(5,1),
  ADD COLUMN IF NOT EXISTS pulse_time_ms NUMERIC(6,1),
  ADD COLUMN IF NOT EXISTS precursor_type TEXT,
  ADD COLUMN IF NOT EXISTS n2_flow_ok BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS valves_ok BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS pump_exhaust_ok BOOLEAN DEFAULT true;

ALTER TABLE public.cosputter_logs
  ADD COLUMN IF NOT EXISTS sputter_power_w NUMERIC(6,1),
  ADD COLUMN IF NOT EXISTS ar_flow_sccm NUMERIC(5,1),
  ADD COLUMN IF NOT EXISTS power_type TEXT,
  ADD COLUMN IF NOT EXISTS rotation_ok BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS plasma_ignited_ok BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS shutter_closed_ok BOOLEAN DEFAULT true;

ALTER TABLE public.uhvsputter_logs
  ADD COLUMN IF NOT EXISTS uhv_base_torr NUMERIC(6,2),
  ADD COLUMN IF NOT EXISTS working_pressure_mtorr NUMERIC(6,2),
  ADD COLUMN IF NOT EXISTS loadlock_transferred_ok BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS cryo_temp_ok BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS gate_valve_isolated_ok BOOLEAN DEFAULT true;

ALTER TABLE public.wirebonder_logs
  ADD COLUMN IF NOT EXISTS ultrasonic_power NUMERIC(5,1),
  ADD COLUMN IF NOT EXISTS bonding_time_ms NUMERIC(6,1),
  ADD COLUMN IF NOT EXISTS bonding_force_gf NUMERIC(5,1),
  ADD COLUMN IF NOT EXISTS wire_type TEXT,
  ADD COLUMN IF NOT EXISTS feeder_aligned_ok BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS flame_off_spark_ok BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS pull_test_passed_ok BOOLEAN DEFAULT true;

ALTER TABLE public.xps_logs
  ADD COLUMN IF NOT EXISTS base_vacuum_mbar NUMERIC(6,2),
  ADD COLUMN IF NOT EXISTS chiller_temp_c NUMERIC(4,1),
  ADD COLUMN IF NOT EXISTS xray_power_w NUMERIC(6,1),
  ADD COLUMN IF NOT EXISTS pass_energy_ev NUMERIC(6,1),
  ADD COLUMN IF NOT EXISTS xray_spot_size TEXT,
  ADD COLUMN IF NOT EXISTS analyzer_mode TEXT,
  ADD COLUMN IF NOT EXISTS vacuum_interlock_ok BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS flood_gun_ok BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS sample_ground_ok BOOLEAN DEFAULT true;

-- 3. 장비별 워크스페이스·운영 설정 테이블 (equipment_configs)
CREATE TABLE IF NOT EXISTS public.equipment_configs (
  equipment_id TEXT PRIMARY KEY,
  equipment_code TEXT NOT NULL,
  table_name TEXT NOT NULL,
  layout_group TEXT NOT NULL DEFAULT 'optical_spec',
  tier INTEGER NOT NULL DEFAULT 2 CHECK (tier IN (1, 2, 3)),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'standby', 'maintenance')),
  status_label TEXT NOT NULL DEFAULT '',
  booking_enabled BOOLEAN NOT NULL DEFAULT false,
  notice TEXT NOT NULL DEFAULT '',
  contact TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  manager TEXT NOT NULL DEFAULT '',
  after_hours_restricted BOOLEAN NOT NULL DEFAULT false,
  custom_schema JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS equipment_configs_layout_tier_idx ON public.equipment_configs (layout_group, tier);

ALTER TABLE public.equipment_configs ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.equipment_configs TO anon, authenticated, service_role;

DROP POLICY IF EXISTS equipment_configs_select_public ON public.equipment_configs;
DROP POLICY IF EXISTS equipment_configs_insert_admin ON public.equipment_configs;
DROP POLICY IF EXISTS equipment_configs_update_admin ON public.equipment_configs;
DROP POLICY IF EXISTS equipment_configs_delete_admin ON public.equipment_configs;

CREATE POLICY equipment_configs_select_public ON public.equipment_configs
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY equipment_configs_insert_admin ON public.equipment_configs
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT coalesce(public.is_admin(), false)));

CREATE POLICY equipment_configs_update_admin ON public.equipment_configs
  FOR UPDATE TO authenticated
  USING ((SELECT coalesce(public.is_admin(), false)))
  WITH CHECK ((SELECT coalesce(public.is_admin(), false)));

CREATE POLICY equipment_configs_delete_admin ON public.equipment_configs
  FOR DELETE TO authenticated
  USING ((SELECT coalesce(public.is_admin(), false)));

INSERT INTO public.equipment_configs
  (equipment_id, equipment_code, table_name, layout_group, tier, status, status_label, booking_enabled, after_hours_restricted, notice, contact, location, manager)
VALUES
  ('EQ-XRD-01',       'XRD',                        'xrd_logs',           'structural_em',  1, 'active',  '디지털 로그북 가동 중', true,  true,  '사용 종료 후 X-선 출력을 최저(20 kV / 10 mA)로 복귀하고 전원 차단 금지. 칠러 온도 20~24°C 확인 필수.', '031-299-6576 (XRD실)', 'N센터 C동 지하 86013호 (XRD실)', '이강민 연구원 / 신현석 교수님'),
  ('EQ-PXRD-01',      'P-XRD',                      'pxrd_logs',          'structural_em',  1, 'active',  '정상 운영 중',          false, false, '분말/박막 시료 홀더 오염 및 X-선 차폐 도어 인터록을 확인한 뒤 스캔하세요.', '031-299-6512 (AQT 행정실)', 'N센터 AQT 구조분석실', 'AQT 구조분석 담당자'),
  ('EQ-TEM-01',       'TEM',                        'tem_logs',           'structural_em',  3, 'standby', '전담 오퍼레이터 의뢰',   false, false, 'Cs-TEM은 전담 오퍼레이터 측정지원 장비입니다. SESS 예약 및 시편 그리드 사전 협의 필수.', '031-299-6512 (AQT 행정실/분석지원)', 'N센터 C동 지하 86012호 (무진동 전현실)', 'SESS TEM 전담 엔지니어 / AQT 첨단기기센터'),
  ('EQ-TEM-02',       'TEM 2 (200kV)',              'tem2_logs',          'structural_em',  2, 'active',  '정상 운영 중',          false, false, '액체질소 콜드트랩 충전 및 200 kV 컬럼 진공도(<4×10⁻⁵ Pa) 확인 후 사용하세요.', '031-299-6512 (AQT 행정실)', 'N센터 AQT 전자현미경실', 'AQT TEM 담당자'),
  ('EQ-OM-ZEISS',     'OM(Zeiss)',                  'om_zeiss_logs',      'optical_spec',   1, 'active',  '디지털 로그북 가동 중', true,  false, '고배율 대물렌즈(50×/100×) 전환 시 시료 충돌 주의. 사용 후 광원 밝기 최소화 및 더스트 커버 덮기.', '031-299-6512 (AQT 행정실)', 'N센터 C동 광학실', '2DQH / AQT 광학 담당자'),
  ('EQ-UVVIS-01',     'UV-Vis',                     'uvvis_logs',         'optical_spec',   1, 'active',  '디지털 로그북 가동 중', true,  false, '측정 전 램프 예열(15분) 및 Baseline/Dark 보정을 먼저 수행하세요.', '031-299-6512 (AQT 행정실)', 'N센터 C동 분광실', '2DQH / AQT 광학 담당자'),
  ('EQ-FTIR-01',      'FT-IR',                      'ftir_logs',          'optical_spec',   1, 'active',  '디지털 로그북 가동 중', true,  false, 'ATR 크리스탈은 IPA로만 부드럽게 세척하며, 측정 전 Background 스캔 및 진공/퍼지 상태를 확인하세요.', '031-299-6512 (AQT 행정실/분석지원)', 'N센터 C동 86275호 (적외선 분광분석실)', 'SESS 분광분석 엔지니어 / AQT 첨단기기센터'),
  ('EQ-RAMAN-01',     'RAMAN',                      'raman_logs',         'optical_spec',   1, 'active',  '디지털 로그북 가동 중', false, false, '레이저 안전 고글 착용 필수! 520.7 cm⁻¹ Si 피크 교정 후 사용하고 종료 시 레이저 셔터를 반드시 차단하세요.', '031-299-6512 (AQT 행정실/분석지원)', 'N센터 C동 86275호 (라만 분광분석실)', 'SESS 광학분광 엔지니어 / AQT 첨단기기센터'),
  ('EQ-WITEC-RAMAN',  'Witec Raman',                'witec_raman_logs',   'optical_spec',   2, 'active',  '정상 운영 중',          false, false, '공초점 매핑 시 레이저 파워 과다로 2D 시료가 손상되지 않도록 ND 필터를 먼저 확인하세요.', '031-299-6512 (AQT 행정실)', 'N센터 AQT 라만실', 'AQT 광학 담당자'),
  ('EQ-ULRAMAN-01',   'Ultra low Raman',            'ulraman_logs',       'optical_spec',   2, 'active',  '정상 운영 중',          false, false, 'Ultra-low frequency 노치 필터 정렬이 민감하므로 광학 부품 임의 조정을 금지합니다.', '031-299-6512 (AQT 행정실)', 'N센터 AQT 초저주파 라만실', 'AQT 광학 담당자'),
  ('EQ-PLASER-01',    'Portable laser',             'plaser_logs',        'optical_spec',   2, 'active',  '정상 운영 중',          false, false, 'Class 3B/4 레이저 반사광 차단 커튼 및 보호안경 착용 후 가동하세요.', '031-299-6512 (AQT 행정실)', 'N센터 광학측정실', 'AQT 광학 담당자'),
  ('EQ-EL-01',        'EL',                         'el_logs',            'optical_spec',   3, 'standby', '점검(비활용)',          false, false, '현재 점검(비활용) 상태입니다. 사용 가능 여부와 일정은 담당자에게 사전 문의하세요.', '031-299-6512 (AQT 행정실)', 'N센터 광학측정실', 'AQT 광학 담당자'),
  ('EQ-TRPL-02',      'TRPL 2',                     'trpl2_logs',         'optical_spec',   2, 'active',  '정상 운영 중',          false, false, '펄스 레이저 반복률 및 TCSPC 검출기 카운트율(과포화 주의)을 확인하며 측정하세요.', '031-299-6512 (AQT 행정실)', 'N센터 초고속분광실', 'AQT 광학 담당자'),
  ('EQ-FEMTO-02',     'Femto 2',                    'femto2_logs',        'optical_spec',   2, 'active',  '정상 운영 중',          false, false, '펨토초 레이저 빔라인 경로 내 이물질/손 접근 금지. 셔터 및 칠러 상태 확인 필수.', '031-299-6512 (AQT 행정실)', 'N센터 초고속분광실', 'AQT 광학 담당자'),
  ('EQ-TAS-02',       'TAS 2',                      'tas2_logs',          'optical_spec',   2, 'active',  '정상 운영 중',          false, false, 'Pump-Probe 지연 스테이지 원점 및 백색광 연속 스펙트럼 안정성을 확인하세요.', '031-299-6512 (AQT 행정실)', 'N센터 초고속분광실', 'AQT 광학 담당자'),
  ('EQ-THZ-01',       'THz 1',                      'thz1_logs',          'optical_spec',   2, 'active',  '정상 운영 중',          false, false, 'THz 경로 내 수분 흡수 방지를 위해 드라이에어/질소 퍼지 습도를 확인하세요.', '031-299-6512 (AQT 행정실)', 'N센터 테라헤르츠 분광실', 'AQT 광학 담당자'),
  ('EQ-THZ-02',       'THz 2',                      'thz2_logs',          'optical_spec',   2, 'active',  '정상 운영 중',          false, false, 'THz 이미징 스캔 전 이미터 바이어스 및 락인 앰프 위상을 점검하세요.', '031-299-6512 (AQT 행정실)', 'N센터 테라헤르츠 분광실', 'AQT 광학 담당자'),
  ('EQ-XPS-01',       'XPS',                        'xps_logs',           'surface_spm',    1, 'active',  '디지털 로그북 가동 중', false, false, '초고진공(<5×10⁻¹⁰ mbar) 인터록, 시료 홀더 접지 및 듀얼 플러드 건 상태를 반드시 점검하세요.', '031-299-6512 (AQT 행정실/표면분석지원)', 'N센터 C동 86275호 (표면분석실)', 'SESS 표면분석 엔지니어 / AQT 첨단기기센터'),
  ('EQ-AFM-01',       'AFM',                        'afm_logs',           'surface_spm',    1, 'active',  '디지털 로그북 가동 중', false, false, '캔틸레버 팁 체결 후 Laser Sum 확인 및 공진 주파수 튜닝 필수. 사용 후 Z-스테이지를 안전 높이로 복귀(Park)하세요.', '031-299-6512 (AQT 행정실/분석지원)', 'N센터 C동 86275호 (SPM 표면분석실)', 'SESS 표면분석 엔지니어 / AQT 첨단기기센터'),
  ('EQ-ALPHASTEP-01', 'Alpha-step',                 'alphastep_logs',     'surface_spm',    2, 'active',  '정상 운영 중',          false, false, '스타일러스 접촉 하중(mg)이 시료 박막을 손상시키지 않는지 확인하고 측정 후 팁을 상승 위치로 두세요.', '031-299-6512 (AQT 행정실)', 'N센터 표면형상실', 'AQT 표면분석 담당자'),
  ('EQ-PARK-AFM',     'Park AFM',                   'park_afm_logs',      'surface_spm',    2, 'active',  '정상 운영 중',          false, false, '비접촉 스캔 시 Setpoint·Gain 안정화 후 Approach하고 사용 후 헤드 커버를 닫아주세요.', '031-299-6512 (AQT 행정실)', 'N센터 SPM실', 'AQT 표면분석 담당자'),
  ('EQ-SEIKO-AFM',    'Seiko AFM',                  'seiko_afm_logs',     'surface_spm',    2, 'active',  '정상 운영 중',          false, false, 'KPFM/EFM 전도성 팁 사용 시 전기적 과전압 인가에 주의하세요.', '031-299-6512 (AQT 행정실)', 'N센터 SPM실', 'AQT 표면분석 담당자'),
  ('EQ-STM-STHEM',    'STM (STheM)',                'stm_sthem_logs',     'surface_spm',    3, 'standby', '전담/승인 사용자 전용',  false, false, 'UHV 시료 이송 및 나노탐침 접근 전 진동 제진대 상태와 전담자 입회 여부를 확인하세요.', '031-299-6512 (AQT 행정실)', 'N센터 극초고진공 STM실', 'AQT STM 전담 담당자'),
  ('EQ-STM-LT',       'STM (LT-STM)',               'stm_lt_logs',        'surface_spm',    3, 'standby', '전담/승인 사용자 전용',  false, false, '저온 크라이오스탯 헬륨/질소 잔량 및 UHV 진공 인터록 확인 후 운영합니다.', '031-299-6512 (AQT 행정실)', 'N센터 극저온 STM실', 'AQT STM 전담 담당자'),
  ('EQ-STM-VT',       'STM (VT-STM)',               'stm_vt_logs',        'surface_spm',    3, 'standby', '전담/승인 사용자 전용',  false, false, '가변 온도 스캔 시 열드리프트 안정화 및 탐침 Crash 방지 규정을 준수하세요.', '031-299-6512 (AQT 행정실)', 'N센터 극초고진공 STM실', 'AQT STM 전담 담당자'),
  ('EQ-BONDER-01',    'WireBonder',                 'wirebonder_logs',    'deposition_fab', 1, 'active',  '디지털 로그북 가동 중', false, false, '와이어 피딩/웨지 팁 정렬 확인 후 더미 패드에 테스트 본딩을 수행하고 스테이지 히터를 꺼두세요.', '031-299-6512 (AQT 클린룸지원)', '제1종합연구관 지하 81105호 (양자팹 패키징실)', 'SESS 소자공정 엔지니어 / AQT 첨단기기센터'),
  ('EQ-EBEAM-01',     'Ebeamsputter',               'ebeam_logs',         'deposition_fab', 1, 'active',  '디지털 로그북 가동 중', false, false, '냉각수 유량 및 로드락 고진공(<2×10⁻⁶ Torr) 확인 필수. 종료 후 충분히 냉각한 뒤 벤트/이송하세요.', '031-299-6512 (AQT 클린룸지원)', '제1종합연구관 지하 81105호 (양자팹 클린룸)', 'SESS 클린룸 박막공정 엔지니어 / AQT 첨단기기센터'),
  ('EQ-ALD-01',       'ALD',                        'ald_logs',           'deposition_fab', 1, 'active',  '디지털 로그북 가동 중', false, false, '전구체 가열 온도 및 배기 스크러버 정상 가동을 확인하고 공정 종료 후 N₂ 퍼지를 완료하세요.', '031-299-6512 (AQT 클린룸지원)', '제1종합연구관 지하 81105호 (양자팹 클린룸)', 'SESS 클린룸 공정 엔지니어 / AQT 첨단기기센터'),
  ('EQ-COSPUTTER-01', 'Co-sputter',                 'cosputter_logs',     'deposition_fab', 2, 'active',  '정상 운영 중',          false, false, 'RF 반사 전력(<2W) 임피던스 매칭 및 기판 회전 확인. 공정 후 타겟 냉각 시간을 준수하세요.', '031-299-6512 (AQT 클린룸지원)', '제1종합연구관 지하 81105호 (양자팹 클린룸)', 'SESS 스퍼터 전담 엔지니어 / AQT 첨단기기센터'),
  ('EQ-PLD-01',       'PLD',                        'pld_logs',           'deposition_fab', 2, 'active',  '정상 운영 중',          false, false, '엑시머 레이저 고글 착용 및 O₂ 분압/히터 승온 속도 규정을 확인하세요.', '031-299-6512 (AQT 클린룸지원)', '제1종합연구관 클린룸', 'AQT 박막증착 담당자'),
  ('EQ-ORG-EVAP',     'Organic thermal evaporator', 'org_evap_logs',      'deposition_fab', 2, 'active',  '정상 운영 중',          false, false, '유기물 크루시블 오염 교차 방지 및 QCM 크리스탈 수명 잔량을 확인하세요.', '031-299-6512 (AQT 클린룸지원)', '제1종합연구관 클린룸', 'AQT 박막증착 담당자'),
  ('EQ-UHVSPUTTER-01','UHVsputter',                 'uhvsputter_logs',    'deposition_fab', 3, 'standby', '전담 오퍼레이터 의뢰',   false, false, 'UHV 초고진공(<5×10⁻⁸ Torr) 유지 및 크라이오 펌프(<15K) 관리 장비로 오퍼레이터와 일정 조율 필수.', '031-299-6512 (AQT 클린룸지원)', '제1종합연구관 지하 81105호 (양자팹 클린룸)', 'SESS 초고진공 박막 오퍼레이터 / AQT 첨단기기센터'),
  ('EQ-6PROBE-01',    '6-probe',                    'sixprobe_logs',      'electrical_cryo',2, 'active',  '정상 운영 중',          false, false, '미세 탐침 바늘 휨 주의! 컨택 시 Z축을 미세 이송하며 측정 후 프로브를 상승시키세요.', '031-299-6512 (AQT 행정실)', 'N센터 물성·전기측정실', 'AQT 물성측정 담당자'),
  ('EQ-HALL-01',      'Hall measurement',           'hall_logs',          'electrical_cryo',2, 'active',  '정상 운영 중',          false, false, 'Van der Pauw 4단자 I-V 오믹 컨택 확인 후 자기장 인가를 진행하세요.', '031-299-6512 (AQT 행정실)', 'N센터 물성·전기측정실', 'AQT 물성측정 담당자'),
  ('EQ-PROBE-01',     'Probe station',              'probe_station_logs', 'electrical_cryo',2, 'active',  '정상 운영 중',          false, false, '고전압/고전류 컴플라이언스 한계를 설정해 소자 절연파괴를 방지하세요.', '031-299-6512 (AQT 행정실)', 'N센터 물성·전기측정실', 'AQT 물성측정 담당자'),
  ('EQ-PPMS-9T',      'PPMS-9T',                    'ppms_9t_logs',       'electrical_cryo',3, 'active',  '공동지원 / LHe 확인',   false, false, '초전도 자석(9T) Quench 방지 및 액체헬륨(LHe) 잔량 확인 필수. 퍽(Puck) 장착 전 오퍼레이터 확인 바랍니다.', '031-299-6512 (AQT 행정실)', 'N센터 저온물성실', 'AQT 저온물성 전담자'),
  ('EQ-PPMS-14T',     'PPMS-14T',                   'ppms_14t_logs',      'electrical_cryo',3, 'active',  '공동지원 / LHe 확인',   false, false, '초전도 자석(14T) 고자기장 측정 및 극저온 퍽 체결 전 담당 엔지니어 협의 필수.', '031-299-6512 (AQT 행정실)', 'N센터 저온물성실', 'AQT 저온물성 전담자')
ON CONFLICT (equipment_id) DO NOTHING;

-- 4. Security Invoker 통합 뷰 (36개 비-XRD 테이블을 1회 조회로 로딩, RLS 자동 준수)
CREATE OR REPLACE VIEW public.view_equipment_logs_unified
WITH (security_invoker = true) AS
SELECT id, session_id, 'EQ-PXRD-01'::text AS equipment_id, 'P-XRD'::text AS equipment_code, 'pxrd_logs'::text AS source_table, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.pxrd_logs
UNION ALL SELECT id, session_id, 'EQ-TEM-01'::text, 'TEM'::text, 'tem_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.tem_logs
UNION ALL SELECT id, session_id, 'EQ-TEM-02'::text, 'TEM 2 (200kV)'::text, 'tem2_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.tem2_logs
UNION ALL SELECT id, session_id, 'EQ-OM-ZEISS'::text, 'OM(Zeiss)'::text, 'om_zeiss_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.om_zeiss_logs
UNION ALL SELECT id, session_id, 'EQ-UVVIS-01'::text, 'UV-Vis'::text, 'uvvis_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.uvvis_logs
UNION ALL SELECT id, session_id, 'EQ-FTIR-01'::text, 'FT-IR'::text, 'ftir_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.ftir_logs
UNION ALL SELECT id, session_id, 'EQ-RAMAN-01'::text, 'RAMAN'::text, 'raman_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.raman_logs
UNION ALL SELECT id, session_id, 'EQ-WITEC-RAMAN'::text, 'Witec Raman'::text, 'witec_raman_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.witec_raman_logs
UNION ALL SELECT id, session_id, 'EQ-ULRAMAN-01'::text, 'Ultra low Raman'::text, 'ulraman_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.ulraman_logs
UNION ALL SELECT id, session_id, 'EQ-PLASER-01'::text, 'Portable laser'::text, 'plaser_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.plaser_logs
UNION ALL SELECT id, session_id, 'EQ-EL-01'::text, 'EL'::text, 'el_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.el_logs
UNION ALL SELECT id, session_id, 'EQ-TRPL-02'::text, 'TRPL 2'::text, 'trpl2_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.trpl2_logs
UNION ALL SELECT id, session_id, 'EQ-FEMTO-02'::text, 'Femto 2'::text, 'femto2_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.femto2_logs
UNION ALL SELECT id, session_id, 'EQ-TAS-02'::text, 'TAS 2'::text, 'tas2_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.tas2_logs
UNION ALL SELECT id, session_id, 'EQ-THZ-01'::text, 'THz 1'::text, 'thz1_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.thz1_logs
UNION ALL SELECT id, session_id, 'EQ-THZ-02'::text, 'THz 2'::text, 'thz2_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.thz2_logs
UNION ALL SELECT id, session_id, 'EQ-XPS-01'::text, 'XPS'::text, 'xps_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.xps_logs
UNION ALL SELECT id, session_id, 'EQ-AFM-01'::text, 'AFM'::text, 'afm_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.afm_logs
UNION ALL SELECT id, session_id, 'EQ-ALPHASTEP-01'::text, 'Alpha-step'::text, 'alphastep_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.alphastep_logs
UNION ALL SELECT id, session_id, 'EQ-PARK-AFM'::text, 'Park AFM'::text, 'park_afm_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.park_afm_logs
UNION ALL SELECT id, session_id, 'EQ-SEIKO-AFM'::text, 'Seiko AFM'::text, 'seiko_afm_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.seiko_afm_logs
UNION ALL SELECT id, session_id, 'EQ-STM-STHEM'::text, 'STM (STheM)'::text, 'stm_sthem_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.stm_sthem_logs
UNION ALL SELECT id, session_id, 'EQ-STM-LT'::text, 'STM (LT-STM)'::text, 'stm_lt_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.stm_lt_logs
UNION ALL SELECT id, session_id, 'EQ-STM-VT'::text, 'STM (VT-STM)'::text, 'stm_vt_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.stm_vt_logs
UNION ALL SELECT id, session_id, 'EQ-BONDER-01'::text, 'WireBonder'::text, 'wirebonder_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.wirebonder_logs
UNION ALL SELECT id, session_id, 'EQ-EBEAM-01'::text, 'Ebeamsputter'::text, 'ebeam_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.ebeam_logs
UNION ALL SELECT id, session_id, 'EQ-ALD-01'::text, 'ALD'::text, 'ald_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.ald_logs
UNION ALL SELECT id, session_id, 'EQ-COSPUTTER-01'::text, 'Co-sputter'::text, 'cosputter_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.cosputter_logs
UNION ALL SELECT id, session_id, 'EQ-PLD-01'::text, 'PLD'::text, 'pld_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.pld_logs
UNION ALL SELECT id, session_id, 'EQ-ORG-EVAP'::text, 'Organic thermal evaporator'::text, 'org_evap_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.org_evap_logs
UNION ALL SELECT id, session_id, 'EQ-UHVSPUTTER-01'::text, 'UHVsputter'::text, 'uhvsputter_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.uhvsputter_logs
UNION ALL SELECT id, session_id, 'EQ-6PROBE-01'::text, '6-probe'::text, 'sixprobe_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.sixprobe_logs
UNION ALL SELECT id, session_id, 'EQ-HALL-01'::text, 'Hall measurement'::text, 'hall_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.hall_logs
UNION ALL SELECT id, session_id, 'EQ-PROBE-01'::text, 'Probe station'::text, 'probe_station_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.probe_station_logs
UNION ALL SELECT id, session_id, 'EQ-PPMS-9T'::text, 'PPMS-9T'::text, 'ppms_9t_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.ppms_9t_logs
UNION ALL SELECT id, session_id, 'EQ-PPMS-14T'::text, 'PPMS-14T'::text, 'ppms_14t_logs'::text, reservation_no, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, purpose, parameters, memo, notes, user_id, created_at, updated_at FROM public.ppms_14t_logs;

GRANT SELECT ON public.view_equipment_logs_unified TO anon, authenticated, service_role;

-- 5. 기존 equipment_sessions에 저장된 초기 개별 장비 로그 5건 안전 이관 및 정리
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.equipment_sessions WHERE id = 1 AND equipment_id = 'EQ-BONDER-01') THEN
    INSERT INTO public.wirebonder_logs (session_id, equipment_id, equipment_code, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, parameters, memo, created_at, ultrasonic_power, bonding_force_gf, wire_type)
    SELECT 'MIG-BONDER-1', equipment_id, equipment_code, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, parameters, memo, created_at, 2.8, 45.0, 'Al 1.0 mil (25 ㎛)'
    FROM public.equipment_sessions WHERE id = 1
    ON CONFLICT (session_id) DO NOTHING;
    DELETE FROM public.equipment_sessions WHERE id = 1;
  END IF;

  IF EXISTS (SELECT 1 FROM public.equipment_sessions WHERE id = 2 AND equipment_id = 'EQ-AFM-01') THEN
    INSERT INTO public.afm_logs (session_id, equipment_id, equipment_code, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, parameters, memo, created_at, scan_mode)
    SELECT 'MIG-AFM-2', equipment_id, equipment_code, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, parameters, memo, created_at, 'Non-contact'
    FROM public.equipment_sessions WHERE id = 2
    ON CONFLICT (session_id) DO NOTHING;
    DELETE FROM public.equipment_sessions WHERE id = 2;
  END IF;

  IF EXISTS (SELECT 1 FROM public.equipment_sessions WHERE id = 3 AND equipment_id = 'EQ-XRD-01') THEN
    INSERT INTO public.xrd_logs (session_id, used_on, start_time, end_time, duration_min, status, chiller_start, vacuum_start, align, optical_align, scan_type, sample_name, sample_count, affiliation, user_name, professor, memo, created_at)
    SELECT 'MIG-XRD-3', used_on, start_time, end_time, duration_min, status, 22, 91, 'PB', 'PB', scan_type, sample_name, sample_count, affiliation, user_name, professor, memo, created_at
    FROM public.equipment_sessions WHERE id = 3
    ON CONFLICT (session_id) DO NOTHING;
    DELETE FROM public.equipment_sessions WHERE id = 3;
  END IF;

  IF EXISTS (SELECT 1 FROM public.equipment_sessions WHERE id = 4 AND equipment_id = 'EQ-RAMAN-01') THEN
    INSERT INTO public.raman_logs (session_id, equipment_id, equipment_code, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, parameters, memo, created_at, laser_wavelength, laser_power_pct)
    SELECT 'MIG-RAMAN-4', equipment_id, equipment_code, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, parameters, memo, created_at, '532 nm (Green)', 2.0
    FROM public.equipment_sessions WHERE id = 4
    ON CONFLICT (session_id) DO NOTHING;
    DELETE FROM public.equipment_sessions WHERE id = 4;
  END IF;

  IF EXISTS (SELECT 1 FROM public.equipment_sessions WHERE id = 5 AND equipment_id = 'EQ-EVAP-01') THEN
    INSERT INTO public.org_evap_logs (session_id, equipment_id, equipment_code, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, parameters, memo, created_at)
    SELECT 'MIG-EVAP-5', 'EQ-ORG-EVAP', equipment_code, used_on, start_time, end_time, duration_min, status, user_name, affiliation, professor, sample_name, sample_count, scan_type, parameters, memo, created_at
    FROM public.equipment_sessions WHERE id = 5
    ON CONFLICT (session_id) DO NOTHING;
    DELETE FROM public.equipment_sessions WHERE id = 5;
  END IF;
END $$;
