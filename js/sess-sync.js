// ==========================================================================
// [캘린더형 날짜 선택 캘린더 & 30분 단위 예약 타임슬롯 (핵심 4종 장비)]
// ==========================================================================
(function initGenbaroBookingModule(){
  const DEFAULT_BOOKING_IDS = ['EQ-XRD-01', 'EQ-OM-ZEISS', 'EQ-UVVIS-01', 'EQ-FTIR-01'];
  window.getBookingEnabledEqIds = function(){
    const set = new Set();
    if(window.LabEquipmentEngine && typeof window.LabEquipmentEngine.getConfigMap === 'function'){
      const cm = window.LabEquipmentEngine.getConfigMap();
      const presets = window.LabEquipmentEngine.PRESET_PROFILES || {};
      const allIds = Array.from(new Set(Object.keys(presets).concat(Object.keys(cm))));
      allIds.forEach(function(id){
        const cfg = cm[id];
        if(cfg && typeof cfg.booking_enabled === 'boolean'){
          if(cfg.booking_enabled) set.add(id);
        } else if((presets[id] && presets[id].booking) || DEFAULT_BOOKING_IDS.indexOf(id) >= 0){
          set.add(id);
        }
      });
    } else {
      DEFAULT_BOOKING_IDS.forEach(function(id){ set.add(id); });
    }
    return Array.from(set);
  };
  const TARGET_IDS = DEFAULT_BOOKING_IDS;
  const BOOKING_KEY = 'labstock_equip_bookings_v1';
  const TIME_SLOTS = [
    '08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30',
    '12:00','12:30','13:00','13:30','14:00','14:30',
    '15:00','15:30','16:00','16:30','17:00','17:30',
    '18:00','18:30','19:00','19:30','20:00','20:30','21:00','21:30'
  ];

  const now0 = new Date();
  let viewYear = now0.getFullYear();
  let viewMonth = now0.getMonth() + 1;
  let selectedDate = today();
  let pickedSlots = [];
  let gbViewMode = 'detail'; // 'all' | 'detail'
  let gbFilter = 'all';      // 'all' | 'mine' | 'avail'

  const SESS_CACHE_KEY = 'labstock_sess_cache_v1';
  const SESS_META_KEY = 'labstock_sess_meta_v1';
  const sessMonthCache = (function(){
    try {
      const saved = JSON.parse(localStorage.getItem(SESS_CACHE_KEY) || '{}');
      return (saved && typeof saved === 'object') ? saved : {};
    } catch(_) { return {}; }
  })();
  const sessMonthMeta = (function(){
    try {
      const saved = JSON.parse(localStorage.getItem(SESS_META_KEY) || '{}');
      return (saved && typeof saved === 'object') ? saved : {};
    } catch(_) { return {}; }
  })();
  function saveSessMonthCache(){
    try {
      localStorage.setItem(SESS_CACHE_KEY, JSON.stringify(sessMonthCache));
      localStorage.setItem(SESS_META_KEY, JSON.stringify(sessMonthMeta));
    } catch(_) {}
  }
  const sessRefreshedThisSession = {};

  async function saveSessMonthToSupabase(mKey, items, updatedAt){
    if(typeof db === 'undefined' || !db || !Array.isArray(items)) return;
    try {
      const payload = {
        equipment_id: 'SESS',
        equipment_code: 'SESS_MONTH_CACHE',
        used_on: mKey + '-01',
        duration_min: items.length,
        user_name: 'SYSTEM',
        notes: JSON.stringify({ updatedAt: updatedAt || Date.now(), items: items })
      };
      const { data: rows } = await db.from('equipment_sessions')
        .select('id, notes')
        .eq('equipment_code', 'SESS_MONTH_CACHE')
        .eq('used_on', mKey + '-01');
      // Guard against overwriting an existing cache that holds more fromAsis records unless intentional removal
      if(Array.isArray(rows) && rows.length === 1 && rows[0].id){
        await db.from('equipment_sessions').update(payload).eq('id', rows[0].id);
        return;
      }
      if(Array.isArray(rows) && rows.length > 1){
        await db.from('equipment_sessions')
          .delete()
          .eq('equipment_code', 'SESS_MONTH_CACHE')
          .eq('used_on', mKey + '-01');
      }
      await db.from('equipment_sessions').insert(payload);
    } catch(_) {}
  }
  window.removeSessBookingFromCache = async function(dateStr, reservNo){
    const mKey = String(dateStr || '').slice(0, 7);
    if(!mKey || !Array.isArray(sessMonthCache[mKey])) return;
    const targetNo = String(reservNo || '').trim();
    const next = sessMonthCache[mKey].filter(function(it){
      if(!it) return false;
      if(targetNo && String(it.reservNo || '').trim() === targetNo) return false;
      return true;
    });
    if(next.length !== sessMonthCache[mKey].length){
      sessMonthCache[mKey] = next;
      const nowTs = Date.now();
      sessMonthMeta[mKey] = nowTs;
      saveSessMonthCache();
      await saveSessMonthToSupabase(mKey, next, nowTs);
    }
  };

  let _sessSupaLoaded = false;
  let _sessSupaInFlight = null;
  window.syncAllSessCacheFromSupabase = async function(force){
    if((_sessSupaLoaded && !force) || typeof db === 'undefined' || !db) return;
    // Return existing in-flight promise so concurrent callers (fetchSessBookings) never race past with empty cache
    if(_sessSupaInFlight && !force) return _sessSupaInFlight;
    _sessSupaInFlight = (async function(){
      try {
        const { data, error } = await db.from('equipment_sessions')
          .select('used_on, notes')
          .eq('equipment_code', 'SESS_MONTH_CACHE');
        if(!error && Array.isArray(data)){
          _sessSupaLoaded = true;
          let changed = false;
          data.forEach(function(row){
            const mKey = String(row.used_on || '').slice(0, 7);
            if(!mKey || mKey.length !== 7) return;
            try {
              const parsed = JSON.parse(row.notes || '{}');
              const items = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.items) ? parsed.items : null);
              const updatedAt = (parsed && parsed.updatedAt) ? Number(parsed.updatedAt) : 0;
              if(items && (!Array.isArray(sessMonthCache[mKey]) || updatedAt >= (sessMonthMeta[mKey] || 0))){
                sessMonthCache[mKey] = items;
                sessMonthMeta[mKey] = updatedAt || Date.now();
                changed = true;
              }
            } catch(_) {}
          });
          if(changed){
            saveSessMonthCache();
            const activeEq = (typeof currentSelectedEquipment !== 'undefined' && currentSelectedEquipment) ? currentSelectedEquipment : 'EQ-XRD-01';
            if(typeof renderGenbaroBookingPanel === 'function') renderGenbaroBookingPanel(activeEq);
            if(typeof renderQuickEquipTwoBtnBar === 'function') renderQuickEquipTwoBtnBar(activeEq);
            if(typeof renderXrdLogs === 'function') renderXrdLogs();
            if(typeof renderEquipmentAnalyticsDashboard === 'function' && typeof currentHubView !== 'undefined' && currentHubView === 'analytics'){
              renderEquipmentAnalyticsDashboard();
            }
          }
        }
      } catch(_) {
      } finally {
        _sessSupaInFlight = null;
      }
    })();
    return _sessSupaInFlight;
  };
  setTimeout(function(){ if(typeof window.syncAllSessCacheFromSupabase === 'function') window.syncAllSessCacheFromSupabase(); }, 300);

  function matchSessEquipment(eqId, sessItem){
    const rawStr = ((sessItem.equipShortNm || '') + ' ' + (sessItem.equipEngNm || '') + ' ' + (sessItem.equipKorNm || '')).toLowerCase();
    const sHay = rawStr.replace(/[^a-z0-9가-힣]/g, '');
    if(!sHay) return false;
    if(eqId === 'EQ-XRD-01') return sHay.includes('hrxrd') || sHay.includes('diffractometer') || rawStr.includes('x-선 회절') || rawStr.includes('smartlab');
    if(eqId === 'EQ-FTIR-01') return sHay.includes('ftir') || sHay.includes('vertex');
    if(eqId === 'EQ-UVVIS-01') return sHay.includes('uvvis') || /\buv[-\s]?vis\b/i.test(rawStr);
    if(eqId === 'EQ-OM-ZEISS') return sHay.includes('zeiss') || sHay.includes('opticalmicroscope') || /\bom\b/i.test(rawStr);
    const eqObj = (typeof researchEquipments !== 'undefined' && Array.isArray(researchEquipments))
      ? researchEquipments.find(function(e){ return e.id === eqId; })
      : null;
    const eqCode = (eqObj ? eqObj.code : eqId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if(!eqCode) return false;
    const tokens = rawStr.split(/[^a-z0-9가-힣]+/).filter(Boolean);
    if(tokens.indexOf(eqCode) >= 0) return true;
    return eqCode.length >= 5 && sHay.includes(eqCode);
  }

  window._getAllSessMonthItems = function(){
    let out = [];
    Object.keys(sessMonthCache).forEach(function(k){
      if(Array.isArray(sessMonthCache[k])) out = out.concat(sessMonthCache[k]);
    });
    return out;
  };
  window._matchSessEq = matchSessEquipment;

  const syncedUnloggedKeys = new Set();
  window.syncUnloggedBookingsToSupabase = async function(targetEqId){
    if(typeof db === 'undefined' || !db || typeof window.getUnloggedBookingLogs !== 'function') return;
    const targets = targetEqId ? [targetEqId] : (typeof window.getBookingEnabledEqIds === 'function' ? window.getBookingEnabledEqIds() : TARGET_IDS);
    for(let i = 0; i < targets.length; i++){
      const eqId = targets[i];
      if(eqId === 'EQ-XRD-01' && typeof xrdLogs !== 'undefined' && Array.isArray(xrdLogs)){
        const unlogged = window.getUnloggedBookingLogs('EQ-XRD-01', xrdLogs);
        for(let j = 0; j < unlogged.length; j++){
          const u = unlogged[j];
          const k = 'XRD|' + (u.reservation_no || (u.used_on + '|' + u.start_time + '|' + u.user_name));
          if(syncedUnloggedKeys.has(k)) continue;
          syncedUnloggedKeys.add(k);
          const resolvedUnlog = (window.LabUserResolver && typeof window.LabUserResolver.resolveRecord === 'function')
            ? window.LabUserResolver.resolveRecord(u)
            : u;
          const payload = {
            reservation_no: u.reservation_no || '',
            used_on: u.used_on,
            start_time: u.start_time,
            end_time: u.end_time || null,
            duration_min: u.duration_min || null,
            status: 'unlogged_booking',
            chiller_start: null,
            chiller_end: null,
            vacuum_start: null,
            vacuum_end: null,
            xray_max_ok: null,
            xray_min_ok: null,
            position_ok: null,
            align: '',
            scan_type: '',
            sample_name: '',
            meas_info: '',
            sample_count: 1,
            affiliation: resolvedUnlog.affiliation || u.affiliation || '',
            user_name: resolvedUnlog.user_name || u.user_name || '',
            professor: resolvedUnlog.professor || u.professor || '',
            memo: u.memo || '',
            updated_at: new Date().toISOString()
          };
          try {
            const { data: ins, error: err } = await db.from('xrd_logs').insert(payload).select();
            if(!err && ins && ins[0]){
              xrdLogs.unshift(ins[0]);
              try { localStorage.setItem('labstock_xrd_logs', JSON.stringify(xrdLogs)); } catch(_) {}
            }
          } catch(_) {}
        }
      } else if(typeof equipmentSessions !== 'undefined' && Array.isArray(equipmentSessions)){
        const eqObj = (researchEquipments || []).find(function(e){ return e.id === eqId; }) || { id: eqId, code: eqId };
        const eqTable = (window.LabEquipmentEngine && typeof window.LabEquipmentEngine.getTableName === 'function')
          ? window.LabEquipmentEngine.getTableName(eqId)
          : 'equipment_sessions';
        const existingForEq = equipmentSessions.filter(function(s){
          return s.equipment_code !== 'BOOKING' && s.equipment_code !== 'ACTIVE_USE' && s.equipment_code !== 'VIP_CONFIG' && s.equipment_code !== 'SESS_MONTH_CACHE' && s.equipment_code !== 'SESS_PORTAL_META' &&
            (s.equipment_id === eqId || s.equipment_code === eqObj.code || s.source_table === eqTable);
        });
        const unlogged = window.getUnloggedBookingLogs(eqId, existingForEq);
        for(let j = 0; j < unlogged.length; j++){
          const u = unlogged[j];
          const k = eqId + '|' + (u.reservation_no || (u.used_on + '|' + u.start_time + '|' + u.user_name));
          if(syncedUnloggedKeys.has(k)) continue;
          syncedUnloggedKeys.add(k);
          const resolvedUnlog = (window.LabUserResolver && typeof window.LabUserResolver.resolveRecord === 'function')
            ? window.LabUserResolver.resolveRecord(u)
            : u;
          const payload = {
            equipment_id: eqId,
            equipment_code: eqObj.code || eqId,
            reservation_no: u.reservation_no || '',
            used_on: u.used_on,
            start_time: u.start_time,
            end_time: u.end_time || null,
            duration_min: u.duration_min || null,
            user_name: resolvedUnlog.user_name || u.user_name || '',
            affiliation: resolvedUnlog.affiliation || u.affiliation || '',
            professor: resolvedUnlog.professor || u.professor || '',
            sample_name: '',
            sample_count: 1,
            scan_type: '',
            status: 'unlogged_booking',
            memo: u.memo || '',
            notes: u.memo || ''
          };
          try {
            const { data: ins, error: err } = await db.from(eqTable).insert(payload).select();
            if(!err && ins && ins[0]){
              ins[0].source_table = eqTable;
              equipmentSessions.unshift(ins[0]);
              try { localStorage.setItem('labstock_equipment_sessions', JSON.stringify(equipmentSessions)); } catch(_) {}
            }
          } catch(_) {}
        }
      }
    }
  };

  window.importSessAsisRows = async function(rows){
    if(!Array.isArray(rows) || rows.length < 2){
      toast('⚠️ 유효한 SESS 예약 데이터가 없습니다.');
      return;
    }
    const hdr = rows[0].map(function(h){ return String(h || '').trim(); });
    const idx = function(name){ return hdr.indexOf(name); };
    const iNo = idx('예약번호');
    const iState = idx('진행상태');
    const iEqShort = idx('기기명(약자)');
    const iApplicant = idx('신청자');
    const iProf = idx('지도교수');
    const iStartDate = idx('예약확정시작일');
    const iStartTm = iStartDate >= 0 ? iStartDate + 1 : -1;
    const iEndDate = idx('예약확정종료일');
    const iEndTm = iEndDate >= 0 ? iEndDate + 1 : -1;
    const iScope = idx('구분');
    const iCompany = idx('회사명');
    const iRealUser = idx('실이용자명');
    const iEqName = idx('기기명');

    if(iNo < 0 || iStartDate < 0){
      toast('⚠️ SESS 관리자 예약 엑셀/CSV 형식(예약번호, 예약확정시작일 헤더)이 아닙니다.');
      return;
    }

    let canceled = 0, zeroMin = 0, imported = 0;
    const byMonth = {};
    const seenNo = new Set();

    const toSlots = function(sTm, eTm){
      const sMin = Math.floor(timeToMin(sTm) / 30) * 30;
      const eMin = Math.ceil(timeToMin(eTm) / 30) * 30;
      const out = [];
      for(let m = sMin; m < eMin; m += 30) out.push(minToTime(m));
      return out;
    };

    for(let r = 1; r < rows.length; r++){
      const cols = rows[r];
      if(!cols || cols.length < 10) continue;
      const rNo = String(cols[iNo] || '').trim();
      if(!rNo || seenNo.has(rNo)) continue;
      seenNo.add(rNo);
      const state = iState >= 0 ? String(cols[iState] || '').trim() : '';
      if(state === '예약취소'){ canceled++; continue; }

      const sDate = String(cols[iStartDate] || '').trim().replace(/\//g, '-').slice(0, 10);
      const eDate = iEndDate >= 0 ? String(cols[iEndDate] || '').trim().replace(/\//g, '-').slice(0, 10) : sDate;
      const sTm = String(cols[iStartTm] || '').trim().slice(0, 5);
      let eTm = iEndTm >= 0 ? String(cols[iEndTm] || '').trim().slice(0, 5) : '';
      if(!sDate || !sTm || !eTm) continue;
      if(eDate > sDate && eTm === '00:00') eTm = '24:00';
      if(sDate === eDate && sTm === eTm){ zeroMin++; continue; }

      const realU = iRealUser >= 0 ? String(cols[iRealUser] || '').trim() : '';
      const appU = iApplicant >= 0 ? String(cols[iApplicant] || '').trim() : '';
      const user = realU || appU || 'SESS 예약자';
      const prof = iProf >= 0 ? String(cols[iProf] || '').trim() : '';
      const scope = iScope >= 0 ? String(cols[iScope] || '').trim() : '';
      const comp = iCompany >= 0 ? String(cols[iCompany] || '').trim() : '';
      const campusType = /교외|외부|타교|타대학|기업|산업체/i.test(scope) ? '교외' : (/교내|학내/i.test(scope) ? '교내' : '');
      const eqShort = iEqShort >= 0 ? String(cols[iEqShort] || 'HRXRD').trim() : 'HRXRD';
      const eqKor = iEqName >= 0 ? String(cols[iEqName] || '고분해능 X-선 회절분석시스템').trim() : '고분해능 X-선 회절분석시스템';

      const mKey = sDate.slice(0, 7);
      if(!byMonth[mKey]) byMonth[mKey] = [];
      byMonth[mKey].push({
        reservNo: rNo,
        equipEngNm: eqShort.toUpperCase().includes('XRD') ? 'X-Ray Diffractometer System' : eqShort,
        equipShortNm: eqShort,
        equipKorNm: eqKor,
        user: user,
        professor: prof,
        affiliation: [comp, scope].filter(Boolean).join(' · '),
        campus_type: campusType,
        date: sDate,
        startTm: sTm,
        endTm: eTm,
        slots: toSlots(sTm, eTm),
        space: '실험실',
        fromAsis: true
      });
      imported++;
    }

    if(typeof window.syncAllSessCacheFromSupabase === 'function'){
      await window.syncAllSessCacheFromSupabase(true);
    }
    const nowTs = Date.now();
    const mKeys = Object.keys(byMonth).sort();
    for(let i = 0; i < mKeys.length; i++){
      const mKey = mKeys[i];
      const newItems = byMonth[mKey];
      const eqSet = new Set(newItems.map(function(it){ return String(it.equipShortNm || '').toUpperCase(); }));
      const newRNoSet = new Set(newItems.map(function(it){ return String(it.reservNo || ''); }).filter(Boolean));
      const maxAsisDate = newItems.reduce(function(mx, it){ return (it.date && it.date > mx) ? it.date : mx; }, '');
      const existing = Array.isArray(sessMonthCache[mKey]) ? sessMonthCache[mKey] : [];
      const kept = existing.filter(function(it){
        const rNo = String(it.reservNo || '');
        if(rNo && newRNoSet.has(rNo)) return false;
        if(it.date && maxAsisDate && it.date > maxAsisDate) return true;
        return !eqSet.has(String(it.equipShortNm || '').toUpperCase());
      });
      const merged = kept.concat(newItems);
      sessMonthCache[mKey] = merged;
      sessMonthMeta[mKey] = nowTs;
      sessRefreshedThisSession[mKey] = true;
      await saveSessMonthToSupabase(mKey, merged, nowTs);
    }
    saveSessMonthCache();

    let enrichedSummary = null;
    if(window.LabUserResolver && typeof window.LabUserResolver.enrichStoredLogs === 'function'){
      try {
        enrichedSummary = await window.LabUserResolver.enrichStoredLogs({ overwriteWithProfile: false });
      } catch(_) {}
    }

    const activeEq = (typeof currentSelectedEquipment !== 'undefined' && currentSelectedEquipment) ? currentSelectedEquipment : 'EQ-XRD-01';
    if(typeof renderGenbaroBookingPanel === 'function') renderGenbaroBookingPanel(activeEq);
    if(typeof renderQuickEquipTwoBtnBar === 'function') renderQuickEquipTwoBtnBar(activeEq);
    if(typeof renderXrdLogs === 'function') renderXrdLogs();
    if(typeof renderAdminUnloggedPanel === 'function') renderAdminUnloggedPanel();
    if(typeof renderEquipmentAnalyticsDashboard === 'function') renderEquipmentAnalyticsDashboard();
    if(typeof window.syncUnloggedBookingsToSupabase === 'function'){
      window.syncUnloggedBookingsToSupabase().catch(function(){});
    }
    const enrichTxt = (enrichedSummary && enrichedSummary.localUpdated > 0)
      ? (' · 기존 일지 ' + enrichedSummary.localUpdated + '건 자동 보완')
      : '';
    toast('✓ SESS 엑셀 반영 완료: ' + imported + '건 (취소 ' + canceled + '건 · 0분 ' + zeroMin + '건 제외' + enrichTxt + ')');
  };

  window.handleSessAsisExcelFile = function(file){
    if(!file) return;
    if(typeof XLSX === 'undefined'){
      toast('엑셀 파서(SheetJS)를 불러오는 중입니다. 잠시 후 다시 시도해주세요.');
      return;
    }
    const reader = new FileReader();
    reader.onload = function(e){
      try {
        const data = new Uint8Array(e.target.result);
        const wb = XLSX.read(data, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' });
        window.importSessAsisRows(rows);
      } catch(err){
        toast('⚠️ 파일 파싱 실패: ' + (err && err.message ? err.message : '형식을 확인해주세요.'));
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const _analyticsCheckedKeys = {};
  window.ensureSessBookingsForAnalytics = async function(year, month, period){
    const chkKey = year + '-' + month + '-' + (period || 'month');
    if(_analyticsCheckedKeys[chkKey]) return;
    _analyticsCheckedKeys[chkKey] = true;
    const months = [month];
    if(period === 'year'){
      const nowY = new Date().getFullYear();
      const maxM = (year === nowY) ? (new Date().getMonth() + 1) : 12;
      for(let m = maxM; m >= 1; m--){
        if(m !== month) months.push(m);
      }
    }
    const nowD2 = new Date();
    const curMKey = nowD2.getFullYear() + '-' + pad(nowD2.getMonth() + 1);
    const toFetch = months.filter(function(m){
      const mKey = year + '-' + pad(m);
      if(!Array.isArray(sessMonthCache[mKey])) return true;
      return (mKey >= curMKey && !sessRefreshedThisSession[mKey]);
    });
    if(!toFetch.length) return;

    // 현재 월 우선 조회 후 미캐시 과거 월은 순차(부하 방지)로 보충
    await fetchSessBookings(year, toFetch[0], 'EQ-XRD-01');
    for(let i = 1; i < toFetch.length; i++){
      await fetchSessBookings(year, toFetch[i], 'EQ-XRD-01');
    }
    if(typeof renderXrdLogs === 'function') renderXrdLogs();
    if(typeof renderEquipmentAnalyticsDashboard === 'function' && typeof currentHubView !== 'undefined' && currentHubView === 'analytics'){
      renderEquipmentAnalyticsDashboard();
    }
    if(typeof window.syncUnloggedBookingsToSupabase === 'function'){
      window.syncUnloggedBookingsToSupabase().catch(function(){});
    }
  };

  window.isBookingMatchedByRealLog = function(unloggedRow, realLog){
    if(!unloggedRow || !realLog) return false;
    const rNo1 = String(unloggedRow.reservation_no || '').trim();
    const rNo2 = String(realLog.reservation_no || '').trim();
    if(rNo1 && rNo2 && rNo1 === rNo2) return true;
    const d1 = String(unloggedRow.used_on || '').slice(0, 10);
    const d2 = String(realLog.used_on || (realLog.created_at ? realLog.created_at.slice(0, 10) : '')).slice(0, 10);
    if(!d1 || !d2 || d1 !== d2) return false;
    const normU = function(s){ return String(s || '').replace(/\s+/g, '').toLowerCase(); };
    const u1 = normU(unloggedRow.user_name);
    const u2 = normU(realLog.user_name || realLog.operator_name);
    if(u1 && u2 && u1 === u2) return true;
    const s1 = timeToMin(String(unloggedRow.start_time || '00:00').slice(0, 5));
    const e1 = unloggedRow.end_time ? timeToMin(String(unloggedRow.end_time).slice(0, 5)) : (s1 + (Number(unloggedRow.duration_min) || 60));
    const s2 = timeToMin(String(realLog.start_time || '00:00').slice(0, 5));
    const e2 = realLog.end_time ? timeToMin(String(realLog.end_time).slice(0, 5)) : (s2 + (Number(realLog.duration_min) || 60));
    return (s1 < e2 && e1 > s2);
  };

  window.filterOutSupersededUnlogged = function(logs){
    const arr = Array.isArray(logs) ? logs : [];
    const realLogs = arr.filter(function(l){ return l && l.status !== 'unlogged_booking' && !l.is_unlogged_booking; });
    return arr.filter(function(l){
      if(!l) return false;
      if(l.status !== 'unlogged_booking' && !l.is_unlogged_booking) return true;
      return !realLogs.some(function(r){
        if(l.equipment_id && r.equipment_id && l.equipment_id !== r.equipment_id) return false;
        return window.isBookingMatchedByRealLog(l, r);
      });
    });
  };

  window.dedupeUnloggedBookingsForRealLog = function(eqId, realLog){
    if(!realLog) return;
    if(eqId === 'EQ-XRD-01' && typeof xrdLogs !== 'undefined' && Array.isArray(xrdLogs)){
      const toRemoveIds = [];
      for(let i = xrdLogs.length - 1; i >= 0; i--){
        const row = xrdLogs[i];
        if(row && row.status === 'unlogged_booking' && window.isBookingMatchedByRealLog(row, realLog)){
          if(!realLog.reservation_no && row.reservation_no) realLog.reservation_no = row.reservation_no;
          if(row.id) toRemoveIds.push(row.id);
          xrdLogs.splice(i, 1);
        }
      }
      if(toRemoveIds.length){
        try { localStorage.setItem('labstock_xrd_logs', JSON.stringify(xrdLogs)); } catch(_) {}
        if(typeof db !== 'undefined' && db){
          toRemoveIds.forEach(function(rid){
            db.from('xrd_logs').delete().eq('id', rid).then(function(){});
          });
        }
      }
    } else if(typeof equipmentSessions !== 'undefined' && Array.isArray(equipmentSessions)){
      const toRemove = [];
      for(let i = equipmentSessions.length - 1; i >= 0; i--){
        const row = equipmentSessions[i];
        if(row && row.status === 'unlogged_booking' && (!eqId || row.equipment_id === eqId) && window.isBookingMatchedByRealLog(row, realLog)){
          if(!realLog.reservation_no && row.reservation_no) realLog.reservation_no = row.reservation_no;
          if(row.id) toRemove.push({ id: row.id, table: row.source_table || (window.LabEquipmentEngine ? window.LabEquipmentEngine.getTableName(eqId || row.equipment_id) : 'equipment_sessions') });
          equipmentSessions.splice(i, 1);
        }
      }
      if(toRemove.length){
        try { localStorage.setItem('labstock_equipment_sessions', JSON.stringify(equipmentSessions)); } catch(_) {}
        if(typeof db !== 'undefined' && db){
          toRemove.forEach(function(item){
            db.from(item.table).delete().eq('id', item.id).then(function(){});
          });
        }
      }
    }
  };

  const UNLOGGED_PORTAL_EPOCH = '2026-11-01';
  const UNLOGGED_LOOKBACK_DAYS = 30;

  window.getUnloggedBookingLogs = function(eqId, existingLogs, opts){
    const now = new Date();
    const todayStr = today();
    const curMin = now.getHours() * 60 + now.getMinutes();
    const includeArchive = !!(opts && opts.includeArchive);
    let cutoffDateStr = UNLOGGED_PORTAL_EPOCH;
    if(!includeArchive){
      const lbStr = (typeof calcPastDate === 'function')
        ? calcPastDate(UNLOGGED_LOOKBACK_DAYS)
        : new Date(now.getTime() + 9 * 3600000 - UNLOGGED_LOOKBACK_DAYS * 86400000).toISOString().slice(0, 10);
      if(lbStr > cutoffDateStr) cutoffDateStr = lbStr;
    }
    const normUser = function(u){ return String(u || '').replace(/\s+/g, '').toLowerCase(); };
    const exList = Array.isArray(existingLogs) ? existingLogs : [];
    const exResSet = new Set();
    const exByDate = {};
    exList.forEach(function(l){
      if(l.reservation_no) exResSet.add(String(l.reservation_no));
      const lDate = String(l.used_on || (l.created_at ? l.created_at.slice(0, 10) : '')).slice(0, 10);
      if(!lDate) return;
      if(!exByDate[lDate]) exByDate[lDate] = [];
      const ls = l.start_time ? timeToMin(String(l.start_time).slice(0, 5)) : null;
      const le = ls !== null ? (l.end_time ? timeToMin(String(l.end_time).slice(0, 5)) : (ls + (Number(l.duration_min) || 60))) : null;
      exByDate[lDate].push({ user: normUser(l.user_name || l.operator_name || ''), ls: ls, le: le });
    });

    const isMatchedInExisting = function(dateStr, startTm, endTm, userName, reservNo){
      if(reservNo && exResSet.has(String(reservNo))) return true;
      const dayItems = exByDate[dateStr];
      if(!dayItems || !dayItems.length) return false;
      const bStart = timeToMin(startTm);
      const bEnd = timeToMin(endTm || startTm);
      const bUser = normUser(userName);
      for(let i = 0; i < dayItems.length; i++){
        const d = dayItems[i];
        if(d.user && bUser && d.user === bUser) return true;
        if(d.ls !== null && d.ls < bEnd && d.le > bStart) return true;
      }
      return false;
    };


    const out = [];
    const seenKeys = new Set();
    const resolver = (typeof window !== 'undefined' && window.LabUserResolver) ? window.LabUserResolver : null;
    const personDir = (resolver && typeof resolver.buildPersonDirectory === 'function') ? resolver.buildPersonDirectory() : null;

    // A. SESS 예약 (기본 최근 30일 & 포털 도입 이후 ~ 오늘 이미 시작된 예약만)
    const sessAll = (typeof window._getAllSessMonthItems === 'function') ? window._getAllSessMonthItems() : [];
    sessAll.forEach(function(it){
      if(!matchSessEquipment(eqId, it)) return;
      if(!it.date) return;
      if(!includeArchive && it.date < cutoffDateStr) return;
      const sMin = timeToMin(it.startTm || '00:00');
      const eMin = timeToMin(it.endTm || it.startTm || '00:00');
      if(it.date > todayStr) return;
      if(it.date === todayStr && sMin > curMin) return;
      const dedupKey = 'SESS-' + (it.reservNo || (it.date + '_' + it.startTm + '_' + it.user));
      if(seenKeys.has(dedupKey)) return;
      seenKeys.add(dedupKey);
      if(isMatchedInExisting(it.date, it.startTm, it.endTm, it.user, it.reservNo)) return;
      const dur = Math.max(30, eMin - sMin);
      const baseRec = {
        user_name: it.user || '',
        affiliation: it.affiliation || '',
        professor: it.professor || '',
        campus_type: it.campus_type || '',
        reservation_no: it.reservNo || '',
        fromAsis: !!it.fromAsis,
        booking_source: 'SESS',
        status: 'unlogged_booking',
        is_unlogged_booking: true
      };
      const resolved = (resolver && typeof resolver.resolveRecord === 'function')
        ? resolver.resolveRecord(baseRec, personDir, { overrideWeakDefault: true })
        : baseRec;
      out.push({
        id: 'UNLOG-SESS-' + (it.reservNo || (it.date + '-' + sMin)),
        equipment_id: eqId,
        used_on: it.date,
        start_time: it.startTm || '10:00',
        end_time: it.endTm || '',
        duration_min: dur,
        user_name: resolved.user_name || it.user || '',
        affiliation: resolved.affiliation || it.affiliation || '',
        professor: resolved.professor || it.professor || '',
        campus_type: resolved.campus_type || it.campus_type || '',
        fromAsis: !!resolved.fromAsis,
        syncSource: resolved.syncSource || (it.fromAsis ? 'asis' : 'sess_auto'),
        campusGroup: resolved.campusGroup || '미분류',
        resolveSource: resolved.resolveSource || null,
        personAmbiguous: !!resolved.ambiguous,
        ambiguousHint: resolved.ambiguousHint || '',
        sample_name: '',
        sample_count: null,
        scan_type: '',
        chiller_start: null,
        chiller_end: null,
        vacuum_start: null,
        vacuum_end: null,
        align: '',
        xray_max_ok: null,
        xray_min_ok: null,
        position_ok: null,
        reservation_no: it.reservNo || '',
        status: 'unlogged_booking',
        is_unlogged_booking: true,
        booking_source: 'SESS',
        memo: 'SESS #' + (it.reservNo || '-')
      });
    });

    // B. 연구실 자체 예약 (최근 30일 & 포털 도입 이후 ~ 오늘 이미 시작된 예약만)
    const labAll = getBookings().filter(function(b){ return b.eqId === eqId; });
    labAll.forEach(function(b){
      if(!b.date || !Array.isArray(b.slots) || !b.slots.length) return;
      if(!includeArchive && b.date < cutoffDateStr) return;
      const sl = b.slots.slice().sort();
      const sTm = sl[0];
      const eMin = timeToMin(sl[sl.length - 1]) + 30;
      const eTm = minToTime(eMin);
      const sMin = timeToMin(sTm);
      if(b.date > todayStr) return;
      if(b.date === todayStr && sMin > curMin) return;
      const dedupKey = 'LAB-' + (b.id || (b.date + '_' + sTm + '_' + b.user));
      if(seenKeys.has(dedupKey)) return;
      seenKeys.add(dedupKey);
      if(isMatchedInExisting(b.date, sTm, eTm, b.user, '')) return;
      const baseLabRec = {
        user_name: b.user || '',
        affiliation: '',
        professor: '',
        booking_source: 'LAB',
        status: 'unlogged_booking',
        is_unlogged_booking: true
      };
      const resolvedLab = (resolver && typeof resolver.resolveRecord === 'function')
        ? resolver.resolveRecord(baseLabRec, personDir, { overrideWeakDefault: true })
        : baseLabRec;
      out.push({
        id: 'UNLOG-LAB-' + (b.id || (b.date + '-' + sMin)),
        equipment_id: eqId,
        used_on: b.date,
        start_time: sTm,
        end_time: eTm,
        duration_min: Math.max(30, sl.length * 30),
        user_name: resolvedLab.user_name || b.user || '',
        affiliation: resolvedLab.affiliation || '',
        professor: resolvedLab.professor || '',
        campus_type: resolvedLab.campus_type || '',
        fromAsis: false,
        syncSource: 'lab',
        campusGroup: resolvedLab.campusGroup || '미분류',
        resolveSource: resolvedLab.resolveSource || null,
        personAmbiguous: !!resolvedLab.ambiguous,
        ambiguousHint: resolvedLab.ambiguousHint || '',
        sample_name: '',
        sample_count: null,
        scan_type: '',
        chiller_start: null,
        chiller_end: null,
        vacuum_start: null,
        vacuum_end: null,
        align: '',
        xray_max_ok: null,
        xray_min_ok: null,
        position_ok: null,
        reservation_no: '',
        status: 'unlogged_booking',
        is_unlogged_booking: true,
        booking_source: 'LAB',
        memo: '연구실 예약'
      });
    });

    return out;
  };

  window._getSessBookingsForEq = function(eqId, dateStr){
    const mKey = String(dateStr || '').slice(0, 7);
    return (sessMonthCache[mKey] || []).filter(function(it){
      return it.date === dateStr && matchSessEquipment(eqId, it);
    });
  };

  const sessInFlight = {};
  const SESS_TTL_MS = 5 * 60 * 1000;
  async function fetchSessBookings(year, month, eqId){
    const mKey = year + '-' + pad(month);
    if(typeof window.syncAllSessCacheFromSupabase === 'function'){
      await window.syncAllSessCacheFromSupabase();
    }
    const nowD = new Date();
    const curMonthKey = nowD.getFullYear() + '-' + pad(nowD.getMonth() + 1);
    const hasCached = Array.isArray(sessMonthCache[mKey]);
    const isFresh = (Date.now() - (sessMonthMeta[mKey] || 0)) < SESS_TTL_MS;
    // 과거 월은 캐시 있으면 생략, 이번 달/미래 월은 5분 이내 캐시 또는 세션 내 갱신 완료 시 생략
    if(hasCached && (mKey < curMonthKey || isFresh || sessRefreshedThisSession[mKey])) return;
    if(sessInFlight[mKey]) return sessInFlight[mKey];
    const ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    if(ctrl && window._labAbort) window._labAbort.register('logbook', ctrl);
    sessInFlight[mKey] = (async function(){ sessRefreshedThisSession[mKey] = true;
      try {
        const r = await fetch('/api/sess-bookings?month=' + encodeURIComponent(mKey), ctrl ? { signal: ctrl.signal } : undefined);
        if(!r.ok) return;
        const d = await r.json();
        if(d && Array.isArray(d.items)){
          if(d.items.length === 0 && ( (d.errors && d.errors.length) || (Array.isArray(sessMonthCache[mKey]) && sessMonthCache[mKey].length > 0) )) return;
          const nowTs = Date.now();
          const prevList = Array.isArray(sessMonthCache[mKey]) ? sessMonthCache[mKey] : [];
          const byRNo = new Map();
          const mergedItems = [];
          prevList.forEach(function(it){
            const rNo = String((it && it.reservNo) || '');
            const idx = mergedItems.length;
            mergedItems.push(Object.assign({}, it));
            if(rNo && !byRNo.has(rNo)) byRNo.set(rNo, idx);
          });
          d.items.forEach(function(it){
            const rNo = String((it && it.reservNo) || '');
            if(rNo && byRNo.has(rNo)){
              const prev = mergedItems[byRNo.get(rNo)];
              const incUser = String((it && it.user) || '').trim();
              const prevUser = String((prev && prev.user) || '').trim();
              if(!prev.fromAsis && (!prevUser || prevUser === 'SESS 예약자') && incUser && incUser !== 'SESS 예약자'){
                prev.user = incUser;
              }
              return;
            }
            if(rNo) byRNo.set(rNo, mergedItems.length);
            mergedItems.push(it);
          });
          sessMonthCache[mKey] = mergedItems;
          sessMonthMeta[mKey] = nowTs;
          sessRefreshedThisSession[mKey] = true;
          saveSessMonthCache();
          // Only persist back to Supabase when Supabase cache was actually synced first, avoiding empty-local overwrites
          if(_sessSupaLoaded && mergedItems.length > prevList.length){
            saveSessMonthToSupabase(mKey, mergedItems, nowTs).catch(function(){});
          }
          if(typeof renderGenbaroBookingPanel === 'function') renderGenbaroBookingPanel(eqId);
          if(typeof renderQuickEquipTwoBtnBar === 'function') renderQuickEquipTwoBtnBar(eqId);
          if(typeof renderXrdLogs === 'function') renderXrdLogs();
          if(typeof renderEquipmentAnalyticsDashboard === 'function' && typeof currentHubView !== 'undefined' && currentHubView === 'analytics'){
            renderEquipmentAnalyticsDashboard();
          }
          if(typeof window.syncUnloggedBookingsToSupabase === 'function'){
            window.syncUnloggedBookingsToSupabase(eqId).catch(function(){});
          }
        }
      } catch(err) {
        if((err && err.name === 'AbortError') || (ctrl && ctrl.signal && ctrl.signal.aborted)){
          sessRefreshedThisSession[mKey] = false;
        }
      } finally {
        if(ctrl && window._labAbort) window._labAbort.release('logbook', ctrl);
        delete sessInFlight[mKey];
      }
    })();
    return sessInFlight[mKey];
  }

  async function syncBookingsFromSupabase(eqId){
    if(typeof db === 'undefined' || !db) return;
    try {
      const { data, error } = await db.from('equipment_sessions')
        .select('*')
        .eq('equipment_code', 'BOOKING')
        .eq('equipment_id', eqId);
      if(!error && Array.isArray(data)){
        const remoteList = data.map(function(row){
          let slots = [];
          try { slots = JSON.parse(row.notes || '[]'); } catch(_) {}
          return {
            id: String(row.id),
            remoteId: row.id,
            eqId: row.equipment_id,
            date: row.used_on,
            slots: Array.isArray(slots) ? slots : [],
            user: row.user_name || '연구원'
          };
        });
        const others = getBookings().filter(function(b){ return b.eqId !== eqId; });
        saveBookings(others.concat(remoteList));
      }
    } catch(_) {}
  }

  function getBookings(){
    try { return JSON.parse(localStorage.getItem(BOOKING_KEY) || '[]'); } catch(_) { return []; }
  }
  function saveBookings(list){
    try { localStorage.setItem(BOOKING_KEY, JSON.stringify(list)); } catch(_) {}
  }

  function timeToMin(tm){
    const p = String(tm || '00:00').split(':');
    return (parseInt(p[0], 10) || 0) * 60 + (parseInt(p[1], 10) || 0);
  }
  function minToTime(m){
    const hh = String(Math.floor(m / 60)).padStart(2, '0');
    const mm = String(m % 60).padStart(2, '0');
    return hh + ':' + mm;
  }
  function expandSlots(startTm, endTm){
    const s = timeToMin(startTm), e = timeToMin(endTm), out = [];
    for(let m = s; m < e; m += 30) out.push(minToTime(m));
    return out;
  }

  window.renderGenbaroBookingPanel = function(eqId){
    eqId = eqId || currentSelectedEquipment || 'EQ-XRD-01';
    const hub = $('equipmentDetailHub');
    if(!hub) return;

    let panel = $('genbaroBookingPanel');
    const enabledIds = (typeof window.getBookingEnabledEqIds === 'function') ? window.getBookingEnabledEqIds() : TARGET_IDS;
    if(enabledIds.indexOf(eqId) < 0){
      if(panel) panel.style.display = 'none';
      return;
    }

    if(!panel){
      panel = document.createElement('section');
      panel.id = 'genbaroBookingPanel';
      panel.className = 'panel genbaro-booking-panel';
    }
    const wsBookSlot = $('wsBookingSlot');
    const isXrd = (eqId === 'EQ-XRD-01');
    if(!isXrd && wsBookSlot && $('dynamicEquipmentWorkspace') && !$('dynamicEquipmentWorkspace').classList.contains('hidden')){
      if(panel.parentNode !== wsBookSlot) wsBookSlot.appendChild(panel);
    } else {
      const twoBtnBar = $('quickEquipTwoBtnBar');
      if(twoBtnBar && panel.previousElementSibling !== twoBtnBar) twoBtnBar.insertAdjacentElement('afterend', panel);
      else if(!twoBtnBar && panel.parentNode !== hub) hub.appendChild(panel);
    }
    panel.style.display = 'block';

    const lang = (localStorage.getItem('labstock_lang') || 'ko');
    const isEn = (lang === 'en');
    fetchSessBookings(viewYear, viewMonth, eqId);
    const mKey = viewYear + '-' + pad(viewMonth);
    const sessItems = (sessMonthCache[mKey] || []).filter(function(it){
      return matchSessEquipment(eqId, it);
    }).map(function(it){
      return {
        id: 'SESS-' + it.reservNo,
        eqId: eqId,
        date: it.date,
        slots: it.slots || [],
        user: it.user + ' (SESS #' + it.reservNo + ')',
        isSess: true,
        reservNo: it.reservNo,
        startTm: it.startTm || '',
        endTm: it.endTm || '',
        timeText: (it.startTm || '') + '~' + (it.endTm || '')
      };
    });
    const all = getBookings().filter(function(b){ return b.eqId === eqId; }).concat(sessItems);
    const dayMap = {};
    all.forEach(function(b){ dayMap[b.date] = (dayMap[b.date] || 0) + 1; });

    const firstDay = new Date(viewYear, viewMonth - 1, 1).getDay();
    const lastDate = new Date(viewYear, viewMonth, 0).getDate();
    const todayStr = today();

    let calCells = '';
    for(let i = 0; i < firstDay; i++) calCells += '<div class="gb-cal-empty"></div>';
    for(let d = 1; d <= lastDate; d++){
      const dStr = viewYear + '-' + pad(viewMonth) + '-' + pad(d);
      const isSel = (dStr === selectedDate);
      const isToday = (dStr === todayStr);
      const holidayName = typeof getKrHolidayName === 'function' ? getKrHolidayName(dStr) : '';
      const cnt = dayMap[dStr] || 0;
      calCells += '<button type="button" class="gb-cal-day' + (isSel ? ' selected' : '') + (isToday ? ' is-today' : '') + (holidayName ? ' is-holiday' : '') + '" data-gb-date="' + dStr + '" title="' + safe(dStr + (holidayName ? (' · ' + holidayName) : '')) + '">' +
        '<span>' + d + '</span>' +
        (cnt > 0 ? '<span class="gb-cal-dot"></span>' : '') +
      '</button>';
    }

    const dayBookings = all.filter(function(b){ return b.date === selectedDate; });
    const curUser = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
    const myName = curUser ? (curUser.name || curUser.username || '연구원') : '';

    // 24시간(0~1440분) 가로 타임라인 바 블록 생성
    const timelineBlocks = dayBookings.map(function(b){
      const sList = (b.slots || []).slice().sort();
      const sMin = b.startTm ? timeToMin(b.startTm) : (sList.length ? timeToMin(sList[0]) : 0);
      const eMin = b.endTm ? timeToMin(b.endTm) : (sList.length ? timeToMin(sList[sList.length - 1]) + 30 : 0);
      if(eMin <= sMin) return '';
      const leftPct = ((sMin / 1440) * 100).toFixed(2);
      const widthPct = (((eMin - sMin) / 1440) * 100).toFixed(2);
      const bg = b.isSess ? '#f59e0b' : '#2563eb';
      return '<div title="' + safe(b.user + ' (' + minToTime(sMin) + '~' + minToTime(eMin) + ')') + '" style="position:absolute;top:0;bottom:0;left:' + leftPct + '%;width:' + widthPct + '%;background:' + bg + ';border-radius:3px;opacity:0.9;"></div>';
    }).join('');

    const timelineHtml =
      '<div style="margin:8px 0 12px;">' +
        '<div style="display:flex;justify-content:space-between;font-size:10.5px;color:var(--ink-light);margin-bottom:3px;">' +
          '<span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span>' +
        '</div>' +
        '<div style="position:relative;height:18px;background:var(--bg-subtle,#e2e8f0);border-radius:6px;overflow:hidden;border:1px solid var(--border);">' +
          timelineBlocks +
        '</div>' +
        '<div style="display:flex;gap:12px;font-size:11px;color:var(--ink-light);margin-top:4px;">' +
          '<span><i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:#2563eb;margin-right:4px;"></i>' + (isEn ? 'Lab Booking' : '연구실 예약') + '</span>' +
          '<span><i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:#f59e0b;margin-right:4px;"></i>' + (isEn ? 'SESS Booking' : 'SESS 예약') + '</span>' +
        '</div>' +
      '</div>';

    // HRXRD(EQ-XRD-01)는 지정사용자 외 10:00~17:00만 예약 허용
    const isXrdRestricted = (eqId === 'EQ-XRD-01') && !(typeof window.isHrxrdAfterHoursAllowed === 'function' && window.isHrxrdAfterHoursAllowed(curUser));
    const minStartM = isXrdRestricted ? 600 : 0;
    const maxStartM = isXrdRestricted ? 990 : 1410;
    const minEndM = isXrdRestricted ? 630 : 30;
    const maxEndM = isXrdRestricted ? 1020 : 1440;

    let timeOptions = '';
    for(let m = minStartM; m <= maxStartM; m += 30){
      const t = minToTime(m);
      timeOptions += '<option value="' + t + '"' + (t === '10:00' ? ' selected' : '') + '>' + t + '</option>';
    }
    let endOptions = '';
    for(let m = minEndM; m <= maxEndM; m += 30){
      const t = minToTime(m);
      endOptions += '<option value="' + t + '"' + (t === '12:00' ? ' selected' : '') + '>' + t + '</option>';
    }

    const xrdNoticeHtml = isXrdRestricted
      ? '<div style="width:100%;font-size:11.5px;color:#b45309;font-weight:700;margin-bottom:2px;">🔒 ' + (isEn ? 'Hours outside 10:00~17:00 are restricted to designated users.' : '10:00~17:00 외 시간대는 지정사용자만 예약 가능합니다.') + '</div>'
      : '';

    const bookingInputHtml = curUser
      ? '<div style="display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap;padding:10px 12px;border-radius:10px;background:var(--bg-subtle,#f8fafc);border:1px solid var(--border);margin-bottom:10px;">' +
          xrdNoticeHtml +
          '<div style="flex:1;min-width:110px;"><label style="display:block;font-size:11.5px;font-weight:700;margin-bottom:3px;">' + (isEn ? 'Start' : '시작 시간') + '</label><select id="gbStartTime" style="width:100%;height:38px;border-radius:8px;border:1px solid var(--border);padding:0 8px;background:var(--bg-card,#fff);color:var(--ink);">' + timeOptions + '</select></div>' +
          '<div style="flex:1;min-width:110px;"><label style="display:block;font-size:11.5px;font-weight:700;margin-bottom:3px;">' + (isEn ? 'End' : '종료 시간') + '</label><select id="gbEndTime" style="width:100%;height:38px;border-radius:8px;border:1px solid var(--border);padding:0 8px;background:var(--bg-card,#fff);color:var(--ink);">' + endOptions + '</select></div>' +
          '<button type="button" id="gbSubmitBooking" class="btn primary" style="height:38px;padding:0 16px;background:#2563eb;border-color:#2563eb;color:#fff;font-weight:800;border-radius:8px;white-space:nowrap;">' + (isEn ? '✓ Book' : '✓ 예약 확정') + '</button>' +
        '</div>'
      : '<div style="font-size:12px;color:var(--ink-light);padding:6px 0;">🔒 ' + (isEn ? 'Login required to make a reservation.' : '예약 시간 선택 및 확정은 로그인 후 가능합니다.') + '</div>';

    const monthPrefix = viewYear + '-' + pad(viewMonth);
    const monthBookings = all.filter(function(b){ return (b.date || '').startsWith(monthPrefix); }).sort(function(a,b){ return (a.date || '').localeCompare(b.date || ''); });
    const listSource = (gbViewMode === 'all') ? monthBookings : dayBookings;

    const dayListHtml = listSource.length
      ? listSource.map(function(b){
          const isMine = !b.isSess && curUser && ((b.user === myName) || (typeof isAdmin === 'function' && isAdmin()));
          const sList = (b.slots || []).slice().sort();
          const rangeText = b.timeText ? b.timeText : (sList.length ? (sList[0] + ' ~ ' + minToTime(timeToMin(sList[sList.length - 1]) + 30)) : '');
          const durMins = b.isSess ? (timeToMin(b.endTm) - timeToMin(b.startTm)) : (sList.length * 30);
          return '<div class="gb-booking-card' + (b.isSess ? ' is-sess' : '') + '">' +
            '<div><b>' + (gbViewMode === 'all' ? safe(b.date) + ' · ' : '') + safe(b.user) + '</b> <span style="color:var(--ink-light);font-size:12px;">· ' + safe(rangeText) + (durMins > 0 ? ' (' + durMins + (isEn ? 'min' : '분') + ')' : '') + '</span></div>' +
            (isMine ? '<button type="button" class="btn btn-sm" data-gb-cancel="' + safe(b.id) + '" style="color:#dc2626;border:1px solid #fecaca;background:#fef2f2;padding:4px 8px;border-radius:6px;font-size:11.5px;">' + (isEn ? 'Cancel' : '취소') + '</button>' : '') +
          '</div>';
        }).join('')
      : '<div style="font-size:12.5px;color:var(--ink-light);padding:8px 0;">' + (isEn ? 'No bookings found.' : '등록된 예약이 없습니다.') + '</div>';

    panel.innerHTML =
      '<div class="gb-header">' +
        '<div><h3 style="margin:0;font-size:15.5px;font-weight:800;color:var(--ink);">' + (isEn ? '📅 24h Equipment Booking' : '📅 24시간 장비 예약 현황') + '</h3></div>' +
        '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">' +
          '<button type="button" class="gb-mode-btn' + (gbViewMode === 'all' ? ' active' : '') + '" data-gb-mode="all">' + (isEn ? 'All' : '전체 보기') + '</button>' +
          '<button type="button" class="gb-mode-btn' + (gbViewMode === 'detail' ? ' active' : '') + '" data-gb-mode="detail">' + (isEn ? 'Detail' : '자세히 보기') + '</button>' +
          '<div class="gb-month-nav">' +
            '<button type="button" id="gbPrevMonth" class="gb-nav-btn">‹</button>' +
            '<span style="font-weight:800;font-size:13.5px;min-width:74px;text-align:center;">' + viewYear + '.' + pad(viewMonth) + '</span>' +
            '<button type="button" id="gbNextMonth" class="gb-nav-btn">›</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="gb-cal-weekdays">' + (isEn ? '<span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>' : '<span>일</span><span>월</span><span>화</span><span>수</span><span>목</span><span>금</span><span>토</span>') + '</div>' +
      '<div class="gb-cal-grid">' + calCells + '</div>' +
      '<div class="gb-day-section">' +
        (gbViewMode === 'detail'
          ? (function(){
              const selHol = typeof getKrHolidayName === 'function' ? getKrHolidayName(selectedDate) : '';
              return '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
                '<b style="font-size:13.5px;">🗓️ ' + safe(selectedDate) + ' (00:00 ~ 24:00)</b>' +
                (selHol ? '<span class="gb-holiday-badge">🎌 ' + safe(selHol) + '</span>' : '') +
              '</div>' + timelineHtml + bookingInputHtml;
            })()
          : '') +
        '<div style="margin-top:8px;">' +
          '<div style="font-size:12.5px;font-weight:700;margin-bottom:4px;">' + (gbViewMode === 'all' ? (isEn ? '📌 Monthly Bookings' : '📌 이번 달 전체 예약 현황') : (isEn ? '📌 Day Bookings' : '📌 이날의 예약 목록')) + '</div>' +
          dayListHtml +
        '</div>' +
      '</div>';

    panel.querySelectorAll('[data-gb-mode]').forEach(function(b){
      b.onclick = function(){ gbViewMode = b.dataset.gbMode; renderGenbaroBookingPanel(eqId); };
    });
    $('gbPrevMonth').onclick = function(){
      viewMonth--; if(viewMonth < 1){ viewMonth = 12; viewYear--; }
      renderGenbaroBookingPanel(eqId);
    };
    $('gbNextMonth').onclick = function(){
      viewMonth++; if(viewMonth > 12){ viewMonth = 1; viewYear++; }
      renderGenbaroBookingPanel(eqId);
    };
    panel.querySelectorAll('[data-gb-date]').forEach(function(btn){
      btn.onclick = function(){
        selectedDate = btn.dataset.gbDate;
        renderGenbaroBookingPanel(eqId);
      };
    });
    panel.querySelectorAll('[data-gb-cancel]').forEach(function(btn){
      btn.onclick = function(){
        const bid = btn.dataset.gbCancel;
        const list = getBookings();
        const target = list.find(function(x){ return x.id === bid; });
        if(!target) return;
        const canCancel = curUser && ((target.user === myName) || (typeof isAdmin === 'function' && isAdmin()));
        if(!canCancel){ toast('본인의 예약만 취소할 수 있습니다.'); return; }
        if(!confirm(target.date + ' 예약을 취소할까요?')) return;
        saveBookings(list.filter(function(x){ return x.id !== bid; }));
        if(typeof db !== 'undefined' && db && target.remoteId){
          db.from('equipment_sessions').delete().eq('id', target.remoteId).then(function(){});
        }
        toast('✓ 예약이 취소되었습니다.');
        renderGenbaroBookingPanel(eqId);
      };
    });

    const subBtn = $('gbSubmitBooking');
    if(subBtn){
      subBtn.onclick = function(){
        if(!curUser){
          toast('🔒 로그인한 회원만 장비를 예약할 수 있습니다.');
          if(typeof openModal === 'function') openModal('login');
          return;
        }
        const sTm = $('gbStartTime').value;
        const eTm = $('gbEndTime').value;
        if(timeToMin(eTm) <= timeToMin(sTm)){
          toast('종료 시간은 시작 시간보다 뒤여야 합니다.');
          return;
        }
        const bkCfg = (window.LabEquipmentEngine && typeof window.LabEquipmentEngine.getWorkspaceConfig === 'function') ? window.LabEquipmentEngine.getWorkspaceConfig(eqId) : null;
        const needAfterHours = bkCfg ? bkCfg.afterHoursRestricted : (eqId === 'EQ-XRD-01');
        if(needAfterHours && !(typeof window.isHrxrdAfterHoursAllowed === 'function' && window.isHrxrdAfterHoursAllowed(curUser))){
          if(timeToMin(sTm) < 600 || timeToMin(eTm) > 1020){
            toast('🔒 ' + (bkCfg ? bkCfg.code : 'HRXRD') + '는 10:00~17:00 외 시간대 예약이 지정사용자만 가능합니다.');
            return;
          }
        }
        const newSlots = expandSlots(sTm, eTm);
        const occupied = {};
        dayBookings.forEach(function(b){ (b.slots || []).forEach(function(s){ occupied[s] = b.user; }); });
        const conflict = newSlots.find(function(s){ return occupied[s]; });
        if(conflict){
          toast('⚠️ ' + conflict + ' 시간대에 이미 예약(' + occupied[conflict] + ')이 있습니다.');
          return;
        }

        const list = getBookings();
        const localId = 'BK-' + Date.now();
        list.push({ id: localId, eqId: eqId, date: selectedDate, slots: newSlots, user: myName });
        saveBookings(list);
        if(typeof db !== 'undefined' && db){
          db.from('equipment_sessions').insert({
            equipment_id: eqId,
            equipment_code: 'BOOKING',
            used_on: selectedDate,
            duration_min: newSlots.length * 30,
            user_name: myName,
            notes: JSON.stringify(newSlots)
          }).select().then(function(r){
            if(r && r.error){
              toast('⚠️ 서버 동기화 실패: ' + r.error.message);
            } else {
              syncBookingsFromSupabase(eqId).then(function(){ renderGenbaroBookingPanel(eqId); });
            }
          });
        }
        toast('✓ ' + selectedDate + ' (' + sTm + '~' + eTm + ') 예약이 완료되었습니다.');
        renderGenbaroBookingPanel(eqId);
      };
    }
  };

  const prevSelect = window.selectResearchEquipment;
  if(typeof prevSelect === 'function'){
    window.selectResearchEquipment = function(eqId){
      const r = prevSelect.apply(this, arguments);
      pickedSlots = [];
      renderGenbaroBookingPanel(eqId);
      syncBookingsFromSupabase(eqId).then(function(){ renderGenbaroBookingPanel(eqId); });
      return r;
    };
  }
})();


// ==========================================================================
// [SESS 공식 장비 상세/요금표(result.do)·자료실(data.do)·공지/세미나 동기화 (Supabase 우선 경유)]
// ==========================================================================
(function initSessPortalSync(){
  const SESS_META_LOCAL_KEY = 'labstock_sess_portal_meta_v1';
  const SESS_EQUIP_ID_TO_PORTAL = {
    '185': 'EQ-XRD-01',
    '180': 'EQ-TEM-02',
    '182': 'EQ-PPMS-14T',
    '184': 'EQ-RAMAN-01',
    '186': 'EQ-UVVIS-01',
    '187': 'EQ-FTIR-01',
    '12805': 'EQ-UHVSPUTTER-01',
    '12818': 'EQ-FEMTO-02',
    '12846': 'EQ-TAS-02',
    '13136': 'EQ-OM-ZEISS',
    '13210': 'EQ-ALPHASTEP-01',
    '13258': 'EQ-EL-01',
    '13495': 'EQ-TRPL-02',
    '13555': 'EQ-THZ-02',
    '13689': 'EQ-BONDER-01',
    '13690': 'EQ-EBEAM-01',
    '13692': 'EQ-PLASER-01',
    '13717': 'EQ-XPS-01'
  };
  let synced = false;

  function findPortalEq(seId, seTitle){
    if(typeof researchEquipments === 'undefined' || !Array.isArray(researchEquipments)) return null;
    const sidStr = String(seId || '');
    const mappedId = SESS_EQUIP_ID_TO_PORTAL[sidStr];
    if(mappedId){
      const byMap = researchEquipments.find(function(eq){ return eq.id === mappedId; });
      if(byMap) return byMap;
    }
    if(sidStr){
      const bySid = researchEquipments.find(function(eq){ return String(eq.sessEquipId || '') === sidStr || eq.id === 'SESS-' + sidStr; });
      if(bySid) return bySid;
    }
    const sn = String(seTitle || '').toLowerCase();
    const hasToken = function(text, kw){
      if(!kw) return false;
      const esc = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp('(^|[^a-z0-9가-힣])' + esc + '([^a-z0-9가-힣]|$)', 'i').test(text);
    };
    return researchEquipments.find(function(eq){
      if(String(eq.id || '').startsWith('SESS-')) return false;
      const ec = (eq.code || '').trim().toLowerCase();
      if(ec && ec.length >= 2 && hasToken(sn, ec)) return true;
      return (eq.id === 'EQ-XRD-01' && (hasToken(sn, 'hrxrd') || sn.includes('회절'))) ||
        (eq.id === 'EQ-EBEAM-01' && sn.includes('e-beam')) ||
        (eq.id === 'EQ-UHVSPUTTER-01' && hasToken(sn, 'uhv')) ||
        (eq.id === 'EQ-TEM-01' && sn.includes('tem 1')) ||
        (eq.id === 'EQ-TEM-02' && sn.includes('tem 2')) ||
        (eq.id === 'EQ-XPS-01' && hasToken(sn, 'xps'));
    }) || null;
  }

  const SESS_CATEGORY_RULES = [
    { re: /xrd|diffract|회절|\btem\b|투과전자|electron\s*microscope|\bebsd\b/i, category: 'structural', categoryName: '구조분석', icon: '🔬' },
    { re: /sputter|스퍼터|evap|증착|\bald\b|\bpld\b|\b(?:pe)?cvd\b|furnace|\bmbe\b|열처리/i, category: 'deposition', categoryName: '박막·증착', icon: '⚛️' },
    { re: /\bppms\b|\bmpms\b|\bsquid\b|\bhall\b|probe|cryostat|자력계|물성|\bvsm\b|impedance|semiconductor\s*param/i, category: 'electrical', categoryName: '물성·전기', icon: '🧲' },
    { re: /bonder|본더|litho|aligner|노광|\betch\b|\brie\b|cleaner|plasma|플라즈마|ion\s*mill/i, category: 'fabrication', categoryName: '공정·패키징', icon: '🪡' },
    { re: /\bafm\b|\bstm\b|\bxps\b|광전자|alpha-?step|profil|단차|\bsem\b|주사전자|\bom\b|광학현미경|optical\s*microscope|microscope|contact\s*angle/i, category: 'surface', categoryName: '표면·형상', icon: '📐' },
    { re: /raman|라만|ft-?ir|적외선|uv-?vis|분광|laser|레이저|\btrpl\b|femto|\btas\b|\bthz\b|ellips|플로우|spectro/i, category: 'optical', categoryName: '광학·분광', icon: '🌈' }
  ];

  function inferSessEquipmentCategory(name, location, zeusCategory){
    const text = [name, location, zeusCategory].filter(Boolean).join(' ');
    for(let i = 0; i < SESS_CATEGORY_RULES.length; i++){
      if(SESS_CATEGORY_RULES[i].re.test(text)){
        return SESS_CATEGORY_RULES[i];
      }
    }
    return { category: 'optical', categoryName: 'SESS 공동장비', icon: '🔬' };
  }

  function applySessPortalMeta(d){
    if(!d || typeof d !== 'object') return;

    // 1. SESS result.do 상세·요금표·담당자 정보 우선 매핑
    if(d.equipDetails && typeof d.equipDetails === 'object' && typeof researchEquipments !== 'undefined'){
      Object.keys(d.equipDetails).forEach(function(eid){
        const det = d.equipDetails[eid];
        if(!det) return;
        const match = findPortalEq(eid, det.title);
        if(!match) return;
        match.sessEquipId = String(eid);
        match.sessUrl = det.url || match.sessUrl;
        if(det.contact && (!match.contact || match.contact.includes('AQT 행정실'))) match.contact = det.contact;
        if(det.location && !match.location) match.location = det.location;
        if(det.image && (!match.image || match.image.includes('logo_2dqh'))) match.image = det.image;
        if(det.hourlyCampus || det.hourlyExternal || det.sampleCampus || det.sampleExternal){
          match.sessFees = {
            hourlyCampus: det.hourlyCampus || 0,
            hourlyExternal: det.hourlyExternal || 0,
            sampleCampus: det.sampleCampus || 0,
            sampleExternal: det.sampleExternal || 0,
            rateUnit: det.rateUnit || '',
            feeRows: det.feeRows || []
          };
        }
      });
    }

    // 2. SESS 610 장비 목록/이미지 보조 동기화
    if(Array.isArray(d.equipments) && d.equipments.length && typeof researchEquipments !== 'undefined'){
      d.equipments.forEach(function(se){
        const match = findPortalEq(se.sessEquipId, se.name);
        if(match){
          const isBadSessImg = !se.image || /top_ico|sns|facebook|twitter|logo|icon|btn_/i.test(se.image);
          if(!isBadSessImg && (!match.image || match.image.includes('logo_2dqh'))){
            match.image = se.image;
          }
          if(se.location && !match.location) match.location = se.location;
        } else {
          const det = (d.equipDetails && se.sessEquipId) ? d.equipDetails[String(se.sessEquipId)] : null;
          const inferred = inferSessEquipmentCategory(se.name, se.location, det && det.zeusCategory);
          researchEquipments.push({
            id: 'SESS-' + se.sessEquipId,
            assetNo: 'SESS-' + se.sessEquipId,
            code: se.name.split('/')[0].trim().slice(0, 18),
            name: se.name,
            category: inferred.category,
            categoryName: inferred.categoryName,
            location: se.location || (det && det.location) || '양자기술첨단기기센터',
            status: 'active',
            statusLabel: '정상',
            icon: inferred.icon,
            image: se.image || (det && det.image) || 'logo_2dqh.png'
          });
        }
      });
    }
    if(typeof renderEquipmentPortalGrid === 'function') renderEquipmentPortalGrid();
    if(typeof renderEquipmentAnalyticsDashboard === 'function' && typeof currentHubView !== 'undefined' && currentHubView === 'analytics'){
      renderEquipmentAnalyticsDashboard();
    }

    const oldNoticePanel = $('sessNoticeSeminarPanel');
    if(oldNoticePanel) oldNoticePanel.remove();
  }

  async function runSessPortalSync(){
    if(synced) return;
    synced = true;

    try {
      const localRaw = localStorage.getItem(SESS_META_LOCAL_KEY);
      if(localRaw){
        const localObj = JSON.parse(localRaw);
        if(localObj && (localObj.equipDetails || localObj.equipments)) applySessPortalMeta(localObj);
      }
    } catch(_) {}

    let loadedFromSupa = false;
    if(typeof db !== 'undefined' && db){
      try {
        const { data, error } = await db.from('equipment_sessions')
          .select('notes')
          .eq('equipment_code', 'SESS_PORTAL_META')
          .limit(1);
        if(!error && Array.isArray(data) && data[0] && data[0].notes){
          const parsed = JSON.parse(data[0].notes);
          if(parsed && (parsed.equipDetails || parsed.equipments)){
            loadedFromSupa = true;
            try { localStorage.setItem(SESS_META_LOCAL_KEY, JSON.stringify(parsed)); } catch(_) {}
            applySessPortalMeta(parsed);
          }
        }
      } catch(_) {}
    }

    if(!loadedFromSupa){
      try {
        const r = await fetch('/api/sess-sync');
        if(!r.ok) return;
        const d = await r.json();
        if(d && d.success) applySessPortalMeta(d);
      } catch(_) {}
    }
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', runSessPortalSync);
  else runSessPortalSync();
})();
