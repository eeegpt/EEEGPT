/* =========================================================
   EEEGPT MONITORING SYSTEM (monitoring.js - Mobile + Desktop)
   Includes: Stage 0 + Stage 1 (Activity Log) + Stage 2 (Multi-Unit)
========================================================= */
const MON_STORAGE_KEY = 'eeegpt_monitoring_items_v1';
const MON_CUSTOM_NAME_KEY = 'eeegpt_mon_custom_name_v1';
const MON_UNITS_KEY = 'eeegpt_mon_units_v1';
const MON_ACTIVE_UNIT_KEY = 'eeegpt_mon_active_unit_v1';

const DEFAULT_MON_UNITS = ['KPL Unit-1', 'KPL Unit-2', 'KPL Unit-3', 'KPL Unit-4'];

let monActiveFilter = 'all_tasks'; // 'all_tasks' | 'wip' | 'pending' | 'on_hold' | 'overdue' | 'completed' | 'all_items'
let monUserViewOverride = null;    // null = auto, 'desktop', 'mobile'
let monCalYear = new Date().getFullYear();
let monCalMonth = new Date().getMonth();
let monCalSelectedDate = '';
let monClockTimer = null;

function monEsc(str) {
  return String(str || '').replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

/* =========================================================
   STAGE 2 (FEATURE 06): MULTI-UNIT ENGINE
========================================================= */
function getMonUnits() {
  try {
    const raw = localStorage.getItem(MON_UNITS_KEY);
    const list = raw ? JSON.parse(raw) : null;
    if (Array.isArray(list) && list.length > 0) return list;
  } catch (e) {}
  return DEFAULT_MON_UNITS.slice();
}

function saveMonUnits(list) {
  const clean = Array.isArray(list) ? list.map(u => String(u || '').trim()).filter(Boolean) : DEFAULT_MON_UNITS.slice();
  localStorage.setItem(MON_UNITS_KEY, JSON.stringify(clean.length ? clean : DEFAULT_MON_UNITS.slice()));
}

function getMonActiveUnit() {
  const saved = localStorage.getItem(MON_ACTIVE_UNIT_KEY) || 'ALL';
  if (saved === 'ALL') return 'ALL';
  return getMonUnits().includes(saved) ? saved : 'ALL';
}

function setMonActiveUnit(unitVal) {
  const val = unitVal || 'ALL';
  localStorage.setItem(MON_ACTIVE_UNIT_KEY, val);
  syncMonUnitDropdowns();
  renderMonDashboard();
  const advModal = document.getElementById('monAdvCalModal');
  if (advModal && advModal.classList.contains('open')) {
    renderMonAdvCalendar();
  }
}

function renderMonUnitOptions(selectedUnit = '', includeEmpty = true) {
  const units = getMonUnits();
  const sel = String(selectedUnit || '').trim();
  let html = includeEmpty ? `<option value="">— Select Unit —</option>` : '';
  html += units.map(u => `<option value="${monEsc(u)}" ${u === sel ? 'selected' : ''}>${monEsc(u)}</option>`).join('');
  if (sel && !units.includes(sel)) {
    html += `<option value="${monEsc(sel)}" selected>${monEsc(sel)}</option>`;
  }
  return html;
}

function detectSmartUnitFromText(text) {
  const txt = String(text || '').trim();
  if (!txt) return '';
  const units = getMonUnits();

  // ১) আগে পুরো ইউনিটের নাম ম্যাচ করে কিনা দেখি (যেমন "KPL Unit-1")
  const lowTxt = txt.toLowerCase();
  for (const u of units) {
    const uLow = u.toLowerCase();
    const esc = uLow.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`(?:^|[^a-z0-9])${esc}(?![a-z0-9])`, 'i').test(lowTxt)) {
      return u;
    }
  }

  // ২) না পেলে সংক্ষিপ্ত নাম যেমন "Unit-1", "Unit 1", "U-1", "KPL-1" খুঁজি
  for (const u of units) {
    const numMatch = u.match(/(\d+)\s*$/);
    if (numMatch) {
      const num = numMatch[1];
      const rx = new RegExp(`(?:^|[^a-z0-9])(?:kpl[\\s\\-_]*unit|unit|kpl|u)[\\s\\-_]*0*${num}(?![0-9])`, 'i');
      if (rx.test(txt)) return u;
    }
  }
  return '';
}

function getRecordUnit(rec, type = 'task') {
  if (!rec) return '';
  if (rec.unit && String(rec.unit).trim()) return String(rec.unit).trim();
  const combined = [rec.location, rec.title, rec.name, rec.description, rec.remarks].filter(Boolean).join(' ');
  return detectSmartUnitFromText(combined);
}

function recordMatchesUnit(rec, type, targetUnit) {
  if (!targetUnit || targetUnit === 'ALL') return true;
  const u = getRecordUnit(rec, type);
  if (u.toLowerCase() === targetUnit.toLowerCase()) return true;
  return false;
}

function syncMonUnitDropdowns() {
  const active = getMonActiveUnit();
  const units = getMonUnits();
  const filterOptionsHtml = `
    <option value="ALL" ${active === 'ALL' ? 'selected' : ''}>All Units</option>
    ${units.map(u => `<option value="${monEsc(u)}" ${active === u ? 'selected' : ''}>${monEsc(u)}</option>`).join('')}
  `;

  ['monDtUnitSelect', 'monMobUnitSelect', 'monAdvCalUnitSelect'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = filterOptionsHtml;
    el.value = active;
  });

  const monUnitSel = document.getElementById('monUnit');
  if (monUnitSel && !document.getElementById('monEditId')?.value) {
    const def = active !== 'ALL' ? active : '';
    monUnitSel.innerHTML = renderMonUnitOptions(monUnitSel.value || def, true);
  }
}

window.getMonUnits = getMonUnits;
window.getMonActiveUnit = getMonActiveUnit;
window.setMonActiveUnit = setMonActiveUnit;
window.renderMonUnitOptions = renderMonUnitOptions;

function openMonUnitsManager(returnTo = '', returnEditId = '') {
  const modal = document.getElementById('monDtModal');
  const titleEl = document.getElementById('monDtModalTitle');
  const bodyEl = document.getElementById('monDtModalBody');
  if (!modal || !titleEl || !bodyEl) return;

  const units = getMonUnits();
  titleEl.textContent = '🏭 Manage Factory Units';

  bodyEl.innerHTML = `
    <p style="font-size:12px; color:var(--m); margin:0 0 10px;">
      Add new factory units or rename existing units. Renaming updates linked Reports, Tasks, and Schedules automatically.
    </p>
    <div style="display:flex; gap:6px; margin-bottom:12px;">
      <input id="newUnitNameInput" type="text" placeholder="e.g. KPL Unit-5 / Utility Block" style="height:38px; flex:1;">
      <button type="button" class="audit-btn-primary" style="flex:0 0 auto; height:38px; padding:0 14px;" onclick="addMonUnit('${monEsc(returnTo)}', '${monEsc(returnEditId)}')">＋ Add</button>
    </div>
    <div class="mon-cat-mgr-list">
      ${units.map((u, i) => `
        <div class="mon-cat-mgr-row">
          <input id="unitRename_${i}" type="text" value="${monEsc(u)}" style="height:36px; flex:1; font-size:13px;">
          <button type="button" class="mon-dt-btn blue" style="height:36px;" onclick="renameMonUnit('${monEsc(u)}', 'unitRename_${i}', '${monEsc(returnTo)}', '${monEsc(returnEditId)}')">✓ Rename</button>
          ${units.length > 1 ? `<button type="button" class="mon-dt-btn sec" style="height:36px; color:#dc2626;" onclick="deleteMonUnit('${monEsc(u)}', '${monEsc(returnTo)}', '${monEsc(returnEditId)}')">🗑️</button>` : ''}
        </div>
      `).join('')}
    </div>
    <div class="audit-btn-row" style="margin-top:12px;">
      <button type="button" class="audit-btn-sec" onclick="returnFromMonUnitManager('${monEsc(returnTo)}', '${monEsc(returnEditId)}')">← Done / Back</button>
    </div>
  `;
  modal.classList.add('open');
}

function returnFromMonUnitManager(returnTo, returnEditId) {
  if (returnTo === 'audit') openMonDtAuditModal(returnEditId);
  else if (returnTo === 'schedule') openMonScheduleModal(returnEditId);
  else if (returnTo === 'task') openMonDtTaskModal(returnEditId);
  else closeMonDtModal();
}

function addMonUnit(returnTo = '', returnEditId = '') {
  const val = (document.getElementById('newUnitNameInput')?.value || '').trim();
  if (!val) { alert('Please enter a Unit name.'); return; }
  const units = getMonUnits();
  if (units.some(u => u.toLowerCase() === val.toLowerCase())) {
    alert('This unit already exists.');
    return;
  }
  units.push(val);
  saveMonUnits(units);
  if (typeof logMonActivity === 'function') {
    logMonActivity({ actionType: 'system', actionLabel: 'Unit Added', recordType: 'system', recordTitle: val });
  }
  syncMonUnitDropdowns();
  renderMonDashboard();
  openMonUnitsManager(returnTo, returnEditId);
}

function renameMonUnit(oldName, inputId, returnTo = '', returnEditId = '') {
  const newName = (document.getElementById(inputId)?.value || '').trim();
  if (!newName) { alert('Unit name cannot be empty.'); return; }
  if (newName === oldName) return;

  const units = getMonUnits();
  const idx = units.indexOf(oldName);
  if (idx === -1) return;
  if (units.some(u => u.toLowerCase() === newName.toLowerCase() && u !== oldName)) {
    alert('Another unit already has this name.');
    return;
  }

  units[idx] = newName;
  saveMonUnits(units);

  // Propagate rename across Audit Reports, Tasks, Schedules, and Active Unit
  const audits = getLinkedAuditList();
  let audChanged = false;
  audits.forEach(a => {
    if (String(a.unit || '').trim() === oldName) { a.unit = newName; audChanged = true; }
  });
  if (audChanged) {
    if (typeof saveAuditReportsToStorage === 'function') saveAuditReportsToStorage(audits);
    else localStorage.setItem('eeegpt_audit_reports_v1', JSON.stringify(audits));
  }

  const tasks = getMonItems();
  let tChanged = false;
  tasks.forEach(t => {
    if (String(t.unit || '').trim() === oldName) { t.unit = newName; tChanged = true; }
  });
  if (tChanged) saveMonItems(tasks);

  const scheds = getMonSchedules();
  let sChanged = false;
  scheds.forEach(s => {
    if (String(s.unit || '').trim() === oldName) { s.unit = newName; sChanged = true; }
  });
  if (sChanged) saveMonSchedules(scheds);

  if (getMonActiveUnit() === oldName) {
    localStorage.setItem(MON_ACTIVE_UNIT_KEY, newName);
  }

  if (typeof logMonActivity === 'function') {
    logMonActivity({ actionType: 'system', actionLabel: 'Unit Renamed', recordType: 'system', recordTitle: newName, prevValue: oldName, newValue: newName });
  }

  if (typeof renderAuditReports === 'function') renderAuditReports();
  syncMonUnitDropdowns();
  renderMonDashboard();
  openMonUnitsManager(returnTo, returnEditId);
}

function deleteMonUnit(unitName, returnTo = '', returnEditId = '') {
  if (!confirm(`Remove "${unitName}" from the unit list? Existing records will remain intact.`)) return;
  const next = getMonUnits().filter(u => u !== unitName);
  if (next.length === 0) return;
  saveMonUnits(next);
  if (getMonActiveUnit() === unitName) {
    localStorage.setItem(MON_ACTIVE_UNIT_KEY, 'ALL');
  }
  syncMonUnitDropdowns();
  renderMonDashboard();
  openMonUnitsManager(returnTo, returnEditId);
}

function computeUnitWiseStats(allTasks, allAudits) {
  const units = getMonUnits();
  const rows = [];

  rows.push({
    key: 'ALL',
    label: 'All Units',
    metrics: computeMonitoringMetrics(allTasks, allAudits)
  });

  units.forEach(u => {
    const uTasks = allTasks.filter(t => recordMatchesUnit(t, 'task', u));
    const uAudits = allAudits.filter(a => recordMatchesUnit(a, 'audit', u));
    rows.push({
      key: u,
      label: u,
      metrics: computeMonitoringMetrics(uTasks, uAudits)
    });
  });

  return rows;
}

function renderMonDtUnitsStrip(allTasks, allAudits) {
  const strip = document.getElementById('monDtUnitsStrip');
  if (!strip) return;

  const active = getMonActiveUnit();
  const rows = computeUnitWiseStats(allTasks, allAudits);

  strip.innerHTML = rows.map(row => {
    const m = row.metrics;
    const pct = m.audit.compliancePct;
    const badgeCls = m.audit.expired > 0 ? 'bad' : (m.audit.due > 0 ? 'warn' : '');
    const isSel = active === row.key;

    return `
      <button type="button" class="mon-unit-pill-card ${isSel ? 'active' : ''}" onclick="setMonActiveUnit('${monEsc(row.key)}')">
        <div class="mon-unit-pill-top">
          <strong>${row.key === 'ALL' ? '🌐 ' : '🏭 '}${monEsc(row.label)}</strong>
          <span class="mon-unit-comp-badge ${badgeCls}">${pct}%</span>
        </div>
        <div class="mon-unit-pill-stats">
          <span>📋 ${m.audit.total} (⚠️${m.audit.expired})</span>
          <span>📌 ${m.task.active} (🚨${m.task.overdue})</span>
        </div>
      </button>
    `;
  }).join('') + `
    <button type="button" class="mon-unit-overview-btn" onclick="openMonUnitsOverviewModal()">
      <span>📊</span>
      <span>Compare All</span>
    </button>
    <div class="mon-unit-zoom-box mon-print-hide" title="Adjust Units Text Zoom">
      <small>Units Zoom</small>
      <div class="mon-zoom-pill">
        <button type="button" onclick="adjustMonBoxZoom('units_strip', -0.05)" title="Zoom Out">A−</button>
        <span id="monZoomLbl_units_strip" onclick="resetMonBoxZoom('units_strip')" title="Click to Reset 100%">100%</span>
        <button type="button" onclick="adjustMonBoxZoom('units_strip', 0.05)" title="Zoom In">A+</button>
      </div>
    </div>
  `;
}

