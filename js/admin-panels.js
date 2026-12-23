// ==========================================================================
// [관리자 전용 👥 회원 관리 패널 (Supabase user_profiles 조회/수정/삭제)]
// ==========================================================================
let _adminMembersReqSeq = 0;

function renderMembersPanelContent(panel, list, isSyncing){
  const xrdVipList = (typeof window.getHrxrdVipList === 'function')
    ? window.getHrxrdVipList().map(function(x){ return x.toLowerCase(); })
    : [];
  const rowsHtml = list.map(function(u){
    const uname = u.username || '';
    const isAdminAcc = (u.role === 'admin' || uname.toLowerCase() === '2dqh' || uname.toLowerCase() === 'admin');
    const isXrdVip = isAdminAcc || (uname && xrdVipList.indexOf(uname.toLowerCase()) >= 0) || (u.name && xrdVipList.indexOf(String(u.name).trim().toLowerCase()) >= 0);
    const xrdVipCell = isAdminAcc
      ? '<span style="font-size:11.5px;color:#15803d;font-weight:700;">항상 허용(관리자)</span>'
      : '<button type="button" class="btn-table-action" data-toggle-xrd-vip="' + safe(uname) + '" data-vip-name="' + safe(u.name || uname) + '" style="padding:3px 8px;border-radius:6px;border:1px solid ' + (isXrdVip ? '#86efac' : '#cbd5e1') + ';background:' + (isXrdVip ? '#f0fdf4' : '#f8fafc') + ';color:' + (isXrdVip ? '#15803d' : '#64748b') + ';font-weight:700;font-size:11.5px;">' + (isXrdVip ? '✅ 지정됨' : '10~17시만') + '</button>';
    return '<tr>' +
      '<td class="no-translate" translate="no" style="font-weight:700;white-space:nowrap;">' + safe(u.name || '-') + '</td>' +
      '<td style="font-family:monospace;font-size:12px;">' + safe(uname) + '</td>' +
      '<td>' + safe(u.advisor || '-') + '</td>' +
      '<td>' + safe(u.affiliation || '-') + '</td>' +
      '<td>' + safe(u.is_center || '연구단 소속') + '</td>' +
      '<td>' + safe(u.campus_type || '교내') + '</td>' +
      '<td>' + safe((!u.is_energy_dept || u.is_energy_dept === '에너지과학과') ? '에너지학과' : u.is_energy_dept) + '</td>' +
      '<td style="text-align:center;white-space:nowrap;">' + xrdVipCell + '</td>' +
      '<td style="text-align:center;white-space:nowrap;">' +
        '<button type="button" class="btn-table-action" data-edit-member="' + safe(uname) + '" style="color:#0284c7;font-weight:700;">수정</button>' +
        (!isAdminAcc ? '<button type="button" class="btn-table-action" data-del-member="' + safe(uname) + '" style="margin-left:4px;color:#dc2626;">삭제</button>' : '') +
      '</td>' +
    '</tr>';
  }).join('');

  const emptyMessage = isSyncing
    ? '⏳ 회원 정보를 불러오는 중...'
    : '등록된 연구원 회원이 아직 없습니다.<br><span style="font-size:12px;">(연구원이 회원가입하면 이곳에 표시되며, 소속 정보와 시간외 사용 권한을 관리할 수 있습니다.)</span>';

  panel.innerHTML =
    '<details open>' +
      '<summary style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;cursor:pointer;list-style:none;">' +
        '<div><h3 style="margin:0;font-size:15px;font-weight:800;color:var(--ink);">👥 회원 관리 (' + list.length + '명' + (isSyncing ? ' · 동기화 중...' : '') + ')</h3>' +
        '<span style="font-size:12px;color:var(--ink-light);">가입 연구원 조회 · 소속 구분 수정 · 시간외 사용 허가 관리</span></div>' +
      '</summary>' +
      '<div class="table-wrap" style="margin-top:12px;overflow-x:auto;-webkit-overflow-scrolling:touch;">' +
        '<table style="width:100%;border-collapse:collapse;font-size:12.5px;">' +
          '<thead><tr style="border-bottom:1.5px solid var(--border);background:var(--bg-subtle);">' +
            '<th style="padding:8px;text-align:left;">이름</th>' +
            '<th style="padding:8px;text-align:left;">아이디</th>' +
            '<th style="padding:8px;text-align:left;">지도교수</th>' +
            '<th style="padding:8px;text-align:left;">소속</th>' +
            '<th style="padding:8px;text-align:left;">연구단</th>' +
            '<th style="padding:8px;text-align:left;">교내/교외</th>' +
            '<th style="padding:8px;text-align:left;">에너지학과</th>' +
            '<th style="padding:8px;text-align:center;">시간외 사용 허가</th>' +
            '<th style="padding:8px;text-align:center;">관리</th>' +
          '</tr></thead>' +
          '<tbody>' + (rowsHtml || '<tr><td colspan="9" style="text-align:center;padding:18px;color:var(--ink-light);line-height:1.6;">' + emptyMessage + '</td></tr>') + '</tbody>' +
        '</table>' +
      '</div>' +
    '</details>';

  panel.querySelectorAll('[data-toggle-xrd-vip]').forEach(function(btn){
    btn.onclick = async function(){
      const uname = btn.dataset.toggleXrdVip;
      const dname = btn.dataset.vipName || uname;
      if(!uname) return;
      const cur = (typeof window.getHrxrdVipList === 'function') ? window.getHrxrdVipList() : [];
      const lowerU = uname.toLowerCase();
      const exists = cur.some(function(x){ return x.toLowerCase() === lowerU; });
      const next = exists
        ? cur.filter(function(x){ return x.toLowerCase() !== lowerU; })
        : cur.concat([uname]);
      if(typeof window.setHrxrdVipList === 'function') await window.setHrxrdVipList(next);
      toast(exists ? ('✓ ' + dname + ' 님의 시간외 사용 허가를 해제했습니다.') : ('✓ ' + dname + ' 님을 시간외 사용 허가자로 등록했습니다.'));
      if(typeof renderQuickEquipTwoBtnBar === 'function') renderQuickEquipTwoBtnBar('EQ-XRD-01');
      if(typeof renderGenbaroBookingPanel === 'function') renderGenbaroBookingPanel('EQ-XRD-01');
      renderAdminMembersPanel();
    };
  });

  panel.querySelectorAll('[data-edit-member]').forEach(function(btn){
    btn.onclick = function(){
      const uname = btn.dataset.editMember;
      const target = list.find(function(x){ return x.username === uname; });
      if(!target) return;
      let ed = $('admMemberInlineEditor');
      if(!ed){
        ed = document.createElement('div');
        ed.id = 'admMemberInlineEditor';
        ed.style.cssText = 'margin-top:12px;padding:12px 14px;border:1.5px solid #3b82f6;border-radius:10px;background:var(--bg-subtle,#f8fafc);display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;';
        const det = panel.querySelector('details');
        if(det) det.insertBefore(ed, det.querySelector('.table-wrap'));
        else panel.prepend(ed);
      }
      ed.innerHTML =
        '<div style="width:100%;font-size:13px;font-weight:800;color:var(--ink);">✏️ 회원 정보 수정: ' + safe(target.name || uname) + ' (' + safe(uname) + ')</div>' +
        '<label style="display:flex;flex-direction:column;gap:3px;font-size:12px;font-weight:700;">지도교수<input id="admEdAdvisor" value="' + safe(target.advisor || '') + '" placeholder="예: 신현석 교수님" style="height:34px;padding:4px 8px;border:1px solid var(--border);border-radius:6px;"></label>' +
        '<label style="display:flex;flex-direction:column;gap:3px;font-size:12px;font-weight:700;">소속 부서<input id="admEdAffil" value="' + safe(target.affiliation || '') + '" style="height:34px;padding:4px 8px;border:1px solid var(--border);border-radius:6px;"></label>' +
        '<label style="display:flex;flex-direction:column;gap:3px;font-size:12px;font-weight:700;">연구단 소속<select id="admEdCenter" style="height:34px;padding:4px 8px;border:1px solid var(--border);border-radius:6px;"><option value="연구단 소속"' + ((target.is_center || '연구단 소속') === '연구단 소속' ? ' selected' : '') + '>연구단 소속</option><option value="타 소속"' + (target.is_center === '타 소속' ? ' selected' : '') + '>타 소속</option></select></label>' +
        '<label style="display:flex;flex-direction:column;gap:3px;font-size:12px;font-weight:700;">교내/교외<select id="admEdCampus" style="height:34px;padding:4px 8px;border:1px solid var(--border);border-radius:6px;"><option value="교내"' + ((target.campus_type || '교내') === '교내' ? ' selected' : '') + '>교내</option><option value="교외"' + (target.campus_type === '교외' ? ' selected' : '') + '>교외</option></select></label>' +
        '<label style="display:flex;flex-direction:column;gap:3px;font-size:12px;font-weight:700;">학과 구분<select id="admEdEnergy" style="height:34px;padding:4px 8px;border:1px solid var(--border);border-radius:6px;"><option value="에너지학과"' + (((!target.is_energy_dept || target.is_energy_dept === '에너지과학과') ? '에너지학과' : target.is_energy_dept) === '에너지학과' ? ' selected' : '') + '>에너지학과</option><option value="타학과/기타"' + (target.is_energy_dept === '타학과/기타' ? ' selected' : '') + '>타학과/기타</option></select></label>' +
        '<div style="display:flex;gap:6px;">' +
          '<button type="button" id="btnAdmSaveMemberEd" class="btn primary btn-sm" style="height:34px;font-weight:700;">저장</button>' +
          '<button type="button" id="btnAdmCancelMemberEd" class="btn btn-sm" style="height:34px;">취소</button>' +
        '</div>';
      $('btnAdmCancelMemberEd').onclick = function(){ if(ed) ed.remove(); };
      $('btnAdmSaveMemberEd').onclick = async function(){
        const newAdvisor = ($('admEdAdvisor') ? $('admEdAdvisor').value : (target.advisor || '')).trim();
        const newAffil = ($('admEdAffil').value || '').trim();
        const newCenter = $('admEdCenter').value;
        const newCampus = (newCenter === '연구단 소속') ? '교내' : $('admEdCampus').value;
        const newEnergy = (newCenter === '연구단 소속') ? '에너지학과' : $('admEdEnergy').value;
        try {
          const localList = JSON.parse(localStorage.getItem('labstock_users_v1') || '[]');
          const idx = localList.findIndex(function(x){ return x.username === uname; });
          if(idx >= 0){
            localList[idx].advisor = newAdvisor;
            localList[idx].affiliation = newAffil;
            localList[idx].is_center = newCenter;
            localList[idx].campus_type = newCampus;
            localList[idx].is_energy_dept = newEnergy;
            localStorage.setItem('labstock_users_v1', JSON.stringify(localList));
          }
        } catch(_) {}
        if(typeof db !== 'undefined' && db){
          const { error: profUpErr } = await db.from('user_profiles').upsert({
            username: uname, name: target.name || '', advisor: newAdvisor,
            affiliation: newAffil, is_center: newCenter, campus_type: newCampus, is_energy_dept: newEnergy,
            role: target.role || 'researcher', updated_at: new Date().toISOString()
          }, { onConflict: 'username' });
          if(profUpErr){
            toast('⚠️ 회원 정보 수정 실패: ' + profUpErr.message);
            return;
          }
        }
        if(window.LabUserResolver && typeof window.LabUserResolver.upsertLocalProfile === 'function'){
          window.LabUserResolver.upsertLocalProfile({
            username: uname, name: target.name || '', advisor: newAdvisor,
            affiliation: newAffil, is_center: newCenter, campus_type: newCampus, is_energy_dept: newEnergy,
            role: target.role || 'researcher'
          });
        }
        toast('✓ 회원 정보가 수정되었습니다.');
        renderAdminMembersPanel();
        if(typeof renderAdminUnloggedPanel === 'function') renderAdminUnloggedPanel();
        if(typeof renderXrdLogs === 'function') renderXrdLogs();
      };
    };
  });

  panel.querySelectorAll('[data-del-member]').forEach(function(btn){
    btn.onclick = async function(){
      const uname = btn.dataset.delMember;
      if(!confirm('회원 [' + uname + ']을(를) 삭제하시겠습니까?')) return;
      try {
        const localList = JSON.parse(localStorage.getItem('labstock_users_v1') || '[]');
        localStorage.setItem('labstock_users_v1', JSON.stringify(localList.filter(function(x){ return x.username !== uname; })));
      } catch(_) {}
      if(typeof db !== 'undefined' && db){
        const { error: profDelErr } = await db.from('user_profiles').delete().eq('username', uname);
        if(profDelErr){
          toast('⚠️ 회원 삭제 실패: ' + profDelErr.message);
          return;
        }
      }
      if(window.LabUserResolver && typeof window.LabUserResolver.removeLocalProfile === 'function'){
        window.LabUserResolver.removeLocalProfile(uname);
      }
      toast('✓ 회원이 삭제되었습니다.');
      renderAdminMembersPanel();
    };
  });
}

