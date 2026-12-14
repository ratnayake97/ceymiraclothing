import { extractAndVerifyToken, setCorsHeaders } from './utils/auth.js';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://juyvgdfwdawfkbixwgcw.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_ksVXFPe1w6AjBrwjjzFeGQ_jbse3WZL';

export default async function handler(req, res) {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  const headers = {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json'
  };

  if (req.method === 'POST') {
    const body = req.body || {};
    const order = {
      id: body.id || `ord-${Date.now()}`,
      orderNumber: body.orderNumber || `CEY-${Math.floor(1000 + Math.random() * 9000)}`,
      ...body,
      createdAt: new Date().toISOString()
    };
    const r = await fetch(`${SUPABASE_URL}/rest/v1/ceymira_clothing_orders`, {
      method: 'POST',
      headers: { ...headers, Prefer: 'return=representation' },
      body: JSON.stringify(order)
    });
    const data = await r.json().catch(() => order);
    return res.status(201).json({ order: Array.isArray(data) ? data[0] : data });
  }

  const auth = extractAndVerifyToken(req);
  if (!auth.valid) {
    return res.status(401).json({ error: true, message: 'Admin authentication required.' });
  }

  if (req.method === 'GET') {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/ceymira_clothing_orders?select=*&order=createdAt.desc`, { headers });
    const orders = r.ok ? await r.json() : [];
    return res.status(200).json({ orders });
  }

  if (req.method === 'PATCH') {
    const { id, status } = req.body || {};
    const r = await fetch(`${SUPABASE_URL}/rest/v1/ceymira_clothing_orders?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ status, updatedAt: new Date().toISOString() })
    });
    return res.status(r.ok ? 200 : r.status).json({ updated: true });
  }

  if (req.method === 'DELETE') {
    const id = req.query?.id || req.body?.id;
    const r = await fetch(`${SUPABASE_URL}/rest/v1/ceymira_clothing_orders?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers
    });
    return res.status(r.ok ? 200 : r.status).json({ deleted: id });
  }

  return res.status(405).json({ error: 'Method Not Allowed' });
}
