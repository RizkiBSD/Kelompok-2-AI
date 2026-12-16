// ==========================================
// Kantin FEB — Quick QR Ordering App
// ==========================================

const CATEGORIES = [
  { id: 'semua', label: 'Semua' },
  { id: 'makanan', label: '🍛 Makanan Berat' },
  { id: 'paket', label: '🔥 Paket Hemat' },
  { id: 'cemilan', label: '🥟 Cemilan' },
  { id: 'minuman', label: '🧋 Minuman' },
];

const MENU_ITEMS = [
  {
    id: 'geprek-ori',
    name: 'Ayam Geprek Sambal Bawang',
    kios: 'Geprek Juara FEB',
    category: 'makanan',
    price: 15000,
    prep: '5 mnt',
    emoji: '🍗',
    desc: 'Nasi hangat, ayam krispi geprek level 1-5, lalapan & timun.',
  },
  {
    id: 'nasgor-spesial',
    name: 'Nasi Goreng Telur Ceplok',
    kios: 'Warung Mas Budi',
    category: 'makanan',
    price: 14000,
    prep: '6 mnt',
    emoji: '🍳',
    desc: 'Nasi goreng kampung gurih, telur ceplok, kerupuk & acar.',
  },
  {
    id: 'soto-ayam',
    name: 'Soto Ayam Lamongan + Nasi',
    kios: 'Soto Bu Ani',
    category: 'makanan',
    price: 14000,
    prep: '4 mnt',
    emoji: '🍜',
    desc: 'Kuah kuning segar, suwiran ayam, koya gurih, jeruk nipis.',
  },
  {
    id: 'mie-ayam-bakso',
    name: 'Mie Ayam Bakso Komplit',
    kios: 'Mie Ayam Pak Min',
    category: 'makanan',
    price: 15000,
    prep: '5 mnt',
    emoji: '🍝',
    desc: 'Mie kenyal, topping ayam kecap, 2 bakso sapi, pangsit goreng.',
  },
  {
    id: 'paket-mahasiswa',
    name: 'Paket Hemat Mahasiswa',
    kios: 'Geprek Juara FEB',
    category: 'paket',
    price: 18000,
    prep: '5 mnt',
    emoji: '🍱',
    desc: 'Ayam Geprek + Nasi + Es Teh Manis Jumbo. Favorit jam istirahat!',
  },
  {
    id: 'paket-soto-teh',
    name: 'Paket Segar Soto + Es Jeruk',
    kios: 'Soto Bu Ani',
    category: 'paket',
    price: 18000,
    prep: '4 mnt',
    emoji: '🥘',
    desc: 'Semangkuk Soto Ayam Lamongan + Nasi + Es Jeruk Peras.',
  },
  {
    id: 'nasi-kuning',
    name: 'Nasi Kuning Komplit Pagi',
    kios: 'Warung Ibu Sari',
    category: 'makanan',
    price: 12000,
    prep: '3 mnt',
    emoji: '🍛',
    desc: 'Nasi kuning wangi, orek tempe, telur iris, bihun, sambal.',
  },
  {
    id: 'dimsum-mentai',
    name: 'Dimsum Ayam Mentai (4 pcs)',
    kios: 'Kedai Cemilan FEB',
    category: 'cemilan',
    price: 13000,
    prep: '4 mnt',
    emoji: '🥟',
    desc: 'Dimsum ayam lembut dengan saus mentai torch gurih.',
  },
  {
    id: 'pisang-coklat',
    name: 'Pisang Cokelat Lumer (5 pcs)',
    kios: 'Kedai Cemilan FEB',
    category: 'cemilan',
    price: 10000,
    prep: '4 mnt',
    emoji: '🍌',
    desc: 'Piscok krispi hangat isi cokelat lumer & keju parut.',
  },
  {
    id: 'gorengan-mix',
    name: 'Mix Gorengan Hangat (4 pcs)',
    kios: 'Warung Ibu Sari',
    category: 'cemilan',
    price: 6000,
    prep: '2 mnt',
    emoji: '🍘',
    desc: 'Tempe mendoan, tahu isi, bakwan sayur + cabai rawit.',
  },
  {
    id: 'es-teh-jumbo',
    name: 'Es Teh Manis Jumbo',
    kios: 'Kedai Minuman FEB',
    category: 'minuman',
    price: 5000,
    prep: '2 mnt',
    emoji: '🧋',
    desc: 'Teh melati harum dingin ukuran jumbo, bisa request less sugar.',
  },
  {
    id: 'es-jeruk',
    name: 'Es Jeruk Peras Murni',
    kios: 'Kedai Minuman FEB',
    category: 'minuman',
    price: 7000,
    prep: '2 mnt',
    emoji: '🍊',
    desc: 'Perasan jeruk asli segar, cocok diminum siang hari.',
  },
  {
    id: 'kopi-susu-feb',
    name: 'Es Kopi Susu Gula Aren',
    kios: 'Kopi Sudut FEB',
    category: 'minuman',
    price: 13000,
    prep: '3 mnt',
    emoji: '☕',
    desc: 'Espresso house blend, susu creamy, dan gula aren asli.',
  },
  {
    id: 'matcha-latte',
    name: 'Iced Matcha Latte',
    kios: 'Kopi Sudut FEB',
    category: 'minuman',
    price: 14000,
    prep: '3 mnt',
    emoji: '🍵',
    desc: 'Matcha Jepang lembut dengan susu segar dingin.',
  },
];

