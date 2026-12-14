import crypto from 'node:crypto';
import { readJson, writeJson } from './db.js';

const FILE = 'audit.json';

export const AuditModel = {
  getAll() {
    return readJson(FILE, []);
  },

  log(action, details, actor = 'Admin') {
    try {
      const logs = this.getAll();
      logs.unshift({
        id: `aud-${crypto.randomBytes(3).toString('hex')}`,
        action,
        actor,
        details,
        createdAt: new Date().toISOString()
      });
      writeJson(FILE, logs.slice(0, 100));
    } catch (err) {
      console.warn('Audit log warning:', err.message);
    }
  }
};
