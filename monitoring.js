/* =========================================================
   EEEGPT MONITORING SYSTEM (monitoring.js)
========================================================= */
const MON_STORAGE_KEY = 'eeegpt_monitoring_items_v1';

let monActiveFilter = 'all_tasks'; // 'all_tasks' | 'wip' | 'pending' | 'completed' | 'all_items'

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

function renderMonDayLeftBadge(dueStr, status) {
  if (status === 'completed') return '<span class="mon-day-done">Done</span>';
  const days = getMonDayLeft(dueStr);
  if (days === null) return '—';
  if (days < 0) return `<span class="mon-day-red">${days}d (Overdue)</span>`;
  if (days === 0) return '<span class="mon-day-yellow">0d (Today)</span>';
  if (days <= 3) return `<span class="mon-day-yellow">${days}d left</span>`;
  return `<span class="mon-day-green">${days}d left</span>`;
}
function getLinkedAuditSummary() {
  try {
    const list = (typeof getAuditReports === 'function')
      ? getAuditReports()
      : JSON.parse(localStorage.getItem('eeegpt_audit_reports_v1') || '[]');

    if (!Array.isArray(list)) return { total: 0, valid: 0, due: 0, expired: 0 };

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
  } catch (e) {
    return { total: 0, valid: 0, due: 0, expired: 0 };
  }
}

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
  if (body.classList.contains('hidden')) {
    openMonForm();
  } else {
    closeMonForm();
  }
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

  renderMonDashboard();
  if (pushHist) {
    history.pushState({ page: 'monitoring' }, '', '#monitoring');
  }
  if (typeof window.renderCloudAuthBars === 'function') window.renderCloudAuthBars();
}

function backFromMonitoring() {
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
  if (sel) sel.value = filterType;
  renderMonDashboard();
}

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
  const item = getMonItems().find(x => x.id === id);
  if (!item) return;

  openMonForm();

  document.getElementById('monEditId').value = item.id;
  document.getElementById('monTitle').value = item.title;
  document.getElementById('monLocation').value = item.location || '';
  document.getElementById('monStatus').value = item.status === 'pending' ? 'pending' : 'wip';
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

    if (search) {
      const hay = `${item.title} ${item.location} ${item.remarks} ${item.priority}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  const labelMap = {
    all_tasks: 'All Active Tasks (WIP + Pending)',
    wip: 'Work in Progress',
    pending: 'Pending Tasks',
    completed: 'Completed Items',
    all_items: 'All Monitoring Records'
  };
  const titleEl = document.getElementById('monListTitle');
  if (titleEl) titleEl.textContent = `${labelMap[monActiveFilter] || 'Records'} (${filtered.length})`;

  const tbody = document.getElementById('monTableBody');
  if (!tbody) return;

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--m); padding:20px;">No tasks added yet. Tap "＋ ADD TASK / AUDIT / TESTING" above to add one.</td></tr>`;
    return;
  }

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
      <td class="mon-row-act">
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