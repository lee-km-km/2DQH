-- ==============================================================================
-- [IBS 2DQH] 실서버 전수 점검(2026-12-11) 후속 DB 스키마 동기화 및 테스트 행 정리
-- ==============================================================================

-- 1. public.consumables 스키마 정비 (위치 안내 전용 컬럼 보강, 무손실 ALTER)
ALTER TABLE public.consumable_movements DROP CONSTRAINT IF EXISTS consumable_movements_consumable_id_fkey;
ALTER TABLE public.reorder_requests DROP CONSTRAINT IF EXISTS reorder_requests_consumable_id_fkey;
ALTER TABLE public.consumables ALTER COLUMN id DROP DEFAULT;
ALTER TABLE public.consumables ALTER COLUMN id TYPE TEXT USING id::text;
ALTER TABLE public.consumables ADD COLUMN IF NOT EXISTS sub_location TEXT NOT NULL DEFAULT '';
ALTER TABLE public.consumables ADD COLUMN IF NOT EXISTS specification TEXT NOT NULL DEFAULT '';
ALTER TABLE public.consumables ALTER COLUMN unit SET DEFAULT '개';
ALTER TABLE public.consumables ALTER COLUMN quantity SET DEFAULT 1;
ALTER TABLE public.consumables ALTER COLUMN min_quantity SET DEFAULT 0;
ALTER TABLE public.consumables ALTER COLUMN note SET DEFAULT '';

-- 기본 10종 소모품 초기 시드 (기존 수정 내역은 보존)
INSERT INTO public.consumables (id, name, category, location, sub_location, specification) VALUES
('CS-001', '라텍스/니트릴 글러브 (S)', '보호구', '클린룸 입구', '선반 1열 상단', '파우더프리, 박스 단위 (100매) · 소형 S 사이즈'),
('CS-002', '라텍스/니트릴 글러브 (M)', '보호구', '클린룸 입구', '선반 1열 중단', '파우더프리, 박스 단위 (100매) · 중형 M 사이즈'),
('CS-003', '라텍스/니트릴 글러브 (L)', '보호구', '클린룸 입구', '선반 1열 하단', '파우더프리, 박스 단위 (100매) · 대형 L 사이즈'),
('CS-004', '킴와이프스 (S-200)', '보호구', '3층 측정실 작업대 2', '측정대 상단 선반', '유한킴벌리 킴와이프스 소형 (200매) · 광학 기기 및 기판 린스 와이퍼'),
('CS-005', '킴테크 클린룸 와이퍼 (TX1009)', '보호구', '클린룸 벤치', '클린벤치 1번 하부 수납장', '폴리에스터 무발진 클린룸 전용 와이퍼 (9x9인치, 150매)'),
('CS-006', '테프론(PTFE) 씰링 테이프', '배관·테이프', '장비실', '가스 배관 작업대', '가스 라인, 진공 튜빙 및 피팅 씰링 전용 내열 테이프'),
('CS-007', '케이블 타이 (소형/중형)', '배관·테이프', '클린룸 글러브박스 앞', '공용 공구함 서랍 2단', '100mm / 150mm 나일론 케이블타이 모음'),
('CS-008', '파라필름 (Parafilm M)', '배관·테이프', '화학실험실 흄후드 옆', '시약 준비대 선반', 'Bemis 4인치 x 125피트 롤 밀봉 테이프'),
('CS-009', '페트리디쉬 벌크 (Petri Dish)', '보호구', '클린룸 입구', '소모품 보관 캐비닛 2층', '90x15mm 일회용 플라스틱 멸균 페트리디쉬 벌크팩'),
('CS-010', 'Scotch 3M 매직테이프 (박리용)', '배관·테이프', '클린룸 글러브박스 앞', '공용 공구함 서랍 1단', '2D flake exfoliation 기계적 박리 전용 매직테이프')
ON CONFLICT (id) DO NOTHING;

