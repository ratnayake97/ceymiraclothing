import { OrderModel } from '../models/OrderModel.js';
import { AuditModel } from '../models/AuditModel.js';
import { AuthController } from './AuthController.js';

export const OrderController = {
  list(req, res, sendJson) {
    if (!AuthController.requireAdmin(req, res, sendJson)) return;
    return sendJson(res, 200, { orders: OrderModel.getAll() });
  },

  create(req, res, body, sendJson) {
    const order = OrderModel.create(body);
    AuditModel.log('ORDER_PLACED', `${order.orderNumber} by ${order.customerName} (LKR ${order.total})`, 'Customer');
    return sendJson(res, 201, { order });
  },

  updateStatus(req, res, id, body, sendJson) {
    if (!AuthController.requireAdmin(req, res, sendJson)) return;
    const order = OrderModel.updateStatus(id, body.status);
    if (!order) return sendJson(res, 404, { error: 'Order not found.' });
    AuditModel.log('ORDER_STATUS', `${order.orderNumber} -> ${order.status}`);
    return sendJson(res, 200, { order });
  },

  remove(req, res, id, sendJson) {
    if (!AuthController.requireAdmin(req, res, sendJson)) return;
    const removed = OrderModel.remove(id);
    if (!removed) return sendJson(res, 404, { error: 'Order not found.' });
    AuditModel.log('ORDER_DELETED', `Removed ${removed.orderNumber}`);
    return sendJson(res, 200, { deleted: id });
  }
};
