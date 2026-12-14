// CEYMIRA CLOTHING - Cloud Database & Storage Sync Client (Supabase REST + Storage)
const CLOUD_CONFIG_KEY = 'ceymira_clothing_cloud_config';
const DEFAULT_SUPABASE_URL = 'https://juyvgdfwdawfkbixwgcw.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_ksVXFPe1w6AjBrwjjzFeGQ_jbse3WZL';
const STORAGE_BUCKET = 'ceymira-clothing-images';

export const CeymiraCloud = {
  getConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem(CLOUD_CONFIG_KEY) || '{}');
      if (saved.url && saved.anonKey) return saved;
    } catch {
      // ignore
    }
    return {
      url: DEFAULT_SUPABASE_URL,
      anonKey: DEFAULT_SUPABASE_ANON_KEY
    };
  },

  saveConfig(url, anonKey) {
    const cfg = { url: String(url || '').trim().replace(/\/$/, ''), anonKey: String(anonKey || '').trim() };
    localStorage.setItem(CLOUD_CONFIG_KEY, JSON.stringify(cfg));
    return cfg;
  },

  headers(extra = {}) {
    const { anonKey } = this.getConfig();
    return {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
      'Content-Type': 'application/json',
      ...extra
    };
  },

  async testConnection() {
    const { url, anonKey } = this.getConfig();
    if (!url || !anonKey) return { ok: false, message: 'Supabase URL or Anon Key is missing.' };
    try {
      const res = await fetch(`${url}/rest/v1/ceymira_clothing_products?select=id&limit=1`, {
        headers: this.headers()
      });
      if (res.ok) {
        return { ok: true, message: 'Connected to Supabase Cloud Database & Storage! 🚀' };
      }
      const err = await res.json().catch(() => ({}));
      if (res.status === 404 || err.code === '42P01') {
        return {
          ok: false,
          needsSchema: true,
          message: 'Supabase connected, but Ceymira Clothing tables are not created yet. Copy & run the SQL Schema in Supabase SQL Editor.'
        };
      }
      return { ok: false, message: err.message || `HTTP ${res.status}` };
    } catch (e) {
      return { ok: false, message: e.message || 'Network error' };
    }
  },

  async fetchProducts() {
    const { url } = this.getConfig();
    const res = await fetch(`${url}/rest/v1/ceymira_clothing_products?select=*&order=createdAt.desc`, {
      headers: this.headers()
    });
    if (!res.ok) throw new Error('Cloud products unavailable');
    return await res.json();
  },

  async upsertProduct(product) {
    const { url } = this.getConfig();
    const res = await fetch(`${url}/rest/v1/ceymira_clothing_products`, {
      method: 'POST',
      headers: this.headers({ Prefer: 'resolution=merge-duplicates,return=representation' }),
      body: JSON.stringify(product)
    });
    if (!res.ok) throw new Error('Cloud upsert failed');
    return await res.json();
  },

  async deleteProduct(id) {
    const { url } = this.getConfig();
    const res = await fetch(`${url}/rest/v1/ceymira_clothing_products?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: this.headers()
    });
    return res.ok;
  },

  async pushAllProducts(products) {
    if (!products?.length) return false;
    const { url } = this.getConfig();
    const res = await fetch(`${url}/rest/v1/ceymira_clothing_products`, {
      method: 'POST',
      headers: this.headers({ Prefer: 'resolution=merge-duplicates' }),
      body: JSON.stringify(products)
    });
    return res.ok;
  },

  async uploadImageFile(file) {
    const { url, anonKey } = this.getConfig();
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
    const filePath = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const res = await fetch(`${url}/storage/v1/object/${STORAGE_BUCKET}/${filePath}`, {
      method: 'POST',
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        'Content-Type': file.type || 'image/jpeg',
        'x-upsert': 'true'
      },
      body: file
    });
    if (!res.ok) throw new Error('Cloud Storage upload failed');
    return `${url}/storage/v1/object/public/${STORAGE_BUCKET}/${filePath}`;
  },

  async logAudit(entry) {
    try {
      const { url } = this.getConfig();
      await fetch(`${url}/rest/v1/ceymira_clothing_audit_logs`, {
        method: 'POST',
        headers: this.headers(),
        body: JSON.stringify(entry)
      });
    } catch {
      // silent fallback
    }
  }
};
