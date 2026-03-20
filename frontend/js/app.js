// =============================================
// API Helper — Node.js backend (/api/xxx)
// =============================================
const API_BASE = '/api';

async function apiCall(endpoint, method = 'GET', data = null) {
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  };
  if (data) options.body = JSON.stringify(data);

  try {
    const res = await fetch(`${API_BASE}/${endpoint}`, options);
    if (res.status === 401) {
      window.location.href = '/login.html';
      return null;
    }
    return await res.json();
  } catch (err) {
    showToast('เกิดข้อผิดพลาดในการเชื่อมต่อ', 'error');
    return null;
  }
}

// =============================================
// Toast Notification
// =============================================
function showToast(message, type = 'success', duration = 3500) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span style="font-size:18px">${icons[type] || icons.info}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('hiding');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// =============================================
// Modal
// =============================================
function openModal(id) {
  document.getElementById(id).classList.add('show');
  document.body.style.overflow = 'hidden';
}
function closeModal(id) {
  document.getElementById(id).classList.remove('show');
  document.body.style.overflow = '';
}
document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('show');
    document.body.style.overflow = '';
  }
});

// =============================================
// Auth Check
// =============================================
async function checkAuth() {
  const res  = await fetch(`${API_BASE}/auth/check`, { credentials: 'include' });
  const data = await res.json();
  if (!data.loggedIn) { window.location.href = '/login.html'; return null; }
  return data.user;
}
async function logout() {
  await apiCall('auth/logout', 'POST');
  window.location.href = '/login.html';
}

// =============================================
// Format Helpers
// =============================================
function formatNumber(n) { return Number(n).toLocaleString('th-TH'); }
function formatDate(dateStr) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' });
}
function formatDateTime(dateStr) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}
function getStockStatus(qty, minQty) {
  const ratio = qty / minQty;
  if (qty === 0)    return { class: 'critical', label: 'หมดแล้ว', badge: 'badge-danger' };
  if (ratio <= 1)   return { class: 'critical', label: 'ใกล้หมด', badge: 'badge-danger' };
  if (ratio <= 2)   return { class: 'low',      label: 'ต่ำ',     badge: 'badge-warning' };
  return { class: 'ok', label: 'ปกติ', badge: 'badge-success' };
}
function renderStockBar(qty, minQty) {
  const status = getStockStatus(qty, minQty);
  const pct    = Math.min(100, (qty / (minQty * 3)) * 100);
  return `<div class="stock-bar-wrap">
    <div class="stock-bar"><div class="stock-bar-fill ${status.class}" style="width:${pct}%"></div></div>
    <span class="text-small">${formatNumber(qty)}</span>
  </div>`;
}

// =============================================
// Sidebar Active Link
// =============================================
function setActiveNav() {
  const path = window.location.pathname.split('/').pop();
  document.querySelectorAll('.nav-item[data-page]').forEach(el => {
    el.classList.toggle('active', el.dataset.page === path);
  });
}

// =============================================
// Debounce
// =============================================
function debounce(fn, delay = 300) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay); };
}
