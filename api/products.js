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

  if (req.method === 'GET') {
    try {
      const r = await fetch(`${SUPABASE_URL}/rest/v1/ceymira_clothing_products?select=*&order=createdAt.desc`, { headers });
      if (r.ok) {
        const products = await r.json();
        return res.status(200).json({ products, source: 'cloud' });
      }
    } catch {
      // fall through
    }
    return res.status(200).json({ products: [], source: 'fallback' });
  }

  const auth = extractAndVerifyToken(req);
  if (!auth.valid) {
    return res.status(401).json({ error: true, message: 'Admin authentication required.' });
  }

  if (req.method === 'POST' || req.method === 'PUT') {
    const body = req.body || {};
    const r = await fetch(`${SUPABASE_URL}/rest/v1/ceymira_clothing_products`, {
      method: 'POST',
      headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=representation' },
      body: JSON.stringify(body)
    });
    const data = await r.json().catch(() => ({}));
    return res.status(r.ok ? 200 : r.status).json({ product: Array.isArray(data) ? data[0] : data });
  }

  if (req.method === 'DELETE') {
    const id = req.query?.id || req.body?.id;
    if (!id) return res.status(400).json({ error: true, message: 'Product ID required.' });
    const r = await fetch(`${SUPABASE_URL}/rest/v1/ceymira_clothing_products?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers
    });
    return res.status(r.ok ? 200 : r.status).json({ deleted: id });
  }

  return res.status(405).json({ error: 'Method Not Allowed' });
}
