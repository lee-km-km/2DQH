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
  function getPresetUserScope(){
    try {
      const cu = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
      if(cu && cu.username) return String(cu.username).trim().toLowerCase();
      if(typeof session !== 'undefined' && session && session.user && !session.user.is_anonymous && session.user.id){
        return String(session.user.id);
      }
    } catch(_) {}
    return 'default';
  }
  function getEqLastPreset(eqId){
    const map = getLastLogMap();
    const uid = getPresetUserScope();
    return map[uid + '|' + eqId] || map[eqId] || null;
  }
  function saveEqLastPreset(eqId, entry){
    const map = getLastLogMap();
    const uid = getPresetUserScope();
    const old = map[uid + '|' + eqId] || map[eqId] || {};
    const prevRecents = Array.isArray(old.recentSamples) ? old.recentSamples : [];
    const curSample = String((entry && entry.sampleName) || '').trim();
    const nextRecents = curSample
      ? [curSample].concat(prevRecents.filter(function(x){ return x && x !== curSample; })).slice(0, 4)
      : prevRecents;
    const merged = Object.assign({}, old, entry, {
      recentSamples: nextRecents,
      updatedAt: Date.now()
    });
    map[uid + '|' + eqId] = merged;
    map[eqId] = merged;
    saveLastLogMap(map);
    return merged;
  }
  function clearEqLastPreset(eqId){
    const map = getLastLogMap();
    const uid = getPresetUserScope();
    delete map[uid + '|' + eqId];
    delete map[eqId];
    saveLastLogMap(map);
  }
  if(typeof window !== 'undefined'){
    window._labEquipLastPreset = {
      get: getEqLastPreset,
      save: saveEqLastPreset,
      clear: clearEqLastPreset
    };
  }

  function ensureQuickBar(eqId){
    const hub = $('equipmentDetailHub');
    if(!hub) return null;
    let bar = $('quickEquipTwoBtnBar');
    if(!bar){
      bar = document.createElement('div');
      bar.id = 'quickEquipTwoBtnBar';
      bar.className = 'panel';
      bar.style.cssText = 'margin:12px 0;padding:16px;border-radius:12px;border:1.5px solid var(--border);background:var(--bg-card,#ffffff);';
    }
    const wsSlot = $('wsQuickBarSlot');
    const isXrd = (eqId === 'EQ-XRD-01');
    if(!isXrd && wsSlot && $('dynamicEquipmentWorkspace') && !$('dynamicEquipmentWorkspace').classList.contains('hidden')){
      if(bar.parentNode !== wsSlot) wsSlot.appendChild(bar);
    } else {
      const topbar = hub.querySelector('.eq-detail-topbar');
      if(topbar && bar.previousElementSibling !== topbar) topbar.insertAdjacentElement('afterend', bar);
      else if(!topbar && bar.parentNode !== hub) hub.prepend(bar);
    }
    return bar;
  }

  function formatQuickUserAffil(u){
    if(!u) return '';
    if(typeof window !== 'undefined' && typeof window.formatUserAffiliationForLog === 'function'){
      return window.formatUserAffiliationForLog(u.affiliation, u.is_center, u.campus_type, u.is_energy_dept);
    }
    const base = String(u.affiliation || '').trim();
    const ctr = String(u.is_center || '').trim();
    const cmp = String(u.campus_type || '').trim();
    const dept = String(u.is_energy_dept || '').trim();
    if(ctr === '연구단 소속'){
      if(!base) return '2DQH (연구단 소속/교내/에너지학과)';
      return /(?:2dqh|ibs|이차원|연구단)/i.test(base) ? base : (base + ' (2DQH 연구단)');
    }
    if(cmp === '교외'){
      if(!base) return '교외 기관';
      return (base.includes('교외') || base.includes('외부')) ? base : (base + ' (교외)');
    }
    if(cmp === '교내'){
      const tag = ((dept === '에너지학과' || dept === '에너지과학과') && !base.includes('에너지학과') && !base.includes('에너지과학')) ? '교내/에너지학과' : '교내';
      return base ? (base + ' (' + tag + ')') : tag;
    }
    return base;
  }

  function startQuickSessionForEq(eqId, actor){
    const map = getActiveMap();
    if(map[eqId]){ toast('이미 사용 중인 장비입니다.'); return; }
    const now = new Date();
    const eqObj = (researchEquipments || []).find(function(e){ return e.id === eqId; });
    const eqCode = eqObj ? eqObj.code : eqId;
    const eqCfg = (window.LabEquipmentEngine && typeof window.LabEquipmentEngine.getWorkspaceConfig === 'function')
      ? window.LabEquipmentEngine.getWorkspaceConfig(eqId)
      : null;
    const logId = 'LOG-' + now.getTime();
    const myName = String(actor.name || '연구원').trim();
    const profStr = String(actor.professor || '').trim();
    const affilStr = formatQuickUserAffil(actor);

    map[eqId] = {
      user: myName,
      professor: profStr,
      affiliation: affilStr,
      is_center: actor.is_center || '',
      campus_type: actor.campus_type || '',
      is_energy_dept: actor.is_energy_dept || '',
      isGuestLocal: !!actor.isGuestLocal,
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
        professor: profStr,
        notes: JSON.stringify({ startMs: map[eqId].startMs, startTimeText: map[eqId].startTimeText, logId: logId, professor: profStr })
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
        professor: profStr,
        status: 'in_use',
        notes: '사용 중'
      });
      if(typeof saveLocalStorage === 'function') saveLocalStorage();
      if(typeof renderXrdLogs === 'function') renderXrdLogs();
    } else if(typeof equipmentSessions !== 'undefined' && Array.isArray(equipmentSessions)){
      const eqTable = eqCfg ? eqCfg.tableName : ((typeof getEquipmentLogTable === 'function') ? getEquipmentLogTable(eqId) : 'equipment_sessions');
      equipmentSessions.unshift({
        id: logId,
        equipment_id: eqId,
        equipment_code: eqCode,
        source_table: eqTable,
        used_on: today(),
        start_time: map[eqId].startTimeText,
        end_time: '',
        duration_min: 0,
        sample_count: 1,
        user_name: myName,
        affiliation: affilStr,
        professor: profStr,
        status: 'in_use',
        notes: '사용 중'
      });
      if(typeof saveLocalStorage === 'function') saveLocalStorage();
      if(window.LabEquipmentEngine && typeof window.LabEquipmentEngine.renderDynamicWorkspace === 'function'){
        window.LabEquipmentEngine.renderDynamicWorkspace(eqId);
      }
      if(typeof renderEquipmentTestSessions === 'function') renderEquipmentTestSessions(eqCode);
    }

    toast('▶ 사용 시작이 로그북에 기록되었습니다.');
    renderQuickEquipTwoBtnBar(eqId);
  }

  function openQuickGuestStartModal(eqId){
    let modal = $('quickGuestStartBackdrop');
    if(!modal){
      modal = document.createElement('div');
      modal.id = 'quickGuestStartBackdrop';
      modal.className = 'backdrop';
      modal.style.zIndex = '2700';
      document.body.appendChild(modal);
    }
    const gName = localStorage.getItem('xrd_user_name') || '';
    const gProf = localStorage.getItem('xrd_professor') || '';
    const gAffil = localStorage.getItem('xrd_affiliation') || '';
    const gCenter = localStorage.getItem('xrd_is_center') || '연구단 소속';
    const gCampus = localStorage.getItem('xrd_campus_type') || '교내';
    const rawGDept = localStorage.getItem('xrd_is_energy_dept') || '에너지학과';
    const gDept = (rawGDept === '에너지과학과') ? '에너지학과' : rawGDept;

    modal.innerHTML =
      '<section class="modal" role="dialog" aria-modal="true" style="max-width:460px;width:min(460px,95vw);border-radius:14px;background:var(--bg-card,#fff);">' +
        '<div class="modal-head" style="padding:14px 16px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;">' +
          '<h3 style="margin:0;font-size:15.5px;font-weight:800;">▶ 비로그인 사용 시작 · 소속 입력</h3>' +
          '<button type="button" id="btnCloseQuickGuestStart" class="icon-btn">✕</button>' +
        '</div>' +
        '<form id="formQuickGuestStart" style="padding:16px;display:flex;flex-direction:column;gap:10px;">' +
          '<div style="font-size:12px;color:var(--ink-light);background:var(--bg-subtle,#f8fafc);padding:8px 10px;border-radius:8px;border:1px solid var(--border);">💡 비로그인 상태에서도 이름과 소속을 입력하면 바로 사용할 수 있습니다. (로그인 시 자동 기입)</div>' +
          '<label class="field">사용자 성명 *<input id="qgUserName" required maxlength="100" value="' + safe(gName) + '" placeholder="예: 홍길동"></label>' +
          '<label class="field">지도교수 *<input id="qgProfessor" required maxlength="100" value="' + safe(gProf) + '" placeholder="예: 신현석 교수님"></label>' +
          '<label class="field">소속 (연구실/기관) *<input id="qgAffiliation" required maxlength="100" value="' + safe(gAffil) + '" placeholder="예: 에너지학과, 신소재공학과, 2DQH"></label>' +
          '<div style="padding:10px 12px;border:1px solid var(--border);border-radius:8px;background:var(--bg-subtle,#f8fafc);display:flex;flex-direction:column;gap:8px;">' +
            '<label class="field" style="font-size:12.5px;margin:0;">2DQH 연구단 소속 여부<select id="qgIsCenter">' +
              '<option value="연구단 소속"' + (gCenter === '연구단 소속' ? ' selected' : '') + '>예 (2DQH 연구단)</option>' +
              '<option value="타 소속"' + (gCenter === '타 소속' ? ' selected' : '') + '>아니오 (타 소속)</option>' +
            '</select></label>' +
            '<div id="qgExtraBox" style="display:' + (gCenter === '타 소속' ? 'grid' : 'none') + ';grid-template-columns:1fr 1fr;gap:8px;">' +
              '<label class="field" style="font-size:12px;margin:0;">교내 / 교외<select id="qgCampusType">' +
                '<option value="교내"' + (gCampus === '교내' ? ' selected' : '') + '>교내 (성균관대)</option>' +
                '<option value="교외"' + (gCampus === '교외' ? ' selected' : '') + '>교외 (외부기관)</option>' +
              '</select></label>' +
              '<label class="field" style="font-size:12px;margin:0;">에너지학과 여부<select id="qgIsEnergyDept">' +
                '<option value="에너지학과"' + (gDept === '에너지학과' ? ' selected' : '') + '>예 (에너지학과)</option>' +
                '<option value="타학과/기타"' + (gDept === '타학과/기타' ? ' selected' : '') + '>아니오 (타학과/기타)</option>' +
              '</select></label>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:4px;">' +
            '<button type="button" class="btn" id="btnCancelQuickGuestStart">취소</button>' +
            '<button type="submit" class="btn primary" style="font-weight:700;">▶ 사용 시작</button>' +
          '</div>' +
        '</form>' +
      '</section>';

    modal.classList.add('open');
    const closeFn = function(){ modal.classList.remove('open'); };
    $('btnCloseQuickGuestStart').onclick = closeFn;
    $('btnCancelQuickGuestStart').onclick = closeFn;
    const ctrSel = $('qgIsCenter');
    const extBox = $('qgExtraBox');
    if(ctrSel && extBox){
      ctrSel.onchange = function(){ extBox.style.display = (ctrSel.value === '타 소속') ? 'grid' : 'none'; };
    }
    $('formQuickGuestStart').onsubmit = function(ev){
      ev.preventDefault();
      const nameVal = ($('qgUserName').value || '').trim();
      const profVal = ($('qgProfessor').value || '').trim();
      const affilVal = ($('qgAffiliation').value || '').trim();
      const ctrVal = ($('qgIsCenter').value || '연구단 소속').trim();
      const campusVal = (ctrVal === '연구단 소속') ? '교내' : ($('qgCampusType').value || '교내').trim();
      const deptVal = (ctrVal === '연구단 소속') ? '에너지학과' : ($('qgIsEnergyDept').value || '타학과/기타').trim();
      if(!nameVal || !profVal || !affilVal){
        toast('사용자 성명, 지도교수, 소속을 모두 입력해 주세요.');
        return;
      }
      try {
        localStorage.setItem('xrd_user_name', nameVal);
        localStorage.setItem('xrd_professor', profVal);
        localStorage.setItem('xrd_affiliation', affilVal);
        localStorage.setItem('xrd_is_center', ctrVal);
        localStorage.setItem('xrd_campus_type', campusVal);
        localStorage.setItem('xrd_is_energy_dept', deptVal);
      } catch(_) {}
      closeFn();
      startQuickSessionForEq(eqId, {
        name: nameVal,
        professor: profVal,
        affiliation: affilVal,
        is_center: ctrVal,
        campus_type: campusVal,
        is_energy_dept: deptVal,
        isGuestLocal: true
      });
    };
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
            professor: row.professor || meta.professor || '',
            affiliation: row.affiliation || '',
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
    const bar = ensureQuickBar(eqId);
    if(!bar) return;

    const activeMap = getActiveMap();
    const curUse = activeMap[eqId];
    const curUser = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
    const guestStoredName = (localStorage.getItem('xrd_user_name') || '').trim();
    const myName = curUser ? (curUser.name || curUser.username || '연구원') : (guestStoredName || '연구원');
    const isBusyByOther = Boolean(curUse && curUser && curUse.user !== myName) || Boolean(curUse && !curUser && !curUse.isGuestLocal && guestStoredName && curUse.user !== guestStoredName);
    const curBooking = !curUse ? findCurrentSlotBooking(eqId) : null;
    const isBookedByOther = !!(curBooking && (curBooking.rawUser || curBooking.user) !== myName);
    const eqCfg = (window.LabEquipmentEngine && typeof window.LabEquipmentEngine.getWorkspaceConfig === 'function')
      ? window.LabEquipmentEngine.getWorkspaceConfig(eqId)
      : null;
    const isRestrictedEq = eqCfg ? eqCfg.afterHoursRestricted : (eqId === 'EQ-XRD-01');
    const nowObj = new Date();
    const nowMin = nowObj.getHours() * 60 + nowObj.getMinutes();
    const isXrdAfterHoursBlocked = isRestrictedEq && !!curUser && (nowMin < 600 || nowMin >= 1020) && !(typeof window.isHrxrdAfterHoursAllowed === 'function' && window.isHrxrdAfterHoursAllowed(curUser));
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
      const clickNow = new Date();
      const clickMin = clickNow.getHours() * 60 + clickNow.getMinutes();
      if(isRestrictedEq && (clickMin < 600 || clickMin >= 1020)){
        if(!curUser){
          toast('🔒 10:00~17:00 외 시간대는 지정사용자 승인 회원 로그인 후 이용 가능합니다.');
          if(typeof openModal === 'function') openModal('login');
          return;
        }
        if(!(typeof window.isHrxrdAfterHoursAllowed === 'function' && window.isHrxrdAfterHoursAllowed(curUser))){
          toast('🔒 ' + (eqCfg ? eqCfg.code : 'HRXRD') + '는 10:00~17:00 외 시간대에 지정사용자만 사용 가능합니다.');
          return;
        }
      }
      if(!curUser){
        openQuickGuestStartModal(eqId);
        return;
      }
      startQuickSessionForEq(eqId, {
        name: curUser.name || curUser.username || '연구원',
        professor: curUser.advisor || '',
        affiliation: curUser.affiliation || '',
        is_center: curUser.is_center || '',
        campus_type: curUser.campus_type || '',
        is_energy_dept: curUser.is_energy_dept || '',
        isGuestLocal: false
      });
    };

    const btnEnd = $('btnQuickEquipEnd');
    if(btnEnd) btnEnd.onclick = function(){
      openQuickEndPopup(eqId);
    };
  };

  function openQuickEndPopup(eqId){
    const activeMap = getActiveMap();
    const curUse = activeMap[eqId];
    if(!curUse) return;
    const curUser = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
    const prev = getEqLastPreset(eqId);
    const eqCfg = (window.LabEquipmentEngine && typeof window.LabEquipmentEngine.getWorkspaceConfig === 'function')
      ? window.LabEquipmentEngine.getWorkspaceConfig(eqId)
      : null;
    const isXrd = eqCfg ? eqCfg.isXrd : (eqId === 'EQ-XRD-01');
    const eqCode = (eqCfg && eqCfg.code) || eqId;
    const schema = (eqCfg && eqCfg.schema) ? eqCfg.schema : ((typeof EQUIPMENT_SCHEMAS !== 'undefined' && EQUIPMENT_SCHEMAS[eqId]) || null);

    let modal = $('quickEquipEndBackdrop');
    if(!modal){
      modal = document.createElement('div');
      modal.id = 'quickEquipEndBackdrop';
      modal.className = 'backdrop';
      modal.style.zIndex = '2700';
      document.body.appendChild(modal);
    }

    const recentSamples = (prev && Array.isArray(prev.recentSamples)) ? prev.recentSamples : [];
    const recentSampleChipsHtml = recentSamples.length
      ? '<div class="qe-pill-group" style="margin-top:4px;">' +
          '<span class="qe-field-sub" style="align-self:center;">최근:</span>' +
          recentSamples.map(function(s){
            return '<button type="button" class="qe-pill sm" data-qe-sample-pick="' + safe(s) + '">' + safe(s) + '</button>';
          }).join('') +
        '</div>'
      : '';

    const prevNotice = prev
      ? '<div class="qe-preset-banner">' +
          '<div><b>💡 이전 설정 자동 불러옴</b> · 고정 수치와 SOP 점검은 자동 유지됩니다. <b>자주 바뀌는 항목만 선택해 저장</b>하세요.</div>' +
          '<button type="button" class="qe-preset-reset-btn" id="btnResetQuickPreset">↺ 초기화</button>' +
        '</div>'
      : '<div style="padding:10px 12px;background:var(--bg-subtle,#f8fafc);border:1px solid var(--border);border-radius:10px;margin-bottom:12px;font-size:12.5px;color:var(--ink);">첫 기록 시 입력한 기본 설정·점검값은 <b>자동 저장</b>되어, 다음부터는 자주 바꾸는 항목만 선택해 저장할 수 있습니다.</div>';

    let frequentHtml = '';
    let staticFieldsHtml = '';
    let staticSummaryText = '';

    if(isXrd){
      const curAlign = (prev && prev.align) ? prev.align : 'PB';
      const curScanStr = (prev && prev.scanType) ? prev.scanType : '2θ/ω';
      const xrdAxes = ['θ/2θ', '2θ/ω', '2θ', 'ω', 'χ', 'φ'];
      const curAxesList = String(curScanStr).split(',').map(function(x){ return x.trim(); }).filter(Boolean);
      const customScanVal = curAxesList.filter(function(x){ return xrdAxes.indexOf(x) < 0; }).join(', ');

      frequentHtml +=
        '<div class="qe-field-block">' +
          '<div class="qe-field-label"><span>🎯 광학 정렬 (Optics)</span><span class="qe-field-sub">선택</span></div>' +
          '<div class="qe-pill-group">' +
            '<button type="button" class="qe-pill' + (curAlign === 'PB' ? ' active' : '') + '" data-qe-align="PB">PB (Parallel Beam)</button>' +
            '<button type="button" class="qe-pill' + (curAlign === 'BB' ? ' active' : '') + '" data-qe-align="BB">BB (Bragg-Brentano)</button>' +
          '</div>' +
          '<select id="quickEndAlign" hidden><option value="PB"' + (curAlign === 'PB' ? ' selected' : '') + '>PB</option><option value="BB"' + (curAlign === 'BB' ? ' selected' : '') + '>BB</option></select>' +
        '</div>' +
        '<div class="qe-field-block">' +
          '<div class="qe-field-label"><span>📐 Scan Axis (스캔 축 · 복수 선택)</span><span class="qe-field-sub">자주 변경</span></div>' +
          '<div class="qe-pill-group" id="quickXrdScanChips">' +
            xrdAxes.map(function(ax){
              const on = curAxesList.indexOf(ax) >= 0;
              return '<button type="button" class="qe-pill' + (on ? ' active' : '') + '" data-qe-xrd-scan="' + safe(ax) + '">' + safe(ax) + '</button>';
            }).join('') +
          '</div>' +
          '<input type="text" id="quickEndScanOther" value="' + safe(customScanVal) + '" placeholder="기타 스캔 축 직접 입력 (예: XRR, GIXRD, RSM)" style="width:100%;height:34px;padding:4px 10px;border:1px solid var(--border);border-radius:8px;font-size:12px;box-sizing:border-box;margin-top:2px;">' +
          '<input type="hidden" id="quickEndScanType" value="' + safe(curScanStr) + '">' +
        '</div>';

      const cs = prev ? (prev.chillerStart || '22') : '22';
      const ce = prev ? (prev.chillerEnd || '22') : '22';
      const vs = prev ? (prev.vacuumStart || '90') : '90';
      const ve = prev ? (prev.vacuumEnd || '180') : '180';
      const pChk = (prev && prev.checks) ? prev.checks : { xray_max_ok: true, position_ok: true, xray_min_ok: false };
      const nowD = new Date();
      const nowM = nowD.getHours() * 60 + nowD.getMinutes();
      const isAfterH = (nowM < 600 || nowM >= 1020);
      if(isAfterH && pChk.xray_min_ok === undefined) pChk.xray_min_ok = true;

      staticSummaryText = 'Chiller ' + cs + '→' + ce + '°C · Vac ' + vs + '→' + ve + 'mV · SOP 자동완료';
      staticFieldsHtml =
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">' +
          '<div><label style="display:block;font-size:12px;font-weight:700;margin-bottom:3px;">Chiller Start (°C)</label><input type="number" step="0.1" id="quickEndChillerStart" value="' + safe(cs) + '" style="width:100%;height:36px;padding:6px 8px;border:1px solid var(--border);border-radius:8px;box-sizing:border-box;"></div>' +
          '<div><label style="display:block;font-size:12px;font-weight:700;margin-bottom:3px;">Chiller End (°C)</label><input type="number" step="0.1" id="quickEndChillerEnd" value="' + safe(ce) + '" style="width:100%;height:36px;padding:6px 8px;border:1px solid var(--border);border-radius:8px;box-sizing:border-box;"></div>' +
          '<div><label style="display:block;font-size:12px;font-weight:700;margin-bottom:3px;">Vacuum Start (mV)</label><input type="number" id="quickEndVacStart" value="' + safe(vs) + '" style="width:100%;height:36px;padding:6px 8px;border:1px solid var(--border);border-radius:8px;box-sizing:border-box;"></div>' +
          '<div><label style="display:block;font-size:12px;font-weight:700;margin-bottom:3px;">Vacuum End (mV)</label><input type="number" id="quickEndVacEnd" value="' + safe(ve) + '" style="width:100%;height:36px;padding:6px 8px;border:1px solid var(--border);border-radius:8px;box-sizing:border-box;"></div>' +
        '</div>' +
        '<div style="font-size:12px;font-weight:800;margin:4px 0;">✅ 반복 SOP 점검 (자동 유지)</div>' +
        '<div class="quick-end-checks">' +
          '<label class="quick-end-chk-item"><input type="checkbox" data-qe-xrd-chk="xray_max_ok"' + (pChk.xray_max_ok !== false ? ' checked' : '') + '><span>사용 중 최대 출력 설정 (45 kV / 200 mA)</span></label>' +
          '<label class="quick-end-chk-item"><input type="checkbox" data-qe-xrd-chk="position_ok"' + (pChk.position_ok !== false ? ' checked' : '') + '><span>사용 후 초기 각도(ZERO) 복귀 확인</span></label>' +
          '<label class="quick-end-chk-item"><input type="checkbox" data-qe-xrd-chk="xray_min_ok"' + ((isAfterH ? pChk.xray_min_ok !== false : !!pChk.xray_min_ok) ? ' checked' : '') + '><span>사용 후 최저 출력(20 kV / 10 mA) 복귀 ' + (isAfterH ? '(시간외 필수)' : '(해당 시)') + '</span></label>' +
        '</div>';
    } else if(schema){
      const prevParams = (prev && prev.parameters) ? prev.parameters : {};
      if(Array.isArray(schema.options) && schema.options.length){
        schema.options.forEach(function(opt){
          const curOpt = prevParams[opt.key] !== undefined ? prevParams[opt.key] : opt.default;
          frequentHtml +=
            '<div class="qe-field-block">' +
              '<div class="qe-field-label"><span>🔧 ' + safe(opt.label) + '</span><span class="qe-field-sub">선택</span></div>' +
              '<div class="qe-pill-group">' +
                (opt.choices || []).map(function(c){
                  return '<button type="button" class="qe-pill' + (c === curOpt ? ' active' : '') + '" data-qe-opt-chip="' + safe(opt.key) + '" data-qe-opt-val="' + safe(c) + '">' + safe(c) + '</button>';
                }).join('') +
              '</div>' +
              '<select hidden data-qe-opt="' + safe(opt.key) + '">' +
                (opt.choices || []).map(function(c){ return '<option value="' + safe(c) + '"' + (c === curOpt ? ' selected' : '') + '>' + safe(c) + '</option>'; }).join('') +
              '</select>' +
            '</div>';
        });
      }
      if(schema){
        const stList = Array.isArray(schema.scanTypes) ? schema.scanTypes : [];
        const curScan = (prev && prev.scanType && stList.indexOf(prev.scanType) >= 0) ? prev.scanType : (stList[0] || '');
        frequentHtml +=
          '<div class="qe-field-block">' +
            '<div class="qe-field-label"><span>🔬 측정 / 공정 모드</span><span class="qe-field-sub">선택 · 직접 추가</span></div>' +
            '<div class="qe-pill-group">' +
              stList.map(function(st){
                return '<button type="button" class="qe-pill' + (st === curScan ? ' active' : '') + '" data-qe-scan-chip="' + safe(st) + '">' + safe(st) + '</button>';
              }).join('') +
              '<button type="button" class="qe-pill sm qe-pill-add" id="btnQeQuickAddScan">+ 모드 추가</button>' +
            '</div>' +
            '<div class="qe-inline-add-bar hidden" id="qeInlineAddScanBar">' +
              '<input type="text" id="qeInlineAddScanInp" placeholder="새 모드 이름 입력 (예: Anneal 300C)">' +
              '<button type="button" class="btn btn-sm primary" id="btnQeInlineAddScanSave">추가</button>' +
            '</div>' +
            '<select hidden id="quickEndScanType">' +
              stList.map(function(st){ return '<option value="' + safe(st) + '"' + (st === curScan ? ' selected' : '') + '>' + safe(st) + '</option>'; }).join('') +
            '</select>' +
          '</div>';
      }

      const readingBits = [];
      if(Array.isArray(schema.readings) && schema.readings.length){
        staticFieldsHtml += '<div class="quick-end-schema-grid">';
        schema.readings.forEach(function(r){
          const val = prevParams[r.key] !== undefined ? prevParams[r.key] : (r.placeholder || '');
          if(val !== '') readingBits.push(r.label.split('(')[0].trim() + ' ' + val + (r.unit ? r.unit : ''));
          staticFieldsHtml += '<div><label style="display:block;font-size:12px;font-weight:700;margin-bottom:3px;">' + safe(r.label) + (r.unit ? ' (' + safe(r.unit) + ')' : '') + '</label>' +
            '<input type="number" step="' + safe(r.step || 'any') + '" data-qe-reading="' + safe(r.key) + '" value="' + safe(val) + '" style="width:100%;height:36px;padding:6px 8px;border:1px solid var(--border);border-radius:8px;box-sizing:border-box;"></div>';
        });
        staticFieldsHtml += '</div>';
      }
      if(Array.isArray(schema.checks) && schema.checks.length){
        staticFieldsHtml += '<div style="font-size:12px;font-weight:800;margin:6px 0 4px;">✅ ' + safe(eqCode) + ' 반복 SOP 점검 (자동 유지)</div><div class="quick-end-checks">';
        schema.checks.forEach(function(chk){
          const isChecked = (prevParams[chk.key] !== undefined) ? !!prevParams[chk.key] : true;
          staticFieldsHtml += '<label class="quick-end-chk-item"><input type="checkbox" data-qe-chk="' + safe(chk.key) + '"' + (isChecked ? ' checked' : '') + '><span>' + safe(chk.label) + '</span></label>';
        });
        staticFieldsHtml += '</div>';
      }
      staticSummaryText = (readingBits.length ? readingBits.join(' · ') + ' · ' : '') + (staticFieldsHtml ? 'SOP·메모 확인' : '메모 입력');
    } else {
      frequentHtml = '<div class="qe-field-block"><label class="qe-field-label">측정 조건</label>' +
        '<input type="text" id="quickEndCond" value="' + safe(prev ? (prev.condition || '') : '') + '" placeholder="예: 파장 532nm, 배율 50x 등" style="width:100%;height:38px;padding:6px 10px;border:1px solid var(--border);border-radius:8px;box-sizing:border-box;"></div>';
      staticSummaryText = '메모 / 특이사항 입력';
    }

    const countMode = (schema && schema.countMode) || 'samples';
    const countUnit = (schema && schema.countUnit !== undefined) ? schema.countUnit : (countMode === 'runs' ? '회' : '개');
    const sampleLabelText = (schema && schema.sampleLabel) || '시료명 / 설명';
    const curSamplesVal = (schema && schema.resetCountEachTime === false && prev && prev.samples) ? prev.samples : 1;
    const countFieldHtml = (countMode === 'none')
      ? '<input type="hidden" id="quickEndSamples" value="1">'
      : ('<div>' +
          '<label class="qe-field-label" style="margin-bottom:4px;">' + safe(countMode === 'runs' ? ('횟수 (' + (countUnit || '회') + ') *') : ('수량 (' + (countUnit || '개') + ') *')) + '</label>' +
          '<div class="qe-stepper">' +
            '<button type="button" id="btnQeCountMinus" aria-label="수량 감소">−</button>' +
            '<input type="number" id="quickEndSamples" min="1" value="' + curSamplesVal + '">' +
            '<button type="button" id="btnQeCountPlus" aria-label="수량 증가">+</button>' +
          '</div>' +
        '</div>');

    modal.innerHTML =
      '<section class="modal" role="dialog" aria-modal="true" style="max-width:490px;width:min(490px,95vw);max-height:90dvh;overflow-y:auto;border-radius:14px;background:var(--bg-card,#fff);">' +
        '<div class="modal-head" style="padding:14px 16px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
          '<h3 style="margin:0;font-size:15.5px;font-weight:800;flex:1;">⏹ ' + safe(eqCode) + ' 사용 종료 · 일지 등록</h3>' +
          '<button type="button" id="btnQeCustomizeSchema" class="qe-edit-schema-link" title="수량/횟수 단위, 모드 버튼, 항목 수정">⚙️ 양식 수정</button>' +
          '<button type="button" id="btnCloseQuickEnd" class="icon-btn">✕</button>' +
        '</div>' +
        '<div style="padding:16px;">' +
          prevNotice +
          '<div class="qe-quick-zone">' +
            '<div class="qe-field-block">' +
              '<div class="qe-sample-row"' + (countMode === 'none' ? ' style="grid-template-columns:1fr;"' : '') + '>' +
                '<div>' +
                  '<label class="qe-field-label" style="margin-bottom:4px;">' + safe(sampleLabelText) + '</label>' +
                  '<input type="text" id="quickEndSampleName" value="' + safe(prev ? (prev.sampleName || '') : '') + '" placeholder="예: MoS2/hBN, SiO2 wafer (선택)" style="width:100%;height:38px;padding:6px 10px;border:1px solid var(--border);border-radius:8px;box-sizing:border-box;">' +
                '</div>' +
                countFieldHtml +
              '</div>' +
              recentSampleChipsHtml +
            '</div>' +
            frequentHtml +
          '</div>' +
          '<details class="qe-static-details" id="quickEndStaticDetails"' + (prev ? '' : ' open') + '>' +
            '<summary>' +
              '<span>⚙️ ' + (staticFieldsHtml ? '고정 수치 · SOP 점검 · 메모 ▾' : '메모 / 특이사항 입력 ▾') + '</span>' +
              '<span class="qe-static-summary-tag">' + safe(staticSummaryText) + '</span>' +
            '</summary>' +
            '<div class="qe-static-body">' +
              staticFieldsHtml +
              '<label style="display:block;font-size:12px;font-weight:700;margin:6px 0 3px;">Memo / Issue (특이사항)</label>' +
              '<textarea id="quickEndDetail" rows="2" placeholder="특이사항이 없으면 비워두세요" style="width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:8px;box-sizing:border-box;">' + safe(prev ? (prev.detail || '') : '') + '</textarea>' +
            '</div>' +
          '</details>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" id="btnQuickEndConfirm" class="btn primary" style="flex:1;min-height:48px;background:#059669;border-color:#059669;color:#fff;font-weight:800;font-size:15px;border-radius:10px;">' + (prev ? '✓ 선택값 그대로 저장 후 종료' : '✓ 기본 설정 저장 후 사용 종료') + '</button>' +
          '</div>' +
        '</div>' +
      '</section>';

    modal.classList.add('open');

    $('btnCloseQuickEnd').onclick = function(){ modal.classList.remove('open'); };
    const custBtn = $('btnQeCustomizeSchema');
    if(custBtn && window.LabEquipmentEngine && typeof window.LabEquipmentEngine.openSchemaCustomizer === 'function'){
      custBtn.onclick = function(){
        window.LabEquipmentEngine.openSchemaCustomizer(eqId, function(){
          openQuickEndPopup(eqId);
        });
      };
    }
    const btnQuickAdd = $('btnQeQuickAddScan');
    const inlineAddBar = $('qeInlineAddScanBar');
    const inlineAddInp = $('qeInlineAddScanInp');
    const inlineAddSave = $('btnQeInlineAddScanSave');
    if(btnQuickAdd && inlineAddBar){
      btnQuickAdd.onclick = function(){
        inlineAddBar.classList.toggle('hidden');
        if(!inlineAddBar.classList.contains('hidden') && inlineAddInp) inlineAddInp.focus();
      };
    }
    const commitQuickAddScan = function(){
      const val = inlineAddInp ? inlineAddInp.value.trim() : '';
      if(!val) return;
      if(window.LabEquipmentEngine && typeof window.LabEquipmentEngine.addQuickScanModeToSchema === 'function'){
        window.LabEquipmentEngine.addQuickScanModeToSchema(eqId, val);
      }
      saveEqLastPreset(eqId, Object.assign({}, prev || {}, { scanType: val }));
      toast('✓ "' + val + '" 모드 버튼을 추가했습니다.');
      openQuickEndPopup(eqId);
    };
    if(inlineAddSave) inlineAddSave.onclick = commitQuickAddScan;
    if(inlineAddInp) inlineAddInp.onkeydown = function(e){ if(e.key === 'Enter'){ e.preventDefault(); commitQuickAddScan(); } };

    const resetBtn = $('btnResetQuickPreset');
    if(resetBtn){
      resetBtn.onclick = function(){
        clearEqLastPreset(eqId);
        toast('↺ ' + eqCode + ' 저장된 직전 설정을 초기화했습니다.');
        openQuickEndPopup(eqId);
      };
    }

    const cntMinus = $('btnQeCountMinus');
    const cntPlus = $('btnQeCountPlus');
    const cntInp = $('quickEndSamples');
    if(cntMinus && cntInp) cntMinus.onclick = function(){ cntInp.value = Math.max(1, (parseInt(cntInp.value || '1', 10) || 1) - 1); };
    if(cntPlus && cntInp) cntPlus.onclick = function(){ cntInp.value = Math.max(1, (parseInt(cntInp.value || '1', 10) || 1) + 1); };

    modal.querySelectorAll('[data-qe-sample-pick]').forEach(function(b){
      b.onclick = function(){
        const inp = $('quickEndSampleName');
        if(inp) inp.value = b.dataset.qeSamplePick;
      };
    });

    modal.querySelectorAll('[data-qe-align]').forEach(function(b){
      b.onclick = function(){
        modal.querySelectorAll('[data-qe-align]').forEach(function(x){ x.classList.remove('active'); });
        b.classList.add('active');
        const sel = $('quickEndAlign');
        if(sel) sel.value = b.dataset.qeAlign;
      };
    });

    function syncQuickXrdScanType(){
      const activeAxes = Array.from(modal.querySelectorAll('[data-qe-xrd-scan].active')).map(function(x){ return x.dataset.qeXrdScan; });
      const otherVal = ($('quickEndScanOther') ? $('quickEndScanOther').value : '').trim();
      if(otherVal) activeAxes.push(otherVal);
      const hid = $('quickEndScanType');
      if(hid) hid.value = activeAxes.join(', ') || 'θ/2θ';
    }
    modal.querySelectorAll('[data-qe-xrd-scan]').forEach(function(b){
      b.onclick = function(){
        b.classList.toggle('active');
        syncQuickXrdScanType();
      };
    });
    const scanOtherEl = $('quickEndScanOther');
    if(scanOtherEl) scanOtherEl.oninput = syncQuickXrdScanType;

    modal.querySelectorAll('[data-qe-opt-chip]').forEach(function(b){
      b.onclick = function(){
        const optKey = b.dataset.qeOptChip;
        const optVal = b.dataset.qeOptVal;
        modal.querySelectorAll('[data-qe-opt-chip="' + optKey + '"]').forEach(function(x){ x.classList.remove('active'); });
        b.classList.add('active');
        const sel = modal.querySelector('[data-qe-opt="' + optKey + '"]');
        if(sel) sel.value = optVal;
      };
    });

    modal.querySelectorAll('[data-qe-scan-chip]').forEach(function(b){
      b.onclick = function(){
        modal.querySelectorAll('[data-qe-scan-chip]').forEach(function(x){ x.classList.remove('active'); });
        b.classList.add('active');
        const sel = $('quickEndScanType');
        if(sel) sel.value = b.dataset.qeScanChip;
      };
    });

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
      if(isXrd) syncQuickXrdScanType();
      const scanType = ($('quickEndScanType') ? $('quickEndScanType').value : (schema && schema.scanTypes ? schema.scanTypes[0] : 'θ/2θ')).trim();

      const xrdChecks = {};
      modal.querySelectorAll('[data-qe-xrd-chk]').forEach(function(chk){
        xrdChecks[chk.dataset.qeXrdChk] = !!chk.checked;
      });

      const dynamicParams = {};
      modal.querySelectorAll('[data-qe-reading]').forEach(function(inp){
        if(inp.value !== '') dynamicParams[inp.dataset.qeReading] = parseFloat(inp.value);
      });
      modal.querySelectorAll('[data-qe-opt]').forEach(function(sel){
        dynamicParams[sel.dataset.qeOpt] = sel.value;
      });
      modal.querySelectorAll('[data-qe-chk]').forEach(function(chk){
        dynamicParams[chk.dataset.qeChk] = !!chk.checked;
      });

      const nowMs = Date.now();
      const rawMins = Math.max(1, Math.round((nowMs - (curUse.startMs || nowMs)) / 60000));
      const mins = Math.max(30, Math.ceil(rawMins / 30) * 30);

      saveEqLastPreset(eqId, {
        sampleName: sampleName, samples: samples, condition: cond, detail: detail,
        scanType: scanType, parameters: dynamicParams,
        chillerStart: chillerStart, chillerEnd: chillerEnd, vacuumStart: vacStart, vacuumEnd: vacEnd,
        align: align, checks: xrdChecks
      });

      const eqTable = (eqCfg && eqCfg.tableName) || ((typeof getEquipmentLogTable === 'function') ? getEquipmentLogTable(eqId) : 'equipment_sessions');
      const nowD = new Date(nowMs);
      const endTimeText = pad(nowD.getHours()) + ':' + pad(nowD.getMinutes());
      const affilStr = formatQuickUserAffil(curUse) || formatQuickUserAffil(curUser);
      const profStr = String(curUse.professor || (curUser && curUser.advisor) || localStorage.getItem('xrd_professor') || '').trim();
      const noteStr = isXrd
        ? (sampleName ? sampleName + ' | ' : '') + align + ' / ' + scanType + (detail ? ' | ' + detail : '')
        : (sampleName ? '시료: ' + sampleName + ' | ' : '') + (scanType ? '[' + scanType + '] ' : '') + (cond ? '[' + cond + '] ' : '') + detail;

      if(isXrd && typeof xrdLogs !== 'undefined' && Array.isArray(xrdLogs)){
        const maxOk = xrdChecks.xray_max_ok !== undefined ? !!xrdChecks.xray_max_ok : true;
        const posOk = xrdChecks.position_ok !== undefined ? !!xrdChecks.position_ok : true;
        const minOk = xrdChecks.xray_min_ok !== undefined ? !!xrdChecks.xray_min_ok : false;
        const existing = curUse.logId ? xrdLogs.find(function(l){ return l.id === curUse.logId; }) : null;
        let targetRef = existing;
        if(existing){
          existing.end_time = endTimeText;
          existing.duration_min = mins;
          existing.sample_count = samples;
          existing.sample_name = sampleName;
          existing.chiller_start = Number(chillerStart);
          existing.chiller_end = Number(chillerEnd);
          existing.vacuum_start = Number(vacStart);
          existing.vacuum_end = Number(vacEnd);
          existing.xray_max_ok = maxOk;
          existing.position_ok = posOk;
          existing.xray_min_ok = minOk;
          existing.align = align;
          existing.alignment = align;
          existing.scan_type = scanType;
          existing.status = 'completed';
          existing.memo = detail;
          existing.notes = noteStr;
        } else {
          const newXrdObj = {
            id: 'LOG-' + nowMs,
            used_on: today(),
            start_time: curUse.startTimeText || '',
            end_time: endTimeText,
            duration_min: mins,
            sample_name: sampleName,
            sample_count: samples,
            chiller_start: Number(chillerStart),
            chiller_end: Number(chillerEnd),
            vacuum_start: Number(vacStart),
            vacuum_end: Number(vacEnd),
            xray_max_ok: maxOk,
            position_ok: posOk,
            xray_min_ok: minOk,
            align: align,
            alignment: align,
            scan_type: scanType,
            user_name: curUse.user,
            affiliation: affilStr,
            professor: profStr,
            status: 'completed',
            memo: detail,
            notes: noteStr
          };
          if(typeof window.dedupeUnloggedBookingsForRealLog === 'function'){
            window.dedupeUnloggedBookingsForRealLog('EQ-XRD-01', newXrdObj);
          }
          xrdLogs.unshift(newXrdObj);
          targetRef = newXrdObj;
        }
        if(typeof db !== 'undefined' && db){
          (async function(){
            try {
              const uid = (typeof ensureSupabaseAnonSession === 'function') ? await ensureSupabaseAnonSession() : null;
              const insPayload = {
                used_on: today(),
                start_time: curUse.startTimeText || '10:00',
                end_time: endTimeText,
                duration_min: mins,
                sample_name: sampleName,
                sample_count: samples,
                chiller_start: Number(chillerStart),
                chiller_end: Number(chillerEnd),
                vacuum_start: Number(vacStart),
                vacuum_end: Number(vacEnd),
                xray_max_ok: maxOk,
                position_ok: posOk,
                xray_min_ok: minOk,
                align: align,
                scan_type: scanType,
                user_name: curUse.user,
                affiliation: affilStr,
                professor: profStr,
                status: 'done',
                memo: noteStr
              };
              if(uid) insPayload.user_id = uid;
              const r = await db.from('xrd_logs').insert(insPayload).select();
              if(r && r.error) console.warn('xrd_logs insert:', r.error.message);
              else if(r && r.data && r.data[0] && targetRef){
                targetRef.id = r.data[0].id;
                if(r.data[0].user_id) targetRef.user_id = r.data[0].user_id;
                if(typeof recordMyEqLogId === 'function') recordMyEqLogId(r.data[0].id, 'xrd_logs');
                if(typeof saveLocalStorage === 'function') saveLocalStorage();
                if(typeof renderXrdLogs === 'function') renderXrdLogs();
              }
            } catch(err){ console.warn('xrd_logs quick insert:', err); }
          })();
        }
        if(typeof saveLocalStorage === 'function') saveLocalStorage();
        if(typeof renderXrdLogs === 'function') renderXrdLogs();
      } else if(typeof equipmentSessions !== 'undefined' && Array.isArray(equipmentSessions)){
        const existing = curUse.logId ? equipmentSessions.find(function(s){ return s.id === curUse.logId; }) : null;
        let targetRef = existing;
        const sesData = {
          id: 'SES-' + nowMs,
          equipment_id: eqId,
          equipment_code: eqCode,
          source_table: eqTable,
          used_on: today(),
          start_time: curUse.startTimeText || '10:00',
          end_time: endTimeText,
          duration_min: mins,
          sample_name: sampleName,
          sample_count: samples,
          scan_type: scanType,
          parameters: dynamicParams,
          user_name: curUse.user,
          affiliation: affilStr,
          professor: profStr,
          status: 'completed',
          memo: detail || noteStr,
          notes: noteStr
        };
        if(existing){
          Object.assign(existing, sesData, { id: existing.id });
        } else {
          if(typeof window.dedupeUnloggedBookingsForRealLog === 'function'){
            window.dedupeUnloggedBookingsForRealLog(eqId, sesData);
          }
          equipmentSessions.unshift(sesData);
          targetRef = sesData;
        }
        if(typeof db !== 'undefined' && db){
          (async function(){
            try {
              const uid = (typeof ensureSupabaseAnonSession === 'function') ? await ensureSupabaseAnonSession() : null;
              const dbPayload = (typeof buildEquipmentSpecificPayload === 'function')
                ? buildEquipmentSpecificPayload(eqTable, sesData)
                : {
                    equipment_id: eqId, equipment_code: eqCode, used_on: sesData.used_on,
                    start_time: sesData.start_time, end_time: sesData.end_time, duration_min: mins,
                    sample_name: sampleName, sample_count: samples, scan_type: scanType,
                    parameters: dynamicParams, user_name: curUse.user, affiliation: affilStr,
                    professor: sesData.professor, status: 'completed', memo: sesData.memo, notes: noteStr
                  };
              if(uid && !dbPayload.user_id) dbPayload.user_id = uid;
              const r = await db.from(eqTable).insert(dbPayload).select();
              if(r && r.error){
                console.warn(eqTable + ' insert:', r.error.message);
              } else if(r && r.data && r.data[0] && targetRef){
                targetRef.id = r.data[0].id;
                targetRef.source_table = eqTable;
                if(r.data[0].user_id) targetRef.user_id = r.data[0].user_id;
                if(typeof recordMyEqLogId === 'function') recordMyEqLogId(r.data[0].id, eqTable);
                if(typeof saveLocalStorage === 'function') saveLocalStorage();
                if(window.LabEquipmentEngine && typeof window.LabEquipmentEngine.renderDynamicWorkspace === 'function'){
                  window.LabEquipmentEngine.renderDynamicWorkspace(eqId);
                }
              }
            } catch(err){ console.warn(eqTable + ' quick insert:', err); }
          })();
        }
        if(typeof saveLocalStorage === 'function') saveLocalStorage();
        if(window.LabEquipmentEngine && typeof window.LabEquipmentEngine.renderDynamicWorkspace === 'function'){
          window.LabEquipmentEngine.renderDynamicWorkspace(eqId);
        }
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

