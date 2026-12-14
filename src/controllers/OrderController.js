import { OrderModel } from '../models/OrderModel.js';
import { AuditModel } from '../models/AuditModel.js';
import { SupabaseRest } from '../models/SupabaseRest.js';
import { AuthController } from './AuthController.js';

export const OrderController = {
  async list(req, res, sendJson) {
    if (!AuthController.requireAdmin(req, res, sendJson)) return;
    const cloudOrders = await SupabaseRest.select('ceymira_clothing_orders', 'select=*&order=createdAt.desc');
    if (Array.isArray(cloudOrders)) {
      return sendJson(res, 200, { orders: cloudOrders, source: 'cloud' });
    }
    return sendJson(res, 200, { orders: OrderModel.getAll(), source: 'local' });
  },

  async create(req, res, body, sendJson) {
    const order = OrderModel.create(body);
    await SupabaseRest.upsert('ceymira_clothing_orders', order);
    await AuditModel.log('ORDER_PLACED', `${order.orderNumber} by ${order.customerName} (LKR ${order.total})`, 'Customer');
    return sendJson(res, 201, { order });
  },

  async updateStatus(req, res, id, body, sendJson) {
    if (!AuthController.requireAdmin(req, res, sendJson)) return;
    const order = OrderModel.updateStatus(id, body.status);
    await SupabaseRest.patch('ceymira_clothing_orders', id, {
      status: body.status,
      updatedAt: new Date().toISOString()
    });
    await AuditModel.log('ORDER_STATUS', `${order?.orderNumber || id} -> ${body.status}`);
    return sendJson(res, 200, { order: order || { id, status: body.status } });
  },

  async remove(req, res, id, sendJson) {
    if (!AuthController.requireAdmin(req, res, sendJson)) return;
    OrderModel.remove(id);
    await SupabaseRest.remove('ceymira_clothing_orders', id);
    await AuditModel.log('ORDER_DELETED', `Removed order ${id}`);
    return sendJson(res, 200, { deleted: id });
  }
};
