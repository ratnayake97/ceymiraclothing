import {
  hashPin,
  generateToken,
  checkRateLimit,
  recordFailedAttempt,
  resetRateLimit,
  setCorsHeaders
} from '../utils/auth.js';

const DEFAULT_SUPABASE_URL = 'https://juyvgdfwdawfkbixwgcw.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_ksVXFPe1w6AjBrwjjzFeGQ_jbse3WZL';

export default async function handler(req, res) {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: true, message: 'Method Not Allowed' });

  const { pin } = req.body || {};
  const sanitizedPin = String(pin || '').trim();
  if (!sanitizedPin || sanitizedPin.length < 4 || sanitizedPin.length > 20) {
    return res.status(400).json({ error: true, message: 'PIN must be 4-20 characters.' });
  }

  const clientIp = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'client';
  const rateKey = `ceymira_admin_${clientIp}`;
  const rateCheck = checkRateLimit(rateKey);
  if (rateCheck.isLocked) {
    return res.status(429).json({
      error: true,
      locked: true,
      secondsRemaining: rateCheck.secondsRemaining,
      message: `Security lockout active. Wait ${rateCheck.secondsRemaining}s.`
    });
  }

  const supabaseUrl = process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY;
  let storedPinHash = null;

  try {
    const r = await fetch(`${supabaseUrl}/rest/v1/ceymira_clothing_settings?id=eq.main&select=adminPinHash&limit=1`, {
      headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` }
    });
    if (r.ok) {
      const rows = await r.json();
      if (Array.isArray(rows) && rows[0]?.adminPinHash) {
        storedPinHash = rows[0].adminPinHash;
      }
    }
  } catch {
    // Fallback to env/default PIN if cloud table is not yet initialized
  }

  const candidateHash = hashPin(sanitizedPin);
  const fallbackPin = process.env.CEYMIRA_ADMIN_PIN || '1234';
  const isValid = storedPinHash
    ? storedPinHash === candidateHash
    : candidateHash === hashPin(fallbackPin);

  if (!isValid) {
    const fail = recordFailedAttempt(rateKey);
    return res.status(fail.isLocked ? 429 : 401).json({
      error: true,
      valid: false,
      locked: fail.isLocked,
      secondsRemaining: fail.secondsRemaining,
      attemptsRemaining: fail.attemptsRemaining,
      message: fail.isLocked
        ? `Too many failed attempts. Locked for ${fail.secondsRemaining}s.`
        : `Incorrect PIN. ${fail.attemptsRemaining} attempts left.`
    });
  }

  resetRateLimit(rateKey);
  const token = generateToken({ role: 'ADMIN', store: 'Ceymira Clothing' }, 43200);
  return res.status(200).json({
    valid: true,
    token,
    role: 'ADMIN',
    expiresIn: 43200
  });
}
