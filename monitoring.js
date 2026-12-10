/* =========================================================
   EEEGPT MONITORING SYSTEM (monitoring.js)
========================================================= */
const MON_STORAGE_KEY = 'eeegpt_monitoring_items_v1';

let monActiveFilter = 'all_tasks'; // 'audit_testing' | 'all_tasks' | 'wip' | 'pending' | 'completed'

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
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function showMonitoring(pushHist = true) {
  if (typeof hideAllPages === 'function') hideAllPages();
  const page = document.getElementById('monitoringPage');
  if (page) page.classList.add('on');

  const dateEl = document.getElementById('monPrintDate');
  if (dateEl) dateEl.textContent = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  renderMonDashboard();
  if (pushHist) {
    history.pushState({ page: 'monitoring' }, '', '#monitoring');
  }
}

function backFromMonitoring() {
  if (typeof home === 'function') home();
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

  document.getElementById('monEditId').value = item.id;
  document.getElementById('monTitle').value = item.title;
  document.getElementById('monLocation').value = item.location || '';
  document.getElementById('monStatus').value = item.status || 'pending';
  document.getElementById('monPriority').value = item.priority || 'Normal';
  document.getElementById('monDueDate').value = item.dueDate || '';
  document.getElementById('monRemarks').value = item.remarks || '';

  document.getElementById('monFormTitle').textContent = 'EDIT MONITORING ENTRY';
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

  document.getElementById('monFormTitle').textContent = 'ADD TASK / AUDIT / TESTING';
  document.getElementById('monSaveBtn').textContent = '＋ Save Entry';
  document.getElementById('monCancelBtn').style.display = 'none';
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

function monLoadSampleData() {
  const sample = [
    ...Array.from({ length: 6 }, (_, i) => ({
      id: 'mon_s_aud_' + i,
      title: ['Earth Pit Resistance Test', 'IR Test — Main LT Cable', 'Thermography Inspection', 'RSC Electrical Audit Report', 'LPS Continuity Check', 'Breaker Calibration Test'][i],
      location: ['Substation Zone', 'MDB-01', 'Utility Floor', 'Building A', 'Roof Top', 'HT Room'][i],
      status: 'audit_testing',
      priority: i < 2 ? 'High' : 'Normal',
      dueDate: '2026-12-20',
      remarks: 'Testing & documentation',
      createdAt: Date.now() - i * 1000
    })),
    ...Array.from({ length: 7 }, (_, i) => ({
      id: 'mon_s_wip_' + i,
      title: ['MDB Busbar Dressing', 'MCCB Replacement 250A', 'PFI Capacitor Step Repair', 'Cable Tray Earthing', 'DB-04 Load Balancing', 'Emergency Light Wiring', 'VFD Panel Cooling Fan'][i],
      location: ['Floor 1', 'Sewing Line 2', 'PFI Room', 'Corridor B', 'Floor 3', 'Staircase', 'Boiler Room'][i],
      status: 'wip',
      priority: i === 0 ? 'Urgent' : 'Normal',
      dueDate: '2026-12-18',
      remarks: 'Work ongoing',
      createdAt: Date.now() - (10 + i) * 1000
    })),
    ...Array.from({ length: 5 }, (_, i) => ({
      id: 'mon_s_pen_' + i,
      title: ['Sub-DB Labelling Update', 'SDB-02 RCCB Installation', 'Generator Fuel Sensor Check', 'Surge Arrester Inspection', 'Panel Single Line Diagram'][i],
      location: ['Finishing', 'Office Block', 'Gen Room', 'Main Incomer', 'Control Room'][i],
      status: 'pending',
      priority: 'Normal',
      dueDate: '2026-12-25',
      remarks: 'Scheduled',
      createdAt: Date.now() - (20 + i) * 1000
    }))
  ];
  saveMonItems(sample);
  renderMonDashboard();
}

function updateMonHomeBadge() {
  const list = getMonItems();
  const activeCount = list.filter(x => x.status !== 'completed').length;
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

  const auditCount = list.filter(x => x.status === 'audit_testing').length;
  const wipCount = list.filter(x => x.status === 'wip').length;
  const pendingCount = list.filter(x => x.status === 'pending').length;
  const totalTasks = wipCount + pendingCount;

  // স্কেচ অনুযায়ী ৪টি কার্ডের কাউন্ট আপডেট
  const elAud = document.getElementById('monCountAudit');
  const elTasks = document.getElementById('monCountTasks');
  const elWip = document.getElementById('monCountWip');
  const elPen = document.getElementById('monCountPending');

  if (elAud) elAud.textContent = pad2(auditCount);
  if (elTasks) elTasks.textContent = pad2(totalTasks);
  if (elWip) elWip.textContent = pad2(wipCount);
  if (elPen) elPen.textContent = pad2(pendingCount);

  // অ্যাক্টিভ কার্ড হাইলাইট
  const cardMap = {
    audit_testing: 'monCardAudit',
    all_tasks: 'monCardTasks',
    wip: 'monCardWip',
    pending: 'monCardPending'
  };
  Object.keys(cardMap).forEach(k => {
    const c = document.getElementById(cardMap[k]);
    if (c) c.classList.toggle('active', monActiveFilter === k);
  });

  // ফিল্টার ও সার্চ অনুযায়ী লিস্ট
  const search = (document.getElementById('monSearchInput')?.value || '').trim().toLowerCase();
  const filtered = list.filter(item => {
    if (monActiveFilter === 'audit_testing' && item.status !== 'audit_testing') return false;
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
    audit_testing: 'Audit Report / Testing',
    all_tasks: 'All Active Tasks (WIP + Pending)',
    wip: 'Work in Progress',
    pending: 'Pending Tasks',
    completed: 'Completed Items',
    all_items: 'All Monitoring Records'
  };
  const titleEl = document.getElementById('monListTitle');
  if (titleEl) titleEl.textContent = `${labelMap[monActiveFilter] || 'Records'} (${filtered.length})`;

  const tbody = document.getElementById('monTableBody');
  const emptyWrap = document.getElementById('monEmptyDemoWrap');
  if (!tbody) return;

  if (emptyWrap) emptyWrap.style.display = list.length === 0 ? 'block' : 'none';

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--m); padding:20px;">No items in this view.</td></tr>`;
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
      <td>${item.dueDate ? monEsc(item.dueDate) : '—'}</td>
      <td class="mon-row-act">
        <select onchange="monChangeStatus('${item.id}', this.value)" style="height:28px; width:auto; font-size:11px; padding:0 4px;">
          <option value="wip" ${item.status === 'wip' ? 'selected' : ''}>WIP</option>
          <option value="pending" ${item.status === 'pending' ? 'selected' : ''}>Pending</option>
          <option value="audit_testing" ${item.status === 'audit_testing' ? 'selected' : ''}>Audit/Test</option>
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
  if (dateEl) dateEl.textContent = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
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