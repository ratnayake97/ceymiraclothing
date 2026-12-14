export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatLkr(amount) {
  return `LKR ${Number(amount || 0).toLocaleString('en-LK')}`;
}

export function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2800);
}

export function getProductImages(p) {
  if (Array.isArray(p?.images) && p.images.length) return p.images;
  return p?.image ? [p.image] : ['/assets/products/linen-midi-dress.svg'];
}

export function getTotalStock(product) {
  return Object.values(product?.sizes || {}).reduce((sum, n) => sum + Number(n || 0), 0);
}
