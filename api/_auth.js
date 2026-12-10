const SUPABASE_URL = process.env.SUPABASE_URL || 'https://nngownhoxrtymzvwscyc.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_ijsPGWswYcZKdhrjoy4hSw_9jRaQGbv';
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || '2dqh2024@gmail.com').trim().toLowerCase();

function getAllowedOrigins() {
  const list = [
    'https://2dqh.vercel.app',
    'http://localhost:3000',
    'http://localhost:5173',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:5173'
  ];
  if (process.env.VERCEL_URL) {
    list.push('https://' + process.env.VERCEL_URL);
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    list.push('https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL);
  }
  return new Set(list);
}

function applyCors(req, res, allowedMethods = 'POST, OPTIONS') {
  const origin = String((req.headers && req.headers.origin) || '').trim();
  const allowed = getAllowedOrigins();
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', allowedMethods);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (!origin) {
    return true;
  }
  if (allowed.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    return true;
  }
  return false;
}

async function verifyAdminAuthHeader(authHeader) {
  const m = String(authHeader || '').trim().match(/^Bearer\s+(.+)$/i);
  if (!m || !m[1]) {
    return { ok: false, status: 401, error: '관리자 인증 토큰(Bearer)이 필요합니다.' };
  }
  const token = m[1].trim();
  if (!token) {
    return { ok: false, status: 401, error: '유효한 인증 토큰이 아닙니다.' };
  }

  try {
    const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      method: 'GET',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${token}`
      },
      signal: AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined
    });

    if (!userRes.ok) {
      return { ok: false, status: 401, error: '인증 세션이 만료되었거나 유효하지 않습니다. 다시 로그인하세요.' };
    }

    const user = await userRes.json();
    if (!user || !user.id || user.is_anonymous) {
      return { ok: false, status: 403, error: '관리자 계정으로 로그인해야 합니다.' };
    }

    const email = String(user.email || '').trim().toLowerCase();
    if (email && email === ADMIN_EMAIL) {
      return { ok: true, user };
    }

    const rpcRes = await fetch(`${SUPABASE_URL}/rest/v1/rpc/is_admin`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: '{}',
      signal: AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined
    });
    if (rpcRes.ok) {
      const isAdm = await rpcRes.json();
      if (isAdm === true) {
        return { ok: true, user };
      }
    }

    return { ok: false, status: 403, error: '관리자 권한이 없는 계정입니다.' };
  } catch (err) {
    return { ok: false, status: 500, error: '인증 서버 확인 중 오류가 발생했습니다: ' + (err && err.message ? err.message : String(err)) };
  }
}

function stripCrLf(val) {
  return String(val == null ? '' : val).replace(/[\r\n]+/g, ' ').trim();
}

function escHtml(val) {
  return String(val == null ? '' : val).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

module.exports = {
  applyCors,
  verifyAdminAuthHeader,
  stripCrLf,
  escHtml
};
