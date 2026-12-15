import { CeymiraCloud } from '../../supabase-client.js';
import { StoreModel } from '../models/StoreModel.js';
import { StoreView } from '../views/StoreView.js';
import { AdminView } from '../views/AdminView.js';
import { escapeHtml, formatLkr, getProductImages, showToast } from '../utils.js';

const { state } = StoreModel;
let modalState = { productId: null, size: null, colorIdx: 0, imageIdx: 0 };

const I18N = {
  en: {
    nav_shop: 'Collection',
    nav_studio: 'Mix & Match Studio',
    nav_fit: 'Find My Fit',
    nav_wishlist: 'Wishlist',
    nav_admin: 'Admin Studio',
    bag_btn: 'Bag',
    hero_eyebrow: 'CURATED FOR SRI LANKAN GIRLS',
    hero_title: 'Effortless Tropical Elegance, Tailored for Every Moment.',
    hero_desc: 'Discover breathable pure linens, ready-to-wear saree blouses, modest silhouettes, and mix-and-match co-ords. Order seamlessly in seconds via WhatsApp.',
    hero_cta1: 'Explore Girls Collection',
    hero_cta2: '✨ Try Mix & Match Studio',
    shop_by_occasion: 'Shop by Mood:',
    trust_fit_title: 'Smart Fit Finder',
    trust_fit_desc: 'Get your exact Ceymira size in 10 seconds',
    trust_mix_title: 'Mix & Match 10% Off',
    trust_mix_desc: 'Pair Top + Bottom + Bag in our Outfit Studio',
    trust_wa_title: '1-Click WhatsApp Order',
    trust_wa_desc: 'Instant order receipt & friendly styling help',
    trust_del_title: 'Islandwide Delivery',
    trust_del_desc: 'Bank Transfer 5% Off or Cash on Delivery',
    catalog_title: 'Latest Arrivals & Essentials'
  },
  si: {
    nav_shop: 'ඇඳුම් එකතුව',
    nav_studio: 'Mix & Match Studio',
    nav_fit: 'නිවැරදි Size සොයන්න',
    nav_wishlist: 'කැමති ඒවා',
    nav_admin: 'Admin පුවරුව',
    bag_btn: 'බෑගය',
    hero_eyebrow: 'ශ්‍රී ලාංකේය යුවතියන් සඳහාම',
    hero_title: 'සෑම මොහොතකටම ගැළපෙන සුන්දර හා සැහැල්ලු විලාසිතා.',
    hero_desc: 'Pure Linen, Ready-to-wear සාරි හැට්ට, Modest ඇඳුම් සහ Co-ord Sets. තත්පර කිහිපයකින් WhatsApp හරහා පහසුවෙන් ඇණවුම් කරන්න.',
    hero_cta1: 'ඇඳුම් එකතුව බලන්න',
    hero_cta2: '✨ Mix & Match අත්හදා බලන්න',
    shop_by_occasion: 'අවස්ථාව අනුව:',
    trust_fit_title: 'Smart Fit Finder',
    trust_fit_desc: 'තත්පර 10න් ඔබේ නිවැරදි Size එක දැනගන්න',
    trust_mix_title: 'Mix & Match 10% වට්ටම්',
    trust_mix_desc: 'Top + Bottom + Bag එකට තෝරා වට්ටම් ගන්න',
    trust_wa_title: '1-Click WhatsApp ඇණවුම්',
    trust_wa_desc: 'සෘජුවම WhatsApp වෙත Order එක යවන්න',
    trust_del_title: 'දිවයින පුරා බෙදාහැරීම',
    trust_del_desc: 'Bank Transfer සඳහා 5% වට්ටම් හෝ COD',
    catalog_title: 'නවතම Girls විලාසිතා'
  }
};

const DISTRICT_TOWNS = {
  Colombo: ['Colombo 01-15', 'Nugegoda', 'Maharagama', 'Dehiwala', 'Mount Lavinia', 'Kottawa', 'Homagama', 'Malabe', 'Battaramulla', 'Rajagiriya', 'Moratuwa', 'Piliyandala', 'Kolonnawa', 'Kaduwela'],
  Gampaha: ['Gampaha', 'Negombo', 'Kadawatha', 'Kiribathgoda', 'Wattala', 'Kelaniya', 'Ja-Ela', 'Ragama', 'Minuwangoda', 'Nittambuwa', 'Veyangoda', 'Divulapitiya'],
  Kalutara: ['Kalutara', 'Panadura', 'Horana', 'Bandaragama', 'Beruwala', 'Aluthgama', 'Matugama', 'Wadduwa'],
  Kandy: ['Kandy City', 'Peradeniya', 'Katugastota', 'Gampola', 'Kundasale', 'Digana', 'Nawalapitiya', 'Akurana', 'Pilimatalawa'],
  Matale: ['Matale', 'Dambulla', 'Sigiriya', 'Galewela', 'Ukuwela', 'Rattota'],
  'Nuwara Eliya': ['Nuwara Eliya', 'Hatton', 'Talawakelle', 'Ginigathena', 'Walapane', 'Ragala'],
  Galle: ['Galle', 'Hikkaduwa', 'Ambalangoda', 'Unawatuna', 'Karapitiya', 'Elpitiya', 'Baddegama', 'Ahangama'],
  Matara: ['Matara', 'Weligama', 'Akuressa', 'Dikwella', 'Hakmana', 'Kamburupitiya'],
  Hambantota: ['Hambantota', 'Tangalle', 'Tissamaharama', 'Ambalantota', 'Beliatta', 'Walasmulla'],
  Jaffna: ['Jaffna', 'Nallur', 'Chavakachcheri', 'Point Pedro', 'Chunnakam'],
  Kilinochchi: ['Kilinochchi', 'Pallai', 'Poonakary'],
  Mannar: ['Mannar', 'Murunkan', 'Nanattan'],
  Vavuniya: ['Vavuniya', 'Cheddikulam', 'Nedunkeni'],
  Mullaitivu: ['Mullaitivu', 'Puthukkudiyiruppu', 'Oddusuddan'],
  Batticaloa: ['Batticaloa', 'Kattankudy', 'Eravur', 'Valaichchenai', 'Kaluvanchikudy'],
  Ampara: ['Ampara', 'Kalmunai', 'Akkaraipattu', 'Sainthamaruthu', 'Uhana'],
  Trincomalee: ['Trincomalee', 'Kinniya', 'Kantale', 'Mutur'],
  Kurunegala: ['Kurunegala', 'Kuliyapitiya', 'Narammala', 'Pannala', 'Wariyapola', 'Mawathagama', 'Nikaweratiya', 'Alawwa'],
  Puttalam: ['Puttalam', 'Chilaw', 'Wennappuwa', 'Marawila', 'Nattandiya', 'Dankotuwa'],
  Anuradhapura: ['Anuradhapura', 'Kekirawa', 'Tambuttegama', 'Medawachchiya', 'Eppawala'],
  Polonnaruwa: ['Polonnaruwa', 'Kaduruwela', 'Hingurakgoda', 'Medirigiriya'],
  Badulla: ['Badulla', 'Bandarawela', 'Ella', 'Haputale', 'Welimada', 'Mahiyanganaya'],
  Monaragala: ['Monaragala', 'Wellawaya', 'Bibile', 'Kataragama', 'Buttala'],
  Ratnapura: ['Ratnapura', 'Embilipitiya', 'Balangoda', 'Pelmadulla', 'Eheliyagoda', 'Kuruwita'],
  Kegalle: ['Kegalle', 'Mawanella', 'Warakapola', 'Rambukkana', 'Ruwanwella', 'Dehiowita']
};

