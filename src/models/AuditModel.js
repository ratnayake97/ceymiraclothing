import crypto from 'node:crypto';
import { readJson, writeJson } from './db.js';
import { SupabaseRest } from './SupabaseRest.js';

const FILE = 'audit.json';

export const AuditModel = {
  getAll() {
    return readJson(FILE, []);
  },

  async log(action, details, actor = 'Admin') {
    const entry = {
      id: `aud-${crypto.randomBytes(3).toString('hex')}`,
      action,
      actor,
      details,
      createdAt: new Date().toISOString()
    };
    try {
      const logs = this.getAll();
      logs.unshift(entry);
      writeJson(FILE, logs.slice(0, 100));
    } catch (err) {
      console.warn('Audit log warning:', err.message);
    }
    await SupabaseRest.upsert('ceymira_clothing_audit_logs', entry);
  }
};
