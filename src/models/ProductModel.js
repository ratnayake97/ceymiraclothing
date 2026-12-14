import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { readJson, writeJson, UPLOADS_DIR } from './db.js';

const FILE = 'products.json';

function saveBase64Image(base64Data, prefix = 'ceymira') {
  const match = /^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,(.+)$/i.exec(base64Data);
  if (!match) return null;
  const extMap = { png: 'png', jpeg: 'jpg', jpg: 'jpg', webp: 'webp', 'svg+xml': 'svg' };
  const ext = extMap[match[1].toLowerCase()] || 'png';
  const filename = `${prefix}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}.${ext}`;
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), Buffer.from(match[2], 'base64'));
  return `/uploads/${filename}`;
}

function normalizeImages(body, existingImages = []) {
  const collected = [];
  if (Array.isArray(body.images)) {
    for (const img of body.images) {
      if (typeof img === 'string' && img.startsWith('data:image/')) {
        const saved = saveBase64Image(img);
        if (saved) collected.push(saved);
      } else if (typeof img === 'string' && img.trim()) {
        collected.push(img.trim());
      }
    }
  }
  if (Array.isArray(body.imagesBase64)) {
    for (const b64 of body.imagesBase64) {
      const saved = saveBase64Image(b64);
      if (saved) collected.push(saved);
    }
  }
  if (body.imageBase64) {
    const saved = saveBase64Image(body.imageBase64);
    if (saved && !collected.includes(saved)) collected.unshift(saved);
  }
  if (!collected.length) {
    if (existingImages.length) return existingImages;
    return [body.image || '/assets/products/linen-midi-dress.svg'];
  }
  return collected;
}

export const ProductModel = {
  getAll() {
    return readJson(FILE, []);
  },

  create(body) {
    const products = this.getAll();
    const images = normalizeImages(body);
    const product = {
      id: `cey-${crypto.randomBytes(3).toString('hex')}`,
      sku: (body.sku || `CEY-${String(products.length + 1).padStart(3, '0')}`).toUpperCase(),
      name: String(body.name).trim(),
      category: String(body.category).trim(),
      occasion: String(body.occasion || 'Brunch & Casual').trim(),
      fabric: String(body.fabric || 'Cotton Linen').trim(),
      price: Number(body.price) || 0,
      compareAtPrice: body.compareAtPrice ? Number(body.compareAtPrice) : null,
      description: String(body.description || '').trim(),
      colors: Array.isArray(body.colors) && body.colors.length ? body.colors : [{ name: 'Warm Ivory', hex: '#EDE6DB' }],
      sizes: body.sizes && typeof body.sizes === 'object' ? body.sizes : { S: 5, M: 5, L: 5 },
      sizeSpecs: body.sizeSpecs && typeof body.sizeSpecs === 'object' ? body.sizeSpecs : {},
      outfitRole: body.outfitRole || 'dress',
      isPreOrder: Boolean(body.isPreOrder),
      isFeatured: Boolean(body.isFeatured),
      isNewArrival: Boolean(body.isNewArrival ?? true),
      image: images[0],
      images,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    products.unshift(product);
    writeJson(FILE, products);
    return product;
  },

  update(id, body) {
    const products = this.getAll();
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) return null;

    const existingImages = products[index].images || [products[index].image];
    const images = normalizeImages(body, existingImages);
    const updated = {
      ...products[index],
      ...body,
      id: products[index].id,
      price: body.price !== undefined ? Number(body.price) : products[index].price,
      compareAtPrice:
        body.compareAtPrice !== undefined
          ? body.compareAtPrice
            ? Number(body.compareAtPrice)
            : null
          : products[index].compareAtPrice,
      image: images[0],
      images,
      updatedAt: new Date().toISOString()
    };
    delete updated.imageBase64;
    delete updated.imagesBase64;
    products[index] = updated;
    writeJson(FILE, products);
    return updated;
  },

  remove(id) {
    const products = this.getAll();
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) return null;
    const [removed] = products.splice(index, 1);
    writeJson(FILE, products);
    return removed;
  }
};
