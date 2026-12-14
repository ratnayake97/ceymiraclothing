import { extractAndVerifyToken, hashPin, setCorsHeaders } from '../utils/auth.js';

const DEFAULT_SUPABASE_URL = 'https://juyvgdfwdawfkbixwgcw.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_ksVXFPe1w6AjBrwjjzFeGQ_jbse3WZL';

export default async function handler(req, res) {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

  const auth = extractAndVerifyToken(req);
  if (!auth.valid) return res.status(401).json({ error: true, message: auth.error });

  const { newPin } = req.body || {};
  const sanitized = String(newPin || '').trim();
  if (sanitized.length < 4 || sanitized.length > 20) {
    return res.status(400).json({ error: true, message: 'New PIN must be 4-20 characters.' });
  }

  const newHash = hashPin(sanitized);
  const supabaseUrl = process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY;

  try {
    await fetch(`${supabaseUrl}/rest/v1/ceymira_clothing_settings`, {
      method: 'POST',
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates'
      },
      body: JSON.stringify({
        id: 'main',
        adminPinHash: newHash,
        updatedAt: new Date().toISOString()
      })
    });
  } catch (err) {
    console.warn('Cloud PIN update warning:', err.message);
  }

  return res.status(200).json({ success: true, message: 'Admin PIN updated securely.' });
}
