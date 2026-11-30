const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://gqqebkrwyhlepwpwzbri.supabase.co';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

const AGENT_SECRET = process.env.AGENT_SECRET_KEY || 'life-os-agent-secret-key-2026';

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-agent-key');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const authHeader = req.headers['authorization'];
  const customHeader = req.headers['x-agent-key'];
  const providedKey = (authHeader ? authHeader.replace(/^Bearer\s+/i, '') : customHeader);

  if (providedKey !== AGENT_SECRET) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Invalid x-agent-key'
    });
  }

  try {
    // 1. GET: ดึงข้อมูล
    if (req.method === 'GET') {
      const { data, error } = await supabase.from('notes').select('*').limit(20);
      if (error) {
        return res.status(500).json({ error_step: 'supabase_get_error', details: error.message, hint: error.hint });
      }
      return res.status(200).json({ success: true, data });
    }

    // 2. POST: บันทึกข้อมูล
    if (req.method === 'POST') {
      const body = req.body || {};
      const newNote = {
        title: body.title || body.content || 'โน้ตจาก OpenBot',
        content: body.content || body.title || '',
        category: body.category || 'โน้ต',
        priority: body.priority || 'ปานกลาง',
        status: body.status || 'ยังไม่ทำ'
      };

      const { data, error } = await supabase.from('notes').insert([newNote]).select();
      if (error) {
        return res.status(500).json({
          error_step: 'supabase_insert_failed',
          details: error.message,
          hint: error.hint,
          code: error.code
        });
      }

      return res.status(201).json({ success: true, message: 'บันทึกสำเร็จ', data: data?.[0] });
    }

    return res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    return res.status(500).json({
      error_step: 'server_crash',
      details: err.message || String(err)
    });
  }
};