function updateTownSuggestions() {
  const district = document.getElementById('chkZone')?.value || 'Colombo';
  const list = DISTRICT_TOWNS[district] || [];
  const datalist = document.getElementById('townSuggestions');
  if (datalist) {
    datalist.innerHTML = list.map((t) => `<option value="${escapeHtml(t)}"></option>`).join('');
  }
}

function onDistrictChange() {
  const townInput = document.getElementById('chkTown');
  if (townInput) townInput.value = '';
  updateTownSuggestions();
  renderCart();
}

async function initApp() {
  await Promise.all([StoreModel.loadSettings(), StoreModel.loadProducts()]);
  syncSettingsBanner();
  applyLanguage();
  StoreView.renderCategoryPills(state.activeCategory);
  renderCatalog();
  renderStudio();
  updateTownSuggestions();
  StoreView.renderCart(state);
  updateWishlistBadge();
  setupIdleAutoLock();
}

function syncSettingsBanner() {
  document.getElementById('annFreeText').textContent = `Free Islandwide Delivery above ${formatLkr(state.settings.freeDeliveryThreshold)}`;
  document.getElementById('studioBundlePct').textContent = `${state.settings.bundleDiscountPct}%`;
  document.getElementById('studioDiscLabel').textContent = `${state.settings.bundleDiscountPct}%`;
}

function toggleLanguage() {
  state.lang = state.lang === 'en' ? 'si' : 'en';
  localStorage.setItem('ceymira_lang', state.lang);
  applyLanguage();
}

function applyLanguage() {
  const dict = I18N[state.lang] || I18N.en;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });
  document.getElementById('langToggle').textContent = state.lang === 'en' ? 'EN / සිං' : 'සිං / EN';
}

function navigateTo(view) {
  document.querySelectorAll('.view-section').forEach((s) => s.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach((b) => b.classList.remove('active'));
  const target = document.getElementById(`view-${view}`);
  if (target) target.classList.add('active');
  const navBtn = document.querySelector(`.nav-link[data-view="${view}"]`);
  if (navBtn) navBtn.classList.add('active');

  if (view === 'wishlist') renderWishlist();
  if (view === 'studio') renderStudio();
  if (view === 'admin') renderAdminDashboard();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function quickFilterOccasion(occasion) {
  document.getElementById('occasionFilter').value = occasion;
  state.activeCategory = 'All';
  StoreView.renderCategoryPills(state.activeCategory);
  renderCatalog();
  document.getElementById('catalogSection').scrollIntoView({ behavior: 'smooth' });
}

function setCategory(cat) {
  state.activeCategory = cat;
  StoreView.renderCategoryPills(cat);
  renderCatalog();
}

function getFilteredProducts() {
  const query = (document.getElementById('searchInput').value || '').trim().toLowerCase();
  const occasion = document.getElementById('occasionFilter').value;
  const sort = document.getElementById('sortFilter').value;

  const list = state.products.filter((p) => {
    const matchCat = state.activeCategory === 'All' || p.category === state.activeCategory;
    const matchOcc = occasion === 'All' || p.occasion === occasion;
    const matchQuery =
      !query ||
      p.name.toLowerCase().includes(query) ||
      (p.sku || '').toLowerCase().includes(query) ||
      (p.fabric || '').toLowerCase().includes(query) ||
      (p.category || '').toLowerCase().includes(query);
    return matchCat && matchOcc && matchQuery;
  });

  if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
  else if (sort === 'newest') list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  else list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));

  return list;
}

function renderCatalog() {
  StoreView.renderCatalog(getFilteredProducts(), state);
}

function selectSwatch(productId, idx) {
  state.selectedSwatches[productId] = idx;
  renderCatalog();
  if (document.getElementById('view-wishlist').classList.contains('active')) renderWishlist();
}

function slideCardImage(productId, delta) {
  const p = state.products.find((item) => item.id === productId);
  if (!p) return;
  const images = getProductImages(p);
  if (images.length <= 1) return;
  if (!state.cardImageIndices) state.cardImageIndices = {};
  const cur = state.cardImageIndices[productId] || 0;
  state.cardImageIndices[productId] = (cur + delta + images.length) % images.length;
  renderCatalog();
  if (document.getElementById('view-wishlist').classList.contains('active')) renderWishlist();
}

