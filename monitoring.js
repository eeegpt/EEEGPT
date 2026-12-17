/* =========================================================
   EEEGPT MONITORING SYSTEM (monitoring.js - Mobile + Desktop)
========================================================= */
const MON_STORAGE_KEY = 'eeegpt_monitoring_items_v1';
const MON_CUSTOM_NAME_KEY = 'eeegpt_mon_custom_name_v1';

let monActiveFilter = 'all_tasks'; // 'all_tasks' | 'wip' | 'pending' | 'overdue' | 'completed' | 'all_items'
let monUserViewOverride = null;    // null = auto (landscape/desktop), 'desktop', 'mobile'
let monCalYear = new Date().getFullYear();
let monCalMonth = new Date().getMonth();
let monCalSelectedDate = '';
let monClockTimer = null;

function monEsc(str) {
  return String(str || '').replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function getMonItems() {
  try {
    const raw = localStorage.getItem(MON_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveMonItems(list) {
  localStorage.setItem(MON_STORAGE_KEY, JSON.stringify(list));
  updateMonHomeBadge();
  if (typeof window.pushCloudMonitoring === 'function') {
    window.pushCloudMonitoring(list);
  }
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function monParseDate(str) {
  if (!str) return null;
  const parts = str.split('-').map(Number);
  if (parts.length !== 3) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function monFormatShortDate(str) {
  const d = monParseDate(str);
  if (!d) return '—';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d.getDate()}-${months[d.getMonth()]}-${String(d.getFullYear()).slice(-2)}`;
}

function getMonDayLeft(dueStr) {
  const d = monParseDate(dueStr);
  if (!d) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((d - today) / 86400000);
}

function isTaskOverdue(item) {
  if (!item || item.status === 'completed') return false;
  const days = getMonDayLeft(item.dueDate);
  return days !== null && days < 0;
}
function sortTasksByDayLeft(a, b) {
  if (a.status === 'completed' && b.status !== 'completed') return 1;
  if (b.status === 'completed' && a.status !== 'completed') return -1;
  const da = getMonDayLeft(a.dueDate);
  const db = getMonDayLeft(b.dueDate);
  if (da === null && db === null) return (b.createdAt || 0) - (a.createdAt || 0);
  if (da === null) return 1;
  if (db === null) return -1;
  if (da !== db) return da - db; // কম দিন বাকি (বা Overdue) আগে, বেশি দিন পরে
  return (b.createdAt || 0) - (a.createdAt || 0);
}

function renderMonDayLeftBadge(dueStr, status) {
  if (status === 'completed') return '<span class="mon-day-done">Done</span>';
  const days = getMonDayLeft(dueStr);
  if (days === null) return '—';
  if (days < 0) return `<span class="mon-day-red">${days}d (Overdue)</span>`;
  if (days === 0) return '<span class="mon-day-yellow">0d (Today)</span>';
  if (days <= 3) return `<span class="mon-day-yellow">${days}d left</span>`;
  return `<span class="mon-day-green">${days}d left</span>`;
}

function getLinkedAuditList() {
  try {
    const list = (typeof getAuditReports === 'function')
      ? getAuditReports()
      : JSON.parse(localStorage.getItem('eeegpt_audit_reports_v1') || '[]');
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function getLinkedAuditSummary() {
  const list = getLinkedAuditList();
  let valid = 0;
  let due = 0;
  let expired = 0;

  list.forEach(r => {
    if (typeof evaluateReportStatus === 'function') {
      const st = evaluateReportStatus(r);
      if (st.level === 'expired') expired++;
      else if (st.level === 'due') due++;
      else valid++;
    } else {
      valid++;
    }
  });

  return { total: list.length, valid, due, expired };
}

/* =========================================================
   VIEW MODE CONTROLLER (MOBILE / DESKTOP / AUTO-ROTATE)
========================================================= */
function shouldShowMonDesktop() {
  if (monUserViewOverride === 'desktop') return true;
  if (monUserViewOverride === 'mobile') return false;
  const isLandscapePhone = window.matchMedia('(orientation: landscape)').matches && window.innerWidth >= 560;
  const isWideDesktop = window.innerWidth >= 900;
  return isLandscapePhone || isWideDesktop;
}

function setMonViewMode(mode) {
  monUserViewOverride = mode;
  applyMonViewMode();
  renderMonDashboard();
}

function applyMonViewMode() {
  const page = document.getElementById('monitoringPage');
  const mobWrap = document.getElementById('monMobileWrap');
  const dtWrap = document.getElementById('monDesktopWrap');
  if (!page || !mobWrap || !dtWrap) return;

  const isDesktop = shouldShowMonDesktop();
  page.classList.toggle('mon-desktop-active', isDesktop);
  mobWrap.classList.toggle('hidden', isDesktop);
  dtWrap.classList.toggle('hidden', !isDesktop);
}

function toggleMonDtSidebar(forceState) {
  const sidebar = document.getElementById('monDtSidebar');
  const backdrop = document.getElementById('monDtSidebarBackdrop');
  if (!sidebar) return;
  const next = typeof forceState === 'boolean' ? forceState : !sidebar.classList.contains('open');
  sidebar.classList.toggle('open', next);
  if (backdrop) backdrop.classList.toggle('open', next);
}

function monDtScrollTo(targetId, btnEl) {
  if (btnEl) {
    document.querySelectorAll('.mon-dt-nav-btn').forEach(b => b.classList.remove('active'));
    btnEl.classList.add('active');
  }
  if (targetId === 'top') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const el = document.getElementById(targetId);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function monDtFilterAuditAndScroll(statusVal) {
  const sel = document.getElementById('monDtAuditFilter');
  if (sel) sel.value = statusVal;
  renderMonDesktopDashboard();
  monDtScrollTo('monDtAuditSection');
}

function monDtFilterTaskAndScroll(filterVal) {
  setMonFilter(filterVal);
  monDtScrollTo('monDtTasksSection');
}

window.addEventListener('orientationchange', () => {
  monUserViewOverride = null;
  setTimeout(() => {
    const page = document.getElementById('monitoringPage');
    if (page && page.classList.contains('on')) {
      applyMonViewMode();
      renderMonDashboard();
    }
  }, 150);
});

let lastMonWideState = window.innerWidth >= 560;
let lastMonIsDesktop = null;

window.addEventListener('resize', () => {
  const page = document.getElementById('monitoringPage');
  if (!page || !page.classList.contains('on')) return;

  // ফোনে কোনো select বা input ওপেন/ফোকাস থাকলে টেবিল রি-রেন্ডার করবে না
  const activeTag = document.activeElement ? document.activeElement.tagName : '';
  if (['SELECT', 'INPUT', 'TEXTAREA'].includes(activeTag)) return;

  const nowWide = window.innerWidth >= 560;
  if (nowWide !== lastMonWideState) {
    lastMonWideState = nowWide;
    monUserViewOverride = null;
  }

  const isDesktopNow = shouldShowMonDesktop();
  if (isDesktopNow !== lastMonIsDesktop) {
    lastMonIsDesktop = isDesktopNow;
    applyMonViewMode();
    renderMonDashboard();
  }
});

/* =========================================================
   MOBILE FORM & NAVIGATION CONTROLS (UNCHANGED)
========================================================= */
function openMonForm() {
  const body = document.getElementById('monFormBody');
  const btn = document.getElementById('monFormToggleBtn');
  const chev = document.getElementById('monFormChevron');
  if (body) body.classList.remove('hidden');
  if (btn) btn.setAttribute('aria-expanded', 'true');
  if (chev) chev.textContent = '▴';
}

function closeMonForm() {
  const body = document.getElementById('monFormBody');
  const btn = document.getElementById('monFormToggleBtn');
  const chev = document.getElementById('monFormChevron');
  if (body) body.classList.add('hidden');
  if (btn) btn.setAttribute('aria-expanded', 'false');
  if (chev) chev.textContent = '▾';
}

function toggleMonForm() {
  const body = document.getElementById('monFormBody');
  if (!body) return;
  if (body.classList.contains('hidden')) openMonForm();
  else closeMonForm();
}

function updateMonDtClock() {
  const el = document.getElementById('monDtClock');
  if (!el) return;
  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dateStr = `${pad2(now.getDate())}-${months[now.getMonth()]}-${now.getFullYear()}`;
  el.textContent = `${timeStr} | ${dateStr}`;
}

function showMonitoring(pushHist = true) {
  if (typeof hideAllPages === 'function') hideAllPages();
  const page = document.getElementById('monitoringPage');
  if (page) page.classList.add('on');

  const dateEl = document.getElementById('monPrintDate');
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleDateString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  }

  applyMonViewMode();
  renderMonDashboard();
  updateMonDtClock();
  if (!monClockTimer) {
    monClockTimer = setInterval(updateMonDtClock, 30000);
  }

  if (pushHist) {
    history.pushState({ page: 'monitoring' }, '', '#monitoring');
  }
  if (typeof window.renderCloudAuthBars === 'function') window.renderCloudAuthBars();
}

function backFromMonitoring() {
  toggleMonDtSidebar(false);
  if (typeof window.navBackTo === 'function') {
    window.navBackTo('audit', '#audit', () => {
      if (typeof hideAllPages === 'function') hideAllPages();
      const auditEl = document.getElementById('auditPage');
      if (auditEl) auditEl.classList.add('on');
    });
    return;
  }
  if (typeof hideAllPages === 'function') hideAllPages();
  const auditEl = document.getElementById('auditPage');
  if (auditEl) auditEl.classList.add('on');
  history.replaceState({ page: 'audit' }, '', '#audit');
}

function showStandardization(pushHist = true) {
  if (typeof hideAllPages === 'function') hideAllPages();
  const page = document.getElementById('standardizationPage');
  if (page) page.classList.add('on');
  if (pushHist) {
    history.pushState({ page: 'standardization' }, '', '#standardization');
  }
}

function backFromStandardization() {
  if (typeof window.navBackTo === 'function') {
    window.navBackTo('audit', '#audit', () => {
      if (typeof hideAllPages === 'function') hideAllPages();
      const auditEl = document.getElementById('auditPage');
      if (auditEl) auditEl.classList.add('on');
    });
    return;
  }
  if (typeof hideAllPages === 'function') hideAllPages();
  const auditEl = document.getElementById('auditPage');
  if (auditEl) auditEl.classList.add('on');
  history.replaceState({ page: 'audit' }, '', '#audit');
}

function setMonFilter(filterType) {
  monActiveFilter = filterType;
  const sel = document.getElementById('monFilterSelect');
  if (sel) sel.value = filterType === 'overdue' ? 'all_tasks' : filterType;
  const dtSel = document.getElementById('monDtTaskFilter');
  if (dtSel) dtSel.value = filterType;
  renderMonDashboard();
}

/* =========================================================
   TASK CRUD
========================================================= */
function monSaveEntry() {
  const titleEl = document.getElementById('monTitle');
  const locEl = document.getElementById('monLocation');
  const statusEl = document.getElementById('monStatus');
  const priorityEl = document.getElementById('monPriority');
  const dueEl = document.getElementById('monDueDate');
  const noteEl = document.getElementById('monRemarks');
  const editIdEl = document.getElementById('monEditId');

  const title = titleEl.value.trim();
  const location = locEl.value.trim();
  const status = statusEl.value;
  const priority = priorityEl.value;
  const dueDate = dueEl.value;
  const remarks = noteEl.value.trim();
  const editId = editIdEl.value;

  if (!title) {
    alert('Please enter a Task or Audit/Testing Title.');
    return;
  }

  const list = getMonItems();
  if (editId) {
    const idx = list.findIndex(x => x.id === editId);
    if (idx !== -1) {
      list[idx] = { ...list[idx], title, location, status, priority, dueDate, remarks, updatedAt: Date.now() };
    }
  } else {
    list.unshift({
      id: 'mon_' + Date.now(),
      title,
      location,
      status,
      priority,
      dueDate,
      remarks,
      createdAt: Date.now()
    });
  }

  saveMonItems(list);
  monCancelEdit();
  renderMonDashboard();
}

function monEditEntry(id) {
  if (shouldShowMonDesktop()) {
    openMonDtTaskModal(id);
    return;
  }

  const item = getMonItems().find(x => x.id === id);
  if (!item) return;

  openMonForm();

  document.getElementById('monEditId').value = item.id;
  document.getElementById('monTitle').value = item.title;
  document.getElementById('monLocation').value = item.location || '';
document.getElementById('monStatus').value = ['wip', 'pending', 'completed'].includes(item.status) ? item.status : 'wip';
  document.getElementById('monPriority').value = item.priority || 'Normal';
  document.getElementById('monDueDate').value = item.dueDate || '';
  document.getElementById('monRemarks').value = item.remarks || '';

  document.getElementById('monFormTitle').textContent = '✏️ EDIT TASK ENTRY';
  document.getElementById('monSaveBtn').textContent = '✓ Update Entry';
  document.getElementById('monCancelBtn').style.display = 'inline-block';
  document.getElementById('monFormCard').scrollIntoView({ behavior: 'smooth' });
}

function monCancelEdit() {
  document.getElementById('monEditId').value = '';
  document.getElementById('monTitle').value = '';
  document.getElementById('monLocation').value = '';
  document.getElementById('monStatus').value = 'wip';
  document.getElementById('monPriority').value = 'Normal';
  document.getElementById('monDueDate').value = '';
  document.getElementById('monRemarks').value = '';

  document.getElementById('monFormTitle').textContent = '＋ ADD TASK / AUDIT / TESTING';
  document.getElementById('monSaveBtn').textContent = '＋ Save Entry';
  document.getElementById('monCancelBtn').style.display = 'none';
  closeMonForm();
}

function monChangeStatus(id, newStatus) {
  const list = getMonItems();
  const idx = list.findIndex(x => x.id === id);
  if (idx === -1) return;
  list[idx].status = newStatus;
  list[idx].updatedAt = Date.now();
  saveMonItems(list);
  renderMonDashboard();
}

function monDeleteEntry(id) {
  if (!confirm('Delete this monitoring item?')) return;
  const list = getMonItems().filter(x => x.id !== id);
  saveMonItems(list);
  renderMonDashboard();
}

function updateMonHomeBadge() {
  const list = getMonItems();
  const activeCount = list.filter(x => x.status === 'wip' || x.status === 'pending').length;
  const badge = document.getElementById('homeMonBadge');
  if (!badge) return;
  if (activeCount > 0) {
    badge.style.display = 'inline-flex';
    badge.textContent = activeCount;
  } else {
    badge.style.display = 'none';
  }
}

/* =========================================================
   RENDER: MOBILE + DESKTOP SYNC
========================================================= */
function renderMonDashboard() {
  const list = getMonItems();

  const auditSum = getLinkedAuditSummary();
  const wipCount = list.filter(x => x.status === 'wip').length;
  const pendingCount = list.filter(x => x.status === 'pending').length;
  const totalTasks = wipCount + pendingCount;

  const elAudTot = document.getElementById('monAuditTotal');
  const elAudVal = document.getElementById('monAuditValid');
  const elAudDue = document.getElementById('monAuditDue');
  const elAudExp = document.getElementById('monAuditExpired');

  if (elAudTot) elAudTot.textContent = pad2(auditSum.total);
  if (elAudVal) elAudVal.textContent = pad2(auditSum.valid);
  if (elAudDue) elAudDue.textContent = pad2(auditSum.due);
  if (elAudExp) elAudExp.textContent = pad2(auditSum.expired);

  const elTasks = document.getElementById('monCountTasks');
  const elWip = document.getElementById('monCountWip');
  const elPen = document.getElementById('monCountPending');

  if (elTasks) elTasks.textContent = pad2(totalTasks);
  if (elWip) elWip.textContent = pad2(wipCount);
  if (elPen) elPen.textContent = pad2(pendingCount);

  const cardMap = {
    all_tasks: 'monCardTasks',
    wip: 'monCardWip',
    pending: 'monCardPending'
  };
  Object.keys(cardMap).forEach(k => {
    const c = document.getElementById(cardMap[k]);
    if (c) c.classList.toggle('active', monActiveFilter === k);
  });

  const search = (document.getElementById('monSearchInput')?.value || '').trim().toLowerCase();
  const filtered = list.filter(item => {
    if (monActiveFilter === 'all_tasks' && !['wip', 'pending'].includes(item.status)) return false;
    if (monActiveFilter === 'wip' && item.status !== 'wip') return false;
    if (monActiveFilter === 'pending' && item.status !== 'pending') return false;
    if (monActiveFilter === 'completed' && item.status !== 'completed') return false;
    if (monActiveFilter === 'overdue' && !isTaskOverdue(item)) return false;

    if (search) {
      const hay = `${item.title} ${item.location} ${item.remarks} ${item.priority}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });
filtered.sort(sortTasksByDayLeft);


  const labelMap = {
    all_tasks: 'All Active Tasks (WIP + Pending)',
    wip: 'Work in Progress',
    pending: 'Pending Tasks',
    overdue: 'Overdue / Expired Tasks',
    completed: 'Completed Items',
    all_items: 'All Monitoring Records'
  };
  const titleEl = document.getElementById('monListTitle');
  if (titleEl) titleEl.textContent = `${labelMap[monActiveFilter] || 'Records'} (${filtered.length})`;

  const tbody = document.getElementById('monTableBody');
  if (tbody) {
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--m); padding:20px;">No tasks added yet. Tap "＋ ADD TASK / AUDIT / TESTING" above to add one.</td></tr>`;
    } else {
      const statusLabels = {
        audit_testing: '<span class="mon-pill audit">Audit / Testing</span>',
        wip: '<span class="mon-pill wip">Work in Progress</span>',
        pending: '<span class="mon-pill pending">Pending Task</span>',
        completed: '<span class="mon-pill done">Completed</span>'
      };

      tbody.innerHTML = filtered.map((item, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td style="text-align:left;">
            <strong>${monEsc(item.title)}</strong>
            ${item.location ? `<div style="font-size:11px; color:var(--m);">📍 ${monEsc(item.location)}</div>` : ''}
            ${item.remarks ? `<div style="font-size:11px; color:var(--m);">📝 ${monEsc(item.remarks)}</div>` : ''}
          </td>
          <td>${statusLabels[item.status] || monEsc(item.status)}</td>
          <td><span class="mon-prio ${String(item.priority || 'Normal').toLowerCase()}">${monEsc(item.priority || 'Normal')}</span></td>
          <td>${monFormatShortDate(item.dueDate)}</td>
          <td>${renderMonDayLeftBadge(item.dueDate, item.status)}</td>
         <td>
            <div class="mon-row-act">
              ${item.status !== 'completed'
                ? `<button type="button" onclick="monChangeStatus('${item.id}', 'completed')" title="Mark Done" style="background:#ecfdf5; border-color:#10b981; color:#059669; font-weight:800;">✓</button>`
                : ''}
              <select onchange="monChangeStatus('${item.id}', this.value)" style="height:28px; width:auto; font-size:11px; padding:0 4px;">
                <option value="wip" ${item.status === 'wip' ? 'selected' : ''}>WIP</option>
                <option value="pending" ${item.status === 'pending' ? 'selected' : ''}>Pending</option>
                <option value="completed" ${item.status === 'completed' ? 'selected' : ''}>Done</option>
              </select>
              <button type="button" onclick="monEditEntry('${item.id}')" title="Edit">✏️</button>
              <button type="button" class="del" onclick="monDeleteEntry('${item.id}')" title="Delete">🗑️</button>
            </div>
          </td>
            <select onchange="monChangeStatus('${item.id}', this.value)" style="height:28px; width:auto; font-size:11px; padding:0 4px;">
              <option value="wip" ${item.status === 'wip' ? 'selected' : ''}>WIP</option>
              <option value="pending" ${item.status === 'pending' ? 'selected' : ''}>Pending</option>
              <option value="completed" ${item.status === 'completed' ? 'selected' : ''}>Done</option>
            </select>
            <button type="button" onclick="monEditEntry('${item.id}')" title="Edit">✏️</button>
            <button type="button" class="del" onclick="monDeleteEntry('${item.id}')" title="Delete">🗑️</button>
          </td>
        </tr>
      `).join('');
    }
  }

  if (shouldShowMonDesktop()) {
    renderMonDesktopDashboard();
  }
}

/* =========================================================
   DESKTOP DASHBOARD RENDERER
========================================================= */
function getMonDisplayName() {
  const custom = (localStorage.getItem(MON_CUSTOM_NAME_KEY) || '').trim();
  if (custom) return custom;
  const user = window.currentCloudUser;
  if (user && user.displayName) return user.displayName;
  return 'Inno Sir';
}

function openMonDtNameModal() {
  const modal = document.getElementById('monDtModal');
  const titleEl = document.getElementById('monDtModalTitle');
  const bodyEl = document.getElementById('monDtModalBody');
  if (!modal || !titleEl || !bodyEl) return;

  const custom = localStorage.getItem(MON_CUSTOM_NAME_KEY) || '';
  const fallback = (window.currentCloudUser && window.currentCloudUser.displayName) || 'Inno Sir';

  titleEl.textContent = 'Edit User / Company Name';
  bodyEl.innerHTML = `
    <div class="audit-form-grid">
      <div class="full">
        <label>Display Name / Company Name</label>
        <input id="dtCustomNameInput" type="text" value="${monEsc(custom || fallback)}" placeholder="e.g. KPL Unit-1 / Inno Sir">
        <small style="display:block; margin-top:5px; color:#64748b; font-size:11px;">
          This name will appear on the Desktop Dashboard header &amp; printed reports.
        </small>
      </div>
    </div>
    <div class="audit-btn-row">
      <button type="button" class="audit-btn-primary" onclick="saveMonDtNameModal()">✓ Save Name</button>
      <button type="button" class="audit-btn-sec" onclick="resetMonDtNameModal()">Reset Default</button>
      <button type="button" class="audit-btn-sec" onclick="closeMonDtModal()">Cancel</button>
    </div>
  `;
  modal.classList.add('open');
}

function saveMonDtNameModal() {
  const val = (document.getElementById('dtCustomNameInput')?.value || '').trim();
  if (val) localStorage.setItem(MON_CUSTOM_NAME_KEY, val);
  else localStorage.removeItem(MON_CUSTOM_NAME_KEY);
  closeMonDtModal();
  renderMonDesktopDashboard();
}

function resetMonDtNameModal() {
  localStorage.removeItem(MON_CUSTOM_NAME_KEY);
  closeMonDtModal();
  renderMonDesktopDashboard();
}

function renderMonDesktopDashboard() {
  const tasks = getMonItems();
  const audits = getLinkedAuditList();
  const auditSum = getLinkedAuditSummary();

  const wipCount = tasks.filter(x => x.status === 'wip').length;
  const pendingCount = tasks.filter(x => x.status === 'pending').length;
  const completedCount = tasks.filter(x => x.status === 'completed').length;
  const activeTaskCount = wipCount + pendingCount;
  const overdueTaskCount = tasks.filter(isTaskOverdue).length;

  // User & Sync Status in Header
  const user = window.currentCloudUser;
  const onlinePill = document.getElementById('monDtOnlinePill');
  const userPill = document.getElementById('monDtUserPill');
  const footerSync = document.getElementById('monDtFooterSync');

  if (onlinePill) {
    onlinePill.innerHTML = user ? '● Live Cloud Sync' : '● System Online';
    onlinePill.classList.toggle('cloud', Boolean(user));
  }
  if (footerSync) {
    footerSync.textContent = user
      ? `● Synced as ${user.email || user.displayName || 'Google User'}`
      : '● Local Storage Ready (Click System Online to Sign in for Cloud Sync)';
  }
  if (userPill) {
    const dispName = getMonDisplayName();
    const avatarSrc = (user && user.photoURL) ? user.photoURL : 'assets/profile.webp';
    userPill.innerHTML = `<img src="${monEsc(avatarSrc)}" alt="User"><span>${monEsc(dispName)}</span><span class="mon-dt-edit-ico">✏️</span>`;
  }

  // 1. Audit KPI Cards (4)
  const successPct = auditSum.total > 0 ? Math.round((auditSum.valid / auditSum.total) * 100) : 0;
  if (document.getElementById('monDtKpiTotal')) document.getElementById('monDtKpiTotal').textContent = pad2(auditSum.total);
  if (document.getElementById('monDtKpiTotalSub')) document.getElementById('monDtKpiTotalSub').textContent = auditSum.total > 0 ? '100% Registered' : 'No Reports';

  if (document.getElementById('monDtKpiValid')) document.getElementById('monDtKpiValid').textContent = pad2(auditSum.valid);
  if (document.getElementById('monDtKpiValidSub')) document.getElementById('monDtKpiValidSub').textContent = `${successPct}% Compliance`;

  if (document.getElementById('monDtKpiDue')) document.getElementById('monDtKpiDue').textContent = pad2(auditSum.due);
  if (document.getElementById('monDtKpiDueSub')) document.getElementById('monDtKpiDueSub').textContent = 'Next 30 Days';

  if (document.getElementById('monDtKpiExpired')) document.getElementById('monDtKpiExpired').textContent = pad2(auditSum.expired);
  if (document.getElementById('monDtKpiExpiredSub')) document.getElementById('monDtKpiExpiredSub').textContent = auditSum.expired > 0 ? 'Action Required' : 'All Clear';

  // 2. Task KPI Cards (4)
  if (document.getElementById('monDtKpiTaskTotal')) document.getElementById('monDtKpiTaskTotal').textContent = pad2(activeTaskCount);
  if (document.getElementById('monDtKpiTaskTotalSub')) document.getElementById('monDtKpiTaskTotalSub').textContent = `${completedCount} Completed`;

  if (document.getElementById('monDtKpiTaskWip')) document.getElementById('monDtKpiTaskWip').textContent = pad2(wipCount);
  if (document.getElementById('monDtKpiTaskPending')) document.getElementById('monDtKpiTaskPending').textContent = pad2(pendingCount);
  if (document.getElementById('monDtKpiTaskExpired')) document.getElementById('monDtKpiTaskExpired').textContent = pad2(overdueTaskCount);

  // 3. Audit Overview (Donut + Trend)
  renderMonDtAuditDonut(auditSum, successPct);
  renderMonDtAuditTrend(audits);

  // 4. Task Overview (Donut + Trend)
  renderMonDtTaskOverview(tasks, wipCount, pendingCount, completedCount, overdueTaskCount);

  // 5. Audit & Task Tables
  renderMonDtAuditTable(audits);
  renderMonDtTasksTable(tasks);

  // 6. Calendar
  renderMonDtCalendar(audits, tasks);
}

function renderMonDtAuditDonut(auditSum, successPct) {
  const svg = document.getElementById('monDtDonutSvg');
  if (!svg) return;

  if (document.getElementById('monDtDonutPct')) document.getElementById('monDtDonutPct').textContent = `${successPct}%`;
  if (document.getElementById('monDtLegendValid')) document.getElementById('monDtLegendValid').textContent = pad2(auditSum.valid);
  if (document.getElementById('monDtLegendDue')) document.getElementById('monDtLegendDue').textContent = pad2(auditSum.due);
  if (document.getElementById('monDtLegendExpired')) document.getElementById('monDtLegendExpired').textContent = pad2(auditSum.expired);

  drawDonutSvg(svg, auditSum.total, [
    { val: auditSum.valid, color: '#10b981' },
    { val: auditSum.due, color: '#f59e0b' },
    { val: auditSum.expired, color: '#ef4444' }
  ]);
}

function renderMonDtTaskOverview(tasks, wipCount, pendingCount, completedCount, overdueCount) {
  const totalAll = wipCount + pendingCount + completedCount;
  const donePct = totalAll > 0 ? Math.round((completedCount / totalAll) * 100) : 0;

  if (document.getElementById('monDtTaskDonutPct')) document.getElementById('monDtTaskDonutPct').textContent = `${donePct}%`;
  if (document.getElementById('monDtTaskDoneTag')) document.getElementById('monDtTaskDoneTag').textContent = `${completedCount} Done`;
  if (document.getElementById('monDtLegendTaskWip')) document.getElementById('monDtLegendTaskWip').textContent = pad2(wipCount);
  if (document.getElementById('monDtLegendTaskPending')) document.getElementById('monDtLegendTaskPending').textContent = pad2(pendingCount);
  if (document.getElementById('monDtLegendTaskExpired')) document.getElementById('monDtLegendTaskExpired').textContent = pad2(overdueCount);

  const svg = document.getElementById('monDtTaskDonutSvg');
  if (svg) {
    const wipOnTime = tasks.filter(x => x.status === 'wip' && !isTaskOverdue(x)).length;
    const penOnTime = tasks.filter(x => x.status === 'pending' && !isTaskOverdue(x)).length;
    const segTotal = wipOnTime + penOnTime + overdueCount + completedCount;

    drawDonutSvg(svg, segTotal, [
      { val: completedCount, color: '#10b981' },
      { val: wipOnTime, color: '#f59e0b' },
      { val: penOnTime, color: '#3b82f6' },
      { val: overdueCount, color: '#ef4444' }
    ]);
  }

  // Task Due Timeline Trend SVG
  const trendSvg = document.getElementById('monDtTaskTrendSvg');
  if (!trendSvg) return;

  const active = tasks.filter(t => t.status === 'wip' || t.status === 'pending');
  const buckets = [
    { label: 'Over', val: active.filter(t => { const d = getMonDayLeft(t.dueDate); return d !== null && d < 0; }).length },
    { label: 'Today', val: active.filter(t => getMonDayLeft(t.dueDate) === 0).length },
    { label: '1-3d', val: active.filter(t => { const d = getMonDayLeft(t.dueDate); return d !== null && d >= 1 && d <= 3; }).length },
    { label: '4-7d', val: active.filter(t => { const d = getMonDayLeft(t.dueDate); return d !== null && d >= 4 && d <= 7; }).length },
    { label: '>7d', val: active.filter(t => { const d = getMonDayLeft(t.dueDate); return d !== null && d > 7; }).length },
    { label: 'NoDt', val: active.filter(t => !t.dueDate).length }
  ];

  const W = 240, H = 115, padL = 22, padR = 12, padT = 12, padB = 22;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxVal = Math.max(3, ...buckets.map(b => b.val));

  const getX = i => padL + (i / (buckets.length - 1)) * plotW;
  const getY = v => padT + plotH - (v / maxVal) * plotH;

  let gridHtml = '';
  for (let g = 0; g <= 2; g++) {
    const val = Math.round((maxVal / 2) * g);
    const y = getY(val);
    gridHtml += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="3,3"/>`;
    gridHtml += `<text x="${padL - 4}" y="${y + 3}" text-anchor="end" font-size="8.5" fill="#64748b">${val}</text>`;
  }

  const pts = buckets.map((b, i) => `${getX(i)},${getY(b.val)}`).join(' ');
  const area = `${padL},${padT + plotH} ${pts} ${getX(buckets.length - 1)},${padT + plotH}`;

  let dots = '';
  buckets.forEach((b, i) => {
    const x = getX(i), y = getY(b.val);
    dots += `<circle cx="${x}" cy="${y}" r="3" fill="#8b5cf6" stroke="#fff" stroke-width="1.2"/>`;
    dots += `<text x="${x}" y="${H - 5}" text-anchor="middle" font-size="8.5" fill="#64748b">${b.label}</text>`;
  });

  trendSvg.innerHTML = `
    ${gridHtml}
    <polygon points="${area}" fill="rgba(139,92,246,0.14)"/>
    <polyline points="${pts}" fill="none" stroke="#8b5cf6" stroke-width="2" stroke-linejoin="round"/>
    ${dots}
  `;
}

function drawDonutSvg(svg, total, segs) {
  const r = 46, cx = 60, cy = 60;
  const circ = 2 * Math.PI * r;
  if (!total) {
    svg.innerHTML = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e2e8f0" stroke-width="14"/>`;
    return;
  }
  let offset = 0;
  let circles = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e2e8f0" stroke-width="14"/>`;
  segs.forEach(seg => {
    if (seg.val <= 0) return;
    const len = (seg.val / total) * circ;
    circles += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${seg.color}" stroke-width="14" stroke-dasharray="${len} ${circ - len}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})"/>`;
    offset += len;
  });
  svg.innerHTML = circles;
}

function renderMonDtAuditTrend(audits) {
  const svg = document.getElementById('monDtTrendSvg');
  if (!svg) return;

  const now = new Date();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const points = [];

  for (let i = 0; i < 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const endOfMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    let totalCount = audits.length;
    let validCount = 0;

    audits.forEach(rep => {
      const exp = monParseDate(rep.expDate);
      if (exp && exp >= endOfMonth) validCount++;
    });

    points.push({ label: months[d.getMonth()], total: totalCount, valid: validCount });
  }

  const W = 240, H = 115, padL = 22, padR = 12, padT = 12, padB = 22;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxVal = Math.max(4, ...points.map(p => p.total));

  const getX = idx => padL + (idx / Math.max(1, points.length - 1)) * plotW;
  const getY = val => padT + plotH - (val / maxVal) * plotH;

  let gridHtml = '';
  for (let g = 0; g <= 2; g++) {
    const val = Math.round((maxVal / 2) * g);
    const y = getY(val);
    gridHtml += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="3,3"/>`;
    gridHtml += `<text x="${padL - 4}" y="${y + 3}" text-anchor="end" font-size="8.5" fill="#64748b">${val}</text>`;
  }

  const totPts = points.map((p, i) => `${getX(i)},${getY(p.total)}`).join(' ');
  const valPts = points.map((p, i) => `${getX(i)},${getY(p.valid)}`).join(' ');
  const valArea = `${padL},${padT + plotH} ${valPts} ${getX(points.length - 1)},${padT + plotH}`;

  let dotsAndLabels = '';
  points.forEach((p, i) => {
    const x = getX(i), yt = getY(p.total), yv = getY(p.valid);
    dotsAndLabels += `<circle cx="${x}" cy="${yt}" r="2.8" fill="#2563eb" stroke="#fff" stroke-width="1"/>`;
    dotsAndLabels += `<circle cx="${x}" cy="${yv}" r="2.8" fill="#10b981" stroke="#fff" stroke-width="1"/>`;
    dotsAndLabels += `<text x="${x}" y="${H - 5}" text-anchor="middle" font-size="8.5" fill="#64748b">${p.label}</text>`;
  });

  svg.innerHTML = `
    ${gridHtml}
    <polygon points="${valArea}" fill="rgba(16,185,129,0.13)"/>
    <polyline points="${totPts}" fill="none" stroke="#2563eb" stroke-width="1.8" stroke-linejoin="round"/>
    <polyline points="${valPts}" fill="none" stroke="#10b981" stroke-width="1.8" stroke-linejoin="round"/>
    ${dotsAndLabels}
  `;
}

function renderMonDtAuditTable(audits) {
  const tbody = document.getElementById('monDtAuditBody');
  const badge = document.getElementById('monDtAuditCountBadge');
  if (!tbody) return;

  const search = (document.getElementById('monDtAuditSearch')?.value || '').trim().toLowerCase();
  const filter = document.getElementById('monDtAuditFilter')?.value || 'all';

  const enriched = audits.map(r => {
    const st = (typeof evaluateReportStatus === 'function')
      ? evaluateReportStatus(r)
      : { dayLeft: '—', level: 'excellent', label: 'Valid', isRed: false };
    return { ...r, st };
  });

  enriched.sort((a, b) => (a.st.dayLeft ?? 99999) - (b.st.dayLeft ?? 99999));

  const filtered = enriched.filter(r => {
    if (filter === 'due' && r.st.level !== 'due') return false;
    if (filter === 'expired' && r.st.level !== 'expired') return false;
    if (filter === 'valid' && r.st.isRed) return false;
    if (search) {
      const hay = `${r.name} ${r.rscId} ${r.remarks}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  if (badge) badge.textContent = filtered.length;

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; color:var(--m); padding:20px;">No matching audit reports found.</td></tr>`;
    return;
  }

  const freqMap = (typeof AUDIT_FREQ_LABELS !== 'undefined') ? AUDIT_FREQ_LABELS : {};

  tbody.innerHTML = filtered.map((r, idx) => {
    const st = r.st;
    let statusPill = `<span class="mon-dt-badge valid">Valid</span>`;
    let rowCls = '';
    if (st.level === 'expired') {
      statusPill = `<span class="mon-dt-badge expired">Expired</span>`;
      rowCls = 'row-red';
    } else if (st.level === 'due') {
      statusPill = `<span class="mon-dt-badge due">Due Soon</span>`;
      rowCls = 'row-yellow';
    }

    const dayTxt = st.dayLeft === null || st.dayLeft === '—'
      ? '—'
      : (st.dayLeft < 0 ? `${st.dayLeft}d` : `${st.dayLeft}d left`);

    const subTxt = typeof formatShortDate === 'function' ? formatShortDate(r.subDate) : monFormatShortDate(r.subDate);
    const expTxt = typeof formatShortDate === 'function' ? formatShortDate(r.expDate) : monFormatShortDate(r.expDate);

    return `
      <tr class="${rowCls}">
        <td>${idx + 1}</td>
        <td style="text-align:left;">
          <strong>${monEsc(r.name)}</strong>
          ${r.remarks ? `<div class="mon-dt-subtxt">📝 ${monEsc(r.remarks)}</div>` : ''}
        </td>
        <td>${monEsc(r.rscId || '—')}</td>
        <td style="color:#059669; font-weight:600; white-space:nowrap;">${subTxt}</td>
        <td style="color:#2563eb; font-weight:600; white-space:nowrap;">${expTxt}</td>
        <td>${monEsc(freqMap[r.freq] || r.freq || '—')}</td>
        <td style="white-space:nowrap;"><strong>${dayTxt}</strong></td>
        <td>${statusPill}</td>
        <td class="mon-print-hide">
          <div class="mon-row-act">
            <button type="button" onclick="openMonDtAuditModal('${r.id}')" title="Edit">✏️</button>
            <button type="button" class="del" onclick="monDtDeleteAudit('${r.id}')" title="Delete">🗑️</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function renderMonDtTasksTable(tasks) {
  const tbody = document.getElementById('monDtTasksBody');
  const badge = document.getElementById('monDtTasksCountBadge');
  if (!tbody) return;

  const search = (document.getElementById('monDtTaskSearch')?.value || '').trim().toLowerCase();
  const filter = monActiveFilter;

  const filtered = tasks.filter(item => {
    if (filter === 'all_tasks' && !['wip', 'pending'].includes(item.status)) return false;
    if (filter === 'wip' && item.status !== 'wip') return false;
    if (filter === 'pending' && item.status !== 'pending') return false;
    if (filter === 'completed' && item.status !== 'completed') return false;
    if (filter === 'overdue' && !isTaskOverdue(item)) return false;
    if (search) {
      const hay = `${item.title} ${item.location} ${item.remarks} ${item.priority}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });
filtered.sort(sortTasksByDayLeft);
  if (badge) badge.textContent = filtered.length;

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--m); padding:20px;">No tasks match the current filter.</td></tr>`;
    return;
  }

  const statusLabels = {
    wip: '<span class="mon-pill wip">Work in Progress</span>',
    pending: '<span class="mon-pill pending">Pending Task</span>',
    completed: '<span class="mon-pill done">Completed</span>'
  };

  tbody.innerHTML = filtered.map((item, idx) => `
    <tr>
      <td>${idx + 1}</td>
      <td style="text-align:left;">
        <strong>${monEsc(item.title)}</strong>
        ${item.location ? `<div class="mon-dt-subtxt">📍 ${monEsc(item.location)}</div>` : ''}
        ${item.remarks ? `<div class="mon-dt-subtxt">📝 ${monEsc(item.remarks)}</div>` : ''}
      </td>
      <td>${statusLabels[item.status] || monEsc(item.status)}</td>
      <td><span class="mon-dt-prio-pill ${String(item.priority || 'Normal').toLowerCase()}">${monEsc(item.priority || 'Normal')}</span></td>
      <td style="white-space:nowrap;">${monFormatShortDate(item.dueDate)}</td>
      <td style="white-space:nowrap;">${renderMonDayLeftBadge(item.dueDate, item.status)}</td>
      <td class="mon-print-hide">
        <div class="mon-row-act">
          <select onchange="monChangeStatus('${item.id}', this.value)" style="height:28px; width:auto; font-size:11px; padding:0 6px;">
            <option value="wip" ${item.status === 'wip' ? 'selected' : ''}>WIP</option>
            <option value="pending" ${item.status === 'pending' ? 'selected' : ''}>Pending</option>
            <option value="completed" ${item.status === 'completed' ? 'selected' : ''}>Done</option>
          </select>
          <button type="button" onclick="openMonDtTaskModal('${item.id}')" title="Edit">✏️</button>
          <button type="button" class="del" onclick="monDeleteEntry('${item.id}')" title="Delete">🗑️</button>
        </div>
      </td>
    </tr>
  `).join('');
}

