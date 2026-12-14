import { ProductModel } from '../models/ProductModel.js';
import { AuditModel } from '../models/AuditModel.js';
import { AuthController } from './AuthController.js';

export const ProductController = {
  list(req, res, sendJson) {
    return sendJson(res, 200, { products: ProductModel.getAll(), source: 'local' });
  },

  create(req, res, body, sendJson) {
    if (!AuthController.requireAdmin(req, res, sendJson)) return;
    if (!body.name || !body.category || body.price === undefined) {
      return sendJson(res, 400, { error: 'Name, category, and price are required.' });
    }
    const product = ProductModel.create(body);
    AuditModel.log('PRODUCT_CREATED', `${product.name} (${product.sku}) with ${product.images.length} image(s)`);
    return sendJson(res, 201, { product });
  },

  update(req, res, id, body, sendJson) {
    if (!AuthController.requireAdmin(req, res, sendJson)) return;
    const updated = ProductModel.update(id, body);
    if (!updated) return sendJson(res, 404, { error: 'Product not found.' });
    AuditModel.log('PRODUCT_UPDATED', `${updated.name} (${updated.sku}) updated`);
    return sendJson(res, 200, { product: updated });
  },

  remove(req, res, id, sendJson) {
    if (!AuthController.requireAdmin(req, res, sendJson)) return;
    const removed = ProductModel.remove(id);
    if (!removed) return sendJson(res, 404, { error: 'Product not found.' });
    AuditModel.log('PRODUCT_DELETED', `${removed.name} (${removed.sku}) removed`);
    return sendJson(res, 200, { deleted: removed.id });
  }
};