async function renderAdminMembersPanel(){
  if(typeof isAdmin === 'function' && !isAdmin()) return;
  const host = $('adminConsoleHost') || $('view-admin');
  if(!host) return;
  const reqSeq = ++_adminMembersReqSeq;

  let panel = $('adminMembersPanel');
  if(!panel){
    panel = document.createElement('section');
    panel.id = 'adminMembersPanel';
    panel.className = 'panel';
    panel.style.cssText = 'margin-top:16px;padding:16px;border-radius:12px;';
    host.appendChild(panel);
  }

  let list = [];
  try {
    list = JSON.parse(localStorage.getItem('labstock_users_v1') || '[]');
  } catch(_) { list = []; }

  const hasRemote = (typeof db !== 'undefined' && db);
  renderMembersPanelContent(panel, list, hasRemote);

  if(hasRemote){
    try {
      const [profRes] = await Promise.all([
        db.from('user_profiles').select('*').order('name'),
        (typeof window.syncHrxrdVipFromSupabase === 'function')
          ? window.syncHrxrdVipFromSupabase().catch(function(){})
          : Promise.resolve()
      ]);
      if(reqSeq !== _adminMembersReqSeq) return;
      if(profRes && !profRes.error && Array.isArray(profRes.data) && profRes.data.length > 0){
        const map = {};
        list.forEach(function(u){ if(u && u.username) map[u.username] = u; });
        profRes.data.forEach(function(r){
          if(r && r.username) map[r.username] = Object.assign({}, map[r.username] || {}, r);
        });
        list = Object.values(map);
      }
    } catch(_) {}
  }

  if(reqSeq !== _adminMembersReqSeq) return;
  renderMembersPanelContent(panel, list, false);
}

