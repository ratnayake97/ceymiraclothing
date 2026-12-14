import { extractAndVerifyToken, setCorsHeaders } from '../utils/auth.js';

export default async function handler(req, res) {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method === 'GET') {
    const check = extractAndVerifyToken(req);
    if (!check.valid) return res.status(401).json({ valid: false, error: check.error });
    return res.status(200).json({ valid: true, user: check.payload });
  }

  return res.status(405).json({ error: 'Method Not Allowed' });
}
