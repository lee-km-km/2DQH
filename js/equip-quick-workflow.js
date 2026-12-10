// ==========================================================================
// [초단순 2버튼 장비 사용 시작 / 사용 종료 워크플로우 (HR-XRD, OM, UV-Vis, FT-IR 등)]
// ==========================================================================
(function initQuickEquipTwoBtnWorkflow(){
  const ACTIVE_USE_KEY = 'labstock_active_equip_use_v1';
  const LAST_LOG_KEY = 'labstock_last_equip_log_v1';

  function getActiveMap(){
    try { return JSON.parse(localStorage.getItem(ACTIVE_USE_KEY) || '{}'); } catch(_) { return {}; }
  }
  function saveActiveMap(m){
    try { localStorage.setItem(ACTIVE_USE_KEY, JSON.stringify(m)); } catch(_) {}
  }
  function getLastLogMap(){
    try { return JSON.parse(localStorage.getItem(LAST_LOG_KEY) || '{}'); } catch(_) { return {}; }
  }
  function saveLastLogMap(m){
    try { localStorage.setItem(LAST_LOG_KEY, JSON.stringify(m)); } catch(_) {}
  }

  function ensureQuickBar(){
    const hub = $('equipmentDetailHub');
    if(!hub) return null;
    let bar = $('quickEquipTwoBtnBar');
    if(!bar){
      bar = document.createElement('div');
      bar.id = 'quickEquipTwoBtnBar';
      bar.className = 'panel';
      bar.style.cssText = 'margin:12px 0;padding:16px;border-radius:12px;border:1.5px solid var(--border);background:var(--bg-card,#ffffff);';
      const topbar = hub.querySelector('.eq-detail-topbar');
      if(topbar) topbar.insertAdjacentElement('afterend', bar);
      else hub.prepend(bar);
    }
    return bar;
  }

  async function syncActiveFromSupabase(eqId){
    if(typeof db === 'undefined' || !db) return;
    try {
      const { data, error } = await db.from('equipment_sessions')
        .select('*')
        .eq('equipment_code', 'ACTIVE_USE')
        .eq('equipment_id', eqId);
      if(!error && Array.isArray(data)){
        const map = getActiveMap();
        if(data.length > 0){
          const row = data[0];
          let meta = {};
          try { meta = JSON.parse(row.notes || '{}'); } catch(_) {}
          map[eqId] = {
            remoteId: row.id,
            user: row.user_name || '연구원',
            affiliation: row.affiliation || '2DQH',
            startMs: meta.startMs || Date.now(),
            startTimeText: meta.startTimeText || '',
            logId: meta.logId || ''
          };
        } else {
          delete map[eqId];
        }
        saveActiveMap(map);
      }
    } catch(_) {}
  }

  const HRXRD_VIP_KEY = 'labstock_hrxrd_vip_v1';
  window.getHrxrdVipList = function(){
    try {
      const raw = JSON.parse(localStorage.getItem(HRXRD_VIP_KEY) || '[]');
      return Array.isArray(raw) ? raw.map(function(x){ return String(x || '').trim(); }).filter(Boolean) : [];
    } catch(_) { return []; }
  };
  window.setHrxrdVipList = async function(arr){
    const clean = Array.from(new Set((arr || []).map(function(x){ return String(x || '').trim(); }).filter(Boolean)));
    try { localStorage.setItem(HRXRD_VIP_KEY, JSON.stringify(clean)); } catch(_) {}
    if(typeof db !== 'undefined' && db){
      try {
        await db.from('equipment_sessions').delete().eq('equipment_id', 'EQ-XRD-01').eq('equipment_code', 'VIP_CONFIG');
        await db.from('equipment_sessions').insert({
          equipment_id: 'EQ-XRD-01',
          equipment_code: 'VIP_CONFIG',
          used_on: '2099-01-01',
          duration_min: 0,
          user_name: 'SYSTEM',
          notes: JSON.stringify(clean)
        });
      } catch(_) {}
    }
    return clean;
  };
  window.syncHrxrdVipFromSupabase = async function(){
    if(typeof db === 'undefined' || !db) return;
    try {
      const { data, error } = await db.from('equipment_sessions')
        .select('notes')
        .eq('equipment_id', 'EQ-XRD-01')
        .eq('equipment_code', 'VIP_CONFIG')
        .limit(1);
      if(!error && Array.isArray(data) && data.length > 0){
        const parsed = JSON.parse(data[0].notes || '[]');
        if(Array.isArray(parsed)){
          localStorage.setItem(HRXRD_VIP_KEY, JSON.stringify(parsed));
          if(typeof currentSelectedEquipment !== 'undefined' && currentSelectedEquipment === 'EQ-XRD-01'){
            if(typeof renderQuickEquipTwoBtnBar === 'function') renderQuickEquipTwoBtnBar('EQ-XRD-01');
            if(typeof renderGenbaroBookingPanel === 'function') renderGenbaroBookingPanel('EQ-XRD-01');
          }
        }
      }
    } catch(_) {}
  };
  window.isHrxrdAfterHoursAllowed = function(user){
    if(typeof isAdmin === 'function' && isAdmin()) return true;
    if(!user) return false;
    const uname = String(user.username || '').trim().toLowerCase();
    const realName = String(user.name || '').trim().toLowerCase();
    const list = window.getHrxrdVipList().map(function(x){ return x.toLowerCase(); });
    return (uname && list.indexOf(uname) >= 0) || (realName && list.indexOf(realName) >= 0);
  };
  setTimeout(function(){ if(typeof window.syncHrxrdVipFromSupabase === 'function') window.syncHrxrdVipFromSupabase(); }, 600);

  function findCurrentSlotBooking(eqId){
    const now = new Date();
    const curMin = now.getHours() * 60 + now.getMinutes();
    const todayStr = today();
    const toMin = function(s){ const p = String(s || '00:00').split(':'); return (parseInt(p[0],10)||0)*60 + (parseInt(p[1],10)||0); };

    // 1. 연구실 로컬/Supabase 예약 확인
    let all = [];
    try { all = JSON.parse(localStorage.getItem('labstock_equip_bookings_v1') || '[]'); } catch(_) {}
    for(let i = 0; i < all.length; i++){
      const b = all[i];
      if(b.eqId !== eqId || b.date !== todayStr) continue;
      const sl = (b.slots || []).slice().sort();
      if(!sl.length) continue;
      const sMin = toMin(sl[0]), eMin = toMin(sl[sl.length - 1]) + 30;
      if(curMin >= sMin && curMin < eMin){
        return { user: b.user || '예약자', range: sl[0] + '~' + String(Math.floor(eMin/60)).padStart(2,'0') + ':' + String(eMin%60).padStart(2,'0'), isSess: false };
      }
    }
    // 2. SESS 캐시 예약 확인
    if(typeof window._getSessBookingsForEq === 'function'){
      const sList = window._getSessBookingsForEq(eqId, todayStr) || [];
      for(let j = 0; j < sList.length; j++){
        const sb = sList[j];
        const sMin = toMin(sb.startTm), eMin = toMin(sb.endTm);
        if(eMin > sMin && curMin >= sMin && curMin < eMin){
          return { user: sb.user + ' (SESS #' + sb.reservNo + ')', rawUser: sb.user, range: sb.startTm + '~' + sb.endTm, isSess: true };
        }
      }
    }
    return null;
  }

  window.renderQuickEquipTwoBtnBar = function(eqId){
    eqId = eqId || currentSelectedEquipment || 'EQ-XRD-01';
    const bar = ensureQuickBar();
    if(!bar) return;

    const activeMap = getActiveMap();
    const curUse = activeMap[eqId];
    const curUser = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
    const myName = curUser ? (curUser.name || curUser.username || '연구원') : '연구원';
    const isBusyByOther = curUse && curUse.user !== myName;
    const curBooking = !curUse ? findCurrentSlotBooking(eqId) : null;
    const isBookedByOther = !!(curBooking && (curBooking.rawUser || curBooking.user) !== myName);
    const nowObj = new Date();
    const nowMin = nowObj.getHours() * 60 + nowObj.getMinutes();
    const isXrdAfterHoursBlocked = (eqId === 'EQ-XRD-01') && !!curUser && (nowMin < 600 || nowMin >= 1020) && !(typeof window.isHrxrdAfterHoursAllowed === 'function' && window.isHrxrdAfterHoursAllowed(curUser));
    const disableStart = !!(curUse || isBookedByOther || isXrdAfterHoursBlocked);
    const isEn = (localStorage.getItem('labstock_lang') === 'en');

    const statusHtml = curUse
      ? '<div class="quick-eq-status-banner ' + (isBusyByOther ? 'is-busy-other' : 'is-busy-me') + '" style="margin-bottom:14px;padding:12px 14px;border-radius:10px;background:' + (isBusyByOther ? '#fef2f2' : '#eff6ff') + ';border:1px solid ' + (isBusyByOther ? '#fecaca' : '#bfdbfe') + ';color:' + (isBusyByOther ? '#b91c1c' : '#1d4ed8') + ';font-size:14px;font-weight:700;text-align:center;">' +
          (isBusyByOther ? '🔴 이미 사용 중인 장비 (' + safe(curUse.user) + ' · ' + safe(curUse.startTimeText) + ' 시작)' : '🔵 현재 사용 중 (' + safe(curUse.user) + ' · ' + safe(curUse.startTimeText) + ' 시작)') +
        '</div>'
      : (curBooking
          ? '<div class="quick-eq-status-banner is-reserved" style="margin-bottom:14px;padding:12px 14px;border-radius:10px;background:#fffbeb;border:1px solid #fcd34d;color:#b45309;font-size:14px;font-weight:700;text-align:center;">🟠 ' +
              (isEn ? 'Reserved Now (' + safe(curBooking.user) + ' · ' + safe(curBooking.range) + ')' : '현재 예약된 시간입니다 (' + safe(curBooking.user) + ' · ' + safe(curBooking.range) + ')') +
            '</div>'
          : (isXrdAfterHoursBlocked
              ? '<div class="quick-eq-status-banner is-restricted" style="margin-bottom:14px;padding:12px 14px;border-radius:10px;background:#fff7ed;border:1px solid #fed7aa;color:#c2410c;font-size:14px;font-weight:700;text-align:center;">🔒 ' +
                  (isEn ? 'After-hours use (outside 10:00~17:00) is restricted to designated users' : '10:00~17:00 외 시간대는 지정사용자만 사용 가능합니다') +
                '</div>'
              : '<div class="quick-eq-status-banner is-available" style="margin-bottom:14px;padding:12px 14px;border-radius:10px;background:#f0fdf4;border:1px solid #bbf7d0;color:#15803d;font-size:14px;font-weight:700;text-align:center;">🟢 ' + (isEn ? 'Available Now' : '현재 사용 가능한 장비입니다') + '</div>'));

    bar.innerHTML =
      statusHtml +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">' +
        '<button type="button" id="btnQuickEquipStart" class="quick-eq-btn' + (disableStart ? ' is-disabled' : ' is-start') + '" ' + (disableStart ? 'disabled' : '') + ' style="width:100%;min-height:92px;font-size:17px;font-weight:800;border:none;border-radius:14px;cursor:' + (disableStart ? 'not-allowed' : 'pointer') + ';background:' + (disableStart ? '#e2e8f0' : '#2563eb') + ';color:' + (disableStart ? '#64748b' : '#ffffff') + ';box-shadow:' + (disableStart ? 'none' : '0 4px 14px rgba(37,99,235,0.22)') + ';">' + (isEn ? '▶ Start Use' : '▶ 사용 시작') + '</button>' +
        '<button type="button" id="btnQuickEquipEnd" class="quick-eq-btn' + (!curUse ? ' is-disabled' : ' is-end') + '" ' + (!curUse ? 'disabled' : '') + ' style="width:100%;min-height:92px;font-size:17px;font-weight:800;border:none;border-radius:14px;cursor:' + (!curUse ? 'not-allowed' : 'pointer') + ';background:' + (!curUse ? '#e2e8f0' : '#dc2626') + ';color:' + (!curUse ? '#64748b' : '#ffffff') + ';box-shadow:' + (!curUse ? 'none' : '0 4px 14px rgba(220,38,38,0.22)') + ';">' + (isEn ? '⏹ End Use' : '⏹ 사용 종료') + '</button>' +
      '</div>';

    const btnStart = $('btnQuickEquipStart');
    if(btnStart) btnStart.onclick = function(){
      if(!curUser){
        toast('🔒 로그인한 회원만 장비를 사용할 수 있습니다.');
        if(typeof openModal === 'function') openModal('login');
        return;
      }
      const clickNow = new Date();
      const clickMin = clickNow.getHours() * 60 + clickNow.getMinutes();
      if(eqId === 'EQ-XRD-01' && (clickMin < 600 || clickMin >= 1020) && !(typeof window.isHrxrdAfterHoursAllowed === 'function' && window.isHrxrdAfterHoursAllowed(curUser))){
        toast('🔒 HRXRD는 10:00~17:00 외 시간대에 지정사용자만 사용 가능합니다.');
        return;
      }
      const map = getActiveMap();
      if(map[eqId]){ toast('이미 사용 중인 장비입니다.'); return; }
      const now = new Date();
      const eqObj = (researchEquipments || []).find(function(e){ return e.id === eqId; });
      const eqCode = eqObj ? eqObj.code : eqId;
      const logId = 'LOG-' + now.getTime();
      const affilStr = curUser
        ? (curUser.affiliation || '2DQH') + ' (' + (curUser.is_center || '연구단 소속') + '/' + (curUser.campus_type || '교내') + '/' + (curUser.is_energy_dept || '에너지과학과') + ')'
        : '2DQH';

      map[eqId] = {
        user: myName,
        affiliation: curUser ? (curUser.affiliation || '2DQH') : '2DQH',
        is_center: curUser ? (curUser.is_center || '연구단 소속') : '연구단 소속',
        campus_type: curUser ? (curUser.campus_type || '교내') : '교내',
        is_energy_dept: curUser ? (curUser.is_energy_dept || '에너지과학과') : '에너지과학과',
        startMs: now.getTime(),
        startTimeText: pad(now.getHours()) + ':' + pad(now.getMinutes()),
        logId: logId
      };
      saveActiveMap(map);
      if(typeof db !== 'undefined' && db){
        db.from('equipment_sessions').insert({
          equipment_id: eqId,
          equipment_code: 'ACTIVE_USE',
          used_on: today(),
          user_name: myName,
          affiliation: affilStr,
          notes: JSON.stringify({ startMs: map[eqId].startMs, startTimeText: map[eqId].startTimeText, logId: logId })
        }).select().then(function(r){
          if(r && r.data && r.data[0]){
            const m2 = getActiveMap();
            if(m2[eqId]){ m2[eqId].remoteId = r.data[0].id; saveActiveMap(m2); }
          }
        }, function(){});
      }

      if(eqId === 'EQ-XRD-01' && typeof xrdLogs !== 'undefined' && Array.isArray(xrdLogs)){
        xrdLogs.unshift({
          id: logId,
          used_on: today(),
          start_time: map[eqId].startTimeText,
          end_time: '',
          duration_min: 0,
          sample_count: 1,
          user_name: myName,
          affiliation: affilStr,
          status: 'in_use',
          notes: '사용 중'
        });
        if(typeof saveLocalStorage === 'function') saveLocalStorage();
        if(typeof renderXrdLogs === 'function') renderXrdLogs();
      } else if(typeof equipmentSessions !== 'undefined' && Array.isArray(equipmentSessions)){
        equipmentSessions.unshift({
          id: logId,
          equipment_id: eqId,
          equipment_code: eqCode,
          used_on: today(),
          start_time: map[eqId].startTimeText,
          end_time: '',
          duration_min: 0,
          sample_count: 1,
          user_name: myName,
          affiliation: affilStr,
          status: 'in_use',
          notes: '사용 중'
        });
        if(typeof saveLocalStorage === 'function') saveLocalStorage();
        if(typeof renderEquipmentTestSessions === 'function') renderEquipmentTestSessions(eqCode);
      }

      toast('▶ 사용 시작이 로그북에 기록되었습니다.');
      renderQuickEquipTwoBtnBar(eqId);
    };

    const btnEnd = $('btnQuickEquipEnd');
    if(btnEnd) btnEnd.onclick = function(){
      if(!curUser){
        toast('🔒 로그인한 회원만 사용할 수 있습니다.');
        if(typeof openModal === 'function') openModal('login');
        return;
      }
      openQuickEndPopup(eqId);
    };
  };

  function openQuickEndPopup(eqId){
    const activeMap = getActiveMap();
    const curUse = activeMap[eqId];
    if(!curUse) return;
    const lastMap = getLastLogMap();
    const prev = lastMap[eqId];
    const isXrd = (eqId === 'EQ-XRD-01');

    let modal = $('quickEquipEndBackdrop');
    if(!modal){
      modal = document.createElement('div');
      modal.id = 'quickEquipEndBackdrop';
      modal.className = 'backdrop';
      modal.style.zIndex = '2700';
      document.body.appendChild(modal);
    }

    const prevSummary = prev
      ? (isXrd
          ? 'Chiller: ' + safe(prev.chillerStart || '22') + '→' + safe(prev.chillerEnd || '22') + '°C · Vacuum: ' + safe(prev.vacuumStart || '90') + '→' + safe(prev.vacuumEnd || '180') + 'mV · ' + safe(prev.align || 'PB') + ' / ' + safe(prev.scanType || '2theta-omega')
          : '시료: ' + safe(prev.sampleName || '-') + ' · 조건: ' + safe(prev.condition || '-'))
      : '';

    const prevNotice = prev
      ? '<div style="padding:10px 12px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;margin-bottom:12px;font-size:13px;color:#1e3a8a;">' +
          '<b>💡 이전 사용과 동일한 조건으로 로그북을 작성할까요?</b><br>' +
          '<span style="font-size:12px;color:#3b82f6;">' + prevSummary + '</span>' +
        '</div>'
      : '<div style="padding:10px 12px;background:#f8fafc;border:1px solid var(--border);border-radius:8px;margin-bottom:12px;font-size:13px;color:var(--ink);">첫 사용입니다. 아래 로그북 항목을 입력해 주세요.</div>';

    const xrdFieldsHtml = isXrd
      ? '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">' +
          '<div><label style="display:block;font-size:12px;font-weight:700;margin-bottom:3px;">Chiller Start (°C)</label><input type="number" step="0.1" id="quickEndChillerStart" value="' + safe(prev ? (prev.chillerStart || '22') : '22') + '" style="width:100%;height:38px;padding:6px 8px;border:1px solid var(--border);border-radius:8px;box-sizing:border-box;"></div>' +
          '<div><label style="display:block;font-size:12px;font-weight:700;margin-bottom:3px;">Chiller End (°C)</label><input type="number" step="0.1" id="quickEndChillerEnd" value="' + safe(prev ? (prev.chillerEnd || '22') : '22') + '" style="width:100%;height:38px;padding:6px 8px;border:1px solid var(--border);border-radius:8px;box-sizing:border-box;"></div>' +
          '<div><label style="display:block;font-size:12px;font-weight:700;margin-bottom:3px;">Vacuum Start (mV)</label><input type="number" id="quickEndVacStart" value="' + safe(prev ? (prev.vacuumStart || '90') : '90') + '" style="width:100%;height:38px;padding:6px 8px;border:1px solid var(--border);border-radius:8px;box-sizing:border-box;"></div>' +
          '<div><label style="display:block;font-size:12px;font-weight:700;margin-bottom:3px;">Vacuum End (mV)</label><input type="number" id="quickEndVacEnd" value="' + safe(prev ? (prev.vacuumEnd || '180') : '180') + '" style="width:100%;height:38px;padding:6px 8px;border:1px solid var(--border);border-radius:8px;box-sizing:border-box;"></div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">' +
          '<div><label style="display:block;font-size:12px;font-weight:700;margin-bottom:3px;">Align</label><select id="quickEndAlign" style="width:100%;height:38px;padding:6px 8px;border:1px solid var(--border);border-radius:8px;"><option value="PB"' + ((!prev || prev.align === 'PB') ? ' selected' : '') + '>PB</option><option value="BB"' + ((prev && prev.align === 'BB') ? ' selected' : '') + '>BB</option></select></div>' +
          '<div><label style="display:block;font-size:12px;font-weight:700;margin-bottom:3px;">Scan type</label><input type="text" id="quickEndScanType" value="' + safe(prev ? (prev.scanType || '2theta-omega') : '2theta-omega') + '" style="width:100%;height:38px;padding:6px 8px;border:1px solid var(--border);border-radius:8px;box-sizing:border-box;"></div>' +
        '</div>'
      : '<label style="display:block;font-size:13px;font-weight:700;margin-bottom:4px;">측정 조건</label>' +
        '<input type="text" id="quickEndCond" value="' + safe(prev ? (prev.condition || '') : '') + '" placeholder="예: 파장 532nm, 배율 50x 등" style="width:100%;height:40px;padding:8px 10px;border:1px solid var(--border);border-radius:8px;margin-bottom:10px;box-sizing:border-box;">';

    modal.innerHTML =
      '<section class="modal" role="dialog" aria-modal="true" style="max-width:460px;width:min(460px,94vw);max-height:90dvh;overflow-y:auto;border-radius:14px;background:var(--bg-card,#fff);">' +
        '<div class="modal-head" style="padding:14px 16px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;">' +
          '<h3 style="margin:0;font-size:16px;font-weight:800;">⏹ 사용 종료 및 로그북 작성</h3>' +
          '<button type="button" id="btnCloseQuickEnd" class="icon-btn">✕</button>' +
        '</div>' +
        '<div style="padding:16px;">' +
          prevNotice +
          '<label style="display:block;font-size:13px;font-weight:700;margin-bottom:4px;">시료 개수 *</label>' +
          '<input type="number" id="quickEndSamples" min="1" value="' + (prev ? (prev.samples || 1) : 1) + '" style="width:100%;height:42px;padding:8px 10px;border:1px solid var(--border);border-radius:8px;margin-bottom:10px;box-sizing:border-box;">' +
          '<div id="quickEndEditFields" style="display:' + (prev ? 'none' : 'block') + ';">' +
            '<label style="display:block;font-size:13px;font-weight:700;margin-bottom:4px;">시료명 / 설명</label>' +
            '<input type="text" id="quickEndSampleName" value="' + safe(prev ? (prev.sampleName || '') : '') + '" placeholder="예: MoS2/hBN, SiO2 wafer" style="width:100%;height:40px;padding:8px 10px;border:1px solid var(--border);border-radius:8px;margin-bottom:10px;box-sizing:border-box;">' +
            xrdFieldsHtml +
            '<label style="display:block;font-size:13px;font-weight:700;margin-bottom:4px;">Memo / Issue (특이사항)</label>' +
            '<textarea id="quickEndDetail" rows="2" placeholder="특이사항이 없으면 비워두세요" style="width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:8px;margin-bottom:10px;box-sizing:border-box;">' + safe(prev ? (prev.detail || '') : '') + '</textarea>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;">' +
            (prev ? '<button type="button" id="btnQuickEndToggleEdit" class="btn" style="flex:1;min-height:46px;border-radius:8px;">✏️ 내용 수정 후 작성</button>' : '') +
            '<button type="button" id="btnQuickEndConfirm" class="btn primary" style="flex:1;min-height:46px;background:#059669;border-color:#059669;color:#fff;font-weight:800;border-radius:8px;">' + (prev ? '✓ 예, 동일하게 종료' : '✓ 로그북 저장 후 종료') + '</button>' +
          '</div>' +
        '</div>' +
      '</section>';

    modal.classList.add('open');

    $('btnCloseQuickEnd').onclick = function(){ modal.classList.remove('open'); };
    const toggleBtn = $('btnQuickEndToggleEdit');
    if(toggleBtn){
      toggleBtn.onclick = function(){
        const box = $('quickEndEditFields');
        if(box) box.style.display = 'block';
        toggleBtn.style.display = 'none';
        $('btnQuickEndConfirm').textContent = '✓ 수정 내용으로 종료';
      };
    }

    $('btnQuickEndConfirm').onclick = function(){
      const samples = Math.max(1, parseInt($('quickEndSamples').value || '1', 10));
      const sampleName = ($('quickEndSampleName') ? $('quickEndSampleName').value : '').trim();
      const cond = ($('quickEndCond') ? $('quickEndCond').value : '').trim();
      const detail = ($('quickEndDetail') ? $('quickEndDetail').value : '').trim();

      const chillerStart = $('quickEndChillerStart') ? $('quickEndChillerStart').value : '22';
      const chillerEnd = $('quickEndChillerEnd') ? $('quickEndChillerEnd').value : '22';
      const vacStart = $('quickEndVacStart') ? $('quickEndVacStart').value : '90';
      const vacEnd = $('quickEndVacEnd') ? $('quickEndVacEnd').value : '180';
      const align = $('quickEndAlign') ? $('quickEndAlign').value : 'PB';
      const scanType = ($('quickEndScanType') ? $('quickEndScanType').value : '2theta-omega').trim();

      const nowMs = Date.now();
      const rawMins = Math.max(1, Math.round((nowMs - (curUse.startMs || nowMs)) / 60000));
      const mins = Math.max(30, Math.ceil(rawMins / 30) * 30);

      const lm = getLastLogMap();
      lm[eqId] = {
        sampleName: sampleName, samples: samples, condition: cond, detail: detail,
        chillerStart: chillerStart, chillerEnd: chillerEnd, vacuumStart: vacStart, vacuumEnd: vacEnd, align: align, scanType: scanType
      };
      saveLastLogMap(lm);

      const eqObj = (researchEquipments || []).find(function(e){ return e.id === eqId; });
      const eqCode = eqObj ? eqObj.code : eqId;
      const nowD = new Date(nowMs);
      const endTimeText = pad(nowD.getHours()) + ':' + pad(nowD.getMinutes());
      const affilStr = curUse.affiliation + ' (' + curUse.is_center + '/' + curUse.campus_type + '/' + curUse.is_energy_dept + ')';
      const noteStr = isXrd
        ? (sampleName ? sampleName + ' | ' : '') + align + ' / ' + scanType + (detail ? ' | ' + detail : '')
        : (sampleName ? '시료: ' + sampleName + ' | ' : '') + (cond ? '[' + cond + '] ' : '') + detail;

      if(isXrd && typeof xrdLogs !== 'undefined' && Array.isArray(xrdLogs)){
        const existing = curUse.logId ? xrdLogs.find(function(l){ return l.id === curUse.logId; }) : null;
        if(existing){
          existing.end_time = endTimeText;
          existing.duration_min = mins;
          existing.sample_count = samples;
          existing.chiller_start = Number(chillerStart);
          existing.chiller_end = Number(chillerEnd);
          existing.vacuum_start = Number(vacStart);
          existing.vacuum_end = Number(vacEnd);
          existing.alignment = align;
          existing.scan_type = scanType;
          existing.status = 'completed';
          existing.notes = noteStr;
        } else {
          const newXrdObj = {
            id: 'LOG-' + nowMs,
            used_on: today(),
            start_time: curUse.startTimeText || '',
            end_time: endTimeText,
            duration_min: mins,
            sample_count: samples,
            chiller_start: Number(chillerStart),
            chiller_end: Number(chillerEnd),
            vacuum_start: Number(vacStart),
            vacuum_end: Number(vacEnd),
            alignment: align,
            scan_type: scanType,
            user_name: curUse.user,
            affiliation: affilStr,
            status: 'completed',
            notes: noteStr
          };
          if(typeof window.dedupeUnloggedBookingsForRealLog === 'function'){
            window.dedupeUnloggedBookingsForRealLog('EQ-XRD-01', newXrdObj);
          }
          xrdLogs.unshift(newXrdObj);
        }
        if(typeof db !== 'undefined' && db){
          db.from('xrd_logs').insert({
            used_on: today(),
            start_time: curUse.startTimeText || '',
            end_time: endTimeText,
            duration_min: mins,
            sample_count: samples,
            chiller_start: Number(chillerStart),
            chiller_end: Number(chillerEnd),
            vacuum_start: Number(vacStart),
            vacuum_end: Number(vacEnd),
            alignment: align,
            scan_type: scanType,
            user_name: curUse.user,
            affiliation: affilStr,
            status: 'completed',
            notes: noteStr
          }).then(function(r){ if(r && r.error) console.warn('xrd_logs insert:', r.error.message); });
        }
        if(typeof saveLocalStorage === 'function') saveLocalStorage();
        if(typeof renderXrdLogs === 'function') renderXrdLogs();
      } else if(typeof equipmentSessions !== 'undefined' && Array.isArray(equipmentSessions)){
        const existing = curUse.logId ? equipmentSessions.find(function(s){ return s.id === curUse.logId; }) : null;
        if(existing){
          existing.end_time = endTimeText;
          existing.duration_min = mins;
          existing.sample_count = samples;
          existing.status = 'completed';
          existing.notes = noteStr;
        } else {
          const newSesObj = {
            id: 'SES-' + nowMs,
            equipment_id: eqId,
            equipment_code: eqCode,
            used_on: today(),
            start_time: curUse.startTimeText || '',
            end_time: endTimeText,
            duration_min: mins,
            sample_count: samples,
            user_name: curUse.user,
            affiliation: affilStr,
            status: 'completed',
            notes: noteStr
          };
          if(typeof window.dedupeUnloggedBookingsForRealLog === 'function'){
            window.dedupeUnloggedBookingsForRealLog(eqId, newSesObj);
          }
          equipmentSessions.unshift(newSesObj);
        }
        if(typeof db !== 'undefined' && db){
          db.from('equipment_sessions').insert({
            equipment_id: eqId,
            equipment_code: eqCode,
            used_on: today(),
            start_time: curUse.startTimeText || '',
            end_time: endTimeText,
            duration_min: mins,
            sample_count: samples,
            user_name: curUse.user,
            affiliation: affilStr,
            status: 'completed',
            notes: noteStr
          }).then(function(r){ if(r && r.error) console.warn('equipment_sessions insert:', r.error.message); });
        }
        if(typeof saveLocalStorage === 'function') saveLocalStorage();
        if(typeof renderEquipmentTestSessions === 'function') renderEquipmentTestSessions(eqCode);
      }

      const am = getActiveMap();
      const remoteId = am[eqId] && am[eqId].remoteId;
      delete am[eqId];
      saveActiveMap(am);
      if(typeof db !== 'undefined' && db){
        if(remoteId) db.from('equipment_sessions').delete().eq('id', remoteId).then(function(){});
        else db.from('equipment_sessions').delete().eq('equipment_code', 'ACTIVE_USE').eq('equipment_id', eqId).then(function(){});
      }

      modal.classList.remove('open');
      toast('✓ 사용 종료 (' + mins + '분) 및 로그북이 저장되었습니다.');
      renderQuickEquipTwoBtnBar(eqId);
    };
  }

  const origSelect = window.selectResearchEquipment;
  if(typeof origSelect === 'function'){
    window.selectResearchEquipment = function(eqId){
      const res = origSelect.apply(this, arguments);
      renderQuickEquipTwoBtnBar(eqId);
      syncActiveFromSupabase(eqId).then(function(){ renderQuickEquipTwoBtnBar(eqId); });
      return res;
    };
  }
})();

