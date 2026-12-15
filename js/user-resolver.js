// ==========================================================================
// [사람 정보 기반 자동 매칭 · 교내/교외/연구단/미분류 판별 · ASIS/SESS 출처 구분 엔진]
// ==========================================================================
(function initLabUserResolver(global){
  const PROFILES_CACHE_KEY = 'labstock_user_profiles_cache_v1';
  const PLACEHOLDER_NAMES = new Set([
    '', '-', '—', 'sess예약자', '예약자', '연구원', 'system', 'admin',
    '관리자', '연구실관리자', 'unknown', 'guest', '미정', '미입력'
  ]);
  const DEFAULT_MEANINGLESS_AFFILS = new Set([
    '', '-', '—', '미분류', '미확인', 'sess', 'unknown', '2dqh페로브스카이트팀'
  ]);

  let _cachedProfiles = null;
  let _profilesInFlight = null;

  function normName(raw){
    return String(raw || '').replace(/\s+/g, '').trim().toLowerCase();
  }

  function isPlaceholderName(raw){
    return PLACEHOLDER_NAMES.has(normName(raw));
  }

  function normProfKey(raw){
    let s = String(raw || '').replace(/\s+/g, '').trim().toLowerCase();
    if(!s || s === '-' || s === '—' || s === '미정') return '';
    s = s.replace(/^(prof\.?|professor)\s*/i, '');
    s = s.replace(/(교수님|교수|prof\.?|professor)$/i, '').trim();
    return s;
  }

  function isMeaninglessAffil(raw){
    const s = String(raw || '').replace(/\s+/g, '').trim().toLowerCase();
    return DEFAULT_MEANINGLESS_AFFILS.has(s);
  }

  // 소속 4분류: 연구단 / 교내 / 외부 / 미분류
  function classifyEquipAffiliation(affil, opts){
    const o = opts || {};
    const campusHint = String(o.campus_type || '').trim();
    const centerHint = String(o.is_center || '').trim();
    const s = String(affil || '').trim().toLowerCase();

    if(campusHint === '교외' || campusHint === '외부') return '외부';

    if(centerHint === '연구단 소속') return '연구단';

    if(s && !isMeaninglessAffil(s)){
      if(/교외|외부|타교|타대학|타기관|기업|산업체|주식회사|\(주\)|㈜|\bcorp\.?\b|\binc\.?\b|\bltd\.?\b|\bco\.,?/i.test(s)){
        return '외부';
      }
      if(!s.includes('skku') && !s.includes('성균관') && /(대학교|대학\b|\buniv\b|kaist|postech|gist|unist|dgist|kist|etri|kriss|krict)/i.test(s)){
        return '외부';
      }
      if(s.includes('2dqh') || s.includes('ibs') || s.includes('이차원') || s.includes('연구단')){
        return '연구단';
      }
      if(campusHint === '교내' || /교내|학내|skku|성균관|학과|대학원|에너지과학|물리|화학|신소재|전자공학|전자전기|연구실|랩|\blab\b|교수|prof/i.test(s)){
        return '교내';
      }
    }

    if(campusHint === '교내') return '교내';
    return '미분류';
  }

  function formatAffiliationWithCampus(affil, campusType, isCenter){
    const base = String(affil || '').trim();
    const cType = String(campusType || '').trim();
    const center = String(isCenter || '').trim();
    if(!base){
      if(center === '연구단 소속') return '2DQH (연구단 소속/교내)';
      if(cType === '교외') return '교외 기관';
      if(cType === '교내') return '성균관대 (교내)';
      return '';
    }
    const lower = base.toLowerCase();
    if(cType === '교외' && !lower.includes('교외') && !lower.includes('외부')){
      return base + ' · 교외';
    }
    if(cType === '교내' && !lower.includes('교내') && !lower.includes('2dqh') && !lower.includes('ibs') && !lower.includes('성균관') && !lower.includes('skku')){
      return base + ' · 교내';
    }
    return base;
  }

  function stripSensitive(u){
    if(!u || typeof u !== 'object') return null;
    return {
      username: String(u.username || '').trim(),
      name: String(u.name || '').trim(),
      advisor: String(u.advisor || '').trim(),
      affiliation: String(u.affiliation || '').trim(),
      is_center: String(u.is_center || '').trim(),
      campus_type: String(u.campus_type || '').trim(),
      is_energy_dept: String(u.is_energy_dept || '').trim(),
      role: String(u.role || 'researcher').trim()
    };
  }

  function loadCachedProfiles(){
    if(Array.isArray(_cachedProfiles)) return _cachedProfiles;
    try {
      const raw = JSON.parse(localStorage.getItem(PROFILES_CACHE_KEY) || '[]');
      if(Array.isArray(raw)){
        _cachedProfiles = raw.map(stripSensitive).filter(Boolean);
        return _cachedProfiles;
      }
    } catch(_) {}
    return [];
  }

  function saveCachedProfiles(list){
    const cleaned = (Array.isArray(list) ? list : []).map(stripSensitive).filter(function(u){
      return u && (u.username || u.name);
    });
    _cachedProfiles = cleaned;
    try {
      localStorage.setItem(PROFILES_CACHE_KEY, JSON.stringify(cleaned));
    } catch(_) {}
    return cleaned;
  }

  function getKnownProfiles(){
    const byKey = new Map();
    const pushList = function(arr){
      if(!Array.isArray(arr)) return;
      arr.forEach(function(raw){
        const u = stripSensitive(raw);
        if(!u || (!u.username && !u.name)) return;
        const key = (u.username || ('name:' + normName(u.name))).toLowerCase();
        const prev = byKey.get(key) || {};
        byKey.set(key, {
          username: u.username || prev.username || '',
          name: u.name || prev.name || '',
          advisor: u.advisor || prev.advisor || '',
          affiliation: u.affiliation || prev.affiliation || '',
          is_center: u.is_center || prev.is_center || '',
          campus_type: u.campus_type || prev.campus_type || '',
          is_energy_dept: u.is_energy_dept || prev.is_energy_dept || '',
          role: u.role || prev.role || 'researcher'
        });
      });
    };

    try {
      if(typeof global.getRegisteredUsers === 'function'){
        pushList(global.getRegisteredUsers());
      } else {
        pushList(JSON.parse(localStorage.getItem('labstock_registered_users') || '[]'));
      }
    } catch(_) {}
    try {
      pushList(JSON.parse(localStorage.getItem('labstock_users_v1') || '[]'));
    } catch(_) {}
    pushList(loadCachedProfiles());

    try {
      const curU = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
      if(curU && curU.role !== 'admin'){
        pushList([curU]);
      }
    } catch(_) {}

    return Array.from(byKey.values());
  }

  function upsertLocalProfile(profile){
    const clean = stripSensitive(profile);
    if(!clean || (!clean.username && !clean.name)) return;
    const cur = loadCachedProfiles().slice();
    const targetU = clean.username.toLowerCase();
    const idx = cur.findIndex(function(x){
      return targetU ? (x.username.toLowerCase() === targetU) : (normName(x.name) === normName(clean.name));
    });
    if(idx >= 0) cur[idx] = Object.assign({}, cur[idx], clean);
    else cur.push(clean);
    saveCachedProfiles(cur);
  }

  function removeLocalProfile(username){
    const target = String(username || '').trim().toLowerCase();
    if(!target) return;
    const cur = loadCachedProfiles().filter(function(x){
      return String(x.username || '').toLowerCase() !== target;
    });
    saveCachedProfiles(cur);
  }

  async function fetchUserProfilesPublic(force){
    if(typeof db === 'undefined' || !db) return getKnownProfiles();
    if(_profilesInFlight && !force) return _profilesInFlight;
    _profilesInFlight = (async function(){
      try {
        const { data, error } = await db
          .from('user_profiles')
          .select('username,name,advisor,affiliation,is_center,campus_type,is_energy_dept,role')
          .order('name');
        if(!error && Array.isArray(data)){
          saveCachedProfiles(data);
        }
      } catch(_) {
      } finally {
        _profilesInFlight = null;
      }
      return getKnownProfiles();
    })();
    return _profilesInFlight;
  }

  function isGroupCompatible(g1, g2){
    if(g1 === g2) return true;
    if(g1 === '미분류' || g2 === '미분류') return true;
    // 연구단 소속 인원이 본인 소속을 '성균관대/교내'로 적어내는 경우는 동일 교내권으로 허용 (단, 외부와 혼용은 충돌)
    if((g1 === '연구단' && g2 === '교내') || (g1 === '교내' && g2 === '연구단')) return true;
    return false;
  }

  function isConflictBetween(c1, c2){
    const p1 = normProfKey(c1.professor);
    const p2 = normProfKey(c2.professor);
    if(p1 && p2 && p1 !== p2) return true;
    const g1 = classifyEquipAffiliation(c1.affiliation, { campus_type: c1.campus_type, is_center: c1.is_center });
    const g2 = classifyEquipAffiliation(c2.affiliation, { campus_type: c2.campus_type, is_center: c2.is_center });
    if(!isGroupCompatible(g1, g2)) return true;
    return false;
  }

  function buildCandidateResult(cands, sourceRank){
    const valid = cands.filter(function(c){
      return !!(normProfKey(c.professor) || (!isMeaninglessAffil(c.affiliation) && c.affiliation) || c.campus_type);
    });
    if(!valid.length) return null;

    // 최근 날짜/높은 신뢰도 순 정렬
    valid.sort(function(a, b){
      const priDiff = (b.priority || 0) - (a.priority || 0);
      if(priDiff !== 0) return priDiff;
      return String(b.date || '').localeCompare(String(a.date || ''));
    });

    const base = valid[0];
    let hasConflict = false;
    for(let i = 1; i < valid.length; i++){
      if(isConflictBetween(base, valid[i])){
        hasConflict = true;
        break;
      }
    }
    if(hasConflict){
      const conflictSummary = [];
      const seenDesc = new Set();
      valid.forEach(function(c){
        const desc = [c.affiliation || classifyEquipAffiliation(c.affiliation, c), c.professor].filter(Boolean).join(' · ');
        if(desc && !seenDesc.has(desc)){
          seenDesc.add(desc);
          conflictSummary.push(desc);
        }
      });
      return {
        ambiguous: true,
        source: sourceRank,
        canonical: null,
        candidatesDesc: conflictSummary.slice(0, 3)
      };
    }

    // 충돌이 없으면 빈 필드를 다른 동일인 후보에서 보충
    let bestAffil = base.affiliation || '';
    let bestProf = base.professor || '';
    let bestCampus = base.campus_type || '';
    let bestCenter = base.is_center || '';
    for(let i = 1; i < valid.length; i++){
      const c = valid[i];
      if((!bestAffil || isMeaninglessAffil(bestAffil)) && c.affiliation && !isMeaninglessAffil(c.affiliation)) bestAffil = c.affiliation;
      if(!bestProf && normProfKey(c.professor)) bestProf = c.professor;
      if(!bestCampus && c.campus_type) bestCampus = c.campus_type;
      if(!bestCenter && c.is_center) bestCenter = c.is_center;
    }
    const formattedAffil = formatAffiliationWithCampus(bestAffil, bestCampus, bestCenter);
    return {
      ambiguous: false,
      source: base.source || sourceRank,
      canonical: {
        name: base.name || '',
        professor: bestProf,
        affiliation: formattedAffil || bestAffil,
        campus_type: bestCampus,
        is_center: bestCenter
      }
    };
  }

  function buildPersonDirectory(extraSources){
    const opts = extraSources || {};
    const profiles = Array.isArray(opts.profiles) ? opts.profiles : getKnownProfiles();
    const xrdArr = Array.isArray(opts.xrdLogs) ? opts.xrdLogs : (typeof xrdLogs !== 'undefined' && Array.isArray(xrdLogs) ? xrdLogs : []);
    const sessArr = Array.isArray(opts.equipmentSessions) ? opts.equipmentSessions : (typeof equipmentSessions !== 'undefined' && Array.isArray(equipmentSessions) ? equipmentSessions : []);
    const sessMonthArr = Array.isArray(opts.sessItems)
      ? opts.sessItems
      : ((typeof global._getAllSessMonthItems === 'function') ? global._getAllSessMonthItems() : []);

    const byReservNo = new Map();
    const profBucket = new Map();
    const histBucket = new Map();

    const addBucket = function(bucket, nameRaw, cand){
      if(isPlaceholderName(nameRaw)) return;
      const key = normName(nameRaw);
      if(!key) return;
      if(!bucket.has(key)) bucket.set(key, []);
      bucket.get(key).push(cand);
    };

    // 1. 회원 마스터 (user_profiles / 가입회원)
    profiles.forEach(function(p){
      if(!p || p.role === 'admin' || isPlaceholderName(p.name)) return;
      const uname = String(p.username || '').toLowerCase();
      if(uname === '2dqh' || uname === 'admin') return;
      const hasInfo = !!(normProfKey(p.advisor) || p.affiliation || p.campus_type || p.is_center);
      if(!hasInfo) return;
      addBucket(profBucket, p.name, {
        name: p.name,
        professor: String(p.advisor || '').trim(),
        affiliation: String(p.affiliation || '').trim(),
        campus_type: String(p.campus_type || '').trim(),
        is_center: String(p.is_center || '').trim(),
        date: '9999-12-31',
        priority: 300,
        source: 'profile'
      });
    });

    // 2. SESS 캐시 (특히 ASIS 업로드분)
    sessMonthArr.forEach(function(it){
      if(!it) return;
      const rNo = String(it.reservNo || '').trim();
      if(rNo){
        const prev = byReservNo.get(rNo);
        if(!prev || (it.fromAsis && !prev.fromAsis)){
          byReservNo.set(rNo, it);
        }
      }
      if(!it.fromAsis && !normProfKey(it.professor) && isMeaninglessAffil(it.affiliation)) return;
      const scopeTxt = String(it.affiliation || '').trim();
      const cType = String(it.campus_type || '').trim() ||
        (/교외|외부|타교|기업|주식회사|\(주\)/i.test(scopeTxt) ? '교외' : (/교내|학내/i.test(scopeTxt) ? '교내' : ''));
      addBucket(histBucket, it.user, {
        name: it.user,
        professor: String(it.professor || '').trim(),
        affiliation: scopeTxt,
        campus_type: cType,
        is_center: '',
        date: String(it.date || '').slice(0, 10),
        priority: it.fromAsis ? 220 : 120,
        source: it.fromAsis ? 'asis' : 'history'
      });
    });

    // 3. 완료된 장비 사용일지 (HR-XRD + 36종 장비 통합)
    const ingestLogRow = function(row){
      if(!row || row.status === 'unlogged_booking' || row.is_unlogged_booking) return;
      if(row.equipment_code === 'BOOKING' || row.equipment_code === 'ACTIVE_USE' || row.equipment_code === 'VIP_CONFIG' || row.equipment_code === 'SESS_MONTH_CACHE' || row.equipment_code === 'SESS_PORTAL_META') return;
      const uName = row.user_name || row.operator_name || '';
      if(isPlaceholderName(uName)) return;
      const prof = String(row.professor || '').trim();
      const affil = String(row.affiliation || '').trim();
      if(!normProfKey(prof) && isMeaninglessAffil(affil)) return;
      const cType = (/교외|외부|타교|기업|주식회사|\(주\)/i.test(affil) ? '교외' : (/교내|학내/i.test(affil) ? '교내' : ''));
      const cCtr = (/연구단 소속|2dqh|ibs|이차원/i.test(affil) ? '연구단 소속' : '');
      addBucket(histBucket, uName, {
        name: uName,
        professor: prof,
        affiliation: isMeaninglessAffil(affil) ? '' : affil,
        campus_type: cType,
        is_center: cCtr,
        date: String(row.used_on || (row.created_at ? row.created_at.slice(0, 10) : '')).slice(0, 10),
        priority: 180,
        source: 'history'
      });
    };

    xrdArr.forEach(ingestLogRow);
    sessArr.forEach(ingestLogRow);

    const byName = new Map();
    const allNames = new Set();
    profBucket.forEach(function(_, k){ allNames.add(k); });
    histBucket.forEach(function(_, k){ allNames.add(k); });

    allNames.forEach(function(key){
      const profList = profBucket.get(key) || [];
      const histList = histBucket.get(key) || [];
      if(profList.length > 0){
        const profRes = buildCandidateResult(profList, 'profile');
        if(profRes && !profRes.ambiguous){
          // 회원 마스터에서 지도교수/소속 중 일부가 비었으면 충돌 없는 이력으로 보강
          if(histList.length > 0){
            const histRes = buildCandidateResult(histList, 'history');
            if(histRes && !histRes.ambiguous && histRes.canonical && profRes.canonical && !isConflictBetween(profRes.canonical, histRes.canonical)){
              if(!normProfKey(profRes.canonical.professor) && normProfKey(histRes.canonical.professor)){
                profRes.canonical.professor = histRes.canonical.professor;
              }
              if(isMeaninglessAffil(profRes.canonical.affiliation) && !isMeaninglessAffil(histRes.canonical.affiliation)){
                profRes.canonical.affiliation = histRes.canonical.affiliation;
              }
            }
          }
          byName.set(key, profRes);
          return;
        }
        if(profRes && profRes.ambiguous){
          byName.set(key, profRes);
          return;
        }
      }
      if(histList.length > 0){
        const histRes = buildCandidateResult(histList, 'history');
        if(histRes) byName.set(key, histRes);
      }
    });

    return {
      byReservNo: byReservNo,
      byName: byName
    };
  }

  function resolveRecord(record, dir, opts){
    const rec = record || {};
    const o = opts || {};
    const directory = dir || buildPersonDirectory();
    const rNo = String(rec.reservation_no || rec.reservNo || '').trim();
    const sessIt = (rNo && directory.byReservNo) ? directory.byReservNo.get(rNo) : null;

    let userName = String(rec.user_name || rec.user || '').trim();
    if(isPlaceholderName(userName) && sessIt && !isPlaceholderName(sessIt.user)){
      userName = String(sessIt.user).trim();
    }

    let prof = String(rec.professor || '').trim();
    if(prof === '-' || prof === '—') prof = '';

    let affil = String(rec.affiliation || '').trim();
    if(isMeaninglessAffil(affil)) affil = '';

    let campusType = String(rec.campus_type || '').trim();
    let isCenter = String(rec.is_center || '').trim();
    let resolveSource = null;
    let isAmbiguous = false;
    let ambiguousHint = '';

    // 과거 버그로 미작성 예약에 자동 삽입된 '2DQH' 기본값인지 판단 (지도교수 없고 미작성/예약건일 때)
    const isUnlogged = !!(rec.status === 'unlogged_booking' || rec.is_unlogged_booking);
    const treatAffilAsWeakDefault = !!(o.overrideWeakDefault && isUnlogged && affil === '2DQH' && !prof);

    // 1. 예약번호 1:1 ASIS/SESS 매칭 (동명이인과 무관하게 예약번호가 정확히 일치)
    if(sessIt){
      if(!prof && normProfKey(sessIt.professor)){
        prof = String(sessIt.professor).trim();
        resolveSource = sessIt.fromAsis ? 'asis' : (resolveSource || 'sess');
      }
      if((!affil || treatAffilAsWeakDefault) && sessIt.affiliation && !isMeaninglessAffil(sessIt.affiliation)){
        affil = String(sessIt.affiliation).trim();
        resolveSource = sessIt.fromAsis ? 'asis' : (resolveSource || 'sess');
      }
      if(!campusType && sessIt.campus_type) campusType = String(sessIt.campus_type).trim();
    }

    // 2. 사람 이름 기반 회원 마스터 / ASIS / 과거 완료 로그 매칭
    const key = normName(userName);
    const nameMatch = (!isPlaceholderName(userName) && key && directory.byName) ? directory.byName.get(key) : null;
    if(nameMatch){
      if(nameMatch.ambiguous){
        if(!prof || !affil){
          isAmbiguous = true;
          ambiguousHint = (nameMatch.candidatesDesc || []).join(' / ');
        }
      } else if(nameMatch.canonical){
        const canon = nameMatch.canonical;
        const canOverwriteAll = !!o.overwriteWithProfile && nameMatch.source === 'profile';
        if((!prof || canOverwriteAll) && normProfKey(canon.professor)){
          prof = canon.professor;
          if(!resolveSource) resolveSource = nameMatch.source;
        }
        if((!affil || treatAffilAsWeakDefault || canOverwriteAll) && canon.affiliation && !isMeaninglessAffil(canon.affiliation)){
          affil = canon.affiliation;
          if(!resolveSource) resolveSource = nameMatch.source;
        }
        if((!campusType || canOverwriteAll) && canon.campus_type) campusType = canon.campus_type;
        if((!isCenter || canOverwriteAll) && canon.is_center) isCenter = canon.is_center;
      }
    }

    // 3. 출처 구분: ASIS 엑셀 vs SESS 웹 자동 연동 vs 자체 예약 vs 직접 작성 일지
    const fromAsis = !!(rec.fromAsis || (sessIt && sessIt.fromAsis));
    let syncSource = 'manual';
    if(fromAsis){
      syncSource = 'asis';
    } else if(rec.booking_source === 'LAB' || String(rec.id || '').startsWith('UNLOG-LAB-')){
      syncSource = 'lab';
    } else if(
      rec.booking_source === 'SESS' ||
      !!sessIt ||
      !!rNo ||
      String(rec.id || '').startsWith('UNLOG-SESS-') ||
      String(rec.memo || rec.notes || '').includes('SESS #')
    ){
      syncSource = 'sess_auto';
    }

    const campusGroup = classifyEquipAffiliation(affil, { campus_type: campusType, is_center: isCenter });

    return {
      user_name: userName,
      professor: prof,
      affiliation: affil,
      campus_type: campusType,
      is_center: isCenter,
      fromAsis: fromAsis,
      syncSource: syncSource,
      campusGroup: campusGroup,
      resolveSource: resolveSource,
      ambiguous: isAmbiguous,
      ambiguousHint: ambiguousHint
    };
  }

  function renderOriginAndCampusBadges(resolved, opts){
    if(!resolved) return '';
    const o = opts || {};
    const parts = [];
    if(o.showSource !== false){
      if(resolved.syncSource === 'asis'){
        parts.push('<span class="badge-src badge-src-asis" title="SESS 관리자 엑셀(ASIS)에서 불러온 예약/매칭 데이터">ASIS</span>');
      } else if(resolved.syncSource === 'sess_auto' && o.isUnloggedOrBooking !== false){
        parts.push('<span class="badge-src badge-src-sess" title="SESS 웹 캘린더 자동 연동 데이터">SESS 자동</span>');
      } else if(resolved.syncSource === 'lab'){
        parts.push('<span class="badge-src badge-src-lab" title="연구실 포털 자체 예약 데이터">자체예약</span>');
      }
    }
    const grp = resolved.campusGroup || '미분류';
    if(grp === '외부'){
      parts.push('<span class="badge-campus badge-campus-ext">교외</span>');
    } else if(grp === '교내'){
      parts.push('<span class="badge-campus badge-campus-in">교내</span>');
    } else if(grp === '연구단'){
      parts.push('<span class="badge-campus badge-campus-center">연구단</span>');
    } else if(resolved.ambiguous){
      parts.push('<span class="badge-campus badge-campus-ambig" title="' + (resolved.ambiguousHint ? ('동명이인 후보: ' + resolved.ambiguousHint.replace(/"/g, '&quot;')) : '동명이인 확인 필요') + '">동명이인 확인</span>');
    } else {
      parts.push('<span class="badge-campus badge-campus-unk" title="교내/교외 또는 소속·지도교수 확인 필요">미분류</span>');
    }
    if(resolved.resolveSource === 'profile'){
      parts.push('<span class="badge-auto-fill" title="가입 회원 정보에서 자동 보완됨">회원연동</span>');
    } else if(resolved.resolveSource === 'asis' && !resolved.fromAsis){
      parts.push('<span class="badge-auto-fill" title="ASIS 기록에서 자동 보완됨">ASIS보완</span>');
    } else if(resolved.resolveSource === 'history'){
      parts.push('<span class="badge-auto-fill" title="이전 사용 이력에서 자동 보완됨">이력보완</span>');
    }
    return parts.join(' ');
  }

  async function enrichStoredLogs(options){
    const opts = options || {};
    const overwriteWithProfile = !!opts.overwriteWithProfile;
    const onlyUnlogged = !!opts.onlyUnlogged;
    const dir = buildPersonDirectory();
    const canWriteDb = (typeof db !== 'undefined' && db && !(typeof isLocalMode !== 'undefined' && isLocalMode) && typeof isAdmin === 'function' && isAdmin());
    let localUpdated = 0;
    let dbUpdated = 0;
    let skippedAmbiguous = 0;
    let totalScanned = 0;

    async function patchRow(row, tableName){
      totalScanned++;
      const isUnlog = !!(row.status === 'unlogged_booking' || row.is_unlogged_booking);
      if(onlyUnlogged && !isUnlog) return false;
      const res = resolveRecord(row, dir, { overrideWeakDefault: true, overwriteWithProfile: overwriteWithProfile });
      if(res.ambiguous && (!row.professor || !row.affiliation)){
        skippedAmbiguous++;
      }
      const patch = {};
      if(res.user_name && isPlaceholderName(row.user_name) && !isPlaceholderName(res.user_name)){
        patch.user_name = res.user_name;
      }
      const curProf = String(row.professor || '').trim();
      const canSetProf = (!curProf || curProf === '-' || (overwriteWithProfile && res.resolveSource === 'profile'));
      if(canSetProf && res.professor && res.professor !== curProf){
        patch.professor = res.professor;
      }
      const curAff = String(row.affiliation || '').trim();
      const isWeakDef = (isUnlog && curAff === '2DQH' && !curProf);
      const canSetAff = (!curAff || isMeaninglessAffil(curAff) || isWeakDef || (overwriteWithProfile && res.resolveSource === 'profile'));
      if(canSetAff && res.affiliation && res.affiliation !== curAff){
        patch.affiliation = res.affiliation;
      }

      if(Object.keys(patch).length === 0) return false;
      Object.assign(row, patch);
      localUpdated++;

      const idStr = String(row.id || '');
      const isTemp = !idStr || idStr.startsWith('LOG-') || idStr.startsWith('SES-') || idStr.startsWith('UNLOG-') || idStr.startsWith('SESS-');
      if(canWriteDb && !isTemp && tableName){
        try {
          const updPatch = Object.assign({}, patch, { updated_at: new Date().toISOString() });
          const { error } = await db.from(tableName).update(updPatch).eq('id', row.id);
          if(!error) dbUpdated++;
        } catch(_) {}
      }
      return true;
    }

    if(typeof xrdLogs !== 'undefined' && Array.isArray(xrdLogs)){
      for(let i = 0; i < xrdLogs.length; i++){
        const l = xrdLogs[i];
        if(!l || l.status === 'active') continue;
        await patchRow(l, 'xrd_logs');
      }
      if(localUpdated > 0){
        try { localStorage.setItem('labstock_xrd_logs', JSON.stringify(xrdLogs)); } catch(_) {}
      }
    }

    let sessChanged = false;
    if(typeof equipmentSessions !== 'undefined' && Array.isArray(equipmentSessions)){
      const sysCodes = new Set(['BOOKING', 'ACTIVE_USE', 'VIP_CONFIG', 'SESS_MONTH_CACHE', 'SESS_PORTAL_META']);
      for(let i = 0; i < equipmentSessions.length; i++){
        const s = equipmentSessions[i];
        if(!s || sysCodes.has(s.equipment_code) || s.status === 'in_use' || s.status === 'active') continue;
        const eqTable = s.source_table ||
          ((global.LabEquipmentEngine && typeof global.LabEquipmentEngine.getTableName === 'function')
            ? global.LabEquipmentEngine.getTableName(s.equipment_id || s.equipment_code)
            : 'equipment_sessions');
        const changed = await patchRow(s, eqTable);
        if(changed) sessChanged = true;
      }
      if(sessChanged){
        try { localStorage.setItem('labstock_equipment_sessions', JSON.stringify(equipmentSessions)); } catch(_) {}
      }
    }

    return { localUpdated: localUpdated, dbUpdated: dbUpdated, skippedAmbiguous: skippedAmbiguous, totalScanned: totalScanned };
  }

  global.LabUserResolver = {
    normName: normName,
    normProfKey: normProfKey,
    isPlaceholderName: isPlaceholderName,
    isMeaninglessAffil: isMeaninglessAffil,
    classifyEquipAffiliation: classifyEquipAffiliation,
    formatAffiliationWithCampus: formatAffiliationWithCampus,
    getKnownProfiles: getKnownProfiles,
    upsertLocalProfile: upsertLocalProfile,
    removeLocalProfile: removeLocalProfile,
    fetchUserProfilesPublic: fetchUserProfilesPublic,
    buildPersonDirectory: buildPersonDirectory,
    resolveRecord: resolveRecord,
    renderOriginAndCampusBadges: renderOriginAndCampusBadges,
    enrichStoredLogs: enrichStoredLogs
  };
})(window);
