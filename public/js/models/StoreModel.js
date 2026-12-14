import { CeymiraCloud } from '../../supabase-client.js';

export const StoreModel = {
  state: {
    products: [],
    orders: [],
    auditLogs: [],
    settings: {
      storeName: 'Ceymira Clothing',
      whatsappNumber: '94771234567',
      colomboDeliveryFee: 350,
      outstationDeliveryFee: 450,
      freeDeliveryThreshold: 8500,
      bankTransferDiscountPct: 5,
      bundleDiscountPct: 10
    },
    cart: JSON.parse(localStorage.getItem('ceymira_cart') || '[]'),
    wishlist: JSON.parse(localStorage.getItem('ceymira_wishlist') || '[]'),
    activeCategory: 'All',
    selectedSwatches: {},
    cardImageIndices: {},
    lang: localStorage.getItem('ceymira_lang') || 'en',
    adminToken: sessionStorage.getItem('ceymira_admin_jwt') || null,
    studioIndices: { top: 0, bottom: 0, accessory: 0 },
    studioSizes: {},
    crudImages: [],
    idleTimer: null
  },

  authHeaders(extra = {}) {
    const headers = { 'Content-Type': 'application/json', ...extra };
    if (this.state.adminToken) headers.Authorization = `Bearer ${this.state.adminToken}`;
    return headers;
  },

  async loadSettings() {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (data.settings) {
        this.state.settings = { ...this.state.settings, ...data.settings };
      }
      if (data.cloud?.url && data.cloud?.anonKey) {
        CeymiraCloud.saveConfig(data.cloud.url, data.cloud.anonKey);
        this.state.cloudConnected = Boolean(data.cloud.connected);
        const pill = document.getElementById('cloudStatusPill');
        if (pill) {
          pill.textContent = data.cloud.connected ? '☁️ Cloud Connected' : '💾 Local + Cloud Ready';
        }
      }
    } catch (e) {
      console.error('Settings load error:', e);
    }
    return this.state.settings;
  },

  async loadProducts() {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      if (Array.isArray(data.products) && data.products.length) {
        this.state.products = data.products;
        localStorage.setItem('ceymira_products_cache', JSON.stringify(data.products));
        return this.state.products;
      }
    } catch {
      // try cloud
    }
    try {
      const cloudProds = await CeymiraCloud.fetchProducts();
      if (Array.isArray(cloudProds) && cloudProds.length) {
        this.state.products = cloudProds;
        return this.state.products;
      }
    } catch {
      // fallback
    }
    this.state.products = JSON.parse(localStorage.getItem('ceymira_products_cache') || '[]');
    return this.state.products;
  },

  async loadOrders() {
    if (!this.state.adminToken) return [];
    const res = await fetch('/api/orders', { headers: this.authHeaders() });
    if (res.status === 401) throw new Error('UNAUTHORIZED');
    const data = await res.json();
    this.state.orders = data.orders || [];
    return this.state.orders;
  },

  async loadAuditLogs() {
    if (!this.state.adminToken) return [];
    const res = await fetch('/api/audit', { headers: this.authHeaders() });
    if (res.ok) {
      const data = await res.json();
      this.state.auditLogs = data.logs || [];
    }
    return this.state.auditLogs;
  },

  saveCart() {
    localStorage.setItem('ceymira_cart', JSON.stringify(this.state.cart));
  },

  saveWishlist() {
    localStorage.setItem('ceymira_wishlist', JSON.stringify(this.state.wishlist));
  }
};
