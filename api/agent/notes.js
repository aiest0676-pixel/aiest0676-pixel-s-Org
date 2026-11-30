export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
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
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'รหัส x-agent-key ไม่ถูกต้อง'
    });
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://gqqebkrwyhlepwpwzbri.supabase.co';
  const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';

  try {
    // 2. GET: ดึงรายการโน้ต / ตรวจสอบงาน
    if (req.method === 'GET') {
      const resp = await fetch(`${supabaseUrl}/rest/v1/notes?select=*&order=created_at.desc&limit=20`, {
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`
        }
      });
      const data = await resp.json();
      return res.status(resp.status).json({ success: resp.ok, data });
    }

    // 3. POST: บันทึกโน้ตใหม่
    if (req.method === 'POST') {
      const body = req.body || {};
      const newNote = {
        title: body.title || body.content || 'โน้ตจาก OpenBot',
        content: body.content || body.title || '',
        category: body.category || 'โน้ต',
        priority: body.priority || 'ปานกลาง',
        status: body.status || 'ยังไม่ทำ'
      };

      const resp = await fetch(`${supabaseUrl}/rest/v1/notes`, {
        method: 'POST',
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify([newNote])
      });

      const data = await resp.json();
      return res.status(resp.status).json({ success: resp.ok, result: data });
    }

    return res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    return res.status(500).json({ error: 'Server Exception', message: err.message });
  }
}