// Nomor WhatsApp Kasir Kantin FEB (ganti dengan nomor asli kasir)
const KASIR_WHATSAPP = '6281234567890';

// App State
let state = {
  category: 'semua',
  search: '',
  table: '01',
  mode: 'Dine-In',
  cart: {}, // { itemId: qty }
  history: [],
  lastOrder: null,
};

let statusTimers = [];

// Helpers
const formatRp = (num) =>
  'Rp ' + Number(num || 0).toLocaleString('id-ID');

const $ = (id) => document.getElementById(id);

function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.add('hidden'), 2200);
}

// Load saved state & URL params (?meja=12)
function initState() {
  try {
    const savedHistory = JSON.parse(localStorage.getItem('kantin_feb_history') || '[]');
    if (Array.isArray(savedHistory)) state.history = savedHistory;

    const savedName = localStorage.getItem('kantin_feb_name') || '';
    if (savedName) $('customerName').value = savedName;
  } catch (_) {}

  const params = new URLSearchParams(window.location.search);
  const mejaParam = params.get('meja');
  if (mejaParam) {
    if (mejaParam.toLowerCase() === 'takeaway') {
      state.mode = 'Takeaway';
      state.table = '-';
    } else {
      state.mode = 'Dine-In';
      state.table = mejaParam.trim();
    }
  }
}

// Render Table Banner
function renderTableBanner() {
  const txt =
    state.mode === 'Takeaway'
      ? 'Bungkus (Takeaway)'
      : `Meja ${state.table} • Dine-In`;
  $('currentTableText').textContent = txt;
  $('orderMode').value = state.mode;
  $('tableNumberInput').value = state.mode === 'Takeaway' ? '' : state.table;
  $('tableInputGroup').classList.toggle('hidden', state.mode === 'Takeaway');
}

// Render Categories
function renderCategories() {
  const container = $('categoryPills');
  container.innerHTML = CATEGORIES.map(
    (c) => `
      <button
        class="cat-pill ${state.category === c.id ? 'active' : ''}"
        data-cat="${c.id}"
        role="tab"
        aria-selected="${state.category === c.id}"
      >
        ${c.label}
      </button>
    `
  ).join('');

  container.querySelectorAll('.cat-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.category = btn.dataset.cat;
      renderCategories();
      renderMenu();
    });
  });
}