let _adminUnloggedEqFilter = 'all';
let _adminUnloggedMonthFilter = 'all';
let _adminUnloggedQuery = '';
let _adminUnloggedArchive = false;
window.renderAdminUnloggedPanel = function(){
  if(typeof isAdmin === 'function' && !isAdmin()) return;
  const host = $('adminConsoleHost') || $('view-admin');
  if(!host) return;

  let panel = $('adminUnloggedPanel');
  if(!panel){
    panel = document.createElement('section');
    panel.id = 'adminUnloggedPanel';
    panel.className = 'panel';
    panel.style.cssText = 'margin-top:16px;padding:16px;border-radius:12px;';
    host.appendChild(panel);
  }

  const targetEqs = (typeof window.getBookingEnabledEqIds === 'function')
    ? window.getBookingEnabledEqIds()
    : ['EQ-XRD-01', 'EQ-OM-ZEISS', 'EQ-UVVIS-01', 'EQ-FTIR-01'];
  const eqNameMap = {};
  (researchEquipments || []).forEach(function(e){ eqNameMap[e.id] = e.code || e.name; });

  const allUnlogged = [];
  const seen = new Set();

  // A. DB에 이미 unlogged_booking 상태로 저장된 항목
  if(typeof xrdLogs !== 'undefined' && Array.isArray(xrdLogs)){
    xrdLogs.forEach(function(l){
      if(l.status === 'unlogged_booking' || l.is_unlogged_booking){
        const k = 'EQ-XRD-01|' + (l.reservation_no || (l.used_on + '|' + (l.start_time || '') + '|' + (l.user_name || '')));
        if(seen.has(k)) return;
        seen.add(k);
        allUnlogged.push({
          key: k, eqId: 'EQ-XRD-01', eqCode: eqNameMap['EQ-XRD-01'] || 'HR-XRD',
          dbId: l.id || null, isVirtual: false,
          used_on: String(l.used_on || '').slice(0, 10),
          start_time: l.start_time || '', end_time: l.end_time || '',
          duration_min: l.duration_min || 60,
          user_name: l.user_name || 'SESS 예약자',
          affiliation: l.affiliation || '',
          professor: l.professor || '',
          booking_source: l.booking_source || '',
          reservation_no: l.reservation_no || '',
          memo: l.memo || '',
          status: 'unlogged_booking',
          is_unlogged_booking: true
        });
      }
    });
  }
  if(typeof equipmentSessions !== 'undefined' && Array.isArray(equipmentSessions)){
    equipmentSessions.forEach(function(s){
      if(s.status === 'unlogged_booking' || s.is_unlogged_booking){
        const eqId = s.equipment_id || '';
        const k = eqId + '|' + (s.reservation_no || (s.used_on + '|' + (s.start_time || '') + '|' + (s.user_name || '')));
        if(seen.has(k)) return;
        seen.add(k);
        allUnlogged.push({
          key: k, eqId: eqId, eqCode: eqNameMap[eqId] || s.equipment_code || eqId,
          dbId: s.id || null, isVirtual: false,
          used_on: String(s.used_on || '').slice(0, 10),
          start_time: s.start_time || '', end_time: s.end_time || '',
          duration_min: s.duration_min || 60,
          user_name: s.user_name || 'SESS 예약자',
          affiliation: s.affiliation || '',
          professor: s.professor || '',
          booking_source: s.booking_source || '',
          reservation_no: s.reservation_no || '',
          memo: s.memo || '',
          status: 'unlogged_booking',
          is_unlogged_booking: true
        });
      }
    });
  }

  // B. SESS/Lab 예약 기반 가상 미작성 항목
  if(typeof window.getUnloggedBookingLogs === 'function'){
    targetEqs.forEach(function(eqId){
      const existing = (eqId === 'EQ-XRD-01')
        ? (typeof xrdLogs !== 'undefined' ? xrdLogs : [])
        : (typeof equipmentSessions !== 'undefined' ? equipmentSessions.filter(function(s){ return s.equipment_id === eqId; }) : []);
      window.getUnloggedBookingLogs(eqId, existing, { includeArchive: _adminUnloggedArchive }).forEach(function(u){
        const k = eqId + '|' + (u.reservation_no || (u.used_on + '|' + (u.start_time || '') + '|' + (u.user_name || '')));
        if(seen.has(k)) return;
        seen.add(k);
        allUnlogged.push({
          key: k, eqId: eqId, eqCode: eqNameMap[eqId] || eqId,
          dbId: null, isVirtual: true,
          used_on: String(u.used_on || '').slice(0, 10),
          start_time: u.start_time || '', end_time: u.end_time || '',
          duration_min: u.duration_min || 60,
          user_name: u.user_name || 'SESS 예약자',
          affiliation: u.affiliation || '',
          professor: u.professor || '',
          booking_source: u.booking_source || '',
          fromAsis: !!u.fromAsis,
          reservation_no: u.reservation_no || '',
          memo: u.memo || '',
          status: 'unlogged_booking',
          is_unlogged_booking: true
        });
      });
    });
  }

  const admResolver = (typeof window !== 'undefined' && window.LabUserResolver) ? window.LabUserResolver : null;
  const admDir = (admResolver && typeof admResolver.buildPersonDirectory === 'function') ? admResolver.buildPersonDirectory() : null;
  if(admResolver && typeof admResolver.resolveRecord === 'function'){
    allUnlogged.forEach(function(u){
      const res = admResolver.resolveRecord(u, admDir, { overrideWeakDefault: true });
      u.user_name = res.user_name || u.user_name || 'SESS 예약자';
      u.affiliation = res.affiliation || u.affiliation || '';
      u.professor = res.professor || u.professor || '';
      u.campusGroup = res.campusGroup;
      u.syncSource = res.syncSource;
      u._resolved = res;
    });
  }

  allUnlogged.sort(function(a, b){
    if(a.used_on !== b.used_on) return b.used_on.localeCompare(a.used_on);
    return (b.start_time || '').localeCompare(a.start_time || '');
  });

  const months = Array.from(new Set(allUnlogged.map(function(u){ return u.used_on.slice(0, 7); }).filter(Boolean))).sort().reverse();
  const filtered = allUnlogged.filter(function(u){
    if(_adminUnloggedEqFilter !== 'all' && u.eqId !== _adminUnloggedEqFilter) return false;
    if(_adminUnloggedMonthFilter !== 'all' && u.used_on.slice(0, 7) !== _adminUnloggedMonthFilter) return false;
    if(_adminUnloggedQuery){
      const q = _adminUnloggedQuery.toLowerCase();
      const hit = (u.user_name || '').toLowerCase().includes(q) ||
        (u.used_on || '').includes(q) ||
        (u.reservation_no || '').toLowerCase().includes(q) ||
        (u.affiliation || '').toLowerCase().includes(q) ||
        (u.professor || '').toLowerCase().includes(q) ||
        (u.campusGroup || '').toLowerCase().includes(q) ||
        ((u.syncSource === 'asis' || u.syncSource === 'sess_auto') ? 'sess 연동' : '').includes(q) ||
        (u.eqCode || '').toLowerCase().includes(q);
      if(!hit) return false;
    }
    return true;
  });

  const shown = filtered.slice(0, 100);
  const rowsHtml = shown.map(function(u, idx){
    const badges = (admResolver && typeof admResolver.renderOriginAndCampusBadges === 'function' && u._resolved)
      ? '<div class="eq-person-badges">' + admResolver.renderOriginAndCampusBadges(u._resolved, { isUnloggedOrBooking: true }) + '</div>'
      : '';
    const affProfStr = [u.affiliation, u.professor].filter(Boolean).map(safe).join(' · ') || '<span style="color:var(--ink-light);">-</span>';
    return '<tr>' +
      '<td style="text-align:center;"><input type="checkbox" class="adm-unlog-chk" data-idx="' + idx + '" /></td>' +
      '<td style="white-space:nowrap;font-weight:700;">' + safe(u.eqCode) + '</td>' +
      '<td style="white-space:nowrap;font-family:monospace;">' + safe(u.used_on) + '</td>' +
      '<td style="white-space:nowrap;">' + safe((u.start_time || '-') + (u.end_time ? '~' + u.end_time : '')) + '</td>' +
      '<td class="no-translate" translate="no" style="font-weight:700;">' + safe(u.user_name) + badges + '</td>' +
      '<td style="font-size:12px;">' + affProfStr + '</td>' +
      '<td style="font-family:monospace;font-size:12px;">' + safe(u.reservation_no ? '#' + u.reservation_no : '-') + '</td>' +
      '<td style="white-space:nowrap;">' +
        '<button type="button" class="btn-table-action" data-confirm-unlog="' + idx + '" style="padding:3px 8px;border-radius:6px;border:1px solid #86efac;background:#f0fdf4;color:#15803d;font-weight:700;font-size:11.5px;margin-right:4px;">✅ 확정</button>' +
        '<button type="button" class="btn-table-action" data-exclude-unlog="' + idx + '" style="padding:3px 8px;border-radius:6px;border:1px solid #fecaca;background:#fef2f2;color:#b91c1c;font-weight:700;font-size:11.5px;">🗑️ 제외</button>' +
      '</td>' +
    '</tr>';
  }).join('');

  panel.innerHTML =
    '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">' +
      '<div>' +
        '<h3 style="margin:0;font-size:15.5px;font-weight:800;">🧹 미작성 사용일지 정리 (' + filtered.length + '건)</h3>' +
        '<p style="margin:4px 0 0;font-size:12.5px;color:var(--ink-light);">예약 후 사용일지가 작성되지 않은 내역을 사용 확정 또는 미사용 제외로 정리하고, 소속·지도교수 정보를 보완합니다.</p>' +
      '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">' +
        '<label style="display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--ink-light);cursor:pointer;margin-right:4px;"><input type="checkbox" id="chkOverwriteWithProfile" /> 기존 입력값도 회원 정보로 덮어쓰기</label>' +
        '<button type="button" id="btnBatchEnrichLogs" class="btn btn-sm" style="background:#7c3aed;color:#fff;border:none;font-weight:700;">🪄 소속·지도교수 보완</button>' +
        '<button type="button" id="btnBatchConfirmUnlog" class="btn btn-sm btn-adm-batch-confirm">✅ 선택 건 사용 확정</button>' +
        '<button type="button" id="btnBatchExcludeUnlog" class="btn btn-sm btn-adm-batch-exclude">🗑️ 선택 건 미사용 제외</button>' +
      '</div>' +
    '</div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">' +
      '<select id="admUnlogEqSel" style="padding:6px 10px;border:1px solid var(--border);border-radius:8px;font-size:13px;">' +
        '<option value="all">전체 장비</option>' +
        targetEqs.map(function(id){ return '<option value="' + id + '"' + (_adminUnloggedEqFilter === id ? ' selected' : '') + '>' + safe(eqNameMap[id] || id) + '</option>'; }).join('') +
      '</select>' +
      '<select id="admUnlogMonthSel" style="padding:6px 10px;border:1px solid var(--border);border-radius:8px;font-size:13px;">' +
        '<option value="all">전체 월</option>' +
        months.map(function(m){ return '<option value="' + m + '"' + (_adminUnloggedMonthFilter === m ? ' selected' : '') + '>' + m + '</option>'; }).join('') +
      '</select>' +
      '<input type="search" id="admUnlogSearch" value="' + safe(_adminUnloggedQuery) + '" placeholder="예약자, 소속, 지도교수, 날짜, 예약번호 검색..." style="flex:1;min-width:180px;padding:6px 10px;border:1px solid var(--border);border-radius:8px;font-size:13px;" />' +
      '<label class="adm-archive-toggle"><input type="checkbox" id="chkAdminUnlogArchive"' + (_adminUnloggedArchive ? ' checked' : '') + ' /> 과거 전체 기간 포함</label>' +
    '</div>' +
    (shown.length === 0
      ? '<div style="padding:24px;text-align:center;color:var(--ink-light);background:var(--bg-subtle);border-radius:8px;">정리할 미작성 사용일지가 없습니다.</div>'
      : '<div class="adm-unlogged-scroll" style="overflow-x:auto;max-height:420px;overflow-y:auto;"><table class="table adm-unlogged-table" style="width:100%;font-size:13px;">' +
          '<thead><tr><th style="width:36px;text-align:center;"><input type="checkbox" id="chkAllUnlog" /></th><th>장비</th><th>사용일</th><th>시간</th><th>예약자</th><th>소속 / 지도교수</th><th>예약번호</th><th>처리</th></tr></thead>' +
          '<tbody>' + rowsHtml + '</tbody>' +
        '</table></div>' +
        (filtered.length > 100 ? '<div style="margin-top:8px;font-size:12px;color:var(--ink-light);">* 상위 100건만 표시됩니다 (월별 필터 또는 검색을 이용하세요).</div>' : ''));

  const eqSel = $('admUnlogEqSel');
  if(eqSel) eqSel.onchange = function(){ _adminUnloggedEqFilter = eqSel.value; renderAdminUnloggedPanel(); };
  const mSel = $('admUnlogMonthSel');
  if(mSel) mSel.onchange = function(){ _adminUnloggedMonthFilter = mSel.value; renderAdminUnloggedPanel(); };
  const sInp = $('admUnlogSearch');
  if(sInp) sInp.oninput = function(){ _adminUnloggedQuery = sInp.value.trim(); renderAdminUnloggedPanel(); };
  const archChk = $('chkAdminUnlogArchive');
  if(archChk) archChk.onchange = function(){ _adminUnloggedArchive = archChk.checked; renderAdminUnloggedPanel(); };
  const chkAll = $('chkAllUnlog');
  if(chkAll) chkAll.onchange = function(){
    panel.querySelectorAll('.adm-unlog-chk').forEach(function(c){ c.checked = chkAll.checked; });
  };

  async function processItems(items, action){
    if(!items.length){ toast('선택된 항목이 없습니다.'); return; }
    try {
    for(let i = 0; i < items.length; i++){
      const u = items[i];
      if(action === 'confirm'){
        const resolvedAffil = u.affiliation || '';
        const resolvedProf = u.professor || '';
        const resolvedName = u.user_name || '';
        if(u.eqId === 'EQ-XRD-01'){
          if(u.dbId && typeof db !== 'undefined' && db){
            const upd = {
              status: 'done',
              user_name: resolvedName,
              affiliation: resolvedAffil,
              professor: resolvedProf,
              memo: (u.memo ? u.memo + ' · ' : '') + '관리자 확정',
              updated_at: new Date().toISOString()
            };
            const { error: uErr } = await db.from('xrd_logs').update(upd).eq('id', u.dbId);
            if(uErr) throw uErr;
            const row = (xrdLogs || []).find(function(x){ return x.id === u.dbId; });
            if(row){
              row.status = 'done';
              row.is_unlogged_booking = false;
              row.user_name = resolvedName;
              row.affiliation = resolvedAffil;
              row.professor = resolvedProf;
            }
          } else if(typeof db !== 'undefined' && db){
            const payload = {
              reservation_no: u.reservation_no || '', used_on: u.used_on, start_time: u.start_time || '10:00',
              end_time: u.end_time || null, duration_min: u.duration_min || 60, status: 'done',
              user_name: resolvedName, affiliation: resolvedAffil, professor: resolvedProf,
              memo: (u.memo ? u.memo + ' · ' : '') + '관리자 확정',
              updated_at: new Date().toISOString()
            };
            const { data: ins, error: iErr } = await db.from('xrd_logs').insert(payload).select();
            if(iErr) throw iErr;
            if(ins && ins[0] && Array.isArray(xrdLogs)) xrdLogs.unshift(ins[0]);
          }
        } else {
          const eqTable = (window.LabEquipmentEngine && typeof window.LabEquipmentEngine.getTableName === 'function')
            ? window.LabEquipmentEngine.getTableName(u.eqId)
            : 'equipment_sessions';
          if(u.dbId && typeof db !== 'undefined' && db){
            const upd = {
              status: 'done',
              user_name: resolvedName,
              affiliation: resolvedAffil,
              professor: resolvedProf,
              memo: (u.memo ? u.memo + ' · ' : '') + '관리자 확정',
              updated_at: new Date().toISOString()
            };
            const { error: uErr } = await db.from(eqTable).update(upd).eq('id', u.dbId);
            if(uErr) throw uErr;
            const row = (equipmentSessions || []).find(function(x){ return x.id === u.dbId && (!x.equipment_id || x.equipment_id === u.eqId); });
            if(row){
              row.status = 'done';
              row.is_unlogged_booking = false;
              row.user_name = resolvedName;
              row.affiliation = resolvedAffil;
              row.professor = resolvedProf;
            }
          } else if(typeof db !== 'undefined' && db){
            const payload = {
              equipment_id: u.eqId, equipment_code: u.eqCode, used_on: u.used_on,
              start_time: u.start_time || '10:00', end_time: u.end_time || null,
              duration_min: u.duration_min || 60, user_name: resolvedName,
              affiliation: resolvedAffil, professor: resolvedProf,
              sample_count: 1,
              status: 'done', reservation_no: u.reservation_no || '',
              memo: (u.memo ? u.memo + ' · ' : '') + '관리자 확정',
              notes: (u.memo ? u.memo + ' · ' : '') + '관리자 확정'
            };
            const { data: ins, error: iErr } = await db.from(eqTable).insert(payload).select();
            if(iErr) throw iErr;
            if(ins && ins[0] && Array.isArray(equipmentSessions)){
              ins[0].source_table = eqTable;
              equipmentSessions.unshift(ins[0]);
            }
          }
        }
      } else if(action === 'exclude'){
        if(u.dbId && typeof db !== 'undefined' && db){
          if(u.eqId === 'EQ-XRD-01'){
            const { error: dErr } = await db.from('xrd_logs').delete().eq('id', u.dbId);
            if(dErr) throw dErr;
            if(Array.isArray(xrdLogs)) xrdLogs = xrdLogs.filter(function(x){ return x.id !== u.dbId; });
          } else {
            const eqTable = (window.LabEquipmentEngine && typeof window.LabEquipmentEngine.getTableName === 'function')
              ? window.LabEquipmentEngine.getTableName(u.eqId)
              : 'equipment_sessions';
            const { error: dErr } = await db.from(eqTable).delete().eq('id', u.dbId);
            if(dErr) throw dErr;
            if(Array.isArray(equipmentSessions)) equipmentSessions = equipmentSessions.filter(function(x){ return !(x.id === u.dbId && (!x.equipment_id || x.equipment_id === u.eqId)); });
          }
        }
        if(u.reservation_no && typeof window.removeSessBookingFromCache === 'function'){
          await window.removeSessBookingFromCache(u.used_on, u.reservation_no);
        }
      }
    }
    try { localStorage.setItem('labstock_xrd_logs', JSON.stringify(xrdLogs || [])); } catch(_) {}
    try { localStorage.setItem('labstock_equipment_sessions', JSON.stringify(equipmentSessions || [])); } catch(_) {}
    toast(action === 'confirm' ? ('✓ ' + items.length + '건 정상 가동으로 확정했습니다.') : ('✓ ' + items.length + '건 취소/미사용 처리하여 제외했습니다.'));
    renderAdminUnloggedPanel();
    } catch(err){
      toast('⚠️ 처리 실패: ' + (err && err.message ? err.message : '권한 또는 네트워크 상태를 확인하세요.'));
    }
  }

  panel.querySelectorAll('[data-confirm-unlog]').forEach(function(b){
    b.onclick = function(){ processItems([shown[Number(b.dataset.confirmUnlog)]], 'confirm'); };
  });
  panel.querySelectorAll('[data-exclude-unlog]').forEach(function(b){
    b.onclick = function(){
      const it = shown[Number(b.dataset.excludeUnlog)];
      if(confirm(it.used_on + ' ' + it.user_name + ' 건을 취소/미사용으로 제외할까요?')) processItems([it], 'exclude');
    };
  });
  const btnBC = $('btnBatchConfirmUnlog');
  if(btnBC) btnBC.onclick = function(){
    const sel = [];
    panel.querySelectorAll('.adm-unlog-chk:checked').forEach(function(c){ sel.push(shown[Number(c.dataset.idx)]); });
    if(!sel.length){ toast('체크박스로 항목을 먼저 선택하세요.'); return; }
    if(confirm('선택한 ' + sel.length + '건을 모두 정상 가동 일지로 확정할까요?')) processItems(sel, 'confirm');
  };
  const btnBE = $('btnBatchExcludeUnlog');
  if(btnBE) btnBE.onclick = function(){
    const sel = [];
    panel.querySelectorAll('.adm-unlog-chk:checked').forEach(function(c){ sel.push(shown[Number(c.dataset.idx)]); });
    if(!sel.length){ toast('체크박스로 항목을 먼저 선택하세요.'); return; }
    if(confirm('선택한 ' + sel.length + '건을 취소/미사용으로 일괄 제외할까요?')) processItems(sel, 'exclude');
  };
  const btnEnrich = $('btnBatchEnrichLogs');
  if(btnEnrich) btnEnrich.onclick = async function(){
    if(!window.LabUserResolver || typeof window.LabUserResolver.enrichStoredLogs !== 'function') return;
    const overwrite = !!($('chkOverwriteWithProfile') && $('chkOverwriteWithProfile').checked);
    btnEnrich.disabled = true;
    try {
      const r = await window.LabUserResolver.enrichStoredLogs({ overwriteWithProfile: overwrite });
      toast('✓ 소속·지도교수 보완 완료: ' + r.localUpdated + '건 반영 (서버 ' + r.dbUpdated + '건)' + (r.skippedAmbiguous ? (' · 동명이인 ' + r.skippedAmbiguous + '건 보류') : ''));
      renderAdminUnloggedPanel();
      if(typeof renderXrdLogs === 'function') renderXrdLogs();
      if(typeof renderEquipmentAnalyticsDashboard === 'function') renderEquipmentAnalyticsDashboard();
    } finally {
      btnEnrich.disabled = false;
    }
  };
};