function toggleWishlist(id) {
  const idx = state.wishlist.indexOf(id);
  if (idx === -1) {
    state.wishlist.push(id);
    showToast('Added to Wishlist ❤️');
  } else {
    state.wishlist.splice(idx, 1);
    showToast('Removed from Wishlist');
  }
  StoreModel.saveWishlist();
  updateWishlistBadge();
  renderCatalog();
  if (document.getElementById('view-wishlist').classList.contains('active')) renderWishlist();
}

function updateWishlistBadge() {
  document.getElementById('wishlistCount').textContent = state.wishlist.length;
}

function renderWishlist() {
  const items = state.products.filter((p) => state.wishlist.includes(p.id));
  StoreView.renderWishlist(items, state);
}

function openProductModal(id) {
  const p = state.products.find((item) => item.id === id);
  if (!p) return;
  const sizesEntries = Object.entries(p.sizes || {});
  const firstAvail = sizesEntries.find(([, qty]) => qty > 0 || p.isPreOrder)?.[0] || sizesEntries[0]?.[0] || 'M';
  modalState = { productId: id, size: firstAvail, colorIdx: state.selectedSwatches[id] || 0, imageIdx: 0 };
  StoreView.renderProductModal(p, modalState);
  document.getElementById('productModal').classList.add('open');
}

function setModalImage(idx) {
  modalState.imageIdx = idx;
  const p = state.products.find((item) => item.id === modalState.productId);
  if (p) StoreView.renderProductModal(p, modalState);
}

let touchStartX = 0;

function handleGalleryTouchStart(e) {
  touchStartX = e.changedTouches?.[0]?.screenX || 0;
}

function handleGalleryTouchEnd(e) {
  const endX = e.changedTouches?.[0]?.screenX || 0;
  const diff = touchStartX - endX;
  if (Math.abs(diff) > 35) {
    slideModalImage(diff > 0 ? 1 : -1);
  }
}

function slideModalImage(delta) {
  const p = state.products.find((item) => item.id === modalState.productId);
  if (!p) return;
  const images = getProductImages(p);
  if (images.length <= 1) return;
  modalState.imageIdx = (modalState.imageIdx + delta + images.length) % images.length;
  StoreView.renderProductModal(p, modalState);
}

function setModalColor(idx) {
  modalState.colorIdx = idx;
  const p = state.products.find((item) => item.id === modalState.productId);
  if (p) StoreView.renderProductModal(p, modalState);
}

function setModalSize(sz) {
  modalState.size = sz;
  const p = state.products.find((item) => item.id === modalState.productId);
  if (p) StoreView.renderProductModal(p, modalState);
}

function addModalItemToBag() {
  const p = state.products.find((item) => item.id === modalState.productId);
  if (!p) return;
  const colorName = p.colors?.[modalState.colorIdx]?.name || 'Default';
  addToCart(p, modalState.size, colorName, 1);
  closeModal('productModal');
  toggleCart(true);
}

function instantWhatsappModalOrder() {
  const p = state.products.find((item) => item.id === modalState.productId);
  if (!p) return;
  const colorName = p.colors?.[modalState.colorIdx]?.name || 'Default';
  const msg = `✨ *CEYMIRA CLOTHING - INSTANT ORDER* ✨\n\n• *Item:* ${p.name} (${p.sku})\n• *Size:* ${modalState.size}\n• *Color:* ${colorName}\n• *Price:* ${formatLkr(p.price)}\n${p.isPreOrder ? '• *Type:* Pre-Order (4-6 Days)\n' : ''}\nHi Ceymira team! I would like to order this item. Please confirm availability.`;
  openWhatsAppUrl(msg);
}

function quickWhatsappSingle(id) {
  const p = state.products.find((item) => item.id === id);
  if (!p) return;
  const colorIdx = state.selectedSwatches[id] || 0;
  const colorName = p.colors?.[colorIdx]?.name || 'Default';
  const msg = `Hi Ceymira Clothing! 🌸 I'm interested in:\n• *${p.name}* (${p.sku})\n• Color: ${colorName}\n• Price: ${formatLkr(p.price)}\nCould you help me with sizing & delivery?`;
  openWhatsAppUrl(msg);
}

function getStudioPool(role) {
  const exact = state.products.filter((p) => p.outfitRole === role);
  return exact.length ? exact : state.products;
}

function getSelectedStudioItems() {
  const roles = [
    { key: 'top', label: '1. Top / Saree Blouse' },
    { key: 'bottom', label: '2. Bottom / Skirt' },
    { key: 'accessory', label: '3. Bag / Accessory' }
  ];
  return roles
    .map((r) => {
      const pool = getStudioPool(r.key);
      if (!pool.length) return null;
      const item = pool[state.studioIndices[r.key] % pool.length];
      const sizes = Object.keys(item.sizes || {});
      const size = state.studioSizes[r.key] && sizes.includes(state.studioSizes[r.key]) ? state.studioSizes[r.key] : sizes[0] || 'M';
      state.studioSizes[r.key] = size;
      return { role: r.key, label: r.label, item, size };
    })
    .filter(Boolean);
}

function renderStudio() {
  StoreView.renderStudio(getSelectedStudioItems(), state.settings.bundleDiscountPct);
}

function cycleStudio(role, delta) {
  const pool = getStudioPool(role);
  if (!pool.length) return;
  state.studioIndices[role] = (state.studioIndices[role] + delta + pool.length) % pool.length;
  renderStudio();
}

function setStudioSize(role, sz) {
  state.studioSizes[role] = sz;
}

