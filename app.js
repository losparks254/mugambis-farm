/*
 * MUGAMBI'S FARM — FRONT-END PREVIEW
 * Plain HTML, CSS and JavaScript. No framework required.
 *
 * BACKEND HAND-OFF:
 * The UI currently stores demo records in this browser's localStorage.
 * When Firebase/Render is ready, the backend developer can expose:
 *   window.MugambiBackend = {
 *     ready: true,
 *     loadWorkspace: async () => ({ ...workspaceData }),
 *     saveRecord: async (collectionName, record) => { ... },
 *     deleteAllWorkspaceData: async () => { ... } // server-side, authenticated owner only
 *   };
 * See README.md for the suggested data structure and integration contract.
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'mugambi-farm:workspace:v1';
  const NAMESPACE = 'mugambi-farm:';
  const MASS_UNITS = { kg: 1, t: 1000 };
  const CATEGORIES = [
    'Land preparation', 'Seeds & planting', 'Fertiliser', 'Crop protection',
    'Animal feed', 'Veterinary & animal health', 'Labour', 'Equipment & fuel',
    'Harvest & post-harvest', 'Storage', 'Transport', 'Utilities', 'Repairs & maintenance', 'Other'
  ];
  const PAGE_INFO = {
    dashboard: ['Farm overview', 'OVERVIEW'], locations: ['Farm locations', 'FARM LOCATIONS'],
    crops: ['Crop management', 'CROP MANAGEMENT'], livestock: ['Livestock', 'LIVESTOCK'],
    inventory: ['Inputs & stock', 'INPUTS & STOCK'], expenses: ['Expenses', 'EXPENSES'],
    production: ['Production & harvest', 'PRODUCTION & HARVEST'], sales: ['Sales & revenue', 'SALES & REVENUE'],
    work: ['Work & equipment', 'WORK & EQUIPMENT'], analytics: ['Farm analytics', 'ANALYTICS'],
    reports: ['Reports', 'REPORTS'], capital: ['Capital & assets', 'CAPITAL & ASSETS'], settings: ['Settings', 'SETTINGS']
  };

  const iconPaths = {
    dashboard: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
    pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    sprout: '<path d="M12 21v-8"/><path d="M12 13C4 13 3 8 3 4c6 0 9 3 9 9Z"/><path d="M12 16c8 0 9-5 9-9-6 0-9 3-9 9Z"/>',
    cow: '<path d="M5 9 3 5l5 2M19 9l2-4-5 2"/><path d="M5 9c0-2 3-3 7-3s7 1 7 3v7a7 7 0 0 1-14 0Z"/><path d="M9 13h.01M15 13h.01M10 17c1.2 1 2.8 1 4 0"/><path d="M8 20v2m8-2v2"/>',
    boxes: '<path d="m3 7 9-4 9 4-9 4-9-4Z"/><path d="M3 7v10l9 4 9-4V7M12 11v10"/><path d="m7.5 5 9 4"/>',
    wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 9V6a2 2 0 0 1 2-2h13"/><path d="M17 14h4"/><circle cx="16" cy="14" r=".5"/>',
    wheat: '<path d="M12 22V3M12 9C7 9 5 6 5 3c4 0 7 2 7 6ZM12 14c-5 0-7-3-7-6 4 0 7 2 7 6ZM12 9c5 0 7-3 7-6-4 0-7 2-7 6ZM12 14c5 0 7-3 7-6-4 0-7 2-7 6Z"/>',
    receipt: '<path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3Z"/><path d="M8 8h8M8 12h8M8 16h4"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5V3h6v1.5M8 10h8M8 14h8M8 18h5"/>',
    chart: '<path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 6-7"/><path d="M17 6h3v3"/>',
    file: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.3 1-1.5 2.6-1.6-.6a8 8 0 0 1-1.4.8l-.3 1.7h-3l-.3-1.7a8 8 0 0 1-1.4-.8l-1.6.6-1.5-2.6 1.3-1a7 7 0 0 1 0-1.7l-1.3-1 1.5-2.6 1.6.6a8 8 0 0 1 1.4-.8l.3-1.7h3l.3 1.7a8 8 0 0 1 1.4.8l1.6-.6 1.5 2.6-1.3 1a7 7 0 0 1 0 1.7Z"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    bell: '<path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4"/>',
    moon: '<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5 8.5 8.5 0 1 0 20.5 14.5Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    alert: '<path d="M12 3 2.8 20h18.4L12 3Z"/><path d="M12 9v5m0 3h.01"/>',
    leaf: '<path d="M20 4C9 4 4 9 4 16c0 2 1 4 4 4 7 0 12-5 12-16Z"/><path d="M4 20c4-5 7-7 12-10"/>',
    trend: '<path d="m3 17 6-6 4 3 8-9"/><path d="M15 5h6v6"/>',
    filter: '<path d="M4 6h16M7 12h10m-7 6h4"/>',
    printer: '<path d="M6 9V3h12v6M6 17H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6z"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2m3 0-1 15H6L5 6m4 4v7m6-7v7"/>',
    edit: '<path d="m4 16-.8 4.8L8 20l11.5-11.5a2.1 2.1 0 0 0-3-3L5 17"/><path d="m14.5 6.5 3 3"/>',
    chevron: '<path d="m7 10 5 5 5-5"/>',
    scale: '<path d="M12 3v18M5 7h14M7 7l-4 8h8L7 7Zm10 0-4 8h8l-4-8Z"/>',
    truck: '<path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z"/><circle cx="7.5" cy="19" r="1.5"/><circle cx="17.5" cy="19" r="1.5"/>',
    bank: '<path d="m3 9 9-6 9 6M5 10v8m5-8v8m4-8v8m5-8v8M3 21h18M2 18h20"/>',
    droplet: '<path d="M12 3s7 7 7 12a7 7 0 1 1-14 0c0-5 7-12 7-12Z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7-7a4 4 0 0 1 0 8m3 9v-2a4 4 0 0 0-3-3.9"/>',
    package: '<path d="m12 3 9 5v8l-9 5-9-5V8l9-5Z"/><path d="m3 8 9 5 9-5M12 13v8m-4-16 9 5"/>',
    circleDollar: '<circle cx="12" cy="12" r="9"/><path d="M15 8.5c-.7-1-1.7-1.5-3-1.5-1.6 0-2.7.8-2.7 2s.9 1.8 2.7 2.2 2.7 1 2.7 2.3-1.1 2.2-2.9 2.2c-1.4 0-2.5-.5-3.3-1.6M12 5v14"/>'
  };

  const icon = (name, extra = '') => `<svg class="${extra}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name] || iconPaths.info}</svg>`;
  document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });

  function emptyData() {
    return {
      version: 1, sites: [], crops: [], livestockGroups: [], inventory: [],
      inventoryMovements: [], expenses: [], capitalEntries: [], production: [], sales: [], workLogs: []
    };
  }
  function emptyPreferences() {
    return { theme: 'light', displayMassUnit: 'kg', tourSeen: false, readNotifications: [], period: '12m', siteFilter: 'all' };
  }
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { data: emptyData(), preferences: emptyPreferences() };
      const parsed = JSON.parse(raw);
      const blank = emptyData();
      parsed.data = parsed.data || {};
      parsed.preferences = parsed.preferences || {};
      Object.keys(blank).forEach(k => { if (!Array.isArray(parsed.data[k])) parsed.data[k] = blank[k]; });
      return { data: { ...blank, ...parsed.data }, preferences: { ...emptyPreferences(), ...parsed.preferences } };
    } catch (error) {
      console.warn('Could not read local workspace data. Starting with a blank workspace.', error);
      return { data: emptyData(), preferences: emptyPreferences() };
    }
  }
  let state = loadState();
  let currentPage = 'dashboard';
  let chartMode = 'line';
  let selectedPeriod = state.preferences.period || '12m';
  let selectedSite = state.preferences.siteFilter || 'all';
  let splashTimer = null;
  let activeTourStep = 0;
  let pendingReset = false;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const money = value => `KES ${Number(value || 0).toLocaleString('en-KE', { maximumFractionDigits: 2 })}`;
  const number = value => Number(value || 0).toLocaleString('en-KE', { maximumFractionDigits: 2 });
  const shortDate = value => value ? new Date(`${value}T00:00:00`).toLocaleDateString('en-KE', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
  const uid = () => `mf_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const getById = (list, id) => list.find(item => item.id === id);
  const siteName = id => getById(state.data.sites, id)?.name || 'Not assigned';
  const enterpriseName = (type, id) => type === 'crop'
    ? (getById(state.data.crops, id)?.name || 'Crop not selected')
    : type === 'livestock' ? (getById(state.data.livestockGroups, id)?.name || 'Livestock not selected') : 'General farm';
  const allEnterprises = () => [
    ...state.data.crops.map(x => ({ id: x.id, name: x.name, type: 'crop' })),
    ...state.data.livestockGroups.map(x => ({ id: x.id, name: x.name, type: 'livestock' }))
  ];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const toKg = (raw, unit) => Number(raw || 0) * (MASS_UNITS[unit] || 1);
  const displayWeight = kg => {
    const n = Number(kg || 0);
    if (state.preferences.displayMassUnit === 't') return `${number(n / 1000)} t`;
    return `${number(n)} kg`;
  };
  const store = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    applyTheme();
  };
  const dateWithinPeriod = date => {
    if (selectedPeriod === 'all') return true;
    const d = new Date(`${date}T23:59:59`);
    const now = new Date();
    const days = selectedPeriod === '30d' ? 30 : selectedPeriod === '90d' ? 90 : 365;
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days + 1);
    return d >= start && d <= now;
  };
  const periodLabel = () => ({ '30d': 'Last 30 days', '90d': 'Last 90 days', '12m': 'Last 12 months', all: 'All records' }[selectedPeriod] || 'Last 12 months');
  const recordsInPeriod = (list) => list.filter(r => dateWithinPeriod(r.date || r.createdAt?.slice(0, 10)) && (selectedSite === 'all' || r.siteId === selectedSite));
  function siteFilterSelect(id) {
    return `<select class="filter-select" id="${id}" aria-label="Filter by farm location"><option value="all" ${selectedSite === 'all' ? 'selected' : ''}>All locations</option>${state.data.sites.map(site => `<option value="${site.id}" ${selectedSite === site.id ? 'selected' : ''}>${esc(site.name)}</option>`).join('')}</select>`;
  }

  function applyTheme() {
    document.body.classList.toggle('dark-mode', state.preferences.theme === 'dark');
    const themeBtn = $('#themeToggle');
    if (themeBtn) {
      themeBtn.innerHTML = icon(state.preferences.theme === 'dark' ? 'sun' : 'moon');
      themeBtn.setAttribute('aria-label', state.preferences.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = state.preferences.theme === 'dark' ? '#102f24' : '#174b36';
  }

  async function hydrateFromBackend() {
    if (!window.MugambiBackend?.ready || typeof window.MugambiBackend.loadWorkspace !== 'function') return;
    try {
      const remote = await window.MugambiBackend.loadWorkspace();
      if (!remote || typeof remote !== 'object') throw new Error('The backend returned an invalid workspace response.');
      const blank = emptyData();
      Object.keys(blank).forEach(key => {
        if (!Array.isArray(remote[key])) remote[key] = blank[key];
      });
      state.data = { ...blank, ...remote };
      store();
    } catch (error) {
      console.error('Workspace loading failed:', error);
      toast('Could not load cloud records', 'The backend connection needs attention. The local preview remains available.', 'error');
    }
  }

  function enterWorkspace() {
    if (splashTimer) clearTimeout(splashTimer);
    $('#splashScreen').classList.add('is-leaving');
    setTimeout(async () => {
      await hydrateFromBackend();
      $('#splashScreen').style.display = 'none';
      $('#appShell').classList.remove('is-hidden');
      applyTheme();
      renderPage('dashboard');
      refreshNotifications();
      if (!state.preferences.tourSeen) setTimeout(startTour, 650);
    }, 450);
  }

  function setPage(page) {
    if (!PAGE_INFO[page]) return;
    currentPage = page;
    $$('.nav-link[data-page]').forEach(btn => btn.classList.toggle('is-active', btn.dataset.page === page));
    $('#pageTitle').textContent = PAGE_INFO[page][0];
    $('#breadcrumbCurrent').textContent = PAGE_INFO[page][1];
    closeDrawer();
    renderPage(page);
    $('#pageContent').focus({ preventScroll: true });
  }

  function openDrawer() {
    $('#sideDrawer').classList.add('is-open');
    $('#sideDrawer').setAttribute('aria-hidden', 'false');
    $('#drawerScrim').classList.add('is-visible');
    $('#navToggle').setAttribute('aria-expanded', 'true');
  }
  function closeDrawer() {
    $('#sideDrawer').classList.remove('is-open');
    $('#sideDrawer').setAttribute('aria-hidden', 'true');
    $('#drawerScrim').classList.remove('is-visible');
    $('#navToggle').setAttribute('aria-expanded', 'false');
  }
  function openPanel(name) {
    const panel = name === 'help' ? $('#helpPanel') : $('#notificationPanel');
    const other = name === 'help' ? $('#notificationPanel') : $('#helpPanel');
    other.classList.remove('is-open');
    other.setAttribute('aria-hidden', 'true');
    panel.classList.add('is-open');
    panel.setAttribute('aria-hidden', 'false');
    if (name === 'help') $('#helpSearch').focus();
  }
  function closePanel(name) {
    const panel = name === 'help' ? $('#helpPanel') : $('#notificationPanel');
    panel.classList.remove('is-open');
    panel.setAttribute('aria-hidden', 'true');
  }

  function toast(title, message, type = 'success') {
    const el = document.createElement('div');
    el.className = `toast ${type === 'error' ? 'is-error' : ''}`;
    el.innerHTML = `<span class="toast-mark">${type === 'error' ? '!' : '✓'}</span><div><strong>${esc(title)}</strong><p>${esc(message)}</p></div>`;
    $('#toastRoot').appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateX(10px)'; setTimeout(() => el.remove(), 240); }, 3600);
  }

  function makeMetric(label, value, note, iconName) {
    return `<article class="metric-card"><div class="metric-top"><span class="metric-label">${label}</span><span class="metric-icon">${icon(iconName)}</span></div><div class="metric-value">${value}</div><div class="metric-foot">${note}</div></article>`;
  }
  function emptyState(title, text, actionLabel, actionType, iconName = 'leaf') {
    return `<div class="empty-state"><div class="empty-state-icon">${icon(iconName)}</div><h3>${esc(title)}</h3><p>${esc(text)}</p>${actionLabel ? `<button class="primary-button" data-open-form="${actionType}" type="button">${icon('plus')}${esc(actionLabel)}</button>` : ''}</div>`;
  }
  function pageIntro(eyebrow, title, text, actions = '') {
    return `<div class="page-intro"><div><p class="eyebrow">${esc(eyebrow)}</p><h2>${esc(title)}</h2><p>${esc(text)}</p></div><div class="page-actions">${actions}</div></div>`;
  }
  function tableShell(headers, rows, emptyMessage) {
    if (!rows.length) return `<div class="table-empty">${esc(emptyMessage)}</div>`;
    return `<div class="table-wrap"><table><thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
  }
  function optionList(items, blankLabel = 'Select an option') {
    return `<option value="">${esc(blankLabel)}</option>${items.map(x => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}`;
  }
  function enterpriseSelectFields(selectedType = '') {
    const opts = allEnterprises();
    return `<div class="form-field"><label>Record against</label><select name="enterpriseType" class="enterprise-type"><option value="">General farm</option><option value="crop" ${selectedType === 'crop' ? 'selected' : ''}>Crop</option><option value="livestock" ${selectedType === 'livestock' ? 'selected' : ''}>Livestock</option></select></div><div class="form-field enterprise-record-field"><label>Crop / livestock group</label><select name="enterpriseId"><option value="">No specific enterprise</option>${opts.map(x => `<option value="${x.id}" data-type="${x.type}">${esc(x.name)} (${x.type})</option>`).join('')}</select></div>`;
  }
  function siteSelect(label = 'Farm location') {
    return `<div class="form-field"><label>${label}</label><select name="siteId">${optionList(state.data.sites)}</select><small class="form-hint">Optional. Add a farm location first if you want to assign this record.</small></div>`;
  }

  function calculateTotals() {
    const expenses = recordsInPeriod(state.data.expenses).reduce((s, x) => s + Number(x.amountKes || 0), 0);
    const sales = recordsInPeriod(state.data.sales);
    const revenue = sales.reduce((s, x) => s + Number(x.amountKes || 0), 0);
    const profit = revenue - expenses;
    const margin = revenue > 0 ? profit / revenue * 100 : 0;
    const output = recordsInPeriod(state.data.production).reduce((s, x) => s + Number(x.quantityKg || 0), 0);
    const unpaid = sales.filter(x => x.paymentStatus !== 'Paid').reduce((s, x) => s + Number(x.amountKes || 0), 0);
    return { expenses, revenue, profit, margin, output, unpaid, salesCount: sales.length };
  }

  function renderDashboard() {
    const totals = calculateTotals();
    const recent = [
      ...recordsInPeriod(state.data.expenses).map(x => ({ ...x, kind: 'expense', title: x.description || x.category, amount: -Number(x.amountKes || 0) })),
      ...recordsInPeriod(state.data.sales).map(x => ({ ...x, kind: 'sale', title: `Sale — ${enterpriseName(x.enterpriseType, x.enterpriseId)}`, amount: Number(x.amountKes || 0) })),
      ...recordsInPeriod(state.data.production).map(x => ({ ...x, kind: 'production', title: `Production — ${enterpriseName(x.enterpriseType, x.enterpriseId)}`, amount: null })),
      ...recordsInPeriod(state.data.capitalEntries).map(x => ({ ...x, kind: 'capital', title: x.description, amount: ['Capital introduced','Loan received'].includes(x.type) ? Number(x.amountKes || 0) : -Number(x.amountKes || 0) }))
    ].sort((a,b) => String(b.date || '').localeCompare(String(a.date || ''))).slice(0, 6);
    const actions = `${siteFilterSelect('dashboardSite')}<select class="filter-select" id="dashboardPeriod" aria-label="Dashboard period"><option value="30d" ${selectedPeriod === '30d' ? 'selected' : ''}>Last 30 days</option><option value="90d" ${selectedPeriod === '90d' ? 'selected' : ''}>Last 90 days</option><option value="12m" ${selectedPeriod === '12m' ? 'selected' : ''}>Last 12 months</option><option value="all" ${selectedPeriod === 'all' ? 'selected' : ''}>All records</option></select>`;
    const noRecords = state.data.sites.length + state.data.crops.length + state.data.livestockGroups.length + state.data.inventory.length + state.data.expenses.length + state.data.capitalEntries.length + state.data.production.length + state.data.sales.length + state.data.workLogs.length === 0;
    return `${pageIntro('OWNER OVERVIEW', 'Welcome, Mugambi.', 'Your farm at a glance. Add your own records to start building a clear picture of production, spending and returns.', actions)}
      <div class="metric-grid">
        ${makeMetric('Recorded revenue', money(totals.revenue), `${totals.salesCount} recorded sale${totals.salesCount === 1 ? '' : 's'} · ${periodLabel()}`, 'trend')}
        ${makeMetric('Recorded expenses', money(totals.expenses), `Farm expenditure · ${periodLabel()}`, 'wallet')}
        ${makeMetric('Recorded profit / loss', money(totals.profit), totals.profit >= 0 ? 'Revenue less recorded expenses' : 'Expenses exceed recorded revenue', 'circleDollar')}
        ${makeMetric('Recorded production', displayWeight(totals.output), 'Harvest and production entries', 'wheat')}
      </div>
      ${noRecords ? `<div class="info-banner" style="margin-bottom:15px">${icon('info')}<p><strong>Your workspace is ready, but it is intentionally empty.</strong> No farms, crops, animal groups or financial figures have been created for you. Start by setting up the location Mugambi currently operates, then add the records as they happen.</p></div>` : ''}
      <div class="dashboard-grid">
        <section class="panel-card" data-tour="financial-chart"><div class="panel-heading"><div><h3>Revenue vs expenses</h3><p>Financial movement over time · ${periodLabel()}</p></div><div class="chart-key"><span><i></i> Revenue</span><span><i class="key-expense"></i> Expenses</span></div></div><div class="chart-wrap"><canvas id="overviewTrend" class="chart-canvas" aria-label="Revenue compared with expenses chart"></canvas><div id="overviewTrendEmpty" class="chart-empty is-hidden"></div></div><div style="display:flex;justify-content:flex-end;margin-top:8px"><button class="inline-link" data-nav="analytics" type="button">Open full analytics →</button></div></section>
        <section class="panel-card" data-tour="quick-actions"><div class="panel-heading"><div><h3>Quick actions</h3><p>Record an update without searching for it.</p></div></div><div class="quick-actions-grid">
          ${quickAction('Add a location', 'Farm setup', 'pin', 'site')}
          ${quickAction('Register a crop', 'Crop details', 'sprout', 'crop')}
          ${quickAction('Add livestock', 'Animal group', 'cow', 'livestock')}
          ${quickAction('Record expense', 'Money spent', 'wallet', 'expense')}
          ${quickAction('Add capital record', 'Funding / asset', 'bank', 'capital')}
          ${quickAction('Record production', 'Harvest / output', 'wheat', 'production')}
          ${quickAction('Record a sale', 'Revenue received / due', 'receipt', 'sale')}
        </div></section>
      </div>
      <div class="dashboard-grid">
        <section class="panel-card"><div class="panel-heading"><div><h3>Recent activity</h3><p>The latest records added to this workspace.</p></div><button class="inline-link" data-nav="reports" type="button">View reports →</button></div>
          ${recent.length ? `<div class="activity-list">${recent.map(activityRow).join('')}</div>` : emptyState('No activity recorded yet', 'When Mugambi adds expenses, production and sales, the latest updates will appear here.', 'Add your first record', 'quick', 'clipboard')}
        </section>
        <section class="panel-card"><div class="panel-heading"><div><h3>Items to follow up</h3><p>Alerts based on records entered so far.</p></div><button class="inline-link" data-open-panel="notifications" type="button">View all →</button></div>
          ${dashboardFollowUps()}
        </section>
      </div>`;
  }
  function quickAction(title, sub, iconName, form) {
    return `<button class="quick-action-card" data-open-form="${form}" type="button"><span class="quick-action-icon">${icon(iconName)}</span><span><b>${title}</b><small>${sub}</small></span></button>`;
  }
  function activityRow(x) {
    const iconName = x.kind === 'expense' ? 'wallet' : x.kind === 'sale' ? 'receipt' : x.kind === 'capital' ? 'bank' : 'wheat';
    const amount = x.amount == null ? displayWeight(x.quantityKg) : money(Math.abs(x.amount));
    return `<div class="activity-row"><span class="activity-dot">${icon(iconName)}</span><div class="activity-main"><b>${esc(x.title)}</b><small>${shortDate(x.date)} · ${x.kind === 'expense' ? 'Expense' : x.kind === 'sale' ? 'Sale' : x.kind === 'capital' ? 'Capital' : 'Production'}</small></div><span class="activity-amount ${x.amount == null ? '' : x.amount < 0 ? 'negative' : 'positive'}">${x.amount == null ? amount : `${x.amount < 0 ? '−' : '+'}${amount}`}</span></div>`;
  }
  function dashboardFollowUps() {
    const alerts = getNotifications();
    if (!alerts.length) return `<div class="empty-state" style="min-height:150px"><div class="empty-state-icon">${icon('check')}</div><h3>Nothing needs attention yet</h3><p>Once there are stock levels and payment records, relevant reminders will appear here.</p></div>`;
    return `<div class="activity-list">${alerts.slice(0,4).map(n => `<div class="activity-row"><span class="activity-dot">${icon(n.icon)}</span><div class="activity-main"><b>${esc(n.title)}</b><small>${esc(n.body)}</small></div></div>`).join('')}</div>`;
  }

  function renderLocations() {
    const rows = state.data.sites.map(s => `<tr><td><strong>${esc(s.name)}</strong><div style="margin-top:4px;color:var(--muted-2);font-size:8px">${esc(s.region || 'Region not provided')}</div></td><td>${esc(s.area ? `${number(s.area)} ${s.areaUnit || 'acres'}` : '—')}</td><td>${shortDate(s.createdAt?.slice(0,10))}</td><td><span class="status-pill neutral">Owner-managed</span></td><td><button class="inline-link" data-edit-record="site" data-record-id="${s.id}" type="button">Edit</button> · <button class="inline-link" data-delete-record="site" data-record-id="${s.id}" type="button">Delete</button></td></tr>`);
    return `${pageIntro('FARM STRUCTURE', 'Farm locations', 'Manage the current farm location and add another only when Mugambi acquires or establishes one. All locations remain under the same owner workspace.', `<button class="primary-button" data-open-form="site" type="button">${icon('plus')}Add location</button>`)}
      <div class="info-banner" style="margin-bottom:15px">${icon('info')}<p><strong>Owner-managed structure.</strong> This is not a branch-manager system. Mugambi remains the owner and can view each location individually or together from the main dashboard. No location has been created in this workspace yet.</p></div>
      <section class="panel-card"><div class="panel-heading"><div><h3>Registered locations</h3><p>${state.data.sites.length} location${state.data.sites.length === 1 ? '' : 's'} added</p></div></div>${state.data.sites.length ? tableShell(['LOCATION','AREA','ADDED','ACCESS','ACTIONS'], rows, '') : emptyState('No farm locations yet', 'Create a record for the farm Mugambi currently operates. You can add more locations later without creating separate owner accounts.', 'Add current farm location', 'site', 'pin')}</section>`;
  }

  function renderCrops() {
    const rows = state.data.crops.map(c => `<tr><td><strong>${esc(c.name)}</strong><div style="margin-top:4px;color:var(--muted-2);font-size:8px">${esc(c.variety || 'Variety not specified')}</div></td><td>${esc(siteName(c.siteId))}</td><td>${esc(c.plotName || '—')}</td><td>${shortDate(c.plantedOn)}</td><td><span class="status-pill ${c.status === 'Harvested' ? 'neutral' : 'success'}">${esc(c.status || 'Growing')}</span></td><td><button class="inline-link" data-edit-record="crop" data-record-id="${c.id}" type="button">Edit</button> · <button class="inline-link" data-delete-record="crop" data-record-id="${c.id}" type="button">Delete</button></td></tr>`);
    return `${pageIntro('CROP ENTERPRISES', 'Crop management', 'Register the crops Mugambi actually grows. Each crop can be linked to a farm location and plot, then connected to costs, harvest records and sales.', `<button class="primary-button" data-open-form="crop" type="button">${icon('plus')}Register crop</button>`)}
      <section class="panel-card"><div class="panel-heading"><div><h3>Registered crops</h3><p>Crop records created by the owner</p></div><span class="status-pill neutral">${state.data.crops.length} crops</span></div>${state.data.crops.length ? tableShell(['CROP','LOCATION','PLOT / FIELD','PLANTING DATE','STATUS','ACTIONS'], rows, '') : emptyState('No crops registered', 'Start by entering a crop Mugambi is currently growing. The application will not insert a pre-selected crop list.', 'Register first crop', 'crop', 'sprout')}</section>`;
  }

  function renderLivestock() {
    const rows = state.data.livestockGroups.map(g => `<tr><td><strong>${esc(g.name)}</strong><div style="margin-top:4px;color:var(--muted-2);font-size:8px">${esc(g.species || 'Species not specified')}${g.breed ? ` · ${esc(g.breed)}` : ''}</div></td><td>${number(g.headCount)} head</td><td>${esc(siteName(g.siteId))}</td><td>${shortDate(g.createdAt?.slice(0,10))}</td><td><button class="inline-link" data-edit-record="livestock" data-record-id="${g.id}" type="button">Edit</button> · <button class="inline-link" data-delete-record="livestock" data-record-id="${g.id}" type="button">Delete</button></td></tr>`);
    const healthCost = state.data.expenses.filter(e => e.category === 'Veterinary & animal health' || e.category === 'Animal feed').reduce((s,e) => s + Number(e.amountKes || 0), 0);
    return `${pageIntro('LIVESTOCK ENTERPRISES', 'Livestock management', 'Keep a basic record of animal groups, headcount, location, feed and health-related spending, and weight-based production such as milk or eggs where applicable.', `<button class="primary-button" data-open-form="livestock" type="button">${icon('plus')}Register animal group</button>`)}
      <div class="metric-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));max-width:560px">${makeMetric('Registered groups', number(state.data.livestockGroups.length), 'Groups entered by Mugambi', 'cow')}${makeMetric('Feed & veterinary spending', money(healthCost), 'Based on recorded expense categories', 'wallet')}</div>
      <section class="panel-card"><div class="panel-heading"><div><h3>Animal groups</h3><p>Register the groups that exist on the farm.</p></div></div>${state.data.livestockGroups.length ? tableShell(['GROUP','HEADCOUNT','LOCATION','ADDED','ACTIONS'], rows, '') : emptyState('No animal groups recorded', 'Add a group when you are ready. Species and group names are entered by the owner rather than pre-filled.', 'Register livestock group', 'livestock', 'cow')}</section>
      <div class="info-banner" style="margin-top:15px">${icon('info')}<p><strong>Keep this module focused.</strong> This first version supports inventory, basic health and feed cost visibility, headcount and weight-based outputs. Advanced breeding, veterinary scheduling and detailed animal identification can be added later if Mugambi needs them.</p></div>`;
  }

  function itemBalance(itemId) {
    const item = getById(state.data.inventory, itemId);
    if (!item) return 0;
    const movements = state.data.inventoryMovements.filter(m => m.itemId === itemId);
    return movements.reduce((total, m) => total + (m.type === 'received' ? Number(m.quantityKg) : -Number(m.quantityKg)), Number(item.openingKg || 0));
  }
  function renderInventory() {
    const rows = state.data.inventory.map(item => {
      const balance = itemBalance(item.id);
      const low = Number(item.reorderKg || 0) > 0 && balance <= Number(item.reorderKg || 0);
      return `<tr><td><strong>${esc(item.name)}</strong><div style="margin-top:4px;color:var(--muted-2);font-size:8px">${esc(item.category || 'Uncategorised')}</div></td><td>${esc(siteName(item.siteId))}</td><td><strong>${displayWeight(balance)}</strong></td><td>${displayWeight(item.reorderKg)}</td><td><span class="status-pill ${low ? 'warning' : 'neutral'}">${low ? 'Low stock' : 'In range'}</span></td><td><button class="inline-link" data-open-form="movement" data-item-id="${item.id}" type="button">Update stock</button></td></tr>`;
    });
    const lowCount = state.data.inventory.filter(i => Number(i.reorderKg || 0) > 0 && itemBalance(i.id) <= Number(i.reorderKg || 0)).length;
    return `${pageIntro('INPUT CONTROL', 'Inputs & stock', 'Track seeds, fertiliser, pesticides, feed and other items. Stock quantities are recorded by weight in kilograms or tonnes; purchases and usage can be logged as separate movements.', `<button class="secondary-button" data-open-form="movement" type="button">${icon('plus')}Stock movement</button><button class="primary-button" data-open-form="inventory" type="button">${icon('plus')}Add item</button>`)}
      <div class="metric-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));max-width:560px">${makeMetric('Stock items', number(state.data.inventory.length), 'Items manually registered', 'boxes')}${makeMetric('Low-stock items', number(lowCount), 'Based on your reorder thresholds', 'alert')}</div>
      <section class="panel-card"><div class="panel-heading"><div><h3>Current stock</h3><p>Current balance = opening stock + received − used / wasted</p></div></div>${state.data.inventory.length ? tableShell(['ITEM','LOCATION','AVAILABLE','REORDER LEVEL','STATUS','ACTIONS'], rows, '') : emptyState('No stock items added', 'Create an item such as a farm input or feed product, then record stock received or used. No stock quantities have been assumed.', 'Add first stock item', 'inventory', 'boxes')}</section>`;
  }

  function renderExpenses() {
    const list = [...state.data.expenses].sort((a,b) => b.date.localeCompare(a.date));
    const rows = list.map(e => `<tr><td>${shortDate(e.date)}</td><td><strong>${esc(e.description || e.category)}</strong><div style="margin-top:4px;color:var(--muted-2);font-size:8px">${esc(e.category)}</div></td><td>${esc(siteName(e.siteId))}</td><td>${esc(enterpriseName(e.enterpriseType, e.enterpriseId))}</td><td><strong>${money(e.amountKes)}</strong></td><td><span class="status-pill ${e.paymentStatus === 'Paid' ? 'neutral' : 'warning'}">${esc(e.paymentStatus || 'Paid')}</span></td><td><button class="inline-link" data-edit-record="expense" data-record-id="${e.id}" type="button">Edit</button> · <button class="inline-link" data-delete-record="expense" data-record-id="${e.id}" type="button">Delete</button></td></tr>`);
    const total = list.reduce((s,e) => s + Number(e.amountKes || 0), 0);
    return `${pageIntro('FINANCIAL RECORDS', 'Expenses', 'Capture every farm expense and assign it to a location, crop or livestock group where possible. This is the financial record used in the dashboard calculations.', `<button class="primary-button" data-open-form="expense" type="button">${icon('plus')}Record expense</button>`)}
      <div class="metric-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));max-width:560px">${makeMetric('All recorded expenses', money(total), `${list.length} expense record${list.length === 1 ? '' : 's'}`, 'wallet')}${makeMetric('Expense categories', number(new Set(list.map(e => e.category)).size), 'Categories used so far', 'filter')}</div>
      <section class="panel-card"><div class="panel-heading"><div><h3>Expense register</h3><p>All expenses recorded in this browser preview</p></div><button class="secondary-button" data-export="expenses" type="button">${icon('download')}Export CSV</button></div>${list.length ? tableShell(['DATE','DESCRIPTION / CATEGORY','LOCATION','ENTERPRISE','AMOUNT','PAYMENT','ACTIONS'], rows, '') : emptyState('No expenses recorded', 'Start with an expense Mugambi has actually paid or committed to. Categorising it correctly helps the reports explain where the money goes.', 'Record first expense', 'expense', 'wallet')}</section>`;
  }

  function renderCapital() {
    const list = [...state.data.capitalEntries].sort((a,b) => b.date.localeCompare(a.date));
    const sumType = type => list.filter(x=>x.type===type).reduce((sum,x)=>sum+Number(x.amountKes||0),0);
    const rows = list.map(x => `<tr><td>${shortDate(x.date)}</td><td><strong>${esc(x.description)}</strong><div style="margin-top:4px;color:var(--muted-2);font-size:8px">${esc(x.type)}</div></td><td>${esc(siteName(x.siteId))}</td><td><strong>${money(x.amountKes)}</strong></td><td><button class="inline-link" data-edit-record="capital" data-record-id="${x.id}" type="button">Edit</button> · <button class="inline-link" data-delete-record="capital" data-record-id="${x.id}" type="button">Delete</button></td></tr>`);
    return `${pageIntro('CAPITAL VISIBILITY', 'Capital & assets', 'Keep owner capital, financing and major asset purchases visible without mixing them into ordinary operating expenses. This helps separate the money invested in the farm from the daily cost of running it.', `<button class="primary-button" data-open-form="capital" type="button">${icon('plus')}Add capital record</button>`)}
      <div class="metric-grid">${makeMetric('Capital introduced',money(sumType('Capital introduced')),'Owner funds added','bank')}${makeMetric('Loans received',money(sumType('Loan received')),'Borrowed funds recorded','wallet')}${makeMetric('Asset purchases',money(sumType('Asset purchase')),'Major farm investments','boxes')}${makeMetric('Withdrawals & repayments',money(sumType('Owner withdrawal')+sumType('Loan repayment')),'Money leaving the capital ledger','trend')}</div>
      <div class="info-banner" style="margin-bottom:15px">${icon('info')}<p><strong>Why this is separate:</strong> buying a tractor or making an owner capital contribution is not the same as buying fertiliser or paying workers. Keep capital movements here. Operating costs stay in Expenses, so the profit calculation is not distorted by treating a long-term asset purchase as an ordinary production cost.</p></div>
      <section class="panel-card"><div class="panel-heading"><div><h3>Capital and asset register</h3><p>Contributions, financing, major assets, withdrawals and repayments</p></div><button class="secondary-button" data-export="capitalEntries" type="button">${icon('download')}Export CSV</button></div>${list.length ? tableShell(['DATE','DESCRIPTION / TYPE','LOCATION','AMOUNT','ACTIONS'],rows,'') : emptyState('No capital records yet','Add a real owner contribution, loan or major asset purchase when it occurs. No starting capital has been assumed.','Add first capital record','capital','bank')}</section>`;
  }

  function renderProduction() {
    const list = [...state.data.production].sort((a,b) => b.date.localeCompare(a.date));
    const rows = list.map(p => `<tr><td>${shortDate(p.date)}</td><td><strong>${esc(enterpriseName(p.enterpriseType, p.enterpriseId))}</strong><div style="margin-top:4px;color:var(--muted-2);font-size:8px">${esc(p.enterpriseType || 'Enterprise')}</div></td><td>${esc(siteName(p.siteId))}</td><td><strong>${displayWeight(p.quantityKg)}</strong></td><td>${displayWeight(p.lossKg || 0)}</td><td>${esc(p.notes || '—')}</td><td><button class="inline-link" data-edit-record="production" data-record-id="${p.id}" type="button">Edit</button> · <button class="inline-link" data-delete-record="production" data-record-id="${p.id}" type="button">Delete</button></td></tr>`);
    const produced = list.reduce((s,p) => s + Number(p.quantityKg || 0), 0);
    const losses = list.reduce((s,p) => s + Number(p.lossKg || 0), 0);
    return `${pageIntro('PHYSICAL OUTPUT', 'Production & harvest', 'Record the quantity harvested or produced, including losses where they are known. Crop harvests and livestock products can be linked to the relevant enterprise.', `<button class="primary-button" data-open-form="production" type="button">${icon('plus')}Record production</button>`)}
      <div class="metric-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));max-width:560px">${makeMetric('Recorded output', displayWeight(produced), `${list.length} production record${list.length === 1 ? '' : 's'}`, 'wheat')}${makeMetric('Recorded losses', displayWeight(losses), 'Spoilage / damaged output logged', 'alert')}</div>
      <section class="panel-card"><div class="panel-heading"><div><h3>Production register</h3><p>Harvests and weight-based livestock products</p></div><button class="secondary-button" data-export="production" type="button">${icon('download')}Export CSV</button></div>${list.length ? tableShell(['DATE','ENTERPRISE','LOCATION','PRODUCED','LOSSES','NOTES','ACTIONS'], rows, '') : emptyState('No production recorded', 'Add a harvest or product output after it has been measured. Use kilograms or tonnes for the quantity.', 'Add production record', 'production', 'wheat')}</section>`;
  }

  function renderSales() {
    const list = [...state.data.sales].sort((a,b) => b.date.localeCompare(a.date));
    const rows = list.map(s => `<tr><td>${shortDate(s.date)}</td><td><strong>${esc(enterpriseName(s.enterpriseType, s.enterpriseId))}</strong><div style="margin-top:4px;color:var(--muted-2);font-size:8px">${esc(s.customer || 'Customer not recorded')}</div></td><td>${displayWeight(s.quantityKg)}</td><td>${money(s.pricePerKgKes)} / kg</td><td><strong>${money(s.amountKes)}</strong></td><td><span class="status-pill ${s.paymentStatus === 'Paid' ? 'neutral' : 'warning'}">${esc(s.paymentStatus)}</span></td><td><button class="inline-link" data-edit-record="sale" data-record-id="${s.id}" type="button">Edit</button> · <button class="inline-link" data-delete-record="sale" data-record-id="${s.id}" type="button">Delete</button></td></tr>`);
    const revenue = list.reduce((s,x) => s + Number(x.amountKes || 0), 0);
    const receivable = list.filter(x => x.paymentStatus !== 'Paid').reduce((s,x) => s + Number(x.amountKes || 0), 0);
    return `${pageIntro('MONEY EARNED', 'Sales & revenue', 'Record what was actually sold, the quantity, price and payment status. Harvest totals are not automatically treated as revenue; a sale must be recorded separately.', `<button class="primary-button" data-open-form="sale" type="button">${icon('plus')}Record sale</button>`)}
      <div class="metric-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));max-width:560px">${makeMetric('Recorded sales revenue', money(revenue), `${list.length} sale record${list.length === 1 ? '' : 's'}`, 'trend')}${makeMetric('Unpaid / partial sales', money(receivable), 'Recorded amounts not marked paid', 'receipt')}</div>
      <section class="panel-card"><div class="panel-heading"><div><h3>Sales register</h3><p>Sales revenue is calculated from quantity × price per kilogram.</p></div><button class="secondary-button" data-export="sales" type="button">${icon('download')}Export CSV</button></div>${list.length ? tableShell(['DATE','ENTERPRISE / CUSTOMER','QUANTITY','PRICE','SALE VALUE','PAYMENT','ACTIONS'], rows, '') : emptyState('No sales recorded', 'Enter a sale when produce or livestock products are sold. The app calculates the sale value from the weight and price you provide.', 'Record first sale', 'sale', 'receipt')}</section>`;
  }

  function renderWork() {
    const list = [...state.data.workLogs].sort((a,b) => b.date.localeCompare(a.date));
    const rows = list.map(w => `<tr><td>${shortDate(w.date)}</td><td><strong>${esc(w.task)}</strong><div style="margin-top:4px;color:var(--muted-2);font-size:8px">${esc(enterpriseName(w.enterpriseType, w.enterpriseId))}</div></td><td>${esc(siteName(w.siteId))}</td><td>${number(w.people || 0)} people</td><td>${number(w.hours || 0)} hours</td><td>${esc(w.equipment || '—')}</td><td><button class="inline-link" data-edit-record="work" data-record-id="${w.id}" type="button">Edit</button> · <button class="inline-link" data-delete-record="work" data-record-id="${w.id}" type="button">Delete</button></td></tr>`);
    const hours = list.reduce((s,w) => s + Number(w.hours || 0), 0);
    return `${pageIntro('OPERATIONS', 'Work & equipment', 'Record work completed, people involved, hours spent and equipment used. Record the actual labour, fuel and repair costs in Expenses so they feed into financial analysis only once.', `<button class="primary-button" data-open-form="work" type="button">${icon('plus')}Add work record</button>`)}
      <div class="metric-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));max-width:560px">${makeMetric('Work records', number(list.length), 'Tasks recorded', 'clipboard')}${makeMetric('Recorded work time', `${number(hours)} hours`, 'Total hours entered', 'clock')}</div>
      <section class="panel-card"><div class="panel-heading"><div><h3>Work register</h3><p>Labour and equipment activity notes</p></div><button class="secondary-button" data-export="workLogs" type="button">${icon('download')}Export CSV</button></div>${list.length ? tableShell(['DATE','TASK / ENTERPRISE','LOCATION','PEOPLE','HOURS','EQUIPMENT','ACTIONS'], rows, '') : emptyState('No work records yet', 'Capture tasks such as land preparation, weeding, spraying, feeding or harvesting. Financial costs should be entered separately under Expenses.', 'Add a work record', 'work', 'clipboard')}</section>`;
  }

  function renderAnalytics() {
    const totals = calculateTotals();
    const costsByCategory = Object.entries(recordsInPeriod(state.data.expenses).reduce((acc,e) => { acc[e.category] = (acc[e.category] || 0) + Number(e.amountKes || 0); return acc; }, {})).sort((a,b) => b[1] - a[1]);
    const enterpriseStats = allEnterprises().map(ent => {
      const revenue = recordsInPeriod(state.data.sales).filter(s => s.enterpriseType === ent.type && s.enterpriseId === ent.id).reduce((sum,s) => sum + Number(s.amountKes || 0), 0);
      const cost = recordsInPeriod(state.data.expenses).filter(e => e.enterpriseType === ent.type && e.enterpriseId === ent.id).reduce((sum,e) => sum + Number(e.amountKes || 0), 0);
      return { ...ent, revenue, cost, result: revenue - cost };
    });
    const unassignedCost = recordsInPeriod(state.data.expenses).filter(e => !e.enterpriseId).reduce((sum,e) => sum + Number(e.amountKes || 0), 0);
    return `${pageIntro('FINANCIAL INTELLIGENCE', 'Farm analytics', 'Explore how recorded revenue, expenses and production change over time. Assign direct costs to an enterprise to compare crops and livestock more accurately.', `${siteFilterSelect('analyticsSite')}<select class="filter-select" id="analyticsPeriod"><option value="30d" ${selectedPeriod === '30d' ? 'selected' : ''}>Last 30 days</option><option value="90d" ${selectedPeriod === '90d' ? 'selected' : ''}>Last 90 days</option><option value="12m" ${selectedPeriod === '12m' ? 'selected' : ''}>Last 12 months</option><option value="all" ${selectedPeriod === 'all' ? 'selected' : ''}>All records</option></select>`)}
      <div class="metric-grid">${makeMetric('Revenue', money(totals.revenue), periodLabel(), 'trend')}${makeMetric('Expenses', money(totals.expenses), periodLabel(), 'wallet')}${makeMetric('Recorded result', money(totals.profit), 'Revenue less recorded expenses', 'circleDollar')}${makeMetric('Net margin on recorded costs', `${number(totals.margin)}%`, totals.revenue ? 'Based on all expenses entered' : 'Appears when sales are recorded', 'chart')}</div>
      <div class="dashboard-grid">
        <section class="panel-card"><div class="panel-heading"><div><h3>Revenue and expenses trend</h3><p>Compare money earned with money spent</p></div><div class="chart-controls" id="analyticsChartControls"><button data-chart-mode="line" class="${chartMode === 'line' ? 'is-selected' : ''}" type="button">Line</button><button data-chart-mode="bar" class="${chartMode === 'bar' ? 'is-selected' : ''}" type="button">Bar</button></div></div><div class="chart-wrap"><canvas id="analyticsTrend" class="chart-canvas" aria-label="Revenue and expenses trend chart"></canvas><div id="analyticsTrendEmpty" class="chart-empty is-hidden"></div></div></section>
        <section class="panel-card"><div class="panel-heading"><div><h3>Where the money goes</h3><p>Expense totals by category</p></div></div><div id="costBreakdown">${costsByCategory.length ? `<div class="cost-bars">${costsByCategory.slice(0,7).map(([name,value]) => `<div class="cost-row"><div><span>${esc(name)}</span><b>${money(value)}</b></div><div class="cost-track"><i style="width:${(value / costsByCategory[0][1] * 100).toFixed(1)}%"></i></div></div>`).join('')}</div>` : emptyState('No expense analysis yet', 'Record expenses to see which categories account for the largest share of farm spending.', 'Record an expense', 'expense', 'wallet')}</div></section>
      </div>
      <section class="panel-card"><div class="panel-heading"><div><h3>Enterprise performance</h3><p>Only costs directly assigned to each crop or animal group appear against that enterprise.</p></div></div>${enterpriseStats.length ? tableShell(['ENTERPRISE','TYPE','SALES REVENUE','ASSIGNED COSTS','RECORDED RESULT'], enterpriseStats.map(x => `<tr><td><strong>${esc(x.name)}</strong></td><td>${x.type}</td><td>${money(x.revenue)}</td><td>${money(x.cost)}</td><td><strong>${money(x.result)}</strong></td></tr>`), '') : emptyState('No enterprises to compare', 'Register a crop or livestock group, then assign related sales and expenses to it.', 'Register crop', 'crop', 'chart')}
        ${unassignedCost > 0 ? `<p class="form-hint" style="margin-top:12px">${money(unassignedCost)} in expenses are not assigned to an enterprise. These are included in the overall farm result but not distributed across individual crops or livestock groups.</p>` : ''}</section>
      <div class="info-banner" style="margin-top:15px">${icon('info')}<p><strong>Read the result correctly.</strong> This prototype calculates revenue minus the expense records entered. A true net profit margin requires all relevant operating and overhead costs to be recorded. Shared costs should be allocated using a consistent basis rather than assigned arbitrarily.</p></div>`;
  }

  function renderReports() {
    const totals = calculateTotals();
    return `${pageIntro('MANAGEMENT REPORTING', 'Reports', 'Create a clear view of farm performance for a selected period. Export the underlying records as CSV or print this report to save it as a PDF.', `${siteFilterSelect('reportsSite')}<select class="filter-select" id="reportsPeriod"><option value="30d" ${selectedPeriod === '30d' ? 'selected' : ''}>Last 30 days</option><option value="90d" ${selectedPeriod === '90d' ? 'selected' : ''}>Last 90 days</option><option value="12m" ${selectedPeriod === '12m' ? 'selected' : ''}>Last 12 months</option><option value="all" ${selectedPeriod === 'all' ? 'selected' : ''}>All records</option></select><button class="secondary-button" data-print type="button">${icon('printer')}Print / save PDF</button>`)}
      <section class="panel-card" style="margin-bottom:15px"><div class="panel-heading"><div><h3>Farm financial summary</h3><p>${periodLabel()} · Generated ${new Date().toLocaleDateString('en-KE')}</p></div><span class="status-pill neutral">Preview report</span></div><div class="metric-grid">${makeMetric('Revenue', money(totals.revenue), 'Recorded sales', 'trend')}${makeMetric('Expenses', money(totals.expenses), 'Recorded expenditure', 'wallet')}${makeMetric('Profit / loss', money(totals.profit), 'Revenue less recorded costs', 'circleDollar')}${makeMetric('Profit margin', `${number(totals.margin)}%`, 'Net result ÷ revenue', 'chart')}</div><div class="info-banner">${icon('info')}<p>This report is based only on the records currently saved in this workspace. An empty category does not mean that no costs or activities occurred.</p></div></section>
      <section class="panel-card"><div class="panel-heading"><div><h3>Export records</h3><p>Download a CSV file that can be opened in Excel or Google Sheets.</p></div></div><div class="quick-actions-grid">
        ${exportCard('Expenses', 'Expense register', 'wallet', 'expenses')}${exportCard('Capital', 'Funding and asset records', 'bank', 'capitalEntries')}${exportCard('Sales', 'Sales and revenue', 'receipt', 'sales')}${exportCard('Production', 'Harvest and output', 'wheat', 'production')}${exportCard('Inventory', 'Stock and balances', 'boxes', 'inventory')}${exportCard('Crop register', 'Registered crops', 'sprout', 'crops')}${exportCard('Livestock register', 'Animal groups', 'cow', 'livestockGroups')}${exportCard('Work records', 'Tasks and labour hours', 'clipboard', 'workLogs')}${exportCard('All workspace data', 'All current records', 'download', 'all')}
      </div></section>`;
  }
  function exportCard(title, sub, iconName, key) {
    return `<button class="quick-action-card" data-export="${key}" type="button"><span class="quick-action-icon">${icon(iconName)}</span><span style="flex:1"><b>${title}</b><small>${sub}</small></span><span style="color:var(--muted-2)">${icon('download')}</span></button>`;
  }

  function renderSettings() {
    const backendReady = Boolean(window.MugambiBackend?.ready);
    return `${pageIntro('WORKSPACE PREFERENCES', 'Settings', 'Control the appearance, measurement display and data options for this owner workspace. The front-end preview stores data only in this browser until the backend is connected.', '')}
      <div class="settings-grid">
        <section class="panel-card"><div class="panel-heading"><div><h3>Preferences</h3><p>Adjust how the workspace appears.</p></div></div>
          <div class="setting-row"><div><strong>Dark mode</strong><p>Use deep jungle-green surfaces with a muted work canvas.</p></div><button class="toggle ${state.preferences.theme === 'dark' ? 'is-on' : ''}" data-toggle-theme type="button" aria-label="Toggle dark mode" aria-pressed="${state.preferences.theme === 'dark'}"></button></div>
          <div class="setting-row"><div><strong>Weight display</strong><p>Stored quantities are standardised to kilograms. Choose how weights appear on screen.</p></div><select class="filter-select" id="massUnitSelect"><option value="kg" ${state.preferences.displayMassUnit === 'kg' ? 'selected' : ''}>Kilograms (kg)</option><option value="t" ${state.preferences.displayMassUnit === 't' ? 'selected' : ''}>Tonnes (t)</option></select></div>
          <div class="setting-row"><div><strong>Currency</strong><p>Financial figures in this first version use Kenyan shillings.</p></div><span class="status-pill neutral">KES</span></div>
          <div class="setting-row"><div><strong>Guided introduction</strong><p>Replay the walkthrough that introduces the main areas.</p></div><button class="secondary-button" data-action="replay-tour" type="button">Replay guide</button></div>
        </section>
        <section class="panel-card"><div class="panel-heading"><div><h3>System connection</h3><p>Backend integration hand-off.</p></div><span class="status-pill ${backendReady ? '' : 'warning'}">${backendReady ? 'Connected' : 'Front-end preview'}</span></div>
          <div class="setting-row"><div><strong>Firebase / Render data layer</strong><p>${backendReady ? 'A backend adapter has been detected.' : 'Not connected yet. The UI currently saves records locally in this browser.'}</p></div>${icon(backendReady ? 'check' : 'info')}</div>
          <div class="setting-row"><div><strong>Owner authentication</strong><p>Firebase Authentication should verify the owner before cloud data is loaded.</p></div><span class="status-pill neutral">Backend task</span></div>
          <div class="setting-row"><div><strong>Cloud data deletion</strong><p>Production reset must call a secure, authenticated backend deletion function.</p></div><span class="status-pill neutral">Backend task</span></div>
          <p class="form-hint">Do not place Firebase Admin credentials or privileged deletion keys in browser JavaScript.</p>
        </section>
      </div>
      <section class="panel-card danger-zone" style="margin-top:15px"><div class="panel-heading"><div><h3>Reset workspace</h3><p>Clear all records and return this app to its brand-new state.</p></div>${icon('trash')}</div><div class="setting-row"><div><strong>Erase all workspace data</strong><p>Removes locations, crops, livestock groups, stock, expenses, capital and asset records, production, sales, work records and saved preferences from this browser. The guided tour will be shown again.</p></div><button class="danger-button" data-action="reset" type="button">Reset all data</button></div><p class="form-hint">In the front-end preview this clears local browser data. Once cloud storage is connected, the backend developer must also implement the secure cloud deletion hook described in the project README.</p></section>`;
  }

  function renderPage(page) {
    const root = $('#pageContent');
    const renderers = {
      dashboard: renderDashboard, locations: renderLocations, crops: renderCrops, livestock: renderLivestock,
      inventory: renderInventory, expenses: renderExpenses, capital: renderCapital, production: renderProduction, sales: renderSales,
      work: renderWork, analytics: renderAnalytics, reports: renderReports, settings: renderSettings
    };
    root.innerHTML = renderers[page] ? renderers[page]() : renderDashboard();
    if (page === 'dashboard') drawTrendChart('overviewTrend', 'overviewTrendEmpty', 'line');
    if (page === 'analytics') {
      drawTrendChart('analyticsTrend', 'analyticsTrendEmpty', chartMode);
      drawCostBars();
    }
    if (page === 'settings') applyTheme();
    refreshNotifications();
  }

  function drawTrendChart(canvasId, emptyId, mode = 'line') {
    const canvas = $(`#${canvasId}`);
    const empty = $(`#${emptyId}`);
    if (!canvas) return;
    const { labels, revenue, expenses } = monthlySeries();
    const hasValues = revenue.some(v => v > 0) || expenses.some(v => v > 0);
    if (!hasValues) {
      canvas.style.display = 'none';
      empty.classList.remove('is-hidden');
      empty.innerHTML = `<div class="chart-empty-inner"><span class="chart-empty-icon">${icon('chart')}</span><strong>No financial trend to display</strong><p>Once sales and expenses are recorded, this graph will show the actual figures. No sample data is being used.</p></div>`;
      return;
    }
    canvas.style.display = 'block';
    empty.classList.add('is-hidden');
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    canvas.width = Math.max(320, rect.width) * dpr;
    canvas.height = 225 * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    const w = canvas.width / dpr, h = canvas.height / dpr;
    const styles = getComputedStyle(document.body);
    const green = styles.getPropertyValue('--green-700').trim() || '#2d7957';
    const gold = '#c9a36c';
    const grid = styles.getPropertyValue('--line').trim() || '#e8ede9';
    const muted = styles.getPropertyValue('--muted-2').trim() || '#96a199';
    const left = 48, right = 12, top = 14, bottom = 28;
    const chartW = w - left - right, chartH = h - top - bottom;
    const maxVal = Math.max(1, ...revenue, ...expenses) * 1.18;
    ctx.clearRect(0,0,w,h);
    ctx.font = '9px DM Sans, sans-serif';
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = muted;
    for (let i=0;i<=4;i++) {
      const val = maxVal * i / 4;
      const y = top + chartH - (i/4)*chartH;
      ctx.strokeStyle = grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(left,y); ctx.lineTo(w-right,y); ctx.stroke();
      ctx.fillText(axisMoney(val), left-8, y);
    }
    const x = i => left + (labels.length === 1 ? chartW/2 : i * chartW/(labels.length-1));
    labels.forEach((lab,i) => { ctx.textAlign='center'; ctx.fillStyle=muted; ctx.fillText(lab, x(i), h-11); });
    if (mode === 'bar') {
      const step = chartW / labels.length;
      const bw = Math.min(18, step * .27);
      labels.forEach((_,i) => {
        const cx = left + i*step + step/2;
        const rh = (revenue[i]/maxVal)*chartH, eh = (expenses[i]/maxVal)*chartH;
        ctx.fillStyle = green; roundedBar(ctx,cx-bw-2,top+chartH-rh,bw,rh,4);
        ctx.fillStyle = gold; roundedBar(ctx,cx+2,top+chartH-eh,bw,eh,4);
      });
    } else {
      drawLine(revenue, green); drawLine(expenses, gold);
    }
    function drawLine(values, color) {
      ctx.beginPath(); ctx.strokeStyle=color; ctx.lineWidth=2.4; ctx.lineJoin='round'; ctx.lineCap='round';
      values.forEach((v,i) => { const px=x(i), py=top+chartH-(v/maxVal)*chartH; i===0?ctx.moveTo(px,py):ctx.lineTo(px,py); });
      ctx.stroke();
      values.forEach((v,i) => { const px=x(i), py=top+chartH-(v/maxVal)*chartH; ctx.beginPath(); ctx.fillStyle=styles.getPropertyValue('--surface').trim(); ctx.strokeStyle=color; ctx.lineWidth=2; ctx.arc(px,py,3.1,0,Math.PI*2); ctx.fill(); ctx.stroke(); });
    }
  }
  function roundedBar(ctx,x,y,w,h,r) {
    if (h <= 0) return;
    const rr = Math.min(r,w/2,h/2);
    ctx.beginPath(); ctx.moveTo(x+rr,y); ctx.arcTo(x+w,y,x+w,y+h,rr); ctx.arcTo(x+w,y+h,x,y+h,rr); ctx.arcTo(x,y+h,x,y,rr); ctx.arcTo(x,y,x+w,y,rr); ctx.closePath(); ctx.fill();
  }
  function axisMoney(n) {
    if (n >= 1000000) return `${(n/1000000).toFixed(1)}m`;
    if (n >= 1000) return `${(n/1000).toFixed(0)}k`;
    return number(n);
  }
  function monthlySeries() {
    const allDates = [...state.data.sales, ...state.data.expenses]
      .filter(x => selectedSite === 'all' || x.siteId === selectedSite)
      .map(x => x.date).filter(Boolean).sort();
    const useYearBuckets = selectedPeriod === 'all' && allDates.length && monthsBetweenOldestAndNow() > 12;
    const labels = [];
    const keys = [];
    if (useYearBuckets) {
      const firstYear = Number(allDates[0].slice(0,4));
      const lastYear = new Date().getFullYear();
      for (let year = firstYear; year <= lastYear; year++) { keys.push(String(year)); labels.push(String(year)); }
    } else {
      const months = [];
      const now = new Date();
      const count = selectedPeriod === '30d' ? 2 : selectedPeriod === '90d' ? 4 : selectedPeriod === 'all' ? Math.max(6, Math.min(12, monthsBetweenOldestAndNow())) : 12;
      for (let i=count-1;i>=0;i--) {
        const d = new Date(now.getFullYear(), now.getMonth()-i, 1);
        months.push({ key: `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`, label: d.toLocaleDateString('en-KE',{month:'short'}) });
      }
      months.forEach(m => { keys.push(m.key); labels.push(m.label); });
    }
    const revenue = keys.map(key => state.data.sales.filter(s => (useYearBuckets ? s.date?.slice(0,4) : s.date?.slice(0,7)) === key && dateWithinPeriod(s.date) && (selectedSite === 'all' || s.siteId === selectedSite)).reduce((sum,s) => sum+Number(s.amountKes||0),0));
    const expenses = keys.map(key => state.data.expenses.filter(s => (useYearBuckets ? s.date?.slice(0,4) : s.date?.slice(0,7)) === key && dateWithinPeriod(s.date) && (selectedSite === 'all' || s.siteId === selectedSite)).reduce((sum,s) => sum+Number(s.amountKes||0),0));
    return { labels, revenue, expenses };
  }
  function monthsBetweenOldestAndNow() {
    const dates = [...state.data.sales, ...state.data.expenses].map(x=>x.date).filter(Boolean).sort();
    if (!dates.length) return 6;
    const first = new Date(`${dates[0]}T00:00:00`); const now = new Date();
    return Math.max(1, Math.min(12, (now.getFullYear()-first.getFullYear())*12 + now.getMonth()-first.getMonth()+1));
  }
  function drawCostBars() {
    // CSS bars are rendered by renderAnalytics. This method is reserved for a future optional chart adapter.
  }

  function getNotifications() {
    const notes = [];
    state.data.inventory.forEach(item => {
      const balance = itemBalance(item.id);
      if (Number(item.reorderKg || 0) > 0 && balance <= Number(item.reorderKg || 0)) notes.push({ id: `stock-${item.id}`, type: 'stock', icon: 'boxes', title: `Low stock: ${item.name}`, body: `${displayWeight(balance)} available · reorder point ${displayWeight(item.reorderKg)}`, action: 'inventory' });
    });
    const dueSales = state.data.sales.filter(x => x.paymentStatus !== 'Paid');
    if (dueSales.length) notes.push({ id: 'sales-unpaid', type: 'payment', icon: 'receipt', title: `${dueSales.length} sale${dueSales.length===1?'':'s'} not marked fully paid`, body: `Recorded sale value in these entries: ${money(dueSales.reduce((s,x)=>s+Number(x.amountKes||0),0))}`, action: 'sales' });
    return notes;
  }
  function refreshNotifications() {
    const notes = getNotifications();
    const unread = notes.filter(n => !state.preferences.readNotifications.includes(n.id));
    const count = $('#notificationCount');
    if (count) { count.textContent = unread.length > 9 ? '9+' : unread.length; count.classList.toggle('is-hidden', unread.length === 0); }
    const list = $('#notificationList');
    if (!list) return;
    $('#notificationSummary').textContent = notes.length ? `${unread.length} unread alert${unread.length===1?'':'s'}` : "You're all caught up.";
    $('#markAllRead').classList.toggle('is-hidden', unread.length === 0);
    list.innerHTML = notes.length ? notes.map(n => `<div class="notification-item ${unread.some(u=>u.id===n.id)?'is-unread':''}"><span class="notification-icon ${n.type==='stock'?'warning':''}">${icon(n.icon)}</span><div style="flex:1"><strong>${esc(n.title)}</strong><p>${esc(n.body)}</p><button class="inline-link" data-nav="${n.action}" type="button">Open section →</button></div></div>`).join('') : `<div class="empty-state" style="min-height:230px"><div class="empty-state-icon">${icon('bell')}</div><h3>No notifications</h3><p>Relevant in-app reminders will appear here when your saved records trigger them.</p></div>`;
  }

  const formDefinitions = {
    site: { title: 'Add farm location', description: 'Create a location under Mugambi’s ownership.', fields: () => `
      <div class="form-field full"><label>Location name *</label><input name="name" required maxlength="80" placeholder="Enter the name Mugambi uses" /></div>
      <div class="form-field"><label>County / region</label><input name="region" maxlength="80" placeholder="e.g. County or area" /></div>
      <div class="form-field"><label>Area (optional)</label><div class="input-with-unit"><input name="area" type="number" min="0" step="0.01" placeholder="0.00" /><select name="areaUnit"><option value="acres">Acres</option><option value="hectares">Hectares</option></select></div></div>
      <div class="form-field full"><label>Notes</label><textarea name="notes" placeholder="Optional description of this location"></textarea></div>` },
    crop: { title: 'Register a crop', description: 'Enter a crop Mugambi actually grows. No crop list has been preloaded.', fields: () => `
      <div class="form-field"><label>Crop name *</label><input name="name" required maxlength="80" placeholder="Enter crop name" /></div>
      <div class="form-field"><label>Variety</label><input name="variety" maxlength="80" placeholder="Optional variety" /></div>
      ${siteSelect()}
      <div class="form-field"><label>Plot / field name</label><input name="plotName" maxlength="80" placeholder="Optional plot reference" /></div>
      <div class="form-field"><label>Planting date</label><input name="plantedOn" type="date" /></div>
      <div class="form-field"><label>Status</label><select name="status"><option value="Growing">Growing</option><option value="Harvested">Harvested</option><option value="Resting">Resting</option></select></div>` },
    livestock: { title: 'Register an animal group', description: 'Add a real livestock group and its current headcount.', fields: () => `
      <div class="form-field"><label>Group name *</label><input name="name" required maxlength="80" placeholder="e.g. Dairy herd / poultry group" /></div>
      <div class="form-field"><label>Species *</label><input name="species" required maxlength="60" placeholder="Enter species" /></div>
      <div class="form-field"><label>Breed (optional)</label><input name="breed" maxlength="60" placeholder="Enter breed if known" /></div>
      <div class="form-field"><label>Current headcount *</label><input name="headCount" type="number" min="0" step="1" required placeholder="Number of animals" /><small class="form-hint">Animal numbers are counted as head, not kilograms.</small></div>
      ${siteSelect()}
      <div class="form-field full"><label>Notes</label><textarea name="notes" placeholder="Optional group details"></textarea></div>` },
    inventory: { title: 'Add stock item', description: 'Create an input or stock item and enter its opening balance.', fields: () => `
      <div class="form-field"><label>Item name *</label><input name="name" required maxlength="80" placeholder="Enter item name" /></div>
      <div class="form-field"><label>Category</label><select name="category"><option value="" selected disabled>Select category</option><option value="Seed">Seed</option><option value="Fertiliser">Fertiliser</option><option value="Crop protection">Crop protection</option><option value="Animal feed">Animal feed</option><option value="Veterinary">Veterinary</option><option value="Fuel / equipment input">Fuel / equipment input</option><option value="Other">Other</option></select></div>
      <div class="form-field"><label>Opening stock</label><div class="input-with-unit"><input name="opening" type="number" min="0" step="0.001" value="0" /><select name="unit"><option value="kg">kg</option><option value="t">t</option></select></div></div>
      <div class="form-field"><label>Reorder level</label><div class="input-with-unit"><input name="reorder" type="number" min="0" step="0.001" value="0" /><select name="reorderUnit"><option value="kg">kg</option><option value="t">t</option></select></div></div>
      ${siteSelect()}
      <div class="form-field full"><label>Notes</label><textarea name="notes" placeholder="Optional stock details"></textarea></div>` },
    movement: { title: 'Record stock movement', description: 'Update the physical quantity of an existing stock item.', fields: () => `
      <div class="form-field full"><label>Stock item *</label><select name="itemId" required>${optionList(state.data.inventory.map(i=>({id:i.id,name:i.name})), 'Select stock item')}</select></div>
      <div class="form-field"><label>Movement type *</label><select name="type"><option value="received">Received / added</option><option value="used">Used</option><option value="wastage">Wasted / damaged</option></select></div>
      <div class="form-field"><label>Quantity *</label><div class="input-with-unit"><input name="quantity" type="number" min="0.001" step="0.001" required placeholder="0.00" /><select name="unit"><option value="kg">kg</option><option value="t">t</option></select></div></div>
      <div class="form-field"><label>Date *</label><input name="date" type="date" required value="${todayISO()}" /></div>
      <div class="form-field full"><label>Notes</label><textarea name="notes" placeholder="Optional reason or use details"></textarea></div>
      <small class="form-hint form-field full">Record the money paid for purchased stock separately in Expenses. A stock movement changes quantity only, so the same purchase is not counted twice.</small>` },
    expense: { title: 'Record an expense', description: 'Capture money spent by the farm and assign it to an enterprise when possible.', fields: () => `
      <div class="form-field"><label>Date *</label><input name="date" type="date" required value="${todayISO()}" /></div>
      <div class="form-field"><label>Expense category *</label><select name="category" required><option value="" selected disabled>Select expense category</option>${CATEGORIES.map(c=>`<option value="${c}">${c}</option>`).join('')}</select></div>
      <div class="form-field full"><label>Description *</label><input name="description" required maxlength="120" placeholder="What was the money spent on?" /></div>
      <div class="form-field"><label>Amount (KES) *</label><input name="amountKes" type="number" min="0.01" step="0.01" required placeholder="0.00" /></div>
      <div class="form-field"><label>Payment status</label><select name="paymentStatus" required><option value="" selected disabled>Choose status</option><option value="Paid">Paid</option><option value="Pending">Pending</option><option value="Partially paid">Partially paid</option></select></div>
      ${siteSelect()}
      ${enterpriseSelectFields()}
      <div class="form-field"><label>Production stage</label><select name="stage"><option value="General">General / overhead</option><option value="Land preparation">Land preparation</option><option value="Planting">Planting</option><option value="Maintenance">Maintenance</option><option value="Harvest">Harvest</option><option value="Post-harvest">Post-harvest</option><option value="Livestock care">Livestock care</option></select></div>
      <div class="form-field full"><label>Notes</label><textarea name="notes" placeholder="Optional reference, supplier or receipt details"></textarea></div>` },
    capital: { title: 'Add capital record', description: 'Record owner funding, borrowing or a major asset purchase separately from operating expenses.', fields: () => `
      <div class="form-field"><label>Date *</label><input name="date" type="date" required value="${todayISO()}" /></div>
      <div class="form-field"><label>Capital movement *</label><select name="type" required><option value="" selected disabled>Choose movement</option><option value="Capital introduced">Capital introduced</option><option value="Loan received">Loan received</option><option value="Asset purchase">Asset purchase</option><option value="Owner withdrawal">Owner withdrawal</option><option value="Loan repayment">Loan repayment</option></select></div>
      <div class="form-field full"><label>Description *</label><input name="description" required maxlength="120" placeholder="e.g. Owner contribution, tractor purchase, loan received" /></div>
      <div class="form-field"><label>Amount (KES) *</label><input name="amountKes" type="number" min="0.01" step="0.01" required placeholder="0.00" /></div>
      ${siteSelect()}
      <div class="form-field full"><label>Notes / reference</label><textarea name="notes" placeholder="Optional supplier, lender or asset details"></textarea></div>` },
    production: { title: 'Record production / harvest', description: 'Record measured output and any losses. Weight is stored in kilograms.', fields: () => `
      <div class="form-field"><label>Date *</label><input name="date" type="date" required value="${todayISO()}" /></div>
      <div class="form-field"><label>Enterprise type *</label><select name="enterpriseType" class="enterprise-type" required><option value="">Choose type</option><option value="crop">Crop</option><option value="livestock">Livestock</option></select></div>
      <div class="form-field full"><label>Crop / animal group *</label><select name="enterpriseId" class="enterprise-dependent" required><option value="">Choose an enterprise type first</option></select></div>
      ${siteSelect()}
      <div class="form-field"><label>Quantity produced *</label><div class="input-with-unit"><input name="quantity" type="number" min="0.001" step="0.001" required placeholder="0.00" /><select name="unit"><option value="kg">kg</option><option value="t">t</option></select></div></div>
      <div class="form-field"><label>Loss / waste quantity</label><div class="input-with-unit"><input name="loss" type="number" min="0" step="0.001" value="0" /><select name="lossUnit"><option value="kg">kg</option><option value="t">t</option></select></div></div>
      <div class="form-field full"><label>Notes</label><textarea name="notes" placeholder="Quality, storage, harvest or production notes"></textarea></div>` },
    sale: { title: 'Record a sale', description: 'Record what was sold. Revenue is calculated from quantity multiplied by the price per kilogram.', fields: () => `
      <div class="form-field"><label>Date *</label><input name="date" type="date" required value="${todayISO()}" /></div>
      <div class="form-field"><label>Enterprise type *</label><select name="enterpriseType" class="enterprise-type" required><option value="">Choose type</option><option value="crop">Crop</option><option value="livestock">Livestock</option></select></div>
      <div class="form-field full"><label>Crop / animal group *</label><select name="enterpriseId" class="enterprise-dependent" required><option value="">Choose an enterprise type first</option></select></div>
      ${siteSelect()}
      <div class="form-field"><label>Quantity sold *</label><div class="input-with-unit"><input name="quantity" type="number" min="0.001" step="0.001" required placeholder="0.00" /><select name="unit"><option value="kg">kg</option><option value="t">t</option></select></div></div>
      <div class="form-field"><label>Price per kg (KES) *</label><input name="pricePerKgKes" type="number" min="0.01" step="0.01" required placeholder="0.00" /></div>
      <div class="form-field full"><div class="calculated-box"><span>Calculated sale value</span><strong id="salePreview">KES 0.00</strong></div></div>
      <div class="form-field"><label>Customer / buyer</label><input name="customer" maxlength="80" placeholder="Optional buyer name" /></div>
      <div class="form-field"><label>Payment status</label><select name="paymentStatus" required><option value="" selected disabled>Choose status</option><option value="Paid">Paid</option><option value="Pending">Pending</option><option value="Partially paid">Partially paid</option></select></div>
      <div class="form-field full"><label>Notes</label><textarea name="notes" placeholder="Optional sale or delivery details"></textarea></div>` },
    work: { title: 'Add a work record', description: 'Record activity and time. Enter the money spent on labour or equipment separately in Expenses.', fields: () => `
      <div class="form-field"><label>Date *</label><input name="date" type="date" required value="${todayISO()}" /></div>
      <div class="form-field"><label>Task / activity *</label><input name="task" required maxlength="100" placeholder="e.g. Weeding, feeding, spraying" /></div>
      ${siteSelect()}
      ${enterpriseSelectFields()}
      <div class="form-field"><label>People involved</label><input name="people" type="number" min="0" step="1" placeholder="0" /></div>
      <div class="form-field"><label>Hours worked</label><input name="hours" type="number" min="0" step="0.25" placeholder="0.0" /></div>
      <div class="form-field full"><label>Equipment used</label><input name="equipment" maxlength="100" placeholder="Optional equipment / machinery" /></div>
      <div class="form-field full"><label>Notes</label><textarea name="notes" placeholder="Optional work details"></textarea></div>` }
  };

  const formCollections = { site: 'sites', crop: 'crops', livestock: 'livestockGroups', inventory: 'inventory', expense: 'expenses', capital: 'capitalEntries', production: 'production', sale: 'sales', work: 'workLogs' };

  function openForm(type, itemId = '', editId = '') {
    if (type === 'quick') return openQuickAdd();
    const def = formDefinitions[type];
    if (!def) return;
    $('#modalRoot').innerHTML = `<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modalTitle"><div class="modal-head"><div><p class="eyebrow">NEW WORKSPACE RECORD</p><h2 id="modalTitle">${editId ? `Edit ${def.title.replace(/^(Add|Register|Record) /, '')}` : def.title}</h2><p>${def.description}</p></div><button class="icon-button" data-close-modal aria-label="Close form" type="button">${icon('close')}</button></div><div class="modal-body"><form id="recordForm" data-form="${type}" data-edit-id="${esc(editId)}"><div class="form-grid">${def.fields()}</div><div id="formError" class="form-error" role="alert"></div><div class="form-footer"><button class="secondary-button" data-close-modal type="button">Cancel</button><button class="primary-button" type="submit">${icon('check')}Save record</button></div></form></div></div>`;
    if (itemId) {
      const itemSelect = $('#recordForm [name="itemId"]');
      if (itemSelect) itemSelect.value = itemId;
    }
    attachFormDynamicEvents();
    if (editId) populateEditForm(type, editId);
    $('#modalRoot input, #modalRoot select, #modalRoot textarea')?.focus();
  }

  function populateEditForm(type, editId) {
    const collection = formCollections[type];
    const record = collection ? getById(state.data[collection], editId) : null;
    const form = $('#recordForm');
    if (!record || !form) return;
    const set = (name, value) => { const field = form.querySelector(`[name="${name}"]`); if (field && value != null) field.value = value; };
    const setMass = (valueName, unitName, kg) => {
      const unit = state.preferences.displayMassUnit || 'kg';
      set(unitName, unit);
      set(valueName, Number(kg || 0) / MASS_UNITS[unit]);
    };
    Object.entries(record).forEach(([key, value]) => {
      if (['id','createdAt','updatedAt','openingKg','reorderKg','quantityKg','lossKg'].includes(key)) return;
      if (key === 'siteId' || key === 'enterpriseId') return;
      set(key, value);
    });
    if (type === 'site') set('area', record.area || '');
    if (type === 'inventory') { setMass('opening','unit',record.openingKg); setMass('reorder','reorderUnit',record.reorderKg); }
    if (type === 'production') { setMass('quantity','unit',record.quantityKg); setMass('loss','lossUnit',record.lossKg); }
    if (type === 'sale') setMass('quantity','unit',record.quantityKg);
    if (record.siteId) set('siteId', record.siteId);
    const enterpriseType = form.querySelector('[name="enterpriseType"]');
    if (enterpriseType) {
      enterpriseType.value = record.enterpriseType || '';
      enterpriseType.dispatchEvent(new Event('change'));
      set('enterpriseId', record.enterpriseId || '');
    }
    const quantityField = form.querySelector('[name="quantity"]');
    if (quantityField) quantityField.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function openDeleteModal(type, recordId) {
    const collection = formCollections[type];
    const record = collection ? getById(state.data[collection], recordId) : null;
    if (!record) return;
    const label = type === 'site' ? 'farm location' : type === 'crop' ? 'crop' : type === 'livestock' ? 'livestock group' : type === 'inventory' ? 'stock item' : type === 'expense' ? 'expense' : type === 'production' ? 'production record' : type === 'sale' ? 'sale' : 'work record';
    const name = record.name || record.description || record.task || record.category || label;
    $('#modalRoot').innerHTML = `<div class="modal-card modal-small" role="alertdialog" aria-modal="true" aria-labelledby="deleteTitle"><div class="modal-head"><div><p class="eyebrow" style="color:#b35b5b">DELETE RECORD</p><h2 id="deleteTitle">Delete this ${label}?</h2><p>${esc(name)}</p></div><button class="icon-button" data-close-modal aria-label="Close" type="button">${icon('close')}</button></div><div class="modal-body"><div class="confirm-warning">This removes this record from the workspace. Related financial records will be preserved, but references to the deleted record will be cleared so totals are not erased accidentally.</div><div class="form-footer"><button class="secondary-button" data-close-modal type="button">Cancel</button><button class="danger-button" data-confirm-delete="${type}" data-record-id="${recordId}" type="button">Delete record</button></div></div></div>`;
  }

  async function deleteRecord(type, recordId) {
    const collection = formCollections[type];
    if (!collection) return;
    if (window.MugambiBackend?.ready) {
      if (typeof window.MugambiBackend.deleteRecord !== 'function') { toast('Delete unavailable', 'The backend developer still needs to implement deleteRecord().', 'error'); return; }
      try { await window.MugambiBackend.deleteRecord(collection, recordId); }
      catch (error) { toast('Delete failed', error.message || 'The backend could not delete this record.', 'error'); return; }
    }
    state.data[collection] = state.data[collection].filter(item => item.id !== recordId);
    if (type === 'site') {
      if (selectedSite === recordId) { selectedSite = 'all'; state.preferences.siteFilter = 'all'; }
      ['crops','livestockGroups','inventory','expenses','production','sales','workLogs'].forEach(key => state.data[key].forEach(item => { if (item.siteId === recordId) item.siteId = ''; }));
    }
    if (type === 'crop' || type === 'livestock') {
      const enterpriseType = type;
      ['expenses','production','sales','workLogs'].forEach(key => state.data[key].forEach(item => {
        if (item.enterpriseType === enterpriseType && item.enterpriseId === recordId) { item.enterpriseType = ''; item.enterpriseId = ''; }
      }));
    }
    if (type === 'inventory') state.data.inventoryMovements = state.data.inventoryMovements.filter(m => m.itemId !== recordId);
    store();
    $('#modalRoot').innerHTML = '';
    renderPage(currentPage);
    toast('Record deleted', 'Related financial and activity records were retained.');
  }

  function openQuickAdd() {
    $('#modalRoot').innerHTML = `<div class="modal-card modal-small" role="dialog" aria-modal="true" aria-labelledby="quickAddTitle"><div class="modal-head"><div><p class="eyebrow">QUICK CREATE</p><h2 id="quickAddTitle">What would you like to add?</h2><p>Choose the type of record you want to create.</p></div><button class="icon-button" data-close-modal aria-label="Close" type="button">${icon('close')}</button></div><div class="modal-body"><div class="quick-actions-grid">${[
      ['Farm location','pin','site'],['Crop','sprout','crop'],['Livestock group','cow','livestock'],['Stock item','boxes','inventory'],['Expense','wallet','expense'],['Capital / asset','bank','capital'],['Production / harvest','wheat','production'],['Sale','receipt','sale'],['Work record','clipboard','work']
    ].map(([name,ic,type])=>`<button class="quick-action-card" data-open-form="${type}" type="button"><span class="quick-action-icon">${icon(ic)}</span><span><b>${name}</b><small>Create a new record</small></span></button>`).join('')}</div></div></div>`;
  }

  function attachFormDynamicEvents() {
    const form = $('#recordForm');
    if (!form) return;
    form.querySelectorAll('.enterprise-type').forEach(select => {
      select.addEventListener('change', () => {
        const wrapper = form.querySelector('.enterprise-dependent');
        if (wrapper) populateEnterpriseSelect(wrapper, select.value);
        else filterEnterpriseOptions(form, select.value);
      });
      if (select.value) {
        const wrapper = form.querySelector('.enterprise-dependent');
        if (wrapper) populateEnterpriseSelect(wrapper, select.value);
        else filterEnterpriseOptions(form, select.value);
      }
    });
    const qty = form.querySelector('[name="quantity"]');
    const unit = form.querySelector('[name="unit"]');
    const price = form.querySelector('[name="pricePerKgKes"]');
    if (qty && unit && price) {
      const update = () => {
        const amount = toKg(qty.value, unit.value) * Number(price.value || 0);
        $('#salePreview').textContent = money(amount);
      };
      qty.addEventListener('input', update); unit.addEventListener('change', update); price.addEventListener('input', update);
    }
  }
  function populateEnterpriseSelect(select, type) {
    const items = allEnterprises().filter(x => x.type === type);
    select.innerHTML = items.length ? optionList(items, 'Select enterprise') : '<option value="">No enterprise registered for this type</option>';
  }
  function filterEnterpriseOptions(form, type) {
    const select = form.querySelector('[name="enterpriseId"]');
    if (!select) return;
    const current = select.value;
    const entries = allEnterprises().filter(x => !type || x.type === type);
    select.innerHTML = `<option value="">${type ? 'No specific enterprise' : 'No specific enterprise'}</option>${entries.map(x=>`<option value="${x.id}" data-type="${x.type}">${esc(x.name)} (${x.type})</option>`).join('')}`;
    if (entries.some(x=>x.id===current)) select.value = current;
  }

  async function saveRecord(type, formData, editId = '') {
    const d = state.data;
    const collectionForEdit = formCollections[type];
    const previous = editId && collectionForEdit ? getById(d[collectionForEdit], editId) : null;
    const base = { id: editId || uid(), createdAt: previous?.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString() };
    let record, collection;
    switch (type) {
      case 'site':
        record = { ...base, name: formData.get('name').trim(), region: formData.get('region').trim(), area: Number(formData.get('area') || 0), areaUnit: formData.get('areaUnit'), notes: formData.get('notes').trim() }; collection = 'sites'; break;
      case 'crop':
        record = { ...base, name: formData.get('name').trim(), variety: formData.get('variety').trim(), siteId: formData.get('siteId'), plotName: formData.get('plotName').trim(), plantedOn: formData.get('plantedOn'), status: formData.get('status') }; collection = 'crops'; break;
      case 'livestock':
        record = { ...base, name: formData.get('name').trim(), species: formData.get('species').trim(), breed: formData.get('breed').trim(), headCount: Number(formData.get('headCount')), siteId: formData.get('siteId'), notes: formData.get('notes').trim() }; collection = 'livestockGroups'; break;
      case 'inventory':
        record = { ...base, name: formData.get('name').trim(), category: formData.get('category'), openingKg: toKg(formData.get('opening'), formData.get('unit')), reorderKg: toKg(formData.get('reorder'), formData.get('reorderUnit')), siteId: formData.get('siteId'), notes: formData.get('notes').trim() }; collection = 'inventory'; break;
      case 'movement': {
        const item = getById(d.inventory, formData.get('itemId'));
        const qty = toKg(formData.get('quantity'), formData.get('unit'));
        if (!item) throw new Error('Choose a stock item before recording a movement.');
        const balance = itemBalance(item.id);
        if (formData.get('type') !== 'received' && qty > balance) throw new Error(`Only ${displayWeight(balance)} is available. The movement is larger than the current balance.`);
        record = { ...base, itemId: item.id, type: formData.get('type'), quantityKg: qty, date: formData.get('date'), notes: formData.get('notes').trim() }; collection = 'inventoryMovements'; break;
      }
      case 'capital':
        record = { ...base, date: formData.get('date'), type: formData.get('type'), description: formData.get('description').trim(), amountKes: Number(formData.get('amountKes')), siteId: formData.get('siteId'), notes: formData.get('notes').trim() }; collection = 'capitalEntries'; break;
      case 'expense': {
        const entType = formData.get('enterpriseType'), entId = formData.get('enterpriseId');
        const ent = entType === 'crop' ? getById(d.crops, entId) : entType === 'livestock' ? getById(d.livestockGroups, entId) : null;
        record = { ...base, date: formData.get('date'), category: formData.get('category'), description: formData.get('description').trim(), amountKes: Number(formData.get('amountKes')), paymentStatus: formData.get('paymentStatus'), siteId: formData.get('siteId') || ent?.siteId || '', enterpriseType: entType, enterpriseId: entId, stage: formData.get('stage'), notes: formData.get('notes').trim() }; collection = 'expenses'; break;
      }
      case 'production': {
        const qty = toKg(formData.get('quantity'), formData.get('unit'));
        const loss = toKg(formData.get('loss'), formData.get('lossUnit'));
        if (loss > qty) throw new Error('Loss quantity cannot be greater than the quantity produced.');
        const ent = formData.get('enterpriseType') === 'crop' ? getById(d.crops, formData.get('enterpriseId')) : getById(d.livestockGroups, formData.get('enterpriseId'));
        record = { ...base, date: formData.get('date'), enterpriseType: formData.get('enterpriseType'), enterpriseId: formData.get('enterpriseId'), siteId: formData.get('siteId') || ent?.siteId || '', quantityKg: qty, lossKg: loss, notes: formData.get('notes').trim() }; collection = 'production'; break;
      }
      case 'sale': {
        const qty = toKg(formData.get('quantity'), formData.get('unit'));
        const price = Number(formData.get('pricePerKgKes'));
        const ent = formData.get('enterpriseType') === 'crop' ? getById(d.crops, formData.get('enterpriseId')) : getById(d.livestockGroups, formData.get('enterpriseId'));
        record = { ...base, date: formData.get('date'), enterpriseType: formData.get('enterpriseType'), enterpriseId: formData.get('enterpriseId'), siteId: formData.get('siteId') || ent?.siteId || '', quantityKg: qty, pricePerKgKes: price, amountKes: qty * price, customer: formData.get('customer').trim(), paymentStatus: formData.get('paymentStatus'), notes: formData.get('notes').trim() }; collection = 'sales'; break;
      }
      case 'work':
        const entType = formData.get('enterpriseType'), entId = formData.get('enterpriseId');
        const ent = entType === 'crop' ? getById(d.crops, entId) : entType === 'livestock' ? getById(d.livestockGroups, entId) : null;
        record = { ...base, date: formData.get('date'), task: formData.get('task').trim(), siteId: formData.get('siteId') || ent?.siteId || '', enterpriseType: entType, enterpriseId: entId, people: Number(formData.get('people') || 0), hours: Number(formData.get('hours') || 0), equipment: formData.get('equipment').trim(), notes: formData.get('notes').trim() }; collection = 'workLogs'; break;
      default: throw new Error('This record type is not available.');
    }
    if (['expenses','capitalEntries'].includes(collection) && record.amountKes <= 0) throw new Error('Enter an amount greater than zero.');
    if (['production','sales'].includes(collection) && (!record.enterpriseType || !record.enterpriseId || !getById(record.enterpriseType === 'crop' ? d.crops : d.livestockGroups, record.enterpriseId))) throw new Error('Register and select a crop or livestock group first.');
    const existingIndex = editId ? d[collection].findIndex(item => item.id === editId) : -1;
    if (editId && existingIndex < 0) throw new Error('This record no longer exists. Refresh and try again.');
    // BACKEND INTEGRATION POINT: save first so a failed cloud write is not reported as a successful record save.
    if (window.MugambiBackend?.ready) {
      if (typeof window.MugambiBackend.saveRecord !== 'function') throw new Error('The backend saveRecord() method has not been implemented.');
      await window.MugambiBackend.saveRecord(collection, record);
    }
    if (editId) d[collection][existingIndex] = { ...d[collection][existingIndex], ...record };
    else d[collection].push(record);
    store();
    return { record, collection };
  }

  async function submitRecord(form) {
    const type = form.dataset.form;
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    try {
      const editId = form.dataset.editId || '';
      await saveRecord(type, new FormData(form), editId);
      $('#modalRoot').innerHTML = '';
      const label = ({ site: 'Farm location', crop: 'Crop', livestock: 'Livestock group', inventory: 'Stock item', movement: 'Stock movement', expense: 'Expense', capital: 'Capital record', production: 'Production record', sale: 'Sale', work: 'Work record' })[type] || 'Record';
      toast(`${label} ${editId ? 'updated' : 'saved'}`, 'Your workspace has been updated.');
      if (type === 'site') setPage('locations');
      else if (type === 'crop') setPage('crops');
      else if (type === 'livestock') setPage('livestock');
      else if (type === 'inventory' || type === 'movement') setPage('inventory');
      else if (type === 'expense') setPage('expenses');
      else if (type === 'capital') setPage('capital');
      else if (type === 'production') setPage('production');
      else if (type === 'sale') setPage('sales');
      else if (type === 'work') setPage('work');
      refreshNotifications();
    } catch (error) {
      $('#formError').textContent = error.message || 'Unable to save this record.';
      submitBtn.disabled = false;
    }
  }

  function openResetModal() {
    $('#modalRoot').innerHTML = `<div class="modal-card modal-small" role="alertdialog" aria-modal="true" aria-labelledby="resetTitle"><div class="modal-head"><div><p class="eyebrow" style="color:#b35b5b">DESTRUCTIVE ACTION</p><h2 id="resetTitle">Reset all workspace data?</h2><p>This returns the application to its new-user state.</p></div><button class="icon-button" data-close-modal aria-label="Close" type="button">${icon('close')}</button></div><div class="modal-body"><div class="confirm-warning">This action deletes all local locations, crops, livestock groups, stock, stock movements, expenses, capital and asset records, production, sales, work records and preferences. The guided introduction will run again. It cannot be undone.</div><div class="form-field" style="margin-top:16px"><label>Type RESET to confirm *</label><input id="resetConfirmation" autocomplete="off" placeholder="Type RESET" /></div><div id="resetError" class="form-error" role="alert"></div><div class="form-footer"><button class="secondary-button" data-close-modal type="button">Cancel</button><button id="confirmResetButton" class="danger-button" type="button" disabled>Erase all data</button></div></div></div>`;
    $('#resetConfirmation').addEventListener('input', e => { $('#confirmResetButton').disabled = e.target.value !== 'RESET'; });
    $('#confirmResetButton').addEventListener('click', performFullReset);
  }
  async function performFullReset() {
    const button = $('#confirmResetButton');
    button.disabled = true; button.textContent = 'Resetting…';
    try {
      // BACKEND INTEGRATION POINT: cloud deletion must be performed by an authenticated server-side function.
      if (window.MugambiBackend?.ready && typeof window.MugambiBackend.deleteAllWorkspaceData === 'function') {
        await window.MugambiBackend.deleteAllWorkspaceData();
      } else if (window.MugambiBackend?.ready) {
        throw new Error('The cloud reset function has not been implemented. Ask the backend developer to add deleteAllWorkspaceData().');
      }
      Object.keys(localStorage).filter(k => k.startsWith(NAMESPACE)).forEach(k => localStorage.removeItem(k));
      Object.keys(sessionStorage).filter(k => k.startsWith(NAMESPACE)).forEach(k => sessionStorage.removeItem(k));
      state = { data: emptyData(), preferences: emptyPreferences() };
      selectedPeriod = '12m'; selectedSite = 'all'; chartMode = 'line';
      $('#modalRoot').innerHTML = '';
      applyTheme();
      setPage('dashboard');
      refreshNotifications();
      toast('Workspace reset complete', 'All available workspace data has been cleared. The app is ready for a new setup.');
      setTimeout(startTour, 450);
    } catch (error) {
      $('#resetError').textContent = error.message || 'The reset could not be completed.';
      button.disabled = false; button.textContent = 'Erase all data';
    }
  }

  function exportCSV(collection) {
    const columns = collection === 'all'
      ? ['sites','crops','livestockGroups','inventory','inventoryMovements','expenses','capitalEntries','production','sales','workLogs']
      : [collection];
    const rows = [];
    columns.forEach(key => {
      const data = state.data[key] || [];
      data.forEach(item => rows.push({ _collection: key, ...item }));
    });
    if (!rows.length) { toast('Nothing to export', 'There are no records in this section yet.', 'error'); return; }
    const headers = Array.from(new Set(rows.flatMap(row => Object.keys(row))));
    const csv = [headers.join(','), ...rows.map(row => headers.map(h => csvCell(row[h])).join(','))].join('\r\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `mugambis-farm-${collection}-${todayISO()}.csv`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    toast('Export ready', `${rows.length} record${rows.length===1?'':'s'} exported to CSV.`);
  }
  function csvCell(value) {
    const v = value == null ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value);
    return `"${v.replace(/"/g,'""')}"`;
  }

  const tourSteps = [
    { title: 'Welcome to Mugambi’s Farm', body: 'This is the main owner workspace. It starts completely empty so Mugambi can enter his real farm information rather than work with sample data.', target: '.topbar-title-wrap' },
    { title: 'Your navigation menu', body: 'Open the compact menu to move between locations, crops, livestock, expenses, stock, production, sales and reports.', target: '#navToggle' },
    { title: 'The overview dashboard', body: 'This area summarises recorded revenue, expenses, profit or loss, production and the trend graph. Figures will only appear after records are entered.', target: '[data-tour="financial-chart"]' },
    { title: 'Quick actions', body: 'Use these shortcuts to create the records Mugambi needs. Start with the current farm location, then register crops and livestock groups.', target: '[data-tour="quick-actions"]' },
    { title: 'Need a hand?', body: 'Open the menu and use the Need a hand card at the bottom. It can search common tasks, explain where features live and take you to the right form. AI-powered answers can be connected later.', target: '#navToggle' }
  ];
  function startTour() {
    activeTourStep = 0;
    renderTourStep();
  }
  function renderTourStep() {
    const step = tourSteps[activeTourStep];
    if (!step) return endTour();
    const root = $('#tourRoot');
    root.innerHTML = `<div class="tour-backdrop"></div><div class="tour-card" role="dialog" aria-modal="true" aria-label="App orientation"><div class="tour-step">GETTING STARTED · ${activeTourStep+1} OF ${tourSteps.length}</div><h3>${step.title}</h3><p>${step.body}</p><div class="tour-progress">${tourSteps.map((_,i)=>`<i class="${i<=activeTourStep?'is-done':''}"></i>`).join('')}</div><div class="tour-actions"><button class="text-action" data-tour-skip type="button">Skip tour</button><div class="tour-actions-right">${activeTourStep>0?'<button class="secondary-button" data-tour-prev type="button">Back</button>':''}<button class="primary-button" data-tour-next type="button">${activeTourStep===tourSteps.length-1?'Finish':'Next'}</button></div></div></div>`;
  }
  function endTour() {
    $('#tourRoot').innerHTML = '';
    state.preferences.tourSeen = true; store();
  }

  function searchHelp(query) {
    const q = query.toLowerCase().trim();
    const actions = [
      ['Record an expense','Add spending, labour, fuel or farm inputs.','expense','expenses'],
      ['Track capital','Record owner funding, loans or major asset purchases.','capital','capital'],
      ['Record a sale','Enter quantity sold, price and payment status.','sale','sales'],
      ['Register a crop','Create a crop enterprise.','crop','crops'],
      ['Add livestock','Create an animal group and headcount.','livestock','livestock'],
      ['Add a location','Set up the current farm or future farm location.','site','locations'],
      ['Check stock','View inputs and record received or used quantities.','inventory','inventory'],
      ['Record harvest','Add crop harvest or weight-based livestock production.','production','production'],
      ['View analytics','Open graphs and enterprise performance.','analytics','analytics'],
      ['Export records','Open reports to export CSV or print.','reports','reports'],
      ['Change dark mode','Go to settings and switch the theme.','settings','settings']
    ];
    const matched = q ? actions.filter(a => `${a[0]} ${a[1]}`.toLowerCase().includes(q)) : actions.slice(0,4);
    $('#helpResults').innerHTML = matched.length ? `<p class="helper-section-label">SUGGESTED ACTIONS</p>${matched.map(a=>`<button class="helper-action" data-help-form="${a[2]}" data-help-page="${a[3]}" type="button"><span>${icon(a[2]==='analytics'?'chart':a[2]==='expense'?'wallet':a[2]==='sale'?'receipt':a[2]==='crop'?'sprout':a[2]==='livestock'?'cow':a[2]==='site'?'pin':a[2]==='inventory'?'boxes':a[2]==='production'?'wheat':a[2]==='capital'?'bank':a[2]==='reports'?'file':'settings')}</span><span><b>${a[0]}</b><small>${a[1]}</small></span><span class="helper-arrow">→</span></button>`).join('')}` : `<div class="empty-state" style="min-height:170px"><div class="empty-state-icon">${icon('search')}</div><h3>No matching guide</h3><p>Try a task such as “expense”, “sale”, “stock” or “analytics”.</p></div>`;
  }

  // Event delegation keeps navigation and forms working after each page render.
  document.addEventListener('click', event => {
    const nav = event.target.closest('[data-page], [data-nav]');
    if (nav) { event.preventDefault(); setPage(nav.dataset.page || nav.dataset.nav); return; }
    const open = event.target.closest('[data-open-form]');
    if (open) { event.preventDefault(); const type=open.dataset.openForm; openForm(type, open.dataset.itemId || ''); return; }
    const action = event.target.closest('[data-action]');
    if (action) {
      const act=action.dataset.action;
      if (act==='reset') openResetModal();
      if (act==='replay-tour') { endTour(); startTour(); }
      return;
    }
    const closeModal = event.target.closest('[data-close-modal]');
    if (closeModal) { $('#modalRoot').innerHTML=''; return; }
    const close = event.target.closest('[data-close-panel]');
    if (close) { closePanel(close.dataset.closePanel); return; }
    const panelOpen = event.target.closest('[data-open-panel]');
    if (panelOpen) { openPanel(panelOpen.dataset.openPanel); return; }
    const editBtn = event.target.closest('[data-edit-record]');
    if (editBtn) { openForm(editBtn.dataset.editRecord, '', editBtn.dataset.recordId); return; }
    const deleteBtn = event.target.closest('[data-delete-record]');
    if (deleteBtn) { openDeleteModal(deleteBtn.dataset.deleteRecord, deleteBtn.dataset.recordId); return; }
    const confirmDelete = event.target.closest('[data-confirm-delete]');
    if (confirmDelete) { deleteRecord(confirmDelete.dataset.confirmDelete, confirmDelete.dataset.recordId); return; }
    const exportBtn = event.target.closest('[data-export]');
    if (exportBtn) { exportCSV(exportBtn.dataset.export); return; }
    const chartBtn = event.target.closest('[data-chart-mode]');
    if (chartBtn) { chartMode=chartBtn.dataset.chartMode; $$('#analyticsChartControls button').forEach(b=>b.classList.toggle('is-selected',b===chartBtn)); drawTrendChart('analyticsTrend','analyticsTrendEmpty',chartMode); return; }
    const helpAct = event.target.closest('[data-help-action]');
    if (helpAct) {
      const task=helpAct.dataset.helpAction;
      if(task==='expense') openForm('expense'); else if(task==='sale') openForm('sale'); else if(task==='analytics') { closePanel('help'); setPage('analytics'); } else if(task==='tour') { closePanel('help'); startTour(); }
      return;
    }
    const helpResult = event.target.closest('[data-help-form], [data-help-page]');
    if (helpResult) {
      const page=helpResult.dataset.helpPage; const form=helpResult.dataset.helpForm;
      closePanel('help'); setPage(page); if (form && form!== 'analytics' && form !== 'settings' && form !== 'reports') setTimeout(()=>openForm(form), 120); return;
    }
    if (event.target.closest('[data-toggle-theme]')) { state.preferences.theme=state.preferences.theme==='dark'?'light':'dark'; store(); renderPage(currentPage); return; }
    if (event.target.closest('[data-print]')) { window.print(); return; }
    if (event.target.closest('[data-tour-next]')) { activeTourStep++; activeTourStep>=tourSteps.length?endTour():renderTourStep(); return; }
    if (event.target.closest('[data-tour-prev]')) { activeTourStep=Math.max(0,activeTourStep-1); renderTourStep(); return; }
    if (event.target.closest('[data-tour-skip]')) { endTour(); return; }
  });

  document.addEventListener('submit', event => {
    const form = event.target.closest('#recordForm');
    if (form) { event.preventDefault(); submitRecord(form); }
  });
  document.addEventListener('change', event => {
    if (event.target.id === 'dashboardPeriod' || event.target.id === 'analyticsPeriod' || event.target.id === 'reportsPeriod') {
      selectedPeriod = event.target.value; state.preferences.period = selectedPeriod; store(); renderPage(currentPage); return;
    }
    if (['dashboardSite','analyticsSite','reportsSite'].includes(event.target.id)) {
      selectedSite = event.target.value; state.preferences.siteFilter = selectedSite; store(); renderPage(currentPage); return;
    }
    if (event.target.id === 'massUnitSelect') {
      state.preferences.displayMassUnit = event.target.value; store(); renderPage(currentPage); return;
    }
  });
  document.addEventListener('input', event => { if (event.target.id === 'helpSearch') searchHelp(event.target.value); });

  $('#navToggle').addEventListener('click', openDrawer);
  $('#drawerClose').addEventListener('click', closeDrawer);
  $('#drawerScrim').addEventListener('click', closeDrawer);
  $('#notificationToggle').addEventListener('click', () => openPanel('notifications'));
  $('#themeToggle').addEventListener('click', () => { state.preferences.theme=state.preferences.theme==='dark'?'light':'dark'; store(); renderPage(currentPage); });
  $('#quickAddButton').addEventListener('click', openQuickAdd);
  $('#drawerHelp').addEventListener('click', () => { closeDrawer(); openPanel('help'); });
  $('#markAllRead').addEventListener('click', () => { state.preferences.readNotifications=getNotifications().map(n=>n.id); store(); refreshNotifications(); });
  $('#skipSplash').addEventListener('click', enterWorkspace);
  $('#footerYear').textContent = new Date().getFullYear();
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if ($('#modalRoot').innerHTML) $('#modalRoot').innerHTML='';
      closeDrawer(); closePanel('help'); closePanel('notifications');
      if ($('#tourRoot').innerHTML) endTour();
    }
  });
  window.addEventListener('resize', () => {
    if (currentPage === 'dashboard') drawTrendChart('overviewTrend','overviewTrendEmpty','line');
    if (currentPage === 'analytics') drawTrendChart('analyticsTrend','analyticsTrendEmpty',chartMode);
  });

  // First-run workspace setup. The splash screen auto-completes after ten seconds.
  applyTheme();
  splashTimer = setTimeout(enterWorkspace, 10000);
  searchHelp('');

  // Expose only a small, explicit API for a developer integrating backend functions or testing the UI.
  window.MugambiFarmUI = {
    getState: () => JSON.parse(JSON.stringify(state)),
    navigate: setPage,
    openForm,
    resetLocalWorkspace: () => { Object.keys(localStorage).filter(k=>k.startsWith(NAMESPACE)).forEach(k=>localStorage.removeItem(k)); state={data:emptyData(),preferences:emptyPreferences()}; selectedPeriod='12m'; selectedSite='all'; chartMode='line'; store(); renderPage('dashboard'); },
    version: '1.0.0-preview'
  };
})();
