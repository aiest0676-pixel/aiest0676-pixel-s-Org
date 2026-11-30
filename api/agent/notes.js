const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://gqqebkrwyhlepwpwzbri.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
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
    // 1. GET: ดูโน้ต / ตรวจสอบงาน
    if (req.method === 'GET') {
      const { category, status, limit = 50 } = req.query;
      let query = supabase.from('notes').select('*').order('created_at', { ascending: false }).limit(Number(limit));

      if (category) query = query.eq('category', category);
      if (status) query = query.eq('status', status);

      const { data, error } = await query;
      if (error) throw error;
      return res.status(200).json({ success: true, count: data?.length || 0, data });
    }

   const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://gqqebkrwyhlepwpwzbri.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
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
    // 1. GET: ดูโน้ต / ตรวจสอบงาน
    if (req.method === 'GET') {
      const { category, status, limit = 50 } = req.query;
      let query = supabase.from('notes').select('*').order('created_at', { ascending: false }).limit(Number(limit));

      if (category) query = query.eq('category', category);
      if (status) query = query.eq('status', status);

      const { data, error } = await query;
      if (error) throw error;
      return res.status(200).json({ success: true, count: data?.length || 0, data });
    }

    // 2. POST: บันทึกโน้ตใหม่ (ยืดหยุ่น: แม้ส่งมาแค่ content ก็บันทึกได้)
    if (req.method === 'POST') {
      const { title, content, category = 'โน้ต', priority = 'ปานกลาง', status = 'ยังไม่ทำ', due_date, checklists = [] } = req.body || {};
      
      const resolvedTitle = title || (content ? content.slice(0, 30) : 'โน้ตด่วนจาก Agent');
      const resolvedContent = content || '';

      const newNote = {
        title: resolvedTitle,
        content: resolvedContent,
        category,
        priority,
        status,
        due_date: due_date || null,
        checklists: checklists,
        starred: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase.from('notes').insert([newNote]).select();
      if (error) {
        console.error('Supabase Insert Error:', error);
        return res.status(500).json({ error: error.message });
      }
      return res.status(201).json({ success: true, message: 'บันทึกสำเร็จ', data: data?.[0] });
    }

    // 3. PUT: แก้ไขข้อมูล
    if (req.method === 'PUT') {
      const { id, title, content, category, priority, status, due_date, checklists, starred } = req.body || {};
      if (!id) {
        return res.status(400).json({ error: 'Missing note id for update' });
      }

      const updateData = { updated_at: new Date().toISOString() };
      if (title !== undefined) updateData.title = title;
      if (content !== undefined) updateData.content = content;
      if (category !== undefined) updateData.category = category;
      if (priority !== undefined) updateData.priority = priority;
      if (status !== undefined) updateData.status = status;
      if (due_date !== undefined) updateData.due_date = due_date;
      if (checklists !== undefined) updateData.checklists = checklists;
      if (starred !== undefined) updateData.starred = starred;

      const { data, error } = await supabase.from('notes').update(updateData).eq('id', id).select();
      if (error) throw error;
      return res.status(200).json({ success: true, message: 'อัปเดตสำเร็จ', data: data?.[0] });
    }

    // 4. DELETE: ลบรายการ
    if (req.method === 'DELETE') {
      const { id } = req.query;
      if (!id) {
        return res.status(400).json({ error: 'Missing id query parameter' });
      }

      const { error } = await supabase.from('notes').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ success: true, message: `ลบรายการ id ${id} เรียบร้อยแล้ว` });
    }

    return res.status(405).json({ error: 'Method Not Allowed' });
  } catch (error) {
    console.error('Agent API Error:', error);
    return res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
};
    if (req.method === 'POST') {
      const { title, content, category = 'งาน', priority = 'ปานกลาง', status = 'ยังไม่ทำ', due_date, checklists = [] } = req.body;
      if (!title) {
        return res.status(400).json({ error: 'Missing title' });
      }

      const newNote = {
        title,
        content: content || '',
        category,
        priority,
        status,
        due_date: due_date || null,
        checklists: checklists,
        starred: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase.from('notes').insert([newNote]).select();
      if (error) throw error;
      return res.status(201).json({ success: true, message: 'บันทึกสำเร็จ', data: data?.[0] });
    }

    // 3. PUT: แก้ไขข้อมูล
    if (req.method === 'PUT') {
      const { id, title, content, category, priority, status, due_date, checklists, starred } = req.body;
      if (!id) {
        return res.status(400).json({ error: 'Missing note id for update' });
      }

      const updateData = { updated_at: new Date().toISOString() };
      if (title !== undefined) updateData.title = title;
      if (content !== undefined) updateData.content = content;
      if (category !== undefined) updateData.category = category;
      if (priority !== undefined) updateData.priority = priority;
      if (status !== undefined) updateData.status = status;
      if (due_date !== undefined) updateData.due_date = due_date;
      if (checklists !== undefined) updateData.checklists = checklists;
      if (starred !== undefined) updateData.starred = starred;

      const { data, error } = await supabase.from('notes').update(updateData).eq('id', id).select();
      if (error) throw error;
      return res.status(200).json({ success: true, message: 'อัปเดตสำเร็จ', data: data?.[0] });
    }

    // 4. DELETE: ลบรายการ
    if (req.method === 'DELETE') {
      const { id } = req.query;
      if (!id) {
        return res.status(400).json({ error: 'Missing id query parameter' });
      }

      const { error } = await supabase.from('notes').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ success: true, message: `ลบรายการ id ${id} เรียบร้อยแล้ว` });
    }

    return res.status(405).json({ error: 'Method Not Allowed' });
  } catch (error) {
    console.error('Agent API Error:', error);
    return res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
};
