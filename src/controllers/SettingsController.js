import { SettingsModel } from '../models/SettingsModel.js';
import { AuditModel } from '../models/AuditModel.js';
import { AuthController } from './AuthController.js';

export const SettingsController = {
  getPublic(req, res, sendJson) {
    return sendJson(res, 200, { settings: SettingsModel.getPublic() });
  },

  update(req, res, body, sendJson) {
    if (!AuthController.requireAdmin(req, res, sendJson)) return;
    const settings = SettingsModel.update(body);
    AuditModel.log('SETTINGS_UPDATED', 'Store & WhatsApp settings updated');
    return sendJson(res, 200, { settings });
  },

  getAuditLogs(req, res, sendJson) {
    if (!AuthController.requireAdmin(req, res, sendJson)) return;
    return sendJson(res, 200, { logs: AuditModel.getAll() });
  }
};