function randomizeOutfit() {
  let changed = false;
  ['top', 'bottom', 'accessory'].forEach((role) => {
    const pool = getStudioPool(role);
    if (pool.length > 1) {
      const current = state.studioIndices[role] % pool.length;
      let next = Math.floor(Math.random() * pool.length);
      if (next === current) {
        next = (current + 1) % pool.length;
      }
      state.studioIndices[role] = next;
      changed = true;
    }
  });
  renderStudio();
  document.querySelectorAll('.studio-slot-card').forEach((card) => {
    card.classList.remove('shuffle-pop');
    void card.offsetWidth;
    card.classList.add('shuffle-pop');
  });
  showToast(
    changed
      ? `✨ Fresh outfit styled for you! (${state.settings.bundleDiscountPct || 10}% Bundle Off)`
      : '✨ Styled with your available pieces! Add more Tops/Bottoms/Bags in Admin to unlock more mixes.'
  );
}

function addOutfitToBag() {
  getSelectedStudioItems().forEach(({ item, size }) => {
    addToCart(item, size, item.colors?.[0]?.name || 'Default', 1);
  });
  showToast('Complete Outfit added to your Bag! 10% Bundle Discount applies ✨');
  toggleCart(true);
}

function sendOutfitToWhatsApp() {
  const items = getSelectedStudioItems();
  const orig = items.reduce((s, x) => s + x.item.price, 0);
  const discPct = Number(state.settings.bundleDiscountPct || 10);
  const final = orig - Math.round((orig * discPct) / 100);
  const lines = items.map((x, i) => `${i + 1}. *${x.item.name}* (Size: ${x.size}) - ${formatLkr(x.item.price)}`).join('\n');
  const msg = `✨ *CEYMIRA MIX & MATCH OUTFIT* ✨\n\n${lines}\n\n• Original: ${formatLkr(orig)}\n• Bundle Discount (${discPct}%): Applied\n• *Outfit Total: ${formatLkr(final)}*\n\nHi Ceymira! Please confirm this curated outfit for me.`;
  openWhatsAppUrl(msg);
}