/* =========================================================
   DESKTOP INTERACTIVE CALENDAR
========================================================= */
function monDtCalShift(delta) {
  monCalMonth += delta;
  if (monCalMonth < 0) { monCalMonth = 11; monCalYear--; }
  if (monCalMonth > 11) { monCalMonth = 0; monCalYear++; }
  renderMonDtCalendar(getLinkedAuditList(), getMonItems());
}

function monDtCalGoToday() {
  const now = new Date();
  monCalYear = now.getFullYear();
  monCalMonth = now.getMonth();
  monCalSelectedDate = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
  renderMonDtCalendar(getLinkedAuditList(), getMonItems());
}

function monDtSelectCalDay(dateStr) {
  monCalSelectedDate = dateStr;
  renderMonDtCalendar(getLinkedAuditList(), getMonItems());
}

function renderMonDtCalendar(audits, tasks) {
  const titleEl = document.getElementById('monDtCalTitle');
  const gridEl = document.getElementById('monDtCalGrid');
  const infoEl = document.getElementById('monDtCalInfo');
  if (!titleEl || !gridEl) return;

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  titleEl.textContent = `${months[monCalMonth]} ${monCalYear}`;

  const eventsByDate = {};
  audits.forEach(a => {
    if (!a.expDate) return;
    if (!eventsByDate[a.expDate]) eventsByDate[a.expDate] = [];
    eventsByDate[a.expDate].push({ type: 'audit', label: `Audit: ${a.name}` });
  });
  tasks.forEach(t => {
    if (!t.dueDate || t.status === 'completed') return;
    if (!eventsByDate[t.dueDate]) eventsByDate[t.dueDate] = [];
    eventsByDate[t.dueDate].push({ type: 'task', label: `Task: ${t.title}` });
  });

  const firstDay = new Date(monCalYear, monCalMonth, 1).getDay();
  const daysInMonth = new Date(monCalYear, monCalMonth + 1, 0).getDate();
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;

  let html = '';
  for (let i = 0; i < firstDay; i++) {
    html += `<span class="mon-dt-cal-empty"></span>`;
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${monCalYear}-${pad2(monCalMonth + 1)}-${pad2(d)}`;
    const evs = eventsByDate[dateStr] || [];
    const isToday = dateStr === todayStr;
    const isSel = dateStr === monCalSelectedDate;
    const hasAudit = evs.some(e => e.type === 'audit');
    const hasTask = evs.some(e => e.type === 'task');

    let cls = 'mon-dt-cal-day';
    if (isToday) cls += ' today';
    if (isSel) cls += ' selected';

    const dots = (hasAudit || hasTask)
      ? `<span class="mon-dt-cal-dots">${hasAudit ? '<i class="a"></i>' : ''}${hasTask ? '<i class="t"></i>' : ''}</span>`
      : '';

    html += `<button type="button" class="${cls}" onclick="monDtSelectCalDay('${dateStr}')">${d}${dots}</button>`;
  }

  gridEl.innerHTML = html;

  if (infoEl) {
    const checkDate = monCalSelectedDate || todayStr;
    const evs = eventsByDate[checkDate] || [];
    if (evs.length > 0) {
      infoEl.innerHTML = `<strong>${monFormatShortDate(checkDate)}:</strong> ` + evs.map(e => monEsc(e.label)).join(' • ');
    } else {
      infoEl.textContent = monCalSelectedDate
        ? `No deadline (${monFormatShortDate(monCalSelectedDate)})`
        : 'No deadline today';
    }
  }
}

/* =========================================================
   DESKTOP MODALS (ADD / EDIT TASK OR AUDIT REPORT)
========================================================= */
function closeMonDtModal() {
  const modal = document.getElementById('monDtModal');
  if (modal) modal.classList.remove('open');
}

function openMonDtTaskModal(editId = '') {
  const modal = document.getElementById('monDtModal');
  const titleEl = document.getElementById('monDtModalTitle');
  const bodyEl = document.getElementById('monDtModalBody');
  if (!modal || !titleEl || !bodyEl) return;

  const item = editId ? getMonItems().find(x => x.id === editId) : null;
  titleEl.textContent = item ? 'Edit Task' : 'Add New Task';

  bodyEl.innerHTML = `
    <div class="audit-form-grid">
      <div class="full">
        <label>Task Title *</label>
        <input id="dtTaskTitle" type="text" value="${monEsc(item ? item.title : '')}" placeholder="e.g. Review LOTO Register">
      </div>
      <div>
        <label>Status *</label>
        <select id="dtTaskStatus">
          <option value="wip" ${item && item.status === 'wip' ? 'selected' : ''}>Work in Progress</option>
          <option value="pending" ${!item || item.status === 'pending' ? 'selected' : ''}>Pending Task</option>
          <option value="completed" ${item && item.status === 'completed' ? 'selected' : ''}>Completed</option>
        </select>
      </div>
      <div>
        <label>Priority</label>
        <select id="dtTaskPrio">
          <option value="Normal" ${!item || item.priority === 'Normal' ? 'selected' : ''}>Normal</option>
          <option value="High" ${item && item.priority === 'High' ? 'selected' : ''}>High</option>
          <option value="Urgent" ${item && item.priority === 'Urgent' ? 'selected' : ''}>Urgent</option>
        </select>
      </div>
      <div>
        <label>Location / Panel</label>
        <input id="dtTaskLoc" type="text" value="${monEsc(item ? item.location : '')}" placeholder="e.g. KPL Unit-3">
      </div>
      <div>
        <label>Due Date</label>
        <input id="dtTaskDue" type="date" value="${monEsc(item ? item.dueDate : '')}">
      </div>
      <div class="full">
        <label>Remarks</label>
        <input id="dtTaskRem" type="text" value="${monEsc(item ? item.remarks : '')}" placeholder="Optional note...">
      </div>
    </div>
    <div class="audit-btn-row">
      <button type="button" class="audit-btn-primary" onclick="saveMonDtTaskModal('${editId || ''}')">${item ? '✓ Update Task' : '＋ Save Task'}</button>
      <button type="button" class="audit-btn-sec" onclick="closeMonDtModal()">Cancel</button>
    </div>
  `;
  modal.classList.add('open');
}

function saveMonDtTaskModal(editId) {
  const title = document.getElementById('dtTaskTitle').value.trim();
  const status = document.getElementById('dtTaskStatus').value;
  const priority = document.getElementById('dtTaskPrio').value;
  const location = document.getElementById('dtTaskLoc').value.trim();
  const dueDate = document.getElementById('dtTaskDue').value;
  const remarks = document.getElementById('dtTaskRem').value.trim();

  if (!title) {
    alert('Please enter a Task Title.');
    return;
  }

  const list = getMonItems();
  if (editId) {
    const idx = list.findIndex(x => x.id === editId);
    if (idx !== -1) list[idx] = { ...list[idx], title, status, priority, location, dueDate, remarks, updatedAt: Date.now() };
  } else {
    list.unshift({ id: 'mon_' + Date.now(), title, status, priority, location, dueDate, remarks, createdAt: Date.now() });
  }

  saveMonItems(list);
  closeMonDtModal();
  renderMonDashboard();
}

function openMonDtAuditModal(editId = '') {
  const modal = document.getElementById('monDtModal');
  const titleEl = document.getElementById('monDtModalTitle');
  const bodyEl = document.getElementById('monDtModalBody');
  if (!modal || !titleEl || !bodyEl) return;

  const list = getLinkedAuditList();
  const item = editId ? list.find(x => x.id === editId) : null;
  titleEl.textContent = item ? 'Edit Audit Report' : 'Add Audit Report';

  const freqVal = item ? (item.freq || '1y') : '1y';

  bodyEl.innerHTML = `
    <div class="audit-form-grid">
      <div class="full">
        <label>Name of Report *</label>
        <input id="dtAudName" type="text" value="${monEsc(item ? item.name : '')}" placeholder="e.g. Thermo graphic Test Report">
      </div>
      <div>
        <label>RSC ID / Ref No</label>
        <input id="dtAudRsc" type="text" value="${monEsc(item ? item.rscId : '')}" placeholder="e.g. 25557">
      </div>
      <div>
        <label>Re-Test Frequency *</label>
        <select id="dtAudFreq" onchange="autoCalcMonDtAuditExp()">
          <option value="1y" ${freqVal === '1y' ? 'selected' : ''}>Yearly (1 Year)</option>
          <option value="2y" ${freqVal === '2y' ? 'selected' : ''}>Every 2 Years</option>
          <option value="3y" ${freqVal === '3y' ? 'selected' : ''}>Every 3 Years</option>
          <option value="4y" ${freqVal === '4y' ? 'selected' : ''}>Every 4 Years</option>
          <option value="5y" ${freqVal === '5y' ? 'selected' : ''}>Every 5 Years</option>
          <option value="6m" ${freqVal === '6m' ? 'selected' : ''}>Half-Yearly (6 Months)</option>
          <option value="3m" ${freqVal === '3m' ? 'selected' : ''}>Quarterly (3 Months)</option>
          <option value="1m" ${freqVal === '1m' ? 'selected' : ''}>Monthly (1 Month)</option>
          <option value="custom" ${freqVal === 'custom' ? 'selected' : ''}>Custom Expire Date</option>
        </select>
      </div>
      <div>
        <label>Submission Date *</label>
        <input id="dtAudSub" type="date" value="${monEsc(item ? item.subDate : '')}" onchange="autoCalcMonDtAuditExp()">
      </div>
      <div>
        <label>Expire Date *</label>
        <input id="dtAudExp" type="date" value="${monEsc(item ? item.expDate : '')}">
      </div>
      <div class="full">
        <label>Remarks</label>
        <input id="dtAudRem" type="text" value="${monEsc(item ? item.remarks : '')}" placeholder="Optional note...">
      </div>
    </div>
    <div class="audit-btn-row">
      <button type="button" class="audit-btn-primary" onclick="saveMonDtAuditModal('${editId || ''}')">${item ? '✓ Update Report' : '＋ Save Report'}</button>
      <button type="button" class="audit-btn-sec" onclick="closeMonDtModal()">Cancel</button>
    </div>
  `;
  modal.classList.add('open');
}

function autoCalcMonDtAuditExp() {
  const subVal = document.getElementById('dtAudSub')?.value;
  const freq = document.getElementById('dtAudFreq')?.value;
  const expEl = document.getElementById('dtAudExp');
  if (!subVal || !expEl || freq === 'custom') return;
  const d = monParseDate(subVal);
  if (!d) return;

  if (freq === '1m') d.setMonth(d.getMonth() + 1);
  else if (freq === '3m') d.setMonth(d.getMonth() + 3);
  else if (freq === '6m') d.setMonth(d.getMonth() + 6);
  else if (freq === '1y') d.setFullYear(d.getFullYear() + 1);
  else if (freq === '2y') d.setFullYear(d.getFullYear() + 2);
  else if (freq === '3y') d.setFullYear(d.getFullYear() + 3);
  else if (freq === '4y') d.setFullYear(d.getFullYear() + 4);
  else if (freq === '5y') d.setFullYear(d.getFullYear() + 5);

  d.setDate(d.getDate() - 1);
  expEl.value = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function saveMonDtAuditModal(editId) {
  const name = document.getElementById('dtAudName').value.trim();
  const rscId = document.getElementById('dtAudRsc').value.trim();
  const freq = document.getElementById('dtAudFreq').value;
  const subDate = document.getElementById('dtAudSub').value;
  const expDate = document.getElementById('dtAudExp').value;
  const remarks = document.getElementById('dtAudRem').value.trim();

  if (!name || !subDate || !expDate) {
    alert('Please enter Report Name, Submission Date, and Expire Date.');
    return;
  }

  const list = getLinkedAuditList();
  if (editId) {
    const idx = list.findIndex(x => x.id === editId);
    if (idx !== -1) list[idx] = { ...list[idx], name, rscId, freq, subDate, expDate, remarks };
  } else {
    list.push({ id: 'rep_' + Date.now(), name, rscId, freq, subDate, expDate, remarks });
  }

  if (typeof saveAuditReportsToStorage === 'function') saveAuditReportsToStorage(list);
  else localStorage.setItem('eeegpt_audit_reports_v1', JSON.stringify(list));

  if (typeof syncAuditToFirebase === 'function') syncAuditToFirebase();
  if (typeof renderAuditReports === 'function') renderAuditReports();
  if (typeof updateAuditBadges === 'function') updateAuditBadges(false);

  closeMonDtModal();
  renderMonDashboard();
}

function monDtDeleteAudit(id) {
  if (!confirm('Are you sure you want to delete this audit report?')) return;
  const list = getLinkedAuditList().filter(r => r.id !== id);
  if (typeof saveAuditReportsToStorage === 'function') saveAuditReportsToStorage(list);
  else localStorage.setItem('eeegpt_audit_reports_v1', JSON.stringify(list));

  if (typeof syncAuditToFirebase === 'function') syncAuditToFirebase();
  if (typeof renderAuditReports === 'function') renderAuditReports();
  if (typeof updateAuditBadges === 'function') updateAuditBadges(false);
  renderMonDashboard();
}

/* =========================================================
   EXPORT PDF & CSV
========================================================= */
function monExportPDF() {
  const dateEl = document.getElementById('monPrintDate');
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleDateString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  }
  window.print();
}

function monExportCSV() {
  const list = getMonItems();
  if (list.length === 0) {
    alert('No monitoring items to export.');
    return;
  }
  const headers = ['Title', 'Location / Panel', 'Category', 'Priority', 'Due Date', 'Remarks'];
  const rows = list.map(r => [
    `"${(r.title || '').replace(/"/g, '""')}"`,
    `"${(r.location || '').replace(/"/g, '""')}"`,
    `"${r.status}"`,
    `"${r.priority || 'Normal'}"`,
    `"${r.dueDate || ''}"`,
    `"${(r.remarks || '').replace(/"/g, '""')}"`
  ].join(','));

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `EEEGPT_Monitoring_Report_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

window.addEventListener('load', updateMonHomeBadge);