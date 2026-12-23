// ==========================================================================
// [모바일 하단 ⚙️ 설정 모달 & 한국어/English 언어 전환 모듈]
// ==========================================================================
(function initMobileSettingsAndLang(){

  const KO_EN_PHRASES = [
    ['전체 장비 보기', 'Show All Equipment'],
    ['비품 / 자산 관리', 'Lab Assets & Equipment'],
    ['비품 관리', 'Lab Assets'],
    ['공용 비품', 'Shared Equipment'],
    ['관리번호', 'Asset ID'],
    ['비품명', 'Item Name'],
    ['제품명', 'Product Name'],
    ['품명', 'Item Name'],
    ['모델명', 'Model'],
    ['규격', 'Spec'],
    ['분류', 'Category'],
    ['카테고리', 'Category'],
    ['전체', 'All'],
    ['사용가능', 'Available'],
    ['사용 가능', 'Available'],
    ['보유', 'In Stock'],
    ['고장', 'Broken'],
    ['수리중', 'Repairing'],
    ['대여자', 'Borrower'],
    ['대여일', 'Borrowed Date'],
    ['반납예정일', 'Due Date'],
    ['반납일', 'Return Date'],
    ['비고', 'Notes'],
    ['위치', 'Location'],
    ['등록', 'Add'],
    ['다운로드', 'Download'],
    ['엑셀', 'Excel'],
    ['인쇄', 'Print'],
    ['닫기', 'Close'],
    ['저장', 'Save'],
    ['확인', 'Confirm'],
    ['취소', 'Cancel'],
    ['광학', 'Optics'],
    ['진공', 'Vacuum'],
    ['전자계측', 'Electronics'],
    ['공구', 'Tools'],
    ['안전', 'Safety'],
    ['기타', 'Etc'],
    ['연구장비 운영 포털', 'Equipment Reservation & Logbook'],
    ['연구장비 포털', 'Equipment Reservation'],
    ['연구장비 목록', 'Equipment List'],
    ['전체 연구장비 목록', 'All Equipment'],
    ['보유 · 공동활용 연구장비', '2DQH · Shared Research Equipment'],
    ['예약 · 사용일지', 'Booking & Logbooks'],
    ['연구장비 예약 및 사용일지', 'Equipment Booking & Logbooks'],
    ['37종', '37 Units'],
    ['성균관대 SESS 연구장비', 'SKKU SESS Research Equipment'],
    ['주요 예약 장비 4종 (HR-XRD · OM · UV-Vis · FT-IR)', 'Core 4 Equipment (HR-XRD · OM · UV-Vis · FT-IR)'],
    ['핵심 예약 장비 4종 (HR-XRD · OM · UV-Vis · FT-IR)', 'Core 4 Equipment (HR-XRD · OM · UV-Vis · FT-IR)'],
    ['전체 장비 보기', 'Show All Equipment'],
    ['핵심 4종만 보기', 'Core 4 Only'],
    ['📅 예약하기', '📅 Reserve'],
    ['📝 사용 기록', '📝 Log Use'],
    ['📅 예약 · 사용 기록', '📅 Book & Log Use'],
    ['📝 사용 기록 · 일지', '📝 Log Use'],
    ['ℹ️ 장비 안내 · 의뢰', 'ℹ️ Info & Request'],
    ['🏷️ 장비 ID', '🏷️ Equipment ID'],
    ['공정·패키징', 'Fabrication'],
    ['전자 로그북 열기', 'Open Logbook & Booking'],
    ['HR-XRD 전자 로그북 열기', 'Open HR-XRD Logbook & Booking'],
    ['비품 및 소모품', 'Lab Inventory'],
    ['비품·소모품', 'Inventory'],
    ['비품 목록', 'Equipment List'],
    ['비품 등록', 'Add Equipment'],
    ['대여 신청', 'Borrow'],
    ['대여 현황', 'Active Loans'],
    ['대여중', 'Borrowed'],
    ['대여 가능', 'Available'],
    ['반납하기', 'Return'],
    ['반납 완료', 'Returned'],
    ['반납', 'Return'],
    ['대여', 'Borrow'],
    ['비품', 'Equipment'],
    ['소모품 목록', 'Consumables List'],
    ['재발주 요청', 'Reorder Request'],
    ['재고 부족', 'Low Stock'],
    ['소모품', 'Consumables'],
    ['특수물질 & 시약', 'Chemicals & Reagents'],
    ['특별관리물질 고지', 'Special Substance Notice'],
    ['특별관리물질 취급일지', 'Special Substance Log'],
    ['특별관리물질', 'Special Substance'],
    ['일반 시약', 'General Reagents'],
    ['전체 시약', 'All Chemicals'],
    ['취급일지 작성', 'Write Chem Log'],
    ['일지작성', 'Write Log'],
    ['시약 등록', 'Add Chemical'],
    ['시약등록', 'Add Chemical'],
    ['시약', 'Chemicals'],
    ['재고현황', 'Inventory Status'],
    ['취급 이력', 'Usage History'],
    ['보관 위치', 'Storage Location'],
    ['보관위치', 'Location'],
    ['제조사', 'Manufacturer'],
    ['담당자', 'Manager'],
    ['잔량', 'Remaining'],
    ['수량', 'Qty'],
    ['상태', 'Status'],
    ['관리', 'Actions'],
    ['이력', 'History'],
    ['수정', 'Edit'],
    ['폐기', 'Discard'],
    ['삭제', 'Delete'],
    ['입고일', 'In Date'],
    ['유효기간', 'Exp Date'],
    ['입고', 'In Stock'],
    ['검색', 'Search'],
    ['초기화', 'Reset'],
    // --- 추가 2 (DB 공지, TestDrive, Chemicals 분해 문구) ---
    ['시스템 안내', 'System'],
    ['도움말 & 이용 가이드', 'Help & User Guide'],
    ['도움말 & 가이드', 'Help & User Guide'],
    ['도움말', 'Help'],
    ['로그인 / 회원가입', 'Login / Sign Up'],
    ['로그인', 'Login'],
    ['로그아웃', 'Logout'],
    ['현재 사용 가능한 장비입니다', 'Available Now'],
    ['이미 사용 중인 장비', 'Currently In Use'],
    ['이전 로그북 검색 및 기록 보기 (클릭하여 펼치기)', 'Previous Logbook Search & Records (Click to Expand)'],
    ['전체 보기', 'All'],
    ['자세히 보기', 'Detail'],
    ['연구실 예약', 'Lab Booking'],
    ['SESS 예약', 'SESS Booking'],
    ['시작 시간', 'Start Time'],
    ['종료 시간', 'End Time'],
    ['예약 확정', 'Confirm Booking'],
    ['예약 시간 선택 및 확정은 로그인 후 가능합니다.', 'Please log in to select times and make a reservation.'],
    ['이날의 예약 목록', 'Bookings on Selected Date'],
    ['이번 달 전체 예약 현황', 'Monthly Bookings'],
    ['등록된 예약이 없습니다.', 'No bookings found.'],
    ['비로그인 상태', 'Not Logged In'],
    ['비로그인으로도 사용일지 작성 및 비품 대여가 가능합니다', 'Logbooks & asset loans are available without logging in'],
    ['화면 테마', 'Theme'],
    ['언어 (Language)', 'Language'],
    ['업무 메일 발송 (관리자)', 'Lab Mail (Admin Only)'],
    ['운영 중', 'Active'],
    ['정상', 'Normal'],
    ['점검', 'Check'],
    // --- 공용 비품 (Assets 16종 이름 · 분류 · 위치 · 설명) ---
    ['디지털 멀티미터', 'Digital Multimeter'],
    ['버니어 캘리퍼스', 'Vernier Caliper'],
    ['육각렌치 세트', 'Hex Key Wrench Set'],
    ['토크 드라이버 세트', 'Torque Screwdriver Set'],
    ['고정밀 ESD 핀셋 세트', 'Precision ESD Tweezer Set'],
    ['디지털 오실로스코프', 'Digital Oscilloscope'],
    ['DC 프로그래머블 전원공급기', 'DC Programmable Power Supply'],
    ['정밀 광학현미경', 'Precision Optical Microscope'],
    ['핫플레이트 가열교반기', 'Hotplate Magnetic Stirrer'],
    ['초음파 세척기', 'Ultrasonic Cleaner'],
    ['정밀 분석 전자저울', 'Analytical Balance'],
    ['온도조절형 납땜 스테이션', 'Temp-Controlled Soldering Station'],
    ['진공 척 스핀코터', 'Vacuum Chuck Spin Coater'],
    ['로터리 진공펌프', 'Rotary Vacuum Pump'],
    ['비접촉 적외선 레이저 온도계', 'IR Laser Thermometer'],
    ['순환식 저온 냉각 칠러', 'Recirculating Low-Temp Chiller'],
    ['측정공구', 'Measuring Tools'],
    ['실험장비', 'Lab Equipment'],
    ['분석실 캐비닛 A', 'Analysis Lab Cabinet A'],
    ['분석실 캐비닛 B', 'Analysis Lab Cabinet B'],
    ['공용 공구함', 'Shared Toolbox'],
    ['장비실 서랍 2', 'Equipment Room Drawer 2'],
    ['클린룸 글러브박스 앞', 'In Front of Cleanroom Glovebox'],
    ['3층 측정실 작업대 1', '3F Measurement Room Bench 1'],
    ['3층 측정실 작업대 2', '3F Measurement Room Bench 2'],
    ['클린룸 광학실 1', 'Cleanroom Optics Room 1'],
    ['화학실험실 흄후드 3', 'Chem Lab Fume Hood 3'],
    ['세척실 싱크대 B', 'Cleaning Room Sink B'],
    ['칭량실 제진대', 'Weighing Room Vibration Table'],
    ['전자작업대 4', 'Electronics Workbench 4'],
    ['소자공정 클린룸 B', 'Device Fab Cleanroom B'],
    ['진공챔버 라인 1', 'Vacuum Chamber Line 1'],
    ['챔버 냉각라인', 'Chamber Cooling Line'],
    ['Fluke 87V 트루 RMS 정밀 멀티미터', 'Fluke 87V True-RMS Precision Multimeter'],
    ['Mitutoyo 500-196-30 150mm 디지털 캘리퍼스', 'Mitutoyo 500-196-30 150mm Digital Caliper'],
    ['PB Swiss Tools 볼포인트 L형 육각렌치 9종 세트 (1.5-10mm)', 'PB Swiss Tools Ball-Point L-Hex Key 9pc Set (1.5-10mm)'],
    ['Wera 7440/41/42 정밀 가변 토크 스크루드라이버 & 비트 세트 (0.3-3.0 N·m)', 'Wera 7440/41/42 Precision Torque Screwdriver & Bit Set (0.3-3.0 N·m)'],
    ['Dumont 스위스제 정밀 비자성 핀셋 5종 (2D 플레이크 전사용)', 'Dumont Swiss Non-Magnetic Precision Tweezers 5pc (2D Flake Transfer)'],
    ['Tektronix MDO34 1GHz 4채널 혼합신호 오실로스코프', 'Tektronix MDO34 1GHz 4-Ch Mixed Domain Oscilloscope'],
    ['Keithley 2230G-30-1 삼중출력 DC 파워서플라이 (30V/1.5A x 2, 6V/5A x 1)', 'Keithley 2230G-30-1 Triple-Channel DC Power Supply (30V/1.5A x 2, 6V/5A x 1)'],
    ['Olympus BX53M 명시야/암시야 2D 헤테로구조 검사용 현미경', 'Olympus BX53M Brightfield/Darkfield Microscope for 2D Heterostructures'],
    ['Corning PC-420D 디지털 세라믹 가열교반기', 'Corning PC-420D Digital Ceramic Hotplate Stirrer'],
    ['Branson 2800 2.8L 정밀 탈기 초음파 배스 세척기', 'Branson 2800 2.8L Ultrasonic Bath Cleaner with Degas'],
    ['Mettler Toledo MS105DU 0.01mg 세미마이크로 분석저울', 'Mettler Toledo MS105DU 0.01mg Semi-Micro Analytical Balance'],
    ['Hakko FX-888D 디지털 ESD 세이프 납땜 인두기', 'Hakko FX-888D Digital ESD-Safe Soldering Station'],
    ['Laurell WS-650Mz 진공척 포토레지스트/폴리머 박막 코터', 'Laurell WS-650Mz Vacuum Chuck Spin Coater'],
    ['Edwards RV8 듀얼스테이지 오일 씰 로터리 펌프', 'Edwards RV8 Dual-Stage Oil-Sealed Rotary Pump'],
    ['Fluke 62 MAX+ 듀얼 레이저 적외선 온도계 (-30°C~650°C)', 'Fluke 62 MAX+ Dual-Laser IR Thermometer (-30°C~650°C)'],
    ['Thermo Scientific ThermoFlex 900 재순환 냉각 칠러', 'Thermo Scientific ThermoFlex 900 Recirculating Chiller'],
    // --- 소모품 & 시약 카탈로그 (Categories · Locations · Sub-locations · Names · Specs) ---
    ['보호구', 'PPE & Cleanroom'],
    ['배관·테이프', 'Tubing & Tape'],
    ['클린룸 입구', 'Cleanroom Entrance'],
    ['클린룸 벤치', 'Cleanroom Bench'],
    ['장비실', 'Equipment Room'],
    ['화학실험실 흄후드 옆', 'Beside Chem Lab Fume Hood'],
    ['화학재료합성실 / PVD실', 'Chem Synthesis / PVD Lab'],
    ['이차원소재합성실', '2D Material Synthesis Lab'],
    ['선반 1열 상단', 'Shelf Row 1 Top'],
    ['선반 1열 중단', 'Shelf Row 1 Middle'],
    ['선반 1열 하단', 'Shelf Row 1 Bottom'],
    ['측정대 상단 선반', 'Bench Top Shelf'],
    ['클린벤치 1번 하부 수납장', 'Clean Bench #1 Lower Cabinet'],
    ['가스 배관 작업대', 'Gas Line Workbench'],
    ['공용 공구함 서랍 2단', 'Shared Toolbox Drawer 2'],
    ['공용 공구함 서랍 1단', 'Shared Toolbox Drawer 1'],
    ['시약 준비대 선반', 'Reagent Prep Bench Shelf'],
    ['소모품 보관 캐비닛 2층', 'Supply Cabinet 2F'],
    ['시약 보관 선반', 'Reagent Storage Shelf'],
    ['2D 합성 재료 보관함', '2D Synthesis Material Box'],
    ['방화/유독물 전용 시약장', 'Fireproof / Toxic Reagent Cabinet'],
    ['가스 실린더 보관대', 'Gas Cylinder Rack'],
    ['유기용매 전용 캐비닛', 'Organic Solvent Cabinet'],
    ['라텍스/니트릴 글러브 (S)', 'Latex/Nitrile Gloves (S)'],
    ['라텍스/니트릴 글러브 (M)', 'Latex/Nitrile Gloves (M)'],
    ['라텍스/니트릴 글러브 (L)', 'Latex/Nitrile Gloves (L)'],
    ['킴와이프스 (S-200)', 'Kimwipes (S-200)'],
    ['킴테크 클린룸 와이퍼 (TX1009)', 'Kimtech Cleanroom Wipers (TX1009)'],
    ['테프론(PTFE) 씰링 테이프', 'PTFE (Teflon) Sealing Tape'],
    ['케이블 타이 (소형/중형)', 'Cable Ties (Small/Medium)'],
    ['파라필름 (Parafilm M)', 'Parafilm M Sealing Film'],
    ['페트리디쉬 벌크 (Petri Dish)', 'Petri Dish Bulk Pack'],
    ['Scotch 3M 매직테이프 (박리용)', 'Scotch 3M Magic Tape (Exfoliation)'],
    ['혼합 가스 (질소80%, 산소20%)', 'Mixed Gas (N2 80%, O2 20%)'],
    ['아르곤', 'Argon (Ar)'],
    ['파우더프리, 박스 단위 (100매) · 소형 S 사이즈', 'Powder-free, Box of 100 · Size S'],
    ['파우더프리, 박스 단위 (100매) · 중형 M 사이즈', 'Powder-free, Box of 100 · Size M'],
    ['파우더프리, 박스 단위 (100매) · 대형 L 사이즈', 'Powder-free, Box of 100 · Size L'],
    ['유한킴벌리 킴와이프스 소형 (200매) · 광학 기기 및 기판 린스 와이퍼', 'Kimwipes Small (200 sheets) · Optics & Substrate Wiper'],
    ['폴리에스터 무발진 클린룸 전용 와이퍼 (9x9인치, 150매)', 'Polyester Lint-Free Cleanroom Wipers (9x9", 150 sheets)'],
    ['가스 라인, 진공 튜빙 및 피팅 씰링 전용 내열 테이프', 'Heat-resistant sealing tape for gas lines & vacuum fittings'],
    ['100mm / 150mm 나일론 케이블타이 모음', '100mm / 150mm Nylon Cable Tie Assortment'],
    ['Bemis 4인치 x 125피트 롤 밀봉 테이프', 'Bemis 4 in x 125 ft Roll Sealing Film'],
    ['90x15mm 일회용 플라스틱 멸균 페트리디쉬 벌크팩', '90x15mm Disposable Sterile Plastic Petri Dish Bulk Pack'],
    ['2D flake exfoliation 기계적 박리 전용 매직테이프', 'Magic Tape for 2D Flake Mechanical Exfoliation'],
    ['용량:', 'Volume:'],
    ['제조사:', 'Mfr:'],
    ['위험도:', 'Hazard:'],
    ['매우낮음', 'Very Low'],
    ['매우높음', 'Very High'],
    ['보통', 'Moderate'],
    ['높음', 'High'],
    ['낮음', 'Low'],
    ['이상', 'or more'],
    ['품목명', 'Item Name'],
    ['세부 위치', 'Sub-location'],
    ['소모품 등록', 'Add Consumable'],
    ['재고 수량', 'Stock Qty'],
    ['단위:', 'Unit:'],
    ['사용 처리', 'Use'],
    ['입고 처리', 'Restock'],
    // --- 필터 · 검색 · 대시보드 · 모달 · 상태 UI ---
    ['IBS 2DQH 연구지원 포털', 'IBS 2DQH Research Support Portal'],
    ['성균관대 양자기술첨단기기센터', 'SKKU Center for Quantum Technology'],
    ['SESS 연동 정밀기기 운용 및 로그북', 'SESS-Linked Equipment Operation & Logbook'],
    ['비품 검색 및 상세 필터', 'Equipment Search & Filters'],
    ['소모품 검색 및 필터', 'Consumables Search & Filters'],
    ['시약·물질 상세 검색 및 필터', 'Chemicals Search & Filters'],
    ['▼ 검색 펼치기', '▼ Expand Filters'],
    ['▲ 검색 접기', '▲ Collapse Filters'],
    ['▼ 펼치기', '▼ Expand'],
    ['▲ 접기', '▲ Collapse'],
    ['상세 필터', 'Detailed Filters'],
    ['필터', 'Filter'],
    ['모든 상태', 'All Statuses'],
    ['전체 상태', 'All Statuses'],
    ['모든 비품 (전체)', 'All Equipment'],
    ['전체 비품', 'Total Equipment'],
    ['보유 비품', 'In Stock'],
    ['현재 대여 중', 'Currently Borrowed'],
    ['대여 중', 'Borrowed'],
    ['수리 중', 'Under Repair'],
    ['반납 지연 / 임박', 'Overdue / Due Soon'],
    ['반납 기한 확인', 'Check Due Date'],
    ['기한 확인 필요', 'Check Due Date'],
    ['누적 대여 건수', 'Total Loans'],
    ['현재 대여 중', 'Currently Borrowed'],
    ['실시간 운용', 'Live Operation'],
    ['반납 지연 없음', 'No Overdue Items'],
    ['⚠️ 반납 지연', '⚠️ Overdue'],
    ['반납 지연', 'Overdue'],
    ['(지연)', '(Overdue)'],
    ['실시간 비품 대여 현황', 'Live Equipment Loans'],
    ['실시간 비품 대여 및 반납 관리', 'Live Equipment Loan & Return Management'],
    ['비품·대여 종합 현황', 'Equipment & Loan Overview'],
    ['실시간 대여 현황', 'Live Loans'],
    ['전체 비품 대여·반납 이력', 'All Equipment Loan & Return History'],
    ['전체 대여·반납 이력', 'All Loan & Return History'],
    ['전체 비품 대여 및 반납 히스토리', 'All Equipment Loan & Return History'],
    ['비품 대여·반납 이력 관리', 'Equipment Loan & Return History'],
    ['비품 대여 신청', 'Request Loan'],
    ['새 비품 대여', 'New Loan'],
    ['비품 통계', 'Asset Stats'],
    ['비품 대여 통계', 'Asset Loan Stats'],
    ['장비 운영 통계', 'Equipment Analytics'],
    ['정상 가동', 'Operational'],
    ['처리', 'Actions'],
    ['관리', 'Actions'],
    ['활용', 'Active'],
    ['비활용', 'Inactive'],
    ['자주 대여되는 비품 TOP 5', 'Top 5 Borrowed Equipment'],
    ['인기 비품 TOP 5 & 누적 대여 빈도', 'Top 5 Equipment & Loan Frequency'],
    ['대여 기록이 충분하지 않습니다.', 'Not enough loan records yet.'],
    ['현재 대여 중인 비품', 'Currently Borrowed Equipment'],
    ['반납 임박 비품', 'Due Soon'],
    ['대여 현황 바로가기', 'Go to Active Loans'],
    ['최근 활동 기록', 'Recent Activity'],
    ['이력 전체보기', 'View All History'],
    ['이력 CSV 다운로드', 'Download History CSV'],
    ['사용일지 엑셀 다운로드', 'Download Logbook Excel'],
    ['관리자 전용', 'Admin Only'],
    ['연구원', 'Researcher'],
    ['관리자 메뉴', 'Admin Menu'],
    ['비품·소모품 관리', 'Inventory & Supply'],
    ['관리자', 'Admin'],
    ['카드', 'Cards'],
    ['목록형', 'List View'],
    ['컴팩트', 'Compact'],
    ['월별:', 'Month:'],
    ['대여 QR', 'Loan QR'],
    ['안전관리', 'Safety'],
    ['제품번호', 'Prod. No.'],
    ['관리자 (Admin)', 'Admin'],
    ['연구원 안내 모드', 'Researcher Guide Mode'],
    ['관리자 안내 모드', 'Admin Guide Mode'],
    ['관리자 매뉴얼 모드', 'Admin Manual Mode'],
    ['관리자 전용 운영 매뉴얼', 'Admin Operations Manual'],
    ['물질안전보건자료 (MSDS) 공식 요약 정보', 'Material Safety Data Sheet (MSDS) Summary'],
    ['물질안전보건자료', 'Material Safety Data Sheet'],
    ['1. 사용 정보', '1. Usage Info'],
    ['1. 측정 세션', '1. Session'],
    ['2. 사용자 정보', '2. User'],
    ['3. 장비 상태 수치', '3. Readings'],
    ['4. 점검 및 정렬', '4. Checks & Alignment'],
    ['5. 시료 정보', '5. Sample'],
    ['6. 메모 / 특이사항', '6. Memo / Issue'],
    ['SESS 예약번호 (선택)', 'Reservation no. (SESS)'],
    ['사용일 *', 'Date *'],
    ['칠러 온도 (Chiller temp.) [°C] *', 'Chiller temp. [°C] *'],
    ['진공도 (Vacuum level) [mV] *', 'Vacuum level [mV] *'],
    ['X-선 출력', 'X-ray Power'],
    ['사용 중 최대 출력 설정', 'Set max. while using'],
    ['사용 후 최저 출력 복귀*', 'Set min. after use*'],
    ['10:00~17:00 외 시간대 종료 시에만 적용됩니다.', 'Only if you finish outside 10:00–17:00.'],
    ['축 위치', 'Position'],
    ['사용 후 초기 위치 복귀', 'Set initial after use'],
    ['필수 확인 항목입니다. 이상 시 아래 메모란에 기록하세요.', 'Required, or note an issue in Memo / Issue below.'],
    ['광학 정렬', 'Align.'],
    ['스캔 방식 *', 'Scan type *'],
    ['기타 스캔 (예: XRR, GIXRD, RSM)', 'etc. (e.g. XRR, GIXRD, RSM)'],
    ['사용 주의사항', 'Notice & SOP'],
    ['시료명 및 정보', 'Sample information'],
    ['시료 수량', 'Number of sample'],
    ['10개 이상', '10 or more'],
    ['상세 측정 정보 추가 (선택)', 'Add description (optional)'],
    ['측정 세부 내용', 'Measurement inform.'],
    ['수정 취소', 'Cancel edit'],
    ['시료명, 사용자, 지도교수, 소속, 스캔 방식 검색...', 'Search sample, user, adviser, affiliation, scan type...'],
    ['장비 교육 이수 및 담당자(Superuser) 승인 완료 후에만 사용할 수 있습니다.', 'Authorized users only after training and Superuser approval.'],
    ['최대 가동 출력 (Full):', 'Full (max.) power:'],
    ['대기 최저 출력 (Low):', 'Low (min.) power:'],
    ['📅 반납 예정일 *', '📅 Due Date *'],
    ['✓ 주말·법정 공휴일 자동 제외 (1영업일 뒤)', '✓ Excludes weekends & KR holidays (+1 business day)'],
    ['시작', 'Start'],
    ['종료', 'End'],
    ['산시약장', 'Acid Cabinet'],
    ['유기용매장', 'Solvent Cabinet'],
    ['글러브박스', 'Glovebox'],
    ['특별시약장', 'Special Substance Cabinet'],
    ['N센터 86291호', 'N-Center Rm 86291'],
    ['-- 선택 --', '-- Select --'],
    ['대기', 'Standby'],
    ['전체 일지', 'All Logs'],
    ['로그북 작성분', 'Written Logbooks'],
    ['예약기반 미작성', 'Unlogged Bookings'],
    ['미작성(예약)', 'Unlogged (Booking)'],
    ['SESS 연동', 'SESS Sync'],
    ['SESS 자동', 'SESS Auto'],
    ['자체예약', 'Lab Booking'],
    ['동명이인 확인', 'Homonym Check'],
    ['회원연동', 'Member Sync'],
    ['이력보완', 'History Fill'],
    ['미분류', 'Unclassified'],
    ['연구단', 'Center (2DQH)'],
    ['교내', 'On-Campus'],
    ['교외', 'External'],
    ['외부', 'External'],
    ['🪄 사람정보 자동 보완', '🪄 Auto-Fill User Metadata'],
    ['🪄 소속·지도교수 보완', '🪄 Fill Advisor & Affiliation'],
    ['🪄 소속·지도교수 일괄 보완', '🪄 Batch Fill User Info'],
    ['기존 입력값도 회원 정보로 덮어쓰기', 'Overwrite existing entries with member profile'],
    ['✅ 선택 건 사용 확정', '✅ Confirm Selected'],
    ['🗑️ 선택 건 미사용 제외', '🗑️ Exclude Selected'],
    ['정리할 미작성 사용일지가 없습니다.', 'No unlogged sessions to review.'],
    ['과거 전체 기간 포함', 'Include all past records'],
    ['가입 연구원 조회 · 소속 구분 수정 · 시간외 사용 허가 관리', 'View registered members · edit affiliations · manage after-hours access'],
    ['등록된 연구원 회원이 아직 없습니다.', 'No researcher accounts registered yet.'],
    ['(연구원이 회원가입하면 이곳에 표시되며, 소속 구분과 시간외 사용 권한을 관리할 수 있습니다.)', '(Researchers who sign up will appear here so you can manage affiliations and after-hours access.)'],
    ['장비별 운영 상태, 예약 캘린더, 시간외 사용 제한, 전용 공지 및 입력 양식을 관리합니다.', 'Manage status, booking calendars, after-hours locks, notices, and input forms per instrument.'],
    ['장비명, 모델명, 위치 검색...', 'Search instrument, model, location...'],
    ['예약자, 소속, 지도교수, 날짜, 예약번호 검색...', 'Search user, affiliation, advisor, date, reservation...'],
    ['전체 분류', 'All Categories'],
    ['전체 방식', 'All Modes'],
    ['장비 분류', 'Category'],
    ['일지 방식', 'Log Mode'],
    ['시간외 제한', 'After-Hours'],
    ['전용 공지사항', 'Custom Notice'],
    ['문의처', 'Contact'],
    ['예약자', 'User'],
    ['예약 후 사용일지가 작성되지 않은 내역을 사용 확정 또는 미사용 제외로 정리하고, 소속·지도교수 정보를 보완합니다.', 'Confirm or exclude bookings missing usage logs, and fill in missing affiliation and advisor details.'],
    ['소속 / 지도교수', 'Affiliation / Adviser'],
    ['예약자 · 구분', 'Applicant · Type'],
    ['로그북 작성', 'Logbook Written'],
    ['예약반영', 'From Booking'],
    ['클릭하여 펼치기', 'Click to Expand'],
    ['총 누적 가동시간', 'Total Runtime'],
    ['📋 누적 사용 건수', '📋 Total Uses'],
    ['누적 사용 건수', 'Total Uses'],
    ['누적 측정 세션', 'Total Sessions'],
    ['현재 장비 상태', 'Equipment Status'],
    ['이상/점검 필요', 'Issues / Check'],
    ['대기 중 (Idle)', 'Idle'],
    ['대기 중', 'Idle'],
    ['건 대여 중', ' borrowed'],
    ['구분:', 'Category:'],
    ['특성조건:', 'Properties:'],
    ['위험물', 'Hazardous'],
    ['비위험물', 'Non-Hazardous'],
    ['최신순', 'Newest First'],
    ['제품명순', 'By Name'],
    ['시약 목록 엑셀', 'Chemical List Excel'],
    ['특별관리물질 고지', 'Special Substance Notice'],
    ['특별관리물질 취급일지', 'Special Substance Log'],
    ['＋ 시약 등록', '＋ Add Reagent'],
    ['📝 취급일지 작성', '📝 Write Handling Log'],
    ['📝 이 시약 취급일지 작성', '📝 Log This Chemical'],
    ['📝 일지 작성', '📝 Write Log'],
    ['월간 특별관리물질 취급 통계', 'Monthly Controlled Substance Stats'],
    ['연간 누적 특별관리물질 현황', 'Annual Controlled Substance Overview'],
    ['특별관리물질 취급 장소 고지문 (산업안전보건기준에 관한 규칙 제439조·별표 12)', 'Controlled Substance Area Notice (OSHA Rules Art. 439 · Table 12)'],
    ['특별관리물질 취급일지 (산업안전보건법 제439조 법정 서식)', 'Controlled Substance Log (OSHA Art. 439 Official Form)'],
    ['N센터 86291호 연간 누적 취급 실적 및 시약별 잔여율 모니터링', 'N-Center Rm 86291 Annual Usage & Remaining Stock Monitoring'],
    ['유해', 'Hazard'],
    ['위험성', 'Risk'],
    ['일자별 취급 이력', 'Daily Usage History'],
    ['월별 취급 통계', 'Monthly Usage Stats'],
    ['연간 누적 통계', 'Annual Cumulative Stats'],
    ['◀ 이전달', '◀ Prev Month'],
    ['다음달 ▶', 'Next Month ▶'],
    ['오늘', 'Today'],
    ['초기 입고량:', 'Initial Qty:'],
    ['현재 잔여량:', 'Remaining Qty:'],
    ['이 시약 취급일지 작성', 'Write Log for This Chemical'],
    ['취급 물질 *', 'Substance *'],
    ['취급자 성명 *', 'Handler Name *'],
    ['취급 일시 *', 'Date & Time *'],
    ['금회 사용량 *', 'Amount Used *'],
    ['작업 내용 및 실험 목적 *', 'Purpose & Procedure *'],
    ['필수 안전 수칙 점검', 'Mandatory Safety Checklist'],
    ['환기설비', 'Ventilation'],
    ['흄후드 배기 정상 가동 및 풍속 확인', 'Fume hood exhaust & airflow verified'],
    ['방독마스크·보안경·내화학장갑 착용', 'Respirator, goggles & chemical gloves worn'],
    ['시약 용기 밀봉 및 누출 이상 없음', 'Container sealed with no leaks'],
    ['취급일지 등록', 'Submit Usage Log'],
    ['관계자 외 출입금지', 'Authorized Personnel Only'],
    ['발암성', 'Carcinogenic'],
    ['생식세포 변이원성', 'Germ Cell Mutagenicity'],
    ['생식독성', 'Reproductive Toxicity'],
    ['물질안전보건자료 (MSDS) 공식 요약 정보', 'Material Safety Data Sheet (MSDS) Summary'],
    ['제조사 공식 MSDS 16대 필수 항목 요약', 'Official Manufacturer 16-Section MSDS Summary'],
    ['MSDS 요약 인쇄', 'Print MSDS Summary'],
    ['법정 서식 인쇄', 'Print Official Form'],
    ['A4 고지문 인쇄', 'Print A4 Notice'],
    ['이강민 (책임)', 'Kangmin Lee (Lead)'],
    ['신현석', 'Hyunseok Shin'],
    ['취급일자', 'Date'],
    ['물질명', 'Substance'],
    ['사용량', 'Used'],
    ['재고량', 'Remaining'],
    ['작업내용', 'Task'],
    ['작업자', 'Handler'],
    ['착용한 보호구', 'PPE Worn'],
    ['연구실 비치 시약', 'Lab Chemicals'],
    ['시약 취급 이력 및 잔여량 추적', 'Chemical Usage History & Remaining Tracking'],
    ['좌우로 스크롤하여 상세 정보(MSDS, 수량, 잔량 등)를 확인하세요', 'Scroll horizontally for MSDS, Qty & Remaining details'],
    ['원자단위', 'Atomic-scale'],
    ['한국어', 'Korean'],
    ['전체 장비', 'All Equipment'],
    ['비품 대여 신청', 'Borrow Equipment'],
    ['대여자 이름 *', 'Borrower Name *'],
    ['대여자 이름', 'Borrower Name'],
    ['사용 목적 / 메모 (선택)', 'Purpose / Note (Optional)'],
    ['대여 가능', 'Available'],
    ['마감임박', 'Due Soon'],
    ['특별관리물질', 'Controlled Substance'],
    ['일반 시약', 'General Reagents'],
    ['전체 시약', 'All Chemicals'],
    ['특별관리', 'Controlled'],
    ['일반시약', 'General'],
    ['대여 내역이 없습니다.', 'No active loans found.'],
    ['모든 상태', 'All Statuses'],
    // --- HR-XRD 공지 · SOP · 폼 · 퀵종료 (분리 텍스트 노드 포함) ---
    ['⚠️ HR-XRD 사용 주의사항 (Notice & SOP)', '⚠️ HR-XRD Notice & SOP'],
    ['[관리자 공지]', '[Admin Notice]'],
    ['현재 장비 점검 또는 이상 이슈 발생 시 사용이 원활하지 않을 수 있습니다.', 'Equipment may currently be undergoing maintenance or troubleshooting.'],
    ['(XRD실/담당자)으로 먼저 확인 후 이용 바랍니다.', '(XRD Lab Manager) before beginning use.'],
    ['사용 종료 후: X-선 출력을 최저(', 'After use: set X-ray power to minimum ('],
    ['전원 차단 금지', 'do NOT power off main unit'],
    [')로 설정하고 각 축을 초기 위치(θ/2θ = ZERO 등)로 복귀시키세요.', ') and return all axes to initial positions (e.g. θ/2θ = ZERO).'],
    ['사용 종료 후 X-선 출력을 최저(20 kV / 10 mA)로 복귀하고 전원 차단 금지. 칠러 온도 20~24°C 확인 필수.', 'After use, return X-ray power to minimum (20 kV / 10 mA); do NOT turn off power. Verify chiller temp (20–24°C).'],
    ['⚡ 장비 사용 시작', '⚡ Start Use'],
    ['⚡ 측정 세션 시작', '⚡ Start Session'],
    ['📝 완료 일지 직접 작성', '📝 Write Full Log'],
    ['장비 사용 시작', 'Start Use'],
    ['사용 종료 · 일지 저장', 'End Use · Save Log'],
    ['사용일지 수정', 'Edit Logbook'],
    ['측정 세션 시작', 'Start Session'],
    ['완료 일지 작성 →', 'Write Full Log →'],
    ['완료 일지 직접 입력', 'Direct Full Logbook Entry'],
    ['← 시작 모드로 복귀', '← Back to Start Mode'],
    ['📝 사용일지 등록', '📝 Submit Logbook'],
    ['📝 로그북 등록', '📝 Submit Logbook'],
    ['✅ 측정 종료 및 일지 저장', '✅ End Use & Save Log'],
    ['💾 수정 사항 저장', '💾 Save Changes'],
    ['● 장비 사용 진행 중 (In progress)', '● Equipment In Use'],
    ['사용 종료 및 일지 작성', 'Finish & Log Use'],
    ['사용 취소', 'Cancel Use'],
    ['Duration (가동 시간):', 'Duration:'],
    ['자동 연동', 'Auto-linked'],
    ['* 상단의', '* Please review the'],
    ['을 꼭 확인해주세요.', 'above before use.'],
    ['예: 255236', 'e.g. 255236'],
    ['예: MoS2 박막 시료', 'e.g. MoS2 thin film sample'],
    ['예: φ-scan, in-plane 측정', 'e.g. φ-scan, in-plane measurement'],
    ['특이사항이나 이상 증상이 있다면 기록하세요 (선택)', 'Note any issues or anomalies (optional)'],
    ['▶ 사용 시작이 로그북에 기록되었습니다.', '▶ Session start recorded in logbook.'],
    ['직전 세팅·점검 자동 적용됨', 'Previous settings & SOP checks auto-applied'],
    ['· Optics(PB/BB)와 스캔 방식만 바꿔 저장하세요', '· Adjust only Optics (PB/BB) or Scan Axis and save'],
    ['· 바뀐 모드/옵션만 탭해서 바로 저장하세요', '· Tap only changed modes/options and save'],
    ['↺ 기본값 초기화', '↺ Reset Preset'],
    ['💡 이전 설정 자동 불러옴', '💡 Previous Settings Auto-Loaded'],
    ['· 고정 수치와 SOP 점검은 자동 유지됩니다.', '· Fixed readings & SOP checks are auto-kept.'],
    ['자주 바뀌는 항목만 선택해 저장', 'Select only changed items and save'],
    ['첫 기록 시 입력한 기본 설정·점검값은', 'Baseline readings & checks entered on your 1st run are'],
    ['되어, 다음부터는 자주 바꾸는 항목만 선택해 저장할 수 있습니다.', 'so next time you only update what changed and save.'],
    ['자동 저장', 'Auto-Saved'],
    ['선택 · 직접 추가', 'Select · Add New'],
    ['자주 변경', 'Frequently Changed'],
    ['수량 (개) *', 'Qty (pcs) *'],
    ['횟수 (회) *', 'Runs *'],
    ['📐 Scan Axis (스캔 축 · 복수 선택)', '📐 Scan Axis (Multi-select)'],
    ['기타 스캔 축 직접 입력 (예: XRR, GIXRD, RSM)', 'Custom scan axis (e.g. XRR, GIXRD, RSM)'],
    ['⚙️ 고정 수치 · SOP 점검 · 메모 ▾', '⚙️ Fixed Readings · SOP · Memo ▾'],
    ['⚙️ 고정 수치 · SOP 점검 수정 ▾', '⚙️ Edit Fixed Readings & SOP Checks ▾'],
    ['메모 / 특이사항 입력 ▾', 'Memo / Notes ▾'],
    ['Chiller 22→22°C · Vac 90→180mV · SOP 자동완료', 'Chiller & Vac saved · SOP Auto-Checked'],
    ['✅ 반복 SOP 점검 (자동 유지)', '✅ Routine SOP Checks (Auto-Kept)'],
    ['✅ SOP 안전 점검 (자동 유지 · 필요 시 해제)', '✅ SOP Safety Checklist (Auto-Kept · Uncheck if Needed)'],
    ['사용 중 최대 출력 설정 (45 kV / 200 mA)', 'Set Max Power While Using (45 kV / 200 mA)'],
    ['사용 후 초기 각도(ZERO) 복귀 확인', 'Verify Axes Returned to ZERO After Use'],
    ['사용 후 최저 출력(20 kV / 10 mA) 복귀 (시간외 필수)', 'Return to Low Power (20 kV / 10 mA) After Use (After-Hours Req.)'],
    ['사용 후 최저 출력(20 kV / 10 mA) 복귀 (해당 시)', 'Return to Low Power (20 kV / 10 mA) After Use (If Applicable)'],
    ['특이사항이 없으면 비워두세요', 'Leave blank if no issues'],
    ['✓ 선택값 그대로 저장 후 종료', '✓ Save Current Selection & Finish'],
    ['✓ 기본 설정 저장 후 사용 종료', '✓ Save Defaults & End Session'],
    ['⚙️ 양식 수정', '⚙️ Customize'],
    ['⚙️ 양식 맞춤 설정', '⚙️ Customize Form'],
    ['+ 모드 추가', '+ Add Mode'],
    ['새 모드 이름 입력 (예: Anneal 300C)', 'New mode name (e.g. Anneal 300C)'],
    ['새 모드 입력 (예: Anneal 300C)', 'New mode name (e.g. Anneal 300C)'],
    ['새 모드 입력 후 추가 (예: 532nm Map, Annealing)', 'Enter new mode (e.g. 532nm Map, Annealing)'],
    ['예: MoS2/hBN, SiO2 wafer (선택)', 'e.g. MoS2/hBN, SiO2 wafer (optional)'],
    ['e.g. WS2 monolayer on SiO2 (선택)', 'e.g. WS2 monolayer on SiO2 (optional)'],
    ['측정 상태 및 특이사항 입력', 'Measurement conditions or notes'],
    ['비고 / 특이사항 (Memo)', 'Notes / Issues (Memo)'],
    ['최근 시료:', 'Recent:'],
    ['최근:', 'Recent:'],
    // --- 워크스페이스 · 커스터마이저 · 상세모달 UI ---
    ['디지털 로그북 가동 중', 'Digital Logbook Active'],
    ['정상 운영 중', 'Operational'],
    ['점검 중', 'Under Maintenance'],
    ['전담 오퍼레이터 의뢰', 'Dedicated Operator Required'],
    ['전담자 의뢰 · 사용 기록', 'Operator Request · Usage Log'],
    ['전담/승인 사용자 전용', 'Approved Users Only'],
    ['공동지원 / LHe 확인', 'Joint Support / Check LHe'],
    ['점검 중 (사용제한)', 'Maintenance (Restricted)'],
    ['⏱️ 누적 가동 시간', '⏱️ Total Runtime'],
    ['📋 작성 완료 일지', '📋 Completed Logs'],
    ['⚡ 현재 상태', '⚡ Current Status'],
    ['🗓️ 예약 후 미작성', '🗓️ Unlogged Bookings'],
    ['📝 상세 일지 작성', '📝 Write Detailed Log'],
    ['📝 의뢰/사용 메모 작성', '📝 Request / Usage Note'],
    ['▶ 사용 시작', '▶ Start Use'],
    ['▶ 비로그인 사용 시작 · 소속 입력', '▶ Guest Start · Enter Affiliation'],
    ['💡 비로그인 상태에서도 이름과 소속을 입력하면 바로 사용할 수 있습니다. (로그인 시 자동 기입)', '💡 Guest users can start right after entering name & affiliation. (Auto-filled when logged in)'],
    ['로그인 시 회원정보의 이름·지도교수·소속이 자동 입력됩니다. (비로그인도 직접 입력하여 작성 가능)', 'Logged-in users auto-fill name, advisor & affiliation. (Guests can enter manually)'],
    ['소속 (연구실/기관) *', 'Affiliation (Lab / Org) *'],
    ['예: 에너지학과, 신소재공학과, 2DQH', 'e.g. Dept. of Energy, MSE, 2DQH'],
    ['2DQH 연구단 소속 여부', '2DQH Center Member'],
    ['예 (2DQH 연구단)', 'Yes (2DQH Center)'],
    ['아니오 (타 소속)', 'No (Other)'],
    ['교내 / 교외', 'Campus Type'],
    ['교내 (성균관대)', 'On-Campus (SKKU)'],
    ['교외 (외부기관)', 'External Organization'],
    ['에너지학과 여부', 'Dept. of Energy'],
    ['예 (에너지학과)', 'Yes (Dept. of Energy)'],
    ['에너지학과', 'Dept. of Energy'],
    ['아니오 (타학과/기타)', 'No (Other Dept)'],
    ['🧩 입력 방식:', '🧩 Input Mode:'],
    ['📊 측정 수치:', '📊 Readings:'],
    ['⚙️ 공정 옵션:', '⚙️ Process Options:'],
    ['✅ 안전 SOP:', '✅ Safety SOP:'],
    ['기본 추천 양식', 'Default Template'],
    ['내 맞춤 양식 적용중', 'Personal Custom Template Active'],
    ['연구실 공통 맞춤 양식', 'Lab Shared Template Active'],
    ['내 맞춤 양식', 'Personal Custom Template'],
    ['연구실 공통 양식(DB)', 'Lab Shared Template (DB)'],
    ['추천 기본 양식', 'Default Recommended Template'],
    ['입니다. 연구실 실정에 맞게 자유롭게 고쳐 쓰세요.', '— customize fields & units below for your lab.'],
    ['시료 수량 / 횟수 방식', 'Count Mode & Sample Label'],
    ['1. 수량 / 횟수 · 시료명 방식', '1. Count Mode & Sample Label'],
    ['🧪 시료 개수 (개)', '🧪 Sample Count (pcs)'],
    ['🔁 작업/측정 횟수 (회)', '🔁 Run / Cycle Count'],
    ['🚫 수량/횟수 입력 없음', '🚫 No Count Field'],
    ['매번 수량/횟수 1로 초기화 (권장)', 'Reset count to 1 each run (Recommended)'],
    ['시료/작업명 필수 입력', 'Require Sample/Task Name'],
    ['2. 자주 바꾸는 모드·스캔 버튼 (선택 버튼)', '2. Frequent Mode / Scan Buttons'],
    ['3. 추가 선택 옵션 그룹 (예: 렌즈 배율, 파장, 가스)', '3. Extra Option Groups (e.g. Lens, Wavelength, Gas)'],
    ['+ 그룹 추가', '+ Add Group'],
    ['4. 반복·고정 수치 항목 (안 쓰면 삭제 가능)', '4. Baseline / Fixed Readings (Optional)'],
    ['+ 수치 추가', '+ Add Reading'],
    ['5. 반복 SOP 점검 체크리스트', '5. Routine SOP Safety Checklist'],
    ['+ 점검 추가', '+ Add Check'],
    ['↺ 추천 기본값 복원', '↺ Reset to Default'],
    ['💾 내 화면에만 적용', '💾 Apply to My View'],
    ['💾 내 계정에 맞춤 저장', '💾 Save to My Account'],
    ['🌐 전체 연구원 공통 저장 (DB)', '🌐 Save Globally for Lab (DB)'],
    ['입력칸 이름 (예: 시료명, 공정 타겟)', 'Field label (e.g. Sample Name, Target)'],
    ['옵션명 (예: 대물렌즈)', 'Option group (e.g. Objective)'],
    ['선택지 (쉼표 구분: 10×, 50×, 100×)', 'Choices (comma-separated: 10×, 50×, 100×)'],
    ['항목명 (예: 온도)', 'Reading name (e.g. Temp)'],
    ['단위 (°C)', 'Unit (°C)'],
    ['기본값', 'Default'],
    ['점검 문구 (예: 사용 후 셔터 차단)', 'Check item (e.g. Close shutter after use)'],
    ['📝 상세 로그북 직접 작성', '📝 Write Detailed Logbook'],
    ['📝 의뢰/사용 메모 작성', '📝 Write Request / Memo'],
    ['🔄 새로고침', '🔄 Refresh'],
    ['저장 테이블:', 'Table:'],
    ['일시 / 구분', 'Date / Type'],
    ['사용자 / 지도교수', 'User / Advisor'],
    ['시료 / 공정목적', 'Sample / Purpose'],
    ['기본 사용 정보', 'Basic Usage Info'],
    ['기본 세션 정보', 'Basic Session Info'],
    ['⚙️ 주요 선택 옵션 (Options)', '⚙️ Key Options'],
    ['🧪 장비별 입력 항목 & 안전 점검 미리보기', '🧪 Per-Equipment Fields & Safety Checks Preview'],
    ['본인 사용일지 수정 모드', 'Self-Edit Usage Log Mode'],
    ['관리자 로그북 수정 모드', 'Admin Edit Log Mode'],
    ['시간·시료·측정 조건·메모를 수정 후 저장하세요', 'Edit time, sample, conditions, or memo and save'],
    ['일시·사용자·시료·측정 조건을 수정 후 저장하세요', 'Edit date/time, operator, sample, or conditions and save'],
    ['전체 연구장비 누적 사용 현황 요약', 'Summary of All Equipment Usage'],
    ['🔬 전체 연구장비 가동 현황 요약', '🔬 All Equipment Operations Summary'],
    ['연구장비별 운영 상태 및 사용 실적 (클릭하여 펼치기)', 'Equipment status & usage history (Click to expand)'],
    ['주간 가동 추이', 'Weekly Usage Trend'],
    ['월별 가동 실적', 'Monthly Performance'],
    ['연간 누적 실적', 'Annual Cumulative'],
    ['📊 장비별 가동률 및 소속별 사용 시간', '📊 Equipment Utilization & Affiliation Breakdown'],
    ['기준: 최근 4주 160h · 연간(1/1~) 2,000h · SESS 기준 이용료 자동 반영 (CSV 우선)', 'Basis: Last 4 weeks 160h · Annual (since Jan 1) 2,000h · Auto SESS fee rate (CSV takes priority)'],
    ['🪄 소속·지도교수 보완', '🪄 Fill Affiliation & Advisor'],
    ['📂 이용료 CSV 불러오기', '📂 Load Fee CSV'],
    ['📊 가동률 엑셀(.xlsx)', '📊 Utilization (.xlsx)'],
    ['📍 소속별 사용 비중:', '📍 Usage Share by Affiliation:'],
    ['주요 시료·공정:', 'Top Samples/Processes:'],
    ['사용 기록 없음', 'No records yet'],
    ['주요 사용 소속', 'Top Affiliation'],
    ['주요 사용자', 'Top Users'],
    ['참여 사용자', 'Active Users'],
    ['운영 상태', 'Status'],
    ['가동 비중', 'Share'],
    ['전체 장비 통합 집계', 'All Instruments Combined'],
    ['사용자, 소속, 장비, 시료 검색...', 'Search user, affiliation, instrument, sample...'],
    ['📥 사용 통계 CSV 다운로드', '📥 Export Usage CSV'],
    ['시료·공정 / 사용자', 'Samples & Processes / Users'],
    ['예약 내역 (사용일지 미작성)', 'Booking (Usage Log Pending)'],
    ['예약 내역 (일지 미작성)', 'Booking (Usage Log Pending)'],
    ['장비 상세 →', 'Open Instrument →'],
    ['보기 →', 'View →'],
    ['평균 사용 0분', 'Avg use 0 min'],
    ['기본 측정 설정', 'Standard Settings'],
    ['총 사용 건수', 'Total Uses'],
    ['사용 건수', 'Usage Count'],
    ['주간 사용', 'Weekly Uses'],
    ['월간 사용', 'Monthly Uses'],
    ['연간 사용', 'Yearly Uses'],
    ['시간외 사용 허가', 'After-Hours Access'],
    ['지정됨', 'Approved'],
    ['10~17시만', '10:00–17:00 Only'],
    ['항상 허용(관리자)', 'Always Allowed (Admin)'],
    ['측정 날짜', 'Date'],
    ['가동 시간(분)', 'Duration (min)'],
    ['소속 연구실', 'Affiliation'],
    ['지도교수', 'Advisor'],
    ['샘플 및 공정 정보', 'Sample & Process Info'],
    ['시료명 / 설명', 'Sample / Description'],
    ['시료명 / 공정 내용', 'Sample / Process Note'],
    ['샘플 수량', 'Sample Qty'],
    ['작업/측정 횟수', 'Run / Cycle Count'],
    ['🔬 측정 / 스캔 모드', '🔬 Measurement / Scan Mode'],
    ['이 장비의', 'Customize'],
    ['수량/횟수 단위 · 모드 버튼 · 고정 수치/SOP', 'Count Unit, Mode Buttons & Fixed SOP'],
    ['를 연구실에 맞게 직접 편집할 수 있습니다.', 'directly to match your lab workflow.'],
    ['아직', 'No records logged in'],
    ['에 등록된 사용 기록이 없습니다.', 'yet.'],
    ['[▶ 사용 시작]', '[▶ Start Use]'],
    ['[📝 상세 로그북 직접 작성]', '[📝 Write Detailed Logbook]'],
    ['으로 첫 기록을 남겨보세요.', 'above to record the first session.'],
    // --- 37개 장비 DB 공지 · 위치 · 담당자 · 스펙 · 카탈로그 ---
    ['연구장비 목록', 'Equipment Catalog'],
    ['예약 · 상세일지', 'Booking · Full Log'],
    ['예약 · 간편일지', 'Booking · Quick Log'],
    ['상세 사용일지', 'Full Logbook'],
    ['간편 사용일지', 'Quick Logbook'],
    ['전담자 의뢰', 'Operator Assisted'],
    ['상세일지', 'Full Logbook'],
    ['간편일지', 'Quick Logbook'],
    ['전담 의뢰', 'Operator Assisted'],
    ['일지 방식', 'Logbook Mode'],
    ['전체 방식', 'All Modes'],
    ['Tier 1 · 예약', 'Tier 1 · Booking'],
    ['Tier 1 · 로그북', 'Tier 1 · Logbook'],
    ['Tier 2 · 간이로그북', 'Tier 2 · Quick Log'],
    ['Tier 3 · 의뢰/안내', 'Tier 3 · Operator'],
    ['구조분석', 'Structural'],
    ['광학·표면', 'Optical & Surface'],
    ['광학·분광', 'Optical & Spec'],
    ['박막·증착', 'Deposition & Fab'],
    ['소자공정·패키징', 'Device & Packaging'],
    ['표면·전자구조', 'Surface & XPS'],
    ['표면·형상', 'Surface & SPM'],
    ['물성·전기', 'Electrical & Cryo'],
    ['HR-XRD (고분해능 X선 회절분석기)', 'HR-XRD (High-Resolution X-Ray Diffractometer)'],
    ['Cs-TEM (수차보정 투과전자현미경)', 'Cs-TEM (Aberration-Corrected TEM)'],
    ['TEM 2 (200 kV 투과전자현미경)', 'TEM 2 (200 kV Transmission Electron Microscope)'],
    ['P-XRD (분말 X선 회절분석기)', 'P-XRD (Powder X-Ray Diffractometer)'],
    ['AFM (원자간력현미경)', 'AFM (Atomic Force Microscope)'],
    ['OM (Zeiss 고정밀 광학현미경)', 'OM (Zeiss High-Precision Optical Microscope)'],
    ['UV-Vis (자외선-가시광선 분광광도계)', 'UV-Vis (UV-Visible Spectrophotometer)'],
    ['FT-IR (적외선 분광기)', 'FT-IR (Fourier-Transform Infrared Spectrometer)'],
    ['Vacuum FT-IR (진공 적외선 분광기)', 'Vacuum FT-IR Spectrometer'],
    ['RAMAN (라만 분광기)', 'RAMAN (Micro-Raman Spectrometer)'],
    ['Laser Raman (마이크로 라만 분광기)', 'Laser Raman (Micro-Raman Spectrometer)'],
    ['Witec Raman (공초점 라만 현미경)', 'Witec Raman (Confocal Raman Microscope)'],
    ['Ultra low Raman (초저주파 라만 분광기)', 'Ultra-Low Frequency Raman Spectrometer'],
    ['Portable laser (포터블 광학 레이저 셋업)', 'Portable Optical Laser Setup'],
    ['EL (전기발광 측정 시스템)', 'EL (Electroluminescence System)'],
    ['TRPL 2 (시간분해 광발광 분광기)', 'TRPL 2 (Time-Resolved PL Spectrometer)'],
    ['Femto 2 (펨토초 초고속 레이저 시스템)', 'Femto 2 (Femtosecond Ultrafast Laser System)'],
    ['TAS 2 (과도흡수 분광기)', 'TAS 2 (Transient Absorption Spectrometer)'],
    ['THz 1 (테라헤르츠 시간영역 분광기)', 'THz 1 (THz Time-Domain Spectrometer)'],
    ['THz 2 (테라헤르츠 분광/이미징 시스템)', 'THz 2 (THz Spectroscopy & Imaging System)'],
    ['XPS (X선 광전자 분광기)', 'XPS (X-Ray Photoelectron Spectrometer)'],
    ['Alpha-step (단차 측정기 / 프로파일러)', 'Alpha-Step (Stylus Surface Profiler)'],
    ['Park AFM (고분해능 원자간력현미경)', 'Park AFM (High-Resolution AFM)'],
    ['Seiko AFM (다기능 주사탐침현미경)', 'Seiko AFM (Multi-Mode SPM)'],
    ['STM (STheM 나노열·주사터널링현미경)', 'STM (SThM Scanning Thermal / Tunneling Microscope)'],
    ['STM (LT-STM 극저온 주사터널링현미경)', 'STM (LT-STM Low-Temperature STM)'],
    ['STM (VT-STM 가변온도 주사터널링현미경)', 'STM (VT-STM Variable-Temperature STM)'],
    ['Wire Bonder (초음파 와이어본더 / 나노와이어본더)', 'Wire Bonder (Ultrasonic Wedge / Ball Bonder)'],
    ['E-beam Evaporator (전자빔 진공 증착기)', 'E-beam Evaporator (Electron-Beam Vacuum Evaporator)'],
    ['E-beam Sputter (전자빔 스퍼터/증착기)', 'E-beam Evaporator / Sputter System'],
    ['Thermal ALD (원자층 박막 증착기)', 'Thermal ALD (Atomic Layer Deposition)'],
    ['ALD (원자층 증착기)', 'ALD (Atomic Layer Deposition)'],
    ['Multi-Cathode Sputter (다원 동시 스퍼터링 시스템)', 'Multi-Cathode Co-Sputtering System'],
    ['Co-sputter (동시 스퍼터링 시스템)', 'Co-Sputtering System'],
    ['UHV Sputter (초고진공 마그네트론 스퍼터)', 'UHV Sputter (Ultra-High Vacuum Magnetron Sputterer)'],
    ['UHV Sputter (초고진공 스퍼터링 시스템)', 'UHV Magnetron Sputtering System'],
    ['PLD (펄스 레이저 증착기)', 'PLD (Pulsed Laser Deposition)'],
    ['Organic thermal evaporator (유기/금속 열증착기)', 'Organic / Metal Thermal Evaporator'],
    ['6-probe (다중탐침 전기측정 스테이션)', '6-Probe Electrical Measurement Station'],
    ['Hall measurement (홀 효과 전하수송 측정기)', 'Hall Effect Transport Measurement System'],
    ['Probe station (반도체 프로브 스테이션)', 'Semiconductor Probe Station'],
    ['PPMS-9T (물성측정시스템 9 Tesla)', 'PPMS-9T (9T Physical Property Measurement System)'],
    ['PPMS-14T (초고자기장 물성측정시스템 14 Tesla)', 'PPMS-14T (14T Physical Property Measurement System)'],
    // --- 위치 · 담당자 · 연락처 ---
    ['N센터 C동 86491호', 'N-Center C-Bldg Rm 86491'],
    ['N센터 C동 86284호 (광분석실험실)', 'N-Center C-Bldg Rm 86284 (Optical Analysis Lab)'],
    ['N센터 C동 지하 86013호 (XRD실)', 'N-Center C-Bldg B1 Rm 86013 (XRD Lab)'],
    ['N센터 C동 지하 86012호 (무진동 전현실)', 'N-Center C-Bldg B1 Rm 86012 (TEM Lab)'],
    ['N센터 C동 86275호 (SPM 표면분석실)', 'N-Center C-Bldg Rm 86275 (SPM Lab)'],
    ['N센터 C동 86275호 (라만 분광분석실)', 'N-Center C-Bldg Rm 86275 (Raman Lab)'],
    ['N센터 C동 86275호 (적외선 분광분석실)', 'N-Center C-Bldg Rm 86275 (FT-IR Lab)'],
    ['N센터 C동 86275호 (표면분석실 / AQT 첨단기기센터)', 'N-Center C-Bldg Rm 86275 (XPS Lab / AQT)'],
    ['N센터 C동 86275호 (표면분석실)', 'N-Center C-Bldg Rm 86275 (Surface Lab)'],
    ['제1종합연구관 지하 81105호 (양자팹 클린룸)', 'Research Complex 1 B1 Rm 81105 (Quantum Fab Cleanroom)'],
    ['제1종합연구관 지하 81105호 (양자팹 클린룸 패키징실)', 'Research Complex 1 B1 Rm 81105 (Fab Packaging Room)'],
    ['제1종합연구관 지하 81105호 (양자팹 패키징실)', 'Research Complex 1 B1 Rm 81105 (Fab Packaging Room)'],
    ['제1종합연구관 클린룸', 'Research Complex 1 Cleanroom'],
    ['N센터 AQT 구조분석실', 'N-Center AQT Structural Analysis Lab'],
    ['N센터 AQT 전자현미경실', 'N-Center AQT Electron Microscopy Lab'],
    ['N센터 C동 광학실', 'N-Center C-Bldg Optics Lab'],
    ['N센터 C동 분광실', 'N-Center C-Bldg Spectroscopy Lab'],
    ['N센터 AQT 라만실', 'N-Center AQT Raman Lab'],
    ['N센터 AQT 초저주파 라만실', 'N-Center AQT Ultra-Low Raman Lab'],
    ['N센터 광학측정실', 'N-Center Optical Measurement Lab'],
    ['N센터 초고속분광실', 'N-Center Ultrafast Spectroscopy Lab'],
    ['N센터 테라헤르츠 분광실', 'N-Center THz Spectroscopy Lab'],
    ['N센터 표면형상실', 'N-Center Surface Profilometry Lab'],
    ['N센터 SPM실', 'N-Center SPM Lab'],
    ['N센터 극초고진공 STM실', 'N-Center UHV STM Lab'],
    ['N센터 극저온 STM실', 'N-Center LT-STM Lab'],
    ['N센터 물성·전기측정실', 'N-Center Electrical & Transport Lab'],
    ['N센터 저온물성실', 'N-Center Cryogenic Property Lab'],
    ['성균관대 양자기술첨단기기센터 (AQT)', 'SKKU Quantum Tech Center (AQT)'],
    ['이강민 연구원 / 신현석 교수님', 'Kangmin Lee / Prof. Hyunseok Shin'],
    ['031-299-6576 (XRD실)', '031-299-6576 (XRD Lab)'],
    ['031-299-6512 (AQT 행정실)', '031-299-6512 (AQT Office)'],
    ['031-299-6512 (AQT 행정실/분석지원)', '031-299-6512 (AQT Support)'],
    ['031-299-6512 (AQT 행정실/표면분석지원)', '031-299-6512 (AQT Surface Support)'],
    ['031-299-6512 (AQT 클린룸지원)', '031-299-6512 (AQT Cleanroom Support)'],
    ['AQT 전담 오퍼레이터', 'AQT Dedicated Operator'],
    ['AQT 구조분석 담당자', 'AQT Structural Lab Staff'],
    ['AQT TEM 담당자', 'AQT TEM Lab Staff'],
    ['2DQH / AQT 광학 담당자', '2DQH / AQT Optics Staff'],
    ['AQT 광학 담당자', 'AQT Optics Staff'],
    ['AQT 표면분석 담당자', 'AQT Surface Analysis Staff'],
    ['AQT STM 전담 담당자', 'AQT STM Staff'],
    ['AQT 박막증착 담당자', 'AQT Thin-Film Fab Staff'],
    ['AQT 물성측정 담당자', 'AQT Transport Lab Staff'],
    ['AQT 저온물성 전담자', 'AQT Cryogenic Lab Staff'],
    ['SESS TEM 전담 엔지니어 / AQT 첨단기기센터', 'SESS TEM Engineer / AQT Center'],
    ['SESS 표면분석 엔지니어 / AQT 첨단기기센터', 'SESS Surface Analysis Engineer / AQT'],
    ['SESS 광학분광 엔지니어 / AQT 첨단기기센터', 'SESS Optical Spectroscopy Engineer / AQT'],
    ['SESS 분광분석 엔지니어 / AQT 첨단기기센터', 'SESS Spectroscopy Engineer / AQT'],
    ['SESS 클린룸 박막공정 엔지니어 / AQT 첨단기기센터', 'SESS Cleanroom Thin-Film Engineer / AQT'],
    ['SESS 클린룸 공정 엔지니어 / AQT 첨단기기센터', 'SESS Cleanroom Process Engineer / AQT'],
    ['SESS 스퍼터 전담 엔지니어 / AQT 첨단기기센터', 'SESS Sputter Engineer / AQT'],
    ['SESS 초고진공 박막 오퍼레이터 / AQT 첨단기기센터', 'SESS UHV Film Operator / AQT'],
    ['SESS 소자공정 엔지니어 / AQT 첨단기기센터', 'SESS Device Fab Engineer / AQT'],
    ['🏛️ SESS 전담 오퍼레이터 지원 · 의뢰 안내', '🏛️ SESS Dedicated Operator & Service Guide'],
    ['🏛️ SESS 공식 장비 연동 · 이용 요금 안내', '🏛️ SESS-Linked Equipment & Fee Schedule'],
    ['담당 문의처:', 'Contact:'],
    ['· 세부 이용 기준은 담당자 또는 SESS 안내 페이지를 확인하세요.', '· Check with lab staff or the SESS portal for usage details.'],
    // --- 장비 스펙 & 37종 DB 공지 전문 ---
    ['9 kW 회전양극 Cu-Kα, PB/BB Dual-optical, In-plane 5축 고니오미터, 박막/단결정 정밀구조 분석', '9 kW Rotating Anode Cu-Kα, PB/BB Dual Optics, In-plane 5-Axis Goniometer for Thin Films & Single Crystals'],
    ['Vertex 70v 진공형 FT-IR (Bruker Optics, Germany)', 'Vertex 70v Vacuum FT-IR (Bruker Optics, Germany)'],
    ['< 2 hPa 고진공 광학 챔버, 4000~400 cm⁻¹, Diamond ATR / Transmission, 대기 수분·CO2 간섭 배제 고순도 분광', '< 2 hPa Vacuum Optics Chamber, 4000–400 cm⁻¹, Diamond ATR / Transmission (H₂O & CO₂ Interference-Free)'],
    ['532 nm / 633 nm / 785 nm 3파장 레이저, 100~4000 cm⁻¹, 초미세 고속 라만 2D/3D 이미징 매핑', '532/633/785 nm Triple-Laser, 100–4000 cm⁻¹, High-Speed 2D/3D Confocal Raman Imaging & Mapping'],
    ['Al/Au 와이어 웨지/볼 본딩 (0.7~2.0 mil), 초음파 파워 0~10 W, 접촉압력 10~150 gf, 마이크로/나노소자 전극 패키징', 'Al/Au Wire Wedge/Ball Bonding (0.7–2.0 mil), 0–10 W Ultrasonic Power, 10–150 gf Force for Micro/Nano Devices'],
    ['최대 8인치 웨이퍼 대응, 4 Source Line (Al₂O₃, HfO₂, TiO₂, ZnO 전구체), 초정밀 원자단위 절연막 증착', 'Up to 8-inch Wafer, 4 Precursor Lines (Al₂O₃, HfO₂, TiO₂, ZnO), Atomic-Scale Dielectric Thin Films'],
    ['Micro-focused Monochromated Al-Kα, 0.45 eV FWHM 분해능, Dual flood gun 전하중화, XPS/UPS/ARXPS/Depth profiling, 원자 백분율 및 화학 결합 상태 분석', 'Micro-focused Al-Kα (0.45 eV FWHM), Dual Flood Gun Neutralization, XPS/UPS/ARXPS/Depth Profiling'],
    ['80~300 kV Cold-FEG, Double Cs Corrector, Sub-0.05 nm 분해능, Dual SDD EDS, 원자단위 격자·화학분석', '80–300 kV Cold-FEG, Double Cs Corrector, <0.05 nm Resolution, Dual SDD EDS Atomic/Chemical Analysis'],
    ['PeakForce QNM, ScanAsyst, Contact/Tapping Mode, 90×90 ㎛ 스캐너, 원자 스케일 표면 토포그래피 및 물성', 'PeakForce QNM, ScanAsyst, Contact/Tapping, 90×90 μm Scanner for Atomic-Scale Topography & Properties'],
    ['6-Pocket 전자빔 건, 로드락 고진공 챔버 (<2×10⁻⁶ Torr), 고순도 금속(Ti, Au, Cr, Ni, Pt) 정밀 박막 증착', '6-Pocket E-Beam Gun, Loadlock HV (<2×10⁻⁶ Torr) for High-Purity Metal Deposition (Ti, Au, Cr, Ni, Pt)'],
    ['3-Cathode Gun (DC 1.5 kW 2기, RF 600 W 1기), Ar/O₂/N₂ MFCs, 기판 가열/회전, 다성분계 합금·화합물 박막', '3-Cathode Gun (2× DC 1.5 kW, 1× RF 600 W), Ar/O₂/N₂ MFCs, Heated/Rotating Stage for Alloy & Compound Films'],
    ['기저진공 < 5.0×10⁻⁸ Torr, Cryopump (<15K), 로드락 이송계, 초고순도 양자소재/자성 2D 박막 전용', 'Base Vacuum <5×10⁻⁸ Torr, Cryopump (<15 K), Loadlock Transfer for Ultra-Pure Quantum & 2D Magnetic Films'],
    ['분말/박막 시료 홀더 오염 및 X-선 차폐 도어 인터록을 확인한 뒤 스캔하세요.', 'Verify powder/thin-film holder cleanliness and X-ray shielding door interlock before scanning.'],
    ['Cs-TEM은 전담 오퍼레이터 측정지원 장비입니다. SESS 예약 및 시편 그리드 사전 협의 필수.', 'Cs-TEM is operator-assisted. SESS booking and prior TEM grid consultation are required.'],
    ['액체질소 콜드트랩 충전 및 200 kV 컬럼 진공도(<4×10⁻⁵ Pa) 확인 후 사용하세요.', 'Fill LN₂ cold trap and verify 200 kV column vacuum (<4×10⁻⁵ Pa) before operation.'],
    ['고배율 대물렌즈(50×/100×) 전환 시 시료 충돌 주의. 사용 후 광원 밝기 최소화 및 더스트 커버 덮기.', 'Avoid objective collision when switching to 50×/100×. Dim light and cover microscope after use.'],
    ['측정 전 램프 예열(15분) 및 Baseline/Dark 보정을 먼저 수행하세요.', 'Allow 15 min lamp warm-up and perform Baseline/Dark calibration prior to measurement.'],
    ['ATR 크리스탈은 IPA로만 부드럽게 세척하며, 측정 전 Background 스캔 및 진공/퍼지 상태를 확인하세요.', 'Clean ATR crystal gently with IPA only; run Background scan and verify vacuum/purge before use.'],
    ['레이저 안전 고글 착용 필수! 520.7 cm⁻¹ Si 피크 교정 후 사용하고 종료 시 레이저 셔터를 반드시 차단하세요.', 'Wear laser safety goggles! Calibrate at 520.7 cm⁻¹ Si peak and close laser shutter after use.'],
    ['공초점 매핑 시 레이저 파워 과다로 2D 시료가 손상되지 않도록 ND 필터를 먼저 확인하세요.', 'Check ND filters before confocal mapping to prevent laser damage to 2D samples.'],
    ['Ultra-low frequency 노치 필터 정렬이 민감하므로 광학 부품 임의 조정을 금지합니다.', 'Do not adjust optics arbitrarily; ultra-low frequency notch filters are alignment-sensitive.'],
    ['Class 3B/4 레이저 반사광 차단 커튼 및 보호안경 착용 후 가동하세요.', 'Close safety curtains and wear protective eyewear before operating Class 3B/4 lasers.'],
    ['현재 점검 중입니다. 사용 가능 여부와 일정은 담당자에게 사전 문의하세요.', 'Currently under maintenance. Contact staff in advance regarding availability.'],
    ['펄스 레이저 반복률 및 TCSPC 검출기 카운트율(과포화 주의)을 확인하며 측정하세요.', 'Monitor pulsed laser repetition rate and TCSPC detector count rate to prevent saturation.'],
    ['펨토초 레이저 빔라인 경로 내 이물질/손 접근 금지. 셔터 및 칠러 상태 확인 필수.', 'Keep clear of femtosecond beam path. Verify shutter interlock and chiller status.'],
    ['Pump-Probe 지연 스테이지 원점 및 백색광 연속 스펙트럼 안정성을 확인하세요.', 'Verify delay stage home position and white-light continuum stability before measurement.'],
    ['THz 경로 내 수분 흡수 방지를 위해 드라이에어/질소 퍼지 습도를 확인하세요.', 'Verify dry-air/N₂ purge humidity along THz beam path to minimize water absorption.'],
    ['THz 이미징 스캔 전 이미터 바이어스 및 락인 앰프 위상을 점검하세요.', 'Check emitter bias and lock-in amplifier phase prior to THz imaging scan.'],
    ['초고진공(<5×10⁻¹⁰ mbar) 인터록, 시료 홀더 접지 및 듀얼 플러드 건 상태를 반드시 점검하세요.', 'Verify UHV interlock (<5×10⁻¹⁰ mbar), sample holder ground, and dual flood gun status.'],
    ['캔틸레버 팁 체결 후 Laser Sum 확인 및 공진 주파수 튜닝 필수. 사용 후 Z-스테이지를 안전 높이로 복귀(Park)하세요.', 'Verify Laser Sum and tune cantilever resonance before scanning; park Z-stage safely afterward.'],
    ['스타일러스 접촉 하중(mg)이 시료 박막을 손상시키지 않는지 확인하고 측정 후 팁을 상승 위치로 두세요.', 'Verify stylus force (mg) will not damage film; raise stylus position after scan.'],
    ['비접촉 스캔 시 Setpoint·Gain 안정화 후 Approach하고 사용 후 헤드 커버를 닫아주세요.', 'Stabilize setpoint/gain before approach and close head cover after use.'],
    ['KPFM/EFM 전도성 팁 사용 시 전기적 과전압 인가에 주의하세요.', 'Avoid applying excessive bias when using conductive KPFM/EFM probes.'],
    ['UHV 시료 이송 및 나노탐침 접근 전 진동 제진대 상태와 전담자 입회 여부를 확인하세요.', 'Confirm vibration isolator status and operator presence before UHV transfer or tip approach.'],
    ['저온 크라이오스탯 헬륨/질소 잔량 및 UHV 진공 인터록 확인 후 운영합니다.', 'Verify LHe/LN₂ cryostat level and UHV interlock before operation.'],
    ['가변 온도 스캔 시 열드리프트 안정화 및 탐침 Crash 방지 규정을 준수하세요.', 'Allow thermal drift stabilization and follow tip-crash prevention rules during VT scans.'],
    ['와이어 피딩/웨지 팁 정렬 확인 후 더미 패드에 테스트 본딩을 수행하고 스테이지 히터를 꺼두세요.', 'Check wire feed & wedge alignment on dummy pad; turn off stage heater after bonding.'],
    ['냉각수 유량 및 로드락 고진공(<2×10⁻⁶ Torr) 확인 필수. 종료 후 충분히 냉각한 뒤 벤트/이송하세요.', 'Verify cooling water flow & loadlock vacuum (<2×10⁻⁶ Torr); cool fully before venting/unloading.'],
    ['전구체 가열 온도 및 배기 스크러버 정상 가동을 확인하고 공정 종료 후 N₂ 퍼지를 완료하세요.', 'Check precursor heating & scrubber status; perform N₂ purge after deposition.'],
    ['RF 반사 전력(<2W) 임피던스 매칭 및 기판 회전 확인. 공정 후 타겟 냉각 시간을 준수하세요.', 'Confirm RF reflected power (<2W) matching and substrate rotation; allow target cool-down after run.'],
    ['엑시머 레이저 고글 착용 및 O₂ 분압/히터 승온 속도 규정을 확인하세요.', 'Wear excimer laser goggles and verify O₂ partial pressure & heater ramp rate limits.'],
    ['유기물 크루시블 오염 교차 방지 및 QCM 크리스탈 수명 잔량을 확인하세요.', 'Avoid crucible cross-contamination and check remaining QCM crystal lifetime.'],
    ['UHV 초고진공(<5×10⁻⁸ Torr) 유지 및 크라이오 펌프(<15K) 관리 장비로 오퍼레이터와 일정 조율 필수.', 'UHV (<5×10⁻⁸ Torr) & cryopump (<15 K) maintained; coordinate schedule with operator.'],
    ['미세 탐침 바늘 휨 주의! 컨택 시 Z축을 미세 이송하며 측정 후 프로브를 상승시키세요.', 'Avoid bending fine probe tips; step Z-axis gently and lift probes after measurement.'],
    ['Van der Pauw 4단자 I-V 오믹 컨택 확인 후 자기장 인가를 진행하세요.', 'Verify 4-point Van der Pauw ohmic I-V contact before applying magnetic field.'],
    ['고전압/고전류 컴플라이언스 한계를 설정해 소자 절연파괴를 방지하세요.', 'Set voltage/current compliance limits to avoid device dielectric breakdown.'],
    ['초전도 자석(9T) Quench 방지 및 액체헬륨(LHe) 잔량 확인 필수. 퍽(Puck) 장착 전 오퍼레이터 확인 바랍니다.', 'Check LHe level & magnet quench limits (9T); consult operator before loading sample puck.'],
    ['초전도 자석(14T) 고자기장 측정 및 극저온 퍽 체결 전 담당 엔지니어 협의 필수.', 'Consult engineer before 14T high-field runs or cryogenic puck installation.'],
    // --- 장비 스키마 항목(수치/옵션/체크) & 기타 모듈 UI ---
    ['조명 밝기 (Light Intensity)', 'Light Intensity'],
    ['사용 대물렌즈 배율', 'Objective Lens'],
    ['관찰 모드', 'Contrast Mode'],
    ['고배율 대물렌즈 시료 충돌 없음 확인 (Objective Clear)', 'No high-mag objective collision (Objective Clear)'],
    ['사용 종료 후 광원 OFF 및 더스트 커버 닫기 (Cover Closed)', 'Light turned off & dust cover closed (Cover Closed)'],
    ['시작 파장 (Start λ)', 'Start Wavelength (λ)'],
    ['종료 파장 (End λ)', 'End Wavelength (λ)'],
    ['측정 모드', 'Measurement Mode'],
    ['Baseline / Dark 참조 보정 완료 (Baseline OK)', 'Baseline / Dark reference calibrated (Baseline OK)'],
    ['큐벳/시료 챔버 오염 제거 및 덮개 닫음 (Chamber Clean)', 'Cuvette/chamber cleaned & cover closed (Chamber Clean)'],
    ['초음파 파워 (Ultrasonic Power)', 'Ultrasonic Power'],
    ['본딩 가압력 (Bonding Force)', 'Bonding Force'],
    ['스테이지 히터 온도 (Stage Temp)', 'Stage Temp'],
    ['와이어 재질 규격', 'Wire Spec'],
    ['본딩 모드', 'Bonding Mode'],
    ['분석실 기본 진공도', 'Main Chamber Base Vacuum'],
    ['칠러 냉각수 온도', 'Chiller Cooling Temp'],
    ['X선 소스 파워', 'X-Ray Source Power'],
    ['통과 에너지 (Pass Energy)', 'Pass Energy'],
    ['X선 빔 스팟 크기', 'X-Ray Spot Size'],
    ['분석 모드 (Analyzer Mode)', 'Analyzer Mode'],
    ['최저 목표 온도', 'Min Target Temp'],
    ['최대 자기장', 'Max Magnetic Field'],
    ['측정 퍽/옵션', 'Measurement Puck / Option'],
    ['N₂ purge gas flow confirmed (퍼지 가스 흐름 확인)', 'N₂ purge gas flow confirmed'],
    ['Background reference scanned (백그라운드 측정)', 'Background reference scanned'],
    ['ATR crystal cleaned with IPA (크리스탈 세척)', 'ATR crystal cleaned with IPA'],
    ['520.7 cm⁻¹ Si calibration verified (Si 피크 교정)', '520.7 cm⁻¹ Si calibration verified'],
    ['Laser safety shutter closed (안전 셔터 차단)', 'Laser safety shutter closed'],
    ['Precursor heating stabilized (전구체 가열 안정화)', 'Precursor heating stabilized'],
    ['Exhaust pump & scrubber verified (배기 스크러버 점검)', 'Exhaust pump & scrubber verified'],
    ['Post-process N₂ purge completed (종료 후 질소 퍼지)', 'Post-process N₂ purge completed'],
    ['와이어 피딩 및 텐션 상태 정상 확인 (Wire Feed OK)', 'Wire feed & tension verified (Wire Feed OK)'],
    ['웨지 본딩 팁 상태 및 광학 현미경 정렬 정상 (Tip Clean & Aligned)', 'Wedge tip clean & microscope aligned (Tip Clean & Aligned)'],
    ['테스트 패드 본딩 및 접촉 저항 검증 완료 (Bonding Check OK)', 'Test pad bond & contact check passed (Bonding Check OK)'],
    ['진공 인터록 및 진입 게이트 밸브 확인 (Vacuum Interlock OK)', 'Vacuum interlock & gate valve verified (Vacuum Interlock OK)'],
    ['전하 중화 듀얼 플러드 건(Dual Flood Gun) 작동 확인', 'Charge-neutralizer dual flood gun verified'],
    ['시료 홀더 접지 및 전기적 도통 상태 검증 (Ground OK)', 'Sample holder grounded & verified (Ground OK)'],
    ['액체헬륨(LHe) 잔량 및 14T 자석 인터록 확인 (LHe & Magnet OK)', 'LHe level & 14T magnet interlock verified (LHe & Magnet OK)'],
    ['종료 후 자기장 0T(Persistent 해제) 및 300K Vent 확인', 'Post-run 0T persistent reset & 300K vent verified'],
    // --- 포털 · 메일 · 비품 · 소모품 · 시약 · 도움말 ---
    ['장비명, 코드, 모델, 위치, 규격 검색', 'Search equipment name, code, model, location, or spec'],
    ['장비명, 코드, 모델, 위치, 규격 검색...', 'Search equipment, code, model, location, spec...'],
    ['📝 장비 사용 기록 작성', '📝 Write Equipment Usage Log'],
    ['✓ 사용 기록 저장', '✓ Save Usage Log'],
    ['📖 장비 로그북', '📖 Equipment Logbook'],
    ['장비 본체 부착용 QR 라벨', 'Instrument Body QR Label'],
    ['💾 이미지 저장', '💾 Save Image'],
    ['시약장 부착용 취급일지 QR', 'Chemical Cabinet Log QR'],
    ['비품 대여 직통 QR 라벨', 'Equipment Loan Direct QR'],
    ['보내기', 'Send'],
    ['⚡ 양식 항목 입력창 접기', '⚡ Collapse Auto-Fill Fields'],
    ['발신:', 'From:'],
    ['받는사람', 'To'],
    ['참조', 'CC'],
    ['제목', 'Subject'],
    ['중요', 'Priority'],
    ['⚡ 양식 자동입력 항목 (수정 시 아래 메일 제목·본문이 즉시 자동 완성됩니다)', '⚡ Auto-Fill Fields (Editing updates email subject & body below)'],
    ['📎 파일첨부', '📎 Attach File'],
    ['🖼️ 본문에 사진 넣기', '🖼️ Insert Image'],
    ['이차원양자헤테로구조체연구단(2DQH) / 기술원', 'IBS Center for 2D Quantum Heterostructures (2DQH)'],
    ['🌙 다크 / ☀️ 라이트', '🌙 Dark / ☀️ Light'],
    ['🌙 다크 사용 중 (전환)', '🌙 Dark Mode (Switch)'],
    ['☀️ 라이트 사용 중 (전환)', '☀️ Light Mode (Switch)'],
    ['이름 또는 이메일 입력 후 Enter', 'Type name or email & press Enter'],
    ['👤 회원정보 수정', '👤 Edit Profile'],
    ['클릭하여 회원정보 수정', 'Click to edit profile'],
    ['회원정보 수정', 'Edit Profile'],
    ['관리자 회원정보', 'Admin Profile'],
    ['본인 확인을 위해 현재 비밀번호를 입력해주세요.', 'Enter your current password to verify your identity.'],
    ['현재 비밀번호 확인 *', 'Current Password *'],
    ['현재 비밀번호를 입력하세요', 'Enter current password'],
    ['성명 *', 'Name *'],
    ['성명 입력', 'Enter your name'],
    ['지도교수 *', 'Advisor *'],
    ['지도교수 성함', 'Advisor name'],
    ['소속 부서 *', 'Affiliation *'],
    ['소속 부서/연구실', 'Lab / Department'],
    ['새 비밀번호 (변경할 경우에만 입력)', 'New Password (optional)'],
    ['변경할 경우에만 입력하세요', 'Leave blank to keep current password'],
    ['수정 내용 저장', 'Save Changes'],
    ['회원가입', 'Sign Up'],
    ['아이디 *', 'Username *'],
    ['예: kmlee', 'e.g. kmlee'],
    ['비밀번호 *', 'Password *'],
    ['비밀번호 입력', 'Enter password'],
    ['예: 2DQH, 에너지학과', 'e.g. 2DQH, Dept. of Energy'],
    ['아이디 또는 이메일 *', 'Username or Email *'],
    ['아이디 또는 이메일 입력', 'Enter username or email'],
    ['비밀번호 찾기', 'Forgot Password'],
    ['이미 계정이 있으신가요?', 'Already have an account?'],
    ['아직 계정이 없으신가요?', "Don't have an account?"],
    ['행정원 클릭 또는 이름/이메일 입력 후 Enter', 'Click admin staff or type name/email & press Enter'],
    ['이름 또는 이메일 입력 (우상인, 김덕수, 박현웅 등 자동완성)', 'Enter name or email (auto-suggest)'],
    ['메일 제목을 입력하세요', 'Enter email subject'],
    ['비품명, 대여자 검색...', 'Search item or borrower...'],
    ['이미 등록된 비품입니다.', 'This item is already registered.'],
    ['현재 대여자', 'Current Borrower'],
    ['품명, 이니셜(m=멀티미터), 위치 검색...', 'Search item, initial, or location...'],
    ['⭐ 자주찾는 소모품', '⭐ Frequent Consumables'],
    ['자주 찾는 소모품', 'Frequent Consumables'],
    ['연구실 핵심 일상 소모품', 'Essential Daily Lab Supplies'],
    ['일반소모품', 'General Consumables'],
    ['상세 위치 미등록', 'Sub-location not set'],
    ['수량:', 'Qty:'],
    ['24시간 연장', 'Extend 24h'],
    ['(지금 반납하거나 24시간 연장해 주세요)', '(Return now or extend by 24 hours)'],
    ['(계속 사용하시려면 24시간 연장해 주세요)', '(Extend by 24 hours to continue using)'],
    ['(반납 24시간 전부터 연장 가능)', '(Can extend within 24 hours of due time)'],
    ['반납 기한:', 'Due:'],
    ['현재 대여 가능한 비품이 없습니다', 'No equipment currently available'],
    ['선택한 분류에 현재 대여 가능한 비품이 없습니다', 'No available equipment in this category'],
    ['찾으시는 소모품이 없거나 보관 위치가 아직 등록되지 않았나요?', 'Cannot find the consumable or is its storage location not registered yet?'],
    ['⚠️ 부속품·배터리 보충', '⚠️ Parts / Battery'],
    ['🚨 고장·파손 점검', '🚨 Check Fault'],
    ['부속품·배터리 보충 필요', 'Needs parts or battery'],
    ['고장·파손 점검 필요', 'Needs damage/fault check'],
    ['삭제된 비품', 'Removed Item'],
    ['예: 라텍스/니트릴 글러브 (M), 킴와이프스', 'e.g. Latex/Nitrile Gloves (M), Kimwipes'],
    ['예: 클린룸 입구, 장비실, 화학실험실', 'e.g. Cleanroom Entrance, Equipment Room, Chem Lab'],
    ['예: 소모품 보관 캐비닛 2층, 공용 공구함 서랍 1단', 'e.g. Supply Cabinet 2F, Shared Toolbox Drawer 1'],
    ['예: 파우더프리 100매, 개봉 후 밀봉 보관', 'e.g. Powder-free 100 sheets, seal after opening'],
    ['소모품명, 규격, 보관 위치(선반·캐비닛) 검색...', 'Search consumable, spec, or location (shelf/cabinet)...'],
    ['소모품명, 모델명, 제조사, 위치 검색...', 'Search consumable, model, mfr, location...'],
    ['📊 표', '📊 Table'],
    ['⚠️ D (유해위험)', '⚠️ D (Hazardous)'],
    ['🔥 F (인화성)', '🔥 F (Flammable)'],
    ['🧪 일반시약', '🧪 General'],
    ['📋 MSDS 요약', '📋 MSDS Summary'],
    ['안전확인', 'Safety Verified'],
    ['⚗️ 특별관리물질 (산안법 제439조)', '⚗️ Controlled Substance (OSHA Art. 439)'],
    ['⭐ 특별관리물질 (산안법 제439조)', '⭐ Controlled Substance (OSHA Art. 439)'],
    ['🧪 화학물질·시약 등록', '🧪 Add Chemical / Reagent'],
    ['품명 (공식명칭) *', 'Official Chemical Name *'],
    ['한글명', 'Korean Name'],
    ['CAS 번호 *', 'CAS No. *'],
    ['(PubChem 자동조회)', '(Auto-fetched via PubChem)'],
    ['관리번호/코드', 'Code / Asset ID'],
    ['잔량 (숫자) *', 'Remaining Qty *'],
    ['단위 *', 'Unit *'],
    ['입고일자', 'Received Date'],
    ['유효기간 (만료일)', 'Expiration Date'],
    ['⚖️ 법정 분류 및 유해성 구분', '⚖️ Regulatory & Hazard Classification'],
    ['변이원성', 'Mutagenicity'],
    ['위험물 구분', 'Hazard Class'],
    ['D (독성/부식성 위험물)', 'D (Toxic / Corrosive Hazard)'],
    ['F (인화성 액체/고체)', 'F (Flammable Liquid / Solid)'],
    ['등록 완료', 'Submit Entry'],
    ['전기·전자', 'Electronics'],
    ['안전용품', 'Safety Gear'],
    ['연구장비', 'Equipment'],
    ['완료', 'Done'],
    ['저장됨', 'Saved'],
    ['사용자', 'User'],
    ['상단', 'Use'],
    ['또는', 'or'],
    ['작업', 'Actions'],
    ['💡 현재', '💡 Currently using'],
    ['⚠️ 긴급 공지 / Notice', '⚠️ Urgent Notice'],
    ['Memo / Issue (특이사항)', 'Memo / Issue'],
    ['2DQH (연구단 소속/교내/에너지학과)', '2DQH (Center / SKKU / Dept. of Energy)'],
    ['구조·전자현미경', 'Structural & EM'],
    ['광학·분광 분석', 'Optical & Spectroscopy'],
    ['표면·SPM / XPS', 'Surface · SPM & XPS'],
    ['박막증착·소자공정', 'Deposition & Fabrication'],
    ['물성·전기 측정', 'Electrical & Cryogenic'],
    ['PPMS-14T (초고자기장 물성측정시스템 14 Tesla)', 'PPMS-14T (14T Physical Property Measurement System)'],
    ['SOP 안전 점검 (자동 유지 · 필요 시 해제)', 'SOP Safety Checks (Auto-Kept · Uncheck if Needed)'],
    ['Ultrasonic Wedge (웨지 본딩)', 'Ultrasonic Wedge'],
    ['Thermosonic Ball (볼 본딩)', 'Thermosonic Ball'],
    ['비품명, 분류(공구·측정공구), 보관 위치 검색...', 'Search item, category (tools/meters), or location...'],
    ['비품명, 이니셜(m=멀티미터), 위치 검색...', 'Search item name, initial, or location...'],
    ['종 (글러브·와이퍼·테이프 등 보관 위치 안내)', 'items (gloves, wipers, tape, etc. locations)'],
    ['종 (글러브·와이퍼·테이프 등 위치 안내)', 'items (gloves, wipers, tape, etc. locations)'],
    ['소모품명, 모델명, 제조사, 보관위치 검색...', 'Search consumable, model, manufacturer, storage...'],
    ['아직', 'No logs recorded in'],
    ['에 등록된 사용 기록이 없습니다.', 'yet.'],
    ['으로 첫 기록을 남겨보세요.', 'above to record the first session.'],
    ['N-Center Rm 86291 연구실 안전관리 재고 등록 및 수정', 'Add / Edit Chemical Safety Inventory (N-Center Rm 86291)'],
    ['제품명 (공식명칭) *', 'Official Product Name *'],
    ['재고량 (숫자) *', 'Stock Qty *'],
    ['제품명 (예: Benzene, Sulfuric acid)', 'Product Name (e.g. Benzene, Sulfuric acid)'],
    ['CAS No. (예: 71-43-2)', 'CAS No. (e.g. 71-43-2)'],
    ['CAT No. (예: 258105)', 'CAT No. (e.g. 258105)'],
    ['제조사 (Sigma, Thermo 등)', 'Manufacturer (Sigma, Thermo, etc.)'],
    ['작업자 성명 입력', 'Enter handler name'],
    ['작업 목적 구체적 기재', 'Describe experimental purpose in detail'],
    ['예: Sulfuric acid(ACS reagent, 95.0-98.0%)', 'e.g. Sulfuric acid (ACS reagent, 95.0-98.0%)'],
    ['예: 황산', 'e.g. Sulfuric acid'],
    ['예: Sigma-Aldrich, Thermo Fisher', 'e.g. Sigma-Aldrich, Thermo Fisher'],
    ['예: 7664-93-9', 'e.g. 7664-93-9'],
    ['예: 258105', 'e.g. 258105'],
    ['예: P-01', 'e.g. P-01'],
    ['예: 500mL (1병)', 'e.g. 500mL (1 bottle)'],
    ['예: N-Center Rm 86291 산시약장 A-01', 'e.g. N-Center Rm 86291 Acid Cabinet A-01'],
    ['예: 이강민', 'e.g. Kangmin Lee'],
    ['첨단 연구장비 전자로그북 운용부터 특별관리물질 취급대장, 비품 대여 시스템까지 완벽 가이드', 'Complete guide to 2DQH Equipment Logbooks, Controlled Substances & Lab Asset Loans'],
    ['연구원 / 일반 사용자 가이드', 'Researcher / General User Guide'],
    ['관리자 모드 활성화됨 (최고 권한)', 'Admin Mode Active (Full Privileges)'],
    ['모든 세션 데이터 삭제, 연구실 안전 점검 대비 법정 서식 및 데이터 엑셀 출력, 고지문 PDF 생성, 장비별 전용 테이블을 직접 확인하고 관리할 수 있습니다.', 'Manage sessions, export safety compliance forms/Excel logs, print A4 notices, and inspect per-equipment tables.'],
    ['1. 장비 사용 기록 및 취급일지 데이터 정정·삭제', '1. Correct & Delete Equipment Logs and Chemical Records'],
    ['장비 가동 세션 삭제', 'Delete Equipment Session'],
    [': 장비 상세 페이지의 최근 가동 기록 또는 가동 피드에서 행 우측의', ': Click the row action on the equipment detail history or feed to'],
    ['버튼을 누르면 해당 장비의 Supabase 전용 테이블(', 'permanently delete from that instrument\'s Supabase table ('],
    ['등)에서 즉시 영구 삭제됩니다.', 'etc.).'],
    [': 관리대장 테이블 우측의', ': Click the row button on the ledger table'],
    ['버튼으로 잘못 입력된 수불 내역을 정정할 수 있습니다.', 'to edit or correct misentered records.'],
    ['2. 연구실 안전 점검 대비 법정 서식 및 엑셀 출력', '2. Export Compliance Forms & Excel for Lab Safety Audits'],
    ['특별관리물질 고지문 추출', 'Generate Controlled Substance Notice'],
    [': 재고 목록에서 원하는 물질을 체크박스로 선택 후', ': Check target chemicals in the inventory list and click'],
    ['를 누르면 법정 고지문(관계자 외 출입금지)이 자동 생성되어 즉시 A4 인쇄/PDF 저장이 가능합니다.', 'to auto-generate printable statutory A4 notices (Authorized Personnel Only).'],
    ['산업안전보건법 제439조 특별관리물질 취급일지 서식', 'OSHA Art. 439 Controlled Substance Log Format'],
    ['를 눌러 N-Center Rm 86291 연구실 공인 서식의 엑셀 CSV를 즉시 내려받습니다.', 'to download official compliance Excel CSV records for N-Center Rm 86291.'],
    ['3. 장비별 독립 데이터베이스 테이블 관리 가이드', '3. Per-Equipment Dedicated Database Tables Guide'],
    ['장비별 독립 테이블 (Table Editor)', 'Dedicated Instrument Tables (Table Editor)'],
    [': Supabase 콘솔에서', ': Open dedicated tables in Supabase Console'],
    ['등을 스프레드시트처럼 열어 대량 데이터를 직접 수정하거나 필터링할 수 있습니다.', 'like a spreadsheet to inspect, filter, or bulk-edit records.'],
    ['통합 뷰 (view_equipment_sessions)', 'Unified View (view_equipment_logs_unified / sessions)'],
    [': 개별 테이블의 모든 데이터가 자동으로', ': All individual instrument tables are'],
    ['가상 뷰로 실시간 집계되어 웹앱 화면에 고속 렌더링됩니다.', 'aggregated in real time for fast dashboard rendering.'],
    ['연구실 비치 시약', 'Lab Chemicals'],
    ['처음', 'First'],
    ['끝', 'Last'],
    ['N센터 86291호 독극물함 D-01', 'N-Center Rm 86291 Toxic Cabinet D-01'],
    ['N센터 86291호 인화성시약장 F-01', 'N-Center Rm 86291 Flammable Cabinet F-01'],
    ['N센터 86291호 산시약장 A-01', 'N-Center Rm 86291 Acid Cabinet A-01'],
    ['N센터 86291호 연구실 안전관리 재고 등록 및 수정', 'Add / Edit Chemical Safety Inventory (N-Center Rm 86291)'],
    ['예: N센터 86291호 산시약장 A-01', 'e.g. N-Center Rm 86291 Acid Cabinet A-01'],
    ['특별관리물질 고지문 추출', 'Export Controlled Substance Notice'],
    ['를 눌러 N센터 86291호 연구실 공인 서식의 엑셀 CSV를 즉시 내려받습니다.', 'to download official compliance Excel CSV for N-Center Rm 86291.'],
    ['사용일지 운영 중', 'Logbook Active'],
    ['일반 연구원 이용 안내', 'Researcher Guide'],
    ['담당 기술원 · 관리자 안내', 'Technician / Admin Guide'],
    ['담당 기술원 · 관리자 기능 안내', 'Technician / Admin Operations Manual'],
    ['연구장비 예약·사용일지 작성부터 공용 비품 대여, 소모품 위치 안내, 시약 취급일지·MSDS 조회까지 홈페이지 기능을 한눈에 확인하세요.', 'Overview of equipment booking & logbooks, shared asset loans, consumable location guides, and reagent logs / MSDS.'],
    ['성균관대 SESS · 2DQH 연구장비', 'SKKU SESS & 2DQH Equipment'],
    ['SESS 예약 연동', 'SESS Synced'],
    ['전체 장비 37종', 'All 37 Instruments'],
    ['장비 사용·예약', 'Equipment & Booking'],
    ['연구장비 사용·예약', 'Equipment & Booking'],
    ['장비 사용 통계', 'Equipment Usage Stats'],
    ['안내 · 설정', 'Guide & Settings'],
    ['이용 안내 · Q&A', 'Guide & FAQ'],
    ['비품 및 소모품 관리', 'Inventory & Supply'],
    ['공용 비품 & 소모품 실시간 현황', 'Shared Equipment & Supplies Status'],
    ['SESS 연동 장비 예약 및 사용일지', 'SESS Equipment Booking & Logbook'],
    ['📋 이전 사용일지 검색 및 기록 (클릭하여 펼치기)', '📋 Search Previous Logbooks (Click to Expand)'],
    ['전체 보기', 'Show All'],
    ['일반 연구원 안내', 'Researcher Guide'],
    ['연구원을 위한 장비 사용 3단계 가이드', '3-Step Instrument Guide for Researchers'],
    ['장비 상태 · 예약 확인 (또는 QR 스캔)', 'Check Status & Bookings (or Scan QR)'],
    ['에서 6개 분야별 장비 목록(전체 37종)과 24시간 예약 현황(', ' to browse all 37 instruments across 6 categories and check 24-hour booking availability ('],
    [')을 확인하거나, 장비에 부착된 QR 코드를 스캔해 바로 열 수 있습니다.', '), or scan the QR label attached to the instrument to open it directly.'],
    ['사용 시작 → 종료 시 바뀐 항목만 선택', 'Start Session → Change Only Updated Fields on End'],
    ['[▶ 사용 시작]', '[▶ Start Use]'],
    [' 후 사용을 마치면 ', ', and when finished click '],
    ['[⏹ 사용 종료]', '[⏹ End Use]'],
    ['(또는 ', '(or '],
    ['[📝 상세 일지 작성]', '[📝 Detailed Log]'],
    [')를 누릅니다. 첫 기록 이후 고정 수치·점검 항목은 자동 유지되므로, 매번 달라지는 모드·주요 조건·시료 정보만 골라 저장하세요.', '). Fixed readings and routine checks stay pre-filled after your first log—just pick changed modes, main conditions, and sample info and save.'],
    ['내 장비에 맞게 양식 직접 조절', 'Customize Form for Your Instrument'],
    ['장비마다 시료 개수(개) · 작업 횟수(회) · 입력 없음 전환이나 자주 쓰는 모드 버튼 추가가 필요하면 ', 'For each instrument, switch between Sample Count (pcs), Run Count (runs), or No Count Input, or add custom mode buttons via '],
    ['[⚙️ 양식 수정]', '[⚙️ Edit Form]'],
    [' 또는 ', ' or '],
    ['[+ 모드 추가]', '[+ Add Mode]'],
    ['로 바로 맞춤 설정해 쓸 수 있습니다.', '.'],
    ['연구장비 예약 · 사용일지 (37종)', 'Research Equipment Booking & Logbook (37 Instruments)'],
    ['SESS AQT 연동', 'SESS AQT Synced'],
    ['24시간 예약 캘린더', '24-Hour Booking Calendar'],
    ['6개 분야(구조분석·광학·분광·표면·형상·물성·전기·박막·증착·공정·패키징) 장비의 연구실·SESS 예약을 확인하고 ', 'Check lab and SESS bookings across all 6 categories (Structural, Optical, Surface/SPM, Electrical, Deposition, Fabrication) and click '],
    ['로 바로 예약할 수 있습니다.', ' to reserve directly.'],
    ['직전 설정 자동 불러오기', 'Auto-Load Previous Settings'],
    ['직전 설정 · 이용 안내', 'Auto-Kept Settings · Guide'],
    ['고정 수치와 반복 점검은 저장 후 자동 유지되며, 장비별 이용 기준·담당 문의처는 상세 화면 상단 안내에서 확인합니다.', 'Baseline readings and routine checks stay preserved; see each instrument header notice for usage rules and contacts.'],
    ['내 화면 맞춤 편집', 'Customize My View'],
    ['으로 시료 개수 vs 횟수 단위, 모드 버튼을 자유롭게 고칠 수 있습니다.', ' lets you customize Sample vs Run count units and mode buttons anytime.'],
    ['공용 비품 대여 · 반납', 'Shared Asset Borrow & Return'],
    ['최대 3개 · 위치 안내', 'Up to 3 Items · Location Guide'],
    ['최대 3점 · 위치 안내', 'Up to 3 Items · Location Guide'],
    ['간편 대여 신청', 'Quick Borrow Request'],
    [' 목록에서 공구·계측기의 ', ' list, click '],
    ['[⚡ 대여 신청]', '[⚡ Request Borrow]'],
    ['을 누르면 1인 최대 3개까지 즉시 대여됩니다.', ' on tools or meters to borrow up to 3 items per person immediately.'],
    ['을 누르면 1인 최대 3점까지 즉시 대여됩니다.', ' on tools or meters to borrow up to 3 items per person immediately.'],
    ['보관 위치 자동 안내', 'Auto Storage Return Guide'],
    ['반납 시 원래 넣어두어야 할 캐비닛·선반 위치를 바로 안내해 제자리에 반납할 수 있습니다.', 'Shows the original cabinet and shelf location upon return so you can put it back cleanly.'],
    ['+24시간 연장', '+24h Extend'],
    ['반납 기한이 임박했을 때 ', 'When a return deadline is approaching, click '],
    ['[+24시간 연장]', '[+24h Extend]'],
    [' 버튼으로 기한을 연장할 수 있습니다.', ' to extend the due date.'],
    ['소모품 위치 안내', 'Consumables Location Guide'],
    ['보관 위치 빠른 검색', 'Fast Location Lookup'],
    ['보호구(글러브 등), 배관·테이프 등의 보관 위치(호실·캐비닛/선반 번호)와 규격을 바로 찾습니다.', 'Quickly look up storage locations (room, cabinet/shelf) and specs for safety gear (gloves), tubing, and tape.'],
    ['카드 · 목록 전환', 'Card · List Toggle'],
    ['[소모품]', '[Consumables]'],
    [' 화면에서 ', ' screen supports toggling '],
    ['[📇 카드]', '[📇 Card]'],
    ['[📋 목록형]', '[📋 List]'],
    ['[📋 컴팩트]', '[📋 Compact]'],
    [' 보기를 전환하고 분류별로 필요한 소모품 위치를 찾을 수 있습니다.', ' views and filter by category to find the exact consumable location.'],
    ['보관 위치 안내', 'Storage Location Guide'],
    ['일상 소모품 재고', 'Storage Location Guide'],
    ['자주 묻는 질문 (Q&A)', 'Frequently Asked Questions (Q&A)'],
    ['시약 · 특별관리물질 취급일지 & MSDS', 'Chemicals · Controlled Substance Logbook & MSDS'],
    ['산안법 제439조', 'OSHA Art. 439'],
    ['사용량 자동 차감', 'Auto Stock Deduction'],
    ['N센터 86291호 보유 시약의 ', 'For N-Center Rm 86291 reagents, enter volume/mass used in '],
    ['[취급일지 작성]', '[Write Handling Log]'],
    ['에서 사용량(g/mL)을 적으면 남은 잔량이 자동 계산됩니다.', ' and remaining stock updates automatically.'],
    ['MSDS & 보호구 확인', 'MSDS & PPE Check'],
    ['각 시약 카드에서 ', 'On any chemical card, open '],
    ['[MSDS 요약]', '[MSDS Summary]'],
    ['으로 유해성과 필수 보호구(흄후드·마스크·장갑)를 바로 확인하고, ', ' for hazard & PPE rules (fume hood/mask/gloves), and view prior logs under '],
    ['[이력]', '[History]'],
    ['에서 이전 사용 내역을 확인합니다.', '.'],
    ['질문을 클릭하면 안내가 펼쳐집니다', 'Click a question to expand details'],
    ['연구장비 사용 시작과 종료(사용일지)는 매번 처음부터 다시 써야 하나요?', 'Do I need to re-enter equipment logbook fields from scratch every session?'],
    ['아니요. 처음 한 번만 기본 수치와 SOP 안전점검을 체크해 저장하면 다음부터는 ', 'No. Once you save your baseline readings and SOP checks, subsequent sessions open with '],
    ['직전 설정이 자동으로 채워진 상태', 'your last settings pre-filled automatically'],
    ['로 열립니다.', '.'],
    ['고정 항목은 접어두었으므로 장비별로 매번 달라지는 측정 모드·주요 조건과 시료명·수량(또는 횟수)만 선택해 저장하면 됩니다.', 'Fixed checks stay collapsed—just select changed items like mode, main conditions, sample name, and count (or runs) and save.'],
    ['장비마다 시료 개수가 아니라 작업 횟수를 적거나 버튼이 다를 땐 어떻게 하나요?', 'How do I switch between sample count and run count or adjust buttons per instrument?'],
    ['장비 화면이나 일지 입력 창 상단의 ', 'Click '],
    ['[⚙️ 양식 맞춤 설정]', '[⚙️ Customize Form]'],
    [') 버튼을 누르면, 해당 장비의 입력 방식을 ', ') on the instrument workspace to switch input tracking to '],
    ['시료 개수(개) / 작업·측정 횟수(회) / 입력 안 함', 'Sample Count (pcs) / Run Count (runs) / No Count Input'],
    [' 중 원하는 형태로 바꿀 수 있습니다.', ' as needed.'],
    ['자주 쓰는 측정 모드가 없다면 버튼 목록 끝의 ', 'Missing a frequent mode? Click '],
    ['를 눌러 원하는 모드 버튼을 바로 추가할 수 있습니다.', ' at the end of the button list to add your own mode button immediately.'],
    ['SESS 예약 연동과 시간외(10:00~17:00 외) 사용 제한 장비는 어떻게 이용하나요?', 'How do SESS booking sync and after-hours (outside 10:00–17:00) restricted instruments work?'],
    ['성균관대 SESS 예약이 연동된 장비는 24시간 캘린더에 예약 일정이 자동 표시되므로 시간대별 예약 현황을 바로 확인할 수 있습니다. 장비마다 이용 절차와 교육 이수 조건이 다르므로 상세 화면 상단 안내 및 담당 문의처를 확인해 주세요.', 'For SKKU SESS-synced instruments, bookings appear automatically on the 24-hour calendar so you can check reserved time slots. Usage procedures and training requirements vary by instrument—check the detail notice and staff contact.'],
    ['시간외 제한이 설정된 장비는 평일 주간(10:00~17:00) 외 시간대에 ', 'For instruments with after-hours restrictions, outside weekday daytime (10:00–17:00), only '],
    ['사전 사용 승인을 받은 연구원만 사용 시작', 'pre-approved researchers'],
    ['이 가능하며, 사용 종료 시 장비별 마무리 점검 항목을 확인해 저장합니다.', ' may start use, and final equipment checklist items are confirmed upon completion.'],
    ['작성한 사용일지나 비품 대여·시약 취급일지를 잘못 입력했을 때 수정할 수 있나요?', 'Can I edit equipment logs, asset loans, or chemical handling logs if I made a mistake?'],
    ['연구장비 사용일지', 'Equipment Usage Logs'],
    [': 로그인한 연구원 계정의 이름·아이디와 일치하는 본인 사용일지는 완료 저장 후에도 일지 목록 우측의 ', ': Once logged in with your researcher account, you can directly edit your own completed logs via the '],
    [' 버튼으로 바로 고칠 수 있습니다. (다른 사람의 일지 수정 및 완료된 일지 삭제는 제한됩니다.)', ' button on the right. (Editing others\' logs and deleting completed logs are restricted.)'],
    ['비품 대여 · 시약 취급일지', 'Asset Loans · Chemical Handling Logs'],
    [': 비품 대여 기록은 대여한 계정·브라우저에서 바로 수정·반납할 수 있으며, 완료된 시약 취급일지 정정·삭제는 담당자에게 문의해 주세요.', ': Shared asset loans can be edited/returned directly from your borrowing account/browser. Contact lab staff to correct or remove archived chemical records.'],
    ['시약 사용 기록(취급일지)과 MSDS 유해성 정보는 어떻게 확인하나요?', 'How do I record chemical usage logs and check MSDS hazard information?'],
    ['좌측 ', 'Open '],
    ['[시약]', '[Chemicals]'],
    [' 메뉴에서 물질을 검색한 뒤 ', ' from the sidebar, search for your reagent, and click '],
    ['을 누르면 사용량(g/mL)만큼 재고에서 자동 차감됩니다. 특별관리물질은 착용 보호구를 확인한 뒤 저장합니다.', ' to deduct quantity (g/mL) automatically. For controlled substances, check your PPE items before saving.'],
    ['물질의 위험성·응급조치가 궁금할 때는 카드의 ', 'Check hazards and emergency response under '],
    ['을, 누가 언제 썼는지 확인하려면 ', ', or check prior usage under '],
    [' 또는 상단 ', ' or the '],
    ['[취급 이력]', '[Handling History]'],
    [' 달력을 클릭하세요.', ' calendar tab above.'],
    ['공용 비품 대여·반납 및 장비 본체/시약장 QR 코드는 어떻게 쓰나요?', 'How do shared asset loans/returns and on-site QR codes work?'],
    ['비품 대여/반납', 'Asset Borrow / Return'],
    ['[비품]', '[Equipment]'],
    ['에서 ', ': Click '],
    [' 후 사용하고, 반납 시 안내된 원래 캐비닛·선반 위치에 반납해 주세요.', ', then return items to the original cabinet/shelf location shown on return.'],
    ['현장 QR 스캔', 'On-Site QR Scan'],
    ['장비 본체나 시약장·비품함에 붙은 QR 코드를 휴대폰 카메라로 찍으면 해당 장비의 사용일지, 비품 대여, 또는 시약 취급일지 화면으로 바로 열립니다.', ': Scan the QR label on any instrument, chemical cabinet, or asset box with your phone camera to open its logbook, asset loan, or reagent form directly.'],
    ['장비 본체나 시약장·비품함에 붙은 QR 코드를 휴대폰 카메라로 찍으면 해당 장비의 사용일지 또는 시약 취급일지 작성 화면으로 바로 열립니다.', ': Scan the QR label on any instrument, chemical cabinet, or asset box with your phone camera to jump directly to its logbook or loan screen.'],
    ['로그인한 연구원 계정과 담당 기술원(관리자) 계정은 어떤 차이가 있나요?', 'What is the difference between Researcher accounts and Technician (Admin) accounts?'],
    ['일반 연구원', 'General Researcher'],
    ['장비 예약 및 ', 'Book instruments, run '],
    ['사용 시작/종료', 'Start / End Use'],
    [', 본인 맞춤 양식 설정, 비품 대여·반납, 소모품 보관 위치 조회, 시약 취급일지 작성 및 이력 열람 기능을 모두 사용할 수 있습니다. (로그인 시 이름·연구실·지도교수가 자동 입력됩니다.)', ', customize personal forms, borrow/return assets, look up consumable locations, and log chemical handling. (Login auto-fills your name, lab, and advisor.)'],
    ['담당 기술원(관리자)', 'Technician (Admin)'],
    ['위 기능 외에 완료 일지 수정·삭제, 전 연구원 공통 장비 양식·공지 관리, HR-XRD 시간외 사용자 허가, 비품·시약 등록/QR 출력, 법정 서식·엑셀 다운로드, 업무 메일 발송, 운영 통계 조회 권한이 추가로 열립니다.', 'Includes everything above plus editing/deleting completed logs, managing shared 37-instrument forms/notices, after-hours equipment access, registering assets/chemicals & QR labels, statutory PDF/Excel exports, Lab Mail, and admin stats.'],
    ['관리자 권한으로 로그인된 기술원들이 이 홈페이지에서 장비·회원·일지·시약·메일·통계를 관리하는 전체 기능 설명서입니다.', 'Complete operations manual for logged-in lab technicians (Admins) managing instruments, members, logbooks, reagents, Lab Mail, and analytics.'],
    ['1. 회원 정보 · 시간외 사용 허가 · 미작성 일지 정리 (관리자 메뉴)', '1. Member Info · After-Hours Access · Unlogged Cleanup (Admin Menu)'],
    ['회원 정보 관리', 'Member Info Management'],
    [': 좌측 ', ': Open '],
    ['[관리자 메뉴]', '[Admin Menu]'],
    ['의 ', ' → '],
    ['[회원 관리]', '[Member Management]'],
    ['에서 가입 연구원의 소속 부서·연구단·교내/교외·학과 구분을 수정하거나 일반 회원을 삭제합니다.', ' on the left to edit member affiliation/center/campus metadata or remove non-admin accounts.'],
    ['시간외 사용 허가 관리', 'After-Hours Access Management'],
    ['10:00~17:00 외 시간대 제한이 설정된 장비를 사용할 수 있는 허가 명단을 ', 'Manage researchers authorized outside 10:00–17:00 on restricted instruments using '],
    ['[✅ 지정됨]', '[✅ Approved]'],
    ['[10~17시만]', '[10–17 Only]'],
    [' 버튼으로 관리합니다.', ' toggles.'],
    ['미작성 사용일지 정리', 'Unlogged Usage Cleanup'],
    ['예약 후 실제 사용일지가 작성되지 않은 지난 내역을 ', 'Review past bookings missing usage logbooks and mark them as '],
    ['[✅ 확정]', '[✅ Confirm]'],
    ['[🗑️ 제외]', '[🗑️ Exclude]'],
    ['로 정리합니다.', '.'],
    ['2. 37종 장비 설정 & 전원 공통 양식 편집', '2. Configure All 37 Instruments & Shared Form Templates'],
    ['장비별 운영 설정', 'Per-Instrument Operations Settings'],
    ['[관리자 메뉴 → ⚙️ 연구장비 운영 · 예약 · 공지 설정]', '[Admin Menu → ⚙️ Research Equipment Operations · Booking · Notice Settings]'],
    ['에서 각 장비의 운영 상태(운영 중/대기·의뢰/점검 중), 예약 캘린더 켜기·끄기, 시간외 제한, 전용 공지 및 문의처를 수정·저장할 수 있습니다.', ' to update status (Active/Standby/Maintenance), booking calendar toggle, after-hours lock, custom notices, and contacts.'],
    ['전원 공통 입력 양식 설정', 'Shared Input Form Settings'],
    [' 각 행의 ', ' Open '],
    ['각 행의 ', 'Open '],
    [' 또는 장비 화면의 ', ' or an instrument\'s '],
    ['[⚙️ 양식]', '[⚙️ Form]'],
    ['에서 시료수/횟수 단위, 모드 버튼, 수치, SOP 점검을 고친 뒤 ', ' to adjust sample/run count units, mode chips, readings, and SOP checks, then click '],
    ['[🌐 전체 연구원 공통 저장 (DB)]', '[🌐 Save Shared Preset for All (DB)]'],
    ['을 누르면 모든 연구원 화면에 즉시 적용됩니다.', ' to apply immediately for all users.'],
    ['3. 완료 일지 정정·삭제 & 엑셀 다운로드', '3. Edit/Delete Completed Logs & Excel Export'],
    ['전체 일지 관리 · 수정·삭제', 'Manage · Edit / Delete Usage Logs'],
    ['작성자 본인 외에도 관리자는 모든 장비 사용일지·시약 취급일지의 ', 'In addition to log authors editing their own usage logs, Admins can correct or delete any equipment/chemical log via row '],
    ['[수정]', '[Edit]'],
    [' 및 ', ' and '],
    ['[삭제]', '[Delete]'],
    [' 버튼을 통해 기록을 정정하거나 삭제할 수 있습니다.', ' buttons.'],
    ['사용일지 엑셀 출력', 'Export Equipment Logs to Excel'],
    ['장비별 일지 표 우측 상단의 ', 'Click '],
    ['[📥 사용일지 엑셀 다운로드]', '[📥 Export Excel]'],
    [' 버튼으로 기간별 가동 내역과 측정 조건·수치 기록을 내려받을 수 있습니다.', ' at the top-right of each logbook table to download usage history and conditions.'],
    ['4. 연구실 안전점검 법정 서식 출력 (시약 탭)', '4. Print Legal Safety Compliance Forms (Chemicals)'],
    ['특별관리물질 고지문(A4)', 'Controlled Substance Notice (A4)'],
    [' 목록에서 물질을 체크하고 ', ' checkboxes, select chemicals and click '],
    ['[특별관리물질 고지]', '[Controlled Notice]'],
    ['를 누르면 \'관계자 외 출입금지\', 유해성(CMR) 표기가 포함된 A4 고지문이 생성되어 즉시 인쇄·PDF 저장됩니다.', ' to generate a printable A4 statutory CMR hazard notice ("Authorized Personnel Only").'],
    ['취급일지 공인 엑셀 서식', 'Official Ledger Excel Export'],
    ['[특별관리물질 취급일지]', '[Controlled Substance Log]'],
    [' 버튼으로 N센터 86291호 공인 서식의 엑셀 CSV 파일을 즉시 추출합니다.', ' downloads the official N-Center Rm 86291 compliance ledger format (.xlsx / CSV).'],
    ['5. 비품·소모품·시약 등록·수정 & 현장 QR 라벨 발행', '5. Register/Edit Assets, Consumables & Chemicals · QR Labels'],
    ['품목 등록·수정', 'Add / Edit Items'],
    [': 관리자 로그인 시 비품(', ': Admin login unlocks Assets ('],
    ['[＋ 비품 등록]', '[＋ Add Asset]'],
    ['·상태 편집), 소모품(', ' & status edit), Consumables ('],
    ['[＋ 소모품 등록]', '[＋ Add Consumable]'],
    ['·위치 및 규격 수정, 입출고 없음), 시약(', ' & location/spec edit; no stock-in/out), and Chemicals ('],
    ['[＋ 시약 등록]', '[＋ Add Reagent]'],
    ['·입고 및 재고 조정) 기능이 활성화됩니다.', ' & restock/adjustment).'],
    ['현장 부착용 QR 라벨 저장', 'Save On-Site QR Labels'],
    ['각 장비 상단이나 비품(', 'Save printable on-site QR label images from any instrument page, Assets ('],
    ['[📱 대여 QR]', '[📱 Loan QR]'],
    [')·시약(', '), or Chemicals ('],
    ['[📱 일지작성 QR]', '[📱 Log QR]'],
    [') 화면의 QR 버튼으로 장비 본체·시약장·비품함에 바로 인쇄해 붙일 수 있는 QR 라벨 이미지를 저장할 수 있습니다.', ') screen to label equipment, reagent cabinets, and asset boxes.'],
    ['6. 업무 메일 원클릭 발송 & 운영 통계 확인', '6. One-Click Lab Mail & Operations Analytics'],
    ['연구실 업무 메일 발송', 'Send Lab Business Mail'],
    [': 우측 상단 ', ': Click '],
    ['[✉️ 메일]', '[✉️ Mail]'],
    [' 버튼에서 ', ' at the top-right and pick from '],
    ['출장 신청, 재료비 구매 요청, 장비수리비 요청, 직접 작성', 'Business Trip, Material Purchase, Equipment Repair, or Custom Email'],
    [' 양식을 선택해 행정원·담당자에게 바로 메일을 보낼 수 있습니다.', ' templates to email administrative staff directly.'],
    ['장비·비품 통계', 'Equipment & Asset Stats'],
    ['[장비 사용 통계]', '[Equipment Usage Stats]'],
    ['와 ', ' and '],
    ['[비품 통계]', '[Asset Stats]'],
    ['에서 장비별 월간 가동 시간·건수와 비품 대여 이력을 한눈에 확인합니다.', ' in the sidebar show monthly equipment runtime/sessions and shared asset loan histories.'],
    ['회원 관리 · 시간외 사용 · 장비 설정 · 미작성 일지', 'Members · After-Hours · Equipment Settings · Unlogged Logs'],
    ['관리자 회원정보 (Admin)', 'Admin Profile'],
    ['🚪 로그아웃', '🚪 Log Out'],
    [' 또는 ', ' or '],
    [' 입력', '']
  ];

  const KO_EN_PHRASE_RULES = [];
  const KO_EN_WORD_RULES = [];
  KO_EN_PHRASES.sort(function(a, b){ return b[0].length - a[0].length; });
  KO_EN_PHRASES.forEach(function(pair){
    const ko = pair[0];
    const en = pair[1];
    const esc = ko.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pre = /^[가-힣]/.test(ko) ? '(?<![가-힣])' : '';
    const post = /[가-힣]$/.test(ko) ? '(?![가-힣])' : '';
    const rule = { ko: ko, en: en, re: new RegExp(pre + esc + post, 'g') };
    // Short bare words without spaces/punctuation only apply when no leftover Korean creates Konglish!
    if(!/[\s:()/.·,~+\-]/.test(ko) && /^[가-힣]+$/.test(ko) && ko.length <= 6){
      KO_EN_WORD_RULES.push(rule);
    } else {
      KO_EN_PHRASE_RULES.push(rule);
    }
  });

  const AUTO_EN_CACHE_KEY = 'labstock_en_auto_cache_v2';
  const autoEnCache = (function(){
    try {
      const c = JSON.parse(localStorage.getItem(AUTO_EN_CACHE_KEY) || '{}');
      return (c && typeof c === 'object') ? c : {};
    } catch(_) { return {}; }
  })();
  const pendingAutoTexts = new Set();
  let autoTransTimer = null;

  function translateDynamicPattern(t){
    let m;
    if((m = t.match(/^(.+?)\s+전용 로그북$/))) return m[1].trim() + ' Logbook';
    if((m = t.match(/^(.+?)\s+사용일지$/))) return m[1].trim() + ' Logbook';
    if((m = t.match(/^(.+?)\s+안내$/))) return m[1].trim() + ' Guide';
    if((m = t.match(/^([A-Za-z0-9\-()\s.]+)\s+사용 기록 작성$/))) return 'New ' + m[1].trim() + ' Usage Log';
    if((m = t.match(/^📝\s*([A-Za-z0-9\-()\s.]+)\s+사용 기록 작성$/))) return '📝 New ' + m[1].trim() + ' Usage Log';
    if((m = t.match(/^📋\s*([A-Za-z0-9\-()\s.]+)\s+(?:전용\s+)?사용일지\s*\((\d+)건\)$/))) return '📋 ' + m[1].trim() + ' Usage Logbook (' + m[2] + ')';
    if((m = t.match(/^⏹\s*([A-Za-z0-9\-()\s.]+)\s+사용 종료\s*·\s*(?:초간편 로그북|일지 등록)$/))) return '⏹ End ' + m[1].trim() + ' · Save Log';
    if((m = t.match(/^⚙️\s*([A-Za-z0-9\-()\s.]+)\s+로그북 양식 직접 수정$/))) return '⚙️ Customize ' + m[1].trim() + ' Logbook Form';
    if((m = t.match(/^🧪\s*([A-Za-z0-9\-()\s.]+)\s+전용 측정\s*(?:조건|파라미터)\s*·\s*SOP 체크항목\s*\((\d+)\s*수치\s*·\s*(\d+)\s*안전점검\)$/))) return '🧪 ' + m[1].trim() + ' Conditions · SOP Checks (' + m[2] + ' readings · ' + m[3] + ' checks)';
    if((m = t.match(/^✅\s*([A-Za-z0-9\-()\s.]+)\s+반복 SOP 점검\s*\(자동 유지\)$/))) return '✅ Routine ' + m[1].trim() + ' SOP Checks (Auto-kept)';
    if((m = t.match(/^([A-Za-z0-9\-()\s.]+)\s+시료명,\s*사용자,\s*지도교수,\s*공정\/스캔 모드 검색\.\.\.$/))) return 'Search ' + m[1].trim() + ' samples, users, advisors, modes...';
    if((m = t.match(/^🔵 현재 사용 중\s*\((.+?)\s*·\s*(\d{1,2}:\d{2})\s*시작\)$/))) return '🔵 In Use Now (' + m[1] + ' · started ' + m[2] + ')';
    if((m = t.match(/^🔴 이미 사용 중인 장비\s*\((.+?)\s*·\s*(\d{1,2}:\d{2})\s*시작\)$/))) return '🔴 Equipment Busy (' + m[1] + ' · started ' + m[2] + ')';
    if((m = t.match(/^(?:측정 조건|측정 파라미터)\s*\((.+?)\)$/))) return 'Conditions (' + m[1] + ')';
    if((m = t.match(/^(.+?)\s+(?:전용 측정 조건|고유 측정 파라미터)$/))) return m[1] + ' Conditions';
    if((m = t.match(/^평균 사용\s*(\d+)\s*분$/))) return 'Avg use ' + m[1] + ' min';
    if((m = t.match(/^🔬 전체 연구장비\s+(주간|월별|연간)\s+가동 현황 요약$/))) return '🔬 All Equipment ' + (m[1] === '주간' ? 'Weekly' : (m[1] === '월별' ? 'Monthly' : 'Yearly')) + ' Usage Summary';
    if((m = t.match(/^(\d{4})년\s+주간 가동 추이$/))) return m[1] + ' Weekly Usage Trend';
    if((m = t.match(/^(\d{4})년\s+월별 가동 실적$/))) return m[1] + ' Monthly Performance';
    if((m = t.match(/^(\d{4})년\s+연간 누적 실적$/))) return m[1] + ' Annual Cumulative';
    if((m = t.match(/^(\d{4})\s*연간 누적 특별관리물질 현황$/))) return m[1] + ' Annual Controlled Substance Overview';
    if((m = t.match(/^(\d{4})\s*연간 누적 취급 실적$/))) return m[1] + ' Annual Cumulative Usage';
    if(t === '📝 일지 작성') return '📝 Write Log';
    if((m = t.match(/^아직 등록된\s+([A-Za-z0-9\-]+)\s+사용 기록이 없습니다\./))) return 'No usage logs recorded yet for ' + m[1] + '. Click [▶ Start Use] or [📝 Write Detailed Log] above to add your first log.';
    if((m = t.match(/^(\d{4})년\s+(\d{1,2})월\s+주간 통계$/))) return m[1] + '-' + String(m[2]).padStart(2, '0') + ' Weekly';
    if((m = t.match(/^(\d{4})년\s+(\d{1,2})월\s+통계$/))) return m[1] + '-' + String(m[2]).padStart(2, '0') + ' Monthly';
    if((m = t.match(/^(\d{4})년\s+연간 통계$/))) return m[1] + ' Annual';
    if((m = t.match(/^작성완료\s*\((\d+)\)$/))) return 'Completed (' + m[1] + ')';
    if((m = t.match(/^👥\s*회원 관리\s*\((\d+)명(?:\s*·\s*동기화 중\.\.\.)?\)$/))) return '👥 Member Management (' + m[1] + (t.includes('동기화') ? ' · Syncing...' : '') + ')';
    if((m = t.match(/^⚙️\s*연구장비 운영\s*·\s*예약\s*·\s*공지 설정\s*\((\d+)대\)$/))) return '⚙️ Research Equipment Settings (' + m[1] + ')';
    if((m = t.match(/^🧹\s*미작성 사용일지 정리\s*\((\d+)건\)$/))) return '🧹 Unlogged Usage Cleanup (' + m[1] + ')';
    if((m = t.match(/^미작성 예약\s*\((\d+)\)$/))) return 'Unlogged Bookings (' + m[1] + ')';
    if((m = t.match(/^↺\s*저장된\s*(.+?)\s*설정을 초기화했습니다\.$/))) return '↺ Reset saved ' + m[1] + ' preset.';
    if((m = t.match(/^전체 비품\s*(\d+)\s*개\s*·\s*현재 대여\s*(\d+)\s*건$/))) return 'Total ' + m[1] + ' Equipment · ' + m[2] + ' Active Loans';
    if((m = t.match(/^⚠️\s*반납 지연\s*\((\d+)\s*(일|시간)\s*지남\)$/))) return '⚠️ Overdue (' + m[1] + (m[2] === '일' ? 'd' : 'h') + ' overdue)';
    if((m = t.match(/^(\d+)\s*(일|시간)\s*지남$/))) return m[1] + (m[2] === '일' ? 'd' : 'h') + ' overdue';
    if((m = t.match(/^(\d+)\s*(일|시간|분)\s*남음$/))) return m[1] + (m[2] === '일' ? 'd' : (m[2] === '시간' ? 'h' : 'm')) + ' left';
    if((m = t.match(/^\((\d+)\s*(일|시간|분)\s*남음\)$/))) return '(' + m[1] + (m[2] === '일' ? 'd' : (m[2] === '시간' ? 'h' : 'm')) + ' left)';
    if((m = t.match(/^(\d+)\s*개씩$/))) return m[1] + ' / page';
    if((m = t.match(/^·\s*(\d+)\s*회$/))) return '· ' + m[1] + ' runs';
    if((m = t.match(/^·\s*(\d+)\s*개$/))) return '· ' + m[1] + ' pcs';
    if((m = t.match(/^(\d{1,2}:\d{2})\s*~\s*(\d{1,2}:\d{2})\s*\((\d+)분\)$/))) return m[1] + ' ~ ' + m[2] + ' (' + m[3] + ' min)';
    if((m = t.match(/^🧪 시료 개수\s*\(([^)]*)\)\s*·\s*(.+)$/))) return '🧪 Sample Count (' + m[1].replace('개', 'pcs') + ') · ' + applyDictAndCache(m[2]);
    if((m = t.match(/^🔁 횟수 입력\s*\(([^)]*)\)\s*·\s*(.+)$/))) return '🔁 Run Count (' + m[1].replace('회', 'runs') + ') · ' + applyDictAndCache(m[2]);
    if((m = t.match(/^🚫 수량\/횟수 입력 안 함\s*·\s*(.+)$/))) return '🚫 No Count Input · ' + applyDictAndCache(m[1]);
    if((m = t.match(/^(.+?)\s*·\s*SOP\s*자동완료$/))) return applyDictAndCache(m[1]) + ' · SOP Auto-Checked';
    return null;
  }

  function applyDictAndCache(str){
    const rawTrim = String(str || '').trim();
    if(!rawTrim || !/[가-힣]/.test(rawTrim)) return str;
    if(rawTrim === '표') return str.replace('표', 'Table');
    if(rawTrim === '단위') return str.replace('단위', 'Unit');
    if(rawTrim === '총') return str.replace('총', 'Total');
    if(rawTrim === '건') return str.replace('건', 'items');
    if(rawTrim === '선택') return str.replace('선택', 'Select');
    if(autoEnCache[rawTrim]) return str.replace(rawTrim, autoEnCache[rawTrim]);

    // 0. Exact full-template dynamic patterns before partial phrase rules consume inner segments
    const dynPre = translateDynamicPattern(rawTrim);
    if(dynPre !== null && !/[가-힣]/.test(dynPre)){
      return str.replace(rawTrim, dynPre);
    }

    // 1. Multi-word / full-sentence phrases FIRST so inner names/fragments translate cleanly before pattern wrapping!
    let txt = str;
    for(let i = 0; i < KO_EN_PHRASE_RULES.length; i++){
      const rule = KO_EN_PHRASE_RULES[i];
      if(txt.indexOf(rule.ko) >= 0) txt = txt.replace(rule.re, rule.en);
    }
    const midTrim = txt.trim();
    if(midTrim && autoEnCache[midTrim]) return txt.replace(midTrim, autoEnCache[midTrim]);
    if(!/[가-힣]/.test(txt)) return txt;

    // 2. Dynamic template patterns (Logbook, Guide, Parameters, SOP summaries, active banners, counts)
    const dynPost = translateDynamicPattern(midTrim);
    if(dynPost !== null){
      const outDyn = txt.replace(midTrim, dynPost);
      if(!/[가-힣]/.test(outDyn)) return outDyn;
      txt = outDyn;
    }

    // 3. Single-word & unit rules ONLY apply if doing so leaves ZERO Hangul (never creates "사용 End 후" or "or more 증상"!)
    let cand = txt;
    cand = cand.replace(/총\s*(\d+)\s*건/g, 'Total $1 items');
    cand = cand.replace(/(\d+)\s*건\s*가동/g, '$1 active');
    cand = cand.replace(/(\d+)\s*건/g, '$1 items');
    cand = cand.replace(/(\d+(?:\.\d+)?)\s*분\s*이상/g, '$1+ min');
    cand = cand.replace(/(\d+(?:\.\d+)?)\s*분/g, '$1 min');
    cand = cand.replace(/(\d+(?:\.\d+)?)\s*시간\s*이상/g, '$1+ hr');
    cand = cand.replace(/(\d+)\s*개\s*이상/g, '$1+ pcs');
    cand = cand.replace(/(\d+)\s*개/g, '$1 pcs');
    cand = cand.replace(/(\d+)\s*회/g, '$1 runs');
    for(let j = 0; j < KO_EN_WORD_RULES.length; j++){
      const wRule = KO_EN_WORD_RULES[j];
      if(cand.indexOf(wRule.ko) >= 0) cand = cand.replace(wRule.re, wRule.en);
    }
    if(!/[가-힣]/.test(cand)) return cand;
    return txt;
  }

  let _activeTranslateCtrl = null;
  function flushAutoTranslateQueue(){
    if((localStorage.getItem('labstock_lang') || 'ko') !== 'en') return;
    if(_activeTranslateCtrl) return;
    const batch = Array.from(pendingAutoTexts).filter(function(t){ return !autoEnCache[t] && /[가-힣]/.test(t); }).slice(0, 40);
    if(!batch.length) return;
    batch.forEach(function(t){ pendingAutoTexts.delete(t); });
    const ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    _activeTranslateCtrl = ctrl;
    if(ctrl && window._labAbort) window._labAbort.register('translate', ctrl);
    fetch('/api/translate', Object.assign({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texts: batch })
    }, ctrl ? { signal: ctrl.signal } : {})).then(function(r){ return r.ok ? r.json() : null; }).then(function(d){
      if(!d || !d.translations) return;
      let updated = false;
      Object.keys(d.translations).forEach(function(ko){
        if(d.translations[ko] && d.translations[ko] !== ko){
          autoEnCache[ko] = d.translations[ko];
          updated = true;
        }
      });
      if(updated){
        try { localStorage.setItem(AUTO_EN_CACHE_KEY, JSON.stringify(autoEnCache)); } catch(_) {}
        if((localStorage.getItem('labstock_lang') || 'ko') === 'en'){
          translateDomTexts(true);
        }
      }
    }).catch(function(err){
      if(err && err.name === 'AbortError'){
        batch.forEach(function(t){ pendingAutoTexts.add(t); });
      }
    }).finally(function(){
      if(_activeTranslateCtrl === ctrl) _activeTranslateCtrl = null;
      if(ctrl && window._labAbort) window._labAbort.release('translate', ctrl);
      if((localStorage.getItem('labstock_lang') || 'ko') === 'en' && pendingAutoTexts.size > 0){
        clearTimeout(autoTransTimer);
        autoTransTimer = setTimeout(flushAutoTranslateQueue, 80);
      }
    });
  }

  function translateDomTexts(isEn){
    try {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      let node;
      document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(function(inp){
        if(!inp._origPh && /[가-힣]/.test(inp.placeholder)) inp._origPh = inp.placeholder;
        if(inp._origPh){
          if(!isEn){
            inp.placeholder = inp._origPh;
          } else {
            const tr = applyDictAndCache(inp._origPh);
            inp.placeholder = tr;
            const origTrim = inp._origPh.trim();
            if(/[가-힣]/.test(tr) && !autoEnCache[origTrim]) pendingAutoTexts.add(origTrim);
          }
        }
      });
      while((node = walker.nextNode())){
        const parent = node.parentElement;
        if(!parent || parent.tagName === 'SCRIPT' || parent.tagName === 'STYLE' || parent.closest('.no-translate, [data-no-translate="1"], [translate="no"]')) continue;
        if(!node._origKoText){
          const raw = node.nodeValue;
          if(raw && /[가-힣]/.test(raw)) node._origKoText = raw;
        }
        if(!node._origKoText) continue;
        if(!isEn){
          node.nodeValue = node._origKoText;
        } else {
          const txt = applyDictAndCache(node._origKoText);
          node.nodeValue = txt;
          const origTrim = node._origKoText.trim();
          if(/[가-힣]/.test(txt) && origTrim.length <= 160 && !autoEnCache[origTrim]){
            pendingAutoTexts.add(origTrim);
          }
        }
      }
      if(isEn && pendingAutoTexts.size > 0){
        clearTimeout(autoTransTimer);
        autoTransTimer = setTimeout(flushAutoTranslateQueue, 100);
      }
    } catch(_) {}
  }
  function applyLang(lang){
    lang = (lang === 'en') ? 'en' : 'ko';
    try { localStorage.setItem('labstock_lang', lang); } catch(_) {}
    const isEn = (lang === 'en');
    if(!isEn){
      clearTimeout(autoTransTimer);
      if(_activeTranslateCtrl){ try { _activeTranslateCtrl.abort(); } catch(_) {} }
      if(window._labAbort) window._labAbort.abortScope('translate');
    }
    const labels = isEn
      ? { inv: 'Assets', con: 'Supply', chem: 'Chem', log: 'Booking', set: 'Settings' }
      : { inv: '비품', con: '소모품', chem: '시약', log: '연구장비', set: '설정' };
    const setLbl = function(id, txt){ const el = document.querySelector('#' + id + ' .bottom-tab-label'); if(el) el.textContent = txt; };
    setLbl('bottomTabInventory', labels.inv);
    setLbl('bottomTabConsumables', labels.con);
    setLbl('bottomTabChemicals', labels.chem);
    setLbl('bottomTabLogbook', labels.log);
    setLbl('bottomTabMenu', labels.set);

    const setTxt = function(sel, ko, en){ const el = document.querySelector(sel); if(el) el.textContent = isEn ? en : ko; };
    setTxt('#sidebarNavInventory span:last-child', '비품', 'Equipment');
    setTxt('#sidebarNavConsumables span:last-child', '소모품', 'Consumables');
    setTxt('#sidebarNavChemicals span:last-child', '시약', 'Chemicals');
    setTxt('#sidebarNavCatalog span:last-child', '연구장비 사용·예약', 'Equipment & Booking');
    setTxt('#sidebarNavAnalytics span:last-child', '장비 사용 통계', 'Equipment Usage Stats');
    setTxt('#sidebarNavDashboard span:last-child', '비품 통계', 'Asset Stats');
    setTxt('#sidebarNavAdmin span:last-child', '관리자 메뉴', 'Admin Menu');
    setTxt('#sidebarNavHelp span:last-child', '이용 안내 · Q&A', 'Guide & FAQ');
    setTxt('#sidebarNavSettings span:last-child', '설정', 'Settings');
    setTxt('#loginBtn', '로그인 / 회원가입', 'Login / Sign Up');
    setTxt('#logoutBtn', '로그아웃', 'Logout');
    setTxt('#btnTopSwitchLogbook .mod-label', '연구장비', 'Equipment');
    setTxt('#btnTopSwitchInventory .mod-label', '비품·소모품', 'Inventory');
    setTxt('#view-inventory .page-head h1', '비품', 'Equipment');
    setTxt('#view-consumables .page-head h1', '소모품', 'Consumables');
    setTxt('#view-chemicals .page-head h1', '특수물질 & 시약', 'Chemicals & Reagents');
    if(typeof currentHubView !== 'undefined' && currentHubView === 'analytics'){
      setTxt('#view-logbook .page-head h1', '📊 장비 사용 통계', '📊 Equipment Usage Stats');
      setTxt('#equipmentTotalBadge', '관리자 통합 통계', 'Admin Analytics');
    } else {
      setTxt('#view-logbook .page-head h1', '🔬 연구장비', '🔬 Research Equipment');
      setTxt('#equipmentTotalBadge', '전체 장비 37종', 'All 37 Instruments');
    }
    setTxt('#view-help .help-hero-title', '📖 2DQH 연구실 이용 안내', '📖 2DQH Lab Operations Guide');
    const deskLangBtn = $('btnToggleLangDesktop');
    if(deskLangBtn){
      deskLangBtn.textContent = isEn ? '🌐 한국어' : '🌐 EN';
      deskLangBtn.setAttribute('aria-pressed', isEn ? 'true' : 'false');
    }
    setTxt('#mobileSettingsModalBackdrop .modal-head h3', '⚙️ 설정', '⚙️ Settings');
    setTxt('#mobSetResetTitle', '↺ 개인 설정 초기화', '↺ Reset Local Preferences');
    setTxt('#mobSetResetDesc', '저장된 장비 양식 · 이전 입력값', 'Saved equipment forms · previous inputs');
    setTxt('#btnResetLocalPrefs', '초기화', 'Reset');
    setTxt('#btnMobSetHelp span:first-child', '📖 이용 안내 · Q&A', '📖 Guide & FAQ');
    setTxt('#btnMobSetMail span:first-child', '✉️ 업무 메일 발송 (관리자)', '✉️ Lab Mail (Admin)');
    if(typeof setPortalModule === 'function' && typeof localStorage !== 'undefined'){
      try {
        const curMod = localStorage.getItem('labstock_active_portal_module') || 'lims';
        setPortalModule(curMod, { switchView: false });
      } catch(_) {}
    }
    if(typeof renderQuickEquipTwoBtnBar === 'function' && typeof currentSelectedEquipment !== 'undefined'){
      renderQuickEquipTwoBtnBar(currentSelectedEquipment);
    }
    if(typeof renderEquipmentPortalGrid === 'function') renderEquipmentPortalGrid();
    if(typeof currentHubView !== 'undefined' && currentHubView === 'analytics' && typeof renderEquipmentAnalyticsDashboard === 'function'){
      renderEquipmentAnalyticsDashboard();
    }
    if(typeof renderXrdLogs === 'function') renderXrdLogs();
    if(window.LabEquipmentEngine && typeof currentSelectedEquipment !== 'undefined' && currentSelectedEquipment !== 'EQ-XRD-01'){
      window.LabEquipmentEngine.renderDynamicWorkspace(currentSelectedEquipment);
    }
    if(typeof renderGenbaroBookingPanel === 'function' && typeof currentSelectedEquipment !== 'undefined'){
      renderGenbaroBookingPanel(currentSelectedEquipment);
    }
    if(typeof render291InventoryTable === 'function' && document.getElementById('view-chemicals') && !document.getElementById('view-chemicals').classList.contains('hidden')){
      render291InventoryTable();
    }
    if(typeof applyTheme === 'function') applyTheme(document.documentElement.getAttribute('data-theme') || 'light');
    translateDomTexts(isEn);
    const bKo = $('btnMobLangKo'), bEn = $('btnMobLangEn');
    if(bKo){ bKo.classList.toggle('is-active-lang', !isEn); bKo.style.background = !isEn ? '#2563eb' : ''; bKo.style.color = !isEn ? '#fff' : ''; }
    if(bEn){ bEn.classList.toggle('is-active-lang', isEn); bEn.style.background = isEn ? '#2563eb' : ''; bEn.style.color = isEn ? '#fff' : ''; }
  }

  window.openMobileSettingsModal = function(){
    const m = $('mobileSettingsModalBackdrop');
    if(!m) return;
    const cu = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
    const nm = $('mobSetUserName'), sub = $('mobSetUserSub'), ab = $('btnMobSetAuth');
    if(cu){
      if(nm) nm.textContent = (cu.name || cu.username) + '님';
      if(sub) sub.textContent = (cu.affiliation || '2DQH') + (typeof isAdmin === 'function' && isAdmin() ? ' · 관리자' : '');
      if(ab){ ab.textContent = '로그아웃'; ab.onclick = function(){ m.classList.remove('open'); m.style.display='none'; if(typeof userLogout==='function') userLogout(); }; }
    } else {
      if(nm) nm.textContent = '비로그인 상태';
      if(sub) sub.textContent = '비로그인으로도 사용일지 작성 및 비품 대여가 가능합니다';
      if(ab){ ab.textContent = '로그인'; ab.onclick = function(){ m.classList.remove('open'); m.style.display='none'; if(typeof openModal==='function') openModal('login'); }; }
    }
    applyLang(localStorage.getItem('labstock_lang') || 'ko');
    m.classList.add('open');
    m.style.display = 'flex';
  };

  function bindSettings(){
    const deskLang = $('btnToggleLangDesktop'), sideSet = $('sidebarNavSettings');
    if(deskLang){
      deskLang.onclick = function(e){
        if(e){ e.preventDefault(); e.stopPropagation(); }
        const cur = localStorage.getItem('labstock_lang') || 'ko';
        const next = (cur === 'en') ? 'ko' : 'en';
        applyLang(next);
        toast(next === 'en' ? 'Switched to English.' : '한국어로 전환되었습니다.');
      };
    }
    if(sideSet) sideSet.onclick = function(e){ if(e){ e.preventDefault(); e.stopPropagation(); } openMobileSettingsModal(); };
    const tabBtn = $('bottomTabMenu');
    if(tabBtn){
      tabBtn.addEventListener('click', function(e){
        e.preventDefault();
        e.stopImmediatePropagation();
        openMobileSettingsModal();
      }, true);
    }
    const closeBtn = $('btnCloseMobileSettings');
    const modal = $('mobileSettingsModalBackdrop');
    if(closeBtn && modal) closeBtn.onclick = function(){ modal.classList.remove('open'); modal.style.display='none'; };
    if(modal) modal.onclick = function(e){ if(e.target === modal){ modal.classList.remove('open'); modal.style.display='none'; } };

    const th = $('btnMobSetTheme');
    if(th) th.onclick = function(){ if(typeof toggleTheme === 'function') toggleTheme(); };

    const bKo = $('btnMobLangKo'), bEn = $('btnMobLangEn');
    if(bKo) bKo.onclick = function(){ applyLang('ko'); toast('한국어로 전환되었습니다.'); };
    if(bEn) bEn.onclick = function(){ applyLang('en'); toast('Switched to English.'); };

    const hBtn = $('btnMobSetHelp');
    if(hBtn && modal) hBtn.onclick = function(e){
      if(e){ e.preventDefault(); e.stopPropagation(); }
      modal.classList.remove('open');
      modal.style.display = 'none';
      if(typeof showView === 'function') showView('help', { pushState: true });
      document.querySelectorAll('.view').forEach(function(v){
        const isHelp = (v.id === 'view-help');
        v.classList.toggle('active', isHelp);
        v.classList.toggle('hidden', !isHelp);
      });
      if(typeof switchHelpTab === 'function') switchHelpTab(typeof isAdmin === 'function' && isAdmin() ? 'admin' : 'user');
      if(typeof window.scrollTo === 'function') window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const mBtn = $('btnMobSetMail');
    if(mBtn && modal) mBtn.onclick = function(){ modal.classList.remove('open'); modal.style.display='none'; if(typeof openLabMailModal === 'function') openLabMailModal(); };

    const resetPrefsBtn = $('btnResetLocalPrefs');
    if(resetPrefsBtn){
      resetPrefsBtn.onclick = function(){
        const isEn = (localStorage.getItem('labstock_lang') || 'ko') === 'en';
        const msg = isEn
          ? 'Reset saved equipment forms and previous input values in this browser?\n(Your account login and saved logbooks are kept safe.)'
          : '이 브라우저에 저장된 장비 맞춤 양식과 이전 입력값을 기본값으로 되돌릴까요?\n(로그인 정보와 작성된 사용일지는 삭제되지 않습니다.)';
        if(typeof window.confirm === 'function' && !window.confirm(msg)) return;
        try {
          localStorage.removeItem('labstock_user_schema_override_v1');
          localStorage.removeItem('labstock_last_equip_log_v1');
          localStorage.removeItem('labstock_en_auto_cache_v1');
          localStorage.removeItem('labstock_en_auto_cache_v2');
          for(let i = localStorage.length - 1; i >= 0; i--){
            const k = localStorage.key(i);
            if(k && k.indexOf('xrd_last_') === 0) localStorage.removeItem(k);
          }
        } catch(_) {}
        try {
          Object.keys(autoEnCache).forEach(function(k){ delete autoEnCache[k]; });
        } catch(_) {}
        if(typeof resetXrdForm === 'function') resetXrdForm();
        if(typeof applyXrdLastSettingsToForm === 'function') applyXrdLastSettingsToForm();
        if(typeof renderQuickEquipTwoBtnBar === 'function' && typeof currentSelectedEquipment !== 'undefined'){
          renderQuickEquipTwoBtnBar(currentSelectedEquipment);
        }
        if(window.LabEquipmentEngine && typeof currentSelectedEquipment !== 'undefined' && currentSelectedEquipment !== 'EQ-XRD-01'){
          window.LabEquipmentEngine.renderDynamicWorkspace(currentSelectedEquipment);
        }
        applyLang(localStorage.getItem('labstock_lang') || 'ko');
        toast(isEn ? '↺ Saved equipment forms and input settings reset.' : '↺ 저장된 장비 양식과 이전 입력값을 초기화했습니다.');
      };
    }

    let langTimer = null;
    try {
      const mo = new MutationObserver(function(){
        if((localStorage.getItem('labstock_lang') || 'ko') !== 'en') return;
        clearTimeout(langTimer);
        langTimer = setTimeout(function(){ translateDomTexts(true); }, 60);
      });
      mo.observe(document.body, { childList: true, subtree: true });
    } catch(_) {}

    applyLang(localStorage.getItem('labstock_lang') || 'ko');
  }

  const _origSv = window.showView;
  if(typeof _origSv === 'function'){
    window.showView = function(){
      const res = _origSv.apply(this, arguments);
      if(localStorage.getItem('labstock_lang') === 'en') setTimeout(function(){ translateDomTexts(true); }, 60);
      return res;
    };
  }
  const _origSelEq = window.selectResearchEquipment;
  if(typeof _origSelEq === 'function'){
    window.selectResearchEquipment = function(){
      const res = _origSelEq.apply(this, arguments);
      if(localStorage.getItem('labstock_lang') === 'en') setTimeout(function(){ translateDomTexts(true); }, 60);
      return res;
    };
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindSettings);
  else bindSettings();
})();