function openFitModal(productId = null) {
  const select = document.getElementById('fitProductSelect');
  if (select) {
    select.innerHTML = [
      ...state.products.map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)} (${escapeHtml(p.category)})</option>`),
      `<option value="">General Ceymira Fit</option>`
    ].join('');
    if (productId) select.value = productId;
  }
  const box = document.getElementById('fitResultBox');
  if (box) box.style.display = 'none';
  document.getElementById('fitModal').classList.add('open');
}

function applyRecommendedFitSize(productId, size) {
  closeModal('fitModal');
  const modal = document.getElementById('productModal');
  if (modal && modal.classList.contains('open') && modalState.productId === productId) {
    setModalSize(size);
  } else {
    openProductModal(productId);
    setModalSize(size);
  }
  showToast(`Selected recommended size ${size}`);
}

function calculateFit() {
  const productId = document.getElementById('fitProductSelect')?.value || '';
  const product = state.products.find((p) => p.id === productId);
  const h = Number(document.getElementById('fitHeight').value || 160);
  const w = Number(document.getElementById('fitWeight').value || 54);
  const rawBust = Number(document.getElementById('fitBust').value || 0);
  const rawWaist = Number(document.getElementById('fitWaist').value || 0);
  const pref = document.getElementById('fitPref').value;

  const bmi = w / ((h / 100) * (h / 100));
  const estBust = rawBust > 0 ? rawBust : Math.round((25 + bmi * 0.45) * 2) / 2;
  const estWaist = rawWaist > 0 ? rawWaist : Math.round((19 + bmi * 0.42) * 2) / 2;
  const ease = pref === 'fitted' ? 0 : pref === 'relaxed' ? 2.5 : 1.2;

  const neededBust = estBust + ease;
  const neededWaist = estWaist + ease;

  const defaultSpecs = {
    XS: { bust: 32, waist: 25 },
    S: { bust: 34, waist: 27 },
    M: { bust: 36, waist: 29 },
    L: { bust: 38.5, waist: 31.5 },
    XL: { bust: 41, waist: 34 },
    'Free Size (S-L)': { bust: 38, waist: 32 },
    'Plus Free (XL-2XL)': { bust: 43, waist: 37 },
    'One Size': { bust: 40, waist: 34 }
  };

  let rec = 'M';
  let note = 'Balanced tailored silhouette for everyday comfort.';

  if (product) {
    const availSizes = Object.keys(product.sizes || {});
    const specs = product.sizeSpecs || {};
    const cat = (product.category || '').toLowerCase();
    const isBottom = cat.includes('bottom') || cat.includes('skirt');
    const isTop = cat.includes('top') || cat.includes('blouse');

    const candidates = availSizes.map((sz) => {
      const key = sz.startsWith('Free Size') ? 'Free' : sz;
      const itemSpec = specs[sz] || specs[key] || defaultSpecs[sz] || { bust: 36, waist: 29 };
      const gBust = Number(itemSpec.bust || defaultSpecs[sz]?.bust || 36);
      const gWaist = Number(itemSpec.waist || defaultSpecs[sz]?.waist || 29);

      let diff = 0;
      if (isBottom) diff = gWaist - neededWaist;
      else if (isTop) diff = gBust - neededBust;
      else diff = Math.min(gBust - neededBust, gWaist - neededWaist);

      return { sz, diff, gBust, gWaist };
    });

    const fitting = candidates.filter((c) => c.diff >= -0.4).sort((a, b) => a.diff - b.diff);
    if (fitting.length) {
      rec = fitting[0].sz;
    } else if (candidates.length) {
      rec = candidates.sort((a, b) => b.diff - a.diff)[0].sz;
    }
    note = `Matched specifically for "${product.name}" (${product.category}) with a ${pref} fit.`;
  } else {
    let score = bmi;
    if (rawBust >= 40) score += 4;
    else if (rawBust >= 36) score += 1.5;
    if (pref === 'fitted') score -= 1.2;
    if (pref === 'relaxed') score += 1.4;

    if (score < 19) { rec = 'XS'; note = 'Petite & slim proportions.'; }
    else if (score < 21.8) { rec = 'S'; note = 'Standard small fit (UK 6–8 equivalent).'; }
    else if (score < 25) { rec = 'M'; note = 'Standard medium fit (UK 10–12 equivalent).'; }
    else if (score < 28.5) { rec = 'L'; note = 'Comfortable large fit (UK 14 equivalent).'; }
    else { rec = 'XL'; note = 'Generous relaxed fit (UK 16–18 equivalent).'; }
  }

  const box = document.getElementById('fitResultBox');
  box.style.display = 'block';
  box.innerHTML = `
    <strong>Recommended Size: <span style="font-size:1.25rem; color:var(--accent-dark);">${escapeHtml(rec)}</span></strong>
    <p class="muted" style="margin-top:4px;">${escapeHtml(note)}</p>
    ${product ? `<button class="btn btn-primary btn-sm" style="margin-top:10px;" onclick="applyRecommendedFitSize('${escapeHtml(product.id)}', '${escapeHtml(rec)}')">Select Size ${escapeHtml(rec)} on This Item</button>` : ''}
  `;
}

function addToCart(product, size, color, qty) {
  const existing = state.cart.find((c) => c.id === product.id && c.size === size && c.color === color);
  if (existing) existing.qty += qty;
  else {
    state.cart.push({
      id: product.id,
      sku: product.sku,
      name: product.name,
      price: product.price,
      image: getProductImages(product)[0],
      size,
      color,
      qty
    });
  }
  StoreModel.saveCart();
  StoreView.renderCart(state);
  const badge = document.getElementById('cartCount');
  if (badge) {
    badge.classList.remove('pop');
    void badge.offsetWidth;
    badge.classList.add('pop');
  }
  showToast(`Added ${product.name} to Bag`);
}

function updateCartQty(index, delta) {
  if (!state.cart[index]) return;
  state.cart[index].qty += delta;
  if (state.cart[index].qty <= 0) state.cart.splice(index, 1);
  StoreModel.saveCart();
  StoreView.renderCart(state);
}

function toggleCart(open) {
  document.getElementById('cartDrawer').classList.toggle('open', open);
  document.getElementById('cartBackdrop').classList.toggle('open', open);
}

function renderCart() {
  StoreView.renderCart(state);
}

async function checkoutViaWhatsApp() {
  if (!state.cart.length) return;
  const customerName = document.getElementById('chkName').value.trim();
  const customerPhone = document.getElementById('chkPhone').value.trim();
  const altPhone = document.getElementById('chkPhone2').value.trim();
  const district = document.getElementById('chkZone').value || 'Colombo';
  const homeTown = document.getElementById('chkTown').value.trim();
  const address = document.getElementById('chkAddress').value.trim();
  const paymentMethod = document.getElementById('chkPayment').value;

  if (!customerName || !customerPhone || !homeTown || !address) {
    showToast('Please enter Name, Home Town, Delivery Address & Mobile 1');
    return;
  }

  const totalCount = state.cart.reduce((s, c) => s + c.qty, 0);
  const subtotal = state.cart.reduce((s, c) => s + c.price * c.qty, 0);
  const threshold = Number(state.settings.freeDeliveryThreshold || 8500);
  const baseDelivery = district === 'Colombo' ? Number(state.settings.colomboDeliveryFee) : Number(state.settings.outstationDeliveryFee);
  const deliveryFee = subtotal >= threshold ? 0 : baseDelivery;

  let discount = 0;
  if (totalCount >= 2) discount += Math.round((subtotal * Number(state.settings.bundleDiscountPct || 10)) / 100);
  if (paymentMethod === 'Bank Transfer') discount += Math.round((subtotal * Number(state.settings.bankTransferDiscountPct || 5)) / 100);
  const total = Math.max(0, subtotal - discount + deliveryFee);

  let orderNumber = `CEY-${Math.floor(1000 + Math.random() * 9000)}`;
  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName,
        customerPhone,
        altPhone,
        district,
        homeTown,
        address,
        paymentMethod,
        items: state.cart,
        subtotal,
        discount,
        deliveryFee,
        total
      })
    });
    const data = await res.json();
    if (data.order?.orderNumber) orderNumber = data.order.orderNumber;
  } catch (e) {
    console.error('Order log warning:', e);
  }

  const itemLines = state.cart
    .map((c, i) => `${i + 1}. *${c.name}* (${c.size} | ${c.color}) × ${c.qty} = ${formatLkr(c.price * c.qty)}`)
    .join('\n');

  const waMsg = `🌸 *CEYMIRA CLOTHING - NEW ORDER (${orderNumber})* 🌸\n\n*Items Ordered:*\n${itemLines}\n\n• Subtotal: ${formatLkr(subtotal)}\n• Savings: -${formatLkr(discount)}\n• Delivery (${district}): ${deliveryFee === 0 ? 'FREE' : formatLkr(deliveryFee)}\n• *Total: ${formatLkr(total)}*\n• Payment: ${paymentMethod}\n\n*Customer Details:*\n• Name: ${customerName}\n• Mobile 1: ${customerPhone}${altPhone ? `\n• Mobile 2: ${altPhone}` : ''}\n• District: ${district}\n• Home Town: ${homeTown}\n• Address: ${address}`;

  openWhatsAppUrl(waMsg);
  state.cart = [];
  StoreModel.saveCart();
  StoreView.renderCart(state);
  toggleCart(false);
  showToast(`Order ${orderNumber} logged & opening WhatsApp!`);
}

function openWhatsAppUrl(message) {
  const num = String(state.settings.whatsappNumber || '94771234567').replace(/\D/g, '');
  window.open(`https://wa.me/${num}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
}

function openWhatsAppConcierge() {
  openWhatsAppUrl('Hi Ceymira Clothing! 🌸 I need some help choosing an outfit / size.');
}

function openAdminGate() {
  if (state.adminToken) {
    navigateTo('admin');
    return;
  }
  document.getElementById('pinError').style.display = 'none';
  document.getElementById('adminPinInput').value = '';
  document.getElementById('pinModal').classList.add('open');
}