-- 2. public.chemical_logs 공용 취급일지 테이블 생성 (미존재 42P01 해소)
CREATE TABLE IF NOT EXISTS public.chemical_logs (
  id BIGSERIAL PRIMARY KEY,
  session_id TEXT UNIQUE,
  chem_id TEXT NOT NULL DEFAULT '',
  consumable_id TEXT NOT NULL DEFAULT '',
  chemical_name TEXT NOT NULL,
  cas_number TEXT NOT NULL DEFAULT '',
  handler_name TEXT NOT NULL,
  affiliation TEXT NOT NULL DEFAULT '2DQH',
  professor TEXT NOT NULL DEFAULT '',
  used_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  quantity NUMERIC NOT NULL DEFAULT 0,
  unit TEXT NOT NULL DEFAULT 'mL',
  work_location TEXT NOT NULL DEFAULT '',
  work_description TEXT NOT NULL DEFAULT '',
  ppe_checked BOOLEAN NOT NULL DEFAULT true,
  ventilation_checked BOOLEAN NOT NULL DEFAULT true,
  initial_stock NUMERIC,
  remaining_stock NUMERIC,
  remaining_qty TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_chemical_logs_used_at_desc ON public.chemical_logs (used_at DESC);
CREATE INDEX IF NOT EXISTS idx_chemical_logs_chem_id ON public.chemical_logs (chem_id);

ALTER TABLE public.chemical_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS chemical_logs_select_public ON public.chemical_logs;
DROP POLICY IF EXISTS chemical_logs_insert_public ON public.chemical_logs;
DROP POLICY IF EXISTS chemical_logs_admin_manage ON public.chemical_logs;
DROP POLICY IF EXISTS chemical_logs_admin_update ON public.chemical_logs;
DROP POLICY IF EXISTS chemical_logs_admin_delete ON public.chemical_logs;

CREATE POLICY chemical_logs_select_public ON public.chemical_logs
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY chemical_logs_insert_public ON public.chemical_logs
  FOR INSERT TO anon, authenticated
  WITH CHECK (length(trim(coalesce(handler_name, ''))) > 0 AND length(trim(coalesce(chemical_name, ''))) > 0 AND quantity >= 0);

CREATE POLICY chemical_logs_admin_update ON public.chemical_logs
  FOR UPDATE TO authenticated
  USING ((SELECT coalesce(public.is_admin(), false)))
  WITH CHECK ((SELECT coalesce(public.is_admin(), false)));

CREATE POLICY chemical_logs_admin_delete ON public.chemical_logs
  FOR DELETE TO authenticated
  USING ((SELECT coalesce(public.is_admin(), false)));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.chemical_logs TO anon, authenticated, service_role;
GRANT USAGE, SELECT ON SEQUENCE public.chemical_logs_id_seq TO anon, authenticated, service_role;

-- 3. public.chemicals_master 시약장 사용자 등록/수정/폐기 동기화 테이블 생성
CREATE TABLE IF NOT EXISTS public.chemicals_master (
  id TEXT PRIMARY KEY,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_deleted BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.chemicals_master ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS chemicals_master_select_public ON public.chemicals_master;
DROP POLICY IF EXISTS chemicals_master_insert_public ON public.chemicals_master;
DROP POLICY IF EXISTS chemicals_master_update_admin ON public.chemicals_master;
DROP POLICY IF EXISTS chemicals_master_delete_admin ON public.chemicals_master;

CREATE POLICY chemicals_master_select_public ON public.chemicals_master
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY chemicals_master_insert_public ON public.chemicals_master
  FOR INSERT TO anon, authenticated
  WITH CHECK ((length(trim(coalesce(id, ''))) >= 1 AND is_deleted = false) OR (SELECT coalesce(public.is_admin(), false)));

CREATE POLICY chemicals_master_update_admin ON public.chemicals_master
  FOR UPDATE TO authenticated
  USING ((SELECT coalesce(public.is_admin(), false)))
  WITH CHECK ((SELECT coalesce(public.is_admin(), false)));

CREATE POLICY chemicals_master_delete_admin ON public.chemicals_master
  FOR DELETE TO authenticated
  USING ((SELECT coalesce(public.is_admin(), false)));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.chemicals_master TO anon, authenticated, service_role;

-- 4. 전수 점검 중 생성된 비품/대여 테스트 행 2건 정리
DELETE FROM public.loans WHERE id = 27 AND asset_id = 'QA-ASSET-999';
DELETE FROM public.assets WHERE id = 'QA-ASSET-999';
