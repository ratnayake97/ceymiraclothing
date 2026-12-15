import { escapeHtml, formatLkr, getProductImages, getTotalStock } from '../utils.js';

export const StoreView = {
  renderCategoryPills(activeCategory) {
    const categories = ['All', 'Frocks', 'Blouses', 'Saree Blouses', 'Co-ord Sets', 'Skirts & Bottoms', 'Modest & Ethnic'];
    document.getElementById('categoryPills').innerHTML = categories
      .map((cat) => `<button class="cat-pill ${activeCategory === cat ? 'active' : ''}" onclick="setCategory('${cat}')">${escapeHtml(cat)}</button>`)
      .join('');
  },

  buildProductCardHtml(p, state) {
    const totalStock = getTotalStock(p);
    const hasDiscount = p.compareAtPrice && p.compareAtPrice > p.price;
    const discPct = hasDiscount ? Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100) : 0;
    const isWished = state.wishlist.includes(p.id);
    const selectedColorIdx = state.selectedSwatches[p.id] || 0;
    const colors = p.colors || [{ name: 'Default', hex: '#EDE6DB' }];
    const images = getProductImages(p);
    const activeImgIdx = (state.cardImageIndices?.[p.id] || 0) % images.length;

    return `
      <article class="product-card">
        <div class="product-media" onclick="openProductModal('${p.id}')">
          <img src="${escapeHtml(images[activeImgIdx])}" alt="${escapeHtml(p.name)}" loading="lazy" />
          <div class="card-badges">
            ${hasDiscount ? `<span class="badge badge-sale">-${discPct}% OFF</span>` : ''}
            ${p.isPreOrder ? `<span class="badge badge-preorder">PRE-ORDER • 4-6 DAYS</span>` : ''}
            ${totalStock === 0 && !p.isPreOrder ? `<span class="badge badge-soldout">SOLD OUT</span>` : ''}
            ${images.length > 1 ? `<span class="badge badge-photos">📷 ${activeImgIdx + 1}/${images.length}</span>` : ''}
          </div>
          ${images.length > 1 ? `
            <button class="card-slider-arrow prev" onclick="event.stopPropagation(); slideCardImage('${p.id}', -1)" title="Previous photo">‹</button>
            <button class="card-slider-arrow next" onclick="event.stopPropagation(); slideCardImage('${p.id}', 1)" title="Next photo">›</button>
            <div class="card-dots">
              ${images.map((_, i) => `<span class="card-dot ${i === activeImgIdx ? 'active' : ''}"></span>`).join('')}
            </div>
          ` : ''}
          <button class="wishlist-btn ${isWished ? 'wished' : ''}" onclick="event.stopPropagation(); toggleWishlist('${p.id}')" title="Save to Wishlist">
            <svg class="ui-icon ui-icon-sm" style="fill:${isWished ? 'currentColor' : 'none'};" viewBox="0 0 24 24"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
          </button>
          <span class="card-quick-pill">Quick View &amp; Fit</span>
        </div>
        <div class="product-body">
          <div class="product-meta">${escapeHtml(p.category)} • ${escapeHtml(p.occasion)}</div>
          <h3 class="product-title" onclick="openProductModal('${p.id}')">${escapeHtml(p.name)}</h3>
          <div class="swatch-row">
            ${colors
              .map(
                (c, idx) =>
                  `<span class="swatch-dot ${idx === selectedColorIdx ? 'active' : ''}" style="background:${escapeHtml(c.hex)}" title="${escapeHtml(c.name)}" onclick="selectSwatch('${p.id}', ${idx})"></span>`
              )
              .join('')}
            <span class="muted" style="font-size:0.76rem;">${escapeHtml(colors[selectedColorIdx]?.name || '')}</span>
          </div>
          <div class="price-block">
            <span class="price-now">${formatLkr(p.price)}</span>
            ${hasDiscount ? `<span class="price-old">${formatLkr(p.compareAtPrice)}</span>` : ''}
          </div>
          <div class="card-actions">
            <button class="btn btn-primary btn-sm" onclick="openProductModal('${p.id}')">Select Size &amp; Buy</button>
            <button class="btn btn-outline btn-sm" onclick="quickWhatsappSingle('${p.id}')" title="Direct WhatsApp">💬</button>
          </div>
        </div>
      </article>
    `;
  },

  renderCatalog(list, state) {
    const grid = document.getElementById('productGrid');
    if (!list.length) {
      grid.innerHTML = `
        <div class="editorial-empty-state">
          <div class="empty-hero-banner">
            <span class="eyebrow">SEASON LAUNCH • CEYMIRA GIRLS</span>
            <h3>New Frocks &amp; Blouses Collection Arriving</h3>
            <p class="muted">Our curated pure-linen frocks, tailored office blouses, and ready-to-wear saree blouses are being uploaded. Message our stylist for early previews or custom pre-orders.</p>
            <div class="empty-cta-row">
              <button class="btn btn-whatsapp" onclick="openWhatsAppConcierge()">💬 Message Stylist on WhatsApp</button>
              <button class="btn btn-outline" onclick="openFitModal()">📏 Check My Size First</button>
            </div>
          </div>
          <div class="empty-preview-grid">
            <div class="preview-tile" onclick="setCategory('Frocks')">
              <img src="/assets/products/linen-midi-dress.svg" alt="Frocks" />
              <div><strong>Linen &amp; Casual Frocks</strong><span>Breathable island silhouettes</span></div>
            </div>
            <div class="preview-tile" onclick="setCategory('Blouses')">
              <img src="/assets/products/ivory-wrap-top.svg" alt="Blouses" />
              <div><strong>Chic Office Blouses</strong><span>Effortless desk-to-dinner cuts</span></div>
            </div>
            <div class="preview-tile" onclick="setCategory('Saree Blouses')">
              <img src="/assets/products/saree-blouse.svg" alt="Saree Blouses" />
              <div><strong>Ready-to-Wear Saree Blouses</strong><span>Adaptive stretch comfort</span></div>
            </div>
            <div class="preview-tile" onclick="setCategory('Co-ord Sets')">
              <img src="/assets/products/resort-coord.svg" alt="Co-ord Sets" />
              <div><strong>Resort Co-ord Sets</strong><span>10% Off in Mix &amp; Match</span></div>
            </div>
          </div>
        </div>`;
      return;
    }
    grid.innerHTML = list.map((p) => this.buildProductCardHtml(p, state)).join('');
  },

  renderWishlist(items, state) {
    const grid = document.getElementById('wishlistGrid');
    if (!items.length) {
      grid.innerHTML = `<div class="card-panel" style="grid-column:1/-1; text-align:center;">Your wishlist is empty. Tap the heart on any item to save it here!</div>`;
      return;
    }
    grid.innerHTML = items.map((p) => this.buildProductCardHtml(p, state)).join('');
  },

  renderProductModal(p, modalState) {
    const colors = p.colors || [{ name: 'Default', hex: '#EDE6DB' }];
    const sizeOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size (S-L)', 'Plus Free (XL-2XL)', 'One Size'];
    const sizesEntries = Object.entries(p.sizes || {}).sort((a, b) => {
      const ia = sizeOrder.indexOf(a[0]);
      const ib = sizeOrder.indexOf(b[0]);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
    const selectedStock = p.sizes?.[modalState.size] ?? 0;
    const images = getProductImages(p);
    const activeImg = images[modalState.imageIdx] || images[0];

    document.getElementById('productModalBody').innerHTML = `
      <div>
        <div class="modal-gallery-stage" ontouchstart="handleGalleryTouchStart(event)" ontouchend="handleGalleryTouchEnd(event)">
          <img class="modal-main-img" src="${escapeHtml(activeImg)}" alt="${escapeHtml(p.name)}" />
          ${images.length > 1 ? `
            <button class="modal-arrow-btn prev" onclick="slideModalImage(-1)" title="Previous photo">‹</button>
            <button class="modal-arrow-btn next" onclick="slideModalImage(1)" title="Next photo">›</button>
            <span class="modal-photo-counter">${modalState.imageIdx + 1} / ${images.length}</span>
          ` : ''}
        </div>
        ${images.length > 1 ? `
          <div class="modal-gallery-thumbs">
            ${images
              .map(
                (img, idx) =>
                  `<img class="modal-thumb ${idx === modalState.imageIdx ? 'active' : ''}" src="${escapeHtml(img)}" onclick="setModalImage(${idx})" alt="Photo ${idx + 1}" />`
              )
              .join('')}
          </div>
        ` : ''}
      </div>
      <div>
        <span class="eyebrow">${escapeHtml(p.category)} • SKU: ${escapeHtml(p.sku || '')}</span>
        <h2 class="modal-title">${escapeHtml(p.name)}</h2>
        <div class="price-block" style="margin-top:6px;">
          <span class="price-now" style="font-size:1.35rem;">${formatLkr(p.price)}</span>
          ${p.compareAtPrice && p.compareAtPrice > p.price ? `<span class="price-old">${formatLkr(p.compareAtPrice)}</span>` : ''}
        </div>
        <p class="muted" style="margin-bottom:12px;">${escapeHtml(p.description)}</p>
        <p style="font-size:0.84rem; margin-bottom:12px;"><strong>Fabric:</strong> ${escapeHtml(p.fabric)} &nbsp;|&nbsp; <strong>Occasion:</strong> ${escapeHtml(p.occasion)}</p>

        <div style="margin-bottom:12px;">
          <strong style="font-size:0.82rem;">Color: ${escapeHtml(colors[modalState.colorIdx]?.name || '')}</strong>
          <div class="swatch-row" style="margin-top:6px;">
            ${colors
              .map(
                (c, i) =>
                  `<span class="swatch-dot ${i === modalState.colorIdx ? 'active' : ''}" style="background:${escapeHtml(c.hex)}; width:22px; height:22px;" onclick="setModalColor(${i})"></span>`
              )
              .join('')}
          </div>
        </div>

        <div>
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong style="font-size:0.82rem;">Select Size (${p.isPreOrder ? 'Made to Order' : `${selectedStock} left`})</strong>
            <button class="btn btn-outline btn-sm" style="padding:3px 10px; font-size:0.74rem;" onclick="openFitModal('${p.id}')">📏 Find My Fit</button>
          </div>
          <div class="size-btn-row">
            ${sizesEntries
              .map(([sz, qty]) => {
                const disabled = qty <= 0 && !p.isPreOrder;
                return `<button class="size-chip ${modalState.size === sz ? 'active' : ''}" ${disabled ? 'disabled' : ''} onclick="setModalSize('${escapeHtml(sz)}')">${escapeHtml(sz)}</button>`;
              })
              .join('')}
          </div>
        </div>

        <div style="display:flex; flex-direction:column; gap:10px; margin-top:16px;">
          <button class="btn btn-primary full-width" onclick="addModalItemToBag()">🛍️ Add to Bag</button>
          <button class="btn btn-whatsapp full-width" onclick="instantWhatsappModalOrder()">💬 Instant 1-Click WhatsApp Order</button>
        </div>
      </div>
    `;
  },

  renderStudio(selectedItems, bundleDiscountPct) {
    document.getElementById('studioSlots').innerHTML = selectedItems
      .map((x) => {
        const sizes = Object.keys(x.item.sizes || {});
        return `
          <div class="studio-slot-card">
            <div class="slot-label">${x.label}</div>
            <div class="slot-img-wrap">
              <img src="${escapeHtml(getProductImages(x.item)[0])}" alt="${escapeHtml(x.item.name)}" />
            </div>
            <div class="slot-nav">
              <button onclick="cycleStudio('${x.role}', -1)">‹</button>
              <strong style="font-size:0.86rem;">${escapeHtml(x.item.name)}</strong>
              <button onclick="cycleStudio('${x.role}', 1)">›</button>
            </div>
            <div style="font-weight:700; margin-bottom:8px;">${formatLkr(x.item.price)}</div>
            <select onchange="setStudioSize('${x.role}', this.value)" style="width:100%; padding:6px 8px; font-size:0.8rem;">
              ${sizes.map((s) => `<option value="${escapeHtml(s)}" ${s === x.size ? 'selected' : ''}>Size: ${escapeHtml(s)}</option>`).join('')}
            </select>
          </div>`;
      })
      .join('');

    const origTotal = selectedItems.reduce((sum, x) => sum + Number(x.item.price), 0);
    const discount = Math.round((origTotal * Number(bundleDiscountPct || 10)) / 100);
    const finalTotal = origTotal - discount;

    document.getElementById('studioSummaryList').innerHTML = selectedItems
      .map((x) => `<div class="studio-sum-item"><span>${escapeHtml(x.item.name)} (${escapeHtml(x.size)})</span><strong>${formatLkr(x.item.price)}</strong></div>`)
      .join('');
    document.getElementById('studioOrigTotal').textContent = formatLkr(origTotal);
    document.getElementById('studioDiscount').textContent = `- ${formatLkr(discount)}`;
    document.getElementById('studioFinalTotal').textContent = formatLkr(finalTotal);
  },

  renderCart(state) {
    const totalCount = state.cart.reduce((s, c) => s + c.qty, 0);
    document.getElementById('cartCount').textContent = totalCount;
    document.getElementById('cartSubtitle').textContent = `${totalCount} item${totalCount === 1 ? '' : 's'} selected`;

    const itemsEl = document.getElementById('cartItems');
    const checkoutEl = document.getElementById('cartCheckout');

    if (!state.cart.length) {
      itemsEl.innerHTML = `<div style="text-align:center; padding:40px 10px;" class="muted">Your Ceymira bag is empty. Explore our girls collection or Mix & Match Studio!</div>`;
      checkoutEl.style.display = 'none';
      document.getElementById('freeDeliveryBar').innerHTML = '';
      return;
    }

    checkoutEl.style.display = 'block';
    itemsEl.innerHTML = state.cart
      .map(
        (item, idx) => `
        <div class="cart-item">
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" />
          <div class="cart-item-info">
            <strong style="font-size:0.9rem;">${escapeHtml(item.name)}</strong>
            <div class="muted" style="font-size:0.78rem;">Size: ${escapeHtml(item.size)} • ${escapeHtml(item.color)}</div>
            <div style="font-weight:700; font-size:0.88rem; margin-top:2px;">${formatLkr(item.price * item.qty)}</div>
            <div class="qty-controls">
              <button onclick="updateCartQty(${idx}, -1)">-</button>
              <span>${item.qty}</span>
              <button onclick="updateCartQty(${idx}, 1)">+</button>
            </div>
          </div>
        </div>`
      )
      .join('');

    const subtotal = state.cart.reduce((s, c) => s + c.price * c.qty, 0);
    const threshold = Number(state.settings.freeDeliveryThreshold || 8500);
    const pct = Math.min(100, Math.round((subtotal / threshold) * 100));
    const remaining = Math.max(0, threshold - subtotal);

    document.getElementById('freeDeliveryBar').innerHTML = `
      <div>${remaining === 0 ? '🎉 You unlocked <strong>FREE Islandwide Delivery!</strong>' : `Add <strong>${formatLkr(remaining)}</strong> more for Free Islandwide Delivery`}</div>
      <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
    `;

    const district = document.getElementById('chkZone').value || 'Colombo';
    const payment = document.getElementById('chkPayment').value;
    const baseDelivery = district === 'Colombo' ? Number(state.settings.colomboDeliveryFee) : Number(state.settings.outstationDeliveryFee);
    const deliveryFee = remaining === 0 ? 0 : baseDelivery;

    let discount = 0;
    if (totalCount >= 2) discount += Math.round((subtotal * Number(state.settings.bundleDiscountPct || 10)) / 100);
    if (payment === 'Bank Transfer') discount += Math.round((subtotal * Number(state.settings.bankTransferDiscountPct || 5)) / 100);

    const grandTotal = Math.max(0, subtotal - discount + deliveryFee);

    document.getElementById('cartTotals').innerHTML = `
      <div class="price-row"><span>Subtotal</span><span>${formatLkr(subtotal)}</span></div>
      ${discount > 0 ? `<div class="price-row discount-row"><span>Savings (Bundle / Bank Transfer)</span><span>- ${formatLkr(discount)}</span></div>` : ''}
      <div class="price-row"><span>Delivery (${escapeHtml(district)})</span><span>${deliveryFee === 0 ? 'FREE' : formatLkr(deliveryFee)}</span></div>
      <div class="price-row total-row"><span>Total Payable</span><span>${formatLkr(grandTotal)}</span></div>
    `;
  }
};
