export const SupabaseRest = {
  getCredentials() {
    let url = (process.env.SUPABASE_URL || '').trim();
    let key = (process.env.SUPABASE_ANON_KEY || '').trim();
    if (url.includes('https://')) {
      url = url.slice(url.indexOf('https://'));
    }
    url = url.replace(/\/$/, '');
    if (key.includes('=') && !key.startsWith('eyJ') && !key.startsWith('sb_')) {
      key = key.split('=').slice(1).join('=').trim();
    }
    return { url, key, enabled: Boolean(url && key) };
  },

  headers(key, extra = {}) {
    return {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      ...extra
    };
  },

  async select(table, query = 'select=*') {
    const { url, key, enabled } = this.getCredentials();
    if (!enabled) return null;
    try {
      const res = await fetch(`${url}/rest/v1/${table}?${query}`, {
        headers: this.headers(key)
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  },

  async upsert(table, record) {
    const { url, key, enabled } = this.getCredentials();
    if (!enabled) return null;
    try {
      let res = await fetch(`${url}/rest/v1/${table}`, {
        method: 'POST',
        headers: this.headers(key, { Prefer: 'resolution=merge-duplicates,return=representation' }),
        body: JSON.stringify(record)
      });
      if (!res.ok && res.status === 400 && record && typeof record === 'object' && 'sizeSpecs' in record) {
        const clone = { ...record };
        delete clone.sizeSpecs;
        res = await fetch(`${url}/rest/v1/${table}`, {
          method: 'POST',
          headers: this.headers(key, { Prefer: 'resolution=merge-duplicates,return=representation' }),
          body: JSON.stringify(clone)
        });
      }
      if (!res.ok) return null;
      const rows = await res.json();
      return Array.isArray(rows) ? rows[0] : rows;
    } catch {
      return null;
    }
  },

  async patch(table, id, data) {
    const { url, key, enabled } = this.getCredentials();
    if (!enabled) return null;
    try {
      const res = await fetch(`${url}/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: this.headers(key, { Prefer: 'return=representation' }),
        body: JSON.stringify(data)
      });
      if (!res.ok) return null;
      const rows = await res.json();
      return Array.isArray(rows) ? rows[0] : rows;
    } catch {
      return null;
    }
  },

  async remove(table, id) {
    const { url, key, enabled } = this.getCredentials();
    if (!enabled) return false;
    try {
      const res = await fetch(`${url}/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: this.headers(key)
      });
      return res.ok;
    } catch {
      return false;
    }
  }
};