function openMonUnitsOverviewModal() {
  const modal = document.getElementById('monDtModal');
  const titleEl = document.getElementById('monDtModalTitle');
  const bodyEl = document.getElementById('monDtModalBody');
  if (!modal || !titleEl || !bodyEl) return;

  const allTasks = getMonItems();
  const allAudits = getLinkedAuditList();
  const rows = computeUnitWiseStats(allTasks, allAudits);
  const active = getMonActiveUnit();
  const missingCount = allTasks.filter(t => !String(t.unit || '').trim()).length +
    allAudits.filter(a => !String(a.unit || '').trim()).length;

  titleEl.textContent = '🏭 All Units Overview & Performance';
  bodyEl.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
      <span style="font-size:12px; color:var(--m);">Click any unit row to filter the entire dashboard by that unit.</span>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        ${missingCount > 0 ? `<button type="button" class="mon-dt-btn green" onclick="openMonLegacyUnitAssigner()">🏷️ Assign Old (${missingCount})</button>` : ''}
        <button type="button" class="mon-dt-btn sec" onclick="exportMonUnitsOverviewCSV()">📥 Export CSV</button>
        <button type="button" class="mon-dt-btn blue" onclick="openMonUnitsManager()">⚙️ Manage Units</button>
      </div>
    </div>

    <div class="mon-dt-table-wrap">
      <table class="mon-dt-table">
        <thead>
          <tr>
            <th style="text-align:left;">Unit</th>
            <th>Reports</th>
            <th>Valid</th>
            <th>Due</th>
            <th>Expired</th>
            <th>Compliance</th>
            <th>Active Tasks</th>
            <th>Overdue</th>
            <th>Done %</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map(r => {
            const m = r.metrics;
            const isSel = active === r.key;
            return `
              <tr style="cursor:pointer; ${isSel ? 'background:#eff6ff;' : ''}" onclick="setMonActiveUnit('${monEsc(r.key)}'); closeMonDtModal();">
                <td style="text-align:left; font-weight:800;">${r.key === 'ALL' ? '🌐 ' : '🏭 '}${monEsc(r.label)} ${isSel ? '✓' : ''}</td>
                <td>${m.audit.total}</td>
                <td style="color:#059669; font-weight:700;">${m.audit.valid}</td>
                <td style="color:#d97706; font-weight:700;">${m.audit.due}</td>
                <td style="color:#dc2626; font-weight:700;">${m.audit.expired}</td>
                <td><strong>${m.audit.compliancePct}%</strong></td>
                <td>${m.task.active}</td>
                <td style="color:#dc2626; font-weight:700;">${m.task.overdue}</td>
                <td>${m.task.donePct}%</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
    <div class="audit-btn-row" style="margin-top:12px;">
      <button type="button" class="audit-btn-sec" onclick="closeMonDtModal()">Close</button>
    </div>
  `;
  modal.classList.add('open');
}

function openMonLegacyUnitAssigner() {
  const modal = document.getElementById('monDtModal');
  const titleEl = document.getElementById('monDtModalTitle');
  const bodyEl = document.getElementById('monDtModalBody');
  if (!modal || !titleEl || !bodyEl) return;

  const tasks = getMonItems().filter(t => !String(t.unit || '').trim());
  const audits = getLinkedAuditList().filter(a => !String(a.unit || '').trim());

  titleEl.textContent = '🏷️ Assign Units to Old Tasks & Reports';

  if (tasks.length === 0 && audits.length === 0) {
    bodyEl.innerHTML = `
      <div style="text-align:center; padding:20px; color:var(--m);">
        ✅ All tasks and audit reports already have a Unit assigned!
      </div>
      <div class="audit-btn-row">
        <button type="button" class="audit-btn-sec" onclick="openMonUnitsOverviewModal()">← Back</button>
      </div>
    `;
    modal.classList.add('open');
    return;
  }

  bodyEl.innerHTML = `
    <p style="font-size:12px; color:var(--m); margin:0 0 10px;">
      নিচে আপনার পুরোনো Task ও Report গুলো দেওয়া হলো (যেগুলোর নামের ভেতর Unit পাওয়া গেছে সেগুলো অটো-সিলেক্ট করা আছে)। ইউনিট বেছে নিয়ে <strong>Save All Units</strong> চাপুন:
    </p>
    <div style="max-height:55vh; overflow-y:auto; display:flex; flex-direction:column; gap:7px;">
      ${audits.map(a => {
        const guess = getRecordUnit(a, 'audit');
        return `
          <div class="mon-cat-mgr-row" style="background:#f8fafc; padding:7px 9px; border-radius:8px; border:1px solid #e2e8f0;">
            <div style="flex:1; min-width:0;">
              <div style="font-size:10px; font-weight:800; color:#d97706;">📋 AUDIT REPORT</div>
              <strong style="font-size:12.5px; display:block;">${monEsc(a.name)}</strong>
            </div>
            <select class="legacy-unit-sel" data-kind="audit" data-id="${monEsc(a.id)}" style="width:140px; height:34px; font-size:12px;">
              ${renderMonUnitOptions(guess, true)}
            </select>
          </div>
        `;
      }).join('')}
      ${tasks.map(t => {
        const guess = getRecordUnit(t, 'task');
        return `
          <div class="mon-cat-mgr-row" style="background:#f8fafc; padding:7px 9px; border-radius:8px; border:1px solid #e2e8f0;">
            <div style="flex:1; min-width:0;">
              <div style="font-size:10px; font-weight:800; color:#2563eb;">📌 TASK</div>
              <strong style="font-size:12.5px; display:block;">${monEsc(t.title)}</strong>
              ${t.location ? `<small style="font-size:10.5px; color:#64748b;">📍 ${monEsc(t.location)}</small>` : ''}
            </div>
            <select class="legacy-unit-sel" data-kind="task" data-id="${monEsc(t.id)}" style="width:140px; height:34px; font-size:12px;">
              ${renderMonUnitOptions(guess, true)}
            </select>
          </div>
        `;
      }).join('')}
    </div>
    <div class="audit-btn-row" style="margin-top:12px;">
      <button type="button" class="audit-btn-primary" onclick="saveMonLegacyUnitAssignments()">✓ Save All Units</button>
      <button type="button" class="audit-btn-sec" onclick="openMonUnitsOverviewModal()">← Back</button>
    </div>
  `;
  modal.classList.add('open');
}

function saveMonLegacyUnitAssignments() {
  const sels = document.querySelectorAll('.legacy-unit-sel');
  const taskMap = {};
  const auditMap = {};

  sels.forEach(sel => {
    const val = (sel.value || '').trim();
    if (!val) return;
    if (sel.dataset.kind === 'task') taskMap[sel.dataset.id] = val;
    else if (sel.dataset.kind === 'audit') auditMap[sel.dataset.id] = val;
  });

  let updatedCount = 0;
  if (Object.keys(taskMap).length > 0) {
    const tasks = getMonItems();
    tasks.forEach(t => {
      if (taskMap[t.id]) {
        t.unit = taskMap[t.id];
        updatedCount++;
      }
    });
    saveMonItems(tasks);
  }

  if (Object.keys(auditMap).length > 0) {
    const audits = getLinkedAuditList();
    audits.forEach(a => {
      if (auditMap[a.id]) {
        a.unit = auditMap[a.id];
        updatedCount++;
      }
    });
    if (typeof saveAuditReportsToStorage === 'function') saveAuditReportsToStorage(audits);
    else localStorage.setItem('eeegpt_audit_reports_v1', JSON.stringify(audits));
    if (typeof syncAuditToFirebase === 'function') syncAuditToFirebase();
    if (typeof renderAuditReports === 'function') renderAuditReports();
  }

  if (updatedCount > 0 && typeof logMonActivity === 'function') {
    logMonActivity({ actionType: 'system', actionLabel: 'Bulk Unit Assigned', recordType: 'system', recordTitle: `${updatedCount} old record(s) assigned to units` });
  }

  renderMonDashboard();
  openMonUnitsOverviewModal();
}

function exportMonUnitsOverviewCSV() {
  const rows = computeUnitWiseStats(getMonItems(), getLinkedAuditList());
  const headers = ['Unit', 'Total Reports', 'Valid', 'Due Soon', 'Expired', 'Compliance %', 'Active Tasks', 'WIP', 'Pending', 'On Hold', 'Overdue Tasks', 'Completed Tasks', 'Task Done %'];
  const csvRows = rows.map(r => {
    const m = r.metrics;
    return [
      `"${r.label.replace(/"/g, '""')}"`,
      m.audit.total, m.audit.valid, m.audit.due, m.audit.expired, m.audit.compliancePct,
      m.task.active, m.task.wip, m.task.pending, m.task.onHold, m.task.overdue, m.task.completed, m.task.donePct
    ].join(',');
  });
  const csv = [headers.join(','), ...csvRows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `EEEGPT_Unit_Overview_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/* =========================================================
   CORE DATA HELPERS
========================================================= */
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
  if (da !== db) return da - db;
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
   MOBILE FORM & NAVIGATION CONTROLS
========================================================= */
function openMonForm() {
  const body = document.getElementById('monFormBody');
  const btn = document.getElementById('monFormToggleBtn');
  const chev = document.getElementById('monFormChevron');
  const catSel = document.getElementById('monCategory');
  const unitSel = document.getElementById('monUnit');
  const isEditing = Boolean(document.getElementById('monEditId')?.value);

  if (catSel && typeof renderMonCategoryOptions === 'function' && !isEditing) {
    catSel.innerHTML = renderMonCategoryOptions(catSel.value || 'testing');
  }
  if (unitSel && !isEditing) {
    const active = getMonActiveUnit();
    const def = (active !== 'ALL' && active !== '__UNASSIGNED__') ? active : '';
    unitSel.innerHTML = renderMonUnitOptions(unitSel.value || def, true);
  }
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
  if (sel) sel.value = filterType;
  const dtSel = document.getElementById('monDtTaskFilter');
  if (dtSel) dtSel.value = filterType;
  renderMonDashboard();
}

/* =========================================================
   TASK CRUD
========================================================= */
function monSaveEntry() {
  const title = (document.getElementById('monTitle')?.value || '').trim();
  const description = (document.getElementById('monDescription')?.value || '').trim();
  const unit = (document.getElementById('monUnit')?.value || '').trim();
  const location = (document.getElementById('monLocation')?.value || '').trim();
  const category = document.getElementById('monCategory')?.value || 'maintenance';
  const assignedTo = (document.getElementById('monAssignedTo')?.value || '').trim();
  const status = document.getElementById('monStatus')?.value || 'wip';
  const priority = document.getElementById('monPriority')?.value || 'Normal';
  const startDate = document.getElementById('monStartDate')?.value || '';
  const dueDate = document.getElementById('monDueDate')?.value || '';
  let progress = Math.max(0, Math.min(100, Number(document.getElementById('monProgress')?.value) || 0));
  if (status === 'completed') progress = 100;
  const remarks = (document.getElementById('monRemarks')?.value || '').trim();
  const editId = document.getElementById('monEditId')?.value || '';

  if (!title) {
    alert('Please enter a Task or Audit/Testing Title.');
    return;
  }

  const list = getMonItems();
  const actor = getMonDisplayName();

  if (editId) {
    const idx = list.findIndex(x => x.id === editId);
    if (idx !== -1) {
      const prev = list[idx];
      const history = Array.isArray(prev.history) ? [...prev.history] : [];
      history.unshift({
        id: 'th_' + Date.now(),
        date: Date.now(),
        by: actor,
        action: prev.status !== status ? `Status: ${prev.status} → ${status}` : 'Task Updated',
        progress
      });
      list[idx] = {
        ...prev,
        title, description, unit, location, category, assignedTo,
        status, priority, startDate, dueDate, progress, remarks,
        history, updatedAt: Date.now()
      };

      if (typeof logMonActivity === 'function') {
        if (prev.status !== status && status === 'completed') {
          logMonActivity({ actionType: 'task_completed', actionLabel: 'Task Completed', recordType: 'task', recordId: editId, recordTitle: title, prevValue: prev.status, newValue: 'completed' });
        } else {
          logMonActivity({ actionType: 'task_updated', actionLabel: 'Task Updated', recordType: 'task', recordId: editId, recordTitle: title, prevValue: prev.status !== status ? prev.status : '', newValue: prev.status !== status ? status : '' });
        }
        if ((prev.assignedTo || '') !== assignedTo && assignedTo) {
          logMonActivity({ actionType: 'task_assigned', actionLabel: 'Task Assigned', recordType: 'task', recordId: editId, recordTitle: title, prevValue: prev.assignedTo || 'Unassigned', newValue: assignedTo });
        }
        if ((prev.dueDate || '') !== dueDate) {
          logMonActivity({ actionType: 'deadline_changed', actionLabel: 'Deadline Changed', recordType: 'task', recordId: editId, recordTitle: title, prevValue: prev.dueDate || 'None', newValue: dueDate || 'None' });
        }
      }
    }
  } else {
    const newId = 'mon_' + Date.now();
    list.unshift({
      id: newId,
      title, description, unit, location, category, assignedTo,
      createdBy: actor,
      status, priority, startDate, dueDate, progress, remarks,
      attachments: [],
      history: [{
        id: 'th_' + Date.now(),
        date: Date.now(),
        by: actor,
        action: 'Task Created',
        progress
      }],
      createdAt: Date.now()
    });

    if (typeof logMonActivity === 'function') {
      logMonActivity({
        actionType: 'task_created',
        actionLabel: 'Task Created',
        recordType: 'task',
        recordId: newId,
        recordTitle: title,
        newValue: [unit, assignedTo ? `Assigned: ${assignedTo}` : '', dueDate ? `Due: ${dueDate}` : ''].filter(Boolean).join(' • ')
      });
    }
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

  const catSel = document.getElementById('monCategory');
  if (catSel && typeof renderMonCategoryOptions === 'function') {
    catSel.innerHTML = renderMonCategoryOptions(item.category || 'maintenance');
  }
  const unitSel = document.getElementById('monUnit');
  if (unitSel) {
    unitSel.innerHTML = renderMonUnitOptions(getRecordUnit(item, 'task'), true);
  }

  document.getElementById('monEditId').value = item.id;
  document.getElementById('monTitle').value = item.title;
  if (document.getElementById('monDescription')) document.getElementById('monDescription').value = item.description || '';
  if (document.getElementById('monAssignedTo')) document.getElementById('monAssignedTo').value = item.assignedTo || '';
  document.getElementById('monLocation').value = item.location || '';
  document.getElementById('monStatus').value = ['wip', 'pending', 'on_hold', 'completed'].includes(item.status) ? item.status : 'wip';
  document.getElementById('monPriority').value = item.priority || 'Normal';
  if (document.getElementById('monProgress')) document.getElementById('monProgress').value = item.progress ?? (item.status === 'completed' ? 100 : 0);
  if (document.getElementById('monStartDate')) document.getElementById('monStartDate').value = item.startDate || '';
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
  if (document.getElementById('monDescription')) document.getElementById('monDescription').value = '';
  if (document.getElementById('monAssignedTo')) document.getElementById('monAssignedTo').value = '';
  document.getElementById('monLocation').value = '';
  document.getElementById('monStatus').value = 'wip';
  document.getElementById('monPriority').value = 'Normal';
  if (document.getElementById('monProgress')) document.getElementById('monProgress').value = '0';
  if (document.getElementById('monStartDate')) document.getElementById('monStartDate').value = '';
  document.getElementById('monDueDate').value = '';
  document.getElementById('monRemarks').value = '';

  const catSel = document.getElementById('monCategory');
  if (catSel && typeof renderMonCategoryOptions === 'function') {
    catSel.innerHTML = renderMonCategoryOptions('testing');
  }
  const unitSel = document.getElementById('monUnit');
  if (unitSel) {
    const active = getMonActiveUnit();
    const def = (active !== 'ALL' && active !== '__UNASSIGNED__') ? active : '';
    unitSel.innerHTML = renderMonUnitOptions(def, true);
  }

  document.getElementById('monFormTitle').textContent = '＋ ADD TASK / AUDIT / TESTING';
  document.getElementById('monSaveBtn').textContent = '＋ Save Entry';
  document.getElementById('monCancelBtn').style.display = 'none';
  closeMonForm();
}

function monChangeStatus(id, newStatus) {
  const list = getMonItems();
  const idx = list.findIndex(x => x.id === id);
  if (idx === -1) return;

  const prevStatus = list[idx].status;
  const history = Array.isArray(list[idx].history) ? [...list[idx].history] : [];
  let nextProg = Number(list[idx].progress ?? 0);
  if (newStatus === 'completed') nextProg = 100;

  if (prevStatus !== newStatus) {
    history.unshift({
      id: 'th_' + Date.now(),
      date: Date.now(),
      by: getMonDisplayName(),
      action: `Status: ${prevStatus} → ${newStatus}`,
      progress: nextProg
    });
  }

  list[idx].status = newStatus;
  list[idx].progress = nextProg;
  list[idx].history = history;
  list[idx].updatedAt = Date.now();
  saveMonItems(list);

  if (prevStatus !== newStatus && typeof logMonActivity === 'function') {
    logMonActivity({
      actionType: newStatus === 'completed' ? 'task_completed' : 'task_updated',
      actionLabel: newStatus === 'completed' ? 'Task Completed' : 'Task Status Changed',
      recordType: 'task',
      recordId: id,
      recordTitle: list[idx].title,
      prevValue: prevStatus,
      newValue: newStatus
    });
  }

  renderMonDashboard();
}

function monDeleteEntry(id) {
  if (!confirm('Delete this monitoring item?')) return;
  const all = getMonItems();
  const target = all.find(x => x.id === id);
  const list = all.filter(x => x.id !== id);
  saveMonItems(list);

  if (target && typeof logMonActivity === 'function') {
    logMonActivity({
      actionType: 'record_deleted',
      actionLabel: 'Task Deleted',
      recordType: 'task',
      recordId: id,
      recordTitle: target.title,
      prevValue: `Status: ${target.status}`
    });
  }

  renderMonDashboard();
}

function updateMonHomeBadge() {
  const list = getMonItems();
  const activeCount = list.filter(x => ['wip', 'pending', 'on_hold'].includes(x.status)).length;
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
   RENDER: MOBILE + DESKTOP SYNC (UNIT-FILTERED)
========================================================= */
function renderMonDashboard() {
  syncMonUnitDropdowns();

  const allTasks = getMonItems();
  const allAudits = getLinkedAuditList();
  const activeUnit = getMonActiveUnit();

  const unitTasks = allTasks.filter(t => recordMatchesUnit(t, 'task', activeUnit));
  const unitAudits = allAudits.filter(a => recordMatchesUnit(a, 'audit', activeUnit));
  const metrics = computeMonitoringMetrics(unitTasks, unitAudits);

  const elAudTot = document.getElementById('monAuditTotal');
  const elAudVal = document.getElementById('monAuditValid');
  const elAudDue = document.getElementById('monAuditDue');
  const elAudExp = document.getElementById('monAuditExpired');

  if (elAudTot) elAudTot.textContent = pad2(metrics.audit.total);
  if (elAudVal) elAudVal.textContent = pad2(metrics.audit.valid);
  if (elAudDue) elAudDue.textContent = pad2(metrics.audit.due);
  if (elAudExp) elAudExp.textContent = pad2(metrics.audit.expired);

  const elTasks = document.getElementById('monCountTasks');
  const elWip = document.getElementById('monCountWip');
  const elPen = document.getElementById('monCountPending');

  if (elTasks) elTasks.textContent = pad2(metrics.task.active);
  if (elWip) elWip.textContent = pad2(metrics.task.wip);
  if (elPen) elPen.textContent = pad2(metrics.task.pending);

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
  const filtered = unitTasks.filter(item => {
    if (monActiveFilter === 'all_tasks' && !['wip', 'pending', 'on_hold'].includes(item.status)) return false;
    if (monActiveFilter === 'wip' && item.status !== 'wip') return false;
    if (monActiveFilter === 'pending' && item.status !== 'pending') return false;
    if (monActiveFilter === 'on_hold' && item.status !== 'on_hold') return false;
    if (monActiveFilter === 'completed' && item.status !== 'completed') return false;
    if (monActiveFilter === 'overdue' && !isTaskOverdue(item)) return false;

    if (search) {
      const hay = `${item.title} ${item.description || ''} ${item.assignedTo || ''} ${item.unit || ''} ${item.location} ${item.remarks} ${item.priority}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });
  filtered.sort(sortTasksByDayLeft);

  const labelMap = {
    all_tasks: 'All Active Tasks (WIP + Pending + Hold)',
    wip: 'Work in Progress',
    pending: 'Pending Tasks',
    on_hold: 'On Hold Tasks',
    overdue: 'Overdue Tasks',
    completed: 'Completed Items',
    all_items: 'All Monitoring Records'
  };
  const unitSuffix = activeUnit !== 'ALL' ? ` • ${activeUnit === '__UNASSIGNED__' ? 'Unassigned' : activeUnit}` : '';
  const titleEl = document.getElementById('monListTitle');
  if (titleEl) titleEl.textContent = `${labelMap[monActiveFilter] || 'Records'}${unitSuffix} (${filtered.length})`;

  const tbody = document.getElementById('monTableBody');
  if (tbody) {
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--m); padding:20px;">No tasks found for this filter/unit.</td></tr>`;
    } else {
      const statusLabels = {
        wip: '<span class="mon-pill wip">Work in Progress</span>',
        pending: '<span class="mon-pill pending">Pending Task</span>',
        on_hold: '<span class="mon-pill hold">On Hold</span>',
        completed: '<span class="mon-pill done">Completed</span>'
      };

      tbody.innerHTML = filtered.map((item, idx) => {
        const prog = Number(item.progress ?? (item.status === 'completed' ? 100 : 0));
        const attCount = Array.isArray(item.attachments) ? item.attachments.length : 0;
        const catTxt = (typeof getMonCategoryLabel === 'function' && item.category) ? getMonCategoryLabel(item.category) : '';
        const uName = getRecordUnit(item, 'task');
        return `
          <tr>
            <td>${idx + 1}</td>
            <td style="text-align:left;">
              <strong class="mon-dt-rep-link" onclick="openMonTaskDetail('${item.id}')">${monEsc(item.title)}</strong>
              ${attCount > 0 ? `<span class="mon-att-pill">📎 ${attCount}</span>` : ''}
              <div class="mon-task-meta-line">
                ${uName ? `<span class="mon-cat-mini">🏭 ${monEsc(uName)}</span>` : ''}
                ${item.assignedTo ? `<span class="mon-assign-chip">👤 ${monEsc(item.assignedTo)}</span>` : ''}
                ${catTxt ? `<span class="mon-cat-mini">${monEsc(catTxt)}</span>` : ''}
              </div>
              <div class="mon-prog-wrap" title="Progress: ${prog}%">
                <div class="mon-prog-bar"><i style="width:${prog}%"></i></div>
                <span>${prog}%</span>
              </div>
              ${item.location ? `<div style="font-size:10.5px; color:var(--m);">📍 ${monEsc(item.location)}</div>` : ''}
            </td>
            <td>${statusLabels[item.status] || monEsc(item.status)}</td>
            <td><span class="mon-prio ${String(item.priority || 'Normal').toLowerCase()}">${monEsc(item.priority || 'Normal')}</span></td>
            <td>${monFormatShortDate(item.dueDate)}</td>
            <td>${renderMonDayLeftBadge(item.dueDate, item.status)}</td>
            <td class="mon-print-hide">
              <div class="mon-row-act">
                <button type="button" onclick="openMonTaskDetail('${item.id}')" title="Details &amp; Progress">👁️</button>
                ${item.status !== 'completed'
                  ? `<button type="button" onclick="monChangeStatus('${item.id}', 'completed')" title="Mark Done" style="background:#ecfdf5; border-color:#10b981; color:#059669; font-weight:800;">✓</button>`
                  : ''}
                <select onchange="monChangeStatus('${item.id}', this.value)" style="height:28px; width:auto; font-size:11px; padding:0 4px;">
                  <option value="wip" ${item.status === 'wip' ? 'selected' : ''}>WIP</option>
                  <option value="pending" ${item.status === 'pending' ? 'selected' : ''}>Pending</option>
                  <option value="on_hold" ${item.status === 'on_hold' ? 'selected' : ''}>On Hold</option>
                  <option value="completed" ${item.status === 'completed' ? 'selected' : ''}>Done</option>
                </select>
                <button type="button" onclick="monEditEntry('${item.id}')" title="Edit">✏️</button>
                <button type="button" class="del" onclick="monDeleteEntry('${item.id}')" title="Delete">🗑️</button>
              </div>
            </td>
          </tr>
        `;
      }).join('');
    }
  }

  if (shouldShowMonDesktop()) {
    renderMonDesktopDashboard(allTasks, allAudits, unitTasks, unitAudits, metrics);
  }
  if (typeof refreshMonNotifications === 'function') {
    refreshMonNotifications();
  }
}

/* =========================================================
   DESKTOP DASHBOARD RENDERER (UNIT-FILTERED)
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

function renderMonDesktopDashboard(allTasksIn, allAuditsIn, unitTasksIn, unitAuditsIn, metricsIn) {
  const activeUnit = getMonActiveUnit();
  const allTasks = Array.isArray(allTasksIn) ? allTasksIn : getMonItems();
  const allAudits = Array.isArray(allAuditsIn) ? allAuditsIn : getLinkedAuditList();
  const tasks = Array.isArray(unitTasksIn) ? unitTasksIn : allTasks.filter(t => recordMatchesUnit(t, 'task', activeUnit));
  const audits = Array.isArray(unitAuditsIn) ? unitAuditsIn : allAudits.filter(a => recordMatchesUnit(a, 'audit', activeUnit));
  const metrics = metricsIn || computeMonitoringMetrics(tasks, audits);
  const auditSum = metrics.audit;
  const settings = getMonSettings();

  const wipCount = metrics.task.wip;
  const pendingCount = metrics.task.pending;
  const completedCount = metrics.task.completed;
  const activeTaskCount = metrics.task.active;
  const overdueTaskCount = metrics.task.overdue;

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

  const successPct = auditSum.compliancePct;
  if (document.getElementById('monDtKpiTotal')) document.getElementById('monDtKpiTotal').textContent = pad2(auditSum.total);
  if (document.getElementById('monDtKpiTotalSub')) document.getElementById('monDtKpiTotalSub').textContent = auditSum.total > 0 ? '100% Registered' : 'No Reports';

  if (document.getElementById('monDtKpiValid')) document.getElementById('monDtKpiValid').textContent = pad2(auditSum.valid);
  if (document.getElementById('monDtKpiValidSub')) document.getElementById('monDtKpiValidSub').textContent = `${successPct}% Compliance`;

  if (document.getElementById('monDtKpiDue')) document.getElementById('monDtKpiDue').textContent = pad2(auditSum.due);
  if (document.getElementById('monDtKpiDueSub')) document.getElementById('monDtKpiDueSub').textContent = `Next ${settings.auditDueDays} Days`;

  if (document.getElementById('monDtKpiExpired')) document.getElementById('monDtKpiExpired').textContent = pad2(auditSum.expired);
  if (document.getElementById('monDtKpiExpiredSub')) document.getElementById('monDtKpiExpiredSub').textContent = auditSum.expired > 0 ? 'Action Required' : 'All Clear';

  if (document.getElementById('monDtKpiTaskTotal')) document.getElementById('monDtKpiTaskTotal').textContent = pad2(activeTaskCount);
  if (document.getElementById('monDtKpiTaskTotalSub')) document.getElementById('monDtKpiTaskTotalSub').textContent = `${completedCount} Completed`;

  if (document.getElementById('monDtKpiTaskWip')) document.getElementById('monDtKpiTaskWip').textContent = pad2(wipCount);
  if (document.getElementById('monDtKpiTaskPending')) document.getElementById('monDtKpiTaskPending').textContent = pad2(pendingCount);
  if (document.getElementById('monDtKpiTaskExpired')) document.getElementById('monDtKpiTaskExpired').textContent = pad2(overdueTaskCount);

  renderMonDtUnitsStrip(allTasks, allAudits);
  renderMonDtAuditDonut(auditSum, successPct);
  renderMonDtAuditTrend(audits);
  renderMonDtTaskOverview(tasks, wipCount, pendingCount, completedCount, overdueTaskCount);
  renderMonDtAuditTable(audits);
  renderMonDtTasksTable(tasks);
  renderMonDtCalendar(audits, tasks);
  if (typeof applyMonBoxZooms === 'function') applyMonBoxZooms();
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
  const onHoldCount = tasks.filter(x => x.status === 'on_hold').length;
  const totalAll = wipCount + pendingCount + onHoldCount + completedCount;
  const donePct = totalAll > 0 ? Math.round((completedCount / totalAll) * 100) : 0;

  if (document.getElementById('monDtTaskDonutPct')) document.getElementById('monDtTaskDonutPct').textContent = `${donePct}%`;
  if (document.getElementById('monDtTaskDoneTag')) document.getElementById('monDtTaskDoneTag').textContent = `${completedCount} Done`;
  if (document.getElementById('monDtLegendTaskWip')) document.getElementById('monDtLegendTaskWip').textContent = pad2(wipCount);
  if (document.getElementById('monDtLegendTaskPending')) document.getElementById('monDtLegendTaskPending').textContent = pad2(pendingCount + onHoldCount);
  if (document.getElementById('monDtLegendTaskExpired')) document.getElementById('monDtLegendTaskExpired').textContent = pad2(overdueCount);

  const svg = document.getElementById('monDtTaskDonutSvg');
  if (svg) {
    const wipOnTime = tasks.filter(x => x.status === 'wip' && !isTaskOverdue(x)).length;
    const penOnTime = tasks.filter(x => (x.status === 'pending' || x.status === 'on_hold') && !isTaskOverdue(x)).length;
    const segTotal = wipOnTime + penOnTime + overdueCount + completedCount;

    drawDonutSvg(svg, segTotal, [
      { val: completedCount, color: '#10b981' },
      { val: wipOnTime, color: '#f59e0b' },
      { val: penOnTime, color: '#3b82f6' },
      { val: overdueCount, color: '#ef4444' }
    ]);
  }

  const trendSvg = document.getElementById('monDtTaskTrendSvg');
  if (!trendSvg) return;

  const active = tasks.filter(t => ['wip', 'pending', 'on_hold'].includes(t.status));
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
    gridHtml += `<text x="${padL - 4}" y="${y + 3}" text-anchor="end" font-size="10" fill="#64748b">${val}</text>`;
  }

  const pts = buckets.map((b, i) => `${getX(i)},${getY(b.val)}`).join(' ');
  const area = `${padL},${padT + plotH} ${pts} ${getX(buckets.length - 1)},${padT + plotH}`;

  let dots = '';
  buckets.forEach((b, i) => {
    const x = getX(i), y = getY(b.val);
    dots += `<circle cx="${x}" cy="${y}" r="3" fill="#8b5cf6" stroke="#fff" stroke-width="1.2"/>`;
    dots += `<text x="${x}" y="${H - 5}" text-anchor="middle" font-size="10" fill="#64748b">${b.label}</text>`;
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
    gridHtml += `<text x="${padL - 4}" y="${y + 3}" text-anchor="end" font-size="10" fill="#64748b">${val}</text>`;
  }

  const totPts = points.map((p, i) => `${getX(i)},${getY(p.total)}`).join(' ');
  const valPts = points.map((p, i) => `${getX(i)},${getY(p.valid)}`).join(' ');
  const valArea = `${padL},${padT + plotH} ${valPts} ${getX(points.length - 1)},${padT + plotH}`;

  let dotsAndLabels = '';
  points.forEach((p, i) => {
    const x = getX(i), yt = getY(p.total), yv = getY(p.valid);
    dotsAndLabels += `<circle cx="${x}" cy="${yt}" r="2.8" fill="#2563eb" stroke="#fff" stroke-width="1"/>`;
    dotsAndLabels += `<circle cx="${x}" cy="${yv}" r="2.8" fill="#10b981" stroke="#fff" stroke-width="1"/>`;
    dotsAndLabels += `<text x="${x}" y="${H - 5}" text-anchor="middle" font-size="10" fill="#64748b">${p.label}</text>`;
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

  const gSearch = (document.getElementById('monDtGlobalSearch')?.value || '').trim().toLowerCase();
  const localSearch = (document.getElementById('monDtAuditSearch')?.value || '').trim().toLowerCase();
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
    if (gSearch || localSearch) {
      const hay = `${r.name} ${r.rscId} ${r.unit || ''} ${r.remarks}`.toLowerCase();
      if (gSearch && !hay.includes(gSearch)) return false;
      if (localSearch && !hay.includes(localSearch)) return false;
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

    const attCount = Array.isArray(r.attachments) ? r.attachments.length : 0;
    const catLabel = (typeof getMonCategoryLabel === 'function' && r.category) ? getMonCategoryLabel(r.category) : '';

    return `
      <tr class="${rowCls}">
        <td>${idx + 1}</td>
        <td style="text-align:left;">
          <strong class="mon-dt-rep-link" onclick="openAuditReportDetail('${r.id}')">${monEsc(r.name)}</strong>
          ${attCount > 0 ? `<span class="mon-att-pill" title="${attCount} document(s)">📎 ${attCount}</span>` : ''}
          ${(catLabel || r.unit) ? `<div class="mon-dt-subtxt">${r.unit ? '🏭 ' + monEsc(r.unit) : ''}${r.unit && catLabel ? ' • ' : ''}${catLabel ? '🏷️ ' + monEsc(catLabel) : ''}</div>` : ''}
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
            <button type="button" onclick="openAuditReportDetail('${r.id}')" title="View Details &amp; Docs">👁️</button>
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

  const gSearch = (document.getElementById('monDtGlobalSearch')?.value || '').trim().toLowerCase();
  const localSearch = (document.getElementById('monDtTaskSearch')?.value || '').trim().toLowerCase();
  const filter = monActiveFilter;

  const filtered = tasks.filter(item => {
    if (filter === 'all_tasks' && !['wip', 'pending', 'on_hold'].includes(item.status)) return false;
    if (filter === 'wip' && item.status !== 'wip') return false;
    if (filter === 'pending' && item.status !== 'pending') return false;
    if (filter === 'on_hold' && item.status !== 'on_hold') return false;
    if (filter === 'completed' && item.status !== 'completed') return false;
    if (filter === 'overdue' && !isTaskOverdue(item)) return false;
    if (gSearch || localSearch) {
      const hay = `${item.title} ${item.description || ''} ${item.assignedTo || ''} ${item.unit || ''} ${item.location} ${item.remarks} ${item.priority}`.toLowerCase();
      if (gSearch && !hay.includes(gSearch)) return false;
      if (localSearch && !hay.includes(localSearch)) return false;
    }
    return true;
  });
  filtered.sort(sortTasksByDayLeft);
  if (badge) badge.textContent = filtered.length;

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--m); padding:20px;">No tasks match the current filter/unit.</td></tr>`;
    return;
  }

  const statusLabels = {
    wip: '<span class="mon-pill wip">Work in Progress</span>',
    pending: '<span class="mon-pill pending">Pending Task</span>',
    on_hold: '<span class="mon-pill hold">On Hold</span>',
    completed: '<span class="mon-pill done">Completed</span>'
  };

  tbody.innerHTML = filtered.map((item, idx) => {
    const prog = Number(item.progress ?? (item.status === 'completed' ? 100 : 0));
    const attCount = Array.isArray(item.attachments) ? item.attachments.length : 0;
    const catTxt = (typeof getMonCategoryLabel === 'function' && item.category) ? getMonCategoryLabel(item.category) : '';
    const uName = getRecordUnit(item, 'task');
    return `
      <tr>
        <td>${idx + 1}</td>
        <td style="text-align:left;">
          <strong class="mon-dt-rep-link" onclick="openMonTaskDetail('${item.id}')">${monEsc(item.title)}</strong>
          ${attCount > 0 ? `<span class="mon-att-pill">📎 ${attCount}</span>` : ''}
          <div class="mon-task-meta-line">
            ${uName ? `<span class="mon-cat-mini">🏭 ${monEsc(uName)}</span>` : ''}
            ${item.assignedTo ? `<span class="mon-assign-chip">👤 ${monEsc(item.assignedTo)}</span>` : ''}
            ${catTxt ? `<span class="mon-cat-mini">${monEsc(catTxt)}</span>` : ''}
          </div>
          <div class="mon-prog-wrap" title="Progress: ${prog}%">
            <div class="mon-prog-bar"><i style="width:${prog}%"></i></div>
            <span>${prog}%</span>
          </div>
          ${item.location ? `<div class="mon-dt-subtxt">📍 ${monEsc(item.location)}</div>` : ''}
          ${item.remarks ? `<div class="mon-dt-subtxt">📝 ${monEsc(item.remarks)}</div>` : ''}
        </td>
        <td>${statusLabels[item.status] || monEsc(item.status)}</td>
        <td><span class="mon-dt-prio-pill ${String(item.priority || 'Normal').toLowerCase()}">${monEsc(item.priority || 'Normal')}</span></td>
        <td style="white-space:nowrap;">${monFormatShortDate(item.dueDate)}</td>
        <td style="white-space:nowrap;">${renderMonDayLeftBadge(item.dueDate, item.status)}</td>
        <td class="mon-print-hide">
          <div class="mon-row-act">
            <button type="button" onclick="openMonTaskDetail('${item.id}')" title="View Details &amp; Progress">👁️</button>
            <select onchange="monChangeStatus('${item.id}', this.value)" style="height:30px; width:auto; font-size:12.5px; padding:0 6px;">
              <option value="wip" ${item.status === 'wip' ? 'selected' : ''}>WIP</option>
              <option value="pending" ${item.status === 'pending' ? 'selected' : ''}>Pending</option>
              <option value="on_hold" ${item.status === 'on_hold' ? 'selected' : ''}>On Hold</option>
              <option value="completed" ${item.status === 'completed' ? 'selected' : ''}>Done</option>
            </select>
            <button type="button" onclick="openMonDtTaskModal('${item.id}')" title="Edit">✏️</button>
            <button type="button" class="del" onclick="monDeleteEntry('${item.id}')" title="Delete">🗑️</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

/* =========================================================
   DESKTOP INTERACTIVE CALENDAR
========================================================= */
function monDtCalShift(delta) {
  monCalMonth += delta;
  if (monCalMonth < 0) { monCalMonth = 11; monCalYear--; }
  if (monCalMonth > 11) { monCalMonth = 0; monCalYear++; }
  renderMonDtCalendar();
}

