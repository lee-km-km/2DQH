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
    ['성균관대 SESS 연구장비', 'SKKU SESS Research Equipment'],
    ['핵심 예약 장비 4종 (HR-XRD · OM · UV-Vis · FT-IR)', 'Core 4 Equipment (HR-XRD · OM · UV-Vis · FT-IR)'],
    ['전체 장비 보기', 'Show All Equipment'],
    ['핵심 4종만 보기', 'Core 4 Only'],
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
    ['비회원 (로그인 필요)', 'Guest (Login Required)'],
    ['로그인 후 장비 예약 및 로그북 작성 가능', 'Log in to book equipment and write logbooks'],
    ['화면 테마', 'Theme'],
    ['언어 (Language)', 'Language'],
    ['업무 메일 발송 (관리자)', 'Lab Mail (Admin Only)'],
    ['직접사용 (자율운영)', 'Self-Service'],
    ['직접사용', 'Self-Service'],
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
    ['기한 확인 필요', 'Check Due Date'],
    ['누적 대여 건수', 'Total Loans'],
    ['실시간 운용', 'Live Operation'],
    ['실시간 비품 대여 현황', 'Live Equipment Loans'],
    ['실시간 비품 대여 및 반납 관리', 'Live Equipment Loan & Return Management'],
    ['비품·대여 종합 현황', 'Equipment & Loan Overview'],
    ['실시간 대여 현황', 'Live Loans'],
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
    ['활용', 'Active'],
    ['비활용', 'Inactive'],
    ['인기 비품 TOP 5 & 누적 대여 빈도', 'Top 5 Equipment & Loan Frequency'],
    ['대여 기록이 충분하지 않습니다.', 'Not enough loan records yet.'],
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
    ['📢 SESS 공지사항 · 교육·세미나 · 자료실', '📢 SESS Notices · Seminars · Resources'],
    ['📌 SESS 공지사항', '📌 SESS Notices'],
    ['🎓 교육 및 세미나', '🎓 Seminars & Training'],
    ['📁 SESS 자료실 · 양식', '📁 SESS Resources & Forms'],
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
    ['로그북 작성', 'Logbook Written'],
    ['예약반영', 'From Booking'],
    ['클릭하여 펼치기', 'Click to Expand'],
    ['총 누적 가동시간', 'Total Runtime'],
    ['누적 측정 세션', 'Total Sessions'],
    ['현재 장비 상태', 'Equipment Status'],
    ['이상/점검 필요', 'Issues / Check'],
    ['대기 중 (Idle)', 'Idle'],
    ['건 대여 중', ' borrowed'],
    ['구분:', 'Category:'],
    ['특성조건:', 'Properties:'],
    ['위험물', 'Hazardous'],
    ['비위험물', 'Non-Hazardous'],
    ['최신순', 'Newest First'],
    ['제품명순', 'By Name'],
    ['제품 통합 EXCEL', 'All Chemicals EXCEL'],
    ['특별관리물질고지', 'Special Substance Notice'],
    ['특별관리물질취급일지', 'Special Substance Log'],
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
    ['대여 내역이 없습니다.', 'No active loans found.'],
    ['모든 상태', 'All Statuses']
  ];
  KO_EN_PHRASES.sort(function(a, b){ return b[0].length - a[0].length; });

  const KO_EN_RULES = KO_EN_PHRASES.map(function(pair){
    const ko = pair[0];
    const en = pair[1];
    const esc = ko.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pre = /^[가-힣]/.test(ko) ? '(?<![가-힣])' : '';
    const post = /[가-힣]$/.test(ko) ? '(?![가-힣])' : '';
    return { ko: ko, en: en, re: new RegExp(pre + esc + post, 'g') };
  });

  const AUTO_EN_CACHE_KEY = 'labstock_en_auto_cache_v1';
  const autoEnCache = (function(){
    try {
      const c = JSON.parse(localStorage.getItem(AUTO_EN_CACHE_KEY) || '{}');
      return (c && typeof c === 'object') ? c : {};
    } catch(_) { return {}; }
  })();
  const pendingAutoTexts = new Set();
  let autoTransTimer = null;

  function applyDictAndCache(str){
    const rawTrim = String(str || '').trim();
    if(rawTrim === '표') return str.replace('표', 'Table');
    if(rawTrim === '단위') return str.replace('단위', 'Unit');
    if(rawTrim === '총') return str.replace('총', 'Total');
    if(rawTrim === '건') return str.replace('건', 'items');
    if(rawTrim && autoEnCache[rawTrim]){
      return str.replace(rawTrim, autoEnCache[rawTrim]);
    }
    let txt = str;
    txt = txt.replace(/총\s*(\d+)\s*건/g, 'Total $1 items');
    txt = txt.replace(/(\d+)\s*건\s*가동/g, '$1 active');
    txt = txt.replace(/(\d+)\s*건/g, '$1 items');
    txt = txt.replace(/(\d+(?:\.\d+)?)\s*분\s*이상/g, '$1+ min');
    txt = txt.replace(/(\d+(?:\.\d+)?)\s*시간\s*이상/g, '$1+ hr');
    txt = txt.replace(/(\d+)\s*개\s*이상/g, '$1+ pcs');
    txt = txt.replace(/(\d+)\s*개/g, '$1 pcs');
    for(let i = 0; i < KO_EN_RULES.length; i++){
      const rule = KO_EN_RULES[i];
      if(txt.indexOf(rule.ko) >= 0) txt = txt.replace(rule.re, rule.en);
    }
    const postTrim = txt.trim();
    if(postTrim && autoEnCache[postTrim]){
      txt = txt.replace(postTrim, autoEnCache[postTrim]);
    }
    return txt;
  }

  let _activeTranslateCtrl = null;
  function flushAutoTranslateQueue(){
    if((localStorage.getItem('labstock_lang') || 'ko') !== 'en') return;
    const batch = Array.from(pendingAutoTexts).filter(function(t){ return !autoEnCache[t] && /[가-힣]/.test(t); }).slice(0, 40);
    if(!batch.length) return;
    batch.forEach(function(t){ pendingAutoTexts.delete(t); });
    if(_activeTranslateCtrl){
      try { _activeTranslateCtrl.abort(); } catch(_) {}
    }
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
      if(pendingAutoTexts.size > 0){
        setTimeout(flushAutoTranslateQueue, 80);
      }
    }).catch(function(err){
      if(err && err.name === 'AbortError'){
        batch.forEach(function(t){ pendingAutoTexts.add(t); });
      }
    }).finally(function(){
      if(_activeTranslateCtrl === ctrl) _activeTranslateCtrl = null;
      if(ctrl && window._labAbort) window._labAbort.release('translate', ctrl);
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
    setTxt('#sidebarNavCatalog span:last-child', '연구장비 포털', 'Equipment Portal');
    setTxt('#sidebarNavAnalytics span:last-child', '장비 운영 통계', 'Equipment Analytics');
    setTxt('#sidebarNavDashboard span:last-child', '비품 통계', 'Asset Stats');
    setTxt('#sidebarNavAdmin span:last-child', '관리자 메뉴', 'Admin Menu');
    setTxt('#sidebarNavHelp span:last-child', '도움말', 'Help & Guide');
    setTxt('#sidebarNavSettings span:last-child', '설정', 'Settings');
    setTxt('#loginBtn', '로그인 / 회원가입', 'Login / Sign Up');
    setTxt('#logoutBtn', '로그아웃', 'Logout');
    setTxt('#btnTopSwitchLogbook .mod-label', '연구장비', 'Reservation');
    setTxt('#btnTopSwitchInventory .mod-label', '비품·소모품', 'Inventory');
    setTxt('#view-inventory .page-head h1', '비품', 'Equipment');
    setTxt('#view-consumables .page-head h1', '소모품', 'Consumables');
    setTxt('#view-chemicals .page-head h1', '특수물질 & 시약', 'Chemicals & Reagents');
    if(typeof currentHubView !== 'undefined' && currentHubView === 'analytics'){
      setTxt('#view-logbook .page-head h1', '📊 장비 운영 통계', '📊 Equipment Analytics');
      setTxt('#equipmentTotalBadge', '관리자 통합 통계', 'Admin Analytics');
    } else {
      setTxt('#view-logbook .page-head h1', '🔬 연구장비 운영 포털', '🔬 Equipment Portal');
      setTxt('#equipmentTotalBadge', '연구장비 목록', 'Equipment List');
    }
    setTxt('#view-help .help-hero-title', '📖 IBS 2DQH 연구포털 & 전자로그북 도움말', '📖 IBS 2DQH Research Portal & Logbook Guide');
    const deskLangBtn = $('btnToggleLangDesktop');
    if(deskLangBtn){
      deskLangBtn.textContent = isEn ? '🌐 한국어' : '🌐 EN';
      deskLangBtn.setAttribute('aria-pressed', isEn ? 'true' : 'false');
    }
    setTxt('#mobileSettingsModalBackdrop .modal-head h3', '⚙️ 설정 및 가이드', '⚙️ Settings & Guide');
    setTxt('#btnMobSetHelp span:first-child', '📖 도움말 & 이용 가이드', '📖 Help & User Guide');
    setTxt('#btnMobSetMail span:first-child', '✉️ 업무 메일 발송 (관리자)', '✉️ Lab Mail (Admin)');
    if(typeof renderQuickEquipTwoBtnBar === 'function' && typeof currentSelectedEquipment !== 'undefined'){
      renderQuickEquipTwoBtnBar(currentSelectedEquipment);
    }
    translateDomTexts(isEn);

    const bKo = $('btnMobLangKo'), bEn = $('btnMobLangEn');
    if(bKo){ bKo.classList.toggle('is-active-lang', !isEn); bKo.style.background = !isEn ? '#2563eb' : ''; bKo.style.color = !isEn ? '#fff' : ''; }
    if(bEn){ bEn.classList.toggle('is-active-lang', isEn); bEn.style.background = isEn ? '#2563eb' : ''; bEn.style.color = isEn ? '#fff' : ''; }
    if(typeof renderEquipmentPortalGrid === 'function') renderEquipmentPortalGrid();
    if(typeof currentHubView !== 'undefined' && currentHubView === 'analytics' && typeof renderEquipmentAnalyticsDashboard === 'function'){
      renderEquipmentAnalyticsDashboard();
    }
    if(typeof renderXrdLogs === 'function') renderXrdLogs();
    if(typeof renderGenbaroBookingPanel === 'function' && typeof currentSelectedEquipment !== 'undefined'){
      renderGenbaroBookingPanel(currentSelectedEquipment);
    }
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
      if(nm) nm.textContent = '비회원 (로그인 필요)';
      if(sub) sub.textContent = '로그인 후 장비 예약 및 로그북 작성 가능';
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

