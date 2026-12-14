import crypto from 'node:crypto';

const JWT_SECRET = process.env.CEYMIRA_JWT_SECRET || 'CEYMIRA_CLOTHING_SERVER_SECRET_KEY_2026_X99_ULTRA';
const SYSTEM_PEPPER = 'CEYMIRA_CLOTHING_SECURITY_SALT_2026_X99';

export function hashPin(pin) {
  return crypto
    .createHash('sha256')
    .update(`${String(pin).trim()}::${SYSTEM_PEPPER}`)
    .digest('hex');
}

export function generateToken(payload, expiresInSeconds = 43200) {
  const header = { alg: 'HS256', typ: 'JWT' };
  const now = Math.floor(Date.now() / 1000);
  const fullPayload = {
    ...payload,
    iat: now,
    exp: now + expiresInSeconds
  };

  const encodedHeader = Buffer.from(JSON.stringify(header)).toString('base64url');
  const encodedPayload = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');

  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64url');

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

export function verifyToken(token) {
  if (!token || typeof token !== 'string') {
    return { valid: false, error: 'Token missing or invalid' };
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return { valid: false, error: 'Malformed token structure' };
  }

  const [encodedHeader, encodedPayload, signature] = parts;
  const expectedSignature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64url');

  const sigBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSignature);

  if (sigBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(sigBuffer, expectedBuffer)) {
    return { valid: false, error: 'Invalid cryptographic signature' };
  }

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) {
      return { valid: false, error: 'Session expired', expired: true };
    }
    return { valid: true, payload };
  } catch {
    return { valid: false, error: 'Failed to parse token payload' };
  }
}

export function extractAndVerifyToken(req) {
  const authHeader = req.headers['authorization'] || req.headers['Authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { valid: false, error: 'Missing Authorization Bearer token' };
  }
  const token = authHeader.substring(7).trim();
  return verifyToken(token);
}

const rateLimitMap = new Map();

export function checkRateLimit(ipOrKey) {
  const now = Date.now();
  const record = rateLimitMap.get(ipOrKey) || { attempts: 0, lockedUntil: 0 };
  if (record.lockedUntil > now) {
    return {
      isLocked: true,
      secondsRemaining: Math.ceil((record.lockedUntil - now) / 1000)
    };
  }
  return { isLocked: false, attempts: record.attempts };
}

export function recordFailedAttempt(ipOrKey, maxAttempts = 5, lockDurationMs = 60000) {
  const now = Date.now();
  const record = rateLimitMap.get(ipOrKey) || { attempts: 0, lockedUntil: 0 };
  record.attempts += 1;
  if (record.attempts >= maxAttempts) {
    record.lockedUntil = now + lockDurationMs;
    record.attempts = 0;
  }
  rateLimitMap.set(ipOrKey, record);
  const isLocked = record.lockedUntil > now;
  return {
    isLocked,
    secondsRemaining: isLocked ? Math.ceil((record.lockedUntil - now) / 1000) : 0,
    attemptsRemaining: Math.max(0, maxAttempts - record.attempts)
  };
}

export function resetRateLimit(ipOrKey) {
  rateLimitMap.delete(ipOrKey);
}

export function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-Requested-With, Accept, Content-Type, Authorization'
  );
}
