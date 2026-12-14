import { AuthController } from '../controllers/AuthController.js';
import { ProductController } from '../controllers/ProductController.js';
import { OrderController } from '../controllers/OrderController.js';
import { SettingsController } from '../controllers/SettingsController.js';

export async function routeApi(req, res, urlObj, parseBody, sendJson) {
  const { pathname } = urlObj;
  const method = req.method;

  if (pathname === '/api/auth/login' && method === 'POST') {
    return AuthController.login(req, res, await parseBody(req), sendJson);
  }
  if (pathname === '/api/auth/verify' && method === 'GET') {
    return AuthController.verify(req, res, sendJson);
  }
  if (pathname === '/api/auth/change-pin' && method === 'POST') {
    return AuthController.changePin(req, res, await parseBody(req), sendJson);
  }

  if (pathname === '/api/products' && method === 'GET') {
    return ProductController.list(req, res, sendJson);
  }
  if (pathname === '/api/products' && method === 'POST') {
    return ProductController.create(req, res, await parseBody(req), sendJson);
  }

  const productMatch = /^\/api\/products\/([^/]+)$/.exec(pathname);
  if (productMatch) {
    const id = decodeURIComponent(productMatch[1]);
    if (method === 'PUT') return ProductController.update(req, res, id, await parseBody(req), sendJson);
    if (method === 'DELETE') return ProductController.remove(req, res, id, sendJson);
  }

  if (pathname === '/api/orders' && method === 'GET') {
    return OrderController.list(req, res, sendJson);
  }
  if (pathname === '/api/orders' && method === 'POST') {
    return OrderController.create(req, res, await parseBody(req), sendJson);
  }

  const orderMatch = /^\/api\/orders\/([^/]+)$/.exec(pathname);
  if (orderMatch) {
    const id = decodeURIComponent(orderMatch[1]);
    if (method === 'PATCH') return OrderController.updateStatus(req, res, id, await parseBody(req), sendJson);
    if (method === 'DELETE') return OrderController.remove(req, res, id, sendJson);
  }

  if (pathname === '/api/settings' && method === 'GET') {
    return SettingsController.getPublic(req, res, sendJson);
  }
  if (pathname === '/api/settings' && method === 'PUT') {
    return SettingsController.update(req, res, await parseBody(req), sendJson);
  }
  if (pathname === '/api/audit' && method === 'GET') {
    return SettingsController.getAuditLogs(req, res, sendJson);
  }

  return sendJson(res, 404, { error: 'API endpoint not found.' });
}