function monDtCalGoToday() {
  const now = new Date();
  monCalYear = now.getFullYear();
  monCalMonth = now.getMonth();
  monCalSelectedDate = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
  renderMonDtCalendar();
}

function monDtSelectCalDay(dateStr) {
  monCalSelectedDate = dateStr;
  renderMonDtCalendar();
}

function renderMonDtCalendar(auditsIn, tasksIn) {
  const titleEl = document.getElementById('monDtCalTitle');
  const gridEl = document.getElementById('monDtCalGrid');
  const infoEl = document.getElementById('monDtCalInfo');
  if (!titleEl || !gridEl) return;

  const activeUnit = getMonActiveUnit();
  const audits = Array.isArray(auditsIn) ? auditsIn : getLinkedAuditList().filter(a => recordMatchesUnit(a, 'audit', activeUnit));
  const tasks = Array.isArray(tasksIn) ? tasksIn : getMonItems().filter(t => recordMatchesUnit(t, 'task', activeUnit));

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  titleEl.textContent = `${months[monCalMonth]} ${monCalYear}`;

  const rangeStart = new Date(monCalYear, monCalMonth, 1);
  const rangeEnd = new Date(monCalYear, monCalMonth + 1, 0);
  const allEvents = buildMonCalendarEvents(rangeStart, rangeEnd, audits, tasks);

  const eventsByDate = {};
  allEvents.forEach(ev => {
    if (!eventsByDate[ev.date]) eventsByDate[ev.date] = [];
    eventsByDate[ev.date].push(ev);
  });

  const firstDay = rangeStart.getDay();
  const daysInMonth = rangeEnd.getDate();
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
    const hasAudit = evs.some(e => e.category === 'audit' || e.category === 'retest');
    const hasTask = evs.some(e => e.category === 'task');
    const hasTest = evs.some(e => e.category === 'testing');

    let cls = 'mon-dt-cal-day';
    if (isToday) cls += ' today';
    if (isSel) cls += ' selected';

    const dots = (hasAudit || hasTask || hasTest)
      ? `<span class="mon-dt-cal-dots">${hasAudit ? '<i class="a"></i>' : ''}${hasTest ? '<i class="s"></i>' : ''}${hasTask ? '<i class="t"></i>' : ''}</span>`
      : '';

    html += `<button type="button" class="${cls}" onclick="monDtSelectCalDay('${dateStr}')">${d}${dots}</button>`;
  }

  gridEl.innerHTML = html;

  if (infoEl) {
    const checkDate = monCalSelectedDate || todayStr;
    const evs = eventsByDate[checkDate] || [];
    if (evs.length > 0) {
      infoEl.innerHTML = `<strong>${monFormatShortDate(checkDate)}:</strong> ` +
        evs.map(ev => `<button type="button" class="mon-dt-cal-evlink ${ev.statusClass}" onclick="openMonCalEventDetail('${ev.evKey}')">${monEsc(ev.shortLabel)}</button>`).join(' ');
    } else {
      infoEl.innerHTML = monCalSelectedDate
        ? `No deadline (${monFormatShortDate(monCalSelectedDate)}) • <button type="button" class="mon-dt-link-btn" onclick="openMonScheduleModal('', '${monCalSelectedDate}')">＋ Add</button>`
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
  const catVal = item ? (item.category || 'maintenance') : 'maintenance';
  const progVal = item ? (item.progress ?? (item.status === 'completed' ? 100 : 0)) : 0;
  const activeUnit = getMonActiveUnit();
  const unitVal = item ? getRecordUnit(item, 'task') : ((activeUnit !== 'ALL' && activeUnit !== '__UNASSIGNED__') ? activeUnit : '');

  bodyEl.innerHTML = `
    <div class="audit-form-grid">
      <div class="full">
        <label>Task Title *</label>
        <input id="dtTaskTitle" type="text" value="${monEsc(item ? item.title : '')}" placeholder="e.g. Review LOTO Register">
      </div>
      <div class="full">
        <label>Description</label>
        <input id="dtTaskDesc" type="text" value="${monEsc(item ? (item.description || '') : '')}" placeholder="Detailed work scope or instructions...">
      </div>
      <div>
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <label style="margin:0;">Category</label>
          <button type="button" class="mon-dt-link-btn" style="font-size:10.5px;" onclick="openMonCategoryManager('task', '${editId || ''}')">🏷️ Rename / Add</button>
        </div>
        <select id="dtTaskCategory" style="margin-top:4px;">${renderMonCategoryOptions(catVal)}</select>
      </div>
      <div>
        <label>Status *</label>
        <select id="dtTaskStatus">
          <option value="wip" ${item && item.status === 'wip' ? 'selected' : ''}>Work in Progress</option>
          <option value="pending" ${!item || item.status === 'pending' ? 'selected' : ''}>Pending Task</option>
          <option value="on_hold" ${item && item.status === 'on_hold' ? 'selected' : ''}>On Hold</option>
          <option value="completed" ${item && item.status === 'completed' ? 'selected' : ''}>Completed</option>
        </select>
      </div>
      <div>
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <label style="margin:0;">Factory Unit</label>
          <button type="button" class="mon-dt-link-btn" style="font-size:10.5px;" onclick="openMonUnitsManager('task', '${editId || ''}')">🏭 Manage</button>
        </div>
        <select id="dtTaskUnit" style="margin-top:4px;">${renderMonUnitOptions(unitVal, true)}</select>
      </div>
      <div>
        <label>Assigned Person</label>
        <input id="dtTaskAssigned" type="text" value="${monEsc(item ? (item.assignedTo || '') : '')}" placeholder="e.g. Engr. Hasan">
      </div>
      <div>
        <label>Panel / Floor / Location</label>
        <input id="dtTaskLoc" type="text" value="${monEsc(item ? item.location : '')}" placeholder="e.g. Main LT Panel">
      </div>
      <div>
        <label>Priority</label>
        <select id="dtTaskPrio">
          <option value="Urgent" ${item && item.priority === 'Urgent' ? 'selected' : ''}>Urgent</option>
          <option value="High" ${item && item.priority === 'High' ? 'selected' : ''}>High</option>
          <option value="Normal" ${!item || item.priority === 'Normal' ? 'selected' : ''}>Normal</option>
          <option value="Low" ${item && item.priority === 'Low' ? 'selected' : ''}>Low</option>
        </select>
      </div>
      <div>
        <label>Progress (%)</label>
        <input id="dtTaskProg" type="number" min="0" max="100" value="${progVal}">
      </div>
      <div>
        <label>Start Date</label>
        <input id="dtTaskStart" type="date" value="${monEsc(item ? (item.startDate || '') : '')}">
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
      ${item ? `<button type="button" class="audit-btn-sec" onclick="openMonTaskDetail('${item.id}')">👁️ Details &amp; Docs</button>` : ''}
      <button type="button" class="audit-btn-sec" onclick="closeMonDtModal()">Cancel</button>
    </div>
  `;
  modal.classList.add('open');
}

function saveMonDtTaskModal(editId) {
  const title = document.getElementById('dtTaskTitle').value.trim();
  const description = (document.getElementById('dtTaskDesc')?.value || '').trim();
  const category = document.getElementById('dtTaskCategory')?.value || 'maintenance';
  const status = document.getElementById('dtTaskStatus').value;
  const unit = (document.getElementById('dtTaskUnit')?.value || '').trim();
  const assignedTo = (document.getElementById('dtTaskAssigned')?.value || '').trim();
  const location = document.getElementById('dtTaskLoc').value.trim();
  const priority = document.getElementById('dtTaskPrio').value;
  let progress = Math.max(0, Math.min(100, Number(document.getElementById('dtTaskProg')?.value) || 0));
  if (status === 'completed') progress = 100;
  const startDate = document.getElementById('dtTaskStart')?.value || '';
  const dueDate = document.getElementById('dtTaskDue').value;
  const remarks = document.getElementById('dtTaskRem').value.trim();

  if (!title) {
    alert('Please enter a Task Title.');
    return;
  }

  const list = getMonItems();
  const actor = getMonDisplayName();

  if (editId) {
    const idx = list.findIndex(x => x.id === editId);
    if (idx !== -1) {
      const prev = list[idx];
      const history = Array.isArray(prev.history) ? [...prev.history] : [];
      const changes = [];
      if (prev.status !== status) changes.push(`Status: ${prev.status} → ${status}`);
      if (prev.assignedTo !== assignedTo && assignedTo) changes.push(`Assigned → ${assignedTo}`);
      if (prev.dueDate !== dueDate) changes.push(`Due: ${prev.dueDate || '—'} → ${dueDate || '—'}`);
      history.unshift({
        id: 'th_' + Date.now(),
        date: Date.now(),
        by: actor,
        action: changes.length ? changes.join(' | ') : 'Task Updated',
        progress
      });
      list[idx] = {
        ...prev, title, description, category, status, unit, assignedTo,
        location, priority, progress, startDate, dueDate, remarks,
        history, updatedAt: Date.now()
      };

      if (typeof logMonActivity === 'function') {
        if (prev.status !== status && status === 'completed') {
          logMonActivity({ actionType: 'task_completed', actionLabel: 'Task Completed', recordType: 'task', recordId: editId, recordTitle: title, prevValue: prev.status, newValue: 'completed' });
        } else {
          logMonActivity({ actionType: 'task_updated', actionLabel: 'Task Updated', recordType: 'task', recordId: editId, recordTitle: title, prevValue: prev.status !== status ? prev.status : '', newValue: prev.status !== status ? status : '' });
        }
        if ((prev.assignedTo || '') !== assignedTo && assignedTo) {
          logMonActivity({ actionType: 'task_assigned', actionLabel: 'Task Assigned', recordType: 'task', recordId: editId, recordTitle: title, prevValue: prev.assignedTo || 'Unassigned', newValue: assignedTo });
        }
        if ((prev.dueDate || '') !== dueDate) {
          logMonActivity({ actionType: 'deadline_changed', actionLabel: 'Deadline Changed', recordType: 'task', recordId: editId, recordTitle: title, prevValue: prev.dueDate || 'None', newValue: dueDate || 'None' });
        }
      }
    }
  } else {
    const newId = 'mon_' + Date.now();
    list.unshift({
      id: newId,
      title, description, category, status, unit, assignedTo,
      createdBy: actor,
      location, priority, progress, startDate, dueDate, remarks,
      attachments: [],
      history: [{
        id: 'th_' + Date.now(),
        date: Date.now(),
        by: actor,
        action: 'Task Created',
        progress
      }],
      createdAt: Date.now()
    });

    if (typeof logMonActivity === 'function') {
      logMonActivity({
        actionType: 'task_created',
        actionLabel: 'Task Created',
        recordType: 'task',
        recordId: newId,
        recordTitle: title,
        newValue: [unit, assignedTo ? `Assigned: ${assignedTo}` : '', dueDate ? `Due: ${dueDate}` : ''].filter(Boolean).join(' • ')
      });
    }
  }

  saveMonItems(list);
  closeMonDtModal();
  renderMonDashboard();
}

function computeNextRetestDate(expDateStr, freq) {
  const d = monParseDate(expDateStr);
  if (!d) return '';
  const thresh = (typeof getAlertThresholdDays === 'function') ? getAlertThresholdDays(freq) : 30;
  d.setDate(d.getDate() - thresh);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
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
  const catVal = item ? (item.category || 'audit') : 'audit';
  const activeUnit = getMonActiveUnit();
  const unitVal = item ? (item.unit || '') : ((activeUnit !== 'ALL' && activeUnit !== '__UNASSIGNED__') ? activeUnit : '');
  const nextRetestVal = item ? (item.nextRetestDate || computeNextRetestDate(item.expDate, freqVal)) : '';

  bodyEl.innerHTML = `
    <div class="audit-form-grid">
      <div class="full">
        <label>Name of Report *</label>
        <input id="dtAudName" type="text" value="${monEsc(item ? item.name : '')}" placeholder="e.g. Thermographic Test Report">
      </div>
      <div>
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <label style="margin:0;">Category</label>
          <button type="button" class="mon-dt-link-btn" style="font-size:10.5px;" onclick="openMonCategoryManager('audit', '${editId || ''}')">🏷️ Rename / Add</button>
        </div>
        <select id="dtAudCategory" style="margin-top:4px;">${renderMonCategoryOptions(catVal)}</select>
      </div>
      <div>
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <label style="margin:0;">Factory Unit</label>
          <button type="button" class="mon-dt-link-btn" style="font-size:10.5px;" onclick="openMonUnitsManager('audit', '${editId || ''}')">🏭 Manage</button>
        </div>
        <select id="dtAudUnit" style="margin-top:4px;">${renderMonUnitOptions(unitVal, true)}</select>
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
        <input id="dtAudExp" type="date" value="${monEsc(item ? item.expDate : '')}" onchange="autoCalcMonDtNextRetest()">
      </div>
      <div>
        <label>Next Retest Date (Auto / Editable)</label>
        <input id="dtAudNextRetest" type="date" value="${monEsc(nextRetestVal)}">
      </div>
      <div>
        <label>Remarks</label>
        <input id="dtAudRem" type="text" value="${monEsc(item ? item.remarks : '')}" placeholder="Optional note...">
      </div>
    </div>
    <div class="audit-btn-row">
      <button type="button" class="audit-btn-primary" onclick="saveMonDtAuditModal('${editId || ''}')">${item ? '✓ Update Report' : '＋ Save Report'}</button>
      ${item ? `<button type="button" class="audit-btn-sec" onclick="openAuditReportDetail('${item.id}')">👁️ Details &amp; Docs</button>` : ''}
      <button type="button" class="audit-btn-sec" onclick="closeMonDtModal()">Cancel</button>
    </div>
  `;
  modal.classList.add('open');
}

function autoCalcMonDtNextRetest() {
  const expVal = document.getElementById('dtAudExp')?.value;
  const freq = document.getElementById('dtAudFreq')?.value || '1y';
  const nextEl = document.getElementById('dtAudNextRetest');
  if (!expVal || !nextEl) return;
  nextEl.value = computeNextRetestDate(expVal, freq);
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
  autoCalcMonDtNextRetest();
}

function saveMonDtAuditModal(editId) {
  const name = document.getElementById('dtAudName').value.trim();
  const category = document.getElementById('dtAudCategory')?.value || 'audit';
  const unit = (document.getElementById('dtAudUnit')?.value || '').trim();
  const rscId = document.getElementById('dtAudRsc').value.trim();
  const freq = document.getElementById('dtAudFreq').value;
  const subDate = document.getElementById('dtAudSub').value;
  const expDate = document.getElementById('dtAudExp').value;
  const nextRetestDate = (document.getElementById('dtAudNextRetest')?.value || '').trim() || computeNextRetestDate(expDate, freq);
  const remarks = document.getElementById('dtAudRem').value.trim();

  if (!name || !subDate || !expDate) {
    alert('Please enter Report Name, Submission Date, and Expire Date.');
    return;
  }

  const list = getLinkedAuditList();
  if (editId) {
    const idx = list.findIndex(x => x.id === editId);
    if (idx !== -1) {
      const prev = list[idx];
      const history = Array.isArray(prev.history) ? [...prev.history] : [];
      if (prev.subDate !== subDate || prev.expDate !== expDate || prev.name !== name) {
        history.unshift({
          id: 'hist_' + Date.now(),
          date: Date.now(),
          action: 'Updated',
          subDate: prev.subDate,
          expDate: prev.expDate,
          rscId: prev.rscId || '',
          remarks: prev.remarks || ''
        });
      }
      list[idx] = { ...prev, name, category, unit, rscId, freq, subDate, expDate, nextRetestDate, remarks, history };

      if (typeof logMonActivity === 'function') {
        logMonActivity({ actionType: 'report_updated', actionLabel: 'Report Updated', recordType: 'audit', recordId: editId, recordTitle: name });
        if (prev.expDate !== expDate) {
          logMonActivity({ actionType: 'deadline_changed', actionLabel: 'Expiry Date Changed', recordType: 'audit', recordId: editId, recordTitle: name, prevValue: prev.expDate || 'None', newValue: expDate });
        }
      }
    }
  } else {
    const newId = 'rep_' + Date.now();
    list.push({
      id: newId,
      name,
      category,
      unit,
      rscId,
      freq,
      subDate,
      expDate,
      nextRetestDate,
      remarks,
      attachments: [],
      history: [{
        id: 'hist_' + Date.now(),
        date: Date.now(),
        action: 'Created',
        subDate,
        expDate,
        rscId,
        remarks
      }]
    });

    if (typeof logMonActivity === 'function') {
      logMonActivity({ actionType: 'report_added', actionLabel: 'New Report Added', recordType: 'audit', recordId: newId, recordTitle: name, newValue: [unit, `Exp: ${expDate}`].filter(Boolean).join(' • ') });
    }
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
  const all = getLinkedAuditList();
  const target = all.find(r => r.id === id);
  const list = all.filter(r => r.id !== id);
  if (typeof saveAuditReportsToStorage === 'function') saveAuditReportsToStorage(list);
  else localStorage.setItem('eeegpt_audit_reports_v1', JSON.stringify(list));

  if (target && typeof logMonActivity === 'function') {
    logMonActivity({ actionType: 'record_deleted', actionLabel: 'Audit Report Deleted', recordType: 'audit', recordId: id, recordTitle: target.name, prevValue: `Exp: ${target.expDate || '—'}` });
  }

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
  const activeUnit = getMonActiveUnit();
  const list = getMonItems().filter(t => recordMatchesUnit(t, 'task', activeUnit));
  if (list.length === 0) {
    alert('No monitoring items to export for this unit.');
    return;
  }
  const headers = ['Title', 'Unit', 'Location / Panel', 'Category', 'Status', 'Priority', 'Progress %', 'Due Date', 'Remarks'];
  const rows = list.map(r => [
    `"${(r.title || '').replace(/"/g, '""')}"`,
    `"${(getRecordUnit(r, 'task') || '').replace(/"/g, '""')}"`,
    `"${(r.location || '').replace(/"/g, '""')}"`,
    `"${(getMonCategoryLabel(r.category) || r.category || '').replace(/"/g, '""')}"`,
    `"${r.status}"`,
    `"${r.priority || 'Normal'}"`,
    `"${r.progress ?? 0}%"`,
    `"${r.dueDate || ''}"`,
    `"${(r.remarks || '').replace(/"/g, '""')}"`
  ].join(','));

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `EEEGPT_Monitoring_${activeUnit === 'ALL' ? 'All_Units' : activeUnit.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

window.addEventListener('load', () => {
  syncMonUnitDropdowns();
  updateMonHomeBadge();
  if (typeof refreshMonNotifications === 'function') refreshMonNotifications();
});

/* =========================================================
   CENTRAL SETTINGS & SINGLE-SOURCE-OF-TRUTH METRICS
========================================================= */
const MON_SETTINGS_KEY = 'eeegpt_mon_settings_v1';
const MON_NOTIF_STATE_KEY = 'eeegpt_mon_notif_state_v1';

const DEFAULT_MON_SETTINGS = {
  auditDueDays: 30,
  useFixedAuditThreshold: false,
  taskDueSoonDays: 3,
  notifyAuditExpired: true,
  notifyAuditDue: true,
  notifyTaskOverdue: true,
  notifyTaskDueSoon: true,
  notifyTestingSchedule: true
};

let monNotifActiveTab = 'all';

function getMonSettings() {
  try {
    const raw = localStorage.getItem(MON_SETTINGS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return { ...DEFAULT_MON_SETTINGS, ...parsed };
  } catch (e) {
    return { ...DEFAULT_MON_SETTINGS };
  }
}

function saveMonSettings(next) {
  const merged = { ...DEFAULT_MON_SETTINGS, ...next };
  localStorage.setItem(MON_SETTINGS_KEY, JSON.stringify(merged));
  return merged;
}

window.getMonSettings = getMonSettings;

function computeMonitoringMetrics(tasksInput, auditsInput) {
  const tasks = Array.isArray(tasksInput) ? tasksInput : getMonItems();
  const audits = Array.isArray(auditsInput) ? auditsInput : getLinkedAuditList();
  const settings = getMonSettings();

  let audValid = 0, audDue = 0, audExpired = 0;
  audits.forEach(r => {
    if (typeof evaluateReportStatus === 'function') {
      const st = evaluateReportStatus(r);
      if (st.level === 'expired') audExpired++;
      else if (st.level === 'due') audDue++;
      else audValid++;
    } else {
      audValid++;
    }
  });

  let wip = 0, pending = 0, onHold = 0, completed = 0, overdue = 0, dueSoon = 0;
  tasks.forEach(t => {
    if (t.status === 'wip') wip++;
    else if (t.status === 'pending') pending++;
    else if (t.status === 'on_hold') onHold++;
    else if (t.status === 'completed') completed++;

    if (t.status !== 'completed') {
      const d = getMonDayLeft(t.dueDate);
      if (d !== null) {
        if (d < 0) overdue++;
        else if (d <= settings.taskDueSoonDays) dueSoon++;
      }
    }
  });

  const audTotal = audits.length;
  const activeTasks = wip + pending + onHold;
  const totalTasksAll = activeTasks + completed;

  return {
    audit: {
      total: audTotal,
      valid: audValid,
      due: audDue,
      expired: audExpired,
      compliancePct: audTotal > 0 ? Math.round((audValid / audTotal) * 100) : 0
    },
    task: {
      active: activeTasks,
      totalAll: totalTasksAll,
      wip,
      pending,
      onHold,
      completed,
      overdue,
      dueSoon,
      donePct: totalTasksAll > 0 ? Math.round((completed / totalTasksAll) * 100) : 0
    }
  };
}

/* =========================================================
   FEATURE 01: SMART NOTIFICATION CENTER
========================================================= */
function getMonNotifState() {
  try {
    const raw = localStorage.getItem(MON_NOTIF_STATE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      readIds: parsed.readIds && typeof parsed.readIds === 'object' ? parsed.readIds : {},
      dismissedIds: parsed.dismissedIds && typeof parsed.dismissedIds === 'object' ? parsed.dismissedIds : {}
    };
  } catch (e) {
    return { readIds: {}, dismissedIds: {} };
  }
}

function saveMonNotifState(state) {
  localStorage.setItem(MON_NOTIF_STATE_KEY, JSON.stringify(state));
}

function isTestingRelatedTask(task) {
  const txt = `${task.title || ''} ${task.remarks || ''} ${task.location || ''}`.toLowerCase();
  return /\b(test|testing|audit|thermograph|earth|ir|megger|lps|rcd|calibration|inspection)\b/i.test(txt);
}

function buildMonNotifications() {
  const settings = getMonSettings();
  const state = getMonNotifState();
  const audits = getLinkedAuditList();
  const tasks = getMonItems();
  const map = new Map();

  audits.forEach(r => {
    const st = (typeof evaluateReportStatus === 'function')
      ? evaluateReportStatus(r)
      : { dayLeft: null, level: 'excellent' };
    const uTag = r.unit ? ` • 🏭 ${r.unit}` : '';

    if (st.level === 'expired' && settings.notifyAuditExpired) {
      const id = `aud_exp_${r.id}_${r.expDate || ''}`;
      if (!state.dismissedIds[id]) {
        map.set(id, {
          id,
          group: 'audit',
          recordType: 'audit',
          recordId: r.id,
          severity: 'critical',
          badge: 'Expired Report',
          icon: '🚨',
          title: r.name || 'Unnamed Audit Report',
          detail: `Expired ${Math.abs(st.dayLeft)} day(s) ago (${monFormatShortDate(r.expDate)})${r.rscId ? ' • RSC: ' + r.rscId : ''}${uTag}`,
          sortScore: st.dayLeft ?? -999,
          read: Boolean(state.readIds[id])
        });
      }
    } else if (st.level === 'due' && settings.notifyAuditDue) {
      const id = `aud_due_${r.id}_${r.expDate || ''}`;
      if (!state.dismissedIds[id]) {
        map.set(id, {
          id,
          group: 'audit',
          recordType: 'audit',
          recordId: r.id,
          severity: 'warning',
          badge: 'Retest Reminder',
          icon: '⏳',
          title: r.name || 'Unnamed Audit Report',
          detail: (st.dayLeft === 0
            ? `Expires TODAY (${monFormatShortDate(r.expDate)})`
            : `Retest due in ${st.dayLeft} day(s) (${monFormatShortDate(r.expDate)})`) + uTag,
          sortScore: st.dayLeft ?? 0,
          read: Boolean(state.readIds[id])
        });
      }
    }
  });

  tasks.forEach(t => {
    if (t.status === 'completed') return;
    const days = getMonDayLeft(t.dueDate);
    if (days === null) return;

    const isTest = isTestingRelatedTask(t);
    const uName = getRecordUnit(t, 'task');
    const uTag = uName ? ` • 🏭 ${uName}` : '';

    if (days < 0 && settings.notifyTaskOverdue) {
      const id = `tsk_ovr_${t.id}_${t.dueDate}`;
      if (!state.dismissedIds[id]) {
        map.set(id, {
          id,
          group: 'task',
          recordType: 'task',
          recordId: t.id,
          severity: 'critical',
          badge: isTest ? 'Overdue Testing' : 'Overdue Task',
          icon: '⚠️',
          title: t.title || 'Untitled Task',
          detail: `Overdue by ${Math.abs(days)} day(s) (${monFormatShortDate(t.dueDate)})${uTag}${t.location ? ' • ' + t.location : ''}`,
          sortScore: days,
          read: Boolean(state.readIds[id])
        });
      }
    } else if (days >= 0 && days <= settings.taskDueSoonDays) {
      const shouldNotify = isTest ? settings.notifyTestingSchedule : settings.notifyTaskDueSoon;
      if (!shouldNotify) return;

      const id = `tsk_due_${t.id}_${t.dueDate}`;
      if (!state.dismissedIds[id]) {
        map.set(id, {
          id,
          group: 'task',
          recordType: 'task',
          recordId: t.id,
          severity: days === 0 ? 'warning' : 'info',
          badge: isTest ? 'Testing Schedule' : 'Due Soon Task',
          icon: isTest ? '🧪' : '📌',
          title: t.title || 'Untitled Task',
          detail: (days === 0
            ? `Due TODAY`
            : `Due in ${days} day(s) (${monFormatShortDate(t.dueDate)})`) + uTag + (t.location ? ' • ' + t.location : ''),
          sortScore: days,
          read: Boolean(state.readIds[id])
        });
      }
    }
  });

  if (settings.notifyTestingSchedule && typeof getUpcomingScheduleOccurrences === 'function') {
    const schedList = getUpcomingScheduleOccurrences(30);
    schedList.forEach(occ => {
      const remindWithin = Number(occ.schedule.reminderDays) >= 0 ? Number(occ.schedule.reminderDays) : 3;
      if (occ.dayLeft >= 0 && occ.dayLeft <= remindWithin) {
        const id = `sch_${occ.schedule.id}_${occ.date}`;
        const uName = getRecordUnit(occ.schedule, 'schedule');
        if (!state.dismissedIds[id]) {
          map.set(id, {
            id,
            group: 'task',
            recordType: 'schedule',
            recordId: occ.schedule.id,
            occDate: occ.date,
            severity: occ.dayLeft === 0 ? 'warning' : 'info',
            badge: 'Scheduled Testing',
            icon: '🧪',
            title: occ.schedule.title,
            detail: (occ.dayLeft === 0 ? 'Scheduled TODAY' : `In ${occ.dayLeft} day(s) (${monFormatShortDate(occ.date)})`) +
              (uName ? ' • 🏭 ' + uName : '') +
              (occ.schedule.location ? ' • ' + occ.schedule.location : ''),
            sortScore: occ.dayLeft,
            read: Boolean(state.readIds[id])
          });
        }
      }
    });
  }

  const list = Array.from(map.values());
  list.sort((a, b) => {
    if (a.read !== b.read) return a.read ? 1 : -1;
    return a.sortScore - b.sortScore;
  });

  const activeIds = new Set(list.map(x => x.id));
  let changed = false;
  Object.keys(state.readIds).forEach(k => {
    if (!activeIds.has(k) && !k.startsWith('aud_') && !k.startsWith('tsk_')) {
      delete state.readIds[k];
      changed = true;
    }
  });
  if (changed) saveMonNotifState(state);

  return list;
}

function refreshMonNotifications() {
  const list = buildMonNotifications();
  const unreadCount = list.filter(n => !n.read).length;

  ['monDtNotifBadge', 'monMobNotifBadge', 'monSideNotifBadge'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    if (unreadCount > 0) {
      el.style.display = 'inline-flex';
      el.textContent = unreadCount > 99 ? '99+' : String(unreadCount);
    } else {
      el.style.display = 'none';
    }
  });

  const pill = document.getElementById('monNotifUnreadPill');
  if (pill) pill.textContent = `${unreadCount} Unread`;

  const panel = document.getElementById('monNotifPanel');
  if (panel && panel.classList.contains('open')) {
    renderMonNotifPanel(list);
  }
}

window.refreshMonNotifications = refreshMonNotifications;

function toggleMonNotifPanel(forceState) {
  const panel = document.getElementById('monNotifPanel');
  const backdrop = document.getElementById('monNotifBackdrop');
  if (!panel) return;
  const next = typeof forceState === 'boolean' ? forceState : !panel.classList.contains('open');
  panel.classList.toggle('open', next);
  if (backdrop) backdrop.classList.toggle('open', next);
  if (next) renderMonNotifPanel(buildMonNotifications());
}

function setMonNotifTab(tab) {
  monNotifActiveTab = tab;
  document.querySelectorAll('.mon-notif-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  renderMonNotifPanel(buildMonNotifications());
}

function renderMonNotifPanel(listInput) {
  const container = document.getElementById('monNotifList');
  if (!container) return;

  const list = Array.isArray(listInput) ? listInput : buildMonNotifications();
  const filtered = list.filter(item => {
    if (monNotifActiveTab === 'unread') return !item.read;
    if (monNotifActiveTab === 'audit') return item.group === 'audit';
    if (monNotifActiveTab === 'task') return item.group === 'task';
    return true;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="mon-notif-empty">
        <div style="font-size:26px; margin-bottom:6px;">✅</div>
        <strong>All caught up!</strong>
        <p>${monNotifActiveTab === 'unread' ? 'No unread notifications right now.' : 'No active alerts in this category.'}</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(n => `
    <div class="mon-notif-item ${n.severity} ${n.read ? 'is-read' : 'is-unread'}" onclick="openMonNotifItem('${monEsc(n.id)}', '${monEsc(n.recordType)}', '${monEsc(n.recordId)}')">
      <div class="mon-notif-ico">${n.icon}</div>
      <div class="mon-notif-body">
        <div class="mon-notif-top">
          <span class="mon-notif-tag ${n.severity}">${monEsc(n.badge)}</span>
          ${!n.read ? '<span class="mon-notif-dot" title="Unread"></span>' : ''}
        </div>
        <div class="mon-notif-item-title">${monEsc(n.title)}</div>
        <div class="mon-notif-item-detail">${monEsc(n.detail)}</div>
      </div>
      <button type="button" class="mon-notif-dismiss" title="Dismiss" onclick="event.stopPropagation(); dismissMonNotif('${monEsc(n.id)}')">×</button>
    </div>
  `).join('');
}

function openMonNotifItem(notifId, recordType, recordId) {
  const state = getMonNotifState();
  state.readIds[notifId] = Date.now();
  saveMonNotifState(state);
  refreshMonNotifications();
  toggleMonNotifPanel(false);

  if (recordType === 'audit') {
    if (shouldShowMonDesktop()) {
      openAuditReportDetail(recordId);
    } else if (typeof showAuditReminder === 'function' && typeof editAuditReport === 'function') {
      showAuditReminder();
      setTimeout(() => editAuditReport(recordId), 80);
    }
  } else if (recordType === 'task') {
    if (shouldShowMonDesktop()) {
      openMonTaskDetail(recordId);
    } else {
      monEditEntry(recordId);
    }
  } else if (recordType === 'schedule') {
    openMonScheduleModal(recordId);
  }
}

function dismissMonNotif(notifId) {
  const state = getMonNotifState();
  state.dismissedIds[notifId] = Date.now();
  saveMonNotifState(state);
  refreshMonNotifications();
}

function markAllMonNotifsRead() {
  const list = buildMonNotifications();
  const state = getMonNotifState();
  list.forEach(n => { state.readIds[n.id] = Date.now(); });
  saveMonNotifState(state);
  refreshMonNotifications();
}

function openMonNotifSettingsModal() {
  toggleMonNotifPanel(false);
  const modal = document.getElementById('monDtModal');
  const titleEl = document.getElementById('monDtModalTitle');
  const bodyEl = document.getElementById('monDtModalBody');
  if (!modal || !titleEl || !bodyEl) return;

  const cfg = getMonSettings();
  titleEl.textContent = '⚙️ Notification & Reminder Settings';

  bodyEl.innerHTML = `
    <div class="audit-form-grid">
      <div>
        <label>Audit "Due Soon" Alert (Days Before Expiry)</label>
        <input id="cfgAuditDueDays" type="number" min="1" max="180" value="${cfg.auditDueDays}">
      </div>
      <div>
        <label>Task "Due Soon" Alert (Days Before Deadline)</label>
        <input id="cfgTaskDueDays" type="number" min="0" max="60" value="${cfg.taskDueSoonDays}">
      </div>
      <div class="full" style="display:flex; flex-direction:column; gap:8px; margin-top:4px;">
        <label style="display:flex; align-items:center; gap:8px; cursor:pointer; font-weight:600;">
          <input id="cfgFixedAudit" type="checkbox" style="width:16px; height:16px;" ${cfg.useFixedAuditThreshold ? 'checked' : ''}>
          <span>Apply same Due Soon days to 1m / 3m / 6m short-term reports</span>
        </label>
        <label style="display:flex; align-items:center; gap:8px; cursor:pointer; font-weight:600;">
          <input id="cfgNotifAudExp" type="checkbox" style="width:16px; height:16px;" ${cfg.notifyAuditExpired ? 'checked' : ''}>
          <span>Audit Report Expired Alerts</span>
        </label>
        <label style="display:flex; align-items:center; gap:8px; cursor:pointer; font-weight:600;">
          <input id="cfgNotifAudDue" type="checkbox" style="width:16px; height:16px;" ${cfg.notifyAuditDue ? 'checked' : ''}>
          <span>Upcoming Retest / Due Soon Reminders</span>
        </label>
        <label style="display:flex; align-items:center; gap:8px; cursor:pointer; font-weight:600;">
          <input id="cfgNotifTskOvr" type="checkbox" style="width:16px; height:16px;" ${cfg.notifyTaskOverdue ? 'checked' : ''}>
          <span>Overdue Tasks Alerts</span>
        </label>
        <label style="display:flex; align-items:center; gap:8px; cursor:pointer; font-weight:600;">
          <input id="cfgNotifTskDue" type="checkbox" style="width:16px; height:16px;" ${cfg.notifyTaskDueSoon ? 'checked' : ''}>
          <span>Due Soon Tasks Alerts</span>
        </label>
        <label style="display:flex; align-items:center; gap:8px; cursor:pointer; font-weight:600;">
          <input id="cfgNotifTest" type="checkbox" style="width:16px; height:16px;" ${cfg.notifyTestingSchedule ? 'checked' : ''}>
          <span>Upcoming Testing Schedules Alerts</span>
        </label>
      </div>
    </div>
    <div class="audit-btn-row">
      <button type="button" class="audit-btn-primary" onclick="saveMonNotifSettingsFromModal()">✓ Save Settings</button>
      <button type="button" class="audit-btn-sec" onclick="resetMonNotifDismissed()">🔄 Restore Dismissed</button>
      <button type="button" class="audit-btn-sec" onclick="closeMonDtModal()">Cancel</button>
    </div>
  `;
  modal.classList.add('open');
}

function saveMonNotifSettingsFromModal() {
  const auditDueDays = Math.max(1, Number(document.getElementById('cfgAuditDueDays').value) || 30);
  const taskDueSoonDays = Math.max(0, Number(document.getElementById('cfgTaskDueDays').value) || 3);

  saveMonSettings({
    auditDueDays,
    taskDueSoonDays,
    useFixedAuditThreshold: Boolean(document.getElementById('cfgFixedAudit').checked),
    notifyAuditExpired: Boolean(document.getElementById('cfgNotifAudExp').checked),
    notifyAuditDue: Boolean(document.getElementById('cfgNotifAudDue').checked),
    notifyTaskOverdue: Boolean(document.getElementById('cfgNotifTskOvr').checked),
    notifyTaskDueSoon: Boolean(document.getElementById('cfgNotifTskDue').checked),
    notifyTestingSchedule: Boolean(document.getElementById('cfgNotifTest').checked)
  });

  closeMonDtModal();
  if (typeof renderAuditReports === 'function') renderAuditReports();
  if (typeof updateAuditBadges === 'function') updateAuditBadges(false);
  renderMonDashboard();
}

function resetMonNotifDismissed() {
  localStorage.removeItem(MON_NOTIF_STATE_KEY);
  refreshMonNotifications();
  alert('All dismissed & read notification states have been reset.');
}

/* =========================================================
   FEATURE 02: ADVANCED AUDIT CALENDAR & RECURRING SCHEDULES
========================================================= */
const MON_SCHEDULES_KEY = 'eeegpt_mon_schedules_v1';

let monAdvCalView = 'month';
let monAdvCalFilter = 'all';
let monAdvCalCursorDate = new Date();
let monAdvCalSelectedDate = '';
const monCalEventsCache = new Map();

function getMonSchedules() {
  try {
    const raw = localStorage.getItem(MON_SCHEDULES_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function saveMonSchedules(list) {
  localStorage.setItem(MON_SCHEDULES_KEY, JSON.stringify(list));
}

function toDateStr(d) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function addIntervalByRecurrence(dateObj, recurrence) {
  const d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
  if (recurrence === 'weekly') d.setDate(d.getDate() + 7);
  else if (recurrence === 'monthly') d.setMonth(d.getMonth() + 1);
  else if (recurrence === 'quarterly') d.setMonth(d.getMonth() + 3);
  else if (recurrence === 'half_yearly') d.setMonth(d.getMonth() + 6);
  else if (recurrence === 'yearly') d.setFullYear(d.getFullYear() + 1);
  else return null;
  return d;
}

function expandRecurringDates(startStr, recurrence, rangeStart, rangeEnd, maxCount = 60) {
  const base = monParseDate(startStr);
  if (!base) return [];
  const results = [];
  let cur = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  let guard = 0;

  if (!recurrence || recurrence === 'none') {
    if (cur >= rangeStart && cur <= rangeEnd) results.push(toDateStr(cur));
    return results;
  }

  while (cur <= rangeEnd && guard < maxCount) {
    if (cur >= rangeStart) results.push(toDateStr(cur));
    const next = addIntervalByRecurrence(cur, recurrence);
    if (!next || next <= cur) break;
    cur = next;
    guard++;
  }
  return results;
}

function getUpcomingScheduleOccurrences(daysAhead = 30) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate() + daysAhead);
  const schedules = getMonSchedules();
  const out = [];

  schedules.forEach(s => {
    const dates = expandRecurringDates(s.startDate, s.recurrence, today, end);
    dates.forEach(ds => {
      const dt = monParseDate(ds);
      const dayLeft = Math.round((dt - today) / 86400000);
      out.push({ schedule: s, date: ds, dayLeft });
    });
  });
  return out;
}

function buildMonCalendarEvents(rangeStart, rangeEnd, auditsInput, tasksInput) {
  const activeUnit = getMonActiveUnit();
  const audits = Array.isArray(auditsInput) ? auditsInput : getLinkedAuditList().filter(a => recordMatchesUnit(a, 'audit', activeUnit));
  const tasks = Array.isArray(tasksInput) ? tasksInput : getMonItems().filter(t => recordMatchesUnit(t, 'task', activeUnit));
  const schedules = getMonSchedules().filter(s => recordMatchesUnit(s, 'schedule', activeUnit));

  monCalEventsCache.clear();
  const events = [];
  let seq = 0;

  const pushEv = (ev) => {
    const evKey = 'cev_' + (++seq);
    const full = { ...ev, evKey };
    monCalEventsCache.set(evKey, full);
    events.push(full);
  };

  audits.forEach(r => {
    const st = (typeof evaluateReportStatus === 'function')
      ? evaluateReportStatus(r)
      : { dayLeft: null, level: 'excellent', label: 'Valid' };

    const expDateObj = monParseDate(r.expDate);
    if (expDateObj && expDateObj >= rangeStart && expDateObj <= rangeEnd) {
      let statusClass = 'c-green';
      if (st.level === 'expired') statusClass = 'c-red';
      else if (st.level === 'due') statusClass = 'c-amber';

      pushEv({
        date: r.expDate,
        category: 'audit',
        recordType: 'audit',
        recordId: r.id,
        statusClass,
        badge: st.label || 'Audit',
        title: r.name || 'Audit Report',
        shortLabel: `Audit: ${r.name}`,
        meta: [r.unit ? '🏭 ' + r.unit : '', r.rscId ? `RSC ID: ${r.rscId}` : 'Audit Expiry'].filter(Boolean).join(' • '),
        remarks: r.remarks || '',
        dayLeft: st.dayLeft
      });
    }

    if (expDateObj && st.level !== 'expired') {
      const thresh = (typeof getAlertThresholdDays === 'function') ? getAlertThresholdDays(r.freq) : 30;
      const remDate = new Date(expDateObj.getFullYear(), expDateObj.getMonth(), expDateObj.getDate() - thresh);
      if (remDate >= rangeStart && remDate <= rangeEnd) {
        const remStr = toDateStr(remDate);
        const remDays = getMonDayLeft(remStr);
        pushEv({
          date: remStr,
          category: 'retest',
          recordType: 'audit',
          recordId: r.id,
          statusClass: 'c-amber',
          badge: 'Retest Reminder',
          title: `Retest: ${r.name}`,
          shortLabel: `Retest: ${r.name}`,
          meta: [r.unit ? '🏭 ' + r.unit : '', `Expires ${monFormatShortDate(r.expDate)} (${thresh}d window)`].filter(Boolean).join(' • '),
          remarks: r.remarks || '',
          dayLeft: remDays
        });
      }
    }
  });

  tasks.forEach(t => {
    const dt = monParseDate(t.dueDate);
    if (!dt || dt < rangeStart || dt > rangeEnd) return;

    const days = getMonDayLeft(t.dueDate);
    const isTest = (typeof isTestingRelatedTask === 'function') && isTestingRelatedTask(t);
    const uName = getRecordUnit(t, 'task');
    let statusClass = isTest ? 'c-purple' : 'c-blue';
    let badge = isTest ? 'Testing Task' : 'Task Deadline';

    if (t.status === 'completed') {
      statusClass = 'c-green';
      badge = 'Completed';
    } else if (days !== null && days < 0) {
      statusClass = 'c-red';
      badge = 'Overdue';
    } else if (days !== null && days <= 3) {
      statusClass = 'c-amber';
      badge = days === 0 ? 'Due Today' : 'Due Soon';
    }

    pushEv({
      date: t.dueDate,
      category: isTest ? 'testing' : 'task',
      recordType: 'task',
      recordId: t.id,
      statusClass,
      badge,
      title: t.title || 'Task',
      shortLabel: `${isTest ? 'Test' : 'Task'}: ${t.title}`,
      meta: [uName ? '🏭 ' + uName : '', `${t.priority || 'Normal'} Priority`, t.location].filter(Boolean).join(' • '),
      remarks: t.remarks || '',
      dayLeft: days,
      taskStatus: t.status
    });
  });

  schedules.forEach(s => {
    const dates = expandRecurringDates(s.startDate, s.recurrence, rangeStart, rangeEnd);
    const uName = getRecordUnit(s, 'schedule');
    dates.forEach(ds => {
      const days = getMonDayLeft(ds);
      const recLabel = s.recurrence && s.recurrence !== 'none' ? `Recurring (${s.recurrence})` : 'Scheduled';
      pushEv({
        date: ds,
        category: s.category === 'audit' ? 'audit' : 'testing',
        recordType: 'schedule',
        recordId: s.id,
        statusClass: 'c-purple',
        badge: recLabel,
        title: s.title,
        shortLabel: `🧪 ${s.title}`,
        meta: [uName ? '🏭 ' + uName : '', s.category || 'Testing', s.location].filter(Boolean).join(' • '),
        remarks: s.notes || '',
        dayLeft: days,
        recurrence: s.recurrence
      });
    });
  });

  events.sort((a, b) => a.date.localeCompare(b.date));
  return events;
}

function openMonAdvCalendar(initialView, initialDate) {
  const modal = document.getElementById('monAdvCalModal');
  if (!modal) return;
  syncMonUnitDropdowns();
  if (initialView) monAdvCalView = initialView;
  if (initialDate) {
    monAdvCalSelectedDate = initialDate;
    const d = monParseDate(initialDate);
    if (d) monAdvCalCursorDate = d;
  } else {
    const now = new Date();
    monAdvCalCursorDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    monAdvCalSelectedDate = toDateStr(monAdvCalCursorDate);
  }
  modal.classList.add('open');
  syncMonAdvCalButtons();
  renderMonAdvCalendar();
}

function closeMonAdvCalendar() {
  const modal = document.getElementById('monAdvCalModal');
  if (modal) modal.classList.remove('open');
}

function syncMonAdvCalButtons() {
  document.querySelectorAll('.mon-adv-view-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.view === monAdvCalView);
  });
  document.querySelectorAll('.mon-adv-chip').forEach(b => {
    b.classList.toggle('active', b.dataset.cat === monAdvCalFilter);
  });
}

function setMonAdvCalView(viewMode) {
  monAdvCalView = viewMode;
  syncMonAdvCalButtons();
  renderMonAdvCalendar();
}

function setMonAdvCalFilter(cat) {
  monAdvCalFilter = cat;
  syncMonAdvCalButtons();
  renderMonAdvCalendar();
}

function shiftMonAdvCal(delta) {
  const d = monAdvCalCursorDate;
  if (monAdvCalView === 'month') {
    monAdvCalCursorDate = new Date(d.getFullYear(), d.getMonth() + delta, 1);
  } else if (monAdvCalView === 'week') {
    monAdvCalCursorDate = new Date(d.getFullYear(), d.getMonth(), d.getDate() + delta * 7);
  } else {
    monAdvCalCursorDate = new Date(d.getFullYear(), d.getMonth(), d.getDate() + delta * 14);
  }
  renderMonAdvCalendar();
}

function goTodayMonAdvCal() {
  const now = new Date();
  monAdvCalCursorDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  monAdvCalSelectedDate = toDateStr(monAdvCalCursorDate);
  renderMonAdvCalendar();
}

function selectMonAdvCalDate(dateStr) {
  monAdvCalSelectedDate = dateStr;
  renderMonAdvCalendar();
}

function filterCalEvents(list) {
  if (monAdvCalFilter === 'all') return list;
  return list.filter(e => e.category === monAdvCalFilter);
}

function renderMonAdvCalendar() {
  const bodyEl = document.getElementById('monAdvCalBody');
  const labelEl = document.getElementById('monAdvCalRangeLabel');
  if (!bodyEl || !labelEl) return;

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const todayStr = toDateStr(new Date());
  const cur = monAdvCalCursorDate;

  let rangeStart, rangeEnd;
  if (monAdvCalView === 'month') {
    rangeStart = new Date(cur.getFullYear(), cur.getMonth(), 1);
    rangeEnd = new Date(cur.getFullYear(), cur.getMonth() + 1, 0);
    labelEl.textContent = `${months[cur.getMonth()]} ${cur.getFullYear()}`;
  } else if (monAdvCalView === 'week') {
    const start = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() - cur.getDay());
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
    rangeStart = start;
    rangeEnd = end;
    labelEl.textContent = `${monFormatShortDate(toDateStr(start))} – ${monFormatShortDate(toDateStr(end))}`;
  } else {
    rangeStart = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() - 7);
    rangeEnd = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + 30);
    labelEl.textContent = `Agenda (${monFormatShortDate(toDateStr(rangeStart))} – ${monFormatShortDate(toDateStr(rangeEnd))})`;
  }

  const allEvents = filterCalEvents(buildMonCalendarEvents(rangeStart, rangeEnd));
  const byDate = {};
  allEvents.forEach(ev => {
    if (!byDate[ev.date]) byDate[ev.date] = [];
    byDate[ev.date].push(ev);
  });

  if (monAdvCalView === 'month') {
    const firstDay = rangeStart.getDay();
    const daysInMonth = rangeEnd.getDate();
    let html = `<div class="mon-adv-month-head">${weekdays.map(w => `<span>${w}</span>`).join('')}</div><div class="mon-adv-month-grid">`;

    for (let i = 0; i < firstDay; i++) {
      html += `<div class="mon-adv-cell empty"></div>`;
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const ds = `${cur.getFullYear()}-${pad2(cur.getMonth() + 1)}-${pad2(d)}`;
      const evs = byDate[ds] || [];
      const isToday = ds === todayStr;
      const isSel = ds === monAdvCalSelectedDate;

      const chips = evs.slice(0, 3).map(ev =>
        `<button type="button" class="mon-adv-evchip ${ev.statusClass}" onclick="event.stopPropagation(); openMonCalEventDetail('${ev.evKey}')">${monEsc(ev.title)}</button>`
      ).join('');
      const more = evs.length > 3 ? `<span class="mon-adv-more">+${evs.length - 3} more</span>` : '';

      html += `
        <div class="mon-adv-cell ${isToday ? 'is-today' : ''} ${isSel ? 'is-selected' : ''}" onclick="selectMonAdvCalDate('${ds}')">
          <div class="mon-adv-cell-num">${d}</div>
          <div class="mon-adv-cell-evs">${chips}${more}</div>
        </div>
      `;
    }
    html += `</div>`;
    bodyEl.innerHTML = html;
  } else if (monAdvCalView === 'week') {
    let html = `<div class="mon-adv-week-grid">`;
    for (let i = 0; i < 7; i++) {
      const day = new Date(rangeStart.getFullYear(), rangeStart.getMonth(), rangeStart.getDate() + i);
      const ds = toDateStr(day);
      const evs = byDate[ds] || [];
      const isToday = ds === todayStr;
      const isSel = ds === monAdvCalSelectedDate;

      html += `
        <div class="mon-adv-week-col ${isToday ? 'is-today' : ''} ${isSel ? 'is-selected' : ''}" onclick="selectMonAdvCalDate('${ds}')">
          <div class="mon-adv-week-head">
            <span>${weekdays[day.getDay()]}</span>
            <strong>${day.getDate()}</strong>
          </div>
          <div class="mon-adv-week-list">
            ${evs.length > 0
              ? evs.map(ev => `
                <button type="button" class="mon-adv-card ${ev.statusClass}" onclick="event.stopPropagation(); openMonCalEventDetail('${ev.evKey}')">
                  <small>${monEsc(ev.badge)}</small>
                  <strong>${monEsc(ev.title)}</strong>
                </button>`).join('')
              : '<span class="mon-adv-empty-col">—</span>'}
          </div>
        </div>
      `;
    }
    html += `</div>`;
    bodyEl.innerHTML = html;
  } else {
    const dates = Object.keys(byDate).sort();
    if (dates.length === 0) {
      bodyEl.innerHTML = `<div class="mon-notif-empty"><strong>No events in this date range</strong><p>Use "+ Schedule" above to add a recurring testing schedule or adjust filters/unit.</p></div>`;
    } else {
      bodyEl.innerHTML = `<div class="mon-adv-agenda-list">` + dates.map(ds => {
        const dt = monParseDate(ds);
        const dayName = dt ? weekdays[dt.getDay()] : '';
        const isToday = ds === todayStr;
        return `
          <div class="mon-adv-agenda-group ${isToday ? 'is-today' : ''}">
            <div class="mon-adv-agenda-date" onclick="selectMonAdvCalDate('${ds}')">
              <span>${dayName}, ${monFormatShortDate(ds)}</span>
              ${isToday ? '<em class="mon-adv-today-tag">TODAY</em>' : ''}
            </div>
            <div class="mon-adv-agenda-items">
              ${byDate[ds].map(ev => `
                <button type="button" class="mon-adv-agenda-item ${ev.statusClass}" onclick="openMonCalEventDetail('${ev.evKey}')">
                  <div class="mon-adv-agenda-left">
                    <span class="mon-adv-agenda-badge">${monEsc(ev.badge)}</span>
                    <strong>${monEsc(ev.title)}</strong>
                    <small>${monEsc(ev.meta)}</small>
                  </div>
                  <span class="mon-adv-agenda-arrow">›</span>
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }).join('') + `</div>`;
    }
  }

  renderMonAdvDayPanel(byDate[monAdvCalSelectedDate || todayStr] || [], monAdvCalSelectedDate || todayStr);
}

function renderMonAdvDayPanel(evs, dateStr) {
  const panel = document.getElementById('monAdvCalDayPanel');
  if (!panel) return;

  panel.innerHTML = `
    <div class="mon-adv-daypanel-head">
      <strong>📌 Activities on ${monFormatShortDate(dateStr)} (${evs.length})</strong>
      <button type="button" class="mon-dt-btn sec" onclick="openMonScheduleModal('', '${dateStr}')">＋ Add on this date</button>
    </div>
    ${evs.length === 0
      ? `<div style="font-size:12px; color:var(--m); padding:4px 0;">No audit deadlines, tasks, or testing schedules on this date.</div>`
      : `<div class="mon-adv-daypanel-list">${evs.map(ev => `
          <button type="button" class="mon-adv-day-pill ${ev.statusClass}" onclick="openMonCalEventDetail('${ev.evKey}')">
            <span class="mon-adv-agenda-badge">${monEsc(ev.badge)}</span>
            <strong>${monEsc(ev.title)}</strong>
            <small>${monEsc(ev.meta)}</small>
          </button>
        `).join('')}</div>`}
  `;
}

function openMonCalEventDetail(evKey) {
  const ev = monCalEventsCache.get(evKey);
  if (!ev) return;

  const modal = document.getElementById('monDtModal');
  const titleEl = document.getElementById('monDtModalTitle');
  const bodyEl = document.getElementById('monDtModalBody');
  if (!modal || !titleEl || !bodyEl) return;

  titleEl.textContent = '📅 Event Details';
  const dayTxt = ev.dayLeft === null || ev.dayLeft === undefined
    ? '—'
    : (ev.dayLeft < 0 ? `${Math.abs(ev.dayLeft)} day(s) overdue` : (ev.dayLeft === 0 ? 'Today' : `${ev.dayLeft} day(s) left`));

  let actionBtns = `<button type="button" class="audit-btn-sec" onclick="closeMonDtModal()">Close</button>`;
  if (ev.recordType === 'audit') {
    actionBtns = `
      <button type="button" class="audit-btn-primary" onclick="closeMonDtModal(); openAuditReportDetail('${ev.recordId}');">👁️ View Details &amp; Docs</button>
      <button type="button" class="audit-btn-sec" onclick="closeMonDtModal(); closeMonAdvCalendar(); ${shouldShowMonDesktop() ? `openMonDtAuditModal('${ev.recordId}')` : `showAuditReminder(); setTimeout(()=>editAuditReport('${ev.recordId}'), 80);`}">✏️ Edit / Renew</button>
      <button type="button" class="audit-btn-sec" onclick="closeMonDtModal()">Close</button>
    `;
  } else if (ev.recordType === 'task') {
    actionBtns = `
      <button type="button" class="audit-btn-primary" onclick="closeMonDtModal(); openMonTaskDetail('${ev.recordId}');">👁️ Task Details</button>
      <button type="button" class="audit-btn-sec" onclick="closeMonDtModal(); closeMonAdvCalendar(); ${shouldShowMonDesktop() ? `openMonDtTaskModal('${ev.recordId}')` : `monEditEntry('${ev.recordId}')`}">✏️ Edit Task</button>
      ${ev.taskStatus !== 'completed' ? `<button type="button" class="audit-btn-sec" onclick="monChangeStatus('${ev.recordId}', 'completed'); closeMonDtModal(); renderMonAdvCalendar();">✓ Mark Done</button>` : ''}
      <button type="button" class="audit-btn-sec" onclick="closeMonDtModal()">Close</button>
    `;
  } else if (ev.recordType === 'schedule') {
    actionBtns = `
      <button type="button" class="audit-btn-primary" onclick="openMonScheduleModal('${ev.recordId}')">✏️ Edit Schedule</button>
      <button type="button" class="audit-btn-sec" style="color:#dc2626; border-color:#fecaca;" onclick="deleteMonSchedule('${ev.recordId}')">🗑️ Delete</button>
      <button type="button" class="audit-btn-sec" onclick="closeMonDtModal()">Close</button>
    `;
  }

  bodyEl.innerHTML = `
    <div class="mon-cal-detail-card ${ev.statusClass}">
      <span class="mon-adv-agenda-badge">${monEsc(ev.badge)}</span>
      <h4 style="margin:6px 0 4px; font-size:16px;">${monEsc(ev.title)}</h4>
      <div style="font-size:12.5px; opacity:0.85;">📅 Date: <strong>${monFormatShortDate(ev.date)}</strong> (${dayTxt})</div>
      <div style="font-size:12.5px; margin-top:4px;">📌 Details: ${monEsc(ev.meta || '—')}</div>
      ${ev.remarks ? `<div style="font-size:12px; margin-top:6px; padding-top:6px; border-top:1px dashed rgba(0,0,0,0.12);">📝 ${monEsc(ev.remarks)}</div>` : ''}
    </div>
    <div class="audit-btn-row" style="margin-top:14px;">${actionBtns}</div>
  `;
  modal.classList.add('open');
}

function openMonScheduleModal(editId = '', defaultDate = '') {
  const modal = document.getElementById('monDtModal');
  const titleEl = document.getElementById('monDtModalTitle');
  const bodyEl = document.getElementById('monDtModalBody');
  if (!modal || !titleEl || !bodyEl) return;

  const item = editId ? getMonSchedules().find(x => x.id === editId) : null;
  const startVal = item ? item.startDate : (defaultDate || toDateStr(new Date()));
  const recVal = item ? (item.recurrence || 'none') : 'monthly';
  const catVal = item ? (item.category || 'testing') : 'testing';
  const activeUnit = getMonActiveUnit();
  const unitVal = item ? getRecordUnit(item, 'schedule') : ((activeUnit !== 'ALL' && activeUnit !== '__UNASSIGNED__') ? activeUnit : '');

  titleEl.textContent = item ? '✏️ Edit Testing Schedule' : '🧪 Add Testing / Recurring Schedule';
  bodyEl.innerHTML = `
    <div class="audit-form-grid">
      <div class="full">
        <label>Schedule Title *</label>
        <input id="schTitle" type="text" value="${monEsc(item ? item.title : '')}" placeholder="e.g. Monthly RCD / ELCB Trip Testing">
      </div>
      <div>
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <label style="margin:0;">Category</label>
          <button type="button" class="mon-dt-link-btn" style="font-size:10.5px;" onclick="openMonCategoryManager('schedule', '${editId || ''}')">🏷️ Rename / Add</button>
        </div>
        <select id="schCategory" style="margin-top:4px;">${renderMonCategoryOptions(catVal)}</select>
      </div>
      <div>
        <label>Recurrence</label>
        <select id="schRecurrence">
          <option value="none" ${recVal === 'none' ? 'selected' : ''}>One-Time</option>
          <option value="weekly" ${recVal === 'weekly' ? 'selected' : ''}>Weekly</option>
          <option value="monthly" ${recVal === 'monthly' ? 'selected' : ''}>Monthly</option>
          <option value="quarterly" ${recVal === 'quarterly' ? 'selected' : ''}>Quarterly (3M)</option>
          <option value="half_yearly" ${recVal === 'half_yearly' ? 'selected' : ''}>Half-Yearly (6M)</option>
          <option value="yearly" ${recVal === 'yearly' ? 'selected' : ''}>Yearly</option>
        </select>
      </div>
      <div>
        <label>Start / Event Date *</label>
        <input id="schStartDate" type="date" value="${monEsc(startVal)}">
      </div>
      <div>
        <label>Remind Before (Days)</label>
        <input id="schRemindDays" type="number" min="0" max="60" value="${item ? (item.reminderDays ?? 3) : 3}">
      </div>
      <div>
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <label style="margin:0;">Factory Unit</label>
          <button type="button" class="mon-dt-link-btn" style="font-size:10.5px;" onclick="openMonUnitsManager('schedule', '${editId || ''}')">🏭 Manage</button>
        </div>
        <select id="schUnit" style="margin-top:4px;">${renderMonUnitOptions(unitVal, true)}</select>
      </div>
      <div>
        <label>Panel / Location</label>
        <input id="schLocation" type="text" value="${monEsc(item ? item.location : '')}" placeholder="e.g. Main LT Panel">
      </div>
      <div class="full">
        <label>Notes</label>
        <input id="schNotes" type="text" value="${monEsc(item ? item.notes : '')}" placeholder="Test equipment or checklist note...">
      </div>
    </div>
    <div class="audit-btn-row">
      <button type="button" class="audit-btn-primary" onclick="saveMonScheduleModal('${editId || ''}')">${item ? '✓ Update Schedule' : '＋ Save Schedule'}</button>
      <button type="button" class="audit-btn-sec" onclick="closeMonDtModal()">Cancel</button>
    </div>
  `;
  modal.classList.add('open');
}

function saveMonScheduleModal(editId) {
  const title = document.getElementById('schTitle').value.trim();
  const category = document.getElementById('schCategory').value;
  const recurrence = document.getElementById('schRecurrence').value;
  const startDate = document.getElementById('schStartDate').value;
  const reminderDays = Math.max(0, Number(document.getElementById('schRemindDays').value) || 0);
  const unit = (document.getElementById('schUnit')?.value || '').trim();
  const location = document.getElementById('schLocation').value.trim();
  const notes = document.getElementById('schNotes').value.trim();

  if (!title || !startDate) {
    alert('Please enter Schedule Title and Start Date.');
    return;
  }

  const list = getMonSchedules();
  if (editId) {
    const idx = list.findIndex(x => x.id === editId);
    if (idx !== -1) {
      list[idx] = { ...list[idx], title, category, recurrence, startDate, reminderDays, unit, location, notes, updatedAt: Date.now() };
      if (typeof logMonActivity === 'function') {
        logMonActivity({ actionType: 'task_updated', actionLabel: 'Schedule Updated', recordType: 'schedule', recordId: editId, recordTitle: title, newValue: `${recurrence} (${startDate})` });
      }
    }
  } else {
    const newId = 'sch_' + Date.now();
    list.unshift({ id: newId, title, category, recurrence, startDate, reminderDays, unit, location, notes, createdAt: Date.now() });
    if (typeof logMonActivity === 'function') {
      logMonActivity({ actionType: 'task_created', actionLabel: 'Schedule Added', recordType: 'schedule', recordId: newId, recordTitle: title, newValue: [unit, `${recurrence} (${startDate})`].filter(Boolean).join(' • ') });
    }
  }

  saveMonSchedules(list);
  closeMonDtModal();
  renderMonDashboard();
  const advModal = document.getElementById('monAdvCalModal');
  if (advModal && advModal.classList.contains('open')) renderMonAdvCalendar();
}

function deleteMonSchedule(id) {
  if (!confirm('Delete this testing schedule?')) return;
  const all = getMonSchedules();
  const target = all.find(x => x.id === id);
  const list = all.filter(x => x.id !== id);
  saveMonSchedules(list);

  if (target && typeof logMonActivity === 'function') {
    logMonActivity({ actionType: 'record_deleted', actionLabel: 'Schedule Deleted', recordType: 'schedule', recordId: id, recordTitle: target.title, prevValue: target.startDate || '' });
  }

  closeMonDtModal();
  renderMonDashboard();
  const advModal = document.getElementById('monAdvCalModal');
  if (advModal && advModal.classList.contains('open')) renderMonAdvCalendar();
}

/* =========================================================
   CUSTOMIZABLE & RENAMEABLE CATEGORIES
========================================================= */
const MON_CATEGORIES_KEY = 'eeegpt_mon_categories_v1';

const DEFAULT_MON_CATEGORIES = [
  { id: 'testing', label: 'Testing Schedule' },
  { id: 'audit', label: 'Audit & Compliance' },
  { id: 'calibration', label: 'Calibration' },
  { id: 'maintenance', label: 'PM / Inspection' },
  { id: 'electrical', label: 'Electrical Safety' },
  { id: 'fire', label: 'Fire & Life Safety' }
];

function getMonCategories() {
  try {
    const raw = localStorage.getItem(MON_CATEGORIES_KEY);
    const list = raw ? JSON.parse(raw) : null;
    if (Array.isArray(list) && list.length > 0) return list;
  } catch (e) {}
  return DEFAULT_MON_CATEGORIES.map(c => ({ ...c }));
}

function saveMonCategories(list) {
  localStorage.setItem(MON_CATEGORIES_KEY, JSON.stringify(list));
}

function getMonCategoryLabel(catIdOrLabel) {
  if (!catIdOrLabel) return '';
  const list = getMonCategories();
  const found = list.find(c => c.id === catIdOrLabel || c.label === catIdOrLabel);
  return found ? found.label : catIdOrLabel;
}
window.getMonCategoryLabel = getMonCategoryLabel;

function renderMonCategoryOptions(selectedId) {
  const list = getMonCategories();
  const hasMatch = list.some(c => c.id === selectedId || c.label === selectedId);
  let html = list.map(c =>
    `<option value="${monEsc(c.id)}" ${(c.id === selectedId || c.label === selectedId) ? 'selected' : ''}>${monEsc(c.label)}</option>`
  ).join('');
  if (selectedId && !hasMatch) {
    html += `<option value="${monEsc(selectedId)}" selected>${monEsc(selectedId)}</option>`;
  }
  return html;
}
window.renderMonCategoryOptions = renderMonCategoryOptions;

function openMonCategoryManager(returnTo = '', returnEditId = '') {
  const modal = document.getElementById('monDtModal');
  const titleEl = document.getElementById('monDtModalTitle');
  const bodyEl = document.getElementById('monDtModalBody');
  if (!modal || !titleEl || !bodyEl) return;

  const list = getMonCategories();
  titleEl.textContent = '🏷️ Manage & Rename Categories';

  bodyEl.innerHTML = `
    <p style="font-size:12px; color:var(--m); margin:0 0 10px;">
      আপনার প্রয়োজন অনুযায়ী যেকোনো Category-এর নাম পরিবর্তন (Rename) করুন অথবা নতুন Category যোগ করুন।
    </p>
    <div style="display:flex; gap:6px; margin-bottom:12px;">
      <input id="newCatLabelInput" type="text" placeholder="New category name (e.g. Boiler / Substation)" style="height:38px; flex:1;">
      <button type="button" class="audit-btn-primary" style="flex:0 0 auto; height:38px; padding:0 14px;" onclick="addMonCategory('${monEsc(returnTo)}', '${monEsc(returnEditId)}')">＋ Add</button>
    </div>
    <div class="mon-cat-mgr-list">
      ${list.map((c, i) => `
        <div class="mon-cat-mgr-row">
          <input id="catRename_${i}" type="text" value="${monEsc(c.label)}" style="height:36px; flex:1; font-size:13px;">
          <button type="button" class="mon-dt-btn blue" style="height:36px;" onclick="renameMonCategory('${monEsc(c.id)}', 'catRename_${i}', '${monEsc(returnTo)}', '${monEsc(returnEditId)}')">✓ Rename</button>
          ${list.length > 1 ? `<button type="button" class="mon-dt-btn sec" style="height:36px; color:#dc2626;" onclick="deleteMonCategory('${monEsc(c.id)}', '${monEsc(returnTo)}', '${monEsc(returnEditId)}')">🗑️</button>` : ''}
        </div>
      `).join('')}
    </div>
    <div class="audit-btn-row" style="margin-top:12px;">
      <button type="button" class="audit-btn-sec" onclick="returnFromMonCategoryManager('${monEsc(returnTo)}', '${monEsc(returnEditId)}')">← Done / Back</button>
    </div>
  `;
  modal.classList.add('open');
}

function returnFromMonCategoryManager(returnTo, returnEditId) {
  if (returnTo === 'audit') openMonDtAuditModal(returnEditId);
  else if (returnTo === 'schedule') openMonScheduleModal(returnEditId);
  else if (returnTo === 'task') openMonDtTaskModal(returnEditId);
  else closeMonDtModal();
}

function renameMonCategory(catId, inputId, returnTo, returnEditId) {
  const newLabel = (document.getElementById(inputId)?.value || '').trim();
  if (!newLabel) {
    alert('Category name cannot be empty.');
    return;
  }
  const list = getMonCategories();
  const idx = list.findIndex(c => c.id === catId);
  if (idx !== -1) {
    list[idx].label = newLabel;
    saveMonCategories(list);
  }
  if (typeof renderAuditReports === 'function') renderAuditReports();
  renderMonDashboard();
  openMonCategoryManager(returnTo, returnEditId);
}

function addMonCategory(returnTo, returnEditId) {
  const input = document.getElementById('newCatLabelInput');
  const label = (input?.value || '').trim();
  if (!label) {
    alert('Please enter a category name.');
    return;
  }
  const list = getMonCategories();
  if (list.some(c => c.label.toLowerCase() === label.toLowerCase())) {
    alert('This category already exists.');
    return;
  }
  list.push({ id: 'cat_' + Date.now(), label });
  saveMonCategories(list);
  openMonCategoryManager(returnTo, returnEditId);
}

function deleteMonCategory(catId, returnTo, returnEditId) {
  if (!confirm('Remove this category from dropdown? Existing records will keep their text label.')) return;
  const list = getMonCategories();
  const removed = list.find(c => c.id === catId);
  const next = list.filter(c => c.id !== catId);
  if (next.length === 0) return;

  if (removed) {
    const audits = getLinkedAuditList();
    let audChanged = false;
    audits.forEach(a => {
      if (a.category === catId) { a.category = removed.label; audChanged = true; }
    });
    if (audChanged) {
      if (typeof saveAuditReportsToStorage === 'function') saveAuditReportsToStorage(audits);
      else localStorage.setItem('eeegpt_audit_reports_v1', JSON.stringify(audits));
    }
    const scheds = getMonSchedules();
    let schChanged = false;
    scheds.forEach(s => {
      if (s.category === catId) { s.category = removed.label; schChanged = true; }
    });
    if (schChanged) saveMonSchedules(scheds);
  }

  saveMonCategories(next);
  renderMonDashboard();
  openMonCategoryManager(returnTo, returnEditId);
}

/* =========================================================
   FEATURE 03: INDEXEDDB DOCUMENT VAULT & REPORT DETAIL VIEW
========================================================= */
const MON_IDB_NAME = 'eeegpt_mon_docs_db';
const MON_IDB_STORE = 'files';

function monIdbOpen() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }
    const req = indexedDB.open(MON_IDB_NAME, 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(MON_IDB_STORE)) {
        db.createObjectStore(MON_IDB_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function monIdbSaveFile(fileObj) {
  const db = await monIdbOpen();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(MON_IDB_STORE, 'readwrite');
    tx.objectStore(MON_IDB_STORE).put(fileObj);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

async function monIdbGetFile(id) {
  const db = await monIdbOpen();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(MON_IDB_STORE, 'readonly');
    const req = tx.objectStore(MON_IDB_STORE).get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

async function monIdbDeleteFile(id) {
  try {
    const db = await monIdbOpen();
    const tx = db.transaction(MON_IDB_STORE, 'readwrite');
    tx.objectStore(MON_IDB_STORE).delete(id);
  } catch (e) {}
}

function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return 'External Link';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1048576).toFixed(2) + ' MB';
}

function openAuditReportDetail(reportId) {
  const modal = document.getElementById('monDtModal');
  const titleEl = document.getElementById('monDtModalTitle');
  const bodyEl = document.getElementById('monDtModalBody');
  if (!modal || !titleEl || !bodyEl) return;

  const list = getLinkedAuditList();
  const r = list.find(x => x.id === reportId);
  if (!r) {
    alert('Audit report not found.');
    return;
  }

  const st = (typeof evaluateReportStatus === 'function')
    ? evaluateReportStatus(r)
    : { dayLeft: '—', level: 'excellent', label: 'Valid' };

  let statusCls = 'valid';
  if (st.level === 'expired') statusCls = 'expired';
  else if (st.level === 'due') statusCls = 'due';

  const freqMap = (typeof AUDIT_FREQ_LABELS !== 'undefined') ? AUDIT_FREQ_LABELS : {};
  const catLabel = r.category ? getMonCategoryLabel(r.category) : 'Audit & Compliance';
  const nextRetest = r.nextRetestDate || computeNextRetestDate(r.expDate, r.freq);
  const attachments = Array.isArray(r.attachments) ? r.attachments : [];
  const history = Array.isArray(r.history) ? r.history : [];

  titleEl.textContent = '📄 Audit Report Details';

  bodyEl.innerHTML = `
    <div class="mon-rep-det-head">
      <div>
        <div style="display:flex; flex-wrap:wrap; gap:5px; margin-bottom:6px;">
          <span class="mon-dt-badge ${statusCls}">${monEsc(st.label)}</span>
          <span class="mon-dt-pill-tag">🏷️ ${monEsc(catLabel)}</span>
          ${r.unit ? `<span class="mon-dt-pill-tag">🏭 ${monEsc(r.unit)}</span>` : ''}
        </div>
        <h4 style="margin:0; font-size:16px; color:var(--t);">${monEsc(r.name)}</h4>
        <div style="font-size:12px; color:var(--m); margin-top:3px;">RSC ID / Ref: <strong>${monEsc(r.rscId || '—')}</strong></div>
      </div>
    </div>

    <div class="mon-rep-det-grid">
      <div><small>Submission Date</small><strong>${monFormatShortDate(r.subDate)}</strong></div>
      <div><small>Expiry Date</small><strong>${monFormatShortDate(r.expDate)}</strong></div>
      <div><small>Re-Test Frequency</small><strong>${monEsc(freqMap[r.freq] || r.freq || '—')}</strong></div>
      <div><small>Next Retest Date</small><strong>${monFormatShortDate(nextRetest)}</strong></div>
      <div><small>Days Remaining</small><strong>${st.dayLeft === null || st.dayLeft === '—' ? '—' : (st.dayLeft < 0 ? `${st.dayLeft}d (Overdue)` : `${st.dayLeft}d left`)}</strong></div>
      <div><small>Documents</small><strong>${attachments.length} file(s)</strong></div>
    </div>

    ${r.remarks ? `<div class="mon-rep-rem-box"><strong>📝 Remarks:</strong> ${monEsc(r.remarks)}</div>` : ''}

    <div class="mon-rep-sec">
      <div class="mon-rep-sec-head">
        <strong>📎 PDF &amp; Supporting Documents</strong>
        <div style="display:flex; gap:6px;">
          <label class="mon-dt-btn blue" style="display:inline-flex; align-items:center; cursor:pointer;">
            ＋ Upload PDF/Doc
            <input type="file" multiple accept=".pdf,image/*,.doc,.docx,.xls,.xlsx" style="display:none;" onchange="handleAuditFileUpload('${r.id}', this.files)">
          </label>
          <button type="button" class="mon-dt-btn sec" onclick="addAuditDocUrl('${r.id}')">🔗 Add Link</button>
        </div>
      </div>

      ${attachments.length === 0
        ? `<div class="mon-rep-empty">No PDF or supporting document attached yet. Upload from device or add a cloud link.</div>`
        : `<div class="mon-att-list">${attachments.map(att => `
            <div class="mon-att-row">
              <div class="mon-att-info">
                <span>${att.source === 'url' ? '🔗' : (String(att.mime || '').includes('pdf') ? '📕' : '📄')}</span>
                <div>
                  <strong>${monEsc(att.name)}</strong>
                  <small>${att.source === 'url' ? 'Cloud URL' : `Device Vault • ${formatFileSize(att.size)}`}</small>
                </div>
              </div>
              <div class="mon-att-actions">
                <button type="button" onclick="viewAuditAttachment('${r.id}', '${att.id}')" title="View">👁️</button>
                <button type="button" onclick="downloadAuditAttachment('${r.id}', '${att.id}')" title="Download">⬇️</button>
                <button type="button" class="del" onclick="removeAuditAttachment('${r.id}', '${att.id}')" title="Remove">🗑️</button>
              </div>
            </div>
          `).join('')}</div>`}
    </div>

    <div class="mon-rep-sec">
      <div class="mon-rep-sec-head">
        <strong>🕘 Previous Testing &amp; Renewal History (${history.length})</strong>
      </div>
      ${history.length === 0
        ? `<div class="mon-rep-empty">No previous renewal history recorded yet.</div>`
        : `<div class="mon-hist-list">${history.map(h => `
            <div class="mon-hist-row">
              <span class="mon-hist-badge">${monEsc(h.action || 'Updated')}</span>
              <div class="mon-hist-body">
                <strong>Sub: ${monFormatShortDate(h.subDate)} → Exp: ${monFormatShortDate(h.expDate)}</strong>
                <small>${new Date(h.date || Date.now()).toLocaleDateString('en-GB')} ${h.rscId ? '• RSC: ' + monEsc(h.rscId) : ''} ${h.remarks ? '• ' + monEsc(h.remarks) : ''}</small>
              </div>
            </div>
          `).join('')}</div>`}
    </div>

    <div class="audit-btn-row" style="margin-top:14px;">
      <button type="button" class="audit-btn-primary" onclick="openRenewAuditModal('${r.id}')">🔄 Renew Report</button>
      <button type="button" class="audit-btn-sec" onclick="openMonDtAuditModal('${r.id}')">✏️ Edit Info</button>
      <button type="button" class="audit-btn-sec" onclick="closeMonDtModal()">Close</button>
    </div>
  `;
  modal.classList.add('open');
}

window.openAuditReportDetail = openAuditReportDetail;

async function handleAuditFileUpload(reportId, fileList) {
  if (!fileList || fileList.length === 0) return;
  const list = getLinkedAuditList();
  const idx = list.findIndex(x => x.id === reportId);
  if (idx === -1) return;

  if (!Array.isArray(list[idx].attachments)) list[idx].attachments = [];

  for (const file of Array.from(fileList)) {
    if (file.size > 20 * 1024 * 1024) {
      alert(`"${file.name}" is larger than 20 MB. For huge files, please use "Add Link" (Google Drive/Cloud URL).`);
      continue;
    }
    const attId = 'att_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    try {
      await monIdbSaveFile({
        id: attId,
        name: file.name,
        mime: file.type || 'application/octet-stream',
        size: file.size,
        blob: file
      });
      list[idx].attachments.push({
        id: attId,
        name: file.name,
        mime: file.type || 'application/octet-stream',
        size: file.size,
        source: 'idb',
        addedAt: Date.now()
      });
      if (typeof logMonActivity === 'function') {
        logMonActivity({ actionType: 'document_uploaded', actionLabel: 'Document Uploaded', recordType: 'audit', recordId: reportId, recordTitle: list[idx].name, newValue: file.name });
      }
    } catch (err) {
      alert('Failed to store file: ' + err.message);
    }
  }

  if (typeof saveAuditReportsToStorage === 'function') saveAuditReportsToStorage(list);
  else localStorage.setItem('eeegpt_audit_reports_v1', JSON.stringify(list));

  if (typeof renderAuditReports === 'function') renderAuditReports();
  renderMonDashboard();
  openAuditReportDetail(reportId);
}

function addAuditDocUrl(reportId) {
  const url = prompt('Paste PDF or Document Link (e.g. Google Drive / OneDrive URL):');
  if (!url || !url.trim()) return;
  const cleanUrl = url.trim();
  const name = prompt('Document Label / Name:', 'Audit Report PDF') || 'Document Link';

  const list = getLinkedAuditList();
  const idx = list.findIndex(x => x.id === reportId);
  if (idx === -1) return;
  if (!Array.isArray(list[idx].attachments)) list[idx].attachments = [];

  list[idx].attachments.push({
    id: 'att_' + Date.now(),
    name: name.trim(),
    mime: 'url',
    size: 0,
    source: 'url',
    url: cleanUrl,
    addedAt: Date.now()
  });

  if (typeof logMonActivity === 'function') {
    logMonActivity({ actionType: 'document_uploaded', actionLabel: 'Document Link Added', recordType: 'audit', recordId: reportId, recordTitle: list[idx].name, newValue: name.trim() });
  }

  if (typeof saveAuditReportsToStorage === 'function') saveAuditReportsToStorage(list);
  else localStorage.setItem('eeegpt_audit_reports_v1', JSON.stringify(list));

  if (typeof renderAuditReports === 'function') renderAuditReports();
  renderMonDashboard();
  openAuditReportDetail(reportId);
}

async function viewAuditAttachment(reportId, attId) {
  const r = getLinkedAuditList().find(x => x.id === reportId);
  const att = r && Array.isArray(r.attachments) ? r.attachments.find(a => a.id === attId) : null;
  if (!att) return;

  if (att.source === 'url' && att.url) {
    window.open(att.url, '_blank', 'noopener');
    return;
  }

  try {
    const fileRec = await monIdbGetFile(attId);
    if (!fileRec || !fileRec.blob) {
      alert('File not found in this device’s local vault (if uploaded on another device, please attach a Cloud URL).');
      return;
    }
    const blobUrl = URL.createObjectURL(fileRec.blob);
    window.open(blobUrl, '_blank');
  } catch (err) {
    alert('Cannot open file: ' + err.message);
  }
}

async function downloadAuditAttachment(reportId, attId) {
  const r = getLinkedAuditList().find(x => x.id === reportId);
  const att = r && Array.isArray(r.attachments) ? r.attachments.find(a => a.id === attId) : null;
  if (!att) return;

  if (att.source === 'url' && att.url) {
    window.open(att.url, '_blank', 'noopener');
    return;
  }

  try {
    const fileRec = await monIdbGetFile(attId);
    if (!fileRec || !fileRec.blob) {
      alert('File not found on this device.');
      return;
    }
    const blobUrl = URL.createObjectURL(fileRec.blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = att.name || 'document';
    a.click();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 3000);
  } catch (err) {
    alert('Download failed: ' + err.message);
  }
}

async function removeAuditAttachment(reportId, attId) {
  if (!confirm('Remove this document attachment?')) return;
  const list = getLinkedAuditList();
  const idx = list.findIndex(x => x.id === reportId);
  if (idx === -1) return;

  const targetAtt = (list[idx].attachments || []).find(a => a.id === attId);
  list[idx].attachments = (list[idx].attachments || []).filter(a => a.id !== attId);
  await monIdbDeleteFile(attId);

  if (targetAtt && typeof logMonActivity === 'function') {
    logMonActivity({ actionType: 'record_deleted', actionLabel: 'Document Removed', recordType: 'audit', recordId: reportId, recordTitle: list[idx].name, prevValue: targetAtt.name });
  }

  if (typeof saveAuditReportsToStorage === 'function') saveAuditReportsToStorage(list);
  else localStorage.setItem('eeegpt_audit_reports_v1', JSON.stringify(list));

  if (typeof renderAuditReports === 'function') renderAuditReports();
  renderMonDashboard();
  openAuditReportDetail(reportId);
}

function openRenewAuditModal(reportId) {
  const modal = document.getElementById('monDtModal');
  const titleEl = document.getElementById('monDtModalTitle');
  const bodyEl = document.getElementById('monDtModalBody');
  const r = getLinkedAuditList().find(x => x.id === reportId);
  if (!modal || !titleEl || !bodyEl || !r) return;

  const todayStr = toDateStr(new Date());
  titleEl.textContent = '🔄 Renew Audit Report';

  bodyEl.innerHTML = `
    <div style="font-size:12.5px; margin-bottom:10px; padding:8px 10px; background:#f0fdf4; border:1px solid #bbf7d0; border-radius:8px; color:#065f46;">
      <strong>${monEsc(r.name)}</strong><br>
      Previous Validity: ${monFormatShortDate(r.subDate)} → ${monFormatShortDate(r.expDate)} (will be saved to History)
    </div>
    <div class="audit-form-grid">
      <div>
        <label>New Submission Date *</label>
        <input id="renSubDate" type="date" value="${todayStr}" onchange="autoCalcRenewExp('${monEsc(r.freq || '1y')}')">
      </div>
      <div>
        <label>New Expiry Date *</label>
        <input id="renExpDate" type="date" value="">
      </div>
      <div>
        <label>RSC ID / Ref No</label>
        <input id="renRscId" type="text" value="${monEsc(r.rscId || '')}">
      </div>
      <div>
        <label>Renewal Remarks</label>
        <input id="renRemarks" type="text" placeholder="e.g. Renewed &amp; submitted to RSC portal">
      </div>
    </div>
    <div class="audit-btn-row" style="margin-top:14px;">
      <button type="button" class="audit-btn-primary" onclick="confirmRenewAudit('${r.id}')">✓ Confirm Renewal</button>
      <button type="button" class="audit-btn-sec" onclick="openAuditReportDetail('${r.id}')">← Back</button>
    </div>
  `;
  autoCalcRenewExp(r.freq || '1y');
  modal.classList.add('open');
}

function autoCalcRenewExp(freq) {
  const subVal = document.getElementById('renSubDate')?.value;
  const expEl = document.getElementById('renExpDate');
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
  expEl.value = toDateStr(d);
}

function confirmRenewAudit(reportId) {
  const newSub = document.getElementById('renSubDate').value;
  const newExp = document.getElementById('renExpDate').value;
  const newRsc = document.getElementById('renRscId').value.trim();
  const newRem = document.getElementById('renRemarks').value.trim();

  if (!newSub || !newExp) {
    alert('Please select New Submission Date and Expiry Date.');
    return;
  }

  const list = getLinkedAuditList();
  const idx = list.findIndex(x => x.id === reportId);
  if (idx === -1) return;

  const prev = list[idx];
  const history = Array.isArray(prev.history) ? [...prev.history] : [];
  history.unshift({
    id: 'hist_' + Date.now(),
    date: Date.now(),
    action: 'Renewed',
    subDate: prev.subDate,
    expDate: prev.expDate,
    rscId: prev.rscId || '',
    remarks: prev.remarks || ''
  });

  list[idx] = {
    ...prev,
    subDate: newSub,
    expDate: newExp,
    nextRetestDate: computeNextRetestDate(newExp, prev.freq || '1y'),
    rscId: newRsc,
    remarks: newRem || prev.remarks,
    history
  };

  if (typeof logMonActivity === 'function') {
    logMonActivity({
      actionType: 'report_renewed',
      actionLabel: 'Report Renewed',
      recordType: 'audit',
      recordId: reportId,
      recordTitle: prev.name,
      prevValue: `Exp: ${prev.expDate}`,
      newValue: `Exp: ${newExp}`
    });
  }

  if (typeof saveAuditReportsToStorage === 'function') saveAuditReportsToStorage(list);
  else localStorage.setItem('eeegpt_audit_reports_v1', JSON.stringify(list));

  if (typeof syncAuditToFirebase === 'function') syncAuditToFirebase();
  if (typeof renderAuditReports === 'function') renderAuditReports();
  if (typeof updateAuditBadges === 'function') updateAuditBadges(false);
  renderMonDashboard();
  openAuditReportDetail(reportId);
}

/* =========================================================
   FEATURE 04: TASK DETAIL VIEW, PROGRESS & ATTACHMENTS
========================================================= */
function openMonTaskDetail(taskId) {
  const modal = document.getElementById('monDtModal');
  const titleEl = document.getElementById('monDtModalTitle');
  const bodyEl = document.getElementById('monDtModalBody');
  if (!modal || !titleEl || !bodyEl) return;

  const t = getMonItems().find(x => x.id === taskId);
  if (!t) return;

  const days = getMonDayLeft(t.dueDate);
  const isOverdue = isTaskOverdue(t);
  const prog = Number(t.progress ?? (t.status === 'completed' ? 100 : 0));
  const catLabel = t.category ? getMonCategoryLabel(t.category) : 'Task';
  const unitName = getRecordUnit(t, 'task');
  const attachments = Array.isArray(t.attachments) ? t.attachments : [];
  const history = Array.isArray(t.history) ? t.history : [];

  const statusTextMap = { wip: 'Work in Progress', pending: 'Pending', on_hold: 'On Hold', completed: 'Completed' };
  const statusCls = isOverdue ? 'expired' : (t.status === 'completed' ? 'valid' : 'due');

  titleEl.textContent = '📌 Task Details & Progress';

  bodyEl.innerHTML = `
    <div class="mon-rep-det-head">
      <div style="display:flex; flex-wrap:wrap; gap:5px; margin-bottom:6px;">
        <span class="mon-dt-badge ${statusCls}">${isOverdue ? 'Overdue' : (statusTextMap[t.status] || t.status)}</span>
        ${unitName ? `<span class="mon-dt-pill-tag">🏭 ${monEsc(unitName)}</span>` : ''}
        <span class="mon-dt-pill-tag">🏷️ ${monEsc(catLabel)}</span>
        <span class="mon-dt-prio-pill ${String(t.priority || 'Normal').toLowerCase()}">${monEsc(t.priority || 'Normal')}</span>
      </div>
      <h4 style="margin:0; font-size:16px; color:var(--t);">${monEsc(t.title)}</h4>
      ${t.description ? `<p style="margin:5px 0 0; font-size:12.5px; color:var(--m);">${monEsc(t.description)}</p>` : ''}
    </div>

    <div class="mon-rep-det-grid">
      <div><small>Assigned Person</small><strong>${monEsc(t.assignedTo || 'Unassigned')}</strong></div>
      <div><small>Panel / Location</small><strong>${monEsc(t.location || '—')}</strong></div>
      <div><small>Created By</small><strong>${monEsc(t.createdBy || getMonDisplayName())}</strong></div>
      <div><small>Start Date</small><strong>${monFormatShortDate(t.startDate)}</strong></div>
      <div><small>Due Date</small><strong>${monFormatShortDate(t.dueDate)}</strong></div>
      <div><small>Timeline</small><strong>${t.status === 'completed' ? 'Done' : (days === null ? '—' : (days < 0 ? `${days}d Overdue` : `${days}d left`))}</strong></div>
    </div>

    <div class="mon-task-prog-box">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <strong style="font-size:12.5px;">📊 Task Progress: <span id="dtTaskDetProgLbl">${prog}%</span></strong>
        <button type="button" class="mon-dt-btn green" onclick="saveTaskQuickProgress('${t.id}')">✓ Update Progress</button>
      </div>
      <input id="dtTaskDetProgRange" type="range" min="0" max="100" step="5" value="${prog}" oninput="document.getElementById('dtTaskDetProgLbl').textContent=this.value+'%'" style="width:100%; height:auto;">
    </div>

    ${t.remarks ? `<div class="mon-rep-rem-box" style="margin-top:10px;"><strong>📝 Remarks:</strong> ${monEsc(t.remarks)}</div>` : ''}

    <div class="mon-rep-sec">
      <div class="mon-rep-sec-head">
        <strong>📎 Task Attachments (${attachments.length})</strong>
        <div style="display:flex; gap:6px;">
          <label class="mon-dt-btn blue" style="display:inline-flex; align-items:center; cursor:pointer;">
            ＋ Upload File
            <input type="file" multiple accept=".pdf,image/*,.doc,.docx,.xls,.xlsx" style="display:none;" onchange="handleTaskFileUpload('${t.id}', this.files)">
          </label>
          <button type="button" class="mon-dt-btn sec" onclick="addTaskDocUrl('${t.id}')">🔗 Add Link</button>
        </div>
      </div>

      ${attachments.length === 0
        ? `<div class="mon-rep-empty">No files attached to this task yet.</div>`
        : `<div class="mon-att-list">${attachments.map(att => `
            <div class="mon-att-row">
              <div class="mon-att-info">
                <span>${att.source === 'url' ? '🔗' : '📄'}</span>
                <div>
                  <strong>${monEsc(att.name)}</strong>
                  <small>${att.source === 'url' ? 'Cloud URL' : `Device Vault • ${formatFileSize(att.size)}`}</small>
                </div>
              </div>
              <div class="mon-att-actions">
                <button type="button" onclick="viewTaskAttachment('${t.id}', '${att.id}')" title="View">👁️</button>
                <button type="button" onclick="downloadTaskAttachment('${t.id}', '${att.id}')" title="Download">⬇️</button>
                <button type="button" class="del" onclick="removeTaskAttachment('${t.id}', '${att.id}')" title="Remove">🗑️</button>
              </div>
            </div>
          `).join('')}</div>`}
    </div>

    <div class="mon-rep-sec">
      <div class="mon-rep-sec-head">
        <strong>🕘 Task Update History (${history.length})</strong>
      </div>
      ${history.length === 0
        ? `<div class="mon-rep-empty">No update history recorded yet.</div>`
        : `<div class="mon-hist-list">${history.map(h => `
            <div class="mon-hist-row">
              <span class="mon-hist-badge">${h.progress ?? 0}%</span>
              <div class="mon-hist-body">
                <strong>${monEsc(h.action || 'Updated')}</strong>
                <small>${new Date(h.date || Date.now()).toLocaleString('en-GB')} ${h.by ? '• By ' + monEsc(h.by) : ''}</small>
              </div>
            </div>
          `).join('')}</div>`}
    </div>

    <div class="audit-btn-row" style="margin-top:14px;">
      <button type="button" class="audit-btn-primary" onclick="openMonDtTaskModal('${t.id}')">✏️ Full Edit</button>
      <button type="button" class="audit-btn-sec" onclick="closeMonDtModal()">Close</button>
    </div>
  `;
  modal.classList.add('open');
}

function saveTaskQuickProgress(taskId) {
  const val = Math.max(0, Math.min(100, Number(document.getElementById('dtTaskDetProgRange')?.value) || 0));
  const list = getMonItems();
  const idx = list.findIndex(x => x.id === taskId);
  if (idx === -1) return;

  const prev = list[idx];
  const nextStatus = val === 100 ? 'completed' : (prev.status === 'completed' ? 'wip' : prev.status);
  const history = Array.isArray(prev.history) ? [...prev.history] : [];
  history.unshift({
    id: 'th_' + Date.now(),
    date: Date.now(),
    by: getMonDisplayName(),
    action: `Progress: ${prev.progress ?? 0}% → ${val}%`,
    progress: val
  });

  list[idx] = { ...prev, progress: val, status: nextStatus, history, updatedAt: Date.now() };
  saveMonItems(list);

  if (typeof logMonActivity === 'function') {
    const isCompletedNow = nextStatus === 'completed' && prev.status !== 'completed';
    logMonActivity({
      actionType: isCompletedNow ? 'task_completed' : 'task_updated',
      actionLabel: isCompletedNow ? 'Task Completed' : 'Task Progress Updated',
      recordType: 'task',
      recordId: taskId,
      recordTitle: prev.title,
      prevValue: `${prev.progress ?? 0}%`,
      newValue: `${val}%`
    });
  }

  renderMonDashboard();
  openMonTaskDetail(taskId);
}

async function handleTaskFileUpload(taskId, fileList) {
  if (!fileList || fileList.length === 0) return;
  const list = getMonItems();
  const idx = list.findIndex(x => x.id === taskId);
  if (idx === -1) return;
  if (!Array.isArray(list[idx].attachments)) list[idx].attachments = [];

  for (const file of Array.from(fileList)) {
    if (file.size > 20 * 1024 * 1024) {
      alert(`"${file.name}" exceeds 20 MB. Please use "Add Link".`);
      continue;
    }
    const attId = 'tatt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    try {
      await monIdbSaveFile({ id: attId, name: file.name, mime: file.type || 'application/octet-stream', size: file.size, blob: file });
      list[idx].attachments.push({ id: attId, name: file.name, mime: file.type || 'application/octet-stream', size: file.size, source: 'idb', addedAt: Date.now() });
      if (typeof logMonActivity === 'function') {
        logMonActivity({ actionType: 'document_uploaded', actionLabel: 'Task Document Uploaded', recordType: 'task', recordId: taskId, recordTitle: list[idx].title, newValue: file.name });
      }
    } catch (err) {
      alert('Failed to store file: ' + err.message);
    }
  }
  saveMonItems(list);
  renderMonDashboard();
  openMonTaskDetail(taskId);
}

function addTaskDocUrl(taskId) {
  const url = prompt('Paste Document / Photo Link:');
  if (!url || !url.trim()) return;
  const name = prompt('Label / Name:', 'Task Attachment') || 'Task Link';
  const list = getMonItems();
  const idx = list.findIndex(x => x.id === taskId);
  if (idx === -1) return;
  if (!Array.isArray(list[idx].attachments)) list[idx].attachments = [];
  list[idx].attachments.push({ id: 'tatt_' + Date.now(), name: name.trim(), mime: 'url', size: 0, source: 'url', url: url.trim(), addedAt: Date.now() });
  if (typeof logMonActivity === 'function') {
    logMonActivity({ actionType: 'document_uploaded', actionLabel: 'Task Link Added', recordType: 'task', recordId: taskId, recordTitle: list[idx].title, newValue: name.trim() });
  }
  saveMonItems(list);
  renderMonDashboard();
  openMonTaskDetail(taskId);
}

async function viewTaskAttachment(taskId, attId) {
  const t = getMonItems().find(x => x.id === taskId);
  const att = t && Array.isArray(t.attachments) ? t.attachments.find(a => a.id === attId) : null;
  if (!att) return;
  if (att.source === 'url' && att.url) { window.open(att.url, '_blank', 'noopener'); return; }
  const rec = await monIdbGetFile(attId);
  if (!rec || !rec.blob) { alert('File not found on this device.'); return; }
  window.open(URL.createObjectURL(rec.blob), '_blank');
}

async function downloadTaskAttachment(taskId, attId) {
  const t = getMonItems().find(x => x.id === taskId);
  const att = t && Array.isArray(t.attachments) ? t.attachments.find(a => a.id === attId) : null;
  if (!att) return;
  if (att.source === 'url' && att.url) { window.open(att.url, '_blank', 'noopener'); return; }
  const rec = await monIdbGetFile(attId);
  if (!rec || !rec.blob) { alert('File not found on this device.'); return; }
  const u = URL.createObjectURL(rec.blob);
  const a = document.createElement('a');
  a.href = u;
  a.download = att.name || 'attachment';
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 3000);
}

async function removeTaskAttachment(taskId, attId) {
  if (!confirm('Remove this task attachment?')) return;
  const list = getMonItems();
  const idx = list.findIndex(x => x.id === taskId);
  if (idx === -1) return;
  const targetAtt = (list[idx].attachments || []).find(a => a.id === attId);
  list[idx].attachments = (list[idx].attachments || []).filter(a => a.id !== attId);
  await monIdbDeleteFile(attId);
  if (targetAtt && typeof logMonActivity === 'function') {
    logMonActivity({ actionType: 'record_deleted', actionLabel: 'Task Document Removed', recordType: 'task', recordId: taskId, recordTitle: list[idx].title, prevValue: targetAtt.name });
  }
  saveMonItems(list);
  renderMonDashboard();
  openMonTaskDetail(taskId);
}

/* =========================================================
   FEATURE 05: SYSTEM ACTIVITY LOG ENGINE
========================================================= */
const MON_ACTIVITY_LOG_KEY = 'eeegpt_mon_activity_log_v1';
const MON_ACTIVITY_MAX = 500;

function getMonActivityLogs() {
  try {
    const raw = localStorage.getItem(MON_ACTIVITY_LOG_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function saveMonActivityLogs(list) {
  const trimmed = Array.isArray(list) ? list.slice(0, MON_ACTIVITY_MAX) : [];
  localStorage.setItem(MON_ACTIVITY_LOG_KEY, JSON.stringify(trimmed));
}

function logMonActivity({
  actionType = 'system',
  actionLabel = 'Updated',
  recordType = 'system',
  recordId = '',
  recordTitle = '',
  prevValue = '',
  newValue = '',
  user = ''
} = {}) {
  const list = getMonActivityLogs();
  const actor = (user || (typeof getMonDisplayName === 'function' ? getMonDisplayName() : 'User')).trim();
  list.unshift({
    id: 'act_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    user: actor,
    actionType,
    actionLabel,
    recordType,
    recordId,
    recordTitle: recordTitle || 'Record',
    prevValue: prevValue ? String(prevValue) : '',
    newValue: newValue ? String(newValue) : '',
    timestamp: Date.now()
  });
  saveMonActivityLogs(list);
}

window.getMonActivityLogs = getMonActivityLogs;
window.logMonActivity = logMonActivity;

function openMonActivityLogModal() {
  const modal = document.getElementById('monActLogModal');
  if (!modal) return;
  modal.classList.add('open');
  renderMonActivityLogModal();
}

function closeMonActivityLogModal() {
  const modal = document.getElementById('monActLogModal');
  if (modal) modal.classList.remove('open');
}

function openActivityLogRecord(recordType, recordId) {
  if (!recordId) return;
  if (recordType === 'audit') {
    const exists = getLinkedAuditList().some(r => r.id === recordId);
    if (!exists) { alert('This audit report has already been deleted.'); return; }
    closeMonActivityLogModal();
    if (typeof openAuditReportDetail === 'function') openAuditReportDetail(recordId);
  } else if (recordType === 'task') {
    const exists = getMonItems().some(t => t.id === recordId);
    if (!exists) { alert('This task has already been deleted.'); return; }
    closeMonActivityLogModal();
    if (typeof openMonTaskDetail === 'function') openMonTaskDetail(recordId);
  } else if (recordType === 'schedule') {
    const exists = getMonSchedules().some(s => s.id === recordId);
    if (!exists) { alert('This schedule has already been deleted.'); return; }
    closeMonActivityLogModal();
    if (typeof openMonScheduleModal === 'function') openMonScheduleModal(recordId);
  }
}

function getActLogStyleMeta(actionType) {
  switch (actionType) {
    case 'report_added':
    case 'task_created':
    case 'task_completed':
      return { cls: 'type-green', ico: actionType === 'task_completed' ? '✅' : '➕' };
    case 'report_renewed':
      return { cls: 'type-purple', ico: '🔄' };
    case 'deadline_changed':
    case 'task_assigned':
      return { cls: 'type-amber', ico: actionType === 'deadline_changed' ? '📅' : '👤' };
    case 'document_uploaded':
      return { cls: 'type-blue', ico: '📎' };
    case 'record_deleted':
      return { cls: 'type-red', ico: '🗑️' };
    default:
      return { cls: 'type-blue', ico: '✏️' };
  }
}

function renderMonActivityLogModal() {
  const listEl = document.getElementById('monActLogList');
  const countEl = document.getElementById('monActLogCountPill');
  if (!listEl) return;

  const logs = getMonActivityLogs();
  const search = (document.getElementById('monActLogSearch')?.value || '').trim().toLowerCase();
  const filter = document.getElementById('monActLogFilter')?.value || 'all';

  const existingAudits = new Set(getLinkedAuditList().map(r => r.id));
  const existingTasks = new Set(getMonItems().map(t => t.id));
  const existingScheds = new Set(getMonSchedules().map(s => s.id));

  const filtered = logs.filter(item => {
    if (filter === 'report' && !['report_added', 'report_updated', 'report_renewed'].includes(item.actionType)) return false;
    if (filter === 'task' && !['task_created', 'task_updated', 'task_assigned', 'task_completed'].includes(item.actionType)) return false;
    if (filter === 'deadline' && item.actionType !== 'deadline_changed') return false;
    if (filter === 'document' && item.actionType !== 'document_uploaded') return false;
    if (filter === 'deleted' && item.actionType !== 'record_deleted') return false;

    if (search) {
      const hay = `${item.user} ${item.actionLabel} ${item.recordTitle} ${item.prevValue} ${item.newValue}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  if (countEl) countEl.textContent = `${filtered.length} Event${filtered.length === 1 ? '' : 's'}`;

  if (filtered.length === 0) {
    listEl.innerHTML = `
      <div class="mon-notif-empty">
        <div style="font-size:28px; margin-bottom:6px;">🕘</div>
        <strong>No activity recorded yet</strong>
        <p>Creating, updating, renewing, assigning, or deleting reports, tasks, or documents will appear here.</p>
      </div>
    `;
    return;
  }

  listEl.innerHTML = filtered.map(item => {
    const meta = getActLogStyleMeta(item.actionType);
    const dt = new Date(item.timestamp);
    const timeStr = isNaN(dt.getTime()) ? '—' : dt.toLocaleString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    const isAlive = (item.recordType === 'audit' && existingAudits.has(item.recordId)) ||
      (item.recordType === 'task' && existingTasks.has(item.recordId)) ||
      (item.recordType === 'schedule' && existingScheds.has(item.recordId));

    const titleHtml = isAlive
      ? `<span class="mon-dt-rep-link" onclick="openActivityLogRecord('${monEsc(item.recordType)}', '${monEsc(item.recordId)}')">${monEsc(item.recordTitle)}</span>`
      : `<span>${monEsc(item.recordTitle)}</span>`;

    let diffHtml = '';
    if (item.prevValue && item.newValue) {
      diffHtml = `<span class="mon-actlog-diff">${monEsc(item.prevValue)} → ${monEsc(item.newValue)}</span>`;
    } else if (item.newValue) {
      diffHtml = `<span class="mon-actlog-diff">${monEsc(item.newValue)}</span>`;
    } else if (item.prevValue) {
      diffHtml = `<span class="mon-actlog-diff">Prev: ${monEsc(item.prevValue)}</span>`;
    }

    return `
      <div class="mon-actlog-item ${meta.cls}">
        <div class="mon-actlog-ico">${meta.ico}</div>
        <div class="mon-actlog-body">
          <div class="mon-actlog-top">
            <span class="mon-actlog-action">${monEsc(item.actionLabel)}</span>
            <span class="mon-actlog-time">${timeStr}</span>
          </div>
          <div class="mon-actlog-rec">${titleHtml}</div>
          <div class="mon-actlog-meta">
            <span>👤 ${monEsc(item.user)}</span>
            ${diffHtml}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function exportMonActivityLogCSV() {
  const logs = getMonActivityLogs();
  if (logs.length === 0) { alert('No activity logs to export.'); return; }

  const headers = ['Date & Time', 'User', 'Action', 'Record Type', 'Related Record', 'Previous Value', 'Updated Value'];
  const rows = logs.map(l => [
    `"${new Date(l.timestamp).toLocaleString('en-GB')}"`,
    `"${(l.user || '').replace(/"/g, '""')}"`,
    `"${(l.actionLabel || '').replace(/"/g, '""')}"`,
    `"${l.recordType || ''}"`,
    `"${(l.recordTitle || '').replace(/"/g, '""')}"`,
    `"${(l.prevValue || '').replace(/"/g, '""')}"`,
    `"${(l.newValue || '').replace(/"/g, '""')}"`
  ].join(','));

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `EEEGPT_Activity_Log_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function clearMonActivityLog() {
  if (!confirm('Clear all activity log history? This cannot be undone.')) return;
  localStorage.removeItem(MON_ACTIVITY_LOG_KEY);
  renderMonActivityLogModal();
}
/* =========================================================
   STAGE 3 (FEATURE 07): ADVANCED ANALYTICS & REPORTS ENGINE
========================================================= */
function getReportSubmissionDates(report) {
  const dates = [];
  if (report.subDate) dates.push(report.subDate);
  if (Array.isArray(report.history)) {
    report.history.forEach(h => {
      if (h && h.subDate) dates.push(h.subDate);
    });
  }
  return Array.from(new Set(dates));
}

function getAnalyticsAvailableYears(audits, tasks, schedules) {
  const years = new Set([new Date().getFullYear()]);
  audits.forEach(r => {
    [r.subDate, r.expDate].forEach(d => {
      const dt = monParseDate(d);
      if (dt) years.add(dt.getFullYear());
    });
    if (Array.isArray(r.history)) {
      r.history.forEach(h => {
        const dt = monParseDate(h && h.subDate);
        if (dt) years.add(dt.getFullYear());
      });
    }
  });
  tasks.forEach(t => {
    const dt = monParseDate(t.dueDate || t.startDate);
    if (dt) years.add(dt.getFullYear());
  });
  schedules.forEach(s => {
    const dt = monParseDate(s.startDate);
    if (dt) years.add(dt.getFullYear());
  });
  return Array.from(years).sort((a, b) => b - a);
}

function computeAdvancedAnalytics(unitKey, year, monthIdx) {
  const allTasks = getMonItems();
  const allAudits = getLinkedAuditList();
  const allSchedules = getMonSchedules();

  const tasks = allTasks.filter(t => recordMatchesUnit(t, 'task', unitKey));
  const audits = allAudits.filter(a => recordMatchesUnit(a, 'audit', unitKey));
  const schedules = allSchedules.filter(s => recordMatchesUnit(s, 'schedule', unitKey));

  const metrics = computeMonitoringMetrics(tasks, audits);
  const ymPrefix = `${year}-${pad2(monthIdx + 1)}`;
  const yPrefix = `${year}-`;

  // 1. Monthly & Yearly Audit Completion + Monthly Testing Records
  let monthlyAuditSubmitted = 0;
  let monthlyAuditDueInMonth = 0;
  let yearlyAuditReportsCovered = 0;
  let yearlyAuditEventsCount = 0;
  let monthlyTestingReports = 0;

  audits.forEach(r => {
    const subDates = getReportSubmissionDates(r);
    const subsInMonth = subDates.filter(d => d.startsWith(ymPrefix));
    const subsInYear = subDates.filter(d => d.startsWith(yPrefix));

    if (subsInMonth.length > 0) monthlyAuditSubmitted++;
    if (subsInYear.length > 0) {
      yearlyAuditReportsCovered++;
      yearlyAuditEventsCount += subsInYear.length;
    }
    if (r.expDate && r.expDate.startsWith(ymPrefix)) {
      monthlyAuditDueInMonth++;
    }

    const isTestReport = r.category === 'testing' || /\b(test|testing|thermograph|earth|ir|megger|lps|rcd|calibration)\b/i.test(r.name || '');
    if (isTestReport && subsInMonth.length > 0) {
      monthlyTestingReports++;
    }
  });

  // Testing tasks completed or due in selected month + recurring schedules in month
  const mStart = new Date(year, monthIdx, 1);
  const mEnd = new Date(year, monthIdx + 1, 0);
  let monthlyTestingTasks = 0;
  tasks.forEach(t => {
    if (!isTestingRelatedTask(t)) return;
    const dStr = t.dueDate || t.startDate || '';
    if (dStr.startsWith(ymPrefix)) monthlyTestingTasks++;
  });
  let monthlyScheduleTests = 0;
  schedules.forEach(s => {
    monthlyScheduleTests += expandRecurringDates(s.startDate, s.recurrence, mStart, mEnd).length;
  });

  const monthlyTestingTotal = monthlyTestingReports + monthlyTestingTasks + monthlyScheduleTests;
  const monthlyAuditCompPct = monthlyAuditDueInMonth > 0
    ? Math.min(100, Math.round((monthlyAuditSubmitted / monthlyAuditDueInMonth) * 100))
    : (audits.length > 0 ? Math.round((monthlyAuditSubmitted / audits.length) * 100) : 0);
  const yearlyAuditCompPct = audits.length > 0
    ? Math.round((yearlyAuditReportsCovered / audits.length) * 100)
    : 0;

  // 2. Expiry Buckets (Expired vs Upcoming Windows)
  const expiryBuckets = { expired: 0, d0_7: 0, d8_30: 0, d31_60: 0, d61_90: 0, gt90: 0 };
  audits.forEach(r => {
    const d = getMonDayLeft(r.expDate);
    if (d === null) return;
    if (d < 0) expiryBuckets.expired++;
    else if (d <= 7) expiryBuckets.d0_7++;
    else if (d <= 30) expiryBuckets.d8_30++;
    else if (d <= 60) expiryBuckets.d31_60++;
    else if (d <= 90) expiryBuckets.d61_90++;
    else expiryBuckets.gt90++;
  });

  // 3. Task Priority Breakdown
  const prioCounts = { Urgent: 0, High: 0, Normal: 0, Low: 0 };
  tasks.filter(t => t.status !== 'completed').forEach(t => {
    const p = t.priority || 'Normal';
    if (prioCounts[p] !== undefined) prioCounts[p]++;
    else prioCounts.Normal++;
  });

  // 4. 12-Month Breakdown for Selected Year
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlySeries = monthNames.map((label, mIdx) => {
    const pref = `${year}-${pad2(mIdx + 1)}`;
    const ms = new Date(year, mIdx, 1);
    const me = new Date(year, mIdx + 1, 0);

    let subAudits = 0;
    let expAudits = 0;
    let testCount = 0;

    audits.forEach(r => {
      const subDates = getReportSubmissionDates(r);
      if (subDates.some(d => d.startsWith(pref))) subAudits++;
      if (r.expDate && r.expDate.startsWith(pref)) expAudits++;
      const isTestRep = r.category === 'testing' || /\b(test|testing|thermograph|earth|ir|megger|lps|rcd|calibration)\b/i.test(r.name || '');
      if (isTestRep && subDates.some(d => d.startsWith(pref))) testCount++;
    });

    tasks.forEach(t => {
      if (isTestingRelatedTask(t) && (t.dueDate || t.startDate || '').startsWith(pref)) testCount++;
    });
    schedules.forEach(s => {
      testCount += expandRecurringDates(s.startDate, s.recurrence, ms, me).length;
    });

    return { label, subAudits, expAudits, testCount };
  });

  // 5. Unit-wise Performance (Always across all configured units)
  const unitRows = computeUnitWiseStats(allTasks, allAudits);

  return {
    unitKey,
    year,
    monthIdx,
    monthName: monthNames[monthIdx],
    metrics,
    monthlyAuditSubmitted,
    monthlyAuditDueInMonth,
    monthlyAuditCompPct,
    yearlyAuditReportsCovered,
    yearlyAuditEventsCount,
    yearlyAuditCompPct,
    monthlyTestingTotal,
    monthlyTestingReports,
    monthlyTestingTasks,
    monthlyScheduleTests,
    expiryBuckets,
    prioCounts,
    monthlySeries,
    unitRows
  };
}

function openMonAnalyticsModal() {
  const modal = document.getElementById('monAnalyticsModal');
  if (!modal) return;

  const unitSel = document.getElementById('monAnUnitSelect');
  const yearSel = document.getElementById('monAnYearSelect');
  const monthSel = document.getElementById('monAnMonthSelect');

  const activeUnit = getMonActiveUnit();
  const units = getMonUnits();
  if (unitSel) {
    unitSel.innerHTML = `<option value="ALL">All Units</option>` +
      units.map(u => `<option value="${monEsc(u)}">${monEsc(u)}</option>`).join('');
    unitSel.value = activeUnit;
  }

  const now = new Date();
  const years = getAnalyticsAvailableYears(getLinkedAuditList(), getMonItems(), getMonSchedules());
  if (yearSel) {
    yearSel.innerHTML = years.map(y => `<option value="${y}">${y}</option>`).join('');
    yearSel.value = String(now.getFullYear());
  }

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  if (monthSel) {
    monthSel.innerHTML = months.map((m, idx) => `<option value="${idx}">${m}</option>`).join('');
    monthSel.value = String(now.getMonth());
  }

  modal.classList.add('open');
  renderMonAnalyticsModal();
}

function closeMonAnalyticsModal() {
  const modal = document.getElementById('monAnalyticsModal');
  if (modal) modal.classList.remove('open');
}

function onMonAnalyticsFilterChange() {
  const unitVal = document.getElementById('monAnUnitSelect')?.value || 'ALL';
  if (unitVal !== getMonActiveUnit()) {
    setMonActiveUnit(unitVal);
  }
  renderMonAnalyticsModal();
}

function renderMonAnalyticsBarSvg(series) {
  const W = 680, H = 200, padL = 28, padR = 14, padT = 16, padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxVal = Math.max(3, ...series.map(s => Math.max(s.subAudits, s.testCount, s.expAudits)));
  const groupW = plotW / 12;
  const barW = Math.min(11, (groupW - 10) / 3);

  let svg = '';
  for (let g = 0; g <= 3; g++) {
    const val = Math.round((maxVal / 3) * g);
    const y = padT + plotH - (val / maxVal) * plotH;
    svg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#cbd5e1" stroke-dasharray="3,3" opacity="0.65"/>`;
    svg += `<text x="${padL - 5}" y="${y + 3}" text-anchor="end" font-size="9.5" fill="#64748b">${val}</text>`;
  }

  series.forEach((m, i) => {
    const gx = padL + i * groupW + (groupW - barW * 3 - 4) / 2;
    const hSub = (m.subAudits / maxVal) * plotH;
    const hTest = (m.testCount / maxVal) * plotH;
    const hExp = (m.expAudits / maxVal) * plotH;

    if (m.subAudits > 0) {
      svg += `<rect x="${gx}" y="${padT + plotH - hSub}" width="${barW}" height="${hSub}" rx="2" fill="#10b981"><title>${m.label}: ${m.subAudits} Audit(s) Submitted</title></rect>`;
    }
    if (m.testCount > 0) {
      svg += `<rect x="${gx + barW + 2}" y="${padT + plotH - hTest}" width="${barW}" height="${hTest}" rx="2" fill="#6366f1"><title>${m.label}: ${m.testCount} Testing Record(s)</title></rect>`;
    }
    if (m.expAudits > 0) {
      svg += `<rect x="${gx + (barW + 2) * 2}" y="${padT + plotH - hExp}" width="${barW}" height="${hExp}" rx="2" fill="#f59e0b"><title>${m.label}: ${m.expAudits} Expiring</title></rect>`;
    }
    svg += `<text x="${padL + i * groupW + groupW / 2}" y="${H - 7}" text-anchor="middle" font-size="10" font-weight="700" fill="#64748b">${m.label}</text>`;
  });

  return `<svg viewBox="0 0 ${W} ${H}" class="mon-an-chart-svg">${svg}</svg>`;
}

function renderMonAnalyticsModal() {
  const bodyEl = document.getElementById('monAnBody');
  const badgeEl = document.getElementById('monAnScopeBadge');
  if (!bodyEl) return;

  const unitKey = document.getElementById('monAnUnitSelect')?.value || getMonActiveUnit();
  const year = Number(document.getElementById('monAnYearSelect')?.value) || new Date().getFullYear();
  const monthIdx = Number(document.getElementById('monAnMonthSelect')?.value ?? new Date().getMonth());

  const d = computeAdvancedAnalytics(unitKey, year, monthIdx);
  const unitLabel = unitKey === 'ALL' ? 'All Units' : unitKey;

  if (badgeEl) badgeEl.textContent = `${unitLabel} • ${d.monthName} ${d.year}`;

  const m = d.metrics;
  const upcoming30 = d.expiryBuckets.d0_7 + d.expiryBuckets.d8_30;
  const totalAudDenom = Math.max(1, m.audit.total);
  const totalTaskDenom = Math.max(1, m.task.totalAll);
  const overduePct = m.task.active > 0 ? Math.round((m.task.overdue / m.task.active) * 100) : 0;

  const expRows = [
    { label: 'Expired', val: d.expiryBuckets.expired, color: '#dc2626' },
    { label: 'Due 0–7 Days', val: d.expiryBuckets.d0_7, color: '#ea580c' },
    { label: 'Due 8–30 Days', val: d.expiryBuckets.d8_30, color: '#f59e0b' },
    { label: 'Due 31–60 Days', val: d.expiryBuckets.d31_60, color: '#3b82f6' },
    { label: 'Due 61–90 Days', val: d.expiryBuckets.d61_90, color: '#0ea5e9' },
    { label: 'Valid (> 90 Days)', val: d.expiryBuckets.gt90, color: '#10b981' }
  ];

  const taskRows = [
    { label: 'Completed', val: m.task.completed, color: '#10b981', pct: Math.round((m.task.completed / totalTaskDenom) * 100) },
    { label: 'Work in Progress', val: m.task.wip, color: '#f59e0b', pct: Math.round((m.task.wip / totalTaskDenom) * 100) },
    { label: 'Pending', val: m.task.pending, color: '#3b82f6', pct: Math.round((m.task.pending / totalTaskDenom) * 100) },
    { label: 'On Hold', val: m.task.onHold, color: '#8b5cf6', pct: Math.round((m.task.onHold / totalTaskDenom) * 100) },
    { label: 'Overdue (Active)', val: m.task.overdue, color: '#dc2626', pct: overduePct }
  ];

  bodyEl.innerHTML = `
    <div class="mon-an-print-meta">
      <span><strong>EEEGPT</strong> • Analytics &amp; Compliance Report (${monEsc(unitLabel)} — ${d.monthName} ${d.year})</span>
      <span>Generated: ${new Date().toLocaleString('en-GB')} • By ${monEsc(getMonDisplayName())}</span>
    </div>

    <!-- 6 ANALYTICS KPI CARDS -->
    <div class="mon-an-kpis">
      <div class="mon-an-kpi green">
        <small>Compliance Percentage</small>
        <strong>${m.audit.compliancePct}%</strong>
        <span>${m.audit.valid} Valid of ${m.audit.total} Reports</span>
      </div>
      <div class="mon-an-kpi">
        <small>Monthly Audit Completion (${d.monthName})</small>
        <strong>${d.monthlyAuditSubmitted} (${d.monthlyAuditCompPct}%)</strong>
        <span>${d.monthlyAuditDueInMonth} expiring in ${d.monthName} ${d.year}</span>
      </div>
      <div class="mon-an-kpi teal">
        <small>Yearly Audit Completion (${d.year})</small>
        <strong>${d.yearlyAuditReportsCovered}/${m.audit.total} (${d.yearlyAuditCompPct}%)</strong>
        <span>${d.yearlyAuditEventsCount} submission/renewal(s) in ${d.year}</span>
      </div>
      <div class="mon-an-kpi purple">
        <small>Monthly Testing Records (${d.monthName})</small>
        <strong>${d.monthlyTestingTotal}</strong>
        <span>${d.monthlyTestingReports} Rep • ${d.monthlyTestingTasks} Task • ${d.monthlyScheduleTests} Sched</span>
      </div>
      <div class="mon-an-kpi red">
        <small>Expired &amp; Upcoming Expiry</small>
        <strong>${m.audit.expired} Exp • ${upcoming30} Due</strong>
        <span>${d.expiryBuckets.d31_60} in 31–60d • ${d.expiryBuckets.d61_90} in 61–90d</span>
      </div>
      <div class="mon-an-kpi amber">
        <small>Task Completion &amp; Overdue</small>
        <strong>${m.task.donePct}% Done</strong>
        <span>${m.task.completed}/${m.task.totalAll} Done • ${m.task.overdue} Overdue (${overduePct}%)</span>
      </div>
    </div>

    <!-- 12-MONTH SVG CHART -->
    <div class="mon-an-panel">
      <div class="mon-an-panel-head">
        <h4>📊 ${d.year} Monthly Audit, Testing &amp; Expiry Activity</h4>
        <div class="mon-an-legend">
          <span><i class="dot g"></i> Audits Submitted/Renewed</span>
          <span><i class="dot p"></i> Testing Records</span>
          <span><i class="dot y"></i> Expiring Reports</span>
        </div>
      </div>
      ${renderMonAnalyticsBarSvg(d.monthlySeries)}
    </div>

    <!-- EXPIRY STATS & TASK STATS -->
    <div class="mon-an-2col">
      <div class="mon-an-panel">
        <div class="mon-an-panel-head">
          <h4>⏳ Expired &amp; Upcoming Expiry Breakdown</h4>
          <span class="mon-dt-pill-tag">${m.audit.total} Reports</span>
        </div>
        <div class="mon-an-bar-list">
          ${expRows.map(r => {
            const pct = Math.round((r.val / totalAudDenom) * 100);
            return `
              <div class="mon-an-bar-row">
                <span>${r.label}</span>
                <div class="mon-an-bar-track"><i class="mon-an-bar-fill" style="width:${pct}%; background:${r.color};"></i></div>
                <strong style="text-align:right;">${r.val} (${pct}%)</strong>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="mon-an-panel">
        <div class="mon-an-panel-head">
          <h4>✅ Task Completion &amp; Overdue Statistics</h4>
          <span class="mon-dt-pill-tag">${m.task.totalAll} Total Tasks</span>
        </div>
        <div class="mon-an-bar-list">
          ${taskRows.map(r => `
            <div class="mon-an-bar-row">
              <span>${r.label}</span>
              <div class="mon-an-bar-track"><i class="mon-an-bar-fill" style="width:${r.pct}%; background:${r.color};"></i></div>
              <strong style="text-align:right;">${r.val} (${r.pct}%)</strong>
            </div>
          `).join('')}
        </div>
        <div style="margin-top:10px; padding-top:8px; border-top:1px dashed #cbd5e1; font-size:11px; color:var(--m); display:flex; gap:10px; flex-wrap:wrap;">
          <span>Active Priority:</span>
          <strong style="color:#dc2626;">Urgent: ${d.prioCounts.Urgent}</strong>
          <strong style="color:#d97706;">High: ${d.prioCounts.High}</strong>
          <strong style="color:#059669;">Normal: ${d.prioCounts.Normal}</strong>
          <span>Low: ${d.prioCounts.Low}</span>
        </div>
      </div>
    </div>

    <!-- UNIT-WISE PERFORMANCE TABLE -->
    <div class="mon-an-panel">
      <div class="mon-an-panel-head">
        <h4>🏭 Unit-wise Performance Comparison</h4>
        <span class="mon-dt-pill-tag">${d.unitRows.length - 1} Factory Units</span>
      </div>
      <div class="mon-dt-table-wrap">
        <table class="mon-dt-table">
          <thead>
            <tr>
              <th style="text-align:left;">Unit</th>
              <th>Total Reports</th>
              <th>Valid</th>
              <th>Due Soon</th>
              <th>Expired</th>
              <th>Compliance %</th>
              <th>Active Tasks</th>
              <th>Overdue</th>
              <th>Completed</th>
              <th>Task Done %</th>
            </tr>
          </thead>
          <tbody>
            ${d.unitRows.map(row => {
              const rm = row.metrics;
              const isSel = row.key === unitKey;
              return `
                <tr style="${isSel ? 'background:#eff6ff;' : ''}">
                  <td style="text-align:left; font-weight:800;">${row.key === 'ALL' ? '🌐 ' : '🏭 '}${monEsc(row.label)}</td>
                  <td>${rm.audit.total}</td>
                  <td style="color:#059669; font-weight:700;">${rm.audit.valid}</td>
                  <td style="color:#d97706; font-weight:700;">${rm.audit.due}</td>
                  <td style="color:#dc2626; font-weight:700;">${rm.audit.expired}</td>
                  <td><strong>${rm.audit.compliancePct}%</strong></td>
                  <td>${rm.task.active}</td>
                  <td style="color:#dc2626; font-weight:700;">${rm.task.overdue}</td>
                  <td style="color:#059669; font-weight:700;">${rm.task.completed}</td>
                  <td><strong>${rm.task.donePct}%</strong></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function exportMonAnalyticsCSV() {
  const unitKey = document.getElementById('monAnUnitSelect')?.value || getMonActiveUnit();
  const year = Number(document.getElementById('monAnYearSelect')?.value) || new Date().getFullYear();
  const monthIdx = Number(document.getElementById('monAnMonthSelect')?.value ?? new Date().getMonth());
  const d = computeAdvancedAnalytics(unitKey, year, monthIdx);
  const m = d.metrics;
  const unitLabel = unitKey === 'ALL' ? 'All Units' : unitKey;

  const lines = [
    ['EEEGPT Analytics Report', `Unit: ${unitLabel}`, `Period: ${d.monthName} ${d.year}`, `Generated: ${new Date().toLocaleString('en-GB')}`].join(','),
    '',
    'SUMMARY METRICS,VALUE',
    `"Compliance Percentage","${m.audit.compliancePct}% (${m.audit.valid}/${m.audit.total})"`,
    `"Monthly Audit Completion (${d.monthName} ${d.year})","${d.monthlyAuditSubmitted} (${d.monthlyAuditCompPct}%)"`,
    `"Yearly Audit Completion (${d.year})","${d.yearlyAuditReportsCovered}/${m.audit.total} (${d.yearlyAuditCompPct}%)"`,
    `"Monthly Testing Records (${d.monthName} ${d.year})","${d.monthlyTestingTotal}"`,
    `"Expired Reports","${m.audit.expired}"`,
    `"Upcoming Expiry (0-30 Days)","${d.expiryBuckets.d0_7 + d.expiryBuckets.d8_30}"`,
    `"Upcoming Expiry (31-60 Days)","${d.expiryBuckets.d31_60}"`,
    `"Upcoming Expiry (61-90 Days)","${d.expiryBuckets.d61_90}"`,
    `"Task Completion Rate","${m.task.donePct}% (${m.task.completed}/${m.task.totalAll})"`,
    `"Overdue Active Tasks","${m.task.overdue}"`,
    '',
    `MONTHLY BREAKDOWN (${d.year}),Audits Submitted/Renewed,Testing Records,Expiring Reports`,
    ...d.monthlySeries.map(s => `"${s.label}",${s.subAudits},${s.testCount},${s.expAudits}`),
    '',
    'UNIT-WISE PERFORMANCE,Total Reports,Valid,Due Soon,Expired,Compliance %,Active Tasks,Overdue Tasks,Completed Tasks,Task Done %',
    ...d.unitRows.map(r => {
      const rm = r.metrics;
      return `"${r.label.replace(/"/g, '""')}",${rm.audit.total},${rm.audit.valid},${rm.audit.due},${rm.audit.expired},${rm.audit.compliancePct}%,${rm.task.active},${rm.task.overdue},${rm.task.completed},${rm.task.donePct}%`;
    })
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `EEEGPT_Analytics_${unitLabel.replace(/\s+/g, '_')}_${d.year}_${d.monthName}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function printMonAnalyticsPDF() {
  document.body.classList.add('printing-analytics');
  setTimeout(() => {
    window.print();
    setTimeout(() => {
      document.body.classList.remove('printing-analytics');
    }, 500);
  }, 120);
}
/* =========================================================
   STAGE 4 (FEATURE 08): BACKUP, RESTORE, AUTO-SNAPSHOT & SETTINGS HUB
========================================================= */
const MON_AUTO_BACKUP_KEY = 'eeegpt_mon_auto_backup_v1';
let pendingRestorePayload = null;

function clearMonDtGlobalSearch() {
  const inp = document.getElementById('monDtGlobalSearch');
  if (inp) inp.value = '';
  const clr = document.getElementById('monDtGlobalClear');
  if (clr) clr.style.display = 'none';
  renderMonDesktopDashboard();
}

document.addEventListener('input', (e) => {
  if (e.target && e.target.id === 'monDtGlobalSearch') {
    const clr = document.getElementById('monDtGlobalClear');
    if (clr) clr.style.display = e.target.value.trim() ? 'inline-block' : 'none';
  }
});

function buildFullMonBackupPayload() {
  const tasks = getMonItems();
  const auditReports = getLinkedAuditList();
  const schedules = getMonSchedules();
  const units = getMonUnits();
  const categories = getMonCategories();
  const settings = getMonSettings();
  const activityLog = getMonActivityLogs();
  const customName = (localStorage.getItem(MON_CUSTOM_NAME_KEY) || '').trim();

  return {
    app: 'EEEGPT',
    schemaVersion: 2,
    exportedAt: new Date().toISOString(),
    exportedBy: getMonDisplayName(),
    summary: {
      tasks: tasks.length,
      auditReports: auditReports.length,
      schedules: schedules.length,
      units: units.length,
      categories: categories.length,
      activityLog: activityLog.length
    },
    data: {
      tasks,
      auditReports,
      schedules,
      units,
      categories,
      settings,
      activityLog,
      customName
    }
  };
}

function saveMonAutoBackupSnapshot(force = false) {
  try {
    const prevRaw = localStorage.getItem(MON_AUTO_BACKUP_KEY);
    if (!force && prevRaw) {
      const prev = JSON.parse(prevRaw);
      if (prev && prev.savedAt && (Date.now() - prev.savedAt) < 120000) {
        return; // ২ মিনিটের মধ্যে অপ্রয়োজনীয় ডুপ্লিকেট স্ন্যাপশট এড়ানো
      }
    }
    const payload = buildFullMonBackupPayload();
    localStorage.setItem(MON_AUTO_BACKUP_KEY, JSON.stringify({
      savedAt: Date.now(),
      payload
    }));
  } catch (e) {
    console.warn('Auto backup skipped:', e);
  }
}
window.saveMonAutoBackupSnapshot = saveMonAutoBackupSnapshot;

function updateMonSyncUI() {
  const st = window.eeegptCloudStatus || { state: 'local', lastSyncAt: null, lastError: '' };
  const user = window.currentCloudUser;
  const savedSyncTs = Number(localStorage.getItem('eeegpt_last_cloud_sync_v1') || 0);
  const ts = st.lastSyncAt || savedSyncTs;
  const timeTxt = ts ? new Date(ts).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }) : '';

  const pill = document.getElementById('monDtOnlinePill');
  const footer = document.getElementById('monDtFooterSync');

  if (pill) {
    pill.classList.remove('cloud', 'syncing', 'error');
    if (st.state === 'syncing') {
      pill.classList.add('syncing');
      pill.innerHTML = '🔄 Syncing...';
    } else if (st.state === 'error') {
      pill.classList.add('error');
      pill.innerHTML = '⚠️ Sync Error';
    } else if (user) {
      pill.classList.add('cloud');
      pill.innerHTML = timeTxt ? `● Synced • ${timeTxt}` : '● Live Cloud Sync';
    } else {
      pill.innerHTML = '● Local Mode';
    }
  }

  if (footer) {
    if (st.state === 'syncing') {
      footer.textContent = '🔄 Syncing changes to Firebase Cloud...';
    } else if (st.state === 'error') {
      footer.textContent = `⚠️ Cloud Sync Error: ${st.lastError || 'Check internet'} (Saved locally)`;
    } else if (user) {
      footer.textContent = `● Cloud Synced (${user.email || 'Google'}) ${timeTxt ? '• Last Sync: ' + timeTxt : ''}`;
    } else {
      footer.textContent = '● Offline / Local Storage Active (Sign in via Settings for Cloud Sync)';
    }
  }
}
window.updateMonSyncUI = updateMonSyncUI;

function openMonSettingsHubModal() {
  const modal = document.getElementById('monDtModal');
  const titleEl = document.getElementById('monDtModalTitle');
  const bodyEl = document.getElementById('monDtModalBody');
  if (!modal || !titleEl || !bodyEl) return;

  const isDark = document.body.classList.contains('dark-mode');
  const user = window.currentCloudUser;
  titleEl.textContent = '⚙️ Monitoring Settings & Tools';

  bodyEl.innerHTML = `
    <div style="display:grid; gap:9px;">
      <div class="mon-bk-card" style="padding:10px 12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <div>
            <strong style="font-size:13px;">☁️ Cloud Account</strong>
            <div style="font-size:11.5px; color:var(--m);">${user ? monEsc(user.email || user.displayName) : 'Not signed in (Local mode only)'}</div>
          </div>
          ${user
            ? `<div style="display:flex; gap:6px;">
                <button type="button" class="mon-dt-btn blue" onclick="if(typeof window.forceCloudSyncNow==='function') window.forceCloudSyncNow()">🔄 Sync Now</button>
                <button type="button" class="mon-dt-btn sec" style="color:#dc2626;" onclick="if(typeof window.eeegptGoogleLogout==='function') window.eeegptGoogleLogout(); closeMonDtModal();">Sign Out</button>
              </div>`
            : `<button type="button" class="mon-dt-btn blue" onclick="if(typeof window.eeegptGoogleLogin==='function') window.eeegptGoogleLogin()">Sign in with Google</button>`}
        </div>
      </div>

      <div class="mon-bk-btn-grid">
        <button type="button" class="audit-btn-sec" onclick="openMonNotifSettingsModal()">🔔 Reminder Thresholds</button>
        <button type="button" class="audit-btn-sec" onclick="openMonUnitsManager()">🏭 Manage Factory Units</button>
        <button type="button" class="audit-btn-sec" onclick="openMonCategoryManager()">🏷️ Manage Categories</button>
        <button type="button" class="audit-btn-sec" onclick="closeMonDtModal(); openMonBackupModal();">💾 Backup &amp; Restore</button>
        <button type="button" class="audit-btn-sec" onclick="openMonDtNameModal()">✏️ Edit User / Company</button>
        <button type="button" class="audit-btn-sec" onclick="if(typeof toggleAppTheme==='function') toggleAppTheme(); openMonSettingsHubModal();">${isDark ? '☀️ Light Mode' : '🌙 Dark Mode'}</button>
      </div>
    </div>
    <div class="audit-btn-row" style="margin-top:12px;">
      <button type="button" class="audit-btn-sec" onclick="closeMonDtModal()">Close</button>
    </div>
  `;
  modal.classList.add('open');
}

function openMonBackupModal() {
  const modal = document.getElementById('monBackupModal');
  if (!modal) return;
  pendingRestorePayload = null;
  modal.classList.add('open');
  renderMonBackupModal();
}

function closeMonBackupModal() {
  const modal = document.getElementById('monBackupModal');
  if (modal) modal.classList.remove('open');
}

function renderMonBackupModal() {
  const bodyEl = document.getElementById('monBackupBody');
  if (!bodyEl) return;

  const current = buildFullMonBackupPayload().summary;
  const user = window.currentCloudUser;
  const st = window.eeegptCloudStatus || {};
  const savedSyncTs = Number(localStorage.getItem('eeegpt_last_cloud_sync_v1') || 0);
  const syncTs = st.lastSyncAt || savedSyncTs;
  const syncTxt = syncTs ? new Date(syncTs).toLocaleString('en-GB') : 'Never';

  let autoSnapTxt = 'No automatic snapshot saved yet';
  let hasAutoSnap = false;
  try {
    const rawAuto = localStorage.getItem(MON_AUTO_BACKUP_KEY);
    if (rawAuto) {
      const parsedAuto = JSON.parse(rawAuto);
      if (parsedAuto && parsedAuto.savedAt && parsedAuto.payload) {
        hasAutoSnap = true;
        const s = parsedAuto.payload.summary || {};
        autoSnapTxt = `${new Date(parsedAuto.savedAt).toLocaleString('en-GB')} (${s.auditReports || 0} Reports, ${s.tasks || 0} Tasks)`;
      }
    }
  } catch (e) {}

  bodyEl.innerHTML = `
    <div class="mon-bk-card">
      <h4>📊 Current Local Database Summary</h4>
      <p>
        <strong>${current.auditReports}</strong> Audit Reports •
        <strong>${current.tasks}</strong> Tasks •
        <strong>${current.schedules}</strong> Schedules •
        <strong>${current.units}</strong> Units •
        <strong>${current.categories}</strong> Categories •
        <strong>${current.activityLog}</strong> Activity Logs
      </p>
      <div style="font-size:11.5px; color:var(--m); display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;">
        <span>☁️ Cloud Status: <strong>${user ? (st.state === 'error' ? 'Error — Retry' : 'Connected (' + monEsc(user.email || 'Google') + ')') : 'Offline / Local Only'}</strong></span>
        <span>🕒 Last Cloud Sync: <strong>${syncTxt}</strong></span>
      </div>
      <div style="margin-top:10px; display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="mon-dt-btn blue" onclick="if(typeof window.forceCloudSyncNow==='function') window.forceCloudSyncNow()">🔄 Sync Everything to Cloud Now</button>
        <button type="button" class="mon-dt-btn sec" onclick="saveMonAutoBackupSnapshot(true); renderMonBackupModal();">📸 Take Auto-Snapshot Now</button>
      </div>
    </div>

    <div class="mon-bk-card">
      <h4>📤 Manual Backup &amp; Export Records</h4>
      <p>Download a complete JSON backup file (safe for restoring on another phone or PC) or export individual CSV reports.</p>
      <div class="mon-bk-btn-grid">
        <button type="button" class="audit-btn-primary" onclick="downloadFullMonBackupJSON()">💾 Download Full Backup (JSON)</button>
        <button type="button" class="audit-btn-sec" onclick="if(typeof exportAuditCSV==='function') exportAuditCSV()">📥 Audit Reports CSV</button>
        <button type="button" class="audit-btn-sec" onclick="monExportCSV()">📥 Tasks CSV</button>
        <button type="button" class="audit-btn-sec" onclick="exportMonActivityLogCSV()">📥 Activity Log CSV</button>
      </div>
    </div>

    <div class="mon-bk-card">
      <h4>📥 Restore Backup (With Data Integrity Validation)</h4>
      <p>Select a previously exported <code>.json</code> backup file OR restore from your latest automatic local snapshot. Existing data will <strong>never</strong> be overwritten without your confirmation.</p>
      <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
        <label class="mon-dt-btn blue" style="display:inline-flex; align-items:center; cursor:pointer; height:36px; padding:0 14px;">
          📂 Choose Backup JSON File
          <input type="file" accept=".json,application/json" style="display:none;" onchange="handleBackupFileSelect(this.files[0])">
        </label>
        ${hasAutoSnap ? `<button type="button" class="mon-dt-btn sec" style="height:36px;" onclick="previewAutoSnapshotRestore()">⏱️ Preview Auto-Snapshot</button>` : ''}
      </div>
      <div style="font-size:11px; color:var(--m); margin-top:6px;">Latest Auto-Snapshot: <strong>${autoSnapTxt}</strong></div>
      <div id="monRestorePreviewBox"></div>
    </div>
  `;
}

function downloadFullMonBackupJSON() {
  saveMonAutoBackupSnapshot(true);
  const payload = buildFullMonBackupPayload();
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `EEEGPT_Full_Monitoring_Backup_${toDateStr(new Date())}.json`;
  a.click();
  URL.revokeObjectURL(url);

  if (typeof logMonActivity === 'function') {
    logMonActivity({ actionType: 'system', actionLabel: 'Full Backup Exported', recordType: 'system', recordTitle: `${payload.summary.auditReports} Reports, ${payload.summary.tasks} Tasks` });
  }
}

function validateMonBackupPayload(parsed) {
  const errors = [];
  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, errors: ['File is not a valid JSON object.'] };
  }

  let data = null;
  let version = 1;

  if (parsed.app === 'EEEGPT' && parsed.data && typeof parsed.data === 'object') {
    version = parsed.schemaVersion || 2;
    data = parsed.data;
  } else if (Array.isArray(parsed.reports)) {
    // Legacy v1 Audit-only backup compatibility
    data = { auditReports: parsed.reports };
  } else if (Array.isArray(parsed)) {
    data = { auditReports: parsed };
  } else {
    return { ok: false, errors: ['Unrecognized backup schema. Please select a valid EEEGPT backup JSON file.'] };
  }

  const cleanArr = (arr, label) => {
    if (arr === undefined) return [];
    if (!Array.isArray(arr)) {
      errors.push(`"${label}" section is corrupted (expected an array).`);
      return [];
    }
    return arr.filter(item => item && typeof item === 'object');
  };

  const tasks = cleanArr(data.tasks, 'tasks').filter(t => t.id || t.title);
  const auditReports = cleanArr(data.auditReports, 'auditReports').filter(r => r.id || r.name);
  const schedules = cleanArr(data.schedules, 'schedules').filter(s => s.id || s.title);
  const activityLog = cleanArr(data.activityLog, 'activityLog');
  const units = Array.isArray(data.units) ? data.units.map(u => String(u || '').trim()).filter(Boolean) : null;
  const categories = Array.isArray(data.categories) ? data.categories.filter(c => c && c.id && c.label) : null;
  const settings = (data.settings && typeof data.settings === 'object') ? data.settings : null;
  const customName = typeof data.customName === 'string' ? data.customName : null;

  if (tasks.length === 0 && auditReports.length === 0 && schedules.length === 0 && (!units || units.length === 0)) {
    errors.push('Backup file contains zero valid monitoring records.');
  }

  return {
    ok: errors.length === 0,
    version,
    exportedAt: parsed.exportedAt || null,
    errors,
    normalizedData: { tasks, auditReports, schedules, activityLog, units, categories, settings, customName }
  };
}

async function handleBackupFileSelect(file) {
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const check = validateMonBackupPayload(parsed);
    renderBackupValidationPreview(check, file.name);
  } catch (err) {
    renderBackupValidationPreview({ ok: false, errors: ['Invalid JSON syntax: ' + err.message] }, file.name);
  }
}

function previewAutoSnapshotRestore() {
  try {
    const raw = localStorage.getItem(MON_AUTO_BACKUP_KEY);
    if (!raw) { alert('No automatic snapshot available.'); return; }
    const parsed = JSON.parse(raw);
    const check = validateMonBackupPayload(parsed.payload);
    renderBackupValidationPreview(check, 'Auto-Snapshot (' + new Date(parsed.savedAt).toLocaleString('en-GB') + ')');
  } catch (err) {
    alert('Auto-snapshot is corrupted: ' + err.message);
  }
}

function renderBackupValidationPreview(check, sourceLabel) {
  const box = document.getElementById('monRestorePreviewBox');
  if (!box) return;

  if (!check.ok) {
    pendingRestorePayload = null;
    box.innerHTML = `
      <div class="mon-bk-preview invalid">
        <strong>❌ Integrity Validation Failed (${monEsc(sourceLabel)})</strong>
        <ul style="margin:6px 0 0; padding-left:18px;">
          ${check.errors.map(e => `<li>${monEsc(e)}</li>`).join('')}
        </ul>
      </div>
    `;
    return;
  }

  pendingRestorePayload = check.normalizedData;
  const d = check.normalizedData;
  box.innerHTML = `
    <div class="mon-bk-preview">
      <strong>✓ Integrity Validated: ${monEsc(sourceLabel)}</strong>
      <div style="margin:5px 0 8px;">
        Found: <strong>${d.auditReports.length}</strong> Audit Reports,
        <strong>${d.tasks.length}</strong> Tasks,
        <strong>${d.schedules.length}</strong> Schedules,
        <strong>${d.activityLog.length}</strong> Activity Logs
        ${d.units ? `, <strong>${d.units.length}</strong> Units` : ''}.
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="mon-dt-btn green" onclick="applyMonRestore('merge')">🔗 Merge (Keep Existing + Add Missing)</button>
        <button type="button" class="mon-dt-btn" style="background:#dc2626; color:#fff;" onclick="applyMonRestore('overwrite')">⚠️ Overwrite Existing Data</button>
      </div>
    </div>
  `;
}

function mergeArrayById(existingArr, incomingArr) {
  const map = new Map();
  existingArr.forEach(item => { if (item && item.id) map.set(item.id, item); });
  incomingArr.forEach(item => {
    const id = item.id || ('rec_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6));
    if (!map.has(id)) map.set(id, { ...item, id });
  });
  return Array.from(map.values());
}

function applyMonRestore(mode) {
  if (!pendingRestorePayload) return;
  const d = pendingRestorePayload;

  const msg = mode === 'overwrite'
    ? `⚠️ CONFIRM OVERWRITE: This will REPLACE your current Tasks, Audit Reports, Schedules, and Settings with the backup (${d.auditReports.length} Reports, ${d.tasks.length} Tasks). Continue?`
    : `Merge ${d.auditReports.length} Reports, ${d.tasks.length} Tasks, and ${d.schedules.length} Schedules with your existing local data?`;

  if (!confirm(msg)) return;

  // Safety auto-snapshot before applying restore
  saveMonAutoBackupSnapshot(true);

  if (mode === 'overwrite') {
    localStorage.setItem(MON_STORAGE_KEY, JSON.stringify(d.tasks));
    localStorage.setItem('eeegpt_audit_reports_v1', JSON.stringify(d.auditReports));
    localStorage.setItem(MON_SCHEDULES_KEY, JSON.stringify(d.schedules));
    if (d.units) saveMonUnits(d.units);
    if (d.categories) saveMonCategories(d.categories);
    if (d.settings) saveMonSettings(d.settings);
    if (d.activityLog) saveMonActivityLogs(d.activityLog);
    if (typeof d.customName === 'string' && d.customName) localStorage.setItem(MON_CUSTOM_NAME_KEY, d.customName);
  } else {
    const mergedTasks = mergeArrayById(getMonItems(), d.tasks);
    const mergedAudits = mergeArrayById(getLinkedAuditList(), d.auditReports);
    const mergedScheds = mergeArrayById(getMonSchedules(), d.schedules);
    const mergedLogs = mergeArrayById(getMonActivityLogs(), d.activityLog);

    localStorage.setItem(MON_STORAGE_KEY, JSON.stringify(mergedTasks));
    localStorage.setItem('eeegpt_audit_reports_v1', JSON.stringify(mergedAudits));
    localStorage.setItem(MON_SCHEDULES_KEY, JSON.stringify(mergedScheds));
    saveMonActivityLogs(mergedLogs);

    if (d.units) {
      const unitSet = Array.from(new Set([...getMonUnits(), ...d.units]));
      saveMonUnits(unitSet);
    }
    if (d.categories) {
      saveMonCategories(mergeArrayById(getMonCategories(), d.categories));
    }
  }

  if (typeof logMonActivity === 'function') {
    logMonActivity({ actionType: 'system', actionLabel: `Backup Restored (${mode})`, recordType: 'system', recordTitle: `${d.auditReports.length} Reports, ${d.tasks.length} Tasks` });
  }

  if (typeof window.pushCloudMonitoring === 'function') window.pushCloudMonitoring(getMonItems());
  if (typeof window.pushCloudAuditReports === 'function') window.pushCloudAuditReports(getLinkedAuditList());
  if (typeof window.pushCloudSuiteMeta === 'function') window.pushCloudSuiteMeta();
  if (typeof renderAuditReports === 'function') renderAuditReports();
  if (typeof updateAuditBadges === 'function') updateAuditBadges(false);

  pendingRestorePayload = null;
  renderMonDashboard();
  renderMonBackupModal();
  alert('✓ Backup restored successfully!');
}

// Initial local snapshot & sync UI check on load
window.addEventListener('load', () => {
  setTimeout(() => {
    saveMonAutoBackupSnapshot(false);
    updateMonSyncUI();
  }, 1200);
});
/* =========================================================
   PER-BOX CUSTOM ZOOM ENGINE (SAVED IN LOCALSTORAGE)
========================================================= */
const MON_BOX_ZOOM_KEY = 'eeegpt_mon_box_zoom_v1';
const MON_BOX_ZOOM_KEYS = [
  'kpi_cards',
  'units_strip',
  'audit_overview',
  'task_overview',
  'audit_calendar',
  'audit_table',
  'task_table'
];

function getMonBoxZooms() {
  try {
    const raw = localStorage.getItem(MON_BOX_ZOOM_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return (parsed && typeof parsed === 'object') ? parsed : {};
  } catch (e) {
    return {};
  }
}

function saveMonBoxZooms(map) {
  localStorage.setItem(MON_BOX_ZOOM_KEY, JSON.stringify(map));
}

function applyMonBoxZooms() {
  const zooms = getMonBoxZooms();

  MON_BOX_ZOOM_KEYS.forEach(key => {
    const val = Math.max(0.7, Math.min(1.6, Number(zooms[key]) || 1));
    const pctText = `${Math.round(val * 100)}%`;

    const lbl = document.getElementById(`monZoomLbl_${key}`);
    if (lbl) lbl.textContent = pctText;

    if (key === 'kpi_cards') {
      document.querySelectorAll('#monDesktopWrap .mon-dt-kpis')
        .forEach(el => { el.style.zoom = String(val); });
    } else if (key === 'units_strip') {
      document.querySelectorAll('#monDtUnitsStrip .mon-unit-pill-card, #monDtUnitsStrip .mon-unit-overview-btn')
        .forEach(el => { el.style.zoom = String(val); });
    } else {
      const target = document.getElementById(`monZoomTarget_${key}`);
      if (target) target.style.zoom = String(val);
    }
  });
}

function adjustMonBoxZoom(boxKey, delta) {
  const zooms = getMonBoxZooms();
  const current = Number(zooms[boxKey]) || 1;
  const next = Math.round(Math.max(0.7, Math.min(1.6, current + delta)) * 100) / 100;
  zooms[boxKey] = next;
  saveMonBoxZooms(zooms);
  applyMonBoxZooms();
}

function resetMonBoxZoom(boxKey) {
  const zooms = getMonBoxZooms();
  delete zooms[boxKey];
  saveMonBoxZooms(zooms);
  applyMonBoxZooms();
}

window.adjustMonBoxZoom = adjustMonBoxZoom;
window.resetMonBoxZoom = resetMonBoxZoom;
window.applyMonBoxZooms = applyMonBoxZooms;