const nodemailer = require('nodemailer');
const { applyCors, verifyAdminAuthHeader, stripCrLf } = require('./_auth');

// 네이버웍스 (WorksMobile / 성균관대 웹메일) SMTP 설정
const SMTP_USER = process.env.SMTP_USER || 'kangminlee@skku.edu';
const SMTP_PASS = process.env.SMTP_PASS;
const SMTP_HOST = process.env.SMTP_HOST || 'smtp.worksmobile.com';
const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587', 10);
const EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

function normalizeEmailList(val) {
  const arr = Array.isArray(val) ? val : (val ? String(val).split(',') : []);
  return arr
    .map(item => stripCrLf(item))
    .filter(item => item && EMAIL_RE.test(item));
}

// Transporter 초기화 (재사용)
let transporter = null;
function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
      tls: {
        rejectUnauthorized: false
      }
    });
  }
  return transporter;
}

module.exports = async (req, res) => {
  const originOk = applyCors(req, res, 'POST, OPTIONS');
  if (!originOk) {
    return res.status(403).json({ error: '허용되지 않은 Origin 요청입니다.' });
  }

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const authCheck = await verifyAdminAuthHeader(req.headers && req.headers.authorization);
  if (!authCheck.ok) {
    return res.status(authCheck.status || 401).json({ error: authCheck.error });
  }

  if (!SMTP_PASS) {
    return res.status(500).json({ error: '서버에 SMTP_PASS 환경변수가 없습니다. Vercel Settings > Environment Variables에서 Production 체크 여부와 이름을 확인하고 재배포하세요.' });
  }
  try {
    const { to, cc, subject, html, text, senderName, attachments } = req.body || {};

    const toArr = normalizeEmailList(to);
    const ccArr = normalizeEmailList(cc);

    if (toArr.length === 0) {
      return res.status(400).json({ error: '유효한 수신자(to) 이메일 주소를 1개 이상 지정해주세요.' });
    }
    if (toArr.length + ccArr.length > 50) {
      return res.status(400).json({ error: '수신자/참조 합계는 최대 50명까지 허용됩니다.' });
    }
    const cleanSubject = stripCrLf(subject);
    if (!cleanSubject) {
      return res.status(400).json({ error: '메일 제목을 입력해주세요.' });
    }

    const toList = toArr.join(', ');
    const ccList = ccArr.join(', ');

    const cleanSenderName = stripCrLf(senderName || '이강민 (2DQH 연구실)').replace(/["<>]/g, '');
    const fromAddress = `"${cleanSenderName}" <${SMTP_USER}>`;

    const mailOptions = {
      from: fromAddress,
      to: toList,
      subject: cleanSubject,
      text: text || '',
      html: html || (text ? String(text).replace(/\n/g, '<br>') : '')
    };

    if (Array.isArray(attachments) && attachments.length) {
      if (attachments.length > 10) {
        return res.status(400).json({ error: '첨부파일은 최대 10개까지 허용됩니다.' });
      }
      mailOptions.attachments = attachments
        .filter(a => a && a.filename && typeof a.content === 'string')
        .map(a => ({
          filename: stripCrLf(a.filename).slice(0, 180) || 'attachment',
          content: a.content,
          encoding: 'base64'
        }));
    }

    if (ccList) {
      mailOptions.cc = ccList;
    }

    const t = getTransporter();
    const info = await t.sendMail(mailOptions);

    console.log('[SMTP SUCCESS] Mail sent:', info.messageId, 'to:', toList);
    return res.status(200).json({
      success: true,
      messageId: info.messageId,
      accepted: info.accepted,
      to: toList
    });
  } catch (err) {
    console.error('[SMTP ERROR]', err);
    return res.status(500).json({
      error: '이메일 발송에 실패했습니다: ' + (err.message || String(err))
    });
  }
};
