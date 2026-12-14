import { ProductModel } from '../models/ProductModel.js';
import { AuditModel } from '../models/AuditModel.js';
import { SupabaseRest } from '../models/SupabaseRest.js';
import { AuthController } from './AuthController.js';

export const ProductController = {
  async list(req, res, sendJson) {
    const cloudRows = await SupabaseRest.select('ceymira_clothing_products', 'select=*&order=createdAt.desc');
    if (Array.isArray(cloudRows) && cloudRows.length > 0) {
      return sendJson(res, 200, { products: cloudRows, source: 'cloud' });
    }
    return sendJson(res, 200, { products: ProductModel.getAll(), source: 'seed' });
  },

  async create(req, res, body, sendJson) {
    if (!AuthController.requireAdmin(req, res, sendJson)) return;
    if (!body.name || !body.category || body.price === undefined) {
      return sendJson(res, 400, { error: 'Name, category, and price are required.' });
    }
    const product = ProductModel.create(body);
    await SupabaseRest.upsert('ceymira_clothing_products', product);
    await AuditModel.log('PRODUCT_CREATED', `${product.name} (${product.sku}) with ${product.images.length} image(s)`);
    return sendJson(res, 201, { product });
  },

  async update(req, res, id, body, sendJson) {
    if (!AuthController.requireAdmin(req, res, sendJson)) return;
    let updated = ProductModel.update(id, body);
    if (!updated) {
      const existingCloud = await SupabaseRest.select('ceymira_clothing_products', `id=eq.${encodeURIComponent(id)}&limit=1`);
      if (Array.isArray(existingCloud) && existingCloud[0]) {
        updated = { ...existingCloud[0], ...body, id, updatedAt: new Date().toISOString() };
      }
    }
    if (!updated) return sendJson(res, 404, { error: 'Product not found.' });
    await SupabaseRest.upsert('ceymira_clothing_products', updated);
    await AuditModel.log('PRODUCT_UPDATED', `${updated.name} (${updated.sku}) updated`);
    return sendJson(res, 200, { product: updated });
  },

  async remove(req, res, id, sendJson) {
    if (!AuthController.requireAdmin(req, res, sendJson)) return;
    const removed = ProductModel.remove(id);
    const cloudDeleted = await SupabaseRest.remove('ceymira_clothing_products', id);
    if (!removed && !cloudDeleted) return sendJson(res, 404, { error: 'Product not found.' });
    await AuditModel.log('PRODUCT_DELETED', `${removed?.name || id} removed`);
    return sendJson(res, 200, { deleted: id });
  }
};
