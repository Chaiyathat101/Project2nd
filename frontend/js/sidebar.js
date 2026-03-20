// Sidebar HTML generator
function renderSidebar(user, lowStockCount = 0) {
  return `
  <aside class="sidebar" id="sidebar">
    <div class="sidebar-brand">
      <div class="brand-logo">
        <div class="brand-icon">📦</div>
        <div>
          <h2>คลังสินค้า</h2>
          <span>Inventory System</span>
        </div>
      </div>
    </div>
    <nav class="sidebar-nav">
      <div class="nav-section-label">หน้าหลัก</div>
      <a href="/index.html" class="nav-item" data-page="index.html">
        <span class="nav-icon">🏠</span> แดชบอร์ด
      </a>
      <div class="nav-section-label">สินค้า</div>
      <a href="/pages/products.html" class="nav-item" data-page="products.html">
        <span class="nav-icon">📋</span> รายการสินค้า
      </a>
      <a href="/pages/categories.html" class="nav-item" data-page="categories.html">
        <span class="nav-icon">🏷️</span> หมวดหมู่สินค้า
      </a>
      <div class="nav-section-label">คลังสินค้า</div>
      <a href="/pages/stock-in.html" class="nav-item" data-page="stock-in.html">
        <span class="nav-icon">📥</span> รับสินค้าเข้า
      </a>
      <a href="/pages/stock-out.html" class="nav-item" data-page="stock-out.html">
        <span class="nav-icon">📤</span> เบิกสินค้าออก
      </a>
      <a href="/pages/movements.html" class="nav-item" data-page="movements.html">
        <span class="nav-icon">🔄</span> ประวัติการเคลื่อนไหว
      </a>
      <a href="/pages/low-stock.html" class="nav-item" data-page="low-stock.html">
        <span class="nav-icon">⚠️</span> สินค้าใกล้หมด
        ${lowStockCount > 0 ? `<span class="nav-badge">${lowStockCount}</span>` : ''}
      </a>
      <div class="nav-section-label">รายงาน</div>
      <a href="/pages/report-daily.html" class="nav-item" data-page="report-daily.html">
        <span class="nav-icon">📊</span> รายงานรายวัน
      </a>
      <a href="/pages/report-monthly.html" class="nav-item" data-page="report-monthly.html">
        <span class="nav-icon">📈</span> รายงานรายเดือน
      </a>
    </nav>
    <div class="sidebar-user">
      <div class="user-avatar">${user.full_name.charAt(0)}</div>
      <div class="user-info">
        <div class="user-name">${user.full_name}</div>
        <div class="user-role">${user.role === 'admin' ? 'ผู้ดูแลระบบ' : 'พนักงาน'}</div>
      </div>
      <button class="btn-logout" onclick="logout()" title="ออกจากระบบ">⏻</button>
    </div>
  </aside>`;
}

async function initPage(pageTitle) {
  const user = await checkAuth();
  if (!user) return null;

  const rep      = await apiCall('reports?type=overview');
  const lowCount = rep?.low_stock || 0;

  document.getElementById('sidebar-placeholder').innerHTML = renderSidebar(user, lowCount);
  document.getElementById('page-title-el').textContent     = pageTitle;
  document.getElementById('user-name-header').textContent  = user.full_name;
  setActiveNav();
  return user;
}
