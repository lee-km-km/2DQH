// ==========================================================================
// [2DQH 연구장비 37종 독립 워크스페이스 엔진 · 5대 카테고리 레이아웃 · 개별 DB 테이블 라우팅]
// ==========================================================================
(function initEquipmentWorkspacesEngine(){
  const CONFIG_STORAGE_KEY = 'labstock_equipment_configs_v1';
  const USER_SCHEMA_OVERRIDE_KEY = 'labstock_user_schema_override_v1';

  const CANONICAL_CATEGORY_META = {
    structural:  { ko: '구조분석',   en: 'Structural' },
    optical:     { ko: '광학·분광',  en: 'Optical' },
    surface:     { ko: '표면·형상',  en: 'Surface/SPM' },
    electrical:  { ko: '물성·전기',  en: 'Electrical' },
    deposition:  { ko: '박막·증착',  en: 'Deposition' },
    fabrication: { ko: '공정·패키징', en: 'Fabrication' }
  };

  const LAYOUT_TEMPLATES = {
    structural_em: {
      key: 'structural_em',
      badge: '구조분석',
      badgeEn: 'Structural',
      icon: '🔬',
      accentColor: '#3730a3',
      accentBg: 'rgba(55, 48, 163, 0.08)',
      accentBorder: 'rgba(99, 102, 241, 0.28)',
      safetyTitle: '고전압 · X-선 / 전자빔 · 진공/냉각수 인터록 점검',
      safetyTitleEn: 'HV / X-Ray / Electron Beam & Vacuum Interlock Check',
      highlights: ['칠러/냉각수 온도', '컬럼·광학 진공도', '출력/고압 안전복귀'],
      highlightsEn: ['Chiller Temp', 'Vacuum Level', 'Safe Standby Reset']
    },
    optical_spec: {
      key: 'optical_spec',
      badge: '광학·분광',
      badgeEn: 'Optical',
      icon: '🌈',
      accentColor: '#0e7490',
      accentBg: 'rgba(14, 116, 144, 0.08)',
      accentBorder: 'rgba(6, 182, 212, 0.28)',
      safetyTitle: '레이저 안전 고글 · 셔터 차단 · 파장/백그라운드 교정',
      safetyTitleEn: 'Laser Safety Goggles · Shutter Interlock · Baseline/Calibration',
      highlights: ['파장/대물렌즈', '파워·적분시간', '백그라운드/교정'],
      highlightsEn: ['Wavelength / Lens', 'Power & Int. Time', 'Calibration / Purge']
    },
    surface_spm: {
      key: 'surface_spm',
      badge: '표면·형상',
      badgeEn: 'Surface/SPM',
      icon: '📐',
      accentColor: '#047857',
      accentBg: 'rgba(4, 120, 87, 0.08)',
      accentBorder: 'rgba(16, 185, 129, 0.28)',
      safetyTitle: '탐침/팁 충돌 방지 · 시료 홀더 접지 · 초고진공 게이트 밸브 점검',
      safetyTitleEn: 'Probe/Tip Crash Guard · Sample Grounding · UHV Gate Valve Check',
      highlights: ['팁/탐침 안전복귀', '진공도/레이저 합', '스캔/분석 모드'],
      highlightsEn: ['Tip Park / Withdraw', 'Vacuum / Laser Sum', 'Scan / Analyzer Mode']
    },
    deposition_fab: {
      key: 'deposition_fab',
      badge: '박막·증착',
      badgeEn: 'Deposition',
      icon: '⚛️',
      accentColor: '#6d28d9',
      accentBg: 'rgba(109, 40, 217, 0.08)',
      accentBorder: 'rgba(139, 92, 246, 0.28)',
      safetyTitle: '클린룸 공정 레시피 · 가스/전구체 퍼지 · 냉각수 및 배기 스크러버 확인',
      safetyTitleEn: 'Cleanroom Recipe · Gas/Precursor Purge · Cooling & Exhaust Scrubber',
      highlights: ['기저 진공도/압력', '소스·레시피/파워', '공정 후 퍼지·냉각'],
      highlightsEn: ['Base Vacuum / Press', 'Target / Recipe', 'Post-Process Purge']
    },
    electrical_cryo: {
      key: 'electrical_cryo',
      badge: '물성·전기',
      badgeEn: 'Electrical',
      icon: '🧲',
      accentColor: '#b45309',
      accentBg: 'rgba(180, 83, 9, 0.08)',
      accentBorder: 'rgba(245, 158, 11, 0.28)',
      safetyTitle: '극저온 헬륨(LHe)/자석 Quench 방지 · 전류/전압 컴플라이언스 · 프로브 보호',
      safetyTitleEn: 'Cryogen & Magnet Quench Safety · I-V Compliance · Probe Care',
      highlights: ['온도/자기장 범위', '컴플라이언스/전류', '컨택/프로브 해제'],
      highlightsEn: ['Temp / Field Range', 'Compliance Limit', 'Probe Lift & Safe']
    }
  };

  // 37종 표준 테이블 · 레이아웃 · 초기 Tier 매핑
  const PRESET_PROFILES = {
    'EQ-XRD-01':       { code: 'XRD',                        table: 'xrd_logs',           layout: 'structural_em',  tier: 1, booking: true,  afterHours: true },
    'EQ-PXRD-01':      { code: 'P-XRD',                      table: 'pxrd_logs',          layout: 'structural_em',  tier: 1, booking: false },
    'EQ-TEM-01':       { code: 'TEM',                        table: 'tem_logs',           layout: 'structural_em',  tier: 3, booking: false },
    'EQ-TEM-02':       { code: 'TEM 2 (200kV)',              table: 'tem2_logs',          layout: 'structural_em',  tier: 2, booking: false },
    'EQ-OM-ZEISS':     { code: 'OM(Zeiss)',                  table: 'om_zeiss_logs',      layout: 'optical_spec',   tier: 1, booking: true  },
    'EQ-UVVIS-01':     { code: 'UV-Vis',                     table: 'uvvis_logs',         layout: 'optical_spec',   tier: 1, booking: true  },
    'EQ-FTIR-01':      { code: 'FT-IR',                      table: 'ftir_logs',          layout: 'optical_spec',   tier: 1, booking: true  },
    'EQ-RAMAN-01':     { code: 'RAMAN',                      table: 'raman_logs',         layout: 'optical_spec',   tier: 1, booking: false },
    'EQ-WITEC-RAMAN':  { code: 'Witec Raman',                table: 'witec_raman_logs',   layout: 'optical_spec',   tier: 2, booking: false },
    'EQ-ULRAMAN-01':   { code: 'Ultra low Raman',            table: 'ulraman_logs',       layout: 'optical_spec',   tier: 2, booking: false },
    'EQ-PLASER-01':    { code: 'Portable laser',             table: 'plaser_logs',        layout: 'optical_spec',   tier: 2, booking: false },
    'EQ-EL-01':        { code: 'EL',                         table: 'el_logs',            layout: 'optical_spec',   tier: 3, booking: false },
    'EQ-TRPL-02':      { code: 'TRPL 2',                     table: 'trpl2_logs',         layout: 'optical_spec',   tier: 2, booking: false },
    'EQ-FEMTO-02':     { code: 'Femto 2',                    table: 'femto2_logs',        layout: 'optical_spec',   tier: 2, booking: false },
    'EQ-TAS-02':       { code: 'TAS 2',                      table: 'tas2_logs',          layout: 'optical_spec',   tier: 2, booking: false },
    'EQ-THZ-01':       { code: 'THz 1',                      table: 'thz1_logs',          layout: 'optical_spec',   tier: 2, booking: false },
    'EQ-THZ-02':       { code: 'THz 2',                      table: 'thz2_logs',          layout: 'optical_spec',   tier: 2, booking: false },
    'EQ-XPS-01':       { code: 'XPS',                        table: 'xps_logs',           layout: 'surface_spm',    tier: 1, booking: false },
    'EQ-AFM-01':       { code: 'AFM',                        table: 'afm_logs',           layout: 'surface_spm',    tier: 1, booking: false },
    'EQ-ALPHASTEP-01': { code: 'Alpha-step',                 table: 'alphastep_logs',     layout: 'surface_spm',    tier: 2, booking: false },
    'EQ-PARK-AFM':     { code: 'Park AFM',                   table: 'park_afm_logs',      layout: 'surface_spm',    tier: 2, booking: false },
    'EQ-SEIKO-AFM':    { code: 'Seiko AFM',                  table: 'seiko_afm_logs',     layout: 'surface_spm',    tier: 2, booking: false },
    'EQ-STM-STHEM':    { code: 'STM (STheM)',                table: 'stm_sthem_logs',     layout: 'surface_spm',    tier: 3, booking: false },
    'EQ-STM-LT':       { code: 'STM (LT-STM)',               table: 'stm_lt_logs',        layout: 'surface_spm',    tier: 3, booking: false },
    'EQ-STM-VT':       { code: 'STM (VT-STM)',               table: 'stm_vt_logs',        layout: 'surface_spm',    tier: 3, booking: false },
    'EQ-BONDER-01':    { code: 'WireBonder',                 table: 'wirebonder_logs',    layout: 'deposition_fab', tier: 1, booking: false },
    'EQ-EBEAM-01':     { code: 'Ebeamsputter',               table: 'ebeam_logs',         layout: 'deposition_fab', tier: 1, booking: false },
    'EQ-ALD-01':       { code: 'ALD',                        table: 'ald_logs',           layout: 'deposition_fab', tier: 1, booking: false },
    'EQ-COSPUTTER-01': { code: 'Co-sputter',                 table: 'cosputter_logs',     layout: 'deposition_fab', tier: 2, booking: false },
    'EQ-PLD-01':       { code: 'PLD',                        table: 'pld_logs',           layout: 'deposition_fab', tier: 2, booking: false },
    'EQ-ORG-EVAP':     { code: 'Organic thermal evaporator', table: 'org_evap_logs',      layout: 'deposition_fab', tier: 2, booking: false },
    'EQ-UHVSPUTTER-01':{ code: 'UHVsputter',                 table: 'uhvsputter_logs',    layout: 'deposition_fab', tier: 3, booking: false },
    'EQ-6PROBE-01':    { code: '6-probe',                    table: 'sixprobe_logs',      layout: 'electrical_cryo',tier: 2, booking: false },
    'EQ-HALL-01':      { code: 'Hall measurement',           table: 'hall_logs',          layout: 'electrical_cryo',tier: 2, booking: false },
    'EQ-PROBE-01':     { code: 'Probe station',              table: 'probe_station_logs', layout: 'electrical_cryo',tier: 2, booking: false },
    'EQ-PPMS-9T':      { code: 'PPMS-9T',                    table: 'ppms_9t_logs',       layout: 'electrical_cryo',tier: 3, booking: false },
    'EQ-PPMS-14T':     { code: 'PPMS-14T',                   table: 'ppms_14t_logs',      layout: 'electrical_cryo',tier: 3, booking: false }
  };

  // 추가 26종 장비 전용 스키마 (기존 11종은 app.js EQUIPMENT_SCHEMAS + 여기서 보강/확장)
  const EXTRA_SCHEMAS = {
    'P-XRD': {
      name: 'P-XRD (분말 X선 회절분석기)',
      readings: [
        { key: 'tube_kv', label: 'X-Ray Tube Voltage', unit: 'kV', step: 1, placeholder: '40', warnMin: 20, warnMax: 45 },
        { key: 'tube_ma', label: 'Tube Current', unit: 'mA', step: 5, placeholder: '40', warnMin: 10, warnMax: 50 }
      ],
      checks: [
        { key: 'holder_clean_ok', label: '시료 홀더 장착 및 챔버 오염 없음 확인 (Holder OK)' },
        { key: 'interlock_ok', label: '차폐 도어 인터록 및 냉각수 유량 정상 확인 (Interlock OK)' },
        { key: 'standby_reset_ok', label: '측정 종료 후 출력 대기 상태 전환 확인 (Standby OK)' }
      ],
      options: [
        { key: 'holder_type', label: 'Sample Stage', choices: ['Zero-Background Si', 'Standard Powder Holder', 'Rotating Cap'], default: 'Zero-Background Si' }
      ],
      scanTypes: ['2θ Powder Scan (5°~80°)', 'Low-Angle Scan', 'Phase Identification']
    },
    'TEM 2 (200kV)': {
      name: 'TEM 2 (200 kV 투과전자현미경)',
      readings: [
        { key: 'col_vacuum', label: 'Column Vacuum', unit: '×10⁻⁵ Pa', step: 0.1, placeholder: '1.8', warnMax: 4.0 },
        { key: 'emission_current', label: 'Beam Current', unit: 'μA', step: 1, placeholder: '95' }
      ],
      checks: [
        { key: 'cold_trap_ok', label: '액체질소 트랩 충전 확인 (Cold Trap OK)' },
        { key: 'holder_retracted_ok', label: '시료 홀더 반출 및 컬럼 밸브 차단 확인 (Valve Closed)' }
      ],
      options: [
        { key: 'acc_voltage', label: 'Acc. Voltage', choices: ['80 kV', '120 kV', '200 kV'], default: '200 kV' }
      ],
      scanTypes: ['Bright Field (BF)', 'HR-TEM', 'SAED Diffraction', 'EDS Element Map']
    },
    'OM(Zeiss)': {
      name: 'OM (Zeiss 고정밀 광학현미경)',
      readings: [
        { key: 'light_pct', label: '조명 밝기 (Light Intensity)', unit: '%', step: 5, placeholder: '40', warnMax: 95 }
      ],
      checks: [
        { key: 'objective_clear_ok', label: '고배율 대물렌즈 시료 충돌 없음 확인 (Objective Clear)' },
        { key: 'lamp_off_ok', label: '사용 종료 후 광원 OFF 및 더스트 커버 닫기 (Cover Closed)' }
      ],
      options: [
        { key: 'objective', label: '사용 대물렌즈 배율', choices: ['5×', '10×', '20×', '50×', '100×'], default: '50×' },
        { key: 'contrast_mode', label: '관찰 모드', choices: ['Bright Field (BF)', 'Dark Field (DF)', 'DIC / Polarized'], default: 'Bright Field (BF)' }
      ],
      scanTypes: ['2D Flake 광학 선별', '소자 전극 패턴 정렬 검사', 'Large-Area Stitching']
    },
    'UV-Vis': {
      name: 'UV-Vis (자외선-가시광선 분광광도계)',
      readings: [
        { key: 'wl_start', label: '시작 파장 (Start λ)', unit: 'nm', step: 10, placeholder: '200' },
        { key: 'wl_end', label: '종료 파장 (End λ)', unit: 'nm', step: 10, placeholder: '900' }
      ],
      checks: [
        { key: 'baseline_ok', label: 'Baseline / Dark 참조 보정 완료 (Baseline OK)' },
        { key: 'holder_clean_ok', label: '큐벳/시료 챔버 오염 제거 및 덮개 닫음 (Chamber Clean)' }
      ],
      options: [
        { key: 'meas_mode', label: '측정 모드', choices: ['Transmittance (%T)', 'Absorbance (A)', 'Diffuse Reflectance (%R)'], default: 'Absorbance (A)' }
      ],
      scanTypes: ['Bandgap Tauc Plot', 'Film Transmittance', 'Solution Absorption']
    },
    'Witec Raman': {
      name: 'Witec Raman (공초점 라만 현미경)',
      readings: [
        { key: 'laser_power', label: 'Laser Power', unit: 'mW', step: 0.5, placeholder: '2.0', warnMax: 20 },
        { key: 'int_time', label: 'Integration Time', unit: 's', step: 0.1, placeholder: '1.0' }
      ],
      checks: [
        { key: 'si_calib_ok', label: '520.7 cm⁻¹ Si 피크 교정 확인 (Si Calibrated)' },
        { key: 'shutter_ok', label: '종료 시 레이저 안전 셔터 차단 확인 (Shutter Closed)' }
      ],
      options: [
        { key: 'wavelength', label: 'Excitation λ', choices: ['532 nm', '633 nm', '488 nm'], default: '532 nm' },
        { key: 'grating', label: 'Grating', choices: ['600 g/mm', '1800 g/mm'], default: '1800 g/mm' }
      ],
      scanTypes: ['2D Confocal Mapping', 'Single Point Spectrum', 'PL Spectral Mapping']
    },
    'Ultra low Raman': {
      name: 'Ultra low Raman (초저주파 라만 분광기)',
      readings: [
        { key: 'laser_power', label: 'Laser Power', unit: 'mW', step: 0.2, placeholder: '1.0', warnMax: 10 },
        { key: 'int_time', label: 'Integration Time', unit: 's', step: 0.5, placeholder: '10.0' }
      ],
      checks: [
        { key: 'notch_filter_ok', label: 'Ultra-low 노치 필터 무단 조작 없음 확인 (Filter Safe)' },
        { key: 'shutter_ok', label: '레이저 안전 셔터 차단 및 고글 복귀 (Shutter Closed)' }
      ],
      options: [
        { key: 'freq_range', label: '저파수 대역', choices: ['5 ~ 200 cm⁻¹ (Shear/Breathing)', '10 ~ 500 cm⁻¹'], default: '5 ~ 200 cm⁻¹ (Shear/Breathing)' }
      ],
      scanTypes: ['Interlayer Shear/Breathing Mode', 'Polarized Low-Freq Raman']
    },
    'Portable laser': {
      name: 'Portable laser (포터블 광학 레이저 셋업)',
      readings: [
        { key: 'power_mw', label: '출력 파워', unit: 'mW', step: 0.5, placeholder: '5.0' }
      ],
      checks: [
        { key: 'goggles_ok', label: '레이저 보안경 착용 및 커튼 차폐 확인 (Laser Safety OK)' },
        { key: 'power_off_ok', label: '종료 후 전원 차단 및 키 스위치 해제 (Power Off)' }
      ],
      options: [
        { key: 'wavelength', label: 'Laser Wavelength', choices: ['405 nm', '532 nm', '633 nm', '785 nm'], default: '532 nm' }
      ],
      scanTypes: ['Photocurrent / Optoelectronic', 'Annealing / Exposure']
    },
    'EL': {
      name: 'EL (전기발광 측정 시스템)',
      readings: [
        { key: 'bias_v', label: '인가 전압', unit: 'V', step: 0.5, placeholder: '5.0' },
        { key: 'current_ma', label: '인가 전류', unit: 'mA', step: 0.1, placeholder: '1.0' }
      ],
      checks: [
        { key: 'darkbox_ok', label: '암실 박스 차광 및 검출기 과포화 방지 확인' }
      ],
      options: [
        { key: 'sweep_mode', label: '측정 방식', choices: ['Constant Bias EL', 'J-V-L Sweep'], default: 'Constant Bias EL' }
      ],
      scanTypes: ['EL Spectrum', 'Quantum Efficiency']
    },
    'TRPL 2': {
      name: 'TRPL 2 (시간분해 광발광 분광기)',
      readings: [
        { key: 'rep_rate', label: 'Pulse Rep. Rate', unit: 'MHz', step: 1, placeholder: '20' },
        { key: 'power_uw', label: 'Excitation Power', unit: 'μW', step: 5, placeholder: '50' }
      ],
      checks: [
        { key: 'count_rate_ok', label: 'TCSPC 검출기 포화율 5% 미만 유지 확인 (Detector Safe)' },
        { key: 'shutter_ok', label: '종료 시 펄스 레이저 셔터 차단 (Shutter Closed)' }
      ],
      options: [
        { key: 'pump_wl', label: 'Excitation Wavelength', choices: ['375 nm', '405 nm', '485 nm', '532 nm'], default: '405 nm' }
      ],
      scanTypes: ['Lifetime Decay Curve (TCSPC)', 'Fluorescence Lifetime Mapping']
    },
    'Femto 2': {
      name: 'Femto 2 (펨토초 초고속 레이저 시스템)',
      readings: [
        { key: 'pump_power', label: 'Pump Power', unit: 'mW', step: 5, placeholder: '100' },
        { key: 'chiller_temp', label: '레이저 칠러 온도', unit: '°C', step: 0.5, placeholder: '21.0', warnMin: 18, warnMax: 24 }
      ],
      checks: [
        { key: 'beam_path_ok', label: '광학 테이블 빔라인 안전 차단막 확인 (Beam Path Clear)' },
        { key: 'shutter_ok', label: '메인 레이저 셔터 차단 및 대기 전환 확인 (Shutter Closed)' }
      ],
      options: [
        { key: 'mode', label: 'Operation Mode', choices: ['800 nm Amplifier', 'OPA Tunable Pump', 'SHG 400 nm'], default: '800 nm Amplifier' }
      ],
      scanTypes: ['Ultrafast Pump-Probe', 'Nonlinear Optics (SHG/THG)']
    },
    'TAS 2': {
      name: 'TAS 2 (과도흡수 분광기)',
      readings: [
        { key: 'pump_fluence', label: 'Pump Fluence', unit: 'μJ/cm²', step: 1, placeholder: '20' },
        { key: 'delay_max', label: 'Max Delay', unit: 'ps', step: 100, placeholder: '3000' }
      ],
      checks: [
        { key: 'delay_home_ok', label: '지연 스테이지 원점 복귀 확인 (Stage Homed)' },
        { key: 'shutter_ok', label: '레이저 셔터 차단 및 프로브 광원 종료 확인 (Shutters Closed)' }
      ],
      options: [
        { key: 'probe_band', label: 'Probe Spectral Band', choices: ['UV-Vis (350~750 nm)', 'NIR (850~1500 nm)'], default: 'UV-Vis (350~750 nm)' }
      ],
      scanTypes: ['Exciton / Carrier Dynamics', '2D Electronic Spectroscopy']
    },
    'THz 1': {
      name: 'THz 1 (테라헤르츠 시간영역 분광기)',
      readings: [
        { key: 'humidity_pct', label: '챔버 습도 (Purge RH)', unit: '%', step: 0.5, placeholder: '1.5', warnMax: 5.0 }
      ],
      checks: [
        { key: 'purge_ok', label: '드라이에어/질소 퍼지 밸브 정상 개방 확인 (Purge OK)' },
        { key: 'bias_off_ok', label: '종료 후 이미터 바이어스 0V 복귀 확인 (Bias Off)' }
      ],
      options: [
        { key: 'geom', label: 'Measurement Geometry', choices: ['Transmission', 'Reflection', 'OPTP (Optical Pump-THz Probe)'], default: 'Transmission' }
      ],
      scanTypes: ['Complex Conductivity / Refractive Index', 'THz-TDS Waveform']
    },
    'THz 2': {
      name: 'THz 2 (테라헤르츠 분광/이미징 시스템)',
      readings: [
        { key: 'humidity_pct', label: '챔버 습도 (Purge RH)', unit: '%', step: 0.5, placeholder: '1.8', warnMax: 5.0 }
      ],
      checks: [
        { key: 'purge_ok', label: '퍼지 가스 차단/유지 절차 완료 (Purge Checked)' },
        { key: 'bias_off_ok', label: '바이어스 및 락인 앰프 대기 전환 확인 (Standby OK)' }
      ],
      options: [
        { key: 'geom', label: 'Scan Mode', choices: ['THz Spectroscopy', '2D THz Imaging'], default: 'THz Spectroscopy' }
      ],
      scanTypes: ['Sheet Conductivity Mapping', 'Broadband THz Transmission']
    },
    'Alpha-step': {
      name: 'Alpha-step (단차 측정기 / 프로파일러)',
      readings: [
        { key: 'stylus_force', label: 'Stylus Force', unit: 'mg', step: 0.5, placeholder: '3.0', warnMax: 15.0 },
        { key: 'scan_len', label: 'Scan Length', unit: '㎛', step: 100, placeholder: '1000' }
      ],
      checks: [
        { key: 'stylus_up_ok', label: '측정 종료 후 스타일러스 상승 위치 복귀 확인 (Stylus Raised)' },
        { key: 'stage_clean_ok', label: '시료 스테이지 이물질 청소 확인 (Stage Clean)' }
      ],
      options: [
        { key: 'scan_speed', label: 'Scan Speed', choices: ['20 ㎛/s (정밀)', '50 ㎛/s (표준)', '100 ㎛/s (고속)'], default: '50 ㎛/s (표준)' }
      ],
      scanTypes: ['Film Thickness Step Height', 'Surface Roughness Profile']
    },
    'Park AFM': {
      name: 'Park AFM (고분해능 원자간력현미경)',
      readings: [
        { key: 'setpoint', label: 'Setpoint / Amplitude', unit: 'nm', step: 1, placeholder: '15' },
        { key: 'scan_rate', label: 'Scan Rate', unit: 'Hz', step: 0.1, placeholder: '0.8' }
      ],
      checks: [
        { key: 'tip_parked_ok', label: 'Z-stage Z-limit 복귀 및 팁 손상 없음 확인 (Retracted OK)' },
        { key: 'cover_closed_ok', label: '방진/음향 챔버 도어 닫음 확인 (Enclosure Closed)' }
      ],
      options: [
        { key: 'mode', label: 'AFM Mode', choices: ['Non-contact (NC-AFM)', 'PinPoint Nanomechanical', 'KPFM / EFM', 'c-AFM'], default: 'Non-contact (NC-AFM)' }
      ],
      scanTypes: ['Topography / Phase', 'Surface Potential (KPFM)', 'Conductive Current Map']
    },
    'Seiko AFM': {
      name: 'Seiko AFM (다기능 주사탐침현미경)',
      readings: [
        { key: 'drive_freq', label: 'Resonance Freq.', unit: 'kHz', step: 1, placeholder: '300' },
        { key: 'scan_rate', label: 'Scan Rate', unit: 'Hz', step: 0.1, placeholder: '0.5' }
      ],
      checks: [
        { key: 'tip_parked_ok', label: '스캔 종료 후 Z-스테이지 후퇴 확인 (Stage Parked)' },
        { key: 'laser_off_ok', label: '헤드 정렬 레이저 차단/원복 확인 (Laser Reset)' }
      ],
      options: [
        { key: 'mode', label: 'Scan Mode', choices: ['DFM (Dynamic Force)', 'Contact Mode', 'KFM / MFM'], default: 'DFM (Dynamic Force)' }
      ],
      scanTypes: ['Surface Morphology', 'Magnetic / Electrostatic Domain']
    },
    'STM (STheM)': {
      name: 'STM (STheM 나노열·주사터널링현미경)',
      readings: [
        { key: 'uhv_press', label: 'UHV Base Pressure', unit: '×10⁻¹⁰ Torr', step: 0.5, placeholder: '1.5', warnMax: 5.0 },
        { key: 'sample_bias', label: 'Sample Bias', unit: 'V', step: 0.1, placeholder: '1.0' }
      ],
      checks: [
        { key: 'isolator_ok', label: '제진대(Air Table) 및 터널링 팁 안전 후퇴 확인 (Tip Safe)' }
      ],
      options: [
        { key: 'meas_type', label: '측정 기법', choices: ['Constant-Current STM', 'SThM Thermal Mapping', 'STS dI/dV'], default: 'Constant-Current STM' }
      ],
      scanTypes: ['Atomic Lattice Imaging', 'Scanning Thermal Microscopy']
    },
    'STM (LT-STM)': {
      name: 'STM (LT-STM 극저온 주사터널링현미경)',
      readings: [
        { key: 'stm_temp', label: 'STM Head Temp', unit: 'K', step: 0.1, placeholder: '4.5', warnMax: 80 },
        { key: 'uhv_press', label: 'UHV Pressure', unit: '×10⁻¹¹ Torr', step: 0.5, placeholder: '5.0' }
      ],
      checks: [
        { key: 'cryo_level_ok', label: 'LHe/LN₂ 크라이오스탯 냉매 잔량 확인 (Cryogen OK)' },
        { key: 'tip_retracted_ok', label: '탐침 안전 후퇴 및 게이트 밸브 닫힘 확인 (Tip Retracted)' }
      ],
      options: [
        { key: 'mode', label: 'Analysis Mode', choices: ['Atomic STM (4.5K)', 'STS / QPI Mapping', 'Manipulated Tip'], default: 'Atomic STM (4.5K)' }
      ],
      scanTypes: ['Sub-meV dI/dV STS', 'Atomic Resolution Topography']
    },
    'STM (VT-STM)': {
      name: 'STM (VT-STM 가변온도 주사터널링현미경)',
      readings: [
        { key: 'stage_temp', label: 'Stage Temp', unit: 'K', step: 1, placeholder: '77' },
        { key: 'uhv_press', label: 'UHV Pressure', unit: '×10⁻¹⁰ Torr', step: 0.5, placeholder: '2.0' }
      ],
      checks: [
        { key: 'thermal_stable_ok', label: '열드리프트 안정화 및 탐침 후퇴 확인 (Thermal & Tip Safe)' }
      ],
      options: [
        { key: 'temp_regime', label: '온도 대역', choices: ['Room Temp (300K)', 'LN₂ Cooled (~77K)', 'Heated Variable T'], default: 'LN₂ Cooled (~77K)' }
      ],
      scanTypes: ['Temperature-Dependent STS', 'Surface Reconstruction']
    },
    'PLD': {
      name: 'PLD (펄스 레이저 증착기)',
      readings: [
        { key: 'base_press', label: 'Base Vacuum', unit: '×10⁻⁶ Torr', step: 0.1, placeholder: '2.0', warnMax: 6.0 },
        { key: 'substrate_temp', label: 'Substrate Temp', unit: '°C', step: 10, placeholder: '650' }
      ],
      checks: [
        { key: 'laser_goggles_ok', label: '엑시머 레이저 보안경 및 셔터 인터록 확인 (Laser Safe)' },
        { key: 'heater_cooled_ok', label: '종료 후 기판 히터 램프다운 냉각 확인 (Cooled Down)' }
      ],
      options: [
        { key: 'gas_env', label: '분위기 가스', choices: ['High Vacuum', 'O₂ Reactive', 'Ar Buffer'], default: 'O₂ Reactive' }
      ],
      scanTypes: ['Epitaxial Oxide Film', '2D / Complex Heterostructure']
    },
    'Organic thermal evaporator': {
      name: 'Organic thermal evaporator (유기/금속 열증착기)',
      readings: [
        { key: 'base_press', label: 'Base Vacuum', unit: '×10⁻⁶ Torr', step: 0.1, placeholder: '3.0', warnMax: 8.0 },
        { key: 'dep_rate', label: 'Deposition Rate', unit: 'Å/s', step: 0.1, placeholder: '0.5' }
      ],
      checks: [
        { key: 'crystal_ok', label: 'QCM 두께 센서 크리스탈 잔여수명 점검 (QCM OK)' },
        { key: 'cooled_ok', label: '도가니 냉각 완료 및 셔터 닫힘 확인 (Cooled & Closed)' }
      ],
      options: [
        { key: 'source_mat', label: '증착 물질', choices: ['Cr / Au Electrode', 'Ag / Al Contact', 'C60 / PTCDA Organic', 'Pentacene / Rubrene'], default: 'Cr / Au Electrode' }
      ],
      scanTypes: ['Top Contact Electrode', 'Organic Thin Film']
    },
    '6-probe': {
      name: '6-probe (다중탐침 전기측정 스테이션)',
      readings: [
        { key: 'compliance_ma', label: 'Compliance Current', unit: 'mA', step: 0.1, placeholder: '1.0' }
      ],
      checks: [
        { key: 'probes_up_ok', label: '측정 종료 후 모든 프로브 팁 상승 복귀 확인 (Probes Lifted)' },
        { key: 'source_off_ok', label: 'SMU 출력 OFF 확인 (Output Off)' }
      ],
      options: [
        { key: 'meas_type', label: '측정 구성', choices: ['2-Terminal I-V', '3-Terminal FET Transfer/Output', '4-Terminal Hall / Sheet R'], default: '3-Terminal FET Transfer/Output' }
      ],
      scanTypes: ['Id-Vg Transfer Curve', 'Id-Vd Output Curve', '4-Point Sheet Resistance']
    },
    'Hall measurement': {
      name: 'Hall measurement (홀 효과 전하수송 측정기)',
      readings: [
        { key: 'mag_field_t', label: 'Magnetic Field', unit: 'T', step: 0.1, placeholder: '0.5' },
        { key: 'excitation_ma', label: 'Excitation Current', unit: 'mA', step: 0.05, placeholder: '0.1' }
      ],
      checks: [
        { key: 'ohmic_ok', label: 'Van der Pauw 4단자 오믹 컨택 선형성 검증 완료 (Ohmic OK)' },
        { key: 'magnet_zero_ok', label: '종료 후 자기장 0T 복귀 확인 (Field Reset)' }
      ],
      options: [
        { key: 'temp_mode', label: '측정 온도', choices: ['Room Temp (300K)', 'LN₂ Cryostat (77~300K)'], default: 'Room Temp (300K)' }
      ],
      scanTypes: ['Carrier Mobility & Density', 'Resistivity / Hall Coefficient']
    },
    'Probe station': {
      name: 'Probe station (반도체 프로브 스테이션)',
      readings: [
        { key: 'compliance_ma', label: 'Current Compliance', unit: 'mA', step: 0.5, placeholder: '5.0' },
        { key: 'chuck_temp', label: 'Chuck Temp', unit: '°C', step: 1, placeholder: '25' }
      ],
      checks: [
        { key: 'probes_up_ok', label: '종료 후 마이크로 포지셔너 프로브 상승 확인 (Probes Raised)' },
        { key: 'vacuum_off_ok', label: '척 진공 OFF 및 조명 소등 확인 (Chuck Safe)' }
      ],
      options: [
        { key: 'analyzer', label: '연결 계측기', choices: ['Keithley 4200A-SCS', 'Keysight B1500A', 'Dual SMU'], default: 'Keithley 4200A-SCS' }
      ],
      scanTypes: ['FET Characterization', 'C-V Capacitance', 'Breakdown / Leakage']
    },
    'PPMS-9T': {
      name: 'PPMS-9T (물성측정시스템 9 Tesla)',
      readings: [
        { key: 'min_temp_k', label: '최저 목표 온도', unit: 'K', step: 0.5, placeholder: '2.0', warnMin: 1.8 },
        { key: 'max_field_t', label: '최대 자기장', unit: 'T', step: 0.5, placeholder: '9.0', warnMax: 9.0 }
      ],
      checks: [
        { key: 'lhe_level_ok', label: '액체헬륨(LHe) 잔량 및 자석 Quench 안전범위 확인 (LHe OK)' },
        { key: 'field_zero_ok', label: '시료 교체 전 자기장 0T / 상온(300K) 복귀 확인 (300K & 0T)' }
      ],
      options: [
        { key: 'puck_option', label: '측정 퍽/옵션', choices: ['ETO / Resistivity', 'VSM Magnetometry', 'Heat Capacity', 'Thermal Transport'], default: 'ETO / Resistivity' }
      ],
      scanTypes: ['R(T) Temperature Sweep', 'Magnetoresistance R(H)', 'M-H / M-T Magnetization']
    },
    'PPMS-14T': {
      name: 'PPMS-14T (초고자기장 물성측정시스템 14 Tesla)',
      readings: [
        { key: 'min_temp_k', label: '최저 목표 온도', unit: 'K', step: 0.5, placeholder: '1.8', warnMin: 1.8 },
        { key: 'max_field_t', label: '최대 자기장', unit: 'T', step: 1, placeholder: '14.0', warnMax: 14.0 }
      ],
      checks: [
        { key: 'lhe_level_ok', label: '액체헬륨(LHe) 잔량 및 14T 자석 인터록 확인 (LHe & Magnet OK)' },
        { key: 'field_zero_ok', label: '종료 후 자기장 0T(Persistent 해제) 및 300K Vent 확인' }
      ],
      options: [
        { key: 'puck_option', label: '측정 퍽/옵션', choices: ['Quantum Hall / Transport', 'ACMS II / Susceptibility', 'He-3 / Dilution Probe'], default: 'Quantum Hall / Transport' }
      ],
      scanTypes: ['Quantum Hall (Shubnikov-de Haas)', 'High-Field Magnetotransport']
    }
  };

  function mergeAllSchemas(){
    if(typeof window === 'undefined') return;
    const base = window.EQUIPMENT_SCHEMAS || {};
    Object.keys(EXTRA_SCHEMAS).forEach(function(k){
      if(!base[k]) base[k] = EXTRA_SCHEMAS[k];
    });
    if(base['RAMAN'] && !base['Raman']) base['Raman'] = base['RAMAN'];
    window.EQUIPMENT_SCHEMAS = base;
  }
  mergeAllSchemas();

  // equipment_configs 로컬 캐시
  let configMap = (function(){
    try {
      const saved = JSON.parse(localStorage.getItem(CONFIG_STORAGE_KEY) || '{}');
      return (saved && typeof saved === 'object') ? saved : {};
    } catch(_) { return {}; }
  })();

  function saveConfigCache(){
    try { localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(configMap)); } catch(_) {}
  }

  function getUserSchemaScope(){
    try {
      const cu = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
      if(cu && cu.username) return String(cu.username).trim().toLowerCase();
      if(typeof session !== 'undefined' && session && session.user && !session.user.is_anonymous && session.user.id){
        return String(session.user.id);
      }
    } catch(_) {}
    return 'default';
  }

  function getUserSchemaMap(){
    try {
      const m = JSON.parse(localStorage.getItem(USER_SCHEMA_OVERRIDE_KEY) || '{}');
      return (m && typeof m === 'object') ? m : {};
    } catch(_) { return {}; }
  }

  function getUserSchemaOverride(eqId){
    const map = getUserSchemaMap();
    const uid = getUserSchemaScope();
    return map[uid + '|' + eqId] || map[eqId] || null;
  }

  function setUserSchemaOverride(eqId, customObj){
    const map = getUserSchemaMap();
    const uid = getUserSchemaScope();
    if(customObj && typeof customObj === 'object' && Object.keys(customObj).length){
      map[uid + '|' + eqId] = customObj;
      map[eqId] = customObj;
    } else {
      delete map[uid + '|' + eqId];
      delete map[eqId];
    }
    try { localStorage.setItem(USER_SCHEMA_OVERRIDE_KEY, JSON.stringify(map)); } catch(_) {}
  }

  function getDefaultCountConfig(code, layoutGroup){
    const runCodes = ['Ebeamsputter', 'ALD', 'Co-sputter', 'PLD', 'Organic thermal evaporator', 'UHVsputter', 'WireBonder', '6-probe', 'Hall measurement', 'Probe station'];
    if(layoutGroup === 'deposition_fab' || runCodes.indexOf(code) >= 0){
      return {
        countMode: 'runs',
        countLabel: '작업/측정 횟수',
        countUnit: '회',
        sampleLabel: '시료명 / 공정 내용',
        sampleRequired: false,
        resetCountEachTime: true
      };
    }
    return {
      countMode: 'samples',
      countLabel: '시료 수량',
      countUnit: '개',
      sampleLabel: code === 'XRD' ? '시료명 및 정보' : '시료명 / 설명',
      sampleRequired: false,
      resetCountEachTime: true
    };
  }

  function cloneArrayItems(arr){
    return Array.isArray(arr) ? arr.map(function(x){
      return (x && typeof x === 'object') ? Object.assign({}, x, Array.isArray(x.choices) ? { choices: x.choices.slice() } : {}) : x;
    }) : [];
  }

  function resolveEffectiveSchema(eqId, code, baseSchema, remote, layoutGroup){
    const base = baseSchema || {};
    const defCount = getDefaultCountConfig(code, layoutGroup);
    const globalCust = (remote && remote.custom_schema && typeof remote.custom_schema === 'object' && Object.keys(remote.custom_schema).length)
      ? remote.custom_schema
      : null;
    const localCust = getUserSchemaOverride(eqId);

    const eff = Object.assign({
      name: base.name || code,
      readings: cloneArrayItems(base.readings),
      checks: cloneArrayItems(base.checks),
      options: cloneArrayItems(base.options),
      scanTypes: Array.isArray(base.scanTypes) ? base.scanTypes.slice() : []
    }, defCount);

    [globalCust, localCust].forEach(function(layer){
      if(!layer || typeof layer !== 'object') return;
      if(layer.countMode) eff.countMode = layer.countMode;
      if(layer.countMode === 'runs'){
        eff.countLabel = layer.countLabel || '작업/측정 횟수';
        eff.countUnit = layer.countUnit || '회';
      } else if(layer.countMode === 'none'){
        eff.countLabel = '입력 없음';
        eff.countUnit = '';
      } else if(layer.countMode === 'samples'){
        eff.countLabel = layer.countLabel || '시료 수량';
        eff.countUnit = layer.countUnit || '개';
      } else {
        if(layer.countLabel) eff.countLabel = layer.countLabel;
        if(layer.countUnit !== undefined) eff.countUnit = layer.countUnit;
      }
      if(layer.sampleLabel) eff.sampleLabel = layer.sampleLabel;
      if(typeof layer.sampleRequired === 'boolean') eff.sampleRequired = layer.sampleRequired;
      if(typeof layer.resetCountEachTime === 'boolean') eff.resetCountEachTime = layer.resetCountEachTime;
      if(Array.isArray(layer.scanTypes)) eff.scanTypes = layer.scanTypes.slice();
      if(Array.isArray(layer.options)) eff.options = cloneArrayItems(layer.options);
      if(Array.isArray(layer.readings)) eff.readings = cloneArrayItems(layer.readings);
      if(Array.isArray(layer.checks)) eff.checks = cloneArrayItems(layer.checks);
    });

    eff._baseSchema = base;
    eff._hasCustomGlobal = !!globalCust;
    eff._hasCustomLocal = !!localCust;
    return eff;
  }

  function findPresetByEqOrCode(eqOrId){
    if(!eqOrId) return null;
    if(typeof eqOrId === 'object'){
      return PRESET_PROFILES[eqOrId.id] || findPresetByEqOrCode(eqOrId.code || eqOrId.id);
    }
    const key = String(eqOrId).trim();
    if(PRESET_PROFILES[key]) return Object.assign({ eqId: key }, PRESET_PROFILES[key]);
    const upper = key.toLowerCase();
    for(const eqId in PRESET_PROFILES){
      const p = PRESET_PROFILES[eqId];
      if((p.code || '').toLowerCase() === upper || p.table.toLowerCase() === upper){
        return Object.assign({ eqId: eqId }, p);
      }
    }
    if(upper === 'hr-xrd' || upper === 'xrd') return Object.assign({ eqId: 'EQ-XRD-01' }, PRESET_PROFILES['EQ-XRD-01']);
    if(upper === 'thermalevap' || upper === 'eq-evap-01') return Object.assign({ eqId: 'EQ-ORG-EVAP' }, PRESET_PROFILES['EQ-ORG-EVAP']);
    return null;
  }

  function inferLayoutFromCategory(cat){
    switch(String(cat || '').toLowerCase()){
      case 'structural': return 'structural_em';
      case 'optical':    return 'optical_spec';
      case 'surface':    return 'surface_spm';
      case 'deposition':
      case 'fabrication':return 'deposition_fab';
      case 'electrical': return 'electrical_cryo';
      default:           return 'optical_spec';
    }
  }

  function resolveEquipmentObject(eqOrId){
    const list = (typeof researchEquipments !== 'undefined' && Array.isArray(researchEquipments)) ? researchEquipments : [];
    if(eqOrId && typeof eqOrId === 'object') return eqOrId;
    const key = String(eqOrId || (typeof currentSelectedEquipment !== 'undefined' ? currentSelectedEquipment : 'EQ-XRD-01') || 'EQ-XRD-01');
    return list.find(function(e){ return e.id === key || e.code === key; }) || {
      id: key, code: key, name: key, category: 'optical', status: 'active'
    };
  }

  function getWorkspaceConfig(eqOrId){
    mergeAllSchemas();
    const eq = resolveEquipmentObject(eqOrId);
    const preset = findPresetByEqOrCode(eq) || findPresetByEqOrCode(eq.id) || findPresetByEqOrCode(eq.code);
    const eqId = (preset && preset.eqId) || eq.id;
    const remote = configMap[eqId] || configMap[eq.id] || {};
    const layoutKey = remote.layout_group || (preset && preset.layout) || inferLayoutFromCategory(eq.category);
    const layoutMeta = LAYOUT_TEMPLATES[layoutKey] || LAYOUT_TEMPLATES.optical_spec;
    const tier = Number(remote.tier || (preset && preset.tier) || (eq.status === 'standby' ? 3 : 2));
    const tableName = remote.table_name || (preset && preset.table) || 'equipment_sessions';
    const bookingEnabled = (typeof remote.booking_enabled === 'boolean')
      ? remote.booking_enabled
      : !!(preset && preset.booking);
    const status = remote.status || eq.status || 'active';
    const statusLabel = remote.status_label || eq.statusLabel || (status === 'active' ? '사용일지 운영 중' : (status === 'maintenance' ? '점검 중' : '안내 / 의뢰'));
    const code = remote.equipment_code || (preset && preset.code) || eq.code || eqId;
    const schemas = (typeof window !== 'undefined' && window.EQUIPMENT_SCHEMAS) ? window.EQUIPMENT_SCHEMAS : {};
    const baseSchema = schemas[code] || schemas[eq.code] || EXTRA_SCHEMAS[code] || schemas['AFM'];
    const schema = resolveEffectiveSchema(eqId, code, baseSchema, remote, layoutKey);

    const sanitizeKnownLocation = function(eqId, loc){
      const s = String(loc || '').trim();
      if(eqId === 'EQ-XRD-01' && (!s || s.includes('86013') || s.includes('지하'))) return 'N센터 C동 86491호';
      if((eqId === 'EQ-UVVIS-01' || eqId === 'EQ-FTIR-01') && (!s || s.includes('86275') || s === 'N센터 C동 분광실')) return 'N센터 C동 86284호 (광분석실험실)';
      return loc;
    };

    const fixedLocation = sanitizeKnownLocation(eqId, remote.location || eq.location);
    const catMeta = (eq.category && CANONICAL_CATEGORY_META[eq.category]) || null;
    const categoryLabel = catMeta ? catMeta.ko : (eq.categoryName || layoutMeta.badge);
    const categoryLabelEn = catMeta ? catMeta.en : (layoutMeta.badgeEn || eq.categoryName || 'Equipment');

    return {
      eq: eq,
      id: eq.id || eqId,
      canonicalId: eqId,
      code: code,
      name: eq.name || code,
      tableName: tableName,
      layoutGroup: layoutKey,
      layoutMeta: layoutMeta,
      categoryLabel: categoryLabel,
      categoryLabelEn: categoryLabelEn,
      tier: tier,
      status: status,
      statusLabel: statusLabel,
      bookingEnabled: bookingEnabled,
      afterHoursRestricted: (typeof remote.after_hours_restricted === 'boolean')
        ? remote.after_hours_restricted
        : !!(preset && preset.afterHours),
      notice: remote.notice || '',
      contact: remote.contact || eq.contact || '031-299-6512 (AQT 행정실)',
      location: fixedLocation || '성균관대 양자기술첨단기기센터 (AQT)',
      manager: remote.manager || eq.manager || 'AQT 전담 오퍼레이터',
      isXrd: (eq.type === 'xrd' || code === 'XRD' || eq.code === 'HR-XRD' || eq.id === 'EQ-XRD-01'),
      schema: schema,
      remote: remote
    };
  }

  function applyConfigsToCatalog(){
    if(typeof researchEquipments === 'undefined' || !Array.isArray(researchEquipments)) return;
    let cacheMutated = false;
    researchEquipments.forEach(function(eq){
      const cfg = configMap[eq.id];
      const preset = PRESET_PROFILES[eq.id];
      if(preset){
        eq.tableName = preset.table;
        eq.layoutGroup = preset.layout;
        eq.tier = preset.tier;
        eq.bookingEnabled = !!preset.booking;
      }
      if(cfg){
        if(cfg.equipment_id === 'EQ-XRD-01' && cfg.location && (cfg.location.includes('86013') || cfg.location.includes('지하'))){
          cfg.location = 'N센터 C동 86491호';
          cacheMutated = true;
        }
        if((cfg.equipment_id === 'EQ-UVVIS-01' || cfg.equipment_id === 'EQ-FTIR-01') && cfg.location && (cfg.location.includes('86275') || cfg.location === 'N센터 C동 분광실')){
          cfg.location = 'N센터 C동 86284호 (광분석실험실)';
          cacheMutated = true;
        }
        if(cfg.layout_group) eq.layoutGroup = cfg.layout_group;
        if(cfg.tier) eq.tier = Number(cfg.tier);
        if(cfg.table_name) eq.tableName = cfg.table_name;
        if(cfg.status) eq.status = cfg.status;
        if(cfg.status_label) eq.statusLabel = cfg.status_label;
        if(typeof cfg.booking_enabled === 'boolean') eq.bookingEnabled = cfg.booking_enabled;
        if(cfg.contact) eq.contact = cfg.contact;
        if(cfg.location) eq.location = cfg.location;
        if(cfg.manager) eq.manager = cfg.manager;
        if(cfg.notice) eq.customNotice = cfg.notice;
      }
    });
    if(cacheMutated) saveConfigCache();
  }

  async function syncEquipmentConfigs(){
    if(typeof db === 'undefined' || !db) return configMap;
    try {
      const { data, error } = await db.from('equipment_configs').select('*');
      if(!error && Array.isArray(data)){
        const next = {};
        data.forEach(function(row){
          if(row && row.equipment_id) next[row.equipment_id] = row;
        });
        configMap = next;
        saveConfigCache();
        applyConfigsToCatalog();
        if(typeof renderEquipmentPortalGrid === 'function') renderEquipmentPortalGrid();
      }
    } catch(e){
      console.warn('equipment_configs 로드 건너뜀:', e);
    }
    return configMap;
  }

  async function saveEquipmentConfig(payload){
    if(!payload || !payload.equipment_id) throw new Error('equipment_id required');
    const clean = Object.assign({}, configMap[payload.equipment_id] || {}, payload, {
      updated_at: new Date().toISOString()
    });
    configMap[payload.equipment_id] = clean;
    saveConfigCache();
    applyConfigsToCatalog();

    if(typeof db !== 'undefined' && db){
      const { error } = await db.from('equipment_configs').upsert({
        equipment_id: clean.equipment_id,
        equipment_code: clean.equipment_code || clean.equipment_id,
        table_name: clean.table_name || 'equipment_sessions',
        layout_group: clean.layout_group || 'optical_spec',
        tier: Number(clean.tier || 2),
        status: clean.status || 'active',
        status_label: clean.status_label || '',
        booking_enabled: Boolean(clean.booking_enabled),
        notice: clean.notice || '',
        contact: clean.contact || '',
        location: clean.location || '',
        manager: clean.manager || '',
        after_hours_restricted: Boolean(clean.after_hours_restricted),
        custom_schema: (clean.custom_schema && typeof clean.custom_schema === 'object') ? clean.custom_schema : {},
        updated_at: clean.updated_at
      }, { onConflict: 'equipment_id' });
      if(error) throw error;
    }
    if(typeof renderEquipmentPortalGrid === 'function') renderEquipmentPortalGrid();
    if(typeof currentSelectedEquipment !== 'undefined' && currentSelectedEquipment === clean.equipment_id){
      if(typeof selectResearchEquipment === 'function') selectResearchEquipment(clean.equipment_id);
    }
    return clean;
  }

  function getTableName(eqOrId){
    const preset = findPresetByEqOrCode(eqOrId);
    if(preset && preset.table) return preset.table;
    if(typeof eqOrId === 'string' && configMap[eqOrId] && configMap[eqOrId].table_name){
      return configMap[eqOrId].table_name;
    }
    return 'equipment_sessions';
  }

  function getAllLogTableNames(){
    const set = new Set();
    Object.keys(PRESET_PROFILES).forEach(function(id){
      const t = PRESET_PROFILES[id].table;
      if(t && t !== 'xrd_logs') set.add(t);
    });
    return Array.from(set);
  }

  // 기존 equipment_sessions에 저장된 SESS 시스템 메타 행 제외 필터
  function isSystemControlRow(s){
    if(!s) return true;
    return s.equipment_code === 'BOOKING' ||
      s.equipment_code === 'ACTIVE_USE' ||
      s.equipment_code === 'VIP_CONFIG' ||
      s.equipment_code === 'SESS_MONTH_CACHE' ||
      s.equipment_code === 'SESS_PORTAL_META';
  }

  function getLogsForEquipment(eqOrId){
    const cfg = getWorkspaceConfig(eqOrId);
    const isAdm = (typeof isAdmin === 'function' && isAdmin());
    const list = [];
    if(cfg.isXrd && typeof xrdLogs !== 'undefined' && Array.isArray(xrdLogs)){
      xrdLogs.forEach(function(l){
        const isUnlog = (l.status === 'unlogged_booking' || !!l.is_unlogged_booking);
        if(!isAdm && isUnlog) return;
        list.push(Object.assign({}, l, {
          equipment_id: 'EQ-XRD-01',
          equipment_code: 'XRD',
          source_table: 'xrd_logs',
          is_unlogged_booking: isUnlog
        }));
      });
    } else if(typeof equipmentSessions !== 'undefined' && Array.isArray(equipmentSessions)){
      equipmentSessions.forEach(function(s){
        if(isSystemControlRow(s)) return;
        const isUnlog = (s.status === 'unlogged_booking' || !!s.is_unlogged_booking);
        if(!isAdm && isUnlog) return;
        const matchId = s.equipment_id === cfg.id || s.equipment_id === cfg.canonicalId;
        const matchTbl = s.source_table && s.source_table === cfg.tableName;
        const matchCode = s.equipment_code && cfg.code && String(s.equipment_code).toLowerCase() === String(cfg.code).toLowerCase();
        if(matchId || matchTbl || matchCode){
          list.push(Object.assign({}, s, {
            source_table: s.source_table || cfg.tableName,
            is_unlogged_booking: isUnlog
          }));
        }
      });
    }

    const unlogged = (isAdm && typeof window.getUnloggedBookingLogs === 'function' && cfg.bookingEnabled)
      ? window.getUnloggedBookingLogs(cfg.id, list)
      : [];
    const mergedRaw = list.concat(unlogged);
    const deduped = (typeof window.filterOutSupersededUnlogged === 'function')
      ? window.filterOutSupersededUnlogged(mergedRaw)
      : mergedRaw;

    deduped.sort(function(a, b){
      const da = (a.used_on || '') + ' ' + (a.start_time || '');
      const dbStr = (b.used_on || '') + ' ' + (b.start_time || '');
      return dbStr.localeCompare(da);
    });
    return deduped;
  }

  function buildParameterChips(row, schema){
    const chips = [];
    const p = (row && row.parameters && typeof row.parameters === 'object') ? Object.assign({}, row.parameters) : {};
    // Typed legacy columns fallback mapping
    const legacyCols = {
      col_vacuum: 'Column Vacuum', emission_current_ua: 'Emission μA', acc_voltage: 'Acc. V',
      laser_sum: 'Laser Sum', drive_amp: 'Drive Amp', scan_mode: 'Mode',
      laser_power_pct: 'Laser %', integration_time_sec: 'Int. s', laser_wavelength: 'λ', objective_lens: 'Obj',
      resolution: 'Res', accum_scans: 'Scans', accessory: 'Accessory',
      base_vacuum_torr: 'Base Vac', dep_rate_angs: 'Rate', target_source: 'Target',
      chamber_temp_c: 'Temp', pulse_time_ms: 'Pulse', precursor_type: 'Precursor',
      sputter_power_w: 'Power', ar_flow_sccm: 'Ar sccm', power_type: 'Gun',
      uhv_base_torr: 'UHV Base', working_pressure_mtorr: 'Work P',
      ultrasonic_power: 'US Power', bonding_time_ms: 'Bond ms', bonding_force_gf: 'Force gf', wire_type: 'Wire',
      base_vacuum_mbar: 'Vac', chiller_temp_c: 'Chiller', xray_power_w: 'X-Ray', pass_energy_ev: 'Pass E', xray_spot_size: 'Spot', analyzer_mode: 'Analyzer'
    };
    Object.keys(legacyCols).forEach(function(col){
      if(row && row[col] !== undefined && row[col] !== null && row[col] !== '' && p[col] === undefined){
        p[col] = row[col];
      }
    });

    const schemaLabelMap = {};
    if(schema && Array.isArray(schema.readings)){
      schema.readings.forEach(function(r){ schemaLabelMap[r.key] = { label: r.label, unit: r.unit || '' }; });
    }
    if(schema && Array.isArray(schema.options)){
      schema.options.forEach(function(o){ schemaLabelMap[o.key] = { label: o.label, unit: '' }; });
    }

    Object.keys(p).forEach(function(k){
      const v = p[k];
      if(v === undefined || v === null || v === '' || v === false) return;
      if(v === true || k.endsWith('_ok')) return;
      if(schemaLabelMap[k]){
        chips.push(schemaLabelMap[k].label + ': ' + v + (schemaLabelMap[k].unit ? ' ' + schemaLabelMap[k].unit : ''));
      } else if(legacyCols[k]){
        chips.push(legacyCols[k] + ': ' + v);
      } else {
        chips.push(k + ': ' + v);
      }
    });
    return chips;
  }

  function rescueSharedPanels(host){
    const hub = $('equipmentDetailHub');
    const qb = $('quickEquipTwoBtnBar');
    const bp = $('genbaroBookingPanel');
    if(hub && host){
      if(qb && host.contains(qb)) hub.appendChild(qb);
      if(bp && host.contains(bp)) hub.appendChild(bp);
    }
    return { qb: qb, bp: bp };
  }

  function renderDynamicWorkspace(eqOrId){
    const cfg = getWorkspaceConfig(eqOrId);
    const host = $('dynamicEquipmentWorkspace');
    if(!host) return;
    const savedPanels = rescueSharedPanels(host);
    if(cfg.isXrd){
      host.classList.add('hidden');
      host.innerHTML = '';
      return;
    }

    host.classList.remove('hidden');
    const isEn = (function(){ try { return localStorage.getItem('labstock_lang') === 'en'; } catch(_) { return false; } })();
    const lm = cfg.layoutMeta;
    const eq = cfg.eq;
    const rawLogs = getLogsForEquipment(cfg.id);
    const wsResolver = (typeof window !== 'undefined' && window.LabUserResolver) ? window.LabUserResolver : null;
    const wsPersonDir = (wsResolver && typeof wsResolver.buildPersonDirectory === 'function') ? wsResolver.buildPersonDirectory() : null;
    const allLogs = rawLogs.map(function(l){
      if(!wsResolver || typeof wsResolver.resolveRecord !== 'function') return l;
      const res = wsResolver.resolveRecord(l, wsPersonDir, { overrideWeakDefault: true });
      return Object.assign({}, l, {
        user_name: res.user_name || l.user_name || '',
        affiliation: res.affiliation || l.affiliation || '',
        professor: res.professor || l.professor || '',
        _resolved: res
      });
    });
    const activeLogs = allLogs.filter(function(l){ return l.status === 'active' || l.status === 'in_use'; });
    const unloggedCnt = allLogs.filter(function(l){ return l.is_unlogged_booking; }).length;
    const writtenLogs = allLogs.filter(function(l){ return !l.is_unlogged_booking; });
    const totalMins = allLogs.reduce(function(acc, l){ return acc + (Number(l.duration_min) || 0); }, 0);

    const tierBadgeMap = {
      1: { label: isEn ? 'Full Logbook' : '상세 사용일지', cls: 'tier-1' },
      2: { label: isEn ? 'Quick Logbook' : '간편 사용일지', cls: 'tier-2' },
      3: { label: isEn ? 'Operator Assisted' : '전담자 의뢰', cls: 'tier-3' }
    };
    const tierInfo = tierBadgeMap[cfg.tier] || tierBadgeMap[2];

    const safeNotice = cfg.notice || eq.customNotice || '';
    const highlights = isEn ? lm.highlightsEn : lm.highlights;
    const sessFees = eq.sessFees;

    const photoHtml = (eq.image && !String(eq.image).includes('logo_2dqh'))
      ? '<div class="eq-ws-photo-box"><img src="' + safe(eq.image) + '" alt="' + safe(cfg.name) + '" onerror="this.style.objectFit=\'contain\';this.style.padding=\'6px\';this.src=\'logo_2dqh.jpg\'"></div>'
      : '<div class="eq-ws-avatar-box"><span class="eq-ws-av-ico">' + safe(eq.icon || lm.icon) + '</span><span class="eq-ws-av-code">' + safe(cfg.code) + '</span></div>';

    // 1. Category-specific Header & Safety Ribbon
    let html = '<div class="eq-ws-shell eq-layout-' + cfg.layoutGroup + ' eq-tier-' + cfg.tier + '" style="--eq-accent:' + lm.accentColor + ';--eq-accent-bg:' + lm.accentBg + ';--eq-accent-border:' + lm.accentBorder + ';">';

    html +=
      '<section class="panel eq-ws-hero-card">' +
        '<div class="eq-ws-hero-top">' +
          photoHtml +
          '<div class="eq-ws-hero-main">' +
            '<div class="eq-ws-pill-row">' +
              '<span class="eq-ws-layout-pill">' + lm.icon + ' ' + safe(isEn ? (cfg.categoryLabelEn || lm.badgeEn) : (cfg.categoryLabel || lm.badge)) + '</span>' +
              '<span class="eq-ws-table-pill" title="Dedicated Supabase Table">🗄️ ' + safe(cfg.tableName) + '</span>' +
              (cfg.bookingEnabled ? '<span class="eq-ws-book-pill">📅 ' + (isEn ? 'Booking ON' : '예약 캘린더 연동') + '</span>' : '') +
            '</div>' +
            '<h2 class="eq-ws-title">' + safe(eq.icon || lm.icon) + ' ' + safe(cfg.name) + '</h2>' +
            '<div class="eq-ws-submeta">' +
              '<span>🏷️ ' + safe(eq.model || cfg.code) + '</span>' +
              '<span>📍 ' + safe(cfg.location) + '</span>' +
              '<span>👤 ' + safe(cfg.manager) + '</span>' +
              '<span>📞 ' + safe(cfg.contact) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="eq-ws-safety-ribbon">' +
          '<div class="eq-ws-safety-title">🛡️ ' + safe(isEn ? lm.safetyTitleEn : lm.safetyTitle) + '</div>' +
          '<div class="eq-ws-highlight-chips">' +
            highlights.map(function(h){ return '<span class="eq-ws-hi-chip">' + safe(h) + '</span>'; }).join('') +
          '</div>' +
        '</div>' +
        (safeNotice
          ? '<div class="eq-ws-notice-banner"><span>⚠️</span><div><b>' + (isEn ? 'Equipment Notice & SOP: ' : '전용 공지 · 주의사항: ') + '</b>' + safe(safeNotice) + '</div></div>'
          : '') +
        (eq.spec
          ? '<div class="eq-ws-spec-line"><b>' + (isEn ? 'Specifications: ' : '주요 규격: ') + '</b>' + safe(eq.spec) + '</div>'
          : '') +
      '</section>' +
      '<div id="wsQuickBarSlot"></div>' +
      '<div id="wsBookingSlot"></div>';

    // 2. Category Telemetry / SESS Fee Info (when Tier 1 or Tier 3 or fees exist)
    if(cfg.tier === 3 || sessFees){
      html += '<section class="panel eq-ws-sess-panel">';
      html += '<div class="eq-ws-sess-head">' +
        '<h3>' + (cfg.tier === 3 ? '🏛️ SESS 전담 오퍼레이터 지원 · 의뢰 안내' : '🏛️ SESS 공식 장비 연동 · 이용 요금 안내') + '</h3>' +
        (eq.sessUrl ? '<a class="btn btn-sm primary" href="' + safe(eq.sessUrl) + '" target="_blank" rel="noopener noreferrer">SESS 상세 페이지 열기 ↗</a>' : '') +
      '</div>';
      if(sessFees){
        html += '<div class="eq-ws-fee-grid">' +
          '<div class="eq-ws-fee-item"><span>교내 시간당</span><b>' + (sessFees.hourlyCampus ? Number(sessFees.hourlyCampus).toLocaleString() + '원' : '-') + '</b></div>' +
          '<div class="eq-ws-fee-item"><span>교외 시간당</span><b>' + (sessFees.hourlyExternal ? Number(sessFees.hourlyExternal).toLocaleString() + '원' : '-') + '</b></div>' +
          '<div class="eq-ws-fee-item"><span>교내 시료당</span><b>' + (sessFees.sampleCampus ? Number(sessFees.sampleCampus).toLocaleString() + '원' : '-') + '</b></div>' +
          '<div class="eq-ws-fee-item"><span>교외 시료당</span><b>' + (sessFees.sampleExternal ? Number(sessFees.sampleExternal).toLocaleString() + '원' : '-') + '</b></div>' +
        '</div>';
      } else {
        html += '<p style="margin:6px 0 0;font-size:13px;color:var(--ink-light);">담당 문의처: <b>' + safe(cfg.contact) + '</b> · 세부 이용 기준은 담당자 또는 SESS 안내 페이지를 확인하세요.</p>';
      }
      html += '</section>';
    }

    // 3. Tier 1 KPI Dashboard Bar (category-styled!)
    const isAdmWs = (typeof isAdmin === 'function' && isAdmin());
    if(cfg.tier === 1){
      html +=
        '<div class="eq-ws-kpi-grid">' +
          '<div class="eq-ws-kpi-card"><span>⏱️ 누적 가동 시간</span><b>' + (totalMins / 60).toFixed(1) + 'h</b></div>' +
          '<div class="eq-ws-kpi-card"><span>📋 작성 완료 일지</span><b>' + writtenLogs.length + '건</b></div>' +
          '<div class="eq-ws-kpi-card"><span>⚡ 현재 상태</span><b style="color:' + (activeLogs.length ? '#2563eb' : '#10b981') + ';">' + (activeLogs.length ? ('가동중 (' + activeLogs.length + ')') : safe(cfg.statusLabel || '대기 중')) + '</b></div>' +
          (isAdmWs ? ('<div class="eq-ws-kpi-card"><span>🗓️ 미작성 예약/확인</span><b style="color:' + (unloggedCnt > 0 ? '#d97706' : '#64748b') + ';">' + unloggedCnt + '건</b></div>') : '') +
        '</div>';
    }

    // 4. Schema Spec + Action Toolbar (Detailed Entry + Excel Export + Quick Sync)
    html +=
      '<section class="panel eq-ws-schema-card">' +
        '<div class="eq-ws-section-head">' +
          '<details class="eq-ws-schema-details"' + (cfg.tier === 1 ? ' open' : '') + '>' +
            '<summary>🧪 ' + safe(cfg.code) + ' 전용 측정 조건 · SOP 체크항목 (' +
              ((cfg.schema && cfg.schema.readings) ? cfg.schema.readings.length : 0) + ' 수치 · ' +
              ((cfg.schema && cfg.schema.checks) ? cfg.schema.checks.length : 0) + ' 안전점검)' +
            '</summary>' +
            '<div id="eqWsSchemaPreview" class="eq-ws-schema-body"></div>' +
          '</details>' +
          '<div class="eq-ws-action-row">' +
            '<button type="button" class="btn primary" id="btnWsWriteFullLog" style="font-weight:700;">' + (cfg.tier === 3 ? '📝 의뢰/사용 메모 작성' : '📝 상세 로그북 직접 작성') + '</button>' +
            '<button type="button" class="btn" id="btnWsCustomizeSchema" style="font-weight:700;" title="시료수/횟수 단위, 모드 버튼, 수치/점검 항목 직접 수정">⚙️ 양식 맞춤 설정</button>' +
            '<button type="button" class="btn" id="btnWsRefreshTable" title="DB 테이블 새로고침">🔄 새로고침</button>' +
            '<button type="button" class="btn admin-only hidden" id="btnExportEquipmentLogs" data-export-equip-logs="1" style="font-weight:700;">📥 사용일지 엑셀 다운로드</button>' +
          '</div>' +
        '</div>' +
      '</section>';

    // 5. Dedicated Per-Equipment Table Logbook Panel (All Tiers 1, 2, 3 backed by dedicated *_logs table!)
    const prevQuery = ($('eqWsSearch') && $('eqWsSearch').dataset.eqId === cfg.id) ? $('eqWsSearch').value : '';
    const filterMode = isAdmWs ? (window._eqWsFilterMode || 'all') : 'all';
    const q = prevQuery.trim().toLowerCase();
    const shownList = (cfg.tier === 2 ? allLogs.slice(0, 30) : allLogs).filter(function(l){
      if(filterMode === 'logged' && l.is_unlogged_booking) return false;
      if(filterMode === 'unlogged' && !l.is_unlogged_booking) return false;
      if(!q) return true;
      const rm = l._resolved || {};
      const hay = [
        l.sample_name, l.user_name, l.affiliation, l.professor,
        l.scan_type, l.purpose, l.memo, l.notes, l.reservation_no,
        rm.campusGroup, (rm.syncSource === 'asis' || rm.syncSource === 'sess_auto') ? 'sess 연동' : ''
      ].join(' ').toLowerCase();
      return hay.includes(q);
    });

    html +=
      '<section class="panel eq-ws-logs-card">' +
        '<div class="eq-ws-logs-head">' +
          '<div>' +
            '<h3>📋 ' + safe(cfg.code) + ' 사용일지 (' + allLogs.length + '건)</h3>' +
            '<span class="eq-ws-logs-sub">저장 테이블: <code>public.' + safe(cfg.tableName) + '</code></span>' +
          '</div>' +
          (isAdmWs
            ? ('<div class="eq-ws-filter-pills">' +
                '<button type="button" class="eq-ws-pill' + (filterMode === 'all' ? ' active' : '') + '" data-eqws-filter="all">전체 (' + allLogs.length + ')</button>' +
                '<button type="button" class="eq-ws-pill' + (filterMode === 'logged' ? ' active' : '') + '" data-eqws-filter="logged">작성완료 (' + writtenLogs.length + ')</button>' +
                (cfg.bookingEnabled ? '<button type="button" class="eq-ws-pill' + (filterMode === 'unlogged' ? ' active' : '') + '" data-eqws-filter="unlogged">미작성 예약 (' + unloggedCnt + ')</button>' : '') +
              '</div>')
            : '') +
        '</div>' +
        '<div class="search-input-box" style="margin:10px 0 12px;">' +
          '<span class="search-input-icon">🔍</span>' +
          '<input id="eqWsSearch" data-eq-id="' + safe(cfg.id) + '" value="' + safe(prevQuery) + '" placeholder="' + safe(cfg.code) + ' 시료명, 사용자, 지도교수, 공정/스캔 모드 검색...">' +
        '</div>';

    if(shownList.length === 0){
      html += '<div class="eq-ws-empty">아직 <code>' + safe(cfg.tableName) + '</code>에 등록된 사용 기록이 없습니다.<br>상단 <b>[▶ 사용 시작]</b> 또는 <b>[📝 상세 로그북 직접 작성]</b>으로 첫 기록을 남겨보세요.</div>';
    } else {
      html += '<div class="table-wrap eq-ws-table-wrap"><table class="eq-ws-table"><thead><tr>' +
        '<th>일시 / 구분</th>' +
        '<th>사용자 / 지도교수</th>' +
        '<th>시료 / 공정목적</th>' +
        '<th>측정 조건 (' + safe(cfg.code) + ')</th>' +
        '<th>상태 / 관리</th>' +
      '</tr></thead><tbody>';
      shownList.forEach(function(s){
        const dt = s.used_on ? String(s.used_on).slice(0, 10).replace(/-/g, '.') : '-';
        const st = s.start_time ? String(s.start_time).slice(0, 5) : '';
        const et = s.end_time ? String(s.end_time).slice(0, 5) : '';
        const durText = s.duration_min ? (s.duration_min + '분') : '';
        const chips = buildParameterChips(s, cfg.schema);
        const isUnlog = !!s.is_unlogged_booking;
        const statusBadge = isUnlog
          ? '<span class="eq-ws-badge unlogged">미작성(예약)</span>'
          : (s.status === 'in_use' || s.status === 'active'
              ? '<span class="eq-ws-badge inuse">가동 중</span>'
              : '<span class="eq-ws-badge done">완료</span>');
        const isAdminUser = (typeof isAdmin === 'function' && isAdmin());
        const canEditRow = !isUnlog && (typeof canEditEquipmentLog === 'function' ? canEditEquipmentLog(s) : isAdminUser);
        const rowAdminBtns = canEditRow
          ? '<button type="button" class="text-btn btn-log-edit' + (!isAdminUser ? ' can-self-edit' : '') + '" data-edit-eqws-log="' + safe(String(s.id)) + '" data-edit-eqws-id="' + safe(cfg.id) + '" data-edit-eqws-table="' + safe(cfg.tableName) + '" style="margin-left:6px;">수정</button>' +
            (isAdminUser ? '<button type="button" class="text-btn del btn-log-del" data-del-eqws-log="' + safe(String(s.id)) + '" data-del-eqws-id="' + safe(cfg.id) + '" data-del-eqws-table="' + safe(cfg.tableName) + '" style="color:#dc2626;margin-left:6px;">삭제</button>' : '')
          : '';

        const cntStr = (cfg.schema && cfg.schema.countMode !== 'none' && s.sample_count)
          ? (' · ' + safe(s.sample_count) + safe(cfg.schema.countUnit || '개'))
          : '';
        const wsBadges = (wsResolver && typeof wsResolver.renderOriginAndCampusBadges === 'function' && s._resolved)
          ? '<div class="eq-person-badges">' + wsResolver.renderOriginAndCampusBadges(s._resolved, { isUnloggedOrBooking: isUnlog || !!s.reservation_no }) + '</div>'
          : '';
        html += '<tr' + (isUnlog ? ' class="is-unlogged-row"' : '') + '>' +
          '<td data-l="일시"><b>' + safe(dt) + '</b> ' + statusBadge + '<div class="eq-ws-cell-sub">' + safe(st) + (et ? ' ~ ' + safe(et) : '') + (durText ? ' (' + durText + ')' : '') + (s.reservation_no ? ' · #' + safe(s.reservation_no) : '') + '</div></td>' +
          '<td data-l="사용자"><b class="no-translate" translate="no">' + safe(s.user_name || '-') + '</b><div class="eq-ws-cell-sub">' + [s.affiliation, s.professor].filter(Boolean).map(safe).join(' · ') + '</div>' + wsBadges + '</td>' +
          '<td data-l="시료"><b>' + safe(s.sample_name || '-') + '</b>' + cntStr + '<div class="eq-ws-cell-sub">' + (s.scan_type ? '🔬 ' + safe(s.scan_type) : '') + ((s.memo || s.notes) ? ' · 📝 ' + safe(s.memo || s.notes) : '') + '</div></td>' +
          '<td data-l="측정 조건">' + (chips.length ? '<div class="eq-ws-chip-wrap">' + chips.map(function(c){ return '<span class="eq-ws-param-chip">' + safe(c) + '</span>'; }).join('') + '</div>' : '<span class="eq-ws-cell-sub">—</span>') + '</td>' +
          '<td data-l="관리">' + (isUnlog ? '<span class="eq-ws-cell-sub">예약반영</span>' : '<span class="eq-ws-badge done">저장됨</span>') + rowAdminBtns + '</td>' +
        '</tr>';
      });
      html += '</tbody></table></div>';
    }
    html += '</section></div>';

    host.innerHTML = html;

    const qSlot = $('wsQuickBarSlot');
    const bSlot = $('wsBookingSlot');
    if(qSlot && savedPanels.qb) qSlot.appendChild(savedPanels.qb);
    if(bSlot && savedPanels.bp) bSlot.appendChild(savedPanels.bp);

    // Render schema preview pills into #eqWsSchemaPreview
    const prevEl = $('eqWsSchemaPreview');
    if(prevEl && cfg.schema){
      const sc = cfg.schema;
      let sh = '';
      const modeBadge = sc.countMode === 'runs'
        ? ('🔁 횟수 입력 (' + (sc.countUnit || '회') + ')')
        : (sc.countMode === 'none' ? '🚫 수량/횟수 입력 안 함' : ('🧪 시료 개수 (' + (sc.countUnit || '개') + ')'));
      const scopeTag = sc._hasCustomLocal ? ' · 내 맞춤 양식 적용중' : (sc._hasCustomGlobal ? ' · 연구실 공통 맞춤 양식' : ' · 기본 추천 양식');
      sh += '<div class="eq-ws-sc-row"><b>🧩 입력 방식:</b> <span class="eq-schema-badge scan">' + safe(modeBadge + scopeTag) + '</span></div>';
      if(sc.readings && sc.readings.length){
        sh += '<div class="eq-ws-sc-row"><b>📊 측정 수치:</b> ' + sc.readings.map(function(r){ return '<span class="eq-schema-badge reading">' + safe(r.label) + ' (' + safe(r.unit || '') + ')</span>'; }).join(' ') + '</div>';
      }
      if(sc.options && sc.options.length){
        sh += '<div class="eq-ws-sc-row"><b>⚙️ 공정 옵션:</b> ' + sc.options.map(function(o){ return '<span class="eq-schema-badge option">' + safe(o.label) + ': ' + safe((o.choices || []).join(' / ')) + '</span>'; }).join(' ') + '</div>';
      }
      if(sc.checks && sc.checks.length){
        sh += '<div class="eq-ws-sc-row"><b>✅ 안전 SOP:</b> ' + sc.checks.map(function(c){ return '<span class="eq-schema-badge scan">✔ ' + safe(c.label) + '</span>'; }).join(' ') + '</div>';
      }
      prevEl.innerHTML = sh;
    }

    // Bind events inside #dynamicEquipmentWorkspace
    const btnFull = $('btnWsWriteFullLog');
    if(btnFull && typeof openEquipmentTestDrive === 'function'){
      btnFull.onclick = function(){ openEquipmentTestDrive(cfg.code); };
    }
    const btnCustomize = $('btnWsCustomizeSchema');
    if(btnCustomize){
      btnCustomize.onclick = function(){
        openSchemaCustomizer(cfg.canonicalId || cfg.id);
      };
    }
    const btnRef = $('btnWsRefreshTable');
    if(btnRef){
      btnRef.onclick = function(){
        refreshSingleEquipmentTable(cfg.id).then(function(){
          renderDynamicWorkspace(cfg.id);
          if(typeof toast === 'function') toast('✓ ' + cfg.tableName + ' 최신 데이터를 불러왔습니다.');
        });
      };
    }
    const searchEl = $('eqWsSearch');
    if(searchEl){
      searchEl.oninput = function(){
        const curPos = searchEl.selectionStart;
        renderDynamicWorkspace(cfg.id);
        const nextInp = $('eqWsSearch');
        if(nextInp){
          nextInp.focus();
          try { nextInp.setSelectionRange(curPos, curPos); } catch(_) {}
        }
      };
    }
    host.querySelectorAll('[data-eqws-filter]').forEach(function(b){
      b.onclick = function(){
        window._eqWsFilterMode = b.dataset.eqwsFilter;
        renderDynamicWorkspace(cfg.id);
      };
    });
    host.querySelectorAll('[data-edit-eqws-log]').forEach(function(b){
      b.onclick = function(){
        const editId = b.dataset.editEqwsLog;
        const targetSess = allLogs.find(function(x){ return !x.is_unlogged_booking && String(x.id) === String(editId); }) || null;
        const allowed = (typeof canEditEquipmentLog === 'function')
          ? canEditEquipmentLog(targetSess)
          : (typeof isAdmin === 'function' && isAdmin());
        if(!allowed){
          if(typeof toast === 'function') toast('본인이 작성한 사용일지만 수정할 수 있습니다. (로그인 계정을 확인해 주세요.)');
          return;
        }
        if(typeof openEquipmentTestDrive === 'function'){
          openEquipmentTestDrive(cfg.code, targetSess || editId);
        }
      };
    });
    host.querySelectorAll('[data-del-eqws-log]').forEach(function(b){
      b.onclick = function(){
        if(typeof deleteEquipmentSession === 'function'){
          deleteEquipmentSession(b.dataset.delEqwsLog, b.dataset.delEqwsId, b.dataset.delEqwsTable);
        }
      };
    });
    if(typeof isAdmin === 'function' && isAdmin()){
      const expBtn = $('btnExportEquipmentLogs');
      if(expBtn) expBtn.classList.remove('hidden');
    }
  }

  async function refreshSingleEquipmentTable(eqId){
    const cfg = getWorkspaceConfig(eqId);
    if(typeof db === 'undefined' || !db || !cfg.tableName || cfg.tableName === 'xrd_logs') return;
    try {
      const { data, error } = await db.from(cfg.tableName).select('*').order('used_on', { ascending: false }).limit(200);
      if(!error && Array.isArray(data) && typeof equipmentSessions !== 'undefined' && Array.isArray(equipmentSessions)){
        const others = equipmentSessions.filter(function(s){
          if(isSystemControlRow(s)) return true;
          return s.source_table !== cfg.tableName && s.equipment_id !== cfg.id;
        });
        const mapped = data.map(function(row){
          return Object.assign({}, row, {
            equipment_id: row.equipment_id || cfg.id,
            equipment_code: row.equipment_code || cfg.code,
            source_table: cfg.tableName
          });
        });
        equipmentSessions = mapped.concat(others);
        try { localStorage.setItem('labstock_equipment_sessions', JSON.stringify(equipmentSessions)); } catch(_) {}
      }
    } catch(e){
      console.warn('refreshSingleEquipmentTable failed:', e);
    }
  }

  async function saveCustomSchema(eqId, customObj, scope){
    const cfg = getWorkspaceConfig(eqId);
    const cid = cfg.canonicalId || cfg.id;
    const cleanCustom = (customObj && typeof customObj === 'object') ? customObj : {};
    if(scope === 'global'){
      const remote = cfg.remote || {};
      await saveEquipmentConfig({
        equipment_id: cid,
        equipment_code: cfg.code,
        table_name: cfg.tableName,
        layout_group: cfg.layoutGroup,
        tier: cfg.tier,
        status: cfg.status,
        status_label: cfg.statusLabel,
        booking_enabled: cfg.bookingEnabled,
        after_hours_restricted: cfg.afterHoursRestricted,
        notice: cfg.notice || remote.notice || '',
        contact: cfg.contact || '',
        location: cfg.location || '',
        manager: cfg.manager || '',
        custom_schema: cleanCustom
      });
      setUserSchemaOverride(cid, null);
    } else {
      setUserSchemaOverride(cid, cleanCustom);
    }
    if(typeof currentSelectedEquipment !== 'undefined' && currentSelectedEquipment === cid){
      renderDynamicWorkspace(cid);
    }
    return getWorkspaceConfig(cid).schema;
  }

  async function clearCustomSchema(eqId, scope){
    const cfg = getWorkspaceConfig(eqId);
    const cid = cfg.canonicalId || cfg.id;
    setUserSchemaOverride(cid, null);
    if(scope === 'global'){
      await saveCustomSchema(cid, {}, 'global');
    } else if(typeof currentSelectedEquipment !== 'undefined' && currentSelectedEquipment === cid){
      renderDynamicWorkspace(cid);
    }
    return getWorkspaceConfig(cid).schema;
  }

  function addQuickScanModeToSchema(eqId, modeText){
    const txt = String(modeText || '').trim();
    if(!txt) return null;
    const cfg = getWorkspaceConfig(eqId);
    const cid = cfg.canonicalId || cfg.id;
    const sc = cfg.schema || {};
    const list = Array.isArray(sc.scanTypes) ? sc.scanTypes.slice() : [];
    if(list.indexOf(txt) < 0) list.push(txt);
    const curLocal = getUserSchemaOverride(cid) || {};
    curLocal.scanTypes = list;
    setUserSchemaOverride(cid, curLocal);
    if(typeof currentSelectedEquipment !== 'undefined' && currentSelectedEquipment === cid){
      renderDynamicWorkspace(cid);
    }
    return getWorkspaceConfig(cid).schema;
  }

  function openSchemaCustomizer(eqId, onAfterSave){
    const cfg = getWorkspaceConfig(eqId || (typeof currentSelectedEquipment !== 'undefined' ? currentSelectedEquipment : 'EQ-XRD-01'));
    const cid = cfg.canonicalId || cfg.id;
    const sc = cfg.schema || {};
    const isAdm = (typeof isAdmin === 'function' && isAdmin());

    let modal = $('modalSchemaCustomizerBackdrop');
    if(!modal){
      modal = document.createElement('div');
      modal.id = 'modalSchemaCustomizerBackdrop';
      modal.className = 'backdrop';
      modal.style.zIndex = '2800';
      document.body.appendChild(modal);
    }

    const draft = {
      countMode: sc.countMode || 'samples',
      sampleLabel: sc.sampleLabel || '시료명 / 설명',
      resetCountEachTime: sc.resetCountEachTime !== false,
      sampleRequired: !!sc.sampleRequired,
      scanTypes: Array.isArray(sc.scanTypes) ? sc.scanTypes.slice() : [],
      options: cloneArrayItems(sc.options),
      readings: cloneArrayItems(sc.readings),
      checks: cloneArrayItems(sc.checks)
    };

    function toKey(prefix, idx, rawLabel){
      const slug = String(rawLabel || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
      return slug ? slug.slice(0, 28) : (prefix + '_' + (idx + 1) + '_' + Math.floor(Date.now() % 10000));
    }

    function renderCustomizer(){
      const countModes = [
        { k: 'samples', lbl: '🧪 시료 개수 (개)' },
        { k: 'runs', lbl: '🔁 작업/측정 횟수 (회)' },
        { k: 'none', lbl: '🚫 수량/횟수 입력 없음' }
      ];
      const scopeHint = sc._hasCustomLocal
        ? '현재 <b>내 맞춤 양식</b>이 적용 중입니다.'
        : (sc._hasCustomGlobal ? '현재 <b>연구실 공통 양식(DB)</b>이 적용 중입니다.' : '현재 <b>추천 기본 양식</b>입니다. 연구실 실정에 맞게 자유롭게 고쳐 쓰세요.');

      modal.innerHTML =
        '<section class="modal" role="dialog" aria-modal="true" style="max-width:580px;width:min(580px,96vw);max-height:92dvh;overflow-y:auto;border-radius:14px;background:var(--bg-card,#fff);">' +
          '<div class="modal-head" style="padding:14px 16px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;">' +
            '<h3 style="margin:0;font-size:16px;font-weight:800;">⚙️ ' + safe(cfg.code) + ' 로그북 양식 직접 수정</h3>' +
            '<button type="button" id="btnCloseSchemaCust" class="icon-btn">✕</button>' +
          '</div>' +
          '<div style="padding:16px;">' +
            '<div class="qe-preset-banner" style="margin-bottom:12px;"><span>💡 ' + scopeHint + '</span></div>' +

            '<div class="sc-edit-sec">' +
              '<h4><span>1. 수량 / 횟수 · 시료명 방식</span></h4>' +
              '<div class="qe-pill-group" style="margin-bottom:10px;">' +
                countModes.map(function(m){
                  return '<button type="button" class="qe-pill' + (draft.countMode === m.k ? ' active' : '') + '" data-sc-countmode="' + m.k + '">' + safe(m.lbl) + '</button>';
                }).join('') +
              '</div>' +
              '<div class="sc-edit-row">' +
                '<input type="text" id="scSampleLabelInp" value="' + safe(draft.sampleLabel) + '" placeholder="입력칸 이름 (예: 시료명, 공정 타겟)" style="flex:1;min-width:180px;">' +
              '</div>' +
              '<div style="display:flex;gap:16px;flex-wrap:wrap;font-size:12.5px;margin-top:8px;align-items:center;">' +
                '<label style="display:inline-flex;flex-direction:row;align-items:center;gap:6px;cursor:pointer;white-space:nowrap;margin:0;width:auto;"><input type="checkbox" id="scResetCountChk"' + (draft.resetCountEachTime ? ' checked' : '') + ' style="width:17px!important;min-width:17px!important;height:17px!important;margin:0!important;padding:0!important;flex-shrink:0!important;accent-color:#2563eb;"><span>매번 수량/횟수 1로 초기화 (권장)</span></label>' +
                '<label style="display:inline-flex;flex-direction:row;align-items:center;gap:6px;cursor:pointer;white-space:nowrap;margin:0;width:auto;"><input type="checkbox" id="scSampleReqChk"' + (draft.sampleRequired ? ' checked' : '') + ' style="width:17px!important;min-width:17px!important;height:17px!important;margin:0!important;padding:0!important;flex-shrink:0!important;accent-color:#2563eb;"><span>시료/작업명 필수 입력</span></label>' +
              '</div>' +
            '</div>' +

            '<div class="sc-edit-sec">' +
              '<h4><span>2. 자주 바꾸는 모드·스캔 버튼 (선택 버튼)</span></h4>' +
              '<div class="qe-pill-group" id="scScanTagList" style="margin-bottom:8px;">' +
                (draft.scanTypes.length
                  ? draft.scanTypes.map(function(s, i){
                      return '<span class="sc-tag-chip">' + safe(s) + '<button type="button" data-sc-del-scan="' + i + '" aria-label="삭제">×</button></span>';
                    }).join('')
                  : '<span style="font-size:12px;color:var(--muted,#64748b);">등록된 모드 버튼이 없습니다. 아래에서 추가하세요.</span>') +
              '</div>' +
              '<div class="sc-edit-row" style="margin-bottom:0;">' +
                '<input type="text" id="scNewScanInp" placeholder="새 모드 입력 후 추가 (예: 532nm Map, Annealing)" style="flex:1;">' +
                '<button type="button" id="btnScAddScan" class="btn btn-sm">+ 모드 추가</button>' +
              '</div>' +
            '</div>' +

            '<div class="sc-edit-sec">' +
              '<h4><span>3. 추가 선택 옵션 그룹 (예: 렌즈 배율, 파장, 가스)</span><button type="button" id="btnScAddOpt" class="btn btn-sm">+ 그룹 추가</button></h4>' +
              (draft.options.length
                ? draft.options.map(function(o, i){
                    return '<div class="sc-edit-row" data-sc-opt-row="' + i + '">' +
                      '<input type="text" data-sc-opt-lbl="' + i + '" value="' + safe(o.label || '') + '" placeholder="옵션명 (예: 대물렌즈)" style="width:140px;">' +
                      '<input type="text" data-sc-opt-choices="' + i + '" value="' + safe((o.choices || []).join(', ')) + '" placeholder="선택지 (쉼표 구분: 10×, 50×, 100×)" style="flex:1;min-width:170px;">' +
                      '<button type="button" class="sc-edit-del" data-sc-del-opt="' + i + '">삭제</button>' +
                    '</div>';
                  }).join('')
                : '<p style="margin:0;font-size:12px;color:var(--muted,#64748b);">필요한 경우 [+ 그룹 추가]를 눌러 선택 옵션을 만드세요.</p>') +
            '</div>' +

            '<div class="sc-edit-sec">' +
              '<h4><span>4. 반복·고정 수치 항목 (안 쓰면 삭제 가능)</span><button type="button" id="btnScAddRead" class="btn btn-sm">+ 수치 추가</button></h4>' +
              (draft.readings.length
                ? draft.readings.map(function(r, i){
                    return '<div class="sc-edit-row" data-sc-read-row="' + i + '">' +
                      '<input type="text" data-sc-read-lbl="' + i + '" value="' + safe(r.label || '') + '" placeholder="항목명 (예: 온도)" style="flex:1;min-width:130px;">' +
                      '<input type="text" data-sc-read-unit="' + i + '" value="' + safe(r.unit || '') + '" placeholder="단위 (°C)" style="width:78px;">' +
                      '<input type="text" data-sc-read-def="' + i + '" value="' + safe(r.placeholder || '') + '" placeholder="기본값" style="width:76px;">' +
                      '<button type="button" class="sc-edit-del" data-sc-del-read="' + i + '">삭제</button>' +
                    '</div>';
                  }).join('')
                : '<p style="margin:0;font-size:12px;color:var(--muted,#64748b);">고정 수치 칸 없이 깔끔하게 씁니다.</p>') +
            '</div>' +

            '<div class="sc-edit-sec" style="margin-bottom:14px;">' +
              '<h4><span>5. 반복 SOP 점검 체크리스트</span><button type="button" id="btnScAddChk" class="btn btn-sm">+ 점검 추가</button></h4>' +
              (draft.checks.length
                ? draft.checks.map(function(c, i){
                    return '<div class="sc-edit-row">' +
                      '<input type="text" data-sc-chk-lbl="' + i + '" value="' + safe(c.label || '') + '" placeholder="점검 문구 (예: 사용 후 셔터 차단)" style="flex:1;">' +
                      '<button type="button" class="sc-edit-del" data-sc-del-chk="' + i + '">삭제</button>' +
                    '</div>';
                  }).join('')
                : '<p style="margin:0;font-size:12px;color:var(--muted,#64748b);">체크리스트 없이 바로 저장합니다.</p>') +
            '</div>' +

            (isAdm ? '' : '<p style="margin:0 0 10px;font-size:11.5px;color:var(--ink-light,#64748b);">※ 일반 사용자는 내 화면/계정에 즉시 맞춤 저장되며, 연구실 전원 공통 반영은 관리자 계정에서 저장할 수 있습니다.</p>') +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
              '<button type="button" id="btnResetCustomSchema" class="btn" style="font-size:12.5px;">↺ 추천 기본값 복원</button>' +
              '<button type="button" id="btnSaveCustomSchemaLocal" class="btn' + (isAdm ? '' : ' primary') + '" style="flex:1;font-weight:700;">💾 ' + (isAdm ? '내 화면에만 적용' : '내 계정에 맞춤 저장') + '</button>' +
              (isAdm ? '<button type="button" id="btnSaveCustomSchemaGlobal" class="btn primary" style="flex:1;font-weight:800;">🌐 전체 연구원 공통 저장 (DB)</button>' : '') +
            '</div>' +
          '</div>' +
        '</section>';

      function syncDraftInputs(){
        const sl = $('scSampleLabelInp');
        if(sl) draft.sampleLabel = sl.value.trim() || '시료명 / 설명';
        const rc = $('scResetCountChk');
        if(rc) draft.resetCountEachTime = !!rc.checked;
        const sr = $('scSampleReqChk');
        if(sr) draft.sampleRequired = !!sr.checked;

        modal.querySelectorAll('[data-sc-opt-row]').forEach(function(row){
          const i = Number(row.dataset.scOptRow);
          const lbl = modal.querySelector('[data-sc-opt-lbl="' + i + '"]').value.trim();
          const choices = modal.querySelector('[data-sc-opt-choices="' + i + '"]').value.split(',').map(function(x){ return x.trim(); }).filter(Boolean);
          if(draft.options[i]){
            draft.options[i].label = lbl || ('옵션 ' + (i + 1));
            draft.options[i].choices = choices.length ? choices : ['기본'];
            draft.options[i].default = draft.options[i].choices[0];
            if(!draft.options[i].key) draft.options[i].key = toKey('opt', i, draft.options[i].label);
          }
        });
        modal.querySelectorAll('[data-sc-read-row]').forEach(function(row){
          const i = Number(row.dataset.scReadRow);
          if(draft.readings[i]){
            draft.readings[i].label = modal.querySelector('[data-sc-read-lbl="' + i + '"]').value.trim() || ('수치 ' + (i + 1));
            draft.readings[i].unit = modal.querySelector('[data-sc-read-unit="' + i + '"]').value.trim();
            draft.readings[i].placeholder = modal.querySelector('[data-sc-read-def="' + i + '"]').value.trim();
            if(!draft.readings[i].key) draft.readings[i].key = toKey('val', i, draft.readings[i].label);
          }
        });
        modal.querySelectorAll('[data-sc-chk-lbl]').forEach(function(inp){
          const i = Number(inp.dataset.scChkLbl);
          if(draft.checks[i]){
            draft.checks[i].label = inp.value.trim() || ('점검 ' + (i + 1));
            if(!draft.checks[i].key) draft.checks[i].key = toKey('chk', i, draft.checks[i].label) + '_ok';
          }
        });
      }

      function buildCleanPayload(){
        syncDraftInputs();
        return {
          countMode: draft.countMode,
          sampleLabel: draft.sampleLabel,
          resetCountEachTime: draft.resetCountEachTime,
          sampleRequired: draft.sampleRequired,
          scanTypes: draft.scanTypes.filter(Boolean),
          options: draft.options.filter(function(o){ return o.label && o.choices && o.choices.length; }),
          readings: draft.readings.filter(function(r){ return r.label; }),
          checks: draft.checks.filter(function(c){ return c.label; })
        };
      }

      $('btnCloseSchemaCust').onclick = function(){ modal.classList.remove('open'); };
      modal.querySelectorAll('[data-sc-countmode]').forEach(function(b){
        b.onclick = function(){
          syncDraftInputs();
          draft.countMode = b.dataset.scCountmode;
          renderCustomizer();
        };
      });
      modal.querySelectorAll('[data-sc-del-scan]').forEach(function(b){
        b.onclick = function(){
          syncDraftInputs();
          draft.scanTypes.splice(Number(b.dataset.scDelScan), 1);
          renderCustomizer();
        };
      });
      const addScanFn = function(){
        syncDraftInputs();
        const inp = $('scNewScanInp');
        const val = inp ? inp.value.trim() : '';
        if(!val) return;
        val.split(',').map(function(x){ return x.trim(); }).filter(Boolean).forEach(function(t){
          if(draft.scanTypes.indexOf(t) < 0) draft.scanTypes.push(t);
        });
        renderCustomizer();
        const ni = $('scNewScanInp');
        if(ni) ni.focus();
      };
      $('btnScAddScan').onclick = addScanFn;
      const newScanInp = $('scNewScanInp');
      if(newScanInp){
        newScanInp.onkeydown = function(e){ if(e.key === 'Enter'){ e.preventDefault(); addScanFn(); } };
      }

      $('btnScAddOpt').onclick = function(){
        syncDraftInputs();
        const idx = draft.options.length;
        draft.options.push({ key: 'custom_opt_' + (idx + 1) + '_' + (Date.now() % 1000), label: '새 옵션', choices: ['옵션 A', '옵션 B'], default: '옵션 A' });
        renderCustomizer();
      };
      modal.querySelectorAll('[data-sc-del-opt]').forEach(function(b){
        b.onclick = function(){
          syncDraftInputs();
          draft.options.splice(Number(b.dataset.scDelOpt), 1);
          renderCustomizer();
        };
      });

      $('btnScAddRead').onclick = function(){
        syncDraftInputs();
        const idx = draft.readings.length;
        draft.readings.push({ key: 'custom_val_' + (idx + 1) + '_' + (Date.now() % 1000), label: '측정 수치', unit: '', step: 'any', placeholder: '' });
        renderCustomizer();
      };
      modal.querySelectorAll('[data-sc-del-read]').forEach(function(b){
        b.onclick = function(){
          syncDraftInputs();
          draft.readings.splice(Number(b.dataset.scDelRead), 1);
          renderCustomizer();
        };
      });

      $('btnScAddChk').onclick = function(){
        syncDraftInputs();
        const idx = draft.checks.length;
        draft.checks.push({ key: 'custom_chk_' + (idx + 1) + '_' + (Date.now() % 1000) + '_ok', label: '장비 안전 및 상태 확인' });
        renderCustomizer();
      };
      modal.querySelectorAll('[data-sc-del-chk]').forEach(function(b){
        b.onclick = function(){
          syncDraftInputs();
          draft.checks.splice(Number(b.dataset.scDelChk), 1);
          renderCustomizer();
        };
      });

      $('btnResetCustomSchema').onclick = async function(){
        try {
          await clearCustomSchema(cid, isAdm ? 'global' : 'local');
          modal.classList.remove('open');
          if(typeof toast === 'function') toast('↺ [' + cfg.code + '] 추천 기본 양식으로 복원했습니다.');
          if(typeof onAfterSave === 'function') onAfterSave();
        } catch(err){
          if(typeof toast === 'function') toast('⚠️ 복원 실패: ' + (err && err.message ? err.message : '오류'));
        }
      };

      $('btnSaveCustomSchemaLocal').onclick = async function(){
        const payload = buildCleanPayload();
        await saveCustomSchema(cid, payload, 'local');
        modal.classList.remove('open');
        if(typeof toast === 'function') toast('✓ [' + cfg.code + '] 맞춤 양식이 내 계정에 적용되었습니다.');
        if(typeof onAfterSave === 'function') onAfterSave();
      };

      const btnGlobal = $('btnSaveCustomSchemaGlobal');
      if(btnGlobal){
        btnGlobal.onclick = async function(){
          btnGlobal.disabled = true;
          try {
            const payload = buildCleanPayload();
            await saveCustomSchema(cid, payload, 'global');
            modal.classList.remove('open');
            if(typeof toast === 'function') toast('✓ [' + cfg.code + '] 공통 양식이 DB에 저장되었습니다.');
            if(typeof onAfterSave === 'function') onAfterSave();
          } catch(err){
            if(typeof toast === 'function') toast('⚠️ DB 저장 실패: ' + (err && err.message ? err.message : '권한 확인 필요'));
          } finally {
            btnGlobal.disabled = false;
          }
        };
      }
    }

    renderCustomizer();
    modal.classList.add('open');
  }

  window.LabEquipmentEngine = {
    LAYOUT_TEMPLATES: LAYOUT_TEMPLATES,
    PRESET_PROFILES: PRESET_PROFILES,
    EXTRA_SCHEMAS: EXTRA_SCHEMAS,
    getWorkspaceConfig: getWorkspaceConfig,
    getTableName: getTableName,
    getAllLogTableNames: getAllLogTableNames,
    getLogsForEquipment: getLogsForEquipment,
    syncEquipmentConfigs: syncEquipmentConfigs,
    saveEquipmentConfig: saveEquipmentConfig,
    saveCustomSchema: saveCustomSchema,
    clearCustomSchema: clearCustomSchema,
    addQuickScanModeToSchema: addQuickScanModeToSchema,
    openSchemaCustomizer: openSchemaCustomizer,
    applyConfigsToCatalog: applyConfigsToCatalog,
    renderDynamicWorkspace: renderDynamicWorkspace,
    refreshSingleEquipmentTable: refreshSingleEquipmentTable,
    getConfigMap: function(){ return configMap; },
    isSystemControlRow: isSystemControlRow
  };

  if(typeof document !== 'undefined'){
    if(document.readyState === 'loading'){
      document.addEventListener('DOMContentLoaded', function(){ applyConfigsToCatalog(); syncEquipmentConfigs(); });
    } else {
      applyConfigsToCatalog();
      syncEquipmentConfigs();
    }
  }
})();