async function verifyAdminPin(e) {
  e.preventDefault();
  const pin = document.getElementById('adminPinInput').value;
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pin })
  });
  const data = await res.json().catch(() => ({}));
  if (res.ok && data.valid && data.token) {
    state.adminToken = data.token;
    sessionStorage.setItem('ceymira_admin_jwt', data.token);
    closeModal('pinModal');
    navigateTo('admin');
    showToast('Admin Studio unlocked (JWT Session Active) 🔐');
  } else {
    const errEl = document.getElementById('pinError');
    errEl.textContent = data.message || 'Incorrect PIN. Please try again.';
    errEl.style.display = 'block';
  }
}

function lockAdminStudio(silent = false) {
  state.adminToken = null;
  sessionStorage.removeItem('ceymira_admin_jwt');
  if (document.getElementById('view-admin').classList.contains('active')) navigateTo('shop');
  if (!silent) showToast('Admin Studio locked 🔒');
}

function setupIdleAutoLock() {
  const reset = () => {
    clearTimeout(state.idleTimer);
    if (state.adminToken) {
      state.idleTimer = setTimeout(() => {
        if (state.adminToken) {
          lockAdminStudio(true);
          showToast('Admin Studio auto-locked after 5 min inactivity 🔒');
        }
      }, 5 * 60 * 1000);
    }
  };
  ['click', 'keydown', 'mousemove'].forEach((evt) => window.addEventListener(evt, reset));
}

function switchAdminTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
  document.querySelectorAll('.admin-tab-panel').forEach((p) => p.classList.remove('active'));
  document.querySelector(`.tab-btn[data-tab="${tabName}"]`).classList.add('active');
  document.getElementById(`admin-tab-${tabName}`).classList.add('active');
  if (tabName === 'orders') AdminView.renderOrders(state.orders);
  if (tabName === 'settings') populateSettingsForm();
  if (tabName === 'cloud') populateCloudForm();
  if (tabName === 'security') AdminView.renderAuditLogs(state.auditLogs);
}

async function renderAdminDashboard() {
  try {
    await Promise.all([StoreModel.loadProducts(), StoreModel.loadOrders(), StoreModel.loadAuditLogs()]);
  } catch (e) {
    if (e.message === 'UNAUTHORIZED') {
      lockAdminStudio(true);
      return;
    }
  }
  AdminView.renderKpis(state);
  AdminView.renderInventory(state.products);
  AdminView.renderOrders(state.orders);
  AdminView.renderAuditLogs(state.auditLogs);
  populateSettingsForm();
  populateCloudForm();
}

function renderAdminInventory() {
  AdminView.renderInventory(state.products);
}

function setCrudCoverImage(idx) {
  const [chosen] = state.crudImages.splice(idx, 1);
  state.crudImages.unshift(chosen);
  AdminView.renderCrudImagesPreview(state.crudImages);
}

function removeCrudImage(idx) {
  state.crudImages.splice(idx, 1);
  AdminView.renderCrudImagesPreview(state.crudImages);
}

function addCrudImageUrl() {
  const input = document.getElementById('crudImageUrl');
  const url = input.value.trim();
  if (!url) return;
  state.crudImages.push(url);
  input.value = '';
  AdminView.renderCrudImagesPreview(state.crudImages);
}

async function previewCrudFiles(event) {
  const files = Array.from(event.target.files || []);
  for (const file of files) {
    try {
      const cloudUrl = await CeymiraCloud.uploadImageFile(file);
      state.crudImages.push(cloudUrl);
      showToast('Uploaded photo to Supabase Cloud Storage ☁️');
    } catch {
      const b64 = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
      });
      state.crudImages.push(b64);
    }
  }
  AdminView.renderCrudImagesPreview(state.crudImages);
  event.target.value = '';
}

function openProductForm(productId = null) {
  document.getElementById('crudImageFile').value = '';
  document.getElementById('crudImageUrl').value = '';
  const isEdit = Boolean(productId);
  document.getElementById('crudModalTitle').textContent = isEdit ? 'Edit Girls Item' : 'Add New Girls Item';
  document.getElementById('crudSaveBtn').textContent = isEdit ? 'Update Product' : 'Create Product';

  if (isEdit) {
    const p = state.products.find((x) => x.id === productId);
    if (!p) return;
    document.getElementById('crudId').value = p.id;
    document.getElementById('crudName').value = p.name;
    document.getElementById('crudSku').value = p.sku || '';
    document.getElementById('crudCategory').value = p.category;
    document.getElementById('crudOccasion').value = p.occasion || 'Brunch & Casual';
    document.getElementById('crudPrice').value = p.price;
    document.getElementById('crudComparePrice').value = p.compareAtPrice || '';
    document.getElementById('crudFabric').value = p.fabric || '';
    document.getElementById('crudOutfitRole').value = p.outfitRole || 'dress';
    document.getElementById('crudDesc').value = p.description || '';
    document.getElementById('szXS').value = p.sizes?.XS ?? 0;
    document.getElementById('szS').value = p.sizes?.S ?? 0;
    document.getElementById('szM').value = p.sizes?.M ?? 0;
    document.getElementById('szL').value = p.sizes?.L ?? 0;
    document.getElementById('szXL').value = p.sizes?.XL ?? 0;
    document.getElementById('szFree').value = p.sizes?.['Free Size (S-L)'] ?? p.sizes?.['One Size'] ?? 0;
    ['XS', 'S', 'M', 'L', 'XL', 'Free'].forEach((k) => {
      const specKey = k === 'Free' ? (p.sizeSpecs?.['Free Size (S-L)'] ? 'Free Size (S-L)' : 'Free') : k;
      document.getElementById(`spBust${k}`).value = p.sizeSpecs?.[specKey]?.bust ?? '';
      document.getElementById(`spWaist${k}`).value = p.sizeSpecs?.[specKey]?.waist ?? '';
    });
    document.getElementById('crudColors').value = (p.colors || []).map((c) => `${c.name}:${c.hex}`).join(', ');
    document.getElementById('crudNew').checked = Boolean(p.isNewArrival);
    document.getElementById('crudFeatured').checked = Boolean(p.isFeatured);
    document.getElementById('crudPreOrder').checked = Boolean(p.isPreOrder);
    state.crudImages = [...getProductImages(p)];
  } else {
    document.getElementById('crudForm').reset();
    document.getElementById('crudId').value = '';
    document.getElementById('crudColors').value = 'Terracotta Rose:#C26D53, Warm Ivory:#EDE6DB, Sage Olive:#5E7161';
    document.getElementById('szS').value = 5;
    document.getElementById('szM').value = 8;
    document.getElementById('szL').value = 5;
    state.crudImages = ['/assets/products/linen-midi-dress.svg'];
  }

  AdminView.renderCrudImagesPreview(state.crudImages);
  document.getElementById('crudModal').classList.add('open');
}

