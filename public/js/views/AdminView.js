import { escapeHtml, formatLkr, getProductImages, getTotalStock } from '../utils.js';

export const AdminView = {
  renderKpis(state) {
    const totalStyles = state.products.length;
    const totalUnits = state.products.reduce((s, p) => s + getTotalStock(p), 0);
    const lowStock = state.products.filter((p) => getTotalStock(p) <= 5 && !p.isPreOrder).length;
    const totalOrders = state.orders.length;
    const orderRevenue = state.orders.reduce((s, o) => s + Number(o.total || 0), 0);

    document.getElementById('adminKpis').innerHTML = `
      <div class="kpi-card"><span>Total Girls Styles</span><strong>${totalStyles}</strong></div>
      <div class="kpi-card"><span>Units in Stock</span><strong>${totalUnits}</strong></div>
      <div class="kpi-card"><span>Low Stock Alerts</span><strong style="color:var(--accent-dark);">${lowStock}</strong></div>
      <div class="kpi-card"><span>WhatsApp Orders</span><strong>${totalOrders}</strong></div>
      <div class="kpi-card"><span>Order Pipeline Value</span><strong>${formatLkr(orderRevenue)}</strong></div>
    `;
  },

  renderInventory(products) {
    const q = (document.getElementById('adminSearch').value || '').trim().toLowerCase();
    const cat = document.getElementById('adminCategoryFilter').value;

    const filtered = products.filter((p) => {
      const matchCat = cat === 'All' || p.category === cat;
      const matchQ = !q || p.name.toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q);
      return matchCat && matchQ;
    });

    document.getElementById('adminInventoryBody').innerHTML = filtered
      .map((p) => {
        const total = getTotalStock(p);
        const imgs = getProductImages(p);
        const statusBadge = p.isPreOrder
          ? `<span class="status-pill status-low">Pre-Order</span>`
          : total === 0
          ? `<span class="status-pill status-out">Out of Stock</span>`
          : total <= 5
          ? `<span class="status-pill status-low">Low (${total})</span>`
          : `<span class="status-pill status-ok">In Stock (${total})</span>`;
        const sizeBreakdown = Object.entries(p.sizes || {}).map(([k, v]) => `${k}:${v}`).join(' • ');

        return `
          <tr>
            <td>
              <div class="table-item-cell">
                <img class="table-thumb" src="${escapeHtml(imgs[0])}" alt="" />
                <div>
                  <strong>${escapeHtml(p.name)}</strong>
                  <div class="muted" style="font-size:0.75rem;">${escapeHtml(p.sku || '')} • ${imgs.length} photo(s)</div>
                </div>
              </div>
            </td>
            <td>${escapeHtml(p.category)}<div class="muted" style="font-size:0.76rem;">${escapeHtml(p.occasion)}</div></td>
            <td><strong>${formatLkr(p.price)}</strong></td>
            <td style="font-size:0.78rem;">${escapeHtml(sizeBreakdown)}</td>
            <td>${statusBadge}</td>
            <td>
              <div style="display:flex; gap:6px;">
                <button class="btn btn-outline btn-sm" onclick="openProductForm('${p.id}')">Edit</button>
                <button class="btn btn-danger btn-sm" onclick="deleteProduct('${p.id}', '${escapeHtml(p.name)}')">Delete</button>
              </div>
            </td>
          </tr>`;
      })
      .join('');
  },

  renderCrudImagesPreview(images) {
    const container = document.getElementById('crudImagesPreview');
    if (!images.length) {
      container.innerHTML = `<span class="muted" style="font-size:0.8rem;">No photos added yet. Upload 1 or more photos from your PC or add URLs.</span>`;
      return;
    }
    container.innerHTML = images
      .map(
        (src, idx) => `
        <div class="crud-img-item">
          <img src="${escapeHtml(src)}" alt="Photo ${idx + 1}" />
          <div class="crud-img-actions">
            <button type="button" onclick="setCrudCoverImage(${idx})" title="Set as Main Cover">${idx === 0 ? '⭐ Cover' : 'Cover'}</button>
            <button type="button" onclick="removeCrudImage(${idx})" title="Remove">✕</button>
          </div>
        </div>`
      )
      .join('');
  },

  renderOrders(orders) {
    const tbody = document.getElementById('adminOrdersBody');
    if (!orders.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;" class="muted">No WhatsApp orders logged yet.</td></tr>`;
      return;
    }
    const statuses = ['Pending WhatsApp', 'Confirmed', 'Packed', 'Dispatched', 'Completed', 'Cancelled'];
    tbody.innerHTML = orders
      .map(
        (o) => `
        <tr>
          <td><strong>${escapeHtml(o.orderNumber)}</strong><div class="muted" style="font-size:0.74rem;">${new Date(o.createdAt).toLocaleDateString()}</div></td>
          <td><strong>${escapeHtml(o.customerName)}</strong><div class="muted" style="font-size:0.78rem;">${escapeHtml(o.customerPhone)}${o.altPhone ? ` / ${escapeHtml(o.altPhone)}` : ''}<br/>${escapeHtml(o.homeTown ? `${o.homeTown}, ` : '')}${escapeHtml(o.district)}</div></td>
          <td style="font-size:0.8rem;">${(o.items || []).map((i) => `${escapeHtml(i.name)} (${escapeHtml(i.size)}) ×${i.qty}`).join('<br/>')}</td>
          <td><strong>${formatLkr(o.total)}</strong><div class="muted" style="font-size:0.76rem;">${escapeHtml(o.paymentMethod)}</div></td>
          <td>
            <select onchange="updateOrderStatus('${o.id}', this.value)">
              ${statuses.map((st) => `<option value="${st}" ${o.status === st ? 'selected' : ''}>${st}</option>`).join('')}
            </select>
          </td>
          <td><button class="btn btn-danger btn-sm" onclick="deleteOrder('${o.id}')">Remove</button></td>
        </tr>`
      )
      .join('');
  },

  renderAuditLogs(logs) {
    const tbody = document.getElementById('adminAuditBody');
    if (!logs.length) {
      tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;" class="muted">No security events recorded yet.</td></tr>`;
      return;
    }
    tbody.innerHTML = logs
      .map(
        (l) => `
        <tr>
          <td style="font-size:0.78rem;">${new Date(l.createdAt).toLocaleString()}</td>
          <td><span class="status-pill status-ok">${escapeHtml(l.action)}</span></td>
          <td>${escapeHtml(l.actor)}</td>
          <td style="font-size:0.82rem;">${escapeHtml(l.details)}</td>
        </tr>`
      )
      .join('');
  }
};
