import { readJson, writeJson } from './db.js';
import { hashPin } from '../../api/utils/auth.js';

const FILE = 'settings.json';

export const SettingsModel = {
  getRaw() {
    const defaultPin = process.env.CEYMIRA_ADMIN_PIN || '1234';
    const current = readJson(FILE, {
      id: 'main',
      storeName: 'Ceymira Clothing',
      tagline: 'Effortless Tropical Elegance for Modern Girls',
      whatsappNumber: '94771234567',
      currency: 'LKR',
      colomboDeliveryFee: 350,
      outstationDeliveryFee: 450,
      freeDeliveryThreshold: 8500,
      bankTransferDiscountPct: 5,
      bundleDiscountPct: 10,
      adminPinHash: hashPin(defaultPin)
    });
    if (!current.adminPinHash) {
      current.adminPinHash = hashPin(current.adminPin || defaultPin);
      delete current.adminPin;
      writeJson(FILE, current);
    }
    return current;
  },

  getPublic() {
    const s = { ...this.getRaw() };
    delete s.adminPinHash;
    delete s.adminPin;
    return s;
  },

  update(body) {
    const current = this.getRaw();
    const updated = {
      ...current,
      ...body,
      colomboDeliveryFee: body.colomboDeliveryFee !== undefined ? Number(body.colomboDeliveryFee) : current.colomboDeliveryFee,
      outstationDeliveryFee: body.outstationDeliveryFee !== undefined ? Number(body.outstationDeliveryFee) : current.outstationDeliveryFee,
      freeDeliveryThreshold: body.freeDeliveryThreshold !== undefined ? Number(body.freeDeliveryThreshold) : current.freeDeliveryThreshold,
      bankTransferDiscountPct: body.bankTransferDiscountPct !== undefined ? Number(body.bankTransferDiscountPct) : current.bankTransferDiscountPct,
      bundleDiscountPct: body.bundleDiscountPct !== undefined ? Number(body.bundleDiscountPct) : current.bundleDiscountPct,
      updatedAt: new Date().toISOString()
    };
    if (body.adminPin) {
      updated.adminPinHash = hashPin(body.adminPin);
      delete updated.adminPin;
    }
    writeJson(FILE, updated);
    return this.getPublic();
  },

  updatePin(newPin) {
    const current = this.getRaw();
    current.adminPinHash = hashPin(newPin);
    current.updatedAt = new Date().toISOString();
    writeJson(FILE, current);
  }
};