async function submitProductCrud(e) {
  e.preventDefault();
  const id = document.getElementById('crudId').value;

  const sizes = {};
  const xs = Number(document.getElementById('szXS').value || 0);
  const s = Number(document.getElementById('szS').value || 0);
  const m = Number(document.getElementById('szM').value || 0);
  const l = Number(document.getElementById('szL').value || 0);
  const xl = Number(document.getElementById('szXL').value || 0);
  const free = Number(document.getElementById('szFree').value || 0);

  if (xs > 0) sizes.XS = xs;
  if (s > 0) sizes.S = s;
  if (m > 0) sizes.M = m;
  if (l > 0) sizes.L = l;
  if (xl > 0) sizes.XL = xl;
  if (free > 0) sizes['Free Size (S-L)'] = free;
  if (!Object.keys(sizes).length) sizes.M = 0;

  const sizeSpecs = {};
  [
    { id: 'XS', key: 'XS' },
    { id: 'S', key: 'S' },
    { id: 'M', key: 'M' },
    { id: 'L', key: 'L' },
    { id: 'XL', key: 'XL' },
    { id: 'Free', key: 'Free Size (S-L)' }
  ].forEach(({ id: k, key }) => {
    const bust = Number(document.getElementById(`spBust${k}`)?.value || 0);
    const waist = Number(document.getElementById(`spWaist${k}`)?.value || 0);
    if (bust > 0 || waist > 0) {
      sizeSpecs[key] = { ...(bust > 0 ? { bust } : {}), ...(waist > 0 ? { waist } : {}) };
    }
  });

  const colors = document
    .getElementById('crudColors')
    .value.split(',')
    .map((part) => {
      const [name, hex] = part.split(':').map((x) => x.trim());
      return name ? { name, hex: hex || '#EDE6DB' } : null;
    })
    .filter(Boolean);

  const images = state.crudImages.length ? state.crudImages : ['/assets/products/linen-midi-dress.svg'];
  const payload = {
    name: document.getElementById('crudName').value.trim(),
    sku: document.getElementById('crudSku').value.trim(),
    category: document.getElementById('crudCategory').value,
    occasion: document.getElementById('crudOccasion').value,
    price: Number(document.getElementById('crudPrice').value),
    compareAtPrice: document.getElementById('crudComparePrice').value ? Number(document.getElementById('crudComparePrice').value) : null,
    fabric: document.getElementById('crudFabric').value.trim(),
    outfitRole: document.getElementById('crudOutfitRole').value,
    description: document.getElementById('crudDesc').value.trim(),
    image: images[0],
    images,
    sizes,
    sizeSpecs,
    colors,
    isNewArrival: document.getElementById('crudNew').checked,
    isFeatured: document.getElementById('crudFeatured').checked,
    isPreOrder: document.getElementById('crudPreOrder').checked
  };

  const url = id ? `/api/products/${encodeURIComponent(id)}` : '/api/products';
  const method = id ? 'PUT' : 'POST';

  const res = await fetch(url, {
    method,
    headers: StoreModel.authHeaders(),
    body: JSON.stringify(payload)
  });

  if (res.status === 401) {
    lockAdminStudio();
    return;
  }

  if (res.ok) {
    const saved = await res.json();
    if (saved.product) CeymiraCloud.upsertProduct(saved.product).catch(() => {});
    closeModal('crudModal');
    await renderAdminDashboard();
    renderCatalog();
    showToast(id ? 'Product updated with multi-photos!' : 'New girls item added!');
  } else {
    showToast('Error saving product');
  }
}

async function deleteProduct(id, name) {
  if (!confirm(`Delete "${name}" from Ceymira inventory?`)) return;
  const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: StoreModel.authHeaders()
  });
  if (res.ok) {
    CeymiraCloud.deleteProduct(id).catch(() => {});
    await renderAdminDashboard();
    renderCatalog();
    showToast('Product deleted');
  }
}

async function clearAllProducts() {
  if (!state.products.length) {
    showToast('Inventory is already empty');
    return;
  }
  if (!confirm(`Are you sure you want to delete ALL ${state.products.length} items from Ceymira inventory and Cloud?`)) return;
  const ids = state.products.map((p) => p.id);
  for (const id of ids) {
    await fetch(`/api/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: StoreModel.authHeaders()
    }).catch(() => {});
    await CeymiraCloud.deleteProduct(id).catch(() => {});
  }
  localStorage.removeItem('ceymira_products_cache');
  state.products = [];
  await renderAdminDashboard();
  renderCatalog();
  renderStudio();
  showToast('All dummy/test items cleared! Ready for your real Frocks & Blouses ✨');
}

async function updateOrderStatus(id, status) {
  await fetch(`/api/orders/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: StoreModel.authHeaders(),
    body: JSON.stringify({ status })
  });
  showToast(`Order marked as ${status}`);
}

async function deleteOrder(id) {
  if (!confirm('Remove this order record?')) return;
  await fetch(`/api/orders/${encodeURIComponent(id)}`, { method: 'DELETE', headers: StoreModel.authHeaders() });
  await renderAdminDashboard();
}

