import {
  hashPin,
  generateToken,
  extractAndVerifyToken,
  checkRateLimit,
  recordFailedAttempt,
  resetRateLimit
} from '../../api/utils/auth.js';
import { SettingsModel } from '../models/SettingsModel.js';
import { AuditModel } from '../models/AuditModel.js';
import { SupabaseRest } from '../models/SupabaseRest.js';

export const AuthController = {
  requireAdmin(req, res, sendJson) {
    const check = extractAndVerifyToken(req);
    if (!check.valid) {
      sendJson(res, 401, { error: true, message: check.error || 'Admin login required.' });
      return null;
    }
    return check.payload;
  },

  async login(req, res, body, sendJson) {
    const pin = String(body.pin || '').trim();
    if (!pin || pin.length < 4 || pin.length > 20) {
      return sendJson(res, 400, { error: true, message: 'PIN must be 4-20 characters.' });
    }

    const clientIp = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'local';
    const rateKey = `local_admin_${clientIp}`;
    const rate = checkRateLimit(rateKey);
    if (rate.isLocked) {
      return sendJson(res, 429, {
        error: true,
        locked: true,
        secondsRemaining: rate.secondsRemaining,
        message: `Security lockout active. Wait ${rate.secondsRemaining}s.`
      });
    }

    let expectedHash = SettingsModel.getRaw().adminPinHash;
    const cloudRows = await SupabaseRest.select('ceymira_clothing_settings', 'id=eq.main&select=adminPinHash&limit=1');
    if (Array.isArray(cloudRows) && cloudRows[0]?.adminPinHash) {
      expectedHash = cloudRows[0].adminPinHash;
    }

    if (hashPin(pin) !== expectedHash) {
      const fail = recordFailedAttempt(rateKey);
      await AuditModel.log('FAILED_LOGIN', `Invalid PIN attempt (${fail.attemptsRemaining} left)`, 'Guest');
      return sendJson(res, fail.isLocked ? 429 : 401, {
        error: true,
        valid: false,
        locked: fail.isLocked,
        secondsRemaining: fail.secondsRemaining,
        attemptsRemaining: fail.attemptsRemaining,
        message: fail.isLocked
          ? `Too many failed attempts. Locked for ${fail.secondsRemaining}s.`
          : `Incorrect PIN. ${fail.attemptsRemaining} attempts remaining.`
      });
    }

    resetRateLimit(rateKey);
    const token = generateToken({ role: 'ADMIN', store: 'Ceymira Clothing' }, 43200);
    await AuditModel.log('ADMIN_LOGIN', 'Admin unlocked Studio with cryptographic JWT session');
    return sendJson(res, 200, { valid: true, token, role: 'ADMIN', expiresIn: 43200 });
  },

  verify(req, res, sendJson) {
    const check = extractAndVerifyToken(req);
    return sendJson(res, check.valid ? 200 : 401, check);
  },

  async changePin(req, res, body, sendJson) {
    if (!this.requireAdmin(req, res, sendJson)) return;
    const newPin = String(body.newPin || '').trim();
    if (newPin.length < 4 || newPin.length > 20) {
      return sendJson(res, 400, { error: true, message: 'New PIN must be 4-20 characters.' });
    }
    SettingsModel.updatePin(newPin);
    await SupabaseRest.upsert('ceymira_clothing_settings', {
      id: 'main',
      adminPinHash: hashPin(newPin),
      updatedAt: new Date().toISOString()
    });
    await AuditModel.log('PIN_CHANGED', 'Admin PIN updated and re-hashed with SHA-256 + Pepper');
    return sendJson(res, 200, { success: true });
  }
};
