function decodeHtmlEntities(s) {
  return String(s || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ');
}

function stripTags(s) {
  return decodeHtmlEntities(String(s || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

async function fetchText(url, timeoutMs = 10000) {
  try {
    const r = await fetch(url, {
      headers: { 'User-Agent': '2DQH-Lab-Sync/1.0' },
      signal: AbortSignal.timeout ? AbortSignal.timeout(timeoutMs) : undefined
    });
    if (!r.ok) return '';
    return await r.text();
  } catch (_) {
    return '';
  }
}

function parseSessEquipments(html) {
  const list = [];
  const itemRe = /<li[^>]*>[\s\S]*?<a[^>]*href="([^"]*result\.do\?equipId=(\d+)[^"]*)"[\s\S]*?<\/li>/gi;
  let m;
  while ((m = itemRe.exec(html)) !== null) {
    const block = m[0];
    const equipId = m[2];
    const imgM = block.match(/<img[^>]*src="([^"]+)"/i);
    const titleM = block.match(/<a[^>]*class="title"[^>]*>([\s\S]*?)<\/a>/i);
    const placeM = block.match(/<span[^>]*class="place"[^>]*>([\s\S]*?)<\/span>/i);
    const rawImg = imgM ? imgM[1] : '';
    const isJunkIcon = /top_ico|sns|facebook|twitter|logo|icon|btn_/i.test(rawImg);
    const imgUrl = (rawImg && !isJunkIcon) ? (rawImg.startsWith('http') ? rawImg : 'https://sess.skku.edu' + (rawImg.startsWith('/') ? '' : '/') + rawImg) : '';
    const title = titleM ? stripTags(titleM[1]) : '';
    const place = placeM ? stripTags(placeM[1]) : '';
    if (title) {
      list.push({
        sessEquipId: equipId,
        name: title,
        location: place,
        image: imgUrl,
        url: 'https://sess.skku.edu/sess/reserve/result.do?equipId=' + equipId
      });
    }
  }
  return list;
}

function parseSessBoard(html, basePath) {
  const rows = [];
  const seenHref = new Set();
  // Support both table-based boards (seminar.do -> <tr>) and list/thumb boards (notice.do, data.do -> <li> / <div>)
  const blockRe = /<(tr|li)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  const pushFromBlock = (block) => {
    const aRe = /<a[^>]*href="([^"]*mode=view[^"]*)"[^>]*>([\s\S]*?)<\/a>/gi;
    let am;
    while ((am = aRe.exec(block)) !== null) {
      const title = stripTags(am[2]);
      if (!title) continue; // skip thumbnail image-only anchors
      const rawHref = decodeHtmlEntities(am[1]);
      const href = rawHref.startsWith('http') ? rawHref : 'https://sess.skku.edu' + basePath + rawHref;
      if (seenHref.has(href)) continue;
      seenHref.add(href);
      const dateM = block.match(/\b(20\d{2}[-.]\d{2}[-.]\d{2})\b/);
      rows.push({
        title,
        url: href,
        date: dateM ? dateM[1].replace(/\./g, '-') : ''
      });
      return true;
    }
    return false;
  };

  let m;
  while ((m = blockRe.exec(html)) !== null) {
    if (pushFromBlock(m[0]) && rows.length >= 6) break;
  }
  if (rows.length === 0) {
    const fallbackRe = /<a[^>]*href="([^"]*mode=view[^"]*)"[^>]*>([\s\S]*?)<\/a>/gi;
    let fm;
    while ((fm = fallbackRe.exec(html)) !== null) {
      const title = stripTags(fm[2]);
      if (!title) continue;
      const rawHref = decodeHtmlEntities(fm[1]);
      const href = rawHref.startsWith('http') ? rawHref : 'https://sess.skku.edu' + basePath + rawHref;
      if (seenHref.has(href)) continue;
      seenHref.add(href);
      rows.push({ title, url: href, date: '' });
      if (rows.length >= 6) break;
    }
  }
  return rows;
}

function extractDlField(html, labelKeyword) {
  const dlRe = /<dl[^>]*>[\s\S]*?<dt[^>]*>([\s\S]*?)<\/dt>[\s\S]*?<dd[^>]*>([\s\S]*?)<\/dd>[\s\S]*?<\/dl>/gi;
  let m;
  while ((m = dlRe.exec(html)) !== null) {
    const dt = stripTags(m[1]);
    if (dt.includes(labelKeyword)) {
      return stripTags(m[2]);
    }
  }
  return '';
}

function parseFeeNumber(raw) {
  const n = Number(String(raw || '').replace(/[^0-9]/g, ''));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function parseSessResultDetail(html, equipId) {
  if (!html) return null;
  const titleM = html.match(/<div[^>]*class="[^"]*board-view-title-wrap[^"]*"[^>]*>[\s\S]*?<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/i);
  const title = titleM ? stripTags(titleM[1]) : '';
  const model = extractDlField(html, '모델명');
  const location = extractDlField(html, '설치장소');
  const contact = extractDlField(html, '연락처');
  const zeusCategory = extractDlField(html, '분류체계');

  const imgMatches = Array.from(html.matchAll(/<img[^>]*src="([^"]+)"/gi)).map(x => x[1]);
  const validImg = imgMatches.find(src => !/top_ico|sns|facebook|twitter|logo|icon|btn_|dot|bul_/i.test(src) && /(sess|_attach|upload|equip|board)/i.test(src));
  const image = validImg
    ? (validImg.startsWith('http') ? validImg : 'https://sess.skku.edu' + (validImg.startsWith('/') ? '' : '/') + validImg)
    : '';

  const feeRows = [];
  const tblRe = /<table[\s\S]*?<\/table>/gi;
  let tm;
  while ((tm = tblRe.exec(html)) !== null) {
    if (!tm[0].includes('교내요금')) continue;
    const trRe = /<tr[^>]*>[\s\S]*?<\/tr>/gi;
    let rm;
    while ((rm = trRe.exec(tm[0])) !== null) {
      if (/<th\b/i.test(rm[0])) continue;
      const tds = Array.from(rm[0].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)).map(x => stripTags(x[1]));
      if (tds.length >= 3) {
        const campusFee = parseFeeNumber(tds[1]);
        const externalFee = parseFeeNumber(tds[2]);
        if (campusFee > 0 || externalFee > 0) {
          feeRows.push({
            item: tds[0],
            campusFee,
            externalFee,
            isSampleUnit: /시료|sample|회|건/i.test(tds[0]) && !/hour|시간/i.test(tds[0])
          });
        }
      }
    }
  }

  // Prefer hourly fee row when present (e.g. Raman has both sample & hour rows); else fallback to per-sample row
  const hourlyRow = feeRows.find(r => !r.isSampleUnit) || null;
  const sampleRow = feeRows.find(r => r.isSampleUnit) || null;
  const primary = hourlyRow || sampleRow || null;

  return {
    equipId: String(equipId),
    url: 'https://sess.skku.edu/sess/reserve/result.do?equipId=' + encodeURIComponent(String(equipId)),
    title,
    model,
    location,
    contact,
    zeusCategory,
    image,
    feeRows,
    hourlyCampus: hourlyRow ? hourlyRow.campusFee : 0,
    hourlyExternal: hourlyRow ? hourlyRow.externalFee : 0,
    sampleCampus: sampleRow ? sampleRow.campusFee : 0,
    sampleExternal: sampleRow ? sampleRow.externalFee : 0,
    rateUnit: hourlyRow ? 'hour' : (sampleRow ? 'sample' : ''),
    primaryItem: primary ? primary.item : ''
  };
}

const handler = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  try {
    const [pBase, pXrd, pTem, pUv, pFtir, noticeHtml, semHtml, dataHtml] = await Promise.all([
      fetchText('https://sess.skku.edu/sess/reserve/search.do?code1=place&code2=610'),
      fetchText('https://sess.skku.edu/sess/reserve/search.do?code1=place&code2=610&srSearchVal=HRXRD'),
      fetchText('https://sess.skku.edu/sess/reserve/search.do?code1=place&code2=610&srSearchVal=TEM'),
      fetchText('https://sess.skku.edu/sess/reserve/search.do?code1=place&code2=610&srSearchVal=UV'),
      fetchText('https://sess.skku.edu/sess/reserve/search.do?code1=place&code2=610&srSearchVal=FT-IR'),
      fetchText('https://sess.skku.edu/sess/community/notice.do'),
      fetchText('https://sess.skku.edu/sess/education/seminar.do'),
      fetchText('https://sess.skku.edu/sess/community/data.do')
    ]);

    const seen = new Set();
    const equipments = [];
    for (const html of [pBase, pXrd, pTem, pUv, pFtir]) {
      for (const item of parseSessEquipments(html)) {
        if (seen.has(item.sessEquipId)) continue;
        seen.add(item.sessEquipId);
        equipments.push(item);
      }
    }

    const notices = parseSessBoard(noticeHtml, '/sess/community/notice.do');
    const seminars = parseSessBoard(semHtml, '/sess/education/seminar.do');
    const dataDocs = parseSessBoard(dataHtml, '/sess/community/data.do');

    return res.status(200).json({
      success: true,
      equipments,
      notices,
      seminars,
      dataDocs
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || String(err), equipments: [], notices: [], seminars: [], dataDocs: [] });
  }
};

module.exports = handler;
module.exports.fetchText = fetchText;
module.exports.parseSessEquipments = parseSessEquipments;
module.exports.parseSessBoard = parseSessBoard;
module.exports.parseSessResultDetail = parseSessResultDetail;