async function changeAdminPinSecure(e) {
  e.preventDefault();
  const newPin = document.getElementById('secNewPin').value.trim();
  const res = await fetch('/api/auth/change-pin', {
    method: 'POST',
    headers: StoreModel.authHeaders(),
    body: JSON.stringify({ newPin })
  });
  if (res.ok) {
    document.getElementById('secNewPin').value = '';
    await StoreModel.loadAuditLogs();
    AdminView.renderAuditLogs(state.auditLogs);
    showToast('Admin PIN updated & hashed securely 🔐');
  } else {
    showToast('Failed to update PIN');
  }
}

function populateCloudForm() {
  const cfg = CeymiraCloud.getConfig();
  document.getElementById('cloudUrl').value = cfg.url || '';
  document.getElementById('cloudKey').value = cfg.anonKey || '';
}

async function saveAndTestCloud() {
  const url = document.getElementById('cloudUrl').value;
  const key = document.getElementById('cloudKey').value;
  CeymiraCloud.saveConfig(url, key);
  const res = await CeymiraCloud.testConnection();
  const box = document.getElementById('cloudTestResult');
  box.style.display = 'block';
  box.innerHTML = `<strong>${res.ok ? '✅ Cloud Connected' : '⚠️ Cloud Status'}</strong><p class="muted" style="margin-top:4px;">${escapeHtml(res.message)}</p>`;
  document.getElementById('cloudStatusPill').textContent = res.ok ? '☁️ Cloud Connected' : '💾 Local + Cloud Ready';
}

async function syncLocalToCloud() {
  const ok = await CeymiraCloud.pushAllProducts(state.products);
  showToast(ok ? `Synced ${state.products.length} products to Supabase Cloud! ☁️` : 'Create Supabase tables first using SQL Schema.');
}

async function copySupabaseSchema() {
  const sql = `-- Run supabase-schema.sql in Supabase Dashboard -> SQL Editor`;
  await navigator.clipboard?.writeText(sql).catch(() => {});
  showToast('Open supabase-schema.sql in your project folder & run in Supabase SQL Editor!');
}

function populateSettingsForm() {
  document.getElementById('setStoreName').value = state.settings.storeName || 'Ceymira Clothing';
  document.getElementById('setWhatsapp').value = state.settings.whatsappNumber || '94771234567';
  document.getElementById('setColomboFee').value = state.settings.colomboDeliveryFee ?? 350;
  document.getElementById('setOutstationFee').value = state.settings.outstationDeliveryFee ?? 450;
  document.getElementById('setFreeThreshold').value = state.settings.freeDeliveryThreshold ?? 8500;
  document.getElementById('setBankDiscount').value = state.settings.bankTransferDiscountPct ?? 5;
  document.getElementById('setBundleDiscount').value = state.settings.bundleDiscountPct ?? 10;
}

async function saveSettings(e) {
  e.preventDefault();
  const payload = {
    storeName: document.getElementById('setStoreName').value.trim(),
    whatsappNumber: document.getElementById('setWhatsapp').value.trim(),
    colomboDeliveryFee: Number(document.getElementById('setColomboFee').value),
    outstationDeliveryFee: Number(document.getElementById('setOutstationFee').value),
    freeDeliveryThreshold: Number(document.getElementById('setFreeThreshold').value),
    bankTransferDiscountPct: Number(document.getElementById('setBankDiscount').value),
    bundleDiscountPct: Number(document.getElementById('setBundleDiscount').value)
  };
  const newPin = document.getElementById('setAdminPin').value.trim();
  if (newPin) payload.adminPin = newPin;

  const res = await fetch('/api/settings', {
    method: 'PUT',
    headers: StoreModel.authHeaders(),
    body: JSON.stringify(payload)
  });
  if (res.ok) {
    await StoreModel.loadSettings();
    syncSettingsBanner();
    StoreView.renderCart(state);
    document.getElementById('setAdminPin').value = '';
    showToast('Store & WhatsApp settings saved!');
  }
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

function closeModalOnBackdrop(event, id) {
  if (event.target.id === id) closeModal(id);
}

Object.assign(window, {
  navigateTo,
  toggleLanguage,
  toggleCart,
  quickFilterOccasion,
  setCategory,
  renderCatalog,
  selectSwatch,
  slideCardImage,
  toggleWishlist,
  openProductModal,
  setModalImage,
  slideModalImage,
  handleGalleryTouchStart,
  handleGalleryTouchEnd,
  setModalColor,
  setModalSize,
  addModalItemToBag,
  instantWhatsappModalOrder,
  quickWhatsappSingle,
  cycleStudio,
  setStudioSize,
  randomizeOutfit,
  addOutfitToBag,
  sendOutfitToWhatsApp,
  openFitModal,
  applyRecommendedFitSize,
  calculateFit,
  updateCartQty,
  renderCart,
  onDistrictChange,
  checkoutViaWhatsApp,
  openWhatsAppConcierge,
  openAdminGate,
  verifyAdminPin,
  lockAdminStudio,
  switchAdminTab,
  renderAdminInventory,
  openProductForm,
  previewCrudFiles,
  addCrudImageUrl,
  setCrudCoverImage,
  removeCrudImage,
  submitProductCrud,
  deleteProduct,
  clearAllProducts,
  updateOrderStatus,
  deleteOrder,
  changeAdminPinSecure,
  saveAndTestCloud,
  syncLocalToCloud,
  copySupabaseSchema,
  saveSettings,
  closeModal,
  closeModalOnBackdrop
});

window.addEventListener('keydown', (e) => {
  const modal = document.getElementById('productModal');
  if (modal && modal.classList.contains('open')) {
    if (e.key === 'ArrowLeft') slideModalImage(-1);
    else if (e.key === 'ArrowRight') slideModalImage(1);
    else if (e.key === 'Escape') closeModal('productModal');
  }
});

window.addEventListener('DOMContentLoaded', initApp);
