import crypto from 'node:crypto';
import { readJson, writeJson } from './db.js';

const FILE = 'orders.json';

export const OrderModel = {
  getAll() {
    return readJson(FILE, []);
  },

  create(body) {
    const orders = this.getAll();
    const orderNumber = `CEY-${1001 + orders.length}`;
    const order = {
      id: `ord-${crypto.randomBytes(3).toString('hex')}`,
      orderNumber,
      customerName: String(body.customerName || 'Guest').trim(),
      customerPhone: String(body.customerPhone || '').trim(),
      altPhone: String(body.altPhone || '').trim(),
      district: String(body.district || 'Colombo').trim(),
      homeTown: String(body.homeTown || '').trim(),
      address: String(body.address || '').trim(),
      paymentMethod: String(body.paymentMethod || 'Cash on Delivery').trim(),
      items: Array.isArray(body.items) ? body.items : [],
      subtotal: Number(body.subtotal) || 0,
      discount: Number(body.discount) || 0,
      deliveryFee: Number(body.deliveryFee) || 0,
      total: Number(body.total) || 0,
      note: String(body.note || '').trim(),
      status: 'Pending WhatsApp',
      createdAt: new Date().toISOString()
    };
    orders.unshift(order);
    writeJson(FILE, orders);
    return order;
  },

  updateStatus(id, status) {
    const orders = this.getAll();
    const index = orders.findIndex((o) => o.id === id);
    if (index === -1) return null;
    orders[index] = {
      ...orders[index],
      status: status || orders[index].status,
      updatedAt: new Date().toISOString()
    };
    writeJson(FILE, orders);
    return orders[index];
  },

  remove(id) {
    const orders = this.getAll();
    const index = orders.findIndex((o) => o.id === id);
    if (index === -1) return null;
    const [removed] = orders.splice(index, 1);
    writeJson(FILE, orders);
    return removed;
  }
};
