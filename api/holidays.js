// Curated Korean public holidays fallback (Nager.Date KR 2025-2027) in case external fetch is unavailable
const FALLBACK_KR_HOLIDAYS = {
  '2025': [
    { date: '2025-01-01', localName: '새해', name: "New Year's Day" },
    { date: '2025-01-28', localName: '설날 연휴', name: 'Lunar New Year' },
    { date: '2025-01-29', localName: '설날', name: 'Lunar New Year' },
    { date: '2025-01-30', localName: '설날 연휴', name: 'Lunar New Year' },
    { date: '2025-03-01', localName: '삼일절', name: 'Independence Movement Day' },
    { date: '2025-03-03', localName: '대체공휴일(삼일절)', name: 'Alternative Holiday' },
    { date: '2025-05-05', localName: '어린이날·부처님오신날', name: "Children's Day & Buddha's Birthday" },
    { date: '2025-05-06', localName: '대체공휴일', name: 'Alternative Holiday' },
    { date: '2025-06-06', localName: '현충일', name: 'Memorial Day' },
    { date: '2025-08-15', localName: '광복절', name: 'Liberation Day' },
    { date: '2025-10-03', localName: '개천절', name: 'National Foundation Day' },
    { date: '2025-10-05', localName: '추석 연휴', name: 'Chuseok' },
    { date: '2025-10-06', localName: '추석', name: 'Chuseok' },
    { date: '2025-10-07', localName: '추석 연휴', name: 'Chuseok' },
    { date: '2025-10-08', localName: '대체공휴일(추석)', name: 'Alternative Holiday' },
    { date: '2025-10-09', localName: '한글날', name: 'Hangul Day' },
    { date: '2025-12-25', localName: '크리스마스', name: 'Christmas Day' }
  ],
  '2026': [
    { date: '2026-01-01', localName: '새해', name: "New Year's Day" },
    { date: '2026-02-16', localName: '설날 연휴', name: 'Lunar New Year' },
    { date: '2026-02-17', localName: '설날', name: 'Lunar New Year' },
    { date: '2026-02-18', localName: '설날 연휴', name: 'Lunar New Year' },
    { date: '2026-03-01', localName: '삼일절', name: 'Independence Movement Day' },
    { date: '2026-03-02', localName: '대체공휴일(삼일절)', name: 'Alternative Holiday' },
    { date: '2026-05-05', localName: '어린이날', name: "Children's Day" },
    { date: '2026-05-24', localName: '부처님오신날', name: "Buddha's Birthday" },
    { date: '2026-05-25', localName: '대체공휴일(부처님오신날)', name: 'Alternative Holiday' },
    { date: '2026-06-03', localName: '전국동시지방선거', name: 'Local Election Day' },
    { date: '2026-06-06', localName: '현충일', name: 'Memorial Day' },
    { date: '2026-08-15', localName: '광복절', name: 'Liberation Day' },
    { date: '2026-08-17', localName: '대체공휴일(광복절)', name: 'Alternative Holiday' },
    { date: '2026-09-24', localName: '추석 연휴', name: 'Chuseok' },
    { date: '2026-09-25', localName: '추석', name: 'Chuseok' },
    { date: '2026-09-26', localName: '추석 연휴', name: 'Chuseok' },
    { date: '2026-10-03', localName: '개천절', name: 'National Foundation Day' },
    { date: '2026-10-05', localName: '대체공휴일(개천절)', name: 'Alternative Holiday' },
    { date: '2026-10-09', localName: '한글날', name: 'Hangul Day' },
    { date: '2026-12-25', localName: '크리스마스', name: 'Christmas Day' }
  ]
};

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');

  const rawYear = (req.query && req.query.year) ? String(req.query.year).trim() : String(new Date().getFullYear());
  const year = /^\d{4}$/.test(rawYear) ? rawYear : String(new Date().getFullYear());

  let list = [];
  let source = 'nager.date';
  try {
    const url = `https://date.nager.at/api/v3/PublicHolidays/${year}/KR`;
    const r = await fetch(url, {
      headers: { 'User-Agent': '2DQH-Lab-Portal/1.0' },
      signal: AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined
    });
    if (r.ok) {
      const json = await r.json();
      if (Array.isArray(json) && json.length) {
        list = json.map(h => ({
          date: String(h.date || '').slice(0, 10),
          localName: String(h.localName || h.name || '공휴일'),
          name: String(h.name || h.localName || 'Public Holiday')
        })).filter(h => /^\d{4}-\d{2}-\d{2}$/.test(h.date));
      }
    }
  } catch (_) {}

  if (!list.length) {
    source = 'fallback';
    list = FALLBACK_KR_HOLIDAYS[year] || [];
  }

  const map = {};
  for (const h of list) {
    map[h.date] = h.localName;
  }

  return res.status(200).json({
    success: true,
    year,
    source,
    holidays: list,
    map
  });
};
