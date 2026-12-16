/*
 * MUGAMBI'S FARM — FRONT-END (Supabase-connected, single-user)
 *
 * Data lives in Supabase (farm_workspaces table, RLS-protected).
 * localStorage is kept as an offline cache / instant write buffer.
 *
 * Required files loaded BEFORE this one (in index.html, in this order):
 *   1. https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2
 *   2. supabase-client.js       (creates window.supabaseClient)
 *   3. backend-adapter.js       (creates window.MugambiBackend)
 *   4. app.js                   (this file)
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'mugambi-farm:workspace:v1';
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
  function loadState(storageKey) {
    try {
      const raw = localStorage.getItem(storageKey);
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
  let state = { data: emptyData(), preferences: emptyPreferences() };
  let activeUserId = null;
  let activeStorageKey = null;
  let currentPage = 'dashboard';
  let chartMode = 'line';
  let selectedPeriod = state.preferences.period || '12m';
  let selectedSite = state.preferences.siteFilter || 'all';
  let splashTimer = null;
  let activeTourStep = 0;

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

  /* ============================================================
     store() — saves locally (instant) + Supabase (debounced)
     ============================================================ */
  let saveTimer = null;
  const store = () => {
    if (activeStorageKey) localStorage.setItem(activeStorageKey, JSON.stringify(state));
    applyTheme();

    if (activeUserId && window.MugambiBackend?.ready) {
      clearTimeout(saveTimer);
      const userId = activeUserId;
      const workspaceData = JSON.parse(JSON.stringify(state.data));
      saveTimer = setTimeout(async () => {
        saveTimer = null;
        if (activeUserId !== userId) return;
        try {
          await window.MugambiBackend.saveWorkspace(workspaceData);
        } catch (err) {
          console.error('Cloud save failed:', err);
          toast('Cloud save failed', 'Saved locally, but not synced. Check your connection.', 'error');
        }
      }, 500);
    }
  };

  const dateWithinPeriod = date => {
    if (selectedPeriod === 'all') return true;
    if (!date) return false;
    const days = selectedPeriod === '30d' ? 30 : selectedPeriod === '90d' ? 90 : 365;
    const now = new Date();
    const cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days + 1);
    const pad = n => String(n).padStart(2, '0');
    const fmt = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
    return date >= fmt(cutoff) && date <= fmt(now);
  };
  const periodLabel = () => ({ '30d': 'Last 30 days', '90d': 'Last 90 days', '12m': 'Last 12 months', all: 'All records' }[selectedPeriod] || 'Last 12 months');
  const recordsInPeriod = (list) => list.filter(r => dateWithinPeriod(r.date || r.createdAt?.slice(0, 10)) && (selectedSite === 'all' || r.siteId === selectedSite));

  function siteFilterSelect(id) {
    return `<select class="filter-select" id="${id}" aria-label="Filter by farm location"><option value="all" ${selectedSite === 'all' ? 'selected' : ''}>All locations</option>${state.data.sites.map(site => `<option value="${esc(site.id)}" ${selectedSite === site.id ? 'selected' : ''}>${esc(site.name)}</option>`).join('')}</select>`;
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
      if (!remote || typeof remote !== 'object') return;
      const blank = emptyData();
      Object.keys(blank).forEach(key => {
        if (!Array.isArray(remote[key])) remote[key] = blank[key];
      });
      state.data = { ...blank, ...remote };
      if (activeStorageKey) localStorage.setItem(activeStorageKey, JSON.stringify(state));
    } catch (error) {
      console.error('Workspace loading failed:', error);
      toast('Could not load cloud records', 'The backend connection needs attention. The local preview remains available.', 'error');
    }
  }

  function activateUser(user) {
    const storageKey = `${STORAGE_KEY}:${user.id}`;
    if (activeStorageKey === storageKey) return;

    activeUserId = user.id;
    activeStorageKey = storageKey;
    state = loadState(storageKey);
    selectedPeriod = state.preferences.period || '12m';
    selectedSite = state.preferences.siteFilter || 'all';

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Could not remove the legacy unscoped workspace cache:', error);
    }
  }

  function clearActiveUserCache() {
    clearTimeout(saveTimer);
    saveTimer = null;
    if (!activeStorageKey) return;
    try {
      localStorage.removeItem(activeStorageKey);
    } catch (error) {
      console.error('Could not clear the signed-out workspace cache:', error);
    }
    activeStorageKey = null;
    activeUserId = null;
    state = { data: emptyData(), preferences: emptyPreferences() };
  }

  /* ============================================================
     enterWorkspace() — gated on Supabase auth
     ============================================================ */
  async function enterWorkspace() {
    if (!window.supabaseClient) {
      alert('Supabase is not loaded. Check index.html.');
      return;
    }

    const { data: { user }, error } = await window.supabaseClient.auth.getUser();
    if (error && error.name !== 'AuthSessionMissingError') {
      console.error('Could not verify the current user:', error);
      alert('Could not verify your sign-in. Check your connection and try again.');
      return;
    }
    if (!user) {
      activeStorageKey = null;
      activeUserId = null;
      state = { data: emptyData(), preferences: emptyPreferences() };
      showAuthScreen();
      return;
    }

    activateUser(user);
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

  /* ============================================================
     showAuthScreen() — sign in ONLY (no signup button)
     ============================================================ */
  function showAuthScreen() {
    $('#splashScreen').style.display = 'none';
    $('#appShell').classList.add('is-hidden');

    const root = document.getElementById('authRoot');
    if (!root) {
      alert('authRoot container missing in index.html.');
      return;
    }
    root.classList.remove('is-hidden');
    root.innerHTML = `
      <div style="min-height:100vh;display:grid;place-items:center;background:var(--canvas);padding:20px">
        <div class="panel-card" style="width:min(430px,100%);padding:28px">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
            <div class="brand-mark brand-mark-small" style="width:38px;height:38px;background:var(--green-800);color:white;border-radius:11px;display:grid;place-items:center">
              <svg viewBox="0 0 64 64" style="width:22px;height:22px"><path d="M32 52V29" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><path d="M32 34C15 34 10 24 10 12c13 0 22 5 22 22Z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/><path d="M32 43c17 0 22-10 22-22-13 0-22 5-22 22Z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/></svg>
            </div>
            <strong style="font:800 16px var(--font-head);color:var(--ink)">Mugambi's Farm</strong>
          </div>
          <h2 style="margin:0 0 4px;font:800 22px var(--font-head);color:var(--ink)">Sign in to your workspace</h2>
          <p style="margin:0 0 20px;color:var(--muted);font-size:12px;line-height:1.55">Sign in to access your farm workspace.</p>
          <form id="authForm" autocomplete="on">
            <label class="field-label" for="authEmail">Email</label>
            <input id="authEmail" type="email" required autocomplete="email"
              style="width:100%;min-height:44px;padding:10px;border:1px solid var(--line);border-radius:10px;margin-bottom:12px;font-size:14px" />

            <label class="field-label" for="authPassword">Password</label>
            <div class="auth-password-field">
              <input id="authPassword" type="password" required minlength="6" autocomplete="current-password"
                style="width:100%;min-height:44px;padding:10px 58px 10px 10px;border:1px solid var(--line);border-radius:10px;font-size:14px" />
              <button id="authPasswordToggle" class="auth-password-toggle" type="button" aria-controls="authPassword" aria-label="Show password" aria-pressed="false">Show</button>
            </div>

            <div id="authError" style="color:var(--danger);font-size:12px;margin-bottom:10px;min-height:16px"></div>

            <button type="submit" id="authSignInBtn" class="primary-button" style="width:100%;min-height:44px">
              Sign in
            </button>
          </form>
        </div>
      </div>
    `;

    const errEl = document.getElementById('authError');
    const emailEl = document.getElementById('authEmail');
    const passEl = document.getElementById('authPassword');
    const passwordToggle = document.getElementById('authPasswordToggle');
    const signInBtn = document.getElementById('authSignInBtn');

    passwordToggle.onclick = () => {
      const showPassword = passEl.type === 'password';
      passEl.type = showPassword ? 'text' : 'password';
      passwordToggle.textContent = showPassword ? 'Hide' : 'Show';
      passwordToggle.setAttribute('aria-label', `${showPassword ? 'Hide' : 'Show'} password`);
      passwordToggle.setAttribute('aria-pressed', String(showPassword));
    };

    document.getElementById('authForm').onsubmit = async (e) => {
      e.preventDefault();
      errEl.style.color = 'var(--danger)';
      errEl.textContent = '';
      signInBtn.disabled = true;
      signInBtn.textContent = 'Signing in…';

      try {
        const { error } = await window.supabaseClient.auth.signInWithPassword({
          email: emailEl.value.trim(),
          password: passEl.value
        });
        if (error) throw error;
        root.classList.add('is-hidden');
        await enterWorkspace();
      } catch (error) {
        errEl.textContent = error.message || 'Sign-in failed. Check your details and try again.';
      } finally {
        signInBtn.disabled = false;
        signInBtn.textContent = 'Sign in';
      }
    };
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
    return `<div class="form-field"><label>Record against</label><select name="enterpriseType" class="enterprise-type"><option value="">General farm</option><option value="crop" ${selectedType === 'crop' ? 'selected' : ''}>Crop</option><option value="livestock" ${selectedType === 'livestock' ? 'selected' : ''}>Livestock</option></select></div><div class="form-field enterprise-record-field"><label>Crop / livestock group</label><select name="enterpriseId"><option value="">No specific enterprise</option>${opts.map(x => `<option value="${esc(x.id)}" data-type="${esc(x.type)}">${esc(x.name)} (${esc(x.type)})</option>`).join('')}</select></div>`;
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
    const rows = state.data.sites.map(s => `<tr><td><strong>${esc(s.name)}</strong><div style="margin-top:4px;color:var(--muted-2);font-size:8px">${esc(s.region || 'Region not provided')}</div></td><td>${esc(s.area ? `${number(s.area)} ${s.areaUnit || 'acres'}` : '—')}</td><td>${shortDate(s.createdAt?.slice(0,10))}</td><td><span class="status-pill neutral">Owner-managed</span></td><td><button class="inline-link" data-edit-record="site" data-record-id="${esc(s.id)}" type="button">Edit</button> · <button class="inline-link" data-delete-record="site" data-record-id="${esc(s.id)}" type="button">Delete</button></td></tr>`);
    return `${pageIntro('FARM STRUCTURE', 'Farm locations', 'Manage the current farm location and add another only when Mugambi acquires or establishes one. All locations remain under the same owner workspace.', `<button class="primary-button" data-open-form="site" type="button">${icon('plus')}Add location</button>`)}
      <div class="info-banner" style="margin-bottom:15px">${icon('info')}<p><strong>Owner-managed structure.</strong> This is not a branch-manager system. Mugambi remains the owner and can view each location individually or together from the main dashboard. No location has been created in this workspace yet.</p></div>
      <section class="panel-card"><div class="panel-heading"><div><h3>Registered locations</h3><p>${state.data.sites.length} location${state.data.sites.length === 1 ? '' : 's'} added</p></div></div>${state.data.sites.length ? tableShell(['LOCATION','AREA','ADDED','ACCESS','ACTIONS'], rows, '') : emptyState('No farm locations yet', 'Create a record for the farm Mugambi currently operates. You can add more locations later without creating separate owner accounts.', 'Add current farm location', 'site', 'pin')}</section>`;
  }

  function renderCrops() {
    const rows = state.data.crops.map(c => `<tr><td><strong>${esc(c.name)}</strong><div style="margin-top:4px;color:var(--muted-2);font-size:8px">${esc(c.variety || 'Variety not specified')}</div></td><td>${esc(siteName(c.siteId))}</td><td>${esc(c.plotName || '—')}</td><td>${shortDate(c.plantedOn)}</td><td><span class="status-pill ${c.status === 'Harvested' ? 'neutral' : 'success'}">${esc(c.status || 'Growing')}</span></td><td><button class="inline-link" data-edit-record="crop" data-record-id="${esc(c.id)}" type="button">Edit</button> · <button class="inline-link" data-delete-record="crop" data-record-id="${esc(c.id)}" type="button">Delete</button></td></tr>`);
    return `${pageIntro('CROP ENTERPRISES', 'Crop management', 'Register the crops Mugambi actually grows. Each crop can be linked to a farm location and plot, then connected to costs, harvest records and sales.', `<button class="primary-button" data-open-form="crop" type="button">${icon('plus')}Register crop</button>`)}
      <section class="panel-card"><div class="panel-heading"><div><h3>Registered crops</h3><p>Crop records created by the owner</p></div><span class="status-pill neutral">${state.data.crops.length} crops</span></div>${state.data.crops.length ? tableShell(['CROP','LOCATION','PLOT / FIELD','PLANTING DATE','STATUS','ACTIONS'], rows, '') : emptyState('No crops registered', 'Start by entering a crop Mugambi is currently growing. The application will not insert a pre-selected crop list.', 'Register first crop', 'crop', 'sprout')}</section>`;
  }

  function renderLivestock() {
    const rows = state.data.livestockGroups.map(g => `<tr><td><strong>${esc(g.name)}</strong><div style="margin-top:4px;color:var(--muted-2);font-size:8px">${esc(g.species || 'Species not specified')}${g.breed ? ` · ${esc(g.breed)}` : ''}</div></td><td>${number(g.headCount)} head</td><td>${esc(siteName(g.siteId))}</td><td>${shortDate(g.createdAt?.slice(0,10))}</td><td><button class="inline-link" data-edit-record="livestock" data-record-id="${esc(g.id)}" type="button">Edit</button> · <button class="inline-link" data-delete-record="livestock" data-record-id="${esc(g.id)}" type="button">Delete</button></td></tr>`);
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
      return `<tr><td><strong>${esc(item.name)}</strong><div style="margin-top:4px;color:var(--muted-2);font-size:8px">${esc(item.category || 'Uncategorised')}</div></td><td>${esc(siteName(item.siteId))}</td><td><strong>${displayWeight(balance)}</strong></td><td>${displayWeight(item.reorderKg)}</td><td><span class="status-pill ${low ? 'warning' : 'neutral'}">${low ? 'Low stock' : 'In range'}</span></td><td><button class="inline-link" data-open-form="movement" data-item-id="${esc(item.id)}" type="button">Update stock</button></td></tr>`;
    });
    const lowCount = state.data.inventory.filter(i => Number(i.reorderKg || 0) > 0 && itemBalance(i.id) <= Number(i.reorderKg || 0)).length;
    return `${pageIntro('INPUT CONTROL', 'Inputs & stock', 'Track seeds, fertiliser, pesticides, feed and other items. Stock quantities are recorded by weight in kilograms or tonnes; purchases and usage can be logged as separate movements.', `<button class="secondary-button" data-open-form="movement" type="button">${icon('plus')}Stock movement</button><button class="primary-button" data-open-form="inventory" type="button">${icon('plus')}Add item</button>`)}
      <div class="metric-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));max-width:560px">${makeMetric('Stock items', number(state.data.inventory.length), 'Items manually registered', 'boxes')}${makeMetric('Low-stock items', number(lowCount), 'Based on your reorder thresholds', 'alert')}</div>
      <section class="panel-card"><div class="panel-heading"><div><h3>Current stock</h3><p>Current balance = opening stock + received − used / wasted</p></div></div>${state.data.inventory.length ? tableShell(['ITEM','LOCATION','AVAILABLE','REORDER LEVEL','STATUS','ACTIONS'], rows, '') : emptyState('No stock items added', 'Create an item such as a farm input or feed product, then record stock received or used. No stock quantities have been assumed.', 'Add first stock item', 'inventory', 'boxes')}</section>`;
  }

  function renderExpenses() {
    const list = [...state.data.expenses].sort((a,b) => b.date.localeCompare(a.date));
    const rows = list.map(e => `<tr><td>${shortDate(e.date)}</td><td><strong>${esc(e.description || e.category)}</strong><div style="margin-top:4px;color:var(--muted-2);font-size:8px">${esc(e.category)}</div></td><td>${esc(siteName(e.siteId))}</td><td>${esc(enterpriseName(e.enterpriseType, e.enterpriseId))}</td><td><strong>${money(e.amountKes)}</strong></td><td><span class="status-pill ${e.paymentStatus === 'Paid' ? 'neutral' : 'warning'}">${esc(e.paymentStatus || 'Paid')}</span></td><td><button class="inline-link" data-edit-record="expense" data-record-id="${esc(e.id)}" type="button">Edit</button> · <button class="inline-link" data-delete-record="expense" data-record-id="${esc(e.id)}" type="button">Delete</button></td></tr>`);
    const total = list.reduce((s,e) => s + Number(e.amountKes || 0), 0);
    return `${pageIntro('FINANCIAL RECORDS', 'Expenses', 'Capture every farm expense and assign it to a location, crop or livestock group where possible. This is the financial record used in the dashboard calculations.', `<button class="primary-button" data-open-form="expense" type="button">${icon('plus')}Record expense</button>`)}
      <div class="metric-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));max-width:560px">${makeMetric('All recorded expenses', money(total), `${list.length} expense record${list.length === 1 ? '' : 's'}`, 'wallet')}${makeMetric('Expense categories', number(new Set(list.map(e => e.category)).size), 'Categories used so far', 'filter')}</div>
      <section class="panel-card"><div class="panel-heading"><div><h3>Expense register</h3><p>All expenses recorded in this workspace</p></div><button class="secondary-button" data-export="expenses" type="button">${icon('download')}Export CSV</button></div>${list.length ? tableShell(['DATE','DESCRIPTION / CATEGORY','LOCATION','ENTERPRISE','AMOUNT','PAYMENT','ACTIONS'], rows, '') : emptyState('No expenses recorded', 'Start with an expense Mugambi has actually paid or committed to. Categorising it correctly helps the reports explain where the money goes.', 'Record first expense', 'expense', 'wallet')}</section>`;
  }

  function renderCapital() {
    const list = [...state.data.capitalEntries].sort((a,b) => b.date.localeCompare(a.date));
    const sumType = type => list.filter(x=>x.type===type).reduce((sum,x)=>sum+Number(x.amountKes||0),0);
    const rows = list.map(x => `<tr><td>${shortDate(x.date)}</td><td><strong>${esc(x.description)}</strong><div style="margin-top:4px;color:var(--muted-2);font-size:8px">${esc(x.type)}</div></td><td>${esc(siteName(x.siteId))}</td><td><strong>${money(x.amountKes)}</strong></td><td><button class="inline-link" data-edit-record="capital" data-record-id="${esc(x.id)}" type="button">Edit</button> · <button class="inline-link" data-delete-record="capital" data-record-id="${esc(x.id)}" type="button">Delete</button></td></tr>`);
    return `${pageIntro('CAPITAL VISIBILITY', 'Capital & assets', 'Keep owner capital, financing and major asset purchases visible without mixing them into ordinary operating expenses.', `<button class="primary-button" data-open-form="capital" type="button">${icon('plus')}Add capital record</button>`)}
      <div class="metric-grid">${makeMetric('Capital introduced',money(sumType('Capital introduced')),'Owner funds added','bank')}${makeMetric('Loans received',money(sumType('Loan received')),'Borrowed funds recorded','wallet')}${makeMetric('Asset purchases',money(sumType('Asset purchase')),'Major farm investments','boxes')}${makeMetric('Withdrawals & repayments',money(sumType('Owner withdrawal')+sumType('Loan repayment')),'Money leaving the capital ledger','trend')}</div>
      <section class="panel-card"><div class="panel-heading"><div><h3>Capital and asset register</h3><p>Contributions, financing, major assets, withdrawals and repayments</p></div><button class="secondary-button" data-export="capitalEntries" type="button">${icon('download')}Export CSV</button></div>${list.length ? tableShell(['DATE','DESCRIPTION / TYPE','LOCATION','AMOUNT','ACTIONS'],rows,'') : emptyState('No capital records yet','Add a real owner contribution, loan or major asset purchase when it occurs.','Add first capital record','capital','bank')}</section>`;
  }

  function renderProduction() {
    const list = [...state.data.production].sort((a,b) => b.date.localeCompare(a.date));
    const rows = list.map(p => `<tr><td>${shortDate(p.date)}</td><td><strong>${esc(enterpriseName(p.enterpriseType, p.enterpriseId))}</strong><div style="margin-top:4px;color:var(--muted-2);font-size:8px">${esc(p.enterpriseType || 'Enterprise')}</div></td><td>${esc(siteName(p.siteId))}</td><td><strong>${displayWeight(p.quantityKg)}</strong></td><td>${displayWeight(p.lossKg || 0)}</td><td>${esc(p.notes || '—')}</td><td><button class="inline-link" data-edit-record="production" data-record-id="${esc(p.id)}" type="button">Edit</button> · <button class="inline-link" data-delete-record="production" data-record-id="${esc(p.id)}" type="button">Delete</button></td></tr>`);
    const produced = list.reduce((s,p) => s + Number(p.quantityKg || 0), 0);
    const losses = list.reduce((s,p) => s + Number(p.lossKg || 0), 0);
    return `${pageIntro('PHYSICAL OUTPUT', 'Production & harvest', 'Record the quantity harvested or produced, including losses where they are known.', `<button class="primary-button" data-open-form="production" type="button">${icon('plus')}Record production</button>`)}
      <div class="metric-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));max-width:560px">${makeMetric('Recorded output', displayWeight(produced), `${list.length} production record${list.length === 1 ? '' : 's'}`, 'wheat')}${makeMetric('Recorded losses', displayWeight(losses), 'Spoilage / damaged output logged', 'alert')}</div>
      <section class="panel-card"><div class="panel-heading"><div><h3>Production register</h3><p>Harvests and weight-based livestock products</p></div><button class="secondary-button" data-export="production" type="button">${icon('download')}Export CSV</button></div>${list.length ? tableShell(['DATE','ENTERPRISE','LOCATION','PRODUCED','LOSSES','NOTES','ACTIONS'], rows, '') : emptyState('No production recorded', 'Add a harvest or product output after it has been measured.', 'Add production record', 'production', 'wheat')}</section>`;
  }

  function renderSales() {
    const list = [...state.data.sales].sort((a,b) => b.date.localeCompare(a.date));
    const rows = list.map(s => `<tr><td>${shortDate(s.date)}</td><td><strong>${esc(enterpriseName(s.enterpriseType, s.enterpriseId))}</strong><div style="margin-top:4px;color:var(--muted-2);font-size:8px">${esc(s.customer || 'Customer not recorded')}</div></td><td>${displayWeight(s.quantityKg)}</td><td>${money(s.pricePerKgKes)} / kg</td><td><strong>${money(s.amountKes)}</strong></td><td><span class="status-pill ${s.paymentStatus === 'Paid' ? 'neutral' : 'warning'}">${esc(s.paymentStatus)}</span></td><td><button class="inline-link" data-edit-record="sale" data-record-id="${esc(s.id)}" type="button">Edit</button> · <button class="inline-link" data-delete-record="sale" data-record-id="${esc(s.id)}" type="button">Delete</button></td></tr>`);
    const revenue = list.reduce((s,x) => s + Number(x.amountKes || 0), 0);
    const receivable = list.filter(x => x.paymentStatus !== 'Paid').reduce((s,x) => s + Number(x.amountKes || 0), 0);
    return `${pageIntro('MONEY EARNED', 'Sales & revenue', 'Record what was actually sold, the quantity, price and payment status.', `<button class="primary-button" data-open-form="sale" type="button">${icon('plus')}Record sale</button>`)}
      <div class="metric-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));max-width:560px">${makeMetric('Recorded sales revenue', money(revenue), `${list.length} sale record${list.length === 1 ? '' : 's'}`, 'trend')}${makeMetric('Unpaid / partial sales', money(receivable), 'Recorded amounts not marked paid', 'receipt')}</div>
      <section class="panel-card"><div class="panel-heading"><div><h3>Sales register</h3><p>Sales revenue = quantity × price per kilogram</p></div><button class="secondary-button" data-export="sales" type="button">${icon('download')}Export CSV</button></div>${list.length ? tableShell(['DATE','ENTERPRISE / CUSTOMER','QUANTITY','PRICE','SALE VALUE','PAYMENT','ACTIONS'], rows, '') : emptyState('No sales recorded', 'Enter a sale when produce or livestock products are sold.', 'Record first sale', 'sale', 'receipt')}</section>`;
  }

  function renderWork() {
    const list = [...state.data.workLogs].sort((a,b) => b.date.localeCompare(a.date));
    const rows = list.map(w => `<tr><td>${shortDate(w.date)}</td><td><strong>${esc(w.task)}</strong><div style="margin-top:4px;color:var(--muted-2);font-size:8px">${esc(enterpriseName(w.enterpriseType, w.enterpriseId))}</div></td><td>${esc(siteName(w.siteId))}</td><td>${number(w.people || 0)} people</td><td>${number(w.hours || 0)} hours</td><td>${esc(w.equipment || '—')}</td><td><button class="inline-link" data-edit-record="work" data-record-id="${esc(w.id)}" type="button">Edit</button> · <button class="inline-link" data-delete-record="work" data-record-id="${esc(w.id)}" type="button">Delete</button></td></tr>`);
    const hours = list.reduce((s,w) => s + Number(w.hours || 0), 0);
    return `${pageIntro('OPERATIONS', 'Work & equipment', 'Record work completed, people involved, hours spent and equipment used.', `<button class="primary-button" data-open-form="work" type="button">${icon('plus')}Add work record</button>`)}
      <div class="metric-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));max-width:560px">${makeMetric('Work records', number(list.length), 'Tasks recorded', 'clipboard')}${makeMetric('Recorded work time', `${number(hours)} hours`, 'Total hours entered', 'clock')}</div>
      <section class="panel-card"><div class="panel-heading"><div><h3>Work register</h3><p>Labour and equipment activity notes</p></div><button class="secondary-button" data-export="workLogs" type="button">${icon('download')}Export CSV</button></div>${list.length ? tableShell(['DATE','TASK / ENTERPRISE','LOCATION','PEOPLE','HOURS','EQUIPMENT','ACTIONS'], rows, '') : emptyState('No work records yet', 'Capture tasks such as land preparation, weeding, spraying, feeding or harvesting.', 'Add a work record', 'work', 'clipboard')}</section>`;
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
    return `${pageIntro('FINANCIAL INTELLIGENCE', 'Farm analytics', 'Explore how recorded revenue, expenses and production change over time.', `${siteFilterSelect('analyticsSite')}<select class="filter-select" id="analyticsPeriod"><option value="30d" ${selectedPeriod === '30d' ? 'selected' : ''}>Last 30 days</option><option value="90d" ${selectedPeriod === '90d' ? 'selected' : ''}>Last 90 days</option><option value="12m" ${selectedPeriod === '12m' ? 'selected' : ''}>Last 12 months</option><option value="all" ${selectedPeriod === 'all' ? 'selected' : ''}>All records</option></select>`)}
      <div class="metric-grid">${makeMetric('Revenue', money(totals.revenue), periodLabel(), 'trend')}${makeMetric('Expenses', money(totals.expenses), periodLabel(), 'wallet')}${makeMetric('Recorded result', money(totals.profit), 'Revenue less recorded expenses', 'circleDollar')}${makeMetric('Net margin on recorded costs', `${number(totals.margin)}%`, totals.revenue ? 'Based on all expenses entered' : 'Appears when sales are recorded', 'chart')}</div>
      <div class="dashboard-grid">
        <section class="panel-card"><div class="panel-heading"><div><h3>Revenue and expenses trend</h3><p>Compare money earned with money spent</p></div><div class="chart-controls" id="analyticsChartControls"><button data-chart-mode="line" class="${chartMode === 'line' ? 'is-selected' : ''}" type="button">Line</button><button data-chart-mode="bar" class="${chartMode === 'bar' ? 'is-selected' : ''}" type="button">Bar</button></div></div><div class="chart-wrap"><canvas id="analyticsTrend" class="chart-canvas" aria-label="Revenue and expenses trend chart"></canvas><div id="analyticsTrendEmpty" class="chart-empty is-hidden"></div></div></section>
        <section class="panel-card"><div class="panel-heading"><div><h3>Where the money goes</h3><p>Expense totals by category</p></div></div><div id="costBreakdown">${costsByCategory.length ? `<div class="cost-bars">${costsByCategory.slice(0,7).map(([name,value]) => `<div class="cost-row"><div><span>${esc(name)}</span><b>${money(value)}</b></div><div class="cost-track"><i style="width:${(value / costsByCategory[0][1] * 100).toFixed(1)}%"></i></div></div>`).join('')}</div>` : emptyState('No expense analysis yet', 'Record expenses to see which categories account for the largest share of farm spending.', 'Record an expense', 'expense', 'wallet')}</div></section>
      </div>
      <section class="panel-card"><div class="panel-heading"><div><h3>Enterprise performance</h3><p>Only costs directly assigned to each crop or animal group appear against that enterprise.</p></div></div>${enterpriseStats.length ? tableShell(['ENTERPRISE','TYPE','SALES REVENUE','ASSIGNED COSTS','RECORDED RESULT'], enterpriseStats.map(x => `<tr><td><strong>${esc(x.name)}</strong></td><td>${x.type}</td><td>${money(x.revenue)}</td><td>${money(x.cost)}</td><td><strong>${money(x.result)}</strong></td></tr>`), '') : emptyState('No enterprises to compare', 'Register a crop or livestock group, then assign related sales and expenses to it.', 'Register crop', 'crop', 'chart')}
        ${unassignedCost > 0 ? `<p class="form-hint" style="margin-top:12px">${money(unassignedCost)} in expenses are not assigned to an enterprise.</p>` : ''}</section>`;
  }

  function renderReports() {
    const totals = calculateTotals();
    return `${pageIntro('MANAGEMENT REPORTING', 'Reports', 'Create a clear view of farm performance for a selected period.', `${siteFilterSelect('reportsSite')}<select class="filter-select" id="reportsPeriod"><option value="30d" ${selectedPeriod === '30d' ? 'selected' : ''}>Last 30 days</option><option value="90d" ${selectedPeriod === '90d' ? 'selected' : ''}>Last 90 days</option><option value="12m" ${selectedPeriod === '12m' ? 'selected' : ''}>Last 12 months</option><option value="all" ${selectedPeriod === 'all' ? 'selected' : ''}>All records</option></select><button class="secondary-button" data-print type="button">${icon('printer')}Print / save PDF</button>`)}
      <section class="panel-card" style="margin-bottom:15px"><div class="panel-heading"><div><h3>Farm financial summary</h3><p>${periodLabel()} · Generated ${new Date().toLocaleDateString('en-KE')}</p></div><span class="status-pill neutral">Preview report</span></div><div class="metric-grid">${makeMetric('Revenue', money(totals.revenue), 'Recorded sales', 'trend')}${makeMetric('Expenses', money(totals.expenses), 'Recorded expenditure', 'wallet')}${makeMetric('Profit / loss', money(totals.profit), 'Revenue less recorded costs', 'circleDollar')}${makeMetric('Profit margin', `${number(totals.margin)}%`, 'Net result ÷ revenue', 'chart')}</div></section>
      <section class="panel-card"><div class="panel-heading"><div><h3>Export records</h3><p>Download a CSV file that can be opened in Excel or Google Sheets.</p></div></div><div class="quick-actions-grid">
        ${exportCard('Expenses', 'Expense register', 'wallet', 'expenses')}${exportCard('Capital', 'Funding and asset records', 'bank', 'capitalEntries')}${exportCard('Sales', 'Sales and revenue', 'receipt', 'sales')}${exportCard('Production', 'Harvest and output', 'wheat', 'production')}${exportCard('Inventory', 'Stock and balances', 'boxes', 'inventory')}${exportCard('Crop register', 'Registered crops', 'sprout', 'crops')}${exportCard('Livestock register', 'Animal groups', 'cow', 'livestockGroups')}${exportCard('Work records', 'Tasks and labour hours', 'clipboard', 'workLogs')}${exportCard('All workspace data', 'All current records', 'download', 'all')}
      </div></section>`;
  }
  function exportCard(title, sub, iconName, key) {
    return `<button class="quick-action-card" data-export="${key}" type="button"><span class="quick-action-icon">${icon(iconName)}</span><span style="flex:1"><b>${title}</b><small>${sub}</small></span><span style="color:var(--muted-2)">${icon('download')}</span></button>`;
  }

  function renderSettings() {
    const backendReady = Boolean(window.MugambiBackend?.ready);
    return `${pageIntro('WORKSPACE PREFERENCES', 'Settings', 'Control the appearance, measurement display and data options for this owner workspace.', '')}
      <div class="settings-grid">
        <section class="panel-card">
          <div class="panel-heading"><div><h3>Appearance</h3><p>Adjust the display of the workspace.</p></div></div>
          <div class="setting-row"><div><strong>Dark mode</strong><p>Switch to a darker, low-glare colour scheme.</p></div>
            <button class="toggle ${state.preferences.theme === 'dark' ? 'is-on' : ''}" data-toggle-theme type="button" aria-label="Toggle dark mode"></button></div>
          <div class="setting-row"><div><strong>Display mass in tonnes</strong><p>Show production and stock quantities in tonnes instead of kilograms.</p></div>
            <button class="toggle ${state.preferences.displayMassUnit === 't' ? 'is-on' : ''}" data-toggle-mass type="button" aria-label="Toggle tonnes"></button></div>
        </section>
        <section class="panel-card">
          <div class="panel-heading"><div><h3>Cloud storage</h3><p>Where your farm data is stored.</p></div></div>
          <div class="setting-row"><div><strong>Supabase</strong><p>${backendReady ? 'Connected. Records are backed up to your private cloud account.' : 'Not connected.'}</p></div>
            <span class="status-pill ${backendReady ? '' : 'warning'}">${backendReady ? 'Connected' : 'Local only'}</span></div>
          <div class="setting-row"><div><strong>Sign out</strong><p>End your session on this device.</p></div>
            <button class="secondary-button" data-signout type="button">Sign out</button></div>
        </section>
      </div>`;
  }

  function getNotifications() {
    const out = [];
    state.data.inventory.forEach(item => {
      const balance = itemBalance(item.id);
      if (Number(item.reorderKg || 0) > 0 && balance <= Number(item.reorderKg || 0)) {
        out.push({ id: `inv_${item.id}`, icon: 'alert', title: `Low stock: ${item.name}`, body: `${displayWeight(balance)} remaining (reorder at ${displayWeight(item.reorderKg)})` });
      }
    });
    state.data.sales.filter(s => s.paymentStatus !== 'Paid').forEach(s => {
      out.push({ id: `sale_${s.id}`, icon: 'receipt', title: `Unpaid sale — ${enterpriseName(s.enterpriseType, s.enterpriseId)}`, body: `${money(s.amountKes)} · ${shortDate(s.date)}` });
    });
    return out;
  }
  function refreshNotifications() {
    const alerts = getNotifications();
    const unread = alerts.filter(n => !state.preferences.readNotifications.includes(n.id));
    const badge = $('#notificationCount');
    if (badge) {
      badge.textContent = String(unread.length);
      badge.classList.toggle('is-hidden', unread.length === 0);
    }
    const list = $('#notificationList');
    if (list) {
      list.innerHTML = alerts.length
        ? alerts.map(n => `<div class="notification-item ${state.preferences.readNotifications.includes(n.id) ? '' : 'is-unread'}"><span class="notification-icon">${icon(n.icon)}</span><div><strong>${esc(n.title)}</strong><p>${esc(n.body)}</p></div></div>`).join('')
        : `<div class="empty-state"><div class="empty-state-icon">${icon('check')}</div><h3>You're all caught up</h3><p>No alerts right now.</p></div>`;
    }
    const summary = $('#notificationSummary');
    if (summary) summary.textContent = alerts.length ? `${alerts.length} alert${alerts.length === 1 ? '' : 's'}` : "You're all caught up.";
  }

  /* ============================================================
     CHART — handles single-point data, bar mode, layout timing
     ============================================================ */
  function renderTrendChart(canvasId, emptyId) {
    const canvas = document.getElementById(canvasId);
    const emptyEl = document.getElementById(emptyId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Wait for layout — offsetWidth can be 0 right after innerHTML
    const cssWidth = canvas.offsetWidth;
    const cssHeight = canvas.offsetHeight || 225;
    if (cssWidth === 0) {
      requestAnimationFrame(() => renderTrendChart(canvasId, emptyId));
      return;
    }

    canvas.width = cssWidth * 2;
    canvas.height = cssHeight * 2;

    const sales = recordsInPeriod(state.data.sales);
    const expenses = recordsInPeriod(state.data.expenses);

    if (!sales.length && !expenses.length) {
      canvas.style.display = 'none';
      if (emptyEl) {
        emptyEl.classList.remove('is-hidden');
        emptyEl.innerHTML = `<div class="chart-empty-inner"><div class="chart-empty-icon">${icon('chart')}</div><strong>No data yet</strong><p>Record sales and expenses to see the trend here.</p></div>`;
      }
      return;
    }
    canvas.style.display = 'block';
    if (emptyEl) emptyEl.classList.add('is-hidden');

    // Group by month
    const months = {};
    const key = d => (d || '').slice(0, 7);
    sales.forEach(s => { const k = key(s.date); if (k) { months[k] = months[k] || { rev: 0, exp: 0 }; months[k].rev += Number(s.amountKes || 0); } });
    expenses.forEach(e => { const k = key(e.date); if (k) { months[k] = months[k] || { rev: 0, exp: 0 }; months[k].exp += Number(e.amountKes || 0); } });
    const labels = Object.keys(months).sort();
    if (!labels.length) return;

    const maxV = Math.max(...labels.map(k => Math.max(months[k].rev, months[k].exp)), 1);
    const w = canvas.width, h = canvas.height;
    const padL = 60, padR = 20, padT = 20, padB = 40;
    const chartW = w - padL - padR, chartH = h - padT - padB;

    ctx.clearRect(0, 0, w, h);

    // Grid lines
    ctx.strokeStyle = '#dce5de'; ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padT + (chartH * i / 4);
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
    }

    const isBar = chartMode === 'bar';
    const REV_COLOR = '#2a7455';
    const EXP_COLOR = '#c9a36c';

    if (isBar) {
      const groupWidth = chartW / labels.length;
      const barWidth = Math.min(groupWidth * 0.35, 60);
      const gap = 6;
      labels.forEach((k, i) => {
        const centerX = padL + groupWidth * i + groupWidth / 2;
        const revH = (months[k].rev / maxV) * chartH;
        const expH = (months[k].exp / maxV) * chartH;

        ctx.fillStyle = REV_COLOR;
        ctx.fillRect(centerX - barWidth - gap / 2, padT + chartH - revH, barWidth, revH);

        ctx.fillStyle = EXP_COLOR;
        ctx.fillRect(centerX + gap / 2, padT + chartH - expH, barWidth, expH);
      });
    } else {
      const stepX = labels.length === 1 ? chartW / 2 : chartW / (labels.length - 1);

      const drawLine = (color, getter) => {
        const points = labels.map((k, i) => {
          const v = getter(months[k]);
          const x = padL + stepX * i;
          const y = padT + chartH - (v / maxV) * chartH;
          return { x, y };
        });

        if (points.length === 1) {
          // Single point — draw a visible circle so it isn't invisible
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(points[0].x, points[0].y, 7, 0, Math.PI * 2);
          ctx.fill();
          return;
        }

        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        points.forEach((p, i) => {
          i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();

        // Dots on each data point
        ctx.fillStyle = color;
        points.forEach(p => {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
          ctx.fill();
        });
      };

      drawLine(REV_COLOR, m => m.rev);
      drawLine(EXP_COLOR, m => m.exp);
    }

    // X-axis month labels
    ctx.fillStyle = '#4b5a51';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    const lineStepX = labels.length === 1 ? chartW / 2 : chartW / (labels.length - 1);
    const barGroupW = chartW / labels.length;
    labels.forEach((k, i) => {
      const x = isBar ? padL + barGroupW * i + barGroupW / 2 : padL + lineStepX * i;
      ctx.fillText(k.slice(5), x, h - 15);
    });
  }

  function renderPage(page) {
    const content = $('#pageContent');
    if (!content) return;
    const renders = {
      dashboard: renderDashboard, locations: renderLocations, crops: renderCrops,
      livestock: renderLivestock, inventory: renderInventory, expenses: renderExpenses,
      production: renderProduction, sales: renderSales, work: renderWork,
      analytics: renderAnalytics, reports: renderReports, capital: renderCapital, settings: renderSettings
    };
    content.innerHTML = (renders[page] || renderDashboard)();
    // requestAnimationFrame ensures layout is settled before measuring canvas
    if (page === 'dashboard') requestAnimationFrame(() => renderTrendChart('overviewTrend', 'overviewTrendEmpty'));
    if (page === 'analytics') requestAnimationFrame(() => renderTrendChart('analyticsTrend', 'analyticsTrendEmpty'));
    refreshNotifications();
  }

  const FORMS = {
    site: { title: 'Add farm location', fields: `
      <div class="form-field full"><label>Location name *</label><input name="name" required /></div>
      <div class="form-field"><label>Region / county</label><input name="region" /></div>
      <div class="form-field"><label>Area</label><div class="input-with-unit"><input name="area" type="number" step="0.1" /><select name="areaUnit"><option value="acres">acres</option><option value="hectares">hectares</option></select></div></div>` },
    crop: { title: 'Register crop', fields: `
      <div class="form-field full"><label>Crop name *</label><input name="name" required /></div>
      <div class="form-field"><label>Variety</label><input name="variety" /></div>
      <div class="form-field"><label>Status</label><select name="status"><option>Growing</option><option>Planted</option><option>Harvested</option></select></div>
      ${siteSelect('Farm location')}
      <div class="form-field full"><label>Plot / field</label><input name="plotName" /></div>
      <div class="form-field full"><label>Planting date</label><input name="plantedOn" type="date" value="${todayISO()}" /></div>` },
    livestock: { title: 'Register animal group', fields: `
      <div class="form-field full"><label>Group name *</label><input name="name" required /></div>
      <div class="form-field"><label>Species</label><input name="species" placeholder="e.g. Cattle, Goat, Chicken" /></div>
      <div class="form-field"><label>Breed</label><input name="breed" /></div>
      <div class="form-field"><label>Head count *</label><input name="headCount" type="number" min="0" required /></div>
      ${siteSelect('Farm location')}` },
    inventory: { title: 'Add stock item', fields: `
      <div class="form-field full"><label>Item name *</label><input name="name" required /></div>
      <div class="form-field"><label>Category</label><input name="category" placeholder="e.g. Fertiliser, Feed" /></div>
      <div class="form-field"><label>Opening balance (kg)</label><input name="openingKg" type="number" step="0.01" /></div>
      <div class="form-field"><label>Reorder threshold (kg)</label><input name="reorderKg" type="number" step="0.01" /></div>
      ${siteSelect('Farm location')}` },
    movement: { title: 'Stock movement', fields: `
      <div class="form-field full"><label>Item *</label><select name="itemId" required>${optionList(state.data.inventory, 'Select an item')}</select></div>
      <div class="form-field"><label>Type</label><select name="type"><option value="received">Received</option><option value="used">Used / wasted</option></select></div>
      <div class="form-field"><label>Quantity (kg) *</label><input name="quantityKg" type="number" step="0.01" required /></div>
      <div class="form-field full"><label>Date</label><input name="date" type="date" value="${todayISO()}" /></div>` },
    expense: { title: 'Record expense', fields: `
      <div class="form-field"><label>Date *</label><input name="date" type="date" value="${todayISO()}" required /></div>
      <div class="form-field"><label>Category *</label><select name="category" required>${CATEGORIES.map(c => `<option>${c}</option>`).join('')}</select></div>
      <div class="form-field full"><label>Description</label><input name="description" /></div>
      <div class="form-field"><label>Amount (KES) *</label><input name="amountKes" type="number" step="0.01" required /></div>
      <div class="form-field"><label>Payment status</label><select name="paymentStatus"><option>Paid</option><option>Pending</option><option>Partial</option></select></div>
      ${siteSelect('Farm location')}
      ${enterpriseSelectFields()}` },
    capital: { title: 'Add capital record', fields: `
      <div class="form-field"><label>Date *</label><input name="date" type="date" value="${todayISO()}" required /></div>
      <div class="form-field"><label>Type *</label><select name="type" required><option>Capital introduced</option><option>Loan received</option><option>Loan repayment</option><option>Asset purchase</option><option>Owner withdrawal</option></select></div>
      <div class="form-field full"><label>Description *</label><input name="description" required /></div>
      <div class="form-field"><label>Amount (KES) *</label><input name="amountKes" type="number" step="0.01" required /></div>
      ${siteSelect('Farm location')}` },
    production: { title: 'Record production', fields: `
      <div class="form-field"><label>Date *</label><input name="date" type="date" value="${todayISO()}" required /></div>
      <div class="form-field"><label>Quantity (kg) *</label><input name="quantityKg" type="number" step="0.01" required /></div>
      <div class="form-field"><label>Losses (kg)</label><input name="lossKg" type="number" step="0.01" /></div>
      ${siteSelect('Farm location')}
      ${enterpriseSelectFields()}
      <div class="form-field full"><label>Notes</label><textarea name="notes"></textarea></div>` },
    sale: { title: 'Record sale', fields: `
      <div class="form-field"><label>Date *</label><input name="date" type="date" value="${todayISO()}" required /></div>
      <div class="form-field"><label>Customer</label><input name="customer" /></div>
      <div class="form-field"><label>Quantity (kg) *</label><input name="quantityKg" type="number" step="0.01" required /></div>
      <div class="form-field"><label>Price per kg (KES) *</label><input name="pricePerKgKes" type="number" step="0.01" required /></div>
      <div class="form-field"><label>Payment status</label><select name="paymentStatus"><option>Paid</option><option>Pending</option><option>Partial</option></select></div>
      ${siteSelect('Farm location')}
      ${enterpriseSelectFields()}` },
    work: { title: 'Add work record', fields: `
      <div class="form-field"><label>Date *</label><input name="date" type="date" value="${todayISO()}" required /></div>
      <div class="form-field full"><label>Task *</label><input name="task" required /></div>
      <div class="form-field"><label>People involved</label><input name="people" type="number" min="0" /></div>
      <div class="form-field"><label>Hours</label><input name="hours" type="number" step="0.1" /></div>
      <div class="form-field full"><label>Equipment used</label><input name="equipment" /></div>
      ${siteSelect('Farm location')}
      ${enterpriseSelectFields()}` }
  };
  const COLLECTIONS = { site: 'sites', crop: 'crops', livestock: 'livestockGroups', inventory: 'inventory', movement: 'inventoryMovements', expense: 'expenses', capital: 'capitalEntries', production: 'production', sale: 'sales', work: 'workLogs' };

  function openForm(type, opts = {}) {
    const form = FORMS[type];
    if (!form) return;
    const root = $('#modalRoot');
    root.innerHTML = `
      <div class="modal-card"><div class="modal-head"><div><h2>${esc(form.title)}</h2></div><button class="icon-button" data-close-modal type="button">${icon('close')}</button></div>
      <div class="modal-body"><form id="recordForm" class="form-grid">${form.fields}
        <div id="formError" class="form-error" style="grid-column:1/-1"></div>
        <div class="form-footer" style="grid-column:1/-1"><button type="button" class="secondary-button" data-close-modal>Cancel</button><button type="submit" class="primary-button">Save</button></div>
      </form></div></div>`;
    root.style.background = 'rgba(15,43,33,.45)';
    $('#recordForm').onsubmit = (e) => {
      e.preventDefault();
      try {
        saveRecord(type, new FormData(e.target), opts);
        root.innerHTML = '';
        root.style.background = 'transparent';
        store();
        renderPage(currentPage);
        toast('Saved', 'Record added successfully.');
      } catch (err) {
        const errEl = $('#formError');
        if (errEl) errEl.textContent = err.message;
      }
    };
    root.querySelectorAll('[data-close-modal]').forEach(btn => btn.onclick = () => { root.innerHTML = ''; root.style.background = 'transparent'; });
  }

  function saveRecord(type, fd, opts) {
    const id = opts.recordId || uid();
    const now = new Date().toISOString();
    const v = k => (fd.get(k) || '').toString().trim();
    const n = k => Number(fd.get(k) || 0);
    if (type === 'site') {
      if (!v('name')) throw new Error('Name is required');
      upsert('sites', { id, name: v('name'), region: v('region'), area: n('area'), areaUnit: v('areaUnit') || 'acres', createdAt: opts.recordId ? undefined : now }, opts.recordId);
    } else if (type === 'crop') {
      if (!v('name')) throw new Error('Crop name is required');
      upsert('crops', { id, name: v('name'), variety: v('variety'), status: v('status') || 'Growing', siteId: v('siteId'), plotName: v('plotName'), plantedOn: v('plantedOn'), createdAt: opts.recordId ? undefined : now }, opts.recordId);
    } else if (type === 'livestock') {
      if (!v('name') || !n('headCount')) throw new Error('Name and head count are required');
      upsert('livestockGroups', { id, name: v('name'), species: v('species'), breed: v('breed'), headCount: n('headCount'), siteId: v('siteId'), createdAt: opts.recordId ? undefined : now }, opts.recordId);
    } else if (type === 'inventory') {
      if (!v('name')) throw new Error('Item name is required');
      upsert('inventory', { id, name: v('name'), category: v('category'), openingKg: n('openingKg'), reorderKg: n('reorderKg'), siteId: v('siteId'), createdAt: opts.recordId ? undefined : now }, opts.recordId);
    } else if (type === 'movement') {
      if (!v('itemId') || !n('quantityKg')) throw new Error('Item and quantity are required');
      state.data.inventoryMovements.push({ id, itemId: v('itemId'), type: v('type'), quantityKg: n('quantityKg'), date: v('date'), createdAt: now });
    } else if (type === 'expense') {
      if (!n('amountKes')) throw new Error('Amount is required');
      upsert('expenses', { id, date: v('date'), category: v('category'), description: v('description'), amountKes: n('amountKes'), paymentStatus: v('paymentStatus'), siteId: v('siteId'), enterpriseType: v('enterpriseType'), enterpriseId: v('enterpriseId'), createdAt: opts.recordId ? undefined : now }, opts.recordId);
    } else if (type === 'capital') {
      if (!n('amountKes') || !v('description')) throw new Error('Amount and description are required');
      upsert('capitalEntries', { id, date: v('date'), type: v('type'), description: v('description'), amountKes: n('amountKes'), siteId: v('siteId'), createdAt: opts.recordId ? undefined : now }, opts.recordId);
    } else if (type === 'production') {
      if (!n('quantityKg')) throw new Error('Quantity is required');
      upsert('production', { id, date: v('date'), quantityKg: n('quantityKg'), lossKg: n('lossKg'), notes: v('notes'), siteId: v('siteId'), enterpriseType: v('enterpriseType'), enterpriseId: v('enterpriseId'), createdAt: opts.recordId ? undefined : now }, opts.recordId);
    } else if (type === 'sale') {
      if (!n('quantityKg') || !n('pricePerKgKes')) throw new Error('Quantity and price are required');
      upsert('sales', { id, date: v('date'), customer: v('customer'), quantityKg: n('quantityKg'), pricePerKgKes: n('pricePerKgKes'), amountKes: n('quantityKg') * n('pricePerKgKes'), paymentStatus: v('paymentStatus'), siteId: v('siteId'), enterpriseType: v('enterpriseType'), enterpriseId: v('enterpriseId'), createdAt: opts.recordId ? undefined : now }, opts.recordId);
    } else if (type === 'work') {
      if (!v('task')) throw new Error('Task is required');
      upsert('workLogs', { id, date: v('date'), task: v('task'), people: n('people'), hours: n('hours'), equipment: v('equipment'), siteId: v('siteId'), enterpriseType: v('enterpriseType'), enterpriseId: v('enterpriseId'), createdAt: opts.recordId ? undefined : now }, opts.recordId);
    }
  }
  function upsert(collection, record, existingId) {
    if (existingId) {
      const idx = state.data[collection].findIndex(x => x.id === existingId);
      if (idx >= 0) state.data[collection][idx] = { ...state.data[collection][idx], ...record, id: existingId };
    } else {
      state.data[collection].push(record);
    }
  }

  function editRecord(type, id) {
    const coll = COLLECTIONS[type];
    const rec = state.data[coll]?.find(x => x.id === id);
    if (!rec) return;
    openForm(type, { recordId: id });
    setTimeout(() => {
      const form = $('#recordForm');
      if (!form) return;
      Object.entries(rec).forEach(([k, v]) => {
        const field = form.elements[k];
        if (field && v != null) field.value = v;
      });
    }, 20);
  }

  function deleteRecord(type, id) {
    const coll = COLLECTIONS[type];
    if (!confirm('Delete this record? This cannot be undone.')) return;
    state.data[coll] = state.data[coll].filter(x => x.id !== id);
    store();
    renderPage(currentPage);
    toast('Deleted', 'Record removed.');
  }

  function exportCSV(key) {
    let rows = [], name = key;
    if (key === 'all') {
      rows = [{ section: 'summary', count: Object.keys(state.data).reduce((s,k)=>s+(Array.isArray(state.data[k])?state.data[k].length:0),0) }];
      name = 'all-workspace';
    } else {
      rows = state.data[key] || [];
    }
    if (!rows.length) { toast('Nothing to export', 'No records to export.', 'error'); return; }
    const headers = Object.keys(rows[0]);
    const csv = [headers.join(',')].concat(rows.map(r => headers.map(h => JSON.stringify(r[h] ?? '')).join(','))).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `mugambis-farm-${name}-${todayISO()}.csv`;
    a.click();
    toast('Exported', `${rows.length} records saved as CSV.`);
  }

  const TOUR_STEPS = [
    { title: 'Welcome to Mugambi\'s Farm', body: 'This is your private workspace. Everything you add lives under your account — no one else can see it.' },
    { title: 'Record as it happens', body: 'Use Quick actions on the dashboard to record expenses, sales and production the same day they occur.' },
    { title: 'Understand the numbers', body: 'The Analytics page compares revenue against expenses. Enterprise performance shows which crops and groups earn the most.' },
    { title: 'Back up & export', body: 'Reports → Export records lets you download CSVs. Your data is also saved to Supabase so it survives browser changes.' }
  ];
  function startTour() { activeTourStep = 0; showTourStep(); }
  function showTourStep() {
    const step = TOUR_STEPS[activeTourStep];
    if (!step) { endTour(); return; }
    const root = $('#tourRoot');
    root.innerHTML = `<div class="tour-backdrop"></div><div class="tour-card"><div class="tour-step">STEP ${activeTourStep + 1} OF ${TOUR_STEPS.length}</div><h3>${step.title}</h3><p>${step.body}</p><div class="tour-progress">${TOUR_STEPS.map((_, i) => `<i class="${i <= activeTourStep ? 'is-done' : ''}"></i>`).join('')}</div><div class="tour-actions"><button class="text-action" data-tour-skip type="button">Skip</button><div class="tour-actions-right"><button class="secondary-button" data-tour-next type="button">${activeTourStep === TOUR_STEPS.length - 1 ? 'Finish' : 'Next'}</button></div></div></div>`;
    root.querySelector('[data-tour-skip]').onclick = endTour;
    root.querySelector('[data-tour-next]').onclick = () => { activeTourStep++; showTourStep(); };
  }
  function endTour() {
    state.preferences.tourSeen = true;
    if (activeStorageKey) localStorage.setItem(activeStorageKey, JSON.stringify(state));
    $('#tourRoot').innerHTML = '';
  }

  document.addEventListener('click', (e) => {
    // Chart mode toggle — must run before other handlers
    const chartBtn = e.target.closest('[data-chart-mode]');
    if (chartBtn) {
      chartMode = chartBtn.dataset.chartMode;
      const controls = document.getElementById('analyticsChartControls');
      if (controls) {
        controls.querySelectorAll('button[data-chart-mode]').forEach(b => {
          b.classList.toggle('is-selected', b.dataset.chartMode === chartMode);
        });
      }
      renderTrendChart('analyticsTrend', 'analyticsTrendEmpty');
      renderTrendChart('overviewTrend', 'overviewTrendEmpty');
      return;
    }

    const target = e.target.closest('[data-nav], [data-open-form], [data-edit-record], [data-delete-record], [data-export], [data-print], [data-toggle-theme], [data-toggle-mass], [data-signout], [data-open-panel], [data-close-panel], [data-help-action]');
    if (!target) return;
    if (target.dataset.nav) setPage(target.dataset.nav);
    if (target.dataset.openForm) openForm(target.dataset.openForm, target.dataset.itemId ? { itemId: target.dataset.itemId } : {});
    if (target.dataset.editRecord) editRecord(target.dataset.editRecord, target.dataset.recordId);
    if (target.dataset.deleteRecord) deleteRecord(target.dataset.deleteRecord, target.dataset.recordId);
    if (target.dataset.export) exportCSV(target.dataset.export);
    if (target.dataset.print !== undefined) window.print();
    if (target.dataset.toggleTheme !== undefined) { state.preferences.theme = state.preferences.theme === 'dark' ? 'light' : 'dark'; store(); renderPage(currentPage); }
    if (target.dataset.toggleMass !== undefined) { state.preferences.displayMassUnit = state.preferences.displayMassUnit === 't' ? 'kg' : 't'; store(); renderPage(currentPage); }
    if (target.dataset.signout !== undefined && window.MugambiBackend?.signOut) {
      window.MugambiBackend.signOut().catch(error => {
        console.error('Sign-out failed:', error);
        toast('Could not sign out', 'Please try again.', 'error');
      });
    }
    if (target.dataset.openPanel) openPanel(target.dataset.openPanel);
    if (target.dataset.closePanel) closePanel(target.dataset.closePanel);
    if (target.dataset.helpAction) {
      const action = target.dataset.helpAction;
      if (action === 'expense') openForm('expense');
      if (action === 'sale') openForm('sale');
      if (action === 'analytics') setPage('analytics');
      if (action === 'tour') { closePanel('help'); startTour(); }
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target.id === 'dashboardPeriod' || e.target.id === 'analyticsPeriod' || e.target.id === 'reportsPeriod') {
      selectedPeriod = e.target.value;
      state.preferences.period = selectedPeriod;
      store();
      renderPage(currentPage);
    }
    if (e.target.id === 'dashboardSite' || e.target.id === 'analyticsSite' || e.target.id === 'reportsSite') {
      selectedSite = e.target.value;
      state.preferences.siteFilter = selectedSite;
      store();
      renderPage(currentPage);
    }
  });

  document.addEventListener('DOMContentLoaded', () => {
    if (window.supabaseClient) {
      window.supabaseClient.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_OUT') {
          clearActiveUserCache();
          location.reload();
        } else if (event === 'SIGNED_IN' && activeUserId && session?.user?.id !== activeUserId) {
          clearTimeout(saveTimer);
          saveTimer = null;
          location.reload();
        }
      });
    }
    $('#navToggle')?.addEventListener('click', openDrawer);
    $('#drawerClose')?.addEventListener('click', closeDrawer);
    $('#drawerScrim')?.addEventListener('click', closeDrawer);
    $('#drawerHelp')?.addEventListener('click', () => { closeDrawer(); openPanel('help'); });
    $('#themeToggle')?.addEventListener('click', () => { state.preferences.theme = state.preferences.theme === 'dark' ? 'light' : 'dark'; store(); renderPage(currentPage); });
    $('#notificationToggle')?.addEventListener('click', () => openPanel('notifications'));
    $('#quickAddButton')?.addEventListener('click', () => openForm('expense'));
    $('#markAllRead')?.addEventListener('click', () => {
      state.preferences.readNotifications = getNotifications().map(n => n.id);
      store(); refreshNotifications();
    });
    $('#skipSplash')?.addEventListener('click', enterWorkspace);
    $$('.nav-link[data-page]').forEach(btn => btn.addEventListener('click', () => setPage(btn.dataset.page)));
    $('#footerYear').textContent = new Date().getFullYear();
    splashTimer = setTimeout(enterWorkspace, 4000);
  });

})();