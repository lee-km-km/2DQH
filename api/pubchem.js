const PICTOGRAM_META = {
  Explosive: { code: 'GHS01', icon: '💥', label: '폭발성' },
  Flammable: { code: 'GHS02', icon: '🔥', label: '인화성' },
  Oxidizing: { code: 'GHS03', icon: '⭕', label: '산화성' },
  Oxidizer: { code: 'GHS03', icon: '⭕', label: '산화성' },
  'Compressed Gas': { code: 'GHS04', icon: '🧪', label: '고압가스' },
  Corrosive: { code: 'GHS05', icon: '🧪', label: '부식성' },
  'Acute Toxic': { code: 'GHS06', icon: '☠️', label: '급성독성' },
  Irritant: { code: 'GHS07', icon: '⚠️', label: '경고/자극성' },
  'Health Hazard': { code: 'GHS08', icon: '⚕️', label: '건강유해성' },
  'Environmental Hazard': { code: 'GHS09', icon: '🐟', label: '환경유해성' }
};

function collectGhsInfo(sections, out) {
  if (!Array.isArray(sections)) return;
  for (const sec of sections) {
    if (Array.isArray(sec.Information)) {
      for (const info of sec.Information) {
        const name = info.Name || '';
        const swm = (info.Value && Array.isArray(info.Value.StringWithMarkup)) ? info.Value.StringWithMarkup : [];
        if (name === 'Signal') {
          for (const item of swm) {
            const s = String(item.String || '').trim();
            if (s) out.signals.add(s);
          }
        } else if (name === 'Pictogram(s)') {
          for (const item of swm) {
            for (const mk of (item.Markup || [])) {
              const extra = String(mk.Extra || '').trim();
              if (extra) out.pictograms.add(extra);
            }
          }
        } else if (name === 'GHS Hazard Statements') {
          for (const item of swm) {
            const raw = String(item.String || '').trim();
            const m = raw.match(/^(H\d{3}[A-Za-z0-9+]*)(?:\s*\([^)]*\))?\s*:\s*(.+)$/);
            if (m && !out.hMap.has(m[1])) {
              out.hMap.set(m[1], m[2].replace(/\s*\[[^\]]+\]\s*$/, '').trim());
            }
          }
        } else if (name === 'Precautionary Statement Codes') {
          for (const item of swm) {
            const raw = String(item.String || '');
            const codes = raw.match(/P\d{3}(?:\+P\d{3})*/g) || [];
            for (const c of codes) out.pCodes.add(c);
          }
        }
      }
    }
    if (Array.isArray(sec.Section)) {
      collectGhsInfo(sec.Section, out);
    }
  }
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');

  const rawQ = String((req.query && (req.query.q || req.query.cas)) || '').trim();
  if (!rawQ) {
    return res.status(400).json({ success: false, error: 'CAS 번호 또는 영문 물질명(q)을 입력하세요.' });
  }

  try {
    const propUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(rawQ)}/property/MolecularFormula,MolecularWeight,IUPACName,ConnectivitySMILES/JSON`;
    const propRes = await fetch(propUrl, {
      headers: { 'User-Agent': '2DQH-Lab-Portal/1.0' },
      signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined
    });
    if (!propRes.ok) {
      return res.status(200).json({ success: false, error: `PubChem에서 "${rawQ}" 결과를 찾지 못했습니다 (HTTP ${propRes.status}).` });
    }
    const propJson = await propRes.json();
    const props = propJson && propJson.PropertyTable && Array.isArray(propJson.PropertyTable.Properties)
      ? propJson.PropertyTable.Properties[0]
      : null;
    if (!props || !props.CID) {
      return res.status(200).json({ success: false, error: 'PubChem 화합물 속성 정보가 없습니다.' });
    }

    const cid = props.CID;
    const ghsState = {
      signals: new Set(),
      pictograms: new Set(),
      hMap: new Map(),
      pCodes: new Set()
    };
    let recordTitle = '';

    try {
      const viewUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug_view/data/compound/${cid}/JSON?heading=GHS+Classification`;
      const viewRes = await fetch(viewUrl, {
        headers: { 'User-Agent': '2DQH-Lab-Portal/1.0' },
        signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined
      });
      if (viewRes.ok) {
        const viewJson = await viewRes.json();
        recordTitle = (viewJson && viewJson.Record && viewJson.Record.RecordTitle) ? String(viewJson.Record.RecordTitle) : '';
        collectGhsInfo(viewJson && viewJson.Record && viewJson.Record.Section, ghsState);
      }
    } catch (_) {}

    const hasDanger = ghsState.signals.has('Danger');
    const hasWarning = ghsState.signals.has('Warning');
    const signalWord = hasDanger ? '위험 (Danger)' : (hasWarning ? '주의 (Warning)' : '일반 / 분류 정보 없음');
    const signalClass = hasDanger ? 'danger' : (hasWarning ? 'warning' : 'safe');

    const pictograms = Array.from(ghsState.pictograms)
      .map(key => PICTOGRAM_META[key] || { code: 'GHS', icon: '⚠️', label: key })
      .filter((item, idx, arr) => arr.findIndex(x => x.code === item.code) === idx);

    const hCodes = Array.from(ghsState.hMap.entries())
      .slice(0, 12)
      .map(([code, desc]) => ({ code, desc }));

    const pCodes = Array.from(ghsState.pCodes).slice(0, 12);

    const hKeySet = new Set(Array.from(ghsState.hMap.keys()));
    const isCarcinogenHint = Array.from(hKeySet).some(c => /^H350/.test(c));
    const isMutagenHint = Array.from(hKeySet).some(c => /^H340/.test(c));
    const isReprotoxicHint = Array.from(hKeySet).some(c => /^H360/.test(c));

    let hazardSuggestion = 'safe';
    if (ghsState.pictograms.has('Acute Toxic') || ghsState.pictograms.has('Corrosive') || isCarcinogenHint || isMutagenHint || isReprotoxicHint) {
      hazardSuggestion = 'D';
    } else if (ghsState.pictograms.has('Flammable') || ghsState.pictograms.has('Oxidizer') || ghsState.pictograms.has('Oxidizing')) {
      hazardSuggestion = 'F';
    } else if (ghsState.pictograms.has('Health Hazard') || hasDanger || hasWarning) {
      hazardSuggestion = 'D';
    }

    return res.status(200).json({
      success: true,
      query: rawQ,
      cid,
      title: recordTitle || props.IUPACName || rawQ,
      formula: props.MolecularFormula || '',
      molWeight: props.MolecularWeight ? `${props.MolecularWeight} g/mol` : '',
      iupacName: props.IUPACName || '',
      smiles: props.ConnectivitySMILES || props.CanonicalSMILES || '',
      imageUrl: `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cid}/PNG?image_size=220x220`,
      pubchemUrl: `https://pubchem.ncbi.nlm.nih.gov/compound/${cid}`,
      signalWord,
      signalClass,
      pictograms,
      hCodes,
      pCodes,
      hazardSuggestion,
      isCarcinogenHint,
      isMutagenHint,
      isReprotoxicHint
    });
  } catch (err) {
    return res.status(200).json({ success: false, error: err && err.message ? err.message : 'PubChem 조회 오류' });
  }
};
