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
      const r = await fetch(`${SUPABASE_URL}/rest/v1/ceymira_clothing_settings?id=eq.main&select=id,storeName,tagline,whatsappNumber,currency,colomboDeliveryFee,outstationDeliveryFee,freeDeliveryThreshold,bankTransferDiscountPct,bundleDiscountPct&limit=1`, { headers });
      if (r.ok) {
        const rows = await r.json();
        if (rows[0]) return res.status(200).json({ settings: rows[0] });
      }
    } catch {
      // ignore
    }
    return res.status(200).json({
      settings: {
        storeName: 'Ceymira Clothing',
        whatsappNumber: '94771234567',
        colomboDeliveryFee: 350,
        outstationDeliveryFee: 450,
        freeDeliveryThreshold: 8500,
        bankTransferDiscountPct: 5,
        bundleDiscountPct: 10
      }
    });
  }

  const auth = extractAndVerifyToken(req);
  if (!auth.valid) {
    return res.status(401).json({ error: true, message: 'Admin authentication required.' });
  }

  if (req.method === 'PUT') {
    const body = req.body || {};
    const payload = { id: 'main', ...body, updatedAt: new Date().toISOString() };
    delete payload.adminPin;
    const r = await fetch(`${SUPABASE_URL}/rest/v1/ceymira_clothing_settings`, {
      method: 'POST',
      headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=representation' },
      body: JSON.stringify(payload)
    });
    const data = await r.json().catch(() => payload);
    return res.status(r.ok ? 200 : r.status).json({ settings: Array.isArray(data) ? data[0] : data });
  }

  return res.status(405).json({ error: 'Method Not Allowed' });
}
