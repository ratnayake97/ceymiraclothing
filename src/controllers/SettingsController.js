import { SettingsModel } from '../models/SettingsModel.js';
import { AuditModel } from '../models/AuditModel.js';
import { SupabaseRest } from '../models/SupabaseRest.js';
import { AuthController } from './AuthController.js';

export const SettingsController = {
  async getPublic(req, res, sendJson) {
    const creds = SupabaseRest.getCredentials();
    let settings = SettingsModel.getPublic();
    const cloudRows = await SupabaseRest.select('ceymira_clothing_settings', 'id=eq.main&limit=1');
    if (Array.isArray(cloudRows) && cloudRows[0]) {
      const c = { ...cloudRows[0] };
      delete c.adminPinHash;
      delete c.adminPin;
      settings = { ...settings, ...c };
    }
    return sendJson(res, 200, {
      settings,
      cloud: {
        connected: creds.enabled && Array.isArray(cloudRows),
        url: creds.url,
        anonKey: creds.key
      }
    });
  },

  async update(req, res, body, sendJson) {
    if (!AuthController.requireAdmin(req, res, sendJson)) return;
    const settings = SettingsModel.update(body);
    await SupabaseRest.upsert('ceymira_clothing_settings', {
      id: 'main',
      ...settings,
      updatedAt: new Date().toISOString()
    });
    await AuditModel.log('SETTINGS_UPDATED', 'Store & WhatsApp settings updated');
    return sendJson(res, 200, { settings });
  },

  async getAuditLogs(req, res, sendJson) {
    if (!AuthController.requireAdmin(req, res, sendJson)) return;
    const cloudLogs = await SupabaseRest.select('ceymira_clothing_audit_logs', 'select=*&order=createdAt.desc&limit=50');
    if (Array.isArray(cloudLogs) && cloudLogs.length > 0) {
      return sendJson(res, 200, { logs: cloudLogs });
    }
    return sendJson(res, 200, { logs: AuditModel.getAll() });
  }
};