// ==========================================================================
// [관리자 전용 ⚙️ 연구장비 37종 워크스페이스 · Tier · 예약 · 공지 실시간 설정]
// ==========================================================================
let _admEqCfgQuery = '';
let _admEqCfgLayout = 'all';
let _admEqCfgTier = 'all';

window.renderAdminEquipmentConfigsPanel = function(){
  if(typeof isAdmin === 'function' && !isAdmin()) return;
  if(!window.LabEquipmentEngine) return;
  const host = $('adminConsoleHost') || $('view-admin');
  if(!host) return;

  let panel = $('adminEquipmentConfigsPanel');
  if(!panel){
    panel = document.createElement('section');
    panel.id = 'adminEquipmentConfigsPanel';
    panel.className = 'panel';
    panel.style.cssText = 'margin-top:16px;padding:16px;border-radius:12px;';
    host.appendChild(panel);
  }

  const prevDet = panel.querySelector('details');
  const wasOpen = prevDet ? prevDet.open : Boolean(_admEqCfgQuery || _admEqCfgLayout !== 'all' || _admEqCfgTier !== 'all');

  const layouts = window.LabEquipmentEngine.LAYOUT_TEMPLATES || {};
  const list = (researchEquipments || []).filter(function(eq){
    return eq && eq.id && !String(eq.id).startsWith('SESS-');
  });

  function filterConfigs(){
    const qLower = _admEqCfgQuery.trim().toLowerCase();
    return list.map(function(eq){
      return window.LabEquipmentEngine.getWorkspaceConfig(eq);
    }).filter(function(cfg){
      if(_admEqCfgLayout !== 'all' && cfg.layoutGroup !== _admEqCfgLayout) return false;
      if(_admEqCfgTier !== 'all' && String(cfg.tier) !== _admEqCfgTier) return false;
      if(qLower){
        const hit = [cfg.id, cfg.code, cfg.name, cfg.tableName, cfg.notice, cfg.location].join(' ').toLowerCase().includes(qLower);
        if(!hit) return false;
      }
      return true;
    });
  }

  function buildRowsHtml(configs){
    return configs.map(function(cfg){
      const layoutOpts = Object.keys(layouts).map(function(k){
        return '<option value="' + safe(k) + '"' + (cfg.layoutGroup === k ? ' selected' : '') + '>' + safe(layouts[k].badge) + '</option>';
      }).join('');
      return '<tr data-cfg-eq-row="' + safe(cfg.canonicalId || cfg.id) + '">' +
        '<td><b>' + safe(cfg.code) + '</b><div style="font-size:11px;color:var(--ink-light);">' + safe(cfg.name) + '</div>' + (cfg.location ? '<div style="font-size:11px;color:var(--ink-light);opacity:0.85;">📍 ' + safe(cfg.location) + '</div>' : '') + '</td>' +
        '<td><select class="cfg-layout-sel" style="height:32px;border-radius:6px;border:1px solid var(--border);padding:2px 6px;">' + layoutOpts + '</select></td>' +
        '<td><select class="cfg-tier-sel" style="height:32px;border-radius:6px;border:1px solid var(--border);padding:2px 6px;">' +
          '<option value="1"' + (cfg.tier === 1 ? ' selected' : '') + '>상세일지</option>' +
          '<option value="2"' + (cfg.tier === 2 ? ' selected' : '') + '>간편일지</option>' +
          '<option value="3"' + (cfg.tier === 3 ? ' selected' : '') + '>전담 의뢰</option>' +
        '</select></td>' +
        '<td><select class="cfg-status-sel" style="height:32px;border-radius:6px;border:1px solid var(--border);padding:2px 6px;">' +
          '<option value="active"' + (cfg.status === 'active' ? ' selected' : '') + '>운영 중</option>' +
          '<option value="standby"' + (cfg.status === 'standby' ? ' selected' : '') + '>대기/의뢰</option>' +
          '<option value="maintenance"' + (cfg.status === 'maintenance' ? ' selected' : '') + '>점검 중</option>' +
        '</select></td>' +
        '<td style="text-align:center;"><input type="checkbox" class="cfg-book-chk"' + (cfg.bookingEnabled ? ' checked' : '') + ' title="예약 캘린더 ON/OFF" /></td>' +
        '<td style="text-align:center;"><input type="checkbox" class="cfg-ah-chk"' + (cfg.afterHoursRestricted ? ' checked' : '') + ' title="10~17시 외 지정사용자 제한" /></td>' +
        '<td><input type="text" class="cfg-notice-inp" value="' + safe(cfg.notice || '') + '" placeholder="장비 전용 공지/SOP" style="width:150px;height:32px;padding:4px 8px;border:1px solid var(--border);border-radius:6px;" /></td>' +
        '<td><input type="text" class="cfg-contact-inp" value="' + safe(cfg.contact || '') + '" placeholder="비상연락처" style="width:105px;height:32px;padding:4px 8px;border:1px solid var(--border);border-radius:6px;" /></td>' +
        '<td style="white-space:nowrap;padding-right:10px;">' +
          '<button type="button" class="btn btn-sm" data-edit-eq-schema="' + safe(cfg.canonicalId || cfg.id) + '" style="height:32px;font-weight:700;margin-right:4px;" title="수량/횟수 단위, 모드 버튼, 수치/점검 편집">⚙️ 양식</button>' +
          '<button type="button" class="btn primary btn-sm" data-save-eq-cfg="' + safe(cfg.canonicalId || cfg.id) + '" style="height:32px;font-weight:700;">💾 저장</button>' +
        '</td>' +
      '</tr>';
    }).join('');
  }

  const configs = filterConfigs();
  const rowsHtml = buildRowsHtml(configs);

  panel.innerHTML =
    '<details' + (wasOpen ? ' open' : '') + '>' +
      '<summary style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;cursor:pointer;list-style:none;">' +
        '<div><h3 id="admEqCfgTitle" style="margin:0;font-size:15.5px;font-weight:800;color:var(--ink);">⚙️ 연구장비 운영 · 예약 · 공지 설정 (' + configs.length + '대)</h3>' +
        '<span style="font-size:12px;color:var(--ink-light);">장비별 운영 상태, 예약 캘린더, 시간외 사용 제한, 전용 공지 및 입력 양식을 관리합니다.</span></div>' +
      '</summary>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0;">' +
        '<input type="search" id="admEqCfgSearch" value="' + safe(_admEqCfgQuery) + '" placeholder="장비명, 모델명, 위치 검색..." style="flex:1;min-width:180px;padding:6px 10px;border:1px solid var(--border);border-radius:8px;font-size:13px;" />' +
        '<select id="admEqCfgLayoutSel" style="padding:6px 10px;border:1px solid var(--border);border-radius:8px;font-size:13px;">' +
          '<option value="all">전체 분류</option>' +
          Object.keys(layouts).map(function(k){ return '<option value="' + safe(k) + '"' + (_admEqCfgLayout === k ? ' selected' : '') + '>' + safe(layouts[k].badge) + '</option>'; }).join('') +
        '</select>' +
        '<select id="admEqCfgTierSel" style="padding:6px 10px;border:1px solid var(--border);border-radius:8px;font-size:13px;">' +
          '<option value="all">전체 방식</option>' +
          '<option value="1"' + (_admEqCfgTier === '1' ? ' selected' : '') + '>상세일지</option>' +
          '<option value="2"' + (_admEqCfgTier === '2' ? ' selected' : '') + '>간편일지</option>' +
          '<option value="3"' + (_admEqCfgTier === '3' ? ' selected' : '') + '>전담 의뢰</option>' +
        '</select>' +
      '</div>' +
      '<div class="adm-eq-cfg-scroll" style="overflow-x:auto;max-height:460px;overflow-y:auto;padding:0 8px 8px 0;">' +
        '<table class="adm-eq-cfg-table">' +
          '<thead><tr><th>장비</th><th>장비 분류</th><th>일지 방식</th><th>상태</th><th>예약</th><th>시간외 제한</th><th>전용 공지사항</th><th>문의처</th><th>관리</th></tr></thead>' +
          '<tbody id="admEqCfgTbody">' + (rowsHtml || '<tr><td colspan="9" style="text-align:center;padding:20px;color:var(--ink-light);">조건에 맞는 장비가 없습니다.</td></tr>') + '</tbody>' +
        '</table>' +
      '</div>' +
    '</details>';

  function bindRowButtons(){
    panel.querySelectorAll('[data-edit-eq-schema]').forEach(function(btn){
      btn.onclick = function(){
        const eqId = btn.dataset.editEqSchema;
        if(window.LabEquipmentEngine && typeof window.LabEquipmentEngine.openSchemaCustomizer === 'function'){
          window.LabEquipmentEngine.openSchemaCustomizer(eqId, function(){
            const det = panel.querySelector('details');
            if(det) det.open = true;
            refreshCfgRows();
          });
        }
      };
    });

    panel.querySelectorAll('[data-save-eq-cfg]').forEach(function(btn){
      btn.onclick = async function(){
        const eqId = btn.dataset.saveEqCfg;
        const tr = btn.closest('tr');
        if(!tr || !eqId) return;
        const baseCfg = window.LabEquipmentEngine.getWorkspaceConfig(eqId);
        const statusVal = tr.querySelector('.cfg-status-sel').value;
        const tierVal = Number(tr.querySelector('.cfg-tier-sel').value);
        const statusLabelMap = {
          active: tierVal === 1 ? '디지털 로그북 가동 중' : '정상 운영 중',
          standby: '전담/대기 안내',
          maintenance: '점검 중 (사용제한)'
        };
        btn.disabled = true;
        try {
          await window.LabEquipmentEngine.saveEquipmentConfig({
            equipment_id: eqId,
            equipment_code: baseCfg.code,
            table_name: baseCfg.tableName,
            layout_group: tr.querySelector('.cfg-layout-sel').value,
            tier: tierVal,
            status: statusVal,
            status_label: statusLabelMap[statusVal] || '',
            booking_enabled: !!tr.querySelector('.cfg-book-chk').checked,
            after_hours_restricted: !!tr.querySelector('.cfg-ah-chk').checked,
            notice: tr.querySelector('.cfg-notice-inp').value.trim(),
            contact: tr.querySelector('.cfg-contact-inp').value.trim(),
            location: baseCfg.location,
            manager: baseCfg.manager
          });
          toast('✓ [' + baseCfg.code + '] 장비 화면 설정이 저장되었습니다.');
          if(typeof renderGenbaroBookingPanel === 'function' && currentSelectedEquipment === eqId){
            renderGenbaroBookingPanel(eqId);
          }
        } catch(err){
          toast('⚠️ 설정 저장 실패: ' + (err && err.message ? err.message : '권한을 확인하세요.'));
        } finally {
          btn.disabled = false;
        }
      };
    });
  }

  function refreshCfgRows(){
    const filtered = filterConfigs();
    const tbody = $('admEqCfgTbody');
    const titleEl = $('admEqCfgTitle');
    if(titleEl) titleEl.textContent = '⚙️ 연구장비 운영 · 예약 · 공지 설정 (' + filtered.length + '대)';
    if(tbody){
      tbody.innerHTML = buildRowsHtml(filtered) || '<tr><td colspan="9" style="text-align:center;padding:20px;color:var(--ink-light);">조건에 맞는 장비가 없습니다.</td></tr>';
      bindRowButtons();
    }
  }

  const sEl = $('admEqCfgSearch');
  if(sEl){
    sEl.oninput = function(){
      _admEqCfgQuery = sEl.value;
      const det = panel.querySelector('details');
      if(det) det.open = true;
      refreshCfgRows();
    };
  }
  const lEl = $('admEqCfgLayoutSel');
  if(lEl) lEl.onchange = function(){
    _admEqCfgLayout = lEl.value;
    const det = panel.querySelector('details');
    if(det) det.open = true;
    refreshCfgRows();
  };
  const tEl = $('admEqCfgTierSel');
  if(tEl) tEl.onchange = function(){
    _admEqCfgTier = tEl.value;
    const det = panel.querySelector('details');
    if(det) det.open = true;
    refreshCfgRows();
  };

  bindRowButtons();
};

