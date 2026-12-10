// ==========================================================================
// [2DQH 업무 메일 발송 센터] 발신자: 이강민 고정 / 수신자: 행정원 선택 / 서식 자동 작성

// ==========================================================================
// [2DQH 업무 메일 발송 센터] 네이버웍스 스타일 · 발신자 이강민 고정 · 꼬릿말 서명 포함
// ==========================================================================
(function initLabMailModuleScope(){
  const SENDER = { name: '이강민', email: 'kangminlee@skku.edu' };

  const STAFF = [
    { id: 'park_te', name: '박태은', hours: '08:00-16:30', tel: '299-6506', email: 'ttaeeun@skku.edu', duty: '인사/급여 · 기타 구매' },
    { id: 'park_sy', name: '박소연', hours: '08:00-16:30', tel: '299-6508', email: 'soyeon01@skku.edu', duty: 'IBS · 장비비' },
    { id: 'jeon_hj', name: '전현주', hours: '08:00-16:30', tel: '299-6504', email: 'chunhj26@skku.edu', duty: '재료비 · 간접비' },
    { id: 'lee_jh', name: '이지혜', hours: '08:00-16:30', tel: '299-6503', email: '2zihye@skku.edu', duty: '활동비 · 기타(논문/홈페이지/세콤)' }
  ];

  const CC_EXTRA = [
    { name: '우상인', email: 'venice@skku.edu' },
    { name: '김덕수', email: 'ykkddss@skku.edu' },
    { name: '이강민', email: 'kangminlee@skku.edu' },
    { name: '박현웅', email: 'hwpark31@skku.edu' }
  ];

  const SIGNATURE_TEXT = [
    '────────',
    '',
    '이강민 Kangmin Lee',
    '이차원양자헤테로구조체연구단(2DQH) / 기술원',
    '',
    'Tel 031-299-6576 Mobile 010-5488-0309',
    'Email kangminlee@skku.edu'
  ].join('\n');

  const SIGNATURE_HTML =
    '<div style="margin-top:28px;padding-top:8px;font-family:\'Malgun Gothic\',\'맑은 고딕\',sans-serif;">' +
      '<div style="width:52px;border-top:1px solid #d1d5db;margin-bottom:14px;"></div>' +
      '<div style="font-size:14px;color:#111827;line-height:1.4;">' +
        '<strong style="font-weight:700;color:#000000;">이강민</strong> <span style="color:#374151;font-weight:400;">Kangmin Lee</span>' +
      '</div>' +
      '<div style="font-size:13px;color:#6b7280;margin-top:2px;margin-bottom:12px;">' +
        '이차원양자헤테로구조체연구단(2DQH) / 기술원' +
      '</div>' +
      '<div style="font-size:12.5px;color:#6b7280;line-height:1.55;">' +
        '<strong style="color:#6b7280;font-weight:700;">Tel</strong> 031-299-6576 <strong style="color:#6b7280;font-weight:700;">Mobile</strong> 010-5488-0309<br>' +
        '<strong style="color:#6b7280;font-weight:700;">Email</strong> <a href="mailto:kangminlee@skku.edu" style="color:#6b7280;text-decoration:none;">kangminlee@skku.edu</a>' +
      '</div>' +
    '</div>';

  function todayKo(){
    const d = new Date();
    const w = ['일', '월', '화', '수', '목', '금', '토'][d.getDay()];
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일(' + w + '), 1일';
  }

  const TEMPLATES = {
    trip: {
      label: '✈️ 출장 신청 (활동비)',
      defaultTo: ['lee_jh'],
      fields: [
        { id: 'purpose', label: '출장 목적', value: '', example: 'XRD 시료분석' },
        { id: 'attendee', label: '참석자', value: SENDER.name, example: SENDER.name },
        { id: 'place', label: '출장지', value: '', example: '(주)한국아이티에스, 서울 송파구 위례순환로 472(장지동 904-1) 빌딩904, 3층' },
        { id: 'date', label: '출장 날짜', value: todayKo, example: todayKo }
      ],
      subject: function(v){ return '[출장 신청] ' + (v.attendee || SENDER.name) + (v.purpose ? (' - ' + v.purpose) : ''); },
      lines: function(v, to){
        return [
          '안녕하세요. ' + to + ' 선생님.',
          '기술원 ' + SENDER.name + ' 입니다.',
          '',
          '출장 신청 드립니다.',
          '',
          '- 출장 목적 : ' + v.purpose,
          '- 참석자 : ' + v.attendee,
          '- 출장지 : ' + v.place,
          '- 출장 날짜 : ' + v.date,
          '',
          '확인 후 진행 부탁드리겠습니다.',
          '',
          '감사합니다.',
          SENDER.name + ' 드림'
        ];
      }
    },
    material: {
      label: '📦 재료비 구매 요청',
      defaultTo: ['jeon_hj'],
      fields: [
        { id: 'intro', label: '요청 문구', type: 'textarea', value: '', example: '2층 Glove box 장비의 스크롤 펌프 재료비 구매 요청을 드리고자 메일 드립니다.' },
        { id: 'itemNo', label: '비품번호', value: '', example: '7-2014-0084-1' },
        { id: 'equip', label: '장비명', value: '', example: '1.5pair Glove Box' },
        { id: 'vendor', label: '업체명', value: '', example: '엠아이베큠' },
        { id: 'amount', label: '금액', value: '', example: '1,606,000원 (VAT 포함)' },
        { id: 'room', label: '호실', value: '86291', example: '86291' },
        { id: 'content', label: '내용', value: '', example: 'Glove box용 Scroll Pump Tip seal 2건 교체' },
        { id: 'extra', label: '추가 문구 (선택)', type: 'textarea', value: '', example: '' }
      ],
      subject: function(v){ return '[재료비 구매 요청]' + (v.equip ? (' ' + v.equip) : '') + (v.amount ? (' - ' + v.amount) : ''); },
      lines: function(v, to){ return itemLines(v, to, '확인 후 진행 부탁드리겠습니다.'); }
    },
    repair: {
      label: '🔧 장비수리비 요청',
      defaultTo: ['park_sy'],
      fields: [
        { id: 'intro', label: '요청 문구', type: 'textarea', value: '', example: '글로브박스 장비의 스크롤펌프 교체 수리가 필요 하여, 단장님께 사전 허락을 받고 진행 요청 메일 드립니다.\n이전 요청드린 Tip seal 구매건이 점검결과 베어링수리까지 필요하여 다시 요청드립니다.' },
        { id: 'itemNo', label: '비품번호', value: '', example: '7-2014-0084-1' },
        { id: 'equip', label: '장비명', value: '', example: '1.5Pair Glove Box' },
        { id: 'vendor', label: '업체명', value: '', example: '엠아이베큠(스크롤 펌프 제작사 에이질런트 테크의 독점계약사)' },
        { id: 'amount', label: '금액', value: '', example: '4,620,000원 (VAT 포함)' },
        { id: 'room', label: '호실', value: '86291', example: '86291' },
        { id: 'content', label: '내용', value: '', example: '글로브박스 장비의 터보펌프 작동 불능으로 인한 교체 수리' },
        { id: 'extra', label: '추가 문구 (선택)', type: 'textarea', value: '', example: '견적서, 규격서, 사유서, 독점계약서 첨부 드립니다.' }
      ],
      subject: function(v){ return '[장비수리비 요청]' + (v.equip ? (' ' + v.equip) : '') + (v.amount ? (' - ' + v.amount) : ''); },
      lines: function(v, to){ return itemLines(v, to, ''); }
    },
    custom: {
      label: '✏️ 직접 작성 (자유 양식)',
      defaultTo: [],
      fields: [],
      subject: function(){ return ''; },
      lines: function(_, to){
        return [
          '안녕하세요. ' + (to || '') + ' 선생님.',
          '기술원 ' + SENDER.name + ' 입니다.',
          '',
          '',
          '',
          '감사합니다.',
          SENDER.name + ' 드림'
        ];
      }
    }
  };

  function itemLines(v, to, closing){
    const out = [
      '안녕하세요. ' + to + ' 선생님.',
      '기술원 ' + SENDER.name + ' 입니다.',
      ''
    ];
    String(v.intro || '').split('\n').forEach(function(l){ out.push(l); });
    out.push('');
    out.push('- 비품번호 : ' + v.itemNo);
    out.push('- 장비명 : ' + v.equip);
    out.push('- 업체명 : ' + v.vendor);
    out.push('- 금액 : ' + v.amount);
    out.push('- 호실 : ' + v.room);
    out.push('- 내용 : ' + v.content);
    out.push('');
    if(v.extra && v.extra.trim()){
      v.extra.trim().split('\n').forEach(function(l){ out.push(l); });
      out.push('');
    }
    if(closing){ out.push(closing); out.push(''); }
    out.push('감사합니다.');
    out.push(SENDER.name + ' 드림');
    return out;
  }

  const state = {
    tpl: 'trip',
    toEmails: [],
    cc: [],
    values: {},
    subjectEdited: false,
    bodyEdited: false,
    fieldsOpen: false,
    files: []
  };

  function $id(id){ return document.getElementById(id); }
  function esc(s){
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function allDirectory(){
    return STAFF.map(function(s){ return { id: s.id, name: s.name, email: s.email, duty: s.duty }; }).concat(CC_EXTRA);
  }

  function personLabel(email){
    const d = allDirectory().find(function(x){ return x.email.toLowerCase() === email.toLowerCase(); });
    return d ? d.name + ' <' + d.email + '>' : email;
  }

  function personNameOnly(email){
    const d = allDirectory().find(function(x){ return x.email.toLowerCase() === email.toLowerCase(); });
    return d ? d.name : email.split('@')[0];
  }

  function addEmailTo(list, email){
    email = String(email || '').trim().replace(/[,;]+$/, '');
    if(!email) return false;
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ toast('올바른 이메일 형식이 아닙니다: ' + email); return false; }
    const exists = list.some(function(x){ return x.toLowerCase() === email.toLowerCase(); });
    if(!exists) list.push(email);
    return true;
  }

  function getValues(){
    const t = TEMPLATES[state.tpl];
    const v = {};
    t.fields.forEach(function(f){
      const el = $id('lmf_' + f.id);
      v[f.id] = el ? el.value.trim() : '';
    });
    return v;
  }

  function recipientNames(){
    return state.toEmails.map(personNameOnly).filter(Boolean).join(', ');
  }

  function buildLines(){
    const t = TEMPLATES[state.tpl];
    return t.lines(getValues(), recipientNames() || '○○○');
  }

  function renderRecipients(){
    // 1. 받는사람 칩 렌더링
    const toChips = $id('labMailToChips');
    if(toChips){
      toChips.innerHTML = state.toEmails.map(function(em, i){
        return '<span class="lab-mail-chip">' +
          esc(personLabel(em)) +
          '<button type="button" class="lab-mail-chip-rm" data-torm="' + i + '" aria-label="제거">×</button></span>';
      }).join('');
      toChips.querySelectorAll('button[data-torm]').forEach(function(b){
        b.addEventListener('click', function(){
          state.toEmails.splice(parseInt(b.dataset.torm, 10), 1);
          renderRecipients();
          refresh();
        });
      });
    }

    // 2. 행정원 4명 빠른 선택 버튼
    const box = $id('labMailRecipientContainer');
    if(!box) return;
    box.innerHTML = STAFF.map(function(s){
      const on = state.toEmails.some(function(x){ return x.toLowerCase() === s.email.toLowerCase(); });
      return '<button type="button" class="lab-mail-staff-pill' + (on ? ' is-on' : '') + '" data-email="' + esc(s.email) + '" style="display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border:1px solid ' + (on ? '#2563eb' : '#d1d5db') + ';border-radius:16px;background:' + (on ? '#eff6ff' : '#f9fafb') + ';color:' + (on ? '#1d4ed8' : '#374151') + ';font-size:12px;cursor:pointer;">' +
        '<span style="font-weight:700;">' + (on ? '✓ ' : '+ ') + esc(s.name) + '</span>' +
        '<span class="staff-duty">(' + esc(s.duty) + ')</span>' +
      '</button>';
    }).join('');
    box.querySelectorAll('.lab-mail-staff-pill').forEach(function(btn){
      btn.addEventListener('click', function(){
        const em = btn.dataset.email;
        const idx = state.toEmails.findIndex(function(x){ return x.toLowerCase() === em.toLowerCase(); });
        if(idx >= 0) state.toEmails.splice(idx, 1);
        else state.toEmails.push(em);
        renderRecipients();
        refresh();
      });
    });
    renderSuggest('inputLabMailToSearch', 'labMailToSuggest', state.toEmails, function(){
      renderRecipients();
      refresh();
    });
  }

  function renderCc(){
    const chips = $id('labMailCcChips');
    if(chips){
      chips.innerHTML = state.cc.map(function(em, i){
        return '<span class="lab-mail-chip">' +
          esc(personLabel(em)) +
          '<button type="button" class="lab-mail-chip-rm" data-ccrm="' + i + '" aria-label="제거">×</button></span>';
      }).join('');
      chips.querySelectorAll('button[data-ccrm]').forEach(function(b){
        b.addEventListener('click', function(){
          state.cc.splice(parseInt(b.dataset.ccrm, 10), 1);
          renderCc();
        });
      });
    }
    renderSuggest('inputLabMailCc', 'labMailCcSuggest', state.cc, renderCc);
  }

  function renderSuggest(inputId, boxId, targetList, onUpdate){
    const box = $id(boxId);
    const input = $id(inputId);
    if(!box || !input) return;
    const q = input.value.trim().toLowerCase();
    if(!q){ box.style.display = 'none'; box.innerHTML = ''; return; }
    const hits = allDirectory().filter(function(d){
      if(targetList.some(function(x){ return x.toLowerCase() === d.email.toLowerCase(); })) return false;
      return d.name.toLowerCase().indexOf(q) >= 0 || d.email.toLowerCase().indexOf(q) >= 0 || (d.duty && d.duty.toLowerCase().indexOf(q) >= 0);
    });
    if(!hits.length){ box.style.display = 'none'; box.innerHTML = ''; return; }
    box.style.display = 'block';
    box.innerHTML = hits.map(function(d){
      return '<div class="lab-suggest-opt lab-mail-suggest-opt" data-email="' + esc(d.email) + '">' +
        '<b>' + esc(d.name) + '</b> <span class="lab-mail-suggest-sub">&lt;' + esc(d.email) + '&gt;' + (d.duty ? ' · ' + esc(d.duty) : '') + '</span></div>';
    }).join('');
    box.querySelectorAll('.lab-suggest-opt').forEach(function(o){
      o.addEventListener('mousedown', function(ev){
        ev.preventDefault();
        addEmailTo(targetList, o.dataset.email);
        input.value = '';
        onUpdate();
        input.focus();
      });
    });
  }

  function renderFields(){
    const t = TEMPLATES[state.tpl];
    const wrap = $id('labMailDynamicFieldsWrap');
    const toggleBtn = $id('btnToggleMailFields');
    const box = $id('labMailDynamicFields');
    if(!box) return;
    if(!t.fields.length){
      if(wrap) wrap.style.display = 'none';
      if(toggleBtn) toggleBtn.style.display = 'none';
      return;
    }
    if(toggleBtn){
      toggleBtn.style.display = 'inline-block';
      toggleBtn.textContent = state.fieldsOpen ? '⚡ 양식 항목 입력창 접기' : '⚡ 양식 항목 입력창 펼치기';
    }
    if(wrap) wrap.style.display = state.fieldsOpen ? 'block' : 'none';

    const saved = state.values[state.tpl] || {};
    box.innerHTML = t.fields.map(function(f){
      const val = saved[f.id] !== undefined ? saved[f.id] : (typeof f.value === 'function' ? f.value() : f.value);
      const ph = f.example ? ('예: ' + (typeof f.example === 'function' ? f.example() : f.example)) : '';
      const input = f.type === 'textarea'
        ? '<textarea id="lmf_' + f.id + '" rows="2" placeholder="' + esc(ph) + '" class="lab-mail-field-ctrl" style="line-height:1.45;">' + esc(val) + '</textarea>'
        : '<input id="lmf_' + f.id + '" type="text" value="' + esc(val) + '" placeholder="' + esc(ph) + '" class="lab-mail-field-ctrl" style="height:32px;">';
      const span = f.type === 'textarea' ? 'grid-column:1 / -1;' : '';
      return '<div style="' + span + '"><label for="lmf_' + f.id + '" class="lab-mail-field-label">' + esc(f.label) + '</label>' + input + '</div>';
    }).join('') +
    '<div style="grid-column:1 / -1;display:flex;gap:8px;justify-content:flex-end;margin-top:4px;">' +
      '<button type="button" id="btnFillMailExample" class="btn btn-sm" style="font-size:11.5px;padding:4px 10px;">📋 예시 문구 채우기</button>' +
      '<button type="button" id="btnClearMailFields" class="btn btn-sm" style="font-size:11.5px;padding:4px 10px;">🧹 입력 비우기</button>' +
    '</div>';
    const fillBtn = $id('btnFillMailExample');
    if(fillBtn){
      fillBtn.addEventListener('click', function(){
        const ex = {};
        t.fields.forEach(function(f){
          const ev = f.example !== undefined ? (typeof f.example === 'function' ? f.example() : f.example) : (typeof f.value === 'function' ? f.value() : f.value);
          ex[f.id] = ev;
          const inp = $id('lmf_' + f.id);
          if(inp) inp.value = ev;
        });
        state.values[state.tpl] = ex;
        state.bodyEdited = false;
        state.subjectEdited = false;
        refresh();
      });
    }
    const clrBtn = $id('btnClearMailFields');
    if(clrBtn){
      clrBtn.addEventListener('click', function(){
        const emptyVals = {};
        t.fields.forEach(function(f){
          const defVal = (f.id === 'room') ? '86291' : '';
          emptyVals[f.id] = defVal;
          const inp = $id('lmf_' + f.id);
          if(inp) inp.value = defVal;
        });
        state.values[state.tpl] = emptyVals;
        state.bodyEdited = false;
        state.subjectEdited = false;
        refresh();
      });
    }
    box.querySelectorAll('input,textarea').forEach(function(el){
      el.addEventListener('input', function(){
        state.values[state.tpl] = getValues();
        state.bodyEdited = false;
        state.subjectEdited = false;
        refresh();
      });
    });
    state.values[state.tpl] = getValues();
  }

  function refresh(){
    const t = TEMPLATES[state.tpl];
    const subj = $id('inputLabMailSubject');
    const imp = $id('chkLabMailImportant');
    if(subj && !state.subjectEdited){
      const baseSubj = t.subject(getValues());
      subj.value = (imp && imp.checked ? '[중요] ' : '') + baseSubj;
    }
    const ed = $id('labMailEditableBody');
    if(ed && !state.bodyEdited){
      ed.textContent = buildLines().join('\n');
    }
  }

  function renderFiles(){
    const list = $id('labMailFileList');
    if(!list) return;
    list.innerHTML = state.files.map(function(f, i){
      return '<span style="display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border:1px solid #d1d5db;background:#ffffff;border-radius:12px;font-size:11.5px;color:#111827;">📎 ' + esc(f.name) + ' (' + Math.round(f.size / 1024) + 'KB) <button type="button" data-rm="' + i + '" style="border:none;background:none;color:#ef4444;cursor:pointer;font-weight:700;">×</button></span>';
    }).join('');
    list.querySelectorAll('button[data-rm]').forEach(function(b){
      b.addEventListener('click', function(){ state.files.splice(parseInt(b.dataset.rm, 10), 1); renderFiles(); });
    });
  }

  function selectTemplate(key){
    state.tpl = key;
    state.toEmails = TEMPLATES[key].defaultTo.map(function(id){
      const s = STAFF.find(function(x){ return x.id === id; });
      return s ? s.email : '';
    }).filter(Boolean);
    state.subjectEdited = false;
    state.bodyEdited = false;
    renderRecipients();
    renderFields();
    refresh();
  }

  window.openLabMailModal = function(){
    const modal = $id('modalLabMailBackdrop');
    if(!modal) return;
    const sel = $id('selectLabMailTemplate');
    if(sel){
      sel.innerHTML = Object.keys(TEMPLATES).map(function(k){ return '<option value="' + k + '">' + esc(TEMPLATES[k].label) + '</option>'; }).join('');
      sel.value = state.tpl;
    }
    if(!state.toEmails.length){
      state.toEmails = TEMPLATES[state.tpl].defaultTo.map(function(id){
        const s = STAFF.find(function(x){ return x.id === id; });
        return s ? s.email : '';
      }).filter(Boolean);
    }
    renderRecipients();
    renderCc();
    renderFields();
    refresh();
    const st = $id('labMailStatusMsg');
    if(st) st.classList.add('hidden');
    modal.classList.add('open');
    modal.style.display = 'flex';
    document.body.classList.add('modal-open');
  };

  window.closeLabMailModal = function(){
    const modal = $id('modalLabMailBackdrop');
    if(modal){ modal.classList.remove('open'); modal.style.display = 'none'; }
    document.body.classList.remove('modal-open');
  };

  function readFile(file){
    return new Promise(function(resolve, reject){
      const r = new FileReader();
      r.onload = function(){ resolve({ filename: file.name, content: String(r.result).split(',')[1], encoding: 'base64' }); };
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  }

  async function handleSubmit(e){
    e.preventDefault();
    const toIn = $id('inputLabMailToSearch');
    if(toIn && toIn.value.trim()){ if(!addEmailTo(state.toEmails, toIn.value)) return; toIn.value = ''; renderRecipients(); }
    const ccIn = $id('inputLabMailCc');
    if(ccIn && ccIn.value.trim()){ if(!addEmailTo(state.cc, ccIn.value)) return; ccIn.value = ''; renderCc(); }

    if(!state.toEmails.length){ toast('받는사람을 1명 이상 선택해주세요.'); return; }
    const subject = ($id('inputLabMailSubject').value || '').trim();
    if(!subject){ toast('메일 제목을 입력해주세요.'); return; }

    const ed = $id('labMailEditableBody');
    const bodyText = (ed ? ed.innerText : buildLines().join('\n')).trim();
    const fullText = bodyText + '\n\n' + SIGNATURE_TEXT;
    const bodyHtml = ed ? ed.innerHTML : esc(bodyText);
    const fullHtml =
      '<div style="font-family:\'Malgun Gothic\',\'맑은 고딕\',sans-serif;font-size:14px;line-height:1.75;color:#111827;white-space:pre-wrap;">' +
        bodyHtml +
      '</div>' + SIGNATURE_HTML;

    const toEmails = state.toEmails.slice();
    const cc = state.cc.slice();

    if(!confirm('다음 메일을 발송할까요?\n\n받는사람: ' + toEmails.join(', ') + (cc.length ? '\n참조: ' + cc.join(', ') : '') + '\n제목: ' + subject)) return;

    const btn = $id('btnSubmitLabMail');
    const btnText = $id('labMailBtnText');
    const st = $id('labMailStatusMsg');
    const show = function(bg, color, border, msg){
      if(!st) return;
      st.className = '';
      st.style.background = bg; st.style.color = color; st.style.borderBottom = '1px solid ' + border;
      st.textContent = msg;
    };
    if(btn) btn.disabled = true;
    if(btnText) btnText.textContent = '발송 중...';
    show('#eff6ff', '#1d4ed8', '#bfdbfe', '⏳ 메일 발송 중입니다...');

    try {
      let accessToken = (typeof session !== 'undefined' && session && session.access_token) ? session.access_token : '';
      if(!accessToken && typeof db !== 'undefined' && db && db.auth){
        const { data: sd } = await db.auth.getSession();
        if(sd && sd.session && sd.session.access_token){
          session = sd.session;
          accessToken = sd.session.access_token;
        }
      }
      if(!accessToken){
        throw new Error('관리자 인증 세션이 만료되었습니다. 다시 로그인 후 메일을 발송해주세요.');
      }
      const attachments = await Promise.all(state.files.map(readFile));
      const res = await fetch('/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + accessToken
        },
        body: JSON.stringify({
          to: toEmails, cc: cc, subject: subject, text: fullText,
          html: fullHtml, senderName: SENDER.name, attachments: attachments
        })
      });
      let data = {};
      try { data = await res.json(); } catch(_){}
      if(!res.ok || !data.success) throw new Error(data.error || ('서버 오류 (' + res.status + ')'));
      show('#f0fdf4', '#15803d', '#bbf7d0', '✅ 발송 완료: ' + toEmails.join(', '));
      toast('✅ 메일이 발송되었습니다.');
    } catch(err){
      console.error('Mail Send Error:', err);
      show('#fef2f2', '#b91c1c', '#fecaca', '❌ 메일 발송 실패: ' + err.message);
      toast('메일 발송 실패: ' + err.message);
    } finally {
      if(btn) btn.disabled = false;
      if(btnText) btnText.textContent = '보내기';
    }
  }

  function bindAutoInput(inputId, suggestId, targetList, onUpdate){
    const input = $id(inputId);
    if(!input) return;
    input.addEventListener('input', function(){ renderSuggest(inputId, suggestId, targetList, onUpdate); });
    input.addEventListener('blur', function(){ setTimeout(function(){ const b = $id(suggestId); if(b) b.style.display = 'none'; }, 150); });
    input.addEventListener('keydown', function(e){
      if(e.key === 'Enter' || e.key === ','){
        e.preventDefault();
        const first = document.querySelector('#' + suggestId + ' .lab-suggest-opt');
        const q = input.value.trim();
        if(!q) return;
        if(first && q.indexOf('@') < 0) addEmailTo(targetList, first.dataset.email);
        else addEmailTo(targetList, q);
        input.value = '';
        onUpdate();
      } else if(e.key === 'Backspace' && !input.value && targetList.length){
        targetList.pop();
        onUpdate();
      }
    });
  }

  function bind(){
    const nav = $id('btnNavOpenLabMail');
    if(nav) nav.addEventListener('click', function(e){
      e.preventDefault();
      openLabMailModal();
      if(typeof closeMobileDrawer === 'function') closeMobileDrawer();
    });
    const mobMail = $id('btnMobileDrawerLabMail');
    if(mobMail) mobMail.addEventListener('click', function(e){
      e.preventDefault();
      openLabMailModal();
      if(typeof closeMobileDrawer === 'function') closeMobileDrawer();
    });
    const top = $id('btnTopOpenLabMail');
    if(top) top.addEventListener('click', function(e){ e.preventDefault(); openLabMailModal(); });
    const close = $id('btnCloseLabMail');
    if(close) close.addEventListener('click', function(e){ e.preventDefault(); closeLabMailModal(); });

    const sel = $id('selectLabMailTemplate');
    if(sel) sel.addEventListener('change', function(){ selectTemplate(sel.value); });

    const toggleBtn = $id('btnToggleMailFields');
    if(toggleBtn) toggleBtn.addEventListener('click', function(){
      state.fieldsOpen = !state.fieldsOpen;
      renderFields();
    });

    bindAutoInput('inputLabMailToSearch', 'labMailToSuggest', state.toEmails, function(){ renderRecipients(); refresh(); });
    bindAutoInput('inputLabMailCc', 'labMailCcSuggest', state.cc, renderCc);

    const subj = $id('inputLabMailSubject');
    if(subj) subj.addEventListener('input', function(){ state.subjectEdited = true; });

    const imp = $id('chkLabMailImportant');
    if(imp) imp.addEventListener('change', function(){
      if(!subj) return;
      if(imp.checked && !subj.value.startsWith('[중요] ')) subj.value = '[중요] ' + subj.value;
      else if(!imp.checked && subj.value.startsWith('[중요] ')) subj.value = subj.value.slice(5);
    });

    const ed = $id('labMailEditableBody');
    if(ed) ed.addEventListener('input', function(){ state.bodyEdited = true; });

    document.querySelectorAll('#modalLabMailBackdrop button[data-cmd]').forEach(function(b){
      b.addEventListener('click', function(){
        document.execCommand(b.dataset.cmd, false, null);
        if(ed) ed.focus();
      });
    });

    const inlineImg = $id('inputLabMailInlineImg');
    if(inlineImg) inlineImg.addEventListener('change', function(){
      const edEl = $id('labMailEditableBody');
      if(!edEl) return;
      Array.prototype.forEach.call(inlineImg.files, function(f){
        if(!f.type.startsWith('image/')) return;
        const r = new FileReader();
        r.onload = function(){
          const img = document.createElement('img');
          img.src = r.result;
          img.alt = f.name;
          img.style.maxWidth = '100%';
          img.style.height = 'auto';
          img.style.borderRadius = '6px';
          img.style.margin = '8px 0';
          img.style.display = 'block';
          edEl.appendChild(img);
          state.bodyEdited = true;
        };
        r.readAsDataURL(f);
      });
      inlineImg.value = '';
    });

    const file = $id('inputLabMailFiles');
    if(file) file.addEventListener('change', function(){
      Array.prototype.forEach.call(file.files, function(f){ state.files.push(f); });
      file.value = '';
      const total = state.files.reduce(function(a, f){ return a + f.size; }, 0);
      if(total > 3 * 1024 * 1024){
        toast('첨부 용량은 합계 3MB 이하만 가능합니다.');
        state.files.length = 0;
      }
      renderFiles();
    });

    const form = $id('formLabMail');
    if(form) form.addEventListener('submit', handleSubmit);
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();
})();

