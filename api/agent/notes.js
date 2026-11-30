export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-agent-key');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // 1. ตรวจสอบ Secret Key
  const authHeader = req.headers['authorization'];
  const customHeader = req.headers['x-agent-key'];
  const providedKey = authHeader ? authHeader.replace(/^Bearer\s+/i, '') : customHeader;
  const AGENT_SECRET = process.env.AGENT_SECRET_KEY || 'life-os-agent-secret-key-2026';

  if (providedKey !== AGENT_SECRET) {
    return res.status(401).json({ error: 'Unauthorized', message: 'รหัส x-agent-key ไม่ถูกต้อง' });
  }

  // 2. ดึง Body อย่างปลอดภัย
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  body = body || {};

  const title = body.title || req.query?.title || body.content || req.query?.content || 'โน้ตจาก OpenBot';
  const content = body.content || req.query?.content || body.title || req.query?.title || '';

  const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://gqqebkrwyhlepwpwzbri.supabase.co';
  const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';

  try {
    const newNote = {
      title: String(title),
      content: String(content)
    };

    // ส่งเข้า Supabase
    const resp = await fetch(`${supabaseUrl}/rest/v1/notes`, {
      method: 'POST',
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(newNote)
    });

    // อ่านคำตอบแบบ Text ก่อนเสมอ (ไม่มีวันเกิด Invalid JSON อีกต่อไป)
    const rawResponseText = await resp.text();

    return res.status(resp.ok ? 201 : 500).json({
      success: resp.ok,
      supabase_http_status: resp.status,
      supabase_response: rawResponseText
    });
  } catch (err) {
    return res.status(500).json({
      error: 'Server Exception',
      message: err.message
    });
  }
}