// Render Menu Grid
function renderMenu() {
  const q = state.search.trim().toLowerCase();
  const filtered = MENU_ITEMS.filter((item) => {
    const matchCat = state.category === 'semua' || item.category === state.category;
    const matchQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.kios.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  const activeCat = CATEGORIES.find((c) => c.id === state.category);
  $('menuSectionTitle').textContent = q ? `Hasil "${state.search}"` : activeCat.label;
  $('menuCount').textContent = `${filtered.length} menu`;

  const grid = $('menuGrid');
  const empty = $('emptyMenu');

  if (filtered.length === 0) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');
  grid.innerHTML = filtered
    .map((item) => {
      const qty = state.cart[item.id] || 0;
      return `
        <article class="menu-card ${qty > 0 ? 'in-cart' : ''}">
          <div class="menu-emoji-box" aria-hidden="true">
            <span>${item.emoji}</span>
            <span class="prep-tag">⚡ ${item.prep}</span>
          </div>
          <div class="menu-info">
            <div>
              <div class="menu-kios">${item.kios}</div>
              <h3 class="menu-name">${item.name}</h3>
              <p class="menu-desc">${item.desc}</p>
            </div>
            <div class="menu-bottom">
              <span class="menu-price">${formatRp(item.price)}</span>
              ${
                qty === 0
                  ? `<button class="btn-add" data-add="${item.id}">+ Tambah</button>`
                  : `
                    <div class="qty-stepper">
                      <button class="qty-btn" data-dec="${item.id}" aria-label="Kurangi">−</button>
                      <span class="qty-val">${qty}</span>
                      <button class="qty-btn" data-inc="${item.id}" aria-label="Tambah">+</button>
                    </div>
                  `
              }
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

// Cart Operations
function updateCart(itemId, delta) {
  const next = (state.cart[itemId] || 0) + delta;
  if (next <= 0) {
    delete state.cart[itemId];
  } else {
    state.cart[itemId] = next;
  }
  renderMenu();
  renderFloatingCart();
  if (!$('checkoutModal').classList.contains('hidden')) {
    renderCheckoutItems();
  }
}

function getCartEntries() {
  return Object.entries(state.cart)
    .map(([id, qty]) => {
      const item = MENU_ITEMS.find((m) => m.id === id);
      return item ? { ...item, qty, subtotal: item.price * qty } : null;
    })
    .filter(Boolean);
}

function renderFloatingCart() {
  const entries = getCartEntries();
  const totalQty = entries.reduce((sum, e) => sum + e.qty, 0);
  const totalPrice = entries.reduce((sum, e) => sum + e.subtotal, 0);

  const bar = $('floatingCart');
  if (totalQty === 0) {
    bar.classList.add('hidden');
    return;
  }

  bar.classList.remove('hidden');
  $('cartItemCount').textContent = totalQty;
  $('cartTotalPrice').textContent = formatRp(totalPrice);
}

// Quick Reorder Strip
function renderReorderStrip() {
  const strip = $('reorderStrip');
  if (!state.history.length) {
    strip.classList.add('hidden');
    return;
  }
  const latest = state.history[0];
  const names = latest.items.map((i) => `${i.qty}x ${i.name}`).join(', ');
  $('reorderSummary').textContent = names;
  strip.classList.remove('hidden');
}

// Checkout Modal
function renderCheckoutItems() {
  const entries = getCartEntries();
  if (entries.length === 0) {
    closeModal('checkoutModal');
    return;
  }

  $('checkoutItems').innerHTML = entries
    .map(
      (item) => `
        <div class="checkout-item-row">
          <div>
            <div class="checkout-item-name">${item.emoji} ${item.name}</div>
            <div class="checkout-item-sub">${formatRp(item.price)} × ${item.qty} = <strong>${formatRp(item.subtotal)}</strong></div>
          </div>
          <div class="qty-stepper">
            <button class="qty-btn" data-dec="${item.id}">−</button>
            <span class="qty-val">${item.qty}</span>
            <button class="qty-btn" data-inc="${item.id}">+</button>
          </div>
        </div>
      `
    )
    .join('');

  const total = entries.reduce((s, i) => s + i.subtotal, 0);
  $('summarySubtotal').textContent = formatRp(total);
  $('summaryTotal').textContent = formatRp(total);
}

// Submit Order
function submitOrder() {
  const entries = getCartEntries();
  if (!entries.length) return;

  const customerName = $('customerName').value.trim() || 'Mahasiswa FEB';
  const mode = $('orderMode').value;
  const tableNo = mode === 'Takeaway' ? 'Takeaway' : ($('tableNumberInput').value.trim() || state.table || '01');
  const note = $('orderNote').value.trim();
  const payment = document.querySelector('input[name="payment"]:checked')?.value || 'QRIS';
  const total = entries.reduce((s, i) => s + i.subtotal, 0);

  // Persist user name & table
  try {
    localStorage.setItem('kantin_feb_name', customerName);
  } catch (_) {}

  state.mode = mode;
  if (mode === 'Dine-In') state.table = tableNo;
  renderTableBanner();

  const queueNum = '#FEB-' + String(Math.floor(100 + Math.random() * 900));
  const order = {
    id: queueNum,
    createdAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    customerName,
    mode,
    table: tableNo,
    note,
    payment,
    total,
    items: entries.map(({ id, name, qty, price, subtotal }) => ({ id, name, qty, price, subtotal })),
  };

  state.lastOrder = order;
  state.history.unshift(order);
  state.history = state.history.slice(0, 10);
  try {
    localStorage.setItem('kantin_feb_history', JSON.stringify(state.history));
  } catch (_) {}

  // Reset cart
  state.cart = {};
  $('orderNote').value = '';
  renderMenu();
  renderFloatingCart();
  renderReorderStrip();

  closeModal('checkoutModal');
  showReceipt(order);
}

// Receipt & Live Status Simulation
function showReceipt(order) {
  $('receiptQueue').textContent = order.id;
  const locText = order.mode === 'Takeaway' ? 'Takeaway' : `Meja ${order.table}`;
  $('receiptMeta').textContent = `${locText} • ${order.payment} • ${order.createdAt}`;

  $('receiptItems').innerHTML =
    order.items
      .map(
        (i) => `
        <div class="receipt-item-line">
          <span>${i.qty}× ${i.name}</span>
          <strong>${formatRp(i.subtotal)}</strong>
        </div>
      `
      )
      .join('') +
    (order.note ? `<div class="receipt-item-line" style="color:#78716c;"><span>Catatan:</span><span>${order.note}</span></div>` : '') +
    `<div class="receipt-item-line" style="margin-top:8px;padding-top:8px;border-top:1px dashed #d6d3d1;font-size:15px;">
      <strong>Total</strong>
      <strong style="color:#ea580c;">${formatRp(order.total)}</strong>
    </div>`;

  // Show QRIS if selected
  const qrisBox = $('qrisBox');
  if (order.payment === 'QRIS') {
    qrisBox.classList.remove('hidden');
    $('qrisAmount').textContent = formatRp(order.total);
    const qrisPayload = `KANTIN-FEB|${order.id}|${order.total}|${locText}`;
    renderQrToCanvas($('qrisCanvas'), qrisPayload, 180);
  } else {
    qrisBox.classList.add('hidden');
  }

  // Animate progress tracker (demo live status)
  statusTimers.forEach(clearTimeout);
  statusTimers = [];
  const steps = document.querySelectorAll('#statusTracker .step');
  steps.forEach((s, idx) => s.classList.toggle('active', idx === 0));

  statusTimers.push(
    setTimeout(() => {
      steps[1]?.classList.add('active');
      showToast('🔥 Pesanan sedang dimasak oleh kios!');
    }, 3500),
    setTimeout(() => {
      steps[2]?.classList.add('active');
      showToast('✅ Pesanan siap diambil / diantar!');
    }, 8500)
  );

  openModal('receiptModal');
}

// WhatsApp Order Formatter
function openWhatsAppOrder() {
  const o = state.lastOrder;
  if (!o) return;
  const locText = o.mode === 'Takeaway' ? 'Takeaway (Bungkus)' : `Meja ${o.table}`;
  const itemLines = o.items.map((i) => `- ${i.qty}x ${i.name} (${formatRp(i.subtotal)})`).join('\n');
  const text = [
    `*PESANAN KANTIN FEB* ${o.id}`,
    `Nama: ${o.customerName}`,
    `Lokasi: ${locText}`,
    `Bayar: ${o.payment}`,
    ``,
    `*Daftar Pesanan:*`,
    itemLines,
    o.note ? `\nCatatan: ${o.note}` : '',
    `\n*Total: ${formatRp(o.total)}*`,
  ]
    .filter(Boolean)
    .join('\n');

  window.open(`https://wa.me/${KASIR_WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank');
}

// Render QR Code to Canvas (with graceful fallback if offline)
function renderQrToCanvas(canvas, text, size = 200) {
  if (window.QRCode && typeof window.QRCode.toCanvas === 'function') {
    window.QRCode.toCanvas(canvas, text, {
      width: size,
      margin: 1,
      color: { dark: '#1c1917', light: '#ffffff' },
    });
  } else {
    const ctx = canvas.getContext('2d');
    canvas.width = size;
    canvas.height = size;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, size - 16, size - 16);
    ctx.fillStyle = '#1c1917';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('QR READY (ONLINE)', size / 2, size / 2 - 6);
    ctx.font = '11px sans-serif';
    ctx.fillText(text.slice(0, 26), size / 2, size / 2 + 14);
  }
}

// Table Picker Modal
function renderTablePicker() {
  const tables = Array.from({ length: 16 }, (_, i) => String(i + 1).padStart(2, '0'));
  const grid = $('tableGrid');
  grid.innerHTML =
    tables
      .map(
        (t) => `
        <button class="table-option-btn ${state.mode === 'Dine-In' && state.table === t ? 'active' : ''}" data-pick-table="${t}">
          Meja ${t}
        </button>
      `
      )
      .join('') +
    `<button class="table-option-btn takeaway-opt ${state.mode === 'Takeaway' ? 'active' : ''}" data-pick-table="takeaway">
      🛍️ Bungkus / Takeaway
    </button>`;
}

// QR Admin Generator
function updateAdminQr() {
  const tableVal = $('qrTableSelect').value.trim() || '01';
  const baseUrl = $('qrBaseUrl').value.trim() || window.location.origin + window.location.pathname;
  const cleanBase = baseUrl.split('?')[0];
  const fullUrl = `${cleanBase}?meja=${encodeURIComponent(tableVal)}`;

  $('qrCardTableLabel').textContent =
    tableVal.toLowerCase() === 'takeaway' ? 'TAKEAWAY' : `MEJA ${tableVal.toUpperCase()}`;
  $('qrUrlPreview').textContent = fullUrl;
  renderQrToCanvas($('tableQrCanvas'), fullUrl, 210);
}

// History Modal
function renderHistory() {
  const list = $('historyList');
  if (!state.history.length) {
    list.innerHTML = `<div class="empty-state"><div class="empty-emoji">🧾</div><h3>Belum ada pesanan</h3><p>Pesanan yang Anda kirim akan tersimpan di sini.</p></div>`;
    return;
  }

  list.innerHTML = state.history
    .map(
      (o, idx) => `
      <div class="history-card">
        <div class="history-head">
          <span>${o.id} • ${o.mode === 'Takeaway' ? 'Takeaway' : 'Meja ' + o.table}</span>
          <span style="color:#78716c;font-weight:600;">${o.createdAt}</span>
        </div>
        <div class="history-items">
          ${o.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
        </div>
        <div class="history-foot">
          <span style="color:#ea580c;">${formatRp(o.total)} (${o.payment})</span>
          <button class="btn-add" data-reorder-idx="${idx}">Pesan Lagi</button>
        </div>
      </div>
    `
    )
    .join('');
}

function reorderFromHistory(index) {
  const order = state.history[index];
  if (!order) return;
  state.cart = {};
  order.items.forEach((i) => {
    if (MENU_ITEMS.some((m) => m.id === i.id)) {
      state.cart[i.id] = i.qty;
    }
  });
  renderMenu();
  renderFloatingCart();
  closeModal('historyModal');
  showToast('⚡ Pesanan dimasukkan ke keranjang!');
}

// Modal Helpers
function openModal(id) {
  $(id).classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeModal(id) {
  $(id).classList.add('hidden');
  document.body.style.overflow = '';
}

// Event Listeners
function bindEvents() {
  // Search
  $('searchInput').addEventListener('input', (e) => {
    state.search = e.target.value;
    $('clearSearch').classList.toggle('hidden', !state.search);
    renderMenu();
  });

  $('clearSearch').addEventListener('click', () => {
    state.search = '';
    $('searchInput').value = '';
    $('clearSearch').classList.add('hidden');
    renderMenu();
  });

  // Delegated clicks for menu & checkout quantity controls
  document.addEventListener('click', (e) => {
    const addId = e.target.closest('[data-add]')?.dataset.add;
    if (addId) {
      updateCart(addId, 1);
      return;
    }

    const incId = e.target.closest('[data-inc]')?.dataset.inc;
    if (incId) {
      updateCart(incId, 1);
      return;
    }

    const decId = e.target.closest('[data-dec]')?.dataset.dec;
    if (decId) {
      updateCart(decId, -1);
      return;
    }

    const closeId = e.target.closest('[data-close]')?.dataset.close;
    if (closeId) {
      closeModal(closeId);
      return;
    }

    const pickTable = e.target.closest('[data-pick-table]')?.dataset.pickTable;
    if (pickTable) {
      if (pickTable === 'takeaway') {
        state.mode = 'Takeaway';
      } else {
        state.mode = 'Dine-In';
        state.table = pickTable;
      }
      renderTableBanner();
      closeModal('tableModal');
      showToast(state.mode === 'Takeaway' ? 'Mode diubah ke Takeaway' : `Meja ${state.table} dipilih`);
      return;
    }

    const reorderIdx = e.target.closest('[data-reorder-idx]')?.dataset.reorderIdx;
    if (reorderIdx !== undefined) {
      reorderFromHistory(Number(reorderIdx));
    }
  });

  // Close modal when clicking backdrop
  document.querySelectorAll('.modal-overlay').forEach((overlay) => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal(overlay.id);
    });
  });

  // Topbar & Banner buttons
  $('btnChangeTable').addEventListener('click', () => {
    renderTablePicker();
    openModal('tableModal');
  });

  $('btnOpenCheckout').addEventListener('click', () => {
    renderCheckoutItems();
    openModal('checkoutModal');
  });

  $('btnClearCart').addEventListener('click', () => {
    state.cart = {};
    renderMenu();
    renderFloatingCart();
    closeModal('checkoutModal');
    showToast('Keranjang dikosongkan');
  });

  $('orderMode').addEventListener('change', (e) => {
    $('tableInputGroup').classList.toggle('hidden', e.target.value === 'Takeaway');
  });

  // Payment radio card highlight
  $('paymentOptions').addEventListener('change', () => {
    document.querySelectorAll('.payment-card').forEach((card) => {
      const checked = card.querySelector('input').checked;
      card.classList.toggle('selected', checked);
    });
  });

  $('btnSubmitOrder').addEventListener('click', submitOrder);
  $('btnSendWhatsApp').addEventListener('click', openWhatsAppOrder);
  $('btnNewOrder').addEventListener('click', () => closeModal('receiptModal'));

  // Quick Reorder
  $('btnQuickReorder').addEventListener('click', () => reorderFromHistory(0));

  // History
  $('btnHistory').addEventListener('click', () => {
    renderHistory();
    openModal('historyModal');
  });

  // QR Admin Generator
  $('btnQrAdmin').addEventListener('click', () => {
    const defaultBase =
      window.location.protocol === 'file:'
        ? 'https://kantin-feb.example.com/'
        : window.location.origin + window.location.pathname;
    if (!$('qrBaseUrl').value) $('qrBaseUrl').value = defaultBase;
    $('qrTableSelect').value = state.table || '01';
    openModal('qrAdminModal');
    updateAdminQr();
  });

  $('qrTableSelect').addEventListener('input', updateAdminQr);
  $('qrBaseUrl').addEventListener('input', updateAdminQr);

  $('btnDownloadQr').addEventListener('click', () => {
    const canvas = $('tableQrCanvas');
    const link = document.createElement('a');
    const meja = $('qrTableSelect').value.trim() || '01';
    link.download = `QR-Kantin-FEB-Meja-${meja}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('QR Code berhasil di-download!');
  });

  $('btnPrintQr').addEventListener('click', () => window.print());
}

// Boot
document.addEventListener('DOMContentLoaded', () => {
  initState();
  renderTableBanner();
  renderCategories();
  renderMenu();
  renderFloatingCart();
  renderReorderStrip();
  bindEvents();
});
