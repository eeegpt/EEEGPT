
/* =========================================================
   EEEGPT MAIN APPLICATION LOGIC (app.js - Part 1/2)
========================================================= */

const $ = id => document.getElementById(id);

/* =========================================================
   SMART NAVIGATION HISTORY (NO GHOST BACK PAGES)
========================================================= */
(function () {
  const rawPush = history.pushState.bind(history);
  const rawReplace = history.replaceState.bind(history);
  window.__appNavStack = ['home'];
  window.__appNavIdx = 0;

  history.pushState = function (state, title, url) {
    const page = (state && state.page) || 'home';
    window.__appNavStack.length = window.__appNavIdx + 1;
    window.__appNavStack.push(page);
    window.__appNavIdx = window.__appNavStack.length - 1;
    return rawPush({ ...(state || {}), __idx: window.__appNavIdx }, title, url);
  };

  history.replaceState = function (state, title, url) {
    const page = (state && state.page) || 'home';
    window.__appNavStack[window.__appNavIdx] = page;
    return rawReplace({ ...(state || {}), __idx: window.__appNavIdx }, title, url);
  };

  window.addEventListener('popstate', function (e) {
    if (e.state && typeof e.state.__idx === 'number') {
      window.__appNavIdx = e.state.__idx;
    }
  });
})();

window.navBackTo = function (targetPage, hashUrl, fallbackShowFn) {
  if (window.__appNavIdx > 0 && window.__appNavStack[window.__appNavIdx - 1] === targetPage) {
    history.back();
    return;
  }
  history.replaceState({ page: targetPage }, '', hashUrl);
  if (typeof fallbackShowFn === 'function') fallbackShowFn();
};

/* =========================================================
   EEEGPT MAIN APPLICATION LOGIC (app.js - Part 2/2)
========================================================= */

/* =========================================================
   PAGE CONTROL & BREAKER SELECTION
========================================================= */

function hideAllPages() {
  const homeEl = document.getElementById('home');
  if (homeEl) homeEl.style.display = 'none';
  document.querySelectorAll('.page').forEach(el => el.classList.remove('on'));

  [
    'electricalPage',
    'auditPage',
    'auditReminderPage',
    'standardViewPage',
    'loadPage',
    'converterPage',
    'cablePage',
    'breakerPage',
   'pfiPage',
    'substationToolPage',
    'upsPage',
    'acPage',
    'txLoadPage',
    'genSizingPage',
    'luxPage',
    'earthingPage',
    'motorRewindingPage',
   'electronicsPage',
    'automationPage',
    'simulationLabPage',
    'automationToolsPage',
    'plcLabPage'
  ].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove('on');
  });
}


function home() {
  hideAllPages();
  document.getElementById('home').style.display = 'block';
  history.pushState({ page: 'home' }, '', '#home');
}

function showElectrical() {
  hideAllPages();
  document.getElementById('electricalPage').classList.add('on');
  history.pushState({ page: 'electrical' }, '', '#electrical');
}


/* =========================================================
   AUDIT REPORT SUBMISSION REMINDER ENGINE
========================================================= */
const AUDIT_STORAGE_KEY = 'eeegpt_audit_reports_v1';

const AUDIT_FREQ_LABELS = {
  '1m': 'Monthly',
  '3m': 'Quarterly',
  '6m': 'Half-Yearly',
  '1y': 'Yearly',
  '2y': 'Every 2 Years',
  '3y': 'Every 3 Years',
  '4y': 'Every 4 Years',
  '5y': 'Every 5 Years',
  'custom': 'Custom'
};

function getAuditReports() {
  try {
    const raw = localStorage.getItem(AUDIT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveAuditReportsToStorage(list) {
  localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(list));
  if (typeof window.pushCloudAuditReports === 'function') {
    window.pushCloudAuditReports(list);
  }
}

function parseLocalDate(str) {
  if (!str) return null;
  const parts = str.split('-').map(Number);
  if (parts.length !== 3) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function toInputDateStr(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatShortDate(str) {
  const d = parseLocalDate(str);
  if (!d) return '—';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d.getDate()}-${months[d.getMonth()]}-${String(d.getFullYear()).slice(-2)}`;
}

function getDayLeft(expStr) {
  const exp = parseLocalDate(expStr);
  if (!exp) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((exp - today) / 86400000);
}

function getAlertThresholdDays(freq) {
  const cfg = (typeof window.getMonSettings === 'function') ? window.getMonSettings() : null;
  const baseDays = (cfg && Number(cfg.auditDueDays) > 0) ? Number(cfg.auditDueDays) : 30;
  if (cfg && cfg.useFixedAuditThreshold) return baseDays;
  if (freq === '1m') return Math.min(7, baseDays);
  if (freq === '3m') return Math.min(14, baseDays);
  if (freq === '6m') return Math.min(21, baseDays);
  return baseDays;
}

function evaluateReportStatus(report) {
  const dayLeft = getDayLeft(report.expDate);
  const threshold = getAlertThresholdDays(report.freq);

  if (dayLeft === null) return { dayLeft: '—', level: 'unknown', label: 'Invalid Date', isRed: false };
  if (dayLeft < 0) return { dayLeft, level: 'expired', label: 'Expired', isRed: true };
  if (dayLeft <= threshold) return { dayLeft, level: 'due', label: 'Due Soon', isRed: true };
  if (dayLeft <= threshold * 2) return { dayLeft, level: 'upcoming', label: 'Good', isRed: false };
  return { dayLeft, level: 'excellent', label: 'Excellent', isRed: false };
}

function autoUpdateAuditNextRetest() {
  const expEl = document.getElementById('auditExpDate');
  const freqEl = document.getElementById('auditRetestFreq');
  const nextEl = document.getElementById('auditNextRetestDate');
  if (!expEl || !nextEl) return;
  const expVal = expEl.value;
  if (!expVal) { nextEl.value = ''; return; }
  if (typeof computeNextRetestDate === 'function') {
    nextEl.value = computeNextRetestDate(expVal, freqEl ? freqEl.value : '1y');
  }
}

function autoCalculateExpireDate() {
  const subVal = document.getElementById('auditSubDate').value;
  const freq = document.getElementById('auditRetestFreq').value;
  const expInput = document.getElementById('auditExpDate');

  if (!subVal || freq === 'custom') return;
  const d = parseLocalDate(subVal);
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
  expInput.value = toInputDateStr(d);
  autoUpdateAuditNextRetest();
}

function saveAuditReport() {
  const name = document.getElementById('auditReportName').value.trim();
  const category = document.getElementById('auditCategory')?.value || 'audit';
  const unit = (document.getElementById('auditUnit')?.value || '').trim();
  const rscId = document.getElementById('auditRscId').value.trim();
  const freq = document.getElementById('auditRetestFreq').value;
  const subDate = document.getElementById('auditSubDate').value;
  const expDate = document.getElementById('auditExpDate').value;
  const nextRetestDate = (document.getElementById('auditNextRetestDate')?.value || '').trim() ||
    (typeof computeNextRetestDate === 'function' ? computeNextRetestDate(expDate, freq) : '');
  const remarks = document.getElementById('auditRemarks').value.trim();
  const editId = document.getElementById('auditEditId').value;

  if (!name || !subDate || !expDate) {
    alert('Please enter Report Name, Submission Date, and Expire Date.');
    return;
  }

  const list = getAuditReports();
  if (editId) {
    const idx = list.findIndex(item => item.id === editId);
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

      if (typeof window.logMonActivity === 'function') {
        window.logMonActivity({
          actionType: 'report_updated',
          actionLabel: 'Report Updated',
          recordType: 'audit',
          recordId: editId,
          recordTitle: name
        });
        if (prev.expDate !== expDate) {
          window.logMonActivity({
            actionType: 'deadline_changed',
            actionLabel: 'Expiry Date Changed',
            recordType: 'audit',
            recordId: editId,
            recordTitle: name,
            prevValue: prev.expDate || 'None',
            newValue: expDate
          });
        }
      }
    }
  } else {
    const newRepId = 'rep_' + Date.now();
    list.push({
      id: newRepId,
      name, category, unit, rscId, freq, subDate, expDate, nextRetestDate, remarks,
      attachments: [],
      history: [{
        id: 'hist_' + Date.now(),
        date: Date.now(),
        action: 'Created',
        subDate, expDate, rscId, remarks
      }]
    });

    if (typeof window.logMonActivity === 'function') {
      window.logMonActivity({
        actionType: 'report_added',
        actionLabel: 'New Report Added',
        recordType: 'audit',
        recordId: newRepId,
        recordTitle: name,
        newValue: `Exp: ${expDate}`
      });
    }
  }

  saveAuditReportsToStorage(list);
  syncAuditToFirebase();
  cancelAuditEdit();
  renderAuditReports();
  if (typeof window.renderCloudAuthBars === 'function') window.renderCloudAuthBars();
  updateAuditBadges(false);
}

function openAuditForm() {
  const body = document.getElementById('auditFormBody');
  const btn = document.getElementById('auditFormToggleBtn');
  const chev = document.getElementById('auditFormChevron');
  const catSel = document.getElementById('auditCategory');
  const unitSel = document.getElementById('auditUnit');
  const isEditing = Boolean(document.getElementById('auditEditId')?.value);

  if (catSel && typeof renderMonCategoryOptions === 'function' && !isEditing) {
    catSel.innerHTML = renderMonCategoryOptions(catSel.value || 'audit');
  }
  if (unitSel && typeof window.renderMonUnitOptions === 'function' && !isEditing) {
    const defUnit = (typeof window.getMonActiveUnit === 'function' && window.getMonActiveUnit() !== 'ALL')
      ? window.getMonActiveUnit() : '';
    unitSel.innerHTML = window.renderMonUnitOptions(unitSel.value || defUnit, true);
  }
  if (body) body.classList.remove('hidden');
  if (btn) btn.setAttribute('aria-expanded', 'true');
  if (chev) chev.textContent = '▴';
}

function closeAuditForm() {
  const body = document.getElementById('auditFormBody');
  const btn = document.getElementById('auditFormToggleBtn');
  const chev = document.getElementById('auditFormChevron');
  if (body) body.classList.add('hidden');
  if (btn) btn.setAttribute('aria-expanded', 'false');
  if (chev) chev.textContent = '▾';
}

function toggleAuditForm() {
  const body = document.getElementById('auditFormBody');
  if (!body) return;
  if (body.classList.contains('hidden')) openAuditForm();
  else closeAuditForm();
}

function editAuditReport(id) {
  const list = getAuditReports();
  const item = list.find(r => r.id === id);
  if (!item) return;

  openAuditForm();

  const catSel = document.getElementById('auditCategory');
  if (catSel && typeof renderMonCategoryOptions === 'function') {
    catSel.innerHTML = renderMonCategoryOptions(item.category || 'audit');
  }
  const unitSel = document.getElementById('auditUnit');
  if (unitSel && typeof window.renderMonUnitOptions === 'function') {
    unitSel.innerHTML = window.renderMonUnitOptions(item.unit || '', true);
  }

  document.getElementById('auditEditId').value = item.id;
  document.getElementById('auditReportName').value = item.name;
  if (unitSel) unitSel.value = item.unit || '';
  document.getElementById('auditRscId').value = item.rscId || '';
  document.getElementById('auditRetestFreq').value = item.freq || '1y';
  document.getElementById('auditSubDate').value = item.subDate;
  document.getElementById('auditExpDate').value = item.expDate;
  if (document.getElementById('auditNextRetestDate')) {
    document.getElementById('auditNextRetestDate').value = item.nextRetestDate ||
      (typeof computeNextRetestDate === 'function' ? computeNextRetestDate(item.expDate, item.freq || '1y') : '');
  }
  document.getElementById('auditRemarks').value = item.remarks || '';

  document.getElementById('auditFormTitle').textContent = '✏️ EDIT AUDIT REPORT';
  document.getElementById('auditSaveBtn').textContent = '✓ Update Report';
  document.getElementById('auditCancelBtn').style.display = 'inline-block';
  document.getElementById('auditFormCard').scrollIntoView({ behavior: 'smooth' });
}

function cancelAuditEdit() {
  document.getElementById('auditEditId').value = '';
  document.getElementById('auditReportName').value = '';
  document.getElementById('auditRscId').value = '';
  document.getElementById('auditRetestFreq').value = '1y';
  document.getElementById('auditSubDate').value = '';
  document.getElementById('auditExpDate').value = '';
  if (document.getElementById('auditNextRetestDate')) document.getElementById('auditNextRetestDate').value = '';
  document.getElementById('auditRemarks').value = '';

  const catSel = document.getElementById('auditCategory');
  if (catSel && typeof renderMonCategoryOptions === 'function') {
    catSel.innerHTML = renderMonCategoryOptions('audit');
  }
  const unitSel = document.getElementById('auditUnit');
  if (unitSel && typeof window.renderMonUnitOptions === 'function') {
    unitSel.innerHTML = window.renderMonUnitOptions('', true);
  }

  document.getElementById('auditFormTitle').textContent = '＋ ADD / UPDATE AUDIT REPORT';
  document.getElementById('auditSaveBtn').textContent = '＋ Save Report';
  document.getElementById('auditCancelBtn').style.display = 'none';
  closeAuditForm();
}

function deleteAuditReport(id) {
  if (!confirm('Are you sure you want to delete this report?')) return;
  const all = getAuditReports();
  const target = all.find(r => r.id === id);
  const list = all.filter(r => r.id !== id);
  saveAuditReportsToStorage(list);

  if (target && typeof window.logMonActivity === 'function') {
    window.logMonActivity({
      actionType: 'record_deleted',
      actionLabel: 'Audit Report Deleted',
      recordType: 'audit',
      recordId: id,
      recordTitle: target.name,
      prevValue: `Exp: ${target.expDate || '—'}`
    });
  }

  syncAuditToFirebase();
  closeAuditForm();
  renderAuditReports();
  updateAuditBadges(false);
}

function escapeHTML(str) {
  return String(str || '').replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function renderAuditReports() {
  const list = getAuditReports();
  const filter = document.getElementById('auditFilterStatus') ? document.getElementById('auditFilterStatus').value : 'all';
  const tbody = document.getElementById('auditTableBody');
  if (!tbody) return;

  let validCount = 0;
  let dueCount = 0;
  let expiredCount = 0;
  const redAlerts = [];

  const enriched = list.map(r => {
    const st = evaluateReportStatus(r);
    if (st.level === 'expired') {
      expiredCount++;
      redAlerts.push(`${r.name} (Expired ${Math.abs(st.dayLeft)}d ago)`);
    } else if (st.level === 'due') {
      dueCount++;
      redAlerts.push(`${r.name} (${st.dayLeft} days left)`);
    } else {
      validCount++;
    }
    return { ...r, st };
  });

  enriched.sort((a, b) => (a.st.dayLeft ?? 99999) - (b.st.dayLeft ?? 99999));

  document.getElementById('kpiTotalReports').textContent = list.length;
  document.getElementById('kpiValidReports').textContent = validCount;
  document.getElementById('kpiDueReports').textContent = dueCount;
  document.getElementById('kpiExpiredReports').textContent = expiredCount;

  const banner = document.getElementById('auditAlertBanner');
  if (banner) {
    if (redAlerts.length > 0) {
      banner.style.display = 'block';
      banner.innerHTML = `<strong>🔔 Action Required (${redAlerts.length} Report${redAlerts.length > 1 ? 's' : ''}):</strong><br>` +
        redAlerts.map(msg => `• ${escapeHTML(msg)}`).join('<br>');
    } else {
      banner.style.display = 'none';
      banner.innerHTML = '';
    }
  }

  const filtered = enriched.filter(item => {
    if (filter === 'red') return item.st.isRed;
    if (filter === 'valid') return !item.st.isRed;
    return true;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" style="text-align:center; color:var(--m); padding:20px;">No matching audit reports found.</td></tr>';
  } else {
    tbody.innerHTML = filtered.map(r => {
      const st = r.st;
      let rowClass = '';
      let statusHtml = `<span class="audit-status-excellent">${st.label}</span>`;

      if (st.level === 'expired') {
        rowClass = 'row-red';
        statusHtml = `<span class="audit-status-red">${st.label}</span>`;
      } else if (st.level === 'due') {
        rowClass = 'row-yellow';
        statusHtml = `<span class="audit-status-yellow">${st.label}</span>`;
      } else if (st.level === 'upcoming') {
        statusHtml = `<span class="audit-status-warning">${st.label}</span>`;
      }
      const dayText = (typeof st.dayLeft === 'number' && st.dayLeft < 0) ? `${st.dayLeft} (Overdue)` : st.dayLeft;
      const attCount = Array.isArray(r.attachments) ? r.attachments.length : 0;
      const catTxt = (typeof getMonCategoryLabel === 'function' && r.category) ? getMonCategoryLabel(r.category) : '';

      return `
        <tr class="${rowClass}">
          <td>
            <span class="mon-dt-rep-link" onclick="if(typeof openAuditReportDetail==='function') openAuditReportDetail('${r.id}')">${escapeHTML(r.name)}</span>
            ${attCount > 0 ? `<span class="mon-att-pill" title="${attCount} document(s)">📎 ${attCount}</span>` : ''}
            ${(catTxt || r.unit) ? `<div style="font-size:10.5px; color:var(--m); font-weight:500;">${[catTxt, r.unit].filter(Boolean).map(escapeHTML).join(' • ')}</div>` : ''}
          </td>
          <td>${escapeHTML(r.rscId || '—')}</td>
          <td style="color:#059669; font-weight:700;">${formatShortDate(r.subDate)}</td>
          <td style="color:#1d4ed8; font-weight:700;">${formatShortDate(r.expDate)}</td>
          <td>${AUDIT_FREQ_LABELS[r.freq] || r.freq}</td>
          <td style="font-weight:800;">${dayText}</td>
          <td>${statusHtml}</td>
          <td>${escapeHTML(r.remarks || '')}</td>
          <td class="audit-row-act">
            <button type="button" onclick="if(typeof openAuditReportDetail==='function') openAuditReportDetail('${r.id}')" title="Details &amp; Docs">👁️</button>
            <button type="button" onclick="editAuditReport('${r.id}')" title="Edit">✏️</button>
            <button type="button" class="del" onclick="deleteAuditReport('${r.id}')" title="Delete">🗑️</button>
          </td>
        </tr>
      `;
    }).join('');
  }

  if (typeof window.refreshMonNotifications === 'function') {
    window.refreshMonNotifications();
  }
}

const VAPID_PUBLIC_KEY = 'BPJ1PJUFFAYMWdcwWuXHDVP-yjag-Bhru2gW7VS46wCn8uOawg6zpNrloMs7MyoAZ_rZHiJIcG70h8RfYpcKKZ8';
const AUDIT_DEVICE_KEY = 'eeegpt_device_id';

function getAuditDeviceId() {
  let id = localStorage.getItem(AUDIT_DEVICE_KEY);
  if (!id) {
    id = 'dev_' + Date.now() + '_' + Math.random().toString(36).slice(2, 10);
    localStorage.setItem(AUDIT_DEVICE_KEY, id);
  }
  return id;
}

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

async function syncAuditToFirebase(customSub, throwOnError = false) {
  try {
    if (!window.firebaseDB || !window.firebaseSet || !window.firebaseRef) {
      throw new Error('Firebase এখনো লোড হয়নি।');
    }
    const deviceId = getAuditDeviceId();
    const reports = getAuditReports();

    let subData = customSub || null;
    if (!subData && 'serviceWorker' in navigator && 'PushManager' in window) {
      const reg = await navigator.serviceWorker.ready;
      const existingSub = await reg.pushManager.getSubscription();
      if (existingSub) subData = existingSub.toJSON();
    }

    await window.firebaseSet(
      window.firebaseRef(window.firebaseDB, 'audit_devices/' + deviceId + '/reports'),
      reports
    );
    if (subData) {
      await window.firebaseSet(
        window.firebaseRef(window.firebaseDB, 'audit_devices/' + deviceId + '/subscription'),
        subData
      );
    }
    await window.firebaseSet(
      window.firebaseRef(window.firebaseDB, 'audit_devices/' + deviceId + '/updatedAt'),
      Date.now()
    );
    return true;
  } catch (err) {
    console.warn('Firebase audit sync skipped:', err);
    if (throwOnError) throw err;
    return false;
  }
}

function updateAuditBadges(triggerOSNotify) {
  const list = getAuditReports();
  const redItems = list.filter(r => evaluateReportStatus(r).isRed);
  const count = redItems.length;

  ['homeAuditBadge', 'auditToolBadge'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    if (count > 0) {
      el.style.display = 'inline-flex';
      el.textContent = count;
    } else {
      el.style.display = 'none';
    }
  });

  if (navigator.setAppBadge) {
    if (count > 0) navigator.setAppBadge(count).catch(() => {});
    else if (navigator.clearAppBadge) navigator.clearAppBadge().catch(() => {});
  }

  if (triggerOSNotify && count > 0 && 'Notification' in window && Notification.permission === 'granted') {
    const todayKey = 'eeegpt_last_notify_' + toInputDateStr(new Date());
    if (!sessionStorage.getItem(todayKey)) {
      sessionStorage.setItem(todayKey, '1');
      new Notification(`EEEGPT Audit Alert (${count} Report Due)`, {
        body: redItems.slice(0, 3).map(r => `${r.name} (${evaluateReportStatus(r).dayLeft}d left)`).join('\n'),
        icon: 'assets/icon.webp'
      });
    }
  }
}

async function requestAuditNotificationPermission() {
  if (!('Notification' in window)) {
    alert('This browser does not support notifications.');
    return;
  }
  if (!VAPID_PUBLIC_KEY || VAPID_PUBLIC_KEY === 'YOUR_VAPID_PUBLIC_KEY_HERE') {
    alert('VAPID Public Key বসানো হয়নি!');
    return;
  }

  const perm = await Notification.requestPermission();
  if (perm !== 'granted') {
    alert('Notification permission was not granted.');
    return;
  }

  try {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      alert('এই ব্রাউজারে Background Push সাপোর্ট নেই।');
      return;
    }

    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
      });
    }

    await syncAuditToFirebase(sub.toJSON(), true);
    updateAuditBadges(true);
    alert('Push Alerts enabled & saved to server!');
  } catch (err) {
    alert('Push বা Firebase এরর: ' + err.message);
  }
}

async function testAuditServerPush() {
  try {
    await syncAuditToFirebase();
    const deviceId = getAuditDeviceId();
    const res = await fetch('/api/cron-audit?deviceId=' + encodeURIComponent(deviceId));
    const data = await res.json();
    if (res.ok && data.notificationsSent > 0) {
      alert('Push notification sent! Check your notification bar / app icon.');
    } else if (res.ok) {
      alert('Checked successfully! No due reports found OR Enable Alert was not clicked first.');
    } else {
      alert('Server response: ' + (data.error || 'Error sending push'));
    }
  } catch (err) {
    alert('Test Push works after deploying to Vercel: ' + err.message);
  }
}

window.addEventListener('load', () => {
  setTimeout(() => syncAuditToFirebase(), 1500);
});

function exportAuditCSV() {
  const list = getAuditReports();
  if (list.length === 0) {
    alert('No reports to export.');
    return;
  }
  const headers = ['Name of Report', 'RSC ID', 'Submission Date', 'Expire Date', 'Re-Test', 'Day Left', 'Status', 'Remarks'];
  const rows = list.map(r => {
    const st = evaluateReportStatus(r);
    return [
      `"${(r.name || '').replace(/"/g, '""')}"`,
      `"${(r.rscId || '').replace(/"/g, '""')}"`,
      formatShortDate(r.subDate),
      formatShortDate(r.expDate),
      AUDIT_FREQ_LABELS[r.freq] || r.freq,
      st.dayLeft,
      st.label,
      `"${(r.remarks || '').replace(/"/g, '""')}"`
    ].join(',');
  });

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `EEEGPT_Audit_Reports_${toInputDateStr(new Date())}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function showAuditReminder() {
  hideAllPages();
  document.getElementById('auditReminderPage').classList.add('on');
  closeAuditForm();
  renderAuditReports();
  if (typeof window.renderCloudAuthBars === 'function') window.renderCloudAuthBars();
  updateAuditBadges(false);
  history.pushState({ page: 'auditReminder' }, '', '#audit-reminder');
}

function backFromAuditReminder() {
  navBackTo('monitoring', '#monitoring', () => {
    if (typeof showMonitoring === 'function') showMonitoring(false);
  });
}

updateAuditBadges(true);

function showAudit() {
  hideAllPages();
  document.getElementById('auditPage').classList.add('on');
  history.pushState({ page: 'audit' }, '', '#audit');
}

/* =========================================================
   STANDARD CODE SEARCH ENGINE (HYBRID OFFLINE + FIREBASE)
========================================================= */
const STD_CACHE_KEY = 'eeegpt_standards_cache_v1';
const STD_VERSION_KEY = 'eeegpt_standards_ver_v1';
const DEFAULT_STD_VERSION = 3;

let ACTIVE_STANDARDS_DB = [];
let currentStandardFilter = 'BNBC';
let currentTopicFilter = 'ALL';

function loadStandardsCache() {
  try {
    const cached = localStorage.getItem(STD_CACHE_KEY);
    const localVer = Number(localStorage.getItem(STD_VERSION_KEY) || 0);
    if (cached && localVer >= DEFAULT_STD_VERSION) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) {
        ACTIVE_STANDARDS_DB = parsed;
        return;
      }
    } else if (localVer < DEFAULT_STD_VERSION) {
      localStorage.removeItem(STD_CACHE_KEY);
      localStorage.setItem(STD_VERSION_KEY, String(DEFAULT_STD_VERSION));
    }
  } catch (e) {}
  ACTIVE_STANDARDS_DB = typeof DEFAULT_STANDARDS_DB !== 'undefined' ? DEFAULT_STANDARDS_DB.slice() : [];
}

function updateStandardBoxCounts() {
  const counts = { BNBC: 0, RSC: 0, NFPA: 0, IEC: 0 };
  ACTIVE_STANDARDS_DB.forEach(item => {
    if (counts[item.standard] !== undefined) counts[item.standard]++;
  });

  if (document.getElementById('countBNBC')) document.getElementById('countBNBC').textContent = `${counts.BNBC} Rules`;
  if (document.getElementById('countRSC'))  document.getElementById('countRSC').textContent  = `${counts.RSC} Rules`;
  if (document.getElementById('countNFPA')) document.getElementById('countNFPA').textContent = `${counts.NFPA} Rules`;
  if (document.getElementById('countIEC'))  document.getElementById('countIEC').textContent  = `${counts.IEC} Rules`;
}

async function syncStandardsFromFirebase(manual = false) {
  const badge = document.getElementById('stdHubSyncBadge');
  try {
    if (!window.firebaseDB || !window.firebaseGet || !window.firebaseRef) {
      if (manual) alert('Firebase এখনো সংযুক্ত হয়নি, অফলাইন ডেটাবেস চালু আছে।');
      return;
    }

    const verSnap = await window.firebaseGet(window.firebaseRef(window.firebaseDB, 'standards_meta/version'));
    const remoteVer = verSnap.exists() ? Number(verSnap.val()) : 0;
    const localVer = Number(localStorage.getItem(STD_VERSION_KEY) || DEFAULT_STD_VERSION);

    if (remoteVer > localVer) {
      const dataSnap = await window.firebaseGet(window.firebaseRef(window.firebaseDB, 'standards_data'));
      if (dataSnap.exists()) {
        const val = dataSnap.val();
        const arr = Array.isArray(val) ? val : Object.values(val || {});
        if (arr.length > 0) {
          ACTIVE_STANDARDS_DB = arr;
          localStorage.setItem(STD_CACHE_KEY, JSON.stringify(arr));
          localStorage.setItem(STD_VERSION_KEY, String(remoteVer));
          updateStandardBoxCounts();
          if (document.getElementById('standardViewPage').classList.contains('on')) {
            renderStandardView();
          }
          if (badge) badge.textContent = `● Synced (v${remoteVer})`;
          if (manual) alert(`নতুন আপডেট পাওয়া গেছে! ভার্সন v${remoteVer} (${arr.length}টি রুলস) সিঙ্ক হয়েছে।`);
          return;
        }
      }
    }

    if (badge) badge.textContent = `● Up-to-date (v${Math.max(localVer, DEFAULT_STD_VERSION)})`;
    if (manual) alert(`সব রুলস আপডেটেড আছে (v${Math.max(localVer, DEFAULT_STD_VERSION)})।`);
  } catch (err) {
    console.warn('Standards sync skipped (offline mode):', err);
    if (manual) alert('অফলাইন মোডে চলছে — লোকাল ভেরিফাইড ডেটাবেস সক্রিয় আছে।');
  }
}

function highlightMatch(text, query) {
  const safe = escapeHTML(text);
  if (!query) return safe;
  const words = query.trim().split(/\s+/).filter(w => w.length >= 2);
  if (words.length === 0) return safe;
  const pattern = words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  return safe.replace(new RegExp(`(${pattern})`, 'gi'), '<mark>$1</mark>');
}

function matchStandardRule(rule, query) {
  if (!query) return true;
  const hay = `${rule.standard} ${rule.topic} ${rule.title} ${rule.clause} ${rule.limits} ${rule.summary} ${rule.auditCheck} ${rule.keywords}`.toLowerCase();
  const terms = query.toLowerCase().trim().split(/\s+/);
  return terms.every(t => hay.includes(t));
}

function buildRuleCardHTML(rule, query) {
  const stdClass = rule.standard.toLowerCase();
  return `
    <div class="std-rule-card">
      <div class="std-card-top">
        <div class="std-badges">
          <span class="std-badge ${stdClass}">${escapeHTML(rule.standard)}</span>
          <span class="std-badge topic">${escapeHTML(rule.topic)}</span>
        </div>
        <button type="button" class="std-copy-btn" onclick="copyStandardRule('${rule.id}', this)">📋 Copy</button>
      </div>
      <h3 class="std-rule-title">${highlightMatch(rule.title, query)}</h3>
      <div class="std-clause">📖 Ref: ${highlightMatch(rule.clause, query)}</div>
      <div class="std-limits">⚡ Limit / Spec: ${highlightMatch(rule.limits, query)}</div>
      <div class="std-summary">${highlightMatch(rule.summary, query)}</div>
      <div class="std-audit-tip"><strong>🔎 Auditor Check:</strong> ${highlightMatch(rule.auditCheck, query)}</div>
    </div>
  `;
}

function copyStandardRule(id, btn) {
  const rule = ACTIVE_STANDARDS_DB.find(r => r.id === id);
  if (!rule) return;
  const text = `[${rule.standard}] ${rule.title}\nRef: ${rule.clause}\nLimit: ${rule.limits}\nRule: ${rule.summary}\nAudit Check: ${rule.auditCheck}`;
  navigator.clipboard.writeText(text).then(() => {
    const old = btn.textContent;
    btn.textContent = '✓ Copied';
    setTimeout(() => { btn.textContent = old; }, 1400);
  }).catch(() => alert(text));
}

function runGlobalStandardSearch() {
  const input = document.getElementById('auditGlobalSearchInput');
  const clearBtn = document.getElementById('auditGlobalClearBtn');
  const resultsWrap = document.getElementById('auditGlobalResultsWrap');
  const browseWrap = document.getElementById('auditBrowseSection');
  const listEl = document.getElementById('auditGlobalResultsList');
  const countEl = document.getElementById('auditGlobalResultsCount');

  const query = input ? input.value.trim() : '';

  const stds = ['BNBC', 'RSC', 'NFPA', 'IEC'];
  const counts = { BNBC: 0, RSC: 0, NFPA: 0, IEC: 0 };
  const matches = [];

  ACTIVE_STANDARDS_DB.forEach(r => {
    if (!query || matchStandardRule(r, query)) {
      if (counts[r.standard] !== undefined) counts[r.standard]++;
      if (query) matches.push(r);
    }
  });

  stds.forEach(std => {
    const countBadge = document.getElementById('count' + std);
    const boxBtn = countBadge ? countBadge.closest('.std-box') : null;
    const c = counts[std];
    if (countBadge) {
      countBadge.textContent = query ? `${c} Match${c === 1 ? '' : 'es'}` : `${c} Rules`;
    }
    if (boxBtn) {
      boxBtn.classList.toggle('has-match', Boolean(query && c > 0));
      boxBtn.classList.toggle('no-match', Boolean(query && c === 0));
    }
  });

  if (!query) {
    if (clearBtn) clearBtn.style.display = 'none';
    if (resultsWrap) resultsWrap.style.display = 'none';
    if (browseWrap) browseWrap.style.display = 'block';
    if (listEl) listEl.innerHTML = '';
    return;
  }

  if (clearBtn) clearBtn.style.display = 'flex';
  if (resultsWrap) resultsWrap.style.display = 'block';
  if (browseWrap) browseWrap.style.display = 'none';

  if (countEl) {
    countEl.innerHTML = `<strong>${matches.length}</strong> rule${matches.length === 1 ? '' : 's'} found`;
  }

  if (listEl) {
    listEl.innerHTML = matches.length > 0
      ? matches.map(r => buildRuleCardHTML(r, query)).join('')
      : `<div class="card" style="text-align:center; color:var(--m); padding:24px;">No matching rules found for "${escapeHTML(query)}".</div>`;
  }
}

function clearGlobalStandardSearch() {
  const input = document.getElementById('auditGlobalSearchInput');
  if (input) input.value = '';
  runGlobalStandardSearch();
}

function openStandardBox(stdName) {
  currentStandardFilter = stdName;
  currentTopicFilter = 'ALL';

  const meta = {
    BNBC: { title: 'BNBC 2020 Codes & Rules', sub: 'Bangladesh National Building Code (Part VIII)' },
    RSC:  { title: 'RSC Technical Guidelines V1.0', sub: 'RMG Sustainability Council Electrical Safety' },
    NFPA: { title: 'NFPA Electrical & Fire Codes', sub: 'NFPA 70 (NEC) • NFPA 70E • NFPA 780' },
    IEC:  { title: 'IEC International Standards', sub: 'IEC 60364 • IEC 62305 • IEC 61439' }
  }[stdName] || { title: stdName, sub: 'All Codes & Rules' };

  document.getElementById('stdViewTitle').textContent = meta.title;
  document.getElementById('stdViewSub').textContent = meta.sub;

  const globalInput = document.getElementById('auditGlobalSearchInput');
  const activeQuery = globalInput ? globalInput.value.trim() : '';

  const viewInput = document.getElementById('stdViewSearchInput');
  if (viewInput) viewInput.value = activeQuery;

  const viewClear = document.getElementById('stdViewClearBtn');
  if (viewClear) viewClear.style.display = activeQuery ? 'flex' : 'none';

  hideAllPages();
  document.getElementById('standardViewPage').classList.add('on');

  buildTopicChipsForStandard(stdName);
  renderStandardView();
  history.pushState({ page: 'standardView', std: stdName }, '', `#standard-${stdName.toLowerCase()}`);
}

function backFromStandardView() {
  navBackTo('standardization', '#standardization', () => {
    hideAllPages();
    document.getElementById('standardizationPage').classList.add('on');
  });
}
function buildTopicChipsForStandard(stdName) {
  const container = document.getElementById('stdTopicChips');
  if (!container) return;

  const stdRules = ACTIVE_STANDARDS_DB.filter(r => r.standard === stdName);
  const topics = ['ALL', ...new Set(stdRules.map(r => r.topic))];

  container.innerHTML = topics.map(tp => `
    <button type="button" class="std-chip ${tp === currentTopicFilter ? 'active' : ''}" onclick="setStandardTopic('${tp}')">
      ${tp === 'ALL' ? 'All Topics' : escapeHTML(tp)}
    </button>
  `).join('');
}

function setStandardTopic(tp) {
  currentTopicFilter = tp;
  buildTopicChipsForStandard(currentStandardFilter);
  renderStandardView();
}

function clearStandardViewSearch() {
  document.getElementById('stdViewSearchInput').value = '';
  renderStandardView();
}

function renderStandardView() {
  const input = document.getElementById('stdViewSearchInput');
  const clearBtn = document.getElementById('stdViewClearBtn');
  const listEl = document.getElementById('stdViewList');
  const countEl = document.getElementById('stdViewCount');

  const query = input ? input.value.trim() : '';
  if (clearBtn) clearBtn.style.display = query ? 'flex' : 'none';

  const matches = ACTIVE_STANDARDS_DB.filter(r => {
    if (r.standard !== currentStandardFilter) return false;
    if (currentTopicFilter !== 'ALL' && r.topic !== currentTopicFilter) return false;
    return matchStandardRule(r, query);
  });

  if (countEl) countEl.textContent = `${matches.length} rule${matches.length === 1 ? '' : 's'} shown`;

  if (matches.length === 0) {
    listEl.innerHTML = `<div class="card" style="text-align:center; color:var(--m); padding:24px;">No rules matched in ${escapeHTML(currentStandardFilter)}.</div>`;
    return;
  }

  listEl.innerHTML = matches.map(r => buildRuleCardHTML(r, query)).join('');
}

loadStandardsCache();
updateStandardBoxCounts();
window.addEventListener('load', () => {
  setTimeout(() => syncStandardsFromFirebase(false), 1800);
});

/* =========================================================
   ELECTRONICS & AUTOMATION NAVIGATION
========================================================= */
function showElectronics() {
  hideAllPages();
  document.getElementById('electronicsPage').classList.add('on');
  calculateColorCode();
  decodeSmdResistor();
  calculateDivider();
  calculateLedResistor();
  calculateRcFilter();
  calculate555();
  history.pushState({ page: 'electronics' }, '', '#electronics');
}

function showAutomation() {
  hideAllPages();
  document.getElementById('automationPage').classList.add('on');
  history.pushState({ page: 'automation' }, '', '#automation');
}

function showAutomationTools() {
  hideAllPages();
  document.getElementById('automationToolsPage').classList.add('on');
  calculateAnalogScaling();
  calculateVfdSpeed();
  calculateStarDelta();
  history.pushState({ page: 'automationTools' }, '', '#automation-tools');
}

function backFromAutomationTools() {
  navBackTo('automation', '#automation', () => {
    hideAllPages();
    document.getElementById('automationPage').classList.add('on');
  });
}

/* =========================================================
   NAVIGATION HISTORY
========================================================= */

window.addEventListener('popstate', function () {
  const state = history.state;
  hideAllPages();

  if (state && state.page === 'cable') {
    document.getElementById('cablePage').classList.add('on');
    return;
  }
  if (state && state.page === 'breaker') {
    document.getElementById('breakerPage').classList.add('on');
    return;
  }
  if (state && state.page === 'pfi') {
    document.getElementById('pfiPage').classList.add('on');
    calculatePFI();
    return;
  }
  if (state && state.page === 'substationTool') {
    document.getElementById('substationToolPage').classList.add('on');
    calculateSubstationTool();
    return;
  }
  if (state && state.page === 'ups') {
    document.getElementById('upsPage').classList.add('on');
    calculateUps();
    return;
  }
  if (state && state.page === 'ac') {
    document.getElementById('acPage').classList.add('on');
    if (typeof calculateAcLoad === 'function') calculateAcLoad();
    return;
  }
  if (state && state.page === 'txLoad') {
    document.getElementById('txLoadPage').classList.add('on');
    if (typeof populateTxPresets === 'function') populateTxPresets();
    if (typeof calculateTxLoading === 'function') calculateTxLoading();
    return;
  }
  if (state && state.page === 'genSizing') {
    document.getElementById('genSizingPage').classList.add('on');
    if (typeof calculateGenSizing === 'function') calculateGenSizing();
    return;
  }
  if (state && state.page === 'lux') {
    document.getElementById('luxPage').classList.add('on');
    if (typeof calculateLux === 'function') calculateLux();
    return;
  }
  if (state && state.page === 'earthing') {
    document.getElementById('earthingPage').classList.add('on');
    if (typeof calculateEarthing === 'function') calculateEarthing();
    return;
  }
  if (state && state.page === 'motorRewinding') {
    if (typeof showMotorRewinding === 'function') showMotorRewinding();
    return;
  }
  if (state && state.page === 'electronics') {
    document.getElementById('electronicsPage').classList.add('on');
    return;
  }
  if (state && state.page === 'automation') {
    document.getElementById('automationPage').classList.add('on');
    return;
  }
  if (state && state.page === 'automationTools') {
    document.getElementById('automationToolsPage').classList.add('on');
    return;
  }
  if (state && state.page === 'simulationLab') {
    document.getElementById('simulationLabPage').classList.add('on');
    initSimLabEvents();
    renderSimCanvas();
    return;
  }
  if (state && state.page === 'plcLab') {
    if (typeof showPlcLab === 'function') showPlcLab(false);
    return;
  }
  if (state && state.page === 'converter') {
    document.getElementById('converterPage').classList.add('on');
    return;
  }
  if (state && state.page === 'load') {
    document.getElementById('loadPage').classList.add('on');
    return;
  }
  if (state && state.page === 'standardView') {
    document.getElementById('standardViewPage').classList.add('on');
    renderStandardView();
    return;
  }
  if (state && state.page === 'auditReminder') {
    document.getElementById('auditReminderPage').classList.add('on');
    renderAuditReports();
    return;
  }
  if (state && state.page === 'audit') {
    document.getElementById('auditPage').classList.add('on');
    return;
  }
  if (state && state.page === 'monitoring') {
    if (typeof showMonitoring === 'function') showMonitoring(false);
    return;
  }
  if (state && state.page === 'standardization') {
    if (typeof showStandardization === 'function') showStandardization(false);
    return;
  }
  if (state && state.page === 'electrical') {
    document.getElementById('electricalPage').classList.add('on');
    return;
  }

  document.getElementById('home').style.display = 'block';
});

if (window.location.hash === '#audit-reminder') {
  history.replaceState({ page: 'home' }, '', '#home');
  showAuditReminder();
} else {
  history.replaceState({ page: 'home' }, '', '#home');
}

/* =========================================================
   HOME BOTTOM NAV SHEET CONTROLS
========================================================= */
function openHomeModal(type) {
  const modal = document.getElementById('homeModal');
  const title = document.getElementById('homeModalTitle');
  const body = document.getElementById('homeModalBody');
  if (!modal || !title || !body) return;

  if (type === 'tools') {
    title.textContent = 'All Active Tools';
    body.innerHTML = `
      <div style="display:grid; gap:8px;">
        <button class="tool" onclick="closeHomeModal(); showConverter();">
          <span class="tool-icon">⚡</span><span><b>Power Converter</b><small>kW • Amp • Watt • HP</small></span>
        </button>
        <button class="tool" onclick="closeHomeModal(); showLoadCalculator();">
          <span class="tool-icon">🔌</span><span><b>Load Calculator</b><small>BNBC 2020 Demand &amp; Energy</small></span>
        </button>
        <button class="tool" onclick="closeHomeModal(); showCableCalculator();">
          <span class="tool-icon">📐</span><span><b>Cable Sizing &amp; Audit</b><small>BNBC 2020 • RSC Sizing &amp; Audit</small></span>
        </button>
       <button class="tool" onclick="closeHomeModal(); showBreakerSelection();">
          <span class="tool-icon">🛡️</span><span><b>MCB / MCCB / ACB Selection</b><small>IEC 60947-2 • IEC 60898</small></span>
        </button>
        <button class="tool" onclick="closeHomeModal(); showPfiCalculator();">
          <span class="tool-icon">🔋</span><span><b>PFI / Capacitor Bank Sizing</b><small>IEC 60831 • kVAR &amp; APFI Steps</small></span>
        </button>
     
        <button class="tool" onclick="closeHomeModal(); showSubstationTool();">
          <span class="tool-icon">🏭</span><span><b>Substation &amp; Fault (kA)</b><small>Transformer • Gen • Isc</small></span>
        </button>
        <button class="tool" onclick="closeHomeModal(); showUpsCalculator();">
          <span class="tool-icon">🔌</span><span><b>IPS / UPS Backup</b><small>Battery Time &amp; VA Sizing</small></span>
        </button>
        <button class="tool" onclick="closeHomeModal(); showAcCalculator();">
          <span class="tool-icon">❄️</span><span><b>AC Capacity &amp; Cooling</b><small>ASHRAE Heat Load • BTU/hr &amp; Ton</small></span>
        </button>
        <button class="tool" onclick="closeHomeModal(); showTxLoadingCalculator();">
          <span class="tool-icon">⚖️</span><span><b>Transformer Loading</b><small>% Loading • Remaining kVA • Alert</small></span>
        </button>
        <button class="tool" onclick="closeHomeModal(); showGenSizingCalculator();">
          <span class="tool-icon">⚡</span><span><b>Generator Sizing</b><small>Motor Starting • Sequence • BNBC</small></span>
        </button>
        <button class="tool" onclick="closeHomeModal(); showLuxCalculator();">
          <span class="tool-icon">💡</span><span><b>Lighting / Lux Calculator</b><small>BNBC Lumen Method • Grid Layout</small></span>
        </button>
        <button class="tool" onclick="closeHomeModal(); showEarthingCalculator();">
          <span class="tool-icon">⏚</span><span><b>Earthing Calculator</b><small>Resistance • BS 7430 • BNBC ECC</small></span>
        </button>
      <button class="tool" onclick="closeHomeModal(); showAuditReminder();">
          <span class="tool-icon">📅</span><span><b>Audit Report Reminder</b><small>Expiry &amp; Red Alert Tracker</small></span>
        </button>
        
        <button class="tool" onclick="closeHomeModal(); showMonitoring();">
          <span class="tool-icon">📊</span><span><b>Monitoring System</b><small>Audit / Testing • WIP • Pending Tasks</small></span>
        </button>
        <button class="tool" onclick="closeHomeModal(); showElectronics();">
          <span class="tool-icon">🎛️</span><span><b>Electronics Tools</b><small>Resistor • SMD • LED • RC &amp; 555</small></span>
        </button>
        <button class="tool" onclick="closeHomeModal(); showAutomation();">
          <span class="tool-icon">🤖</span><span><b>Automation Tools</b><small>PLC Scaling • VFD • Star-Delta</small></span>
        </button>
        <button class="tool" onclick="closeHomeModal(); showPlcLab();">
          <span class="tool-icon">🏭</span><span><b>Virtual PLC Lab</b><small>Ladder • Timer/Counter • Dual UI</small></span>
        </button>
        <button class="tool" onclick="closeHomeModal(); showSimulationLab();">
          <span class="tool-icon">🎛️</span><span><b>Simulation Lab</b><small>Interactive Control Circuit Simulator</small></span>
        </button>
      </div>
    `;
  } else if (type === 'about') {
    title.textContent = 'About EEEGPT & Tool Guide';
    body.innerHTML = `
      <div class="about-profile-box">
        <strong>EEEGPT</strong> — Smart Electrical Engineering Assistant built on <strong>BNBC 2020, RSC, IEC &amp; NFPA 70</strong>.<br>
        <strong>Developer:</strong> Hrridoy Hassen Inno (BSc in EEE)<br>
        <strong>Email:</strong> inno.eee@hotmail.com
      </div>

      <div style="font-size:11.5px; color:#64748b; margin-bottom:6px;">
        যেকোনো টুলের ওপর ট্যাপ করে তার ব্যবহারের নিয়ম ও কোড রেফারেন্স দেখুন:
      </div>

      <!-- CATEGORY 1: ELECTRICAL -->
      <div class="about-cat-head">1. ⚡ Electrical Tools (7)</div>

      <details class="about-tool-item">
        <summary>1.1 Power Converter</summary>
        <div class="about-tool-body">
          <strong>কাজ:</strong> kW, Ampere, Watt ও HP-এর মধ্যে দ্রুত রূপান্তর।<br>
          <strong>ব্যবহার:</strong> উপরের ঘরে মান ও কনভার্শন (যেমন <em>kW → Amp</em>) সিলেক্ট করুন। এরপর Single Phase (230V) বা Three Phase (400V) বেছে নিন—প্রয়োজনে Voltage, Power Factor (PF) ও Efficiency (η) পরিবর্তন করতে পারবেন।<br>
          <strong>রেফারেন্স:</strong> BNBC 2020 Sec 1.1.4 (230V / 400V Nominal)।<br>
          <button type="button" class="about-tool-open" onclick="closeHomeModal(); showConverter();">Open Power Converter →</button>
        </div>
      </details>

      <details class="about-tool-item">
        <summary>1.2 Load Calculator</summary>
        <div class="about-tool-body">
          <strong>কাজ:</strong> বাসা, অফিস বা ফ্যাক্টরির মোট কানেক্টেড লোড, ম্যাক্সিমাম ডিমান্ড, মিটার সাইজ এবং দৈনিক/মাসিক বিদ্যুৎ বিল ইউনিট (kWh) নির্ণয়।<br>
          <strong>ব্যবহার:</strong> প্রথমে <em>Diversity Factor</em> (Residential 0.75, Commercial 0.85, RSC Factory 0.70) সিলেক্ট করুন। এরপর Light, Fan ও Other Load-এ সংখ্যা (Qty), Watt অথবা kW এবং দৈনিক ব্যবহারের ঘণ্টা (Hours) লিখুন।<br>
          <strong>রেফারেন্স:</strong> BNBC 2020 Sec 1.3.2 &amp; App. A, DESCO/DPDC/BPDB (≤7.5 kW 1-Phase, &gt;7.5 kW 3-Phase, &gt;50 kW Substation)।<br>
          <button type="button" class="about-tool-open" onclick="closeHomeModal(); showLoadCalculator();">Open Load Calculator →</button>
        </div>
      </details>

      <details class="about-tool-item">
        <summary>1.3 Cable Sizing &amp; Audit</summary>
        <div class="about-tool-body">
          <strong>কাজ:</strong> (১) <em>New Cable Sizing</em>: নতুন প্রজেক্টের জন্য সঠিক ক্যাবল, Parallel Runs, ECC, Conduit ও ব্রেকার বের করা। (২) <em>Existing Cable Audit</em>: পুরোনো ক্যাবলের নিরাপদ লোড, ভোল্টেজ ড্রপ ও ব্রেকার যাচাই।<br>
          <strong>ব্যবহার:</strong> Load, Phase, Route Length, Ambient Temp ও Grouping দিন; এরপর Conductor (Cu/Al), Insulation (PVC/XLPE), Cable Type (BYA/NYY) ও Installation Method সিলেক্ট করে <em>Calculate</em> চাপুন। চাইলে A4 PDF প্রিন্ট করতে পারবেন।<br>
          <strong>রেফারেন্স:</strong> BNBC 2020 Sec 1.3.7 (≤2.5% Drop), Table 8.1.26 (ECC), Cl. 1.3.30 (Ib ≤ In ≤ Iz), NEC 40% Conduit Rule, IEC 60364-5-52।<br>
          <button type="button" class="about-tool-open" onclick="closeHomeModal(); showCableCalculator();">Open Cable Sizing &amp; Audit →</button>
        </div>
      </details>

      <details class="about-tool-item">
        <summary>1.4 MCB / MCCB / ACB Selection</summary>
        <div class="about-tool-body">
          <strong>কাজ:</strong> মোটর (DOL, Star-Delta, VFD), ট্রান্সফরমার, ক্যাপাসিটর বা ডিসি সার্কিটের জন্য সঠিক ব্রেকার টাইপ, অ্যাম্পিয়ার (In), কার্ভ (B/C/D/LSI), ব্রেকিং ক্যাপাসিটি (kA) ও ন্যূনতম ক্যাবল সাইজ নির্ণয়।<br>
          <strong>ব্যবহার:</strong> Load Type, লোডের মান (kW/HP/A/kVA), Phase এবং প্যানেলের অবস্থান (Branch / Floor DB / Main LT) সিলেক্ট করুন।<br>
          <strong>রেফারেন্স:</strong> IEC 60898-1, IEC 60947-2, BNBC 2020 Cl. 1.3.30, NFPA 70 Art. 430.22।<br>
          <button type="button" class="about-tool-open" onclick="closeHomeModal(); showBreakerSelection();">Open Breaker Selection →</button>
        </div>
      </details>

      <details class="about-tool-item">
        <summary>1.5 PFI / Capacitor Bank Sizing</summary>
        <div class="about-tool-body">
          <strong>কাজ:</strong> লো-পাওয়ার ফ্যাক্টর জরিমানা এড়াতে বর্তমান PF থেকে টার্গেট PF-এ নিতে কত kVAR ক্যাপাসিটর ব্যাংক লাগবে ও কত % কারেন্ট সাশ্রয় হবে তা হিসাব।<br>
          <strong>ব্যবহার:</strong> লোড (kW/kVA/A), ভোল্টেজ, Current PF (যেমন 0.78) ও Target PF (যেমন 0.98) লিখলে অটোমেটিক APFI স্টেপ প্ল্যান ও ব্রেকার সাইজ দেখাবে।<br>
          <strong>রেফারেন্স:</strong> IEC 60831-1 (135% Harmonic Breaker Rule) ও Utility PF Tariff।<br>
          <button type="button" class="about-tool-open" onclick="closeHomeModal(); showPfiCalculator();">Open PFI Calculator →</button>
        </div>
      </details>

      <details class="about-tool-item">
        <summary>1.6 Substation, Generator &amp; Fault (kA)</summary>
        <div class="about-tool-body">
          <strong>কাজ:</strong> কানেক্টেড লোড থেকে ট্রান্সফরমার kVA, স্ট্যান্ডবাই জেনারেটর kVA/kW, ট্রান্সফরমার সেকেন্ডারি Short-Circuit Fault Level (Isc kA) ও ন্যূনতম রুম এরিয়া হিসাব।<br>
          <strong>ব্যবহার:</strong> Connected Load (kW), Diversity Factor (RSC 0.70 / BNBC 0.75), Future Margin (%) ও Transformer %Z দিন। এতে Main LT ইনকামার ব্রেকারের ন্যূনতম kA জানা যাবে।<br>
          <strong>রেফারেন্স:</strong> RSC Sec 10.5.1 &amp; 10.5.3, IEC 60909, BNBC 2020 Tables 8.1.23 &amp; 8.1.24।<br>
          <button type="button" class="about-tool-open" onclick="closeHomeModal(); showSubstationTool();">Open Substation Tool →</button>
        </div>
      </details>

      <details class="about-tool-item">
        <summary>1.7 IPS / UPS &amp; Battery Backup</summary>
        <div class="about-tool-body">
          <strong>কাজ:</strong> চলমান লোড ও ব্যাটারি ব্যাংক (V, Ah) অনুযায়ী ব্যাকআপ সময়, ন্যূনতম ইনভার্টার VA রেটিং, ডিসি কারেন্ট, ফিউজ ও চার্জিং সময় নির্ণয়।<br>
          <strong>ব্যবহার:</strong> Running Watt, System DC Voltage (12V–120V), Battery Ah, Parallel Strings ও Battery Type (Tubular/Lithium/Lead-Acid) নির্বাচন করুন।<br>
          <strong>রেফারেন্স:</strong> IEEE 485, IEC 62040-3।<br>
          <button type="button" class="about-tool-open" onclick="closeHomeModal(); showUpsCalculator();">Open IPS/UPS Calculator →</button>
        </div>
      </details>

      <details class="about-tool-item">
        <summary>1.8 AC Capacity &amp; Room Cooling</summary>
        <div class="about-tool-body">
          <strong>কাজ:</strong> রুমের মাপ, ছাদ, দেয়াল, জানালা, মানুষ ও যন্ত্রপাতির হিট লোড হিসাব করে সঠিক AC টনেজ (BTU/hr, Ton ও আনুমানিক বিদ্যুৎ খরচ) নির্ণয়।<br>
          <strong>ব্যবহার:</strong> দ্রুত ধারণার জন্য <em>Quick Estimate</em> এবং সঠিক ইঞ্জিনিয়ারিং সিলেকশনের জন্য <em>Detailed Heat Load</em> ট্যাব ব্যবহার করুন।<br>
          <strong>রেফারেন্স:</strong> ASHRAE Handbook — Fundamentals &amp; BNBC 2020 Part VIII Chapter 2।<br>
          <button type="button" class="about-tool-open" onclick="closeHomeModal(); showAcCalculator();">Open AC Calculator →</button>
        </div>
      </details>

      <details class="about-tool-item">
        <summary>1.9 Transformer Loading Calculator</summary>
        <div class="about-tool-body">
          <strong>কাজ:</strong> বিদ্যমান 1-Phase বা 3-Phase ট্রান্সফরমারের প্রকৃত লোডিং %, অবশিষ্ট kVA/kW/Ampere ক্ষমতা ও ওভারলোড অ্যালার্ট নির্ণয়।<br>
          <strong>ব্যবহার:</strong> ট্রান্সফরমারের kVA, ভোল্টেজ, বর্তমান লোড (kW, kVA বা ক্ল্যাম্প-মিটারের Ampere) ও Power Factor দিলে নিরাপদ লোড হেডরুম ও PFI অপটিমাইজেশন দেখাবে।<br>
          <strong>রেফারেন্স:</strong> IEC 60076-7, IEEE C57.91, BNBC 2020 &amp; RSC Sec 10.5–10.6।<br>
          <button type="button" class="about-tool-open" onclick="closeHomeModal(); showTxLoadingCalculator();">Open Transformer Loading →</button>
        </div>
      </details>

      <details class="about-tool-item">
        <summary>1.10 Generator Sizing Calculator</summary>
        <div class="about-tool-body">
          <strong>কাজ:</strong> কানেক্টেড লোড, ডাইভার্সিটি ফ্যাক্টর এবং একাধিক মোটরের স্টার্টিং মেথড (DOL, Star-Delta, Soft-Starter, VFD) ও সিকোয়েন্স অনুযায়ী সঠিক জেনারেটর kVA নির্ণয়।<br>
          <strong>BNBC ও RSC রুলস:</strong> Table 8.1.24 ন্যূনতম রুম এরিয়া, RSC Sec 10.8.7 (1.25× ATS), Sec 10.8.2 (ডুয়েল আর্থিং) ও Sec 3.4.2.1.3 (≤2,500 L ফুয়েল ও ২-ঘণ্টা সেপারেশন) অটোমেটিক দেখায়।<br>
          <button type="button" class="about-tool-open" onclick="closeHomeModal(); showGenSizingCalculator();">Open Generator Sizing →</button>
        </div>
      </details>

      <details class="about-tool-item">
        <summary>1.11 Lighting / Lux Calculator</summary>
        <div class="about-tool-body">
          <strong>কাজ:</strong> রুমের মাপ, প্রয়োজনীয় Lux লেভেল, লুমিনেয়ারের Lumen ও UF/MF অনুযায়ী কয়টি লাইট লাগবে, সিমেট্রিক গ্রিড (Rows × Cols) এবং স্পেসিং নির্ণয়।<br>
          <strong>BNBC ও RSC রুলস:</strong> BNBC 2020 Part VIII Sec 1.2.3.1 (Lumen Method) ও Tables 8.1.5–8.1.14 এবং RSC Sec 10.12 (Egress) / 10.15 (Warehouse Enclosure)।<br>
          <button type="button" class="about-tool-open" onclick="closeHomeModal(); showLuxCalculator();">Open Lighting / Lux →</button>
        </div>
      </details>

      <details class="about-tool-item">
        <summary>1.12 Earthing Calculator</summary>
        <div class="about-tool-body">
          <strong>কাজ:</strong> Copper Rod, GI Pipe ও Plate ইলেকট্রোডের তাত্ত্বিক আর্থ রেজিস্ট্যান্স (প্যারালাল স্পেসিংসহ) এবং BNBC Table 8.1.26 ও ফল্ট কারেন্ট অনুযায়ী আর্থিং কন্ডাক্টর সাইজ নির্ণয়।<br>
          <strong>নোট:</strong> সাইটে আসল আর্থ রেজিস্ট্যান্স নিশ্চিত করতে অবশ্যই ক্যালিব্রেটেড Earth Tester দিয়ে পরীক্ষা করতে হবে।<br>
          <button type="button" class="about-tool-open" onclick="closeHomeModal(); showEarthingCalculator();">Open Earthing Calculator →</button>
        </div>
      </details>
      
      <!-- CATEGORY 2: AUDIT & STANDARDIZATION -->
      <div class="about-cat-head">2. 📋 Audit &amp; Standardization (2)</div>

      <details class="about-tool-item">
        <summary>2.1 Standard Code Engine (BNBC • RSC • NFPA • IEC)</summary>
        <div class="about-tool-body">
          <strong>কাজ:</strong> ফ্যাক্টরি ও বিল্ডিং ইলেকট্রিক্যাল সেফটি অডিটের প্রয়োজনীয় কোড, লিমিট ও অডিটর চেকপয়েন্ট অফলাইনে দ্রুত খুঁজে পাওয়া।<br>
          <strong>ব্যবহার:</strong> সার্চ বক্সে কীওয়ার্ড (যেমন <em>Substation, Earthing, Panel, LPS, 30mA</em>) লিখে সাথে সাথে রুলস দেখুন, অথবা যেকোনো স্ট্যান্ডার্ডের বক্সে ঢুকে টপিক ফিল্টার, কপি বা প্রিন্ট করুন।<br>
          <button type="button" class="about-tool-open" onclick="closeHomeModal(); showAudit();">Open Code Engine →</button>
        </div>
      </details>

      <details class="about-tool-item">
        <summary>2.2 Audit Report Submission Reminder</summary>
        <div class="about-tool-body">
          <strong>কাজ:</strong> বিভিন্ন টেস্ট রিপোর্টের (যেমন IR, Earth Resistance, Thermography, LPS) মেয়াদ ট্র্যাক রাখা এবং মেয়াদ শেষ হওয়ার ১ মাস আগেই রেড অ্যালার্ট ও Push Notification পাওয়া।<br>
          <strong>ব্যবহার:</strong> রিপোর্টের নাম, RSC ID, Submission Date ও Re-Test Frequency দিয়ে সেভ করুন। <strong>Enable Alert</strong> দিলে ব্যাকগ্রাউন্ড নোটিফিকেশন পাবেন এবং <strong>☁️ Sync</strong> দিয়ে অন্য ডিভাইস থেকেও ডাটা লোড/ব্যাকআপ করতে পারবেন।<br>
         <button type="button" class="about-tool-open" onclick="closeHomeModal(); showAuditReminder();">Open Audit Reminder →</button>
        </div>
      </details>

  

      <!-- CATEGORY 3: ELECTRONICS -->
      <div class="about-cat-head">3. 🎛️ Electronics Tools (3 Tabs)</div>
      <details class="about-tool-item">
        <summary>3.1 Resistor, SMD, Divider, LED, RC &amp; 555</summary>
        <div class="about-tool-body">
         <strong>কাজ:</strong> ৪-ব্যান্ড রেজিস্টর কালার কোড, SMD কোড ডিকোডার (<code>103</code>, <code>4R7</code>), ভোল্টেজ ডিভাইডার, LED সিরিজ রেজিস্টর, RC ফিল্টার ও 555 টাইমার ক্যালকুলেশন।<br>
          <button type="button" class="about-tool-open" onclick="closeHomeModal(); showElectronics();">Open Electronics →</button>
        </div>
      </details>

      <!-- CATEGORY 4: AUTOMATION -->
      <div class="about-cat-head">4. 🤖 Automation Tools (3 Tabs)</div>
      <details class="about-tool-item">
        <summary>4.1 PLC Analog Scaling, VFD RPM &amp; Star-Delta Starter</summary>
        <div class="about-tool-body">
          <strong>কাজ:</strong> ৪–২০ mA / ০–১০V এনালগ স্কেলিং (Siemens/Delta Raw Count), VFD ফ্রিকোয়েন্সি থেকে মোটর RPM/টর্ক এবং Star-Delta কন্টাক্টর ও OLR সাইজিং।<br>
          <button type="button" class="about-tool-open" onclick="closeHomeModal(); showAutomation();">Open Automation →</button>
        </div>
      </details>
      <details class="about-tool-item">
        <summary>4.2 Simulation Lab (Simurelay Style)</summary>
        <div class="about-tool-body">
          <strong>কাজ:</strong> L1/N, Pushbutton, Contactor Coil, Timer, Lamp ও Motor দিয়ে কন্ট্রোল সার্কিট আঁকা এবং লাইভ Run করে পরীক্ষা করা (DOL, Forward/Reverse ও Star-Delta প্রিসেটসহ)।<br>
          <button type="button" class="about-tool-open" onclick="closeHomeModal(); showSimulationLab();">Open Simulation Lab →</button>
        </div>
      </details>
    `;
  } else if (type === 'settings') {
    title.textContent = 'App Settings';
    const isDark = document.body.classList.contains('dark-mode');
    body.innerHTML = `
      <div style="display:grid; gap:10px;">
        <div id="settingsAuthBox" class="cloud-auth-bar" style="margin-bottom:2px;"></div>
        <button type="button" class="audit-btn-sec" id="themeToggleBtn" onclick="toggleAppTheme()">
          ${isDark ? '☀️ Switch to Light Mode' : '🌙 Switch to Dark Mode'}
        </button>
        <button type="button" class="audit-btn-sec" onclick="closeHomeModal(); openAuditSyncModal();">
          ☁️ Audit Data Sync &amp; Backup
        </button>
        <button type="button" class="audit-btn-primary" onclick="requestAuditNotificationPermission()">
          🔔 Enable Audit Push Notifications
        </button>
        <button type="button" class="audit-btn-sec" onclick="closeHomeModal(); checkPwaUpdateNow(true);">
          ⬆️ Check for App Update
        </button>
       <button type="button" class="audit-btn-sec" onclick="forceAppCacheRefresh()">
          🔄 Refresh App &amp; Sync Cache
        </button>
      </div>
    `;
  }

  modal.classList.add('open');
  if (typeof window.renderCloudAuthBars === 'function') window.renderCloudAuthBars();
}

 
function closeHomeModal() {
  const modal = document.getElementById('homeModal');
  if (modal) modal.classList.remove('open');
}

/* =========================================================
   HOME PAGE: BASIC COPY PROTECTION
========================================================= */
(function () {
  const homeEl = document.getElementById('home');
  if (!homeEl) return;

  function isHomeVisible() {
    return getComputedStyle(homeEl).display !== 'none';
  }

  document.addEventListener('contextmenu', function (event) {
    if (isHomeVisible() && event.target.closest('#home')) event.preventDefault();
  });
  document.addEventListener('copy', function (event) {
    if (isHomeVisible() && event.target.closest('#home')) event.preventDefault();
  });
  document.addEventListener('cut', function (event) {
    if (isHomeVisible() && event.target.closest('#home')) event.preventDefault();
  });
  document.addEventListener('dragstart', function (event) {
    if (isHomeVisible() && event.target.closest('#home')) event.preventDefault();
  });
})();

/* =========================================================
   NON-BLOCKING PWA SERVICE WORKER & BACKGROUND UPDATE
========================================================= */
const SW_SNOOZE_KEY = 'eeegpt_pwa_update_later';
const SW_LAST_CHECK_KEY = 'eeegpt_pwa_last_bg_check';
let pendingSwReg = null;
let swRefreshing = false;

function showPwaUpdateBanner(reg, forceShow = false) {
  if (!reg || !reg.waiting) return;
  pendingSwReg = reg;
  if (!forceShow && sessionStorage.getItem(SW_SNOOZE_KEY) === '1') return;

  let toast = document.getElementById('eeegptUpdateToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'eeegptUpdateToast';
    toast.className = 'pwa-update-toast';
    toast.setAttribute('role', 'status');
    toast.innerHTML = `
      <div class="pwa-update-msg">
        <span>✨</span>
        <span>A new EEEGPT update is available.</span>
      </div>
      <div class="pwa-update-actions">
        <button type="button" class="pwa-update-now" id="pwaUpdateNowBtn" onclick="applyPwaUpdateNow()">Update Now</button>
        <button type="button" class="pwa-update-later" onclick="dismissPwaUpdateBanner()">Later</button>
      </div>
    `;
    document.body.appendChild(toast);
  }
  toast.classList.remove('hidden');
}

function dismissPwaUpdateBanner() {
  sessionStorage.setItem(SW_SNOOZE_KEY, '1');
  const toast = document.getElementById('eeegptUpdateToast');
  if (toast) toast.classList.add('hidden');
}

async function forceAppCacheRefresh() {
  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
    }
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) await reg.update();
    }
  } catch (e) {}
  location.reload();
}

function applyPwaUpdateNow() {
  const btn = document.getElementById('pwaUpdateNowBtn');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Updating...';
  }
  sessionStorage.removeItem(SW_SNOOZE_KEY);

  if (pendingSwReg && pendingSwReg.waiting) {
    pendingSwReg.waiting.postMessage({ type: 'SKIP_WAITING' });
  } else {
    window.location.reload();
  }
}

async function checkPwaUpdateNow(manual = false) {
  if (!('serviceWorker' in navigator)) {
    if (manual) alert('Service Worker is not supported in this browser.');
    return;
  }
  try {
    const reg = pendingSwReg || await navigator.serviceWorker.getRegistration();
    if (!reg) {
      if (manual) location.reload();
      return;
    }
    if (reg.waiting && navigator.serviceWorker.controller) {
      showPwaUpdateBanner(reg, true);
      return;
    }
    await reg.update();
    if (reg.waiting && navigator.serviceWorker.controller) {
      showPwaUpdateBanner(reg, true);
    } else if (manual && !reg.installing) {
      alert('✅ You are already using the latest version of EEEGPT.');
    }
  } catch (err) {
    if (manual) alert('Update check failed (check internet connection).');
  }
}

const isLocalDev = ['127.0.0.1', 'localhost'].includes(location.hostname);

if ('serviceWorker' in navigator && isLocalDev) {
  // Local Dev Mode: ক্যাশ ছাড়া সরাসরি লাইভ ফাইল দেখাবে
  navigator.serviceWorker.getRegistrations().then(regs => {
    const hadReg = regs.length > 0;
    Promise.all(regs.map(r => r.unregister())).then(() => {
      if ('caches' in window) {
        caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k)))).then(() => {
          if (hadReg) location.reload();
        });
      } else if (hadReg) {
        location.reload();
      }
    });
  });
} else if ('serviceWorker' in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || swRefreshing) return;
    swRefreshing = true;
    window.location.reload();
  });

  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('./service-worker.js', {
        updateViaCache: 'none'
      });
      pendingSwReg = registration;

      const watchInstalling = (worker) => {
        if (!worker) return;
        worker.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) {
            showPwaUpdateBanner(registration);
          }
        });
      };

      if (registration.waiting && navigator.serviceWorker.controller) {
        showPwaUpdateBanner(registration);
      }
      if (registration.installing) {
        watchInstalling(registration.installing);
      }
      registration.addEventListener('updatefound', () => {
        watchInstalling(registration.installing);
      });

      const runBgCheck = () => {
        localStorage.setItem(SW_LAST_CHECK_KEY, String(Date.now()));
        registration.update().catch(() => {});
      };

      if ('requestIdleCallback' in window) {
        requestIdleCallback(() => setTimeout(runBgCheck, 1200), { timeout: 3500 });
      } else {
        setTimeout(runBgCheck, 1500);
      }

      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState !== 'visible') return;
        const last = Number(localStorage.getItem(SW_LAST_CHECK_KEY) || 0);
        if (Date.now() - last > 30 * 60 * 1000) {
          runBgCheck();
        }
      });
    } catch (error) {
      console.error('Service Worker registration failed:', error);
    }
  });
}

/* =========================================================
   GA4 CUSTOM BUTTON & TOOL TRACKING
========================================================= */
document.addEventListener('click', function (e) {
  const btn = e.target.closest('button');
  if (!btn || typeof gtag !== 'function') return;

  const action = btn.getAttribute('onclick') || '';
  const label = btn.innerText.replace(/\s+/g, ' ').trim();

  if (action.includes('showConverter')) {
    gtag('event', 'open_power_converter', { tool_name: 'Power Converter' });
  } else if (action.includes('showLoadCalculator')) {
    gtag('event', 'open_load_calculator', { tool_name: 'Load Calculator' });
  } else if (action.includes('showCableCalculator')) {
    gtag('event', 'open_cable_calculator', { tool_name: 'Cable Sizing & Audit' });
  
} else if (action.includes('showBreakerSelection')) {
    gtag('event', 'open_breaker_selection', { tool_name: 'Breaker Selection' });
  } else if (action.includes('showPfiCalculator')) {
    gtag('event', 'open_pfi_calculator', { tool_name: 'PFI Capacitor Sizing' });
  } else if (action.includes('showPfiCalculator')) {
    gtag('event', 'open_pfi_calculator', { tool_name: 'PFI Calculator' });
  } else if (action.includes('showSubstationTool')) {
    gtag('event', 'open_substation_tool', { tool_name: 'Substation & Fault Sizing' });
  } else if (action.includes('showUpsCalculator')) {
    gtag('event', 'open_ups_calculator', { tool_name: 'IPS/UPS Backup' });
    } else if (action.includes('showAcCalculator')) {
    gtag('event', 'open_ac_calculator', { tool_name: 'AC Capacity & Room Cooling' });
    } else if (action.includes('showTxLoadingCalculator')) {
    gtag('event', 'open_tx_loading', { tool_name: 'Transformer Loading Calculator' });
  } else if (action.includes('showGenSizingCalculator')) {
    gtag('event', 'open_gen_sizing', { tool_name: 'Generator Sizing Calculator' });
    } else if (action.includes('showLuxCalculator')) {
    gtag('event', 'open_lux_calculator', { tool_name: 'Lighting / Lux Calculator' });
    } else if (action.includes('showEarthingCalculator')) {
    gtag('event', 'open_earthing_calculator', { tool_name: 'Earthing Calculator' });
  } else if (action.includes('showAuditReminder')) {
    gtag('event', 'open_audit_reminder', { tool_name: 'Audit Report Reminder' });
  } else if (action.includes('showAudit')) {
    gtag('event', 'open_audit_section', { section: 'Audit & Standardization' });
 } else if (action.includes('showElectronics')) {
    gtag('event', 'open_electronics_section', { section: 'Electronics' });
  } else if (action.includes('showAutomation')) {
    gtag('event', 'open_automation_section', { section: 'Automation' });
    } else if (action.includes('showSimulationLab')) {
    gtag('event', 'open_simulation_lab', { tool_name: 'Simulation Lab' });
    } else if (action.includes('showPlcLab')) {
    gtag('event', 'open_plc_lab', { tool_name: 'Virtual PLC Lab' });
  } else if (action.includes('calculateCable')) {
    gtag('event', 'calculate_new_cable', { button: label });
  } else if (action.includes('calculateExistingCable')) {
    gtag('event', 'evaluate_existing_cable', { button: label });
  } else if (action.includes('window.print')) {
    gtag('event', 'export_pdf_report', { button: 'Print / Save PDF' });
  } else if (action.includes('addLoadRow')) {
    gtag('event', 'add_load_row', { button: label });
  }
});

/* =========================================================
   PWA INSTALL BUTTON LOGIC
========================================================= */
let deferredInstallPrompt = window.__deferredInstallPrompt || null;

function isAppInstalled() {
  return window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    window.navigator.standalone === true;
}

function updateInstallButtonUI() {
  if (!deferredInstallPrompt && window.__deferredInstallPrompt) {
    deferredInstallPrompt = window.__deferredInstallPrompt;
  }
  const btn = document.getElementById('installAppBtn');
  const label = document.getElementById('installBtnLabel');
  const icon = document.getElementById('installBtnIcon');
  if (!btn || !label || !icon) return;

  btn.classList.remove('install-ready', 'installed');

  if (isAppInstalled()) {
    btn.classList.add('installed');
    label.textContent = 'Installed';
    icon.innerHTML = '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.2 14.2L6.6 12l1.4-1.4 2.8 2.8 5.8-5.8L18 9l-7.2 7.2z"/>';
  } else {
    label.textContent = 'Install';
    icon.innerHTML = '<path d="M5 20h14v-2H5v2zM19 9h-4V3H9v6H5l7 7 7-7z"/>';
    if (deferredInstallPrompt) {
      btn.classList.add('install-ready');
    }
  }
}
window.updateInstallButtonUI = updateInstallButtonUI;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  window.__deferredInstallPrompt = e;
  updateInstallButtonUI();
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  window.__deferredInstallPrompt = null;
  updateInstallButtonUI();
  if (typeof gtag === 'function') {
    gtag('event', 'app_installed', { method: 'pwa_prompt' });
  }
});

async function handleInstallClick() {
  if (!deferredInstallPrompt && window.__deferredInstallPrompt) {
    deferredInstallPrompt = window.__deferredInstallPrompt;
  }
  const modal = document.getElementById('homeModal');
  const title = document.getElementById('homeModalTitle');
  const body = document.getElementById('homeModalBody');

  if (isAppInstalled()) {
    if (modal && title && body) {
      title.textContent = 'EEEGPT Installed';
      body.innerHTML = `
        <p style="margin:0; color:#065f46; font-weight:600;">
          ✅ EEEGPT অ্যাপটি ইতিমধ্যেই আপনার ডিভাইসে ইনস্টল করা আছে।
        </p>
      `;
      modal.classList.add('open');
    }
    return;
  }

  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    const choiceResult = await deferredInstallPrompt.userChoice;
    if (typeof gtag === 'function') {
      gtag('event', 'install_prompt_choice', { outcome: choiceResult.outcome });
    }
    if (choiceResult.outcome === 'accepted') {
      deferredInstallPrompt = null;
      window.__deferredInstallPrompt = null;
    }
    updateInstallButtonUI();
    return;
  }

  const ua = navigator.userAgent || '';
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isInApp = /FBAN|FBAV|Instagram|WhatsApp|Messenger/i.test(ua);

  if (modal && title && body) {
    title.textContent = 'Install EEEGPT App';
    if (isInApp) {
      body.innerHTML = `
        <p style="margin:0 0 8px;">আপনি ইন-অ্যাপ ব্রাউজার (যেমন Facebook/Messenger) থেকে দেখছেন। অ্যাপটি ইনস্টল করতে:</p>
        <ol style="margin:0; padding-left:18px;">
          <li>উপরের ডান কোণার <strong>⋮</strong> বা <strong>⋯</strong> মেনুতে ট্যাপ করুন।</li>
          <li><strong>Open in Chrome / Safari</strong> সিলেক্ট করুন।</li>
          <li>তারপর নিচের <strong>Install</strong> বাটনে চাপ দিন।</li>
        </ol>
      `;
    } else if (isIOS) {
      body.innerHTML = `
        <p style="margin:0 0 8px;">iPhone / iPad-এ EEEGPT ইনস্টল করতে:</p>
        <ol style="margin:0; padding-left:18px;">
          <li>Safari-এর নিচে <strong>Share (□↑)</strong> বাটনে ট্যাপ করুন।</li>
          <li><strong>Add to Home Screen</strong> সিলেক্ট করে <strong>Add</strong> চাপুন।</li>
        </ol>
      `;
    } else {
      body.innerHTML = `
        <p style="margin:0 0 8px;">আপনার ডিভাইসে EEEGPT অ্যাপ হিসেবে ইনস্টল করতে:</p>
        <ol style="margin:0; padding-left:18px;">
          <li>ব্রাউজারের উপরের ডান কোণায় <strong>⋮ (Menu)</strong> বাটনে ট্যাপ করুন।</li>
          <li><strong>Install app</strong> বা <strong>Add to Home screen</strong> অপশনে ক্লিক করুন।</li>
        </ol>
      `;
    }
    modal.classList.add('open');
  }
}

updateInstallButtonUI();

/* =========================================================
   THEME TOGGLE (LIGHT / DARK)
========================================================= */
const THEME_STORAGE_KEY = 'eeegpt_theme';

function applySavedTheme() {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  document.body.classList.toggle('dark-mode', saved === 'dark');
}

function toggleAppTheme() {
  const isDark = document.body.classList.toggle('dark-mode');
  localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
  const btn = document.getElementById('themeToggleBtn');
  if (btn) {
    btn.textContent = isDark ? '☀️ Switch to Light Mode' : '🌙 Switch to Dark Mode';
  }
}

applySavedTheme();

/* =========================================================
   AUDIT CROSS-DEVICE CLOUD SYNC & JSON BACKUP
========================================================= */
function openAuditSyncModal() {
  const modal = document.getElementById('homeModal');
  const title = document.getElementById('homeModalTitle');
  const body = document.getElementById('homeModalBody');
  if (!modal || !title || !body) return;

  const currentId = getAuditDeviceId();
  title.textContent = 'Audit Data Sync & Backup';
  body.innerHTML = `
    <div style="display:grid; gap:10px;">
      <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; padding:10px;">
        <div style="font-size:11px; color:#64748b; font-weight:700;">YOUR CURRENT SYNC ID</div>
        <div style="display:flex; gap:6px; align-items:center; margin-top:5px;">
          <input type="text" id="mySyncIdDisplay" value="${escapeHTML(currentId)}" readonly style="height:36px; font-size:12px;">
          <button type="button" class="audit-btn-sec" style="height:36px; white-space:nowrap;" onclick="copyAuditSyncId()">📋 Copy</button>
        </div>
        <div style="font-size:11px; color:#64748b; margin-top:5px;">এই ID অন্য ফোন/পিসিতে বসিয়ে একই রিপোর্টগুলো লোড করতে পারবেন।</div>
      </div>

      <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; padding:10px;">
        <div style="font-size:11px; color:#64748b; font-weight:700;">RESTORE FROM ANOTHER DEVICE ID</div>
        <div style="display:flex; gap:6px; align-items:center; margin-top:5px;">
          <input type="text" id="restoreSyncIdInput" placeholder="Paste Sync ID (e.g. dev_...)" style="height:36px; font-size:12px;">
          <button type="button" class="audit-btn-primary" style="height:36px; flex:0 0 auto; padding:0 12px;" onclick="restoreAuditFromCloud()">☁️ Load</button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <button type="button" class="audit-btn-sec" onclick="exportAuditJSON()">📤 Export JSON</button>
        <button type="button" class="audit-btn-sec" onclick="importAuditJSON()">📥 Import JSON</button>
      </div>
    </div>
  `;
  modal.classList.add('open');
}

function copyAuditSyncId() {
  const id = getAuditDeviceId();
  navigator.clipboard.writeText(id)
    .then(() => alert('Sync ID copied: ' + id))
    .catch(() => alert('Your Sync ID: ' + id));
}

async function restoreAuditFromCloud() {
  const input = document.getElementById('restoreSyncIdInput');
  const targetId = input ? input.value.trim() : '';
  if (!targetId) {
    alert('Please paste a valid Sync ID first.');
    return;
  }
  if (!window.firebaseDB || !window.firebaseGet || !window.firebaseRef) {
    alert('Firebase এখনো সংযুক্ত হয়নি। ইন্টারনেট চেক করুন।');
    return;
  }

  try {
    const snap = await window.firebaseGet(
      window.firebaseRef(window.firebaseDB, 'audit_devices/' + targetId + '/reports')
    );
    if (!snap.exists()) {
      alert('এই Sync ID-তে কোনো সেভ করা রিপোর্ট পাওয়া যায়নি।');
      return;
    }

    const val = snap.val();
    const list = Array.isArray(val) ? val : Object.values(val || {});
    localStorage.setItem(AUDIT_DEVICE_KEY, targetId);
    saveAuditReportsToStorage(list);
    renderAuditReports();
    updateAuditBadges(false);
    closeHomeModal();
    alert(`সফলভাবে ${list.length}টি অডিট রিপোর্ট লোড হয়েছে!`);
  } catch (err) {
    alert('Cloud load failed: ' + err.message);
  }
}

function exportAuditJSON() {
  const list = getAuditReports();
  const payload = {
    app: 'EEEGPT',
    exportedAt: new Date().toISOString(),
    reports: list
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `EEEGPT_Audit_Backup_${toInputDateStr(new Date())}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function importAuditJSON() {
  const picker = document.createElement('input');
  picker.type = 'file';
  picker.accept = '.json,application/json';
  picker.onchange = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.reports) ? parsed.reports : null);
      if (!list) {
        alert('Invalid backup JSON file.');
        return;
      }
      saveAuditReportsToStorage(list);
      syncAuditToFirebase();
      renderAuditReports();
      updateAuditBadges(false);
      closeHomeModal();
      alert(`সফলভাবে ${list.length}টি রিপোর্ট ইমপোর্ট হয়েছে!`);
    } catch (err) {
      alert('ফাইলটি পড়া যায়নি: ' + err.message);
    }
  };
  picker.click();
}

/* =========================================================
   STEP 3: ELECTRONICS CALCULATORS
========================================================= */
function setElectronicsTab(tab) {
  const map = { res: 'elPanelRes', ohm: 'elPanelOhm', rc: 'elPanelRc' };
  const btnMap = { res: 'elTabRes', ohm: 'elTabOhm', rc: 'elTabRc' };
  Object.keys(map).forEach(k => {
    const p = document.getElementById(map[k]);
    const b = document.getElementById(btnMap[k]);
    if (p) p.classList.toggle('hidden', k !== tab);
    if (b) b.classList.toggle('active', k === tab);
  });
}

function formatOhms(ohms) {
  if (!Number.isFinite(ohms)) return '—';
  if (ohms >= 1e6) return (ohms / 1e6).toFixed(2).replace(/\.00$/, '') + ' MΩ';
  if (ohms >= 1e3) return (ohms / 1e3).toFixed(2).replace(/\.00$/, '') + ' kΩ';
  return ohms.toFixed(2).replace(/\.00$/, '') + ' Ω';
}

function calculateColorCode() {
  const b1 = Number(document.getElementById('elBand1').value);
  const b2 = Number(document.getElementById('elBand2').value);
  const mult = Number(document.getElementById('elBandMult').value);
  const tol = document.getElementById('elBandTol').value;

  const digitColors = {
    0: '#111827', 1: '#78350f', 2: '#dc2626', 3: '#f97316', 4: '#eab308',
    5: '#16a34a', 6: '#2563eb', 7: '#9333ea', 8: '#6b7280', 9: '#f8fafc'
  };
  const multColors = {
    '1': '#111827', '10': '#78350f', '100': '#dc2626', '1000': '#f97316',
    '10000': '#eab308', '100000': '#16a34a', '1000000': '#2563eb',
    '10000000': '#9333ea', '0.1': '#d97706', '0.01': '#94a3b8'
  };
  const tolColors = {
    '±5%': '#d97706', '±10%': '#94a3b8', '±1%': '#78350f', '±2%': '#dc2626',
    '±0.5%': '#16a34a', '±0.25%': '#2563eb', '±0.1%': '#9333ea'
  };

  const prev = document.getElementById('elResPreview');
  if (prev) {
    prev.innerHTML = `
      <div class="el-res-body">
        <span class="el-res-band" style="background:${digitColors[b1] || '#111'}"></span>
        <span class="el-res-band" style="background:${digitColors[b2] || '#111'}"></span>
        <span class="el-res-band" style="background:${multColors[String(mult)] || '#111'}"></span>
        <span class="el-res-band" style="background:${tolColors[tol] || '#d97706'}"></span>
      </div>
    `;
  }

  const val = ((b1 * 10) + b2) * mult;
  document.getElementById('elResVal').textContent = `${formatOhms(val)} ${tol}`;
}

function decodeSmdResistor() {
  const raw = (document.getElementById('elSmdInput').value || '').trim().toUpperCase();
  const out = document.getElementById('elSmdVal');
  if (!raw) { out.textContent = '—'; return; }

  if (/^0+$/.test(raw)) {
    out.textContent = '0 Ω (Jumper)';
    return;
  }
  if (raw.includes('R')) {
    const num = Number(raw.replace('R', '.'));
    out.textContent = Number.isFinite(num) ? formatOhms(num) : 'Invalid Code';
    return;
  }
  if (/^\d{3}$/.test(raw)) {
    const val = Number(raw.slice(0, 2)) * Math.pow(10, Number(raw[2]));
    out.textContent = formatOhms(val);
    return;
  }
  if (/^\d{4}$/.test(raw)) {
    const val = Number(raw.slice(0, 3)) * Math.pow(10, Number(raw[3]));
    out.textContent = formatOhms(val);
    return;
  }
  out.textContent = 'Enter 103 / 4701 / 4R7';
}

function calculateDivider() {
  const vin = Number(document.getElementById('elDivVin').value);
  const r1 = Number(document.getElementById('elDivR1').value);
  const r2 = Number(document.getElementById('elDivR2').value);
  const outEl = document.getElementById('elDivOut');
  const curEl = document.getElementById('elDivCurr');

  if (!Number.isFinite(vin) || !Number.isFinite(r1) || !Number.isFinite(r2) || r1 < 0 || r2 < 0 || (r1 + r2) <= 0) {
    outEl.textContent = '— V';
    curEl.textContent = 'Enter valid positive resistors';
    return;
  }

  const vout = vin * (r2 / (r1 + r2));
  const currentMa = (vin / (r1 + r2)) * 1000;
  outEl.textContent = `${vout.toFixed(2)} V`;
  curEl.textContent = `Divider Current: ${currentMa.toFixed(2)} mA | Formula: Vout = Vin × R2 / (R1 + R2)`;
}

function calculateLedResistor() {
  const vs = Number(document.getElementById('elLedVs').value);
  const vf = Number(document.getElementById('elLedVf').value);
  const ifMa = Number(document.getElementById('elLedIf').value);
  const resEl = document.getElementById('elLedRes');
  const wattEl = document.getElementById('elLedWatt');

  if (!Number.isFinite(vs) || !Number.isFinite(vf) || !Number.isFinite(ifMa) || ifMa <= 0 || vs <= vf) {
    resEl.textContent = '— Ω';
    wattEl.textContent = vs <= vf ? 'Supply voltage must exceed LED Vf' : 'Enter valid inputs';
    return;
  }

  const iAmp = ifMa / 1000;
  const rExact = (vs - vf) / iAmp;
  const pWatt = (vs - vf) * iAmp;
  const recWatt = pWatt <= 0.125 ? '0.25 W (¼ W)' : (pWatt <= 0.25 ? '0.5 W (½ W)' : `${(pWatt * 2).toFixed(2)} W+`);

  resEl.textContent = `${Math.ceil(rExact)} Ω`;
  wattEl.textContent = `Exact: ${rExact.toFixed(1)} Ω | Power: ${(pWatt * 1000).toFixed(0)} mW → Use ${recWatt} resistor`;
}

function calculateRcFilter() {
  const rK = Number(document.getElementById('elRcR').value);
  const cU = Number(document.getElementById('elRcC').value);
  const fEl = document.getElementById('elRcFreq');
  const tEl = document.getElementById('elRcTau');

  if (!Number.isFinite(rK) || rK <= 0 || !Number.isFinite(cU) || cU <= 0) {
    fEl.textContent = '— Hz';
    return;
  }

  const R = rK * 1000;
  const C = cU * 1e-6;
  const fc = 1 / (2 * Math.PI * R * C);
  const tauMs = R * C * 1000;

  fEl.textContent = fc >= 1000 ? `${(fc / 1000).toFixed(2)} kHz` : `${fc.toFixed(2)} Hz`;
  tEl.textContent = `Time Constant (τ = RC): ${tauMs.toFixed(2)} ms | fc = 1 / (2πRC)`;
}

function calculate555() {
  const r1K = Number(document.getElementById('el555R1').value);
  const r2K = Number(document.getElementById('el555R2').value);
  const cU = Number(document.getElementById('el555C').value);
  const fEl = document.getElementById('el555Freq');
  const dEl = document.getElementById('el555Duty');

  if (!Number.isFinite(r1K) || r1K <= 0 || !Number.isFinite(r2K) || r2K <= 0 || !Number.isFinite(cU) || cU <= 0) {
    fEl.textContent = '— Hz';
    return;
  }

  const r1 = r1K * 1000;
  const r2 = r2K * 1000;
  const c = cU * 1e-6;
  const freq = 1.44 / ((r1 + 2 * r2) * c);
  const duty = ((r1 + r2) / (r1 + 2 * r2)) * 100;
  const tHigh = 0.693 * (r1 + r2) * c * 1000;
  const tLow = 0.693 * r2 * c * 1000;

  fEl.textContent = freq >= 1000 ? `${(freq / 1000).toFixed(2)} kHz` : `${freq.toFixed(2)} Hz`;
  dEl.textContent = `Duty Cycle: ${duty.toFixed(1)}% | High: ${tHigh.toFixed(1)} ms | Low: ${tLow.toFixed(1)} ms`;
}

/* =========================================================
   STEP 3: AUTOMATION CALCULATORS (PLC • VFD • STARTER)
========================================================= */
function setAutomationTab(tab) {
  const map = { scale: 'auPanelScale', vfd: 'auPanelVfd', sd: 'auPanelSd' };
  const btnMap = { scale: 'auTabScale', vfd: 'auTabVfd', sd: 'auTabSd' };
  Object.keys(map).forEach(k => {
    const p = document.getElementById(map[k]);
    const b = document.getElementById(btnMap[k]);
    if (p) p.classList.toggle('hidden', k !== tab);
    if (b) b.classList.toggle('active', k === tab);
  });
}

function calculateAnalogScaling() {
  const sigType = document.getElementById('auSigType').value;
  const sigVal = Number(document.getElementById('auSigVal').value);
  const rawMax = Number(document.getElementById('auRawMax').value) || 27648;
  const engMin = Number(document.getElementById('auEngMin').value);
  const engMax = Number(document.getElementById('auEngMax').value);
  const unit = (document.getElementById('auEngUnit').value || '').trim();

  if (!Number.isFinite(sigVal) || !Number.isFinite(engMin) || !Number.isFinite(engMax)) {
    document.getElementById('auScaleEngOut').textContent = '—';
    return;
  }

  let sMin = 4, sMax = 20;
  if (sigType === '0_20') { sMin = 0; sMax = 20; }
  else if (sigType === '0_10') { sMin = 0; sMax = 10; }

  const ratio = (sigVal - sMin) / (sMax - sMin);
  const engOut = engMin + ratio * (engMax - engMin);
  const rawOut = Math.round(ratio * rawMax);
  const pctOut = ratio * 100;

  document.getElementById('auScaleEngOut').textContent = `${engOut.toFixed(2)} ${unit}`.trim();
  document.getElementById('auScaleRawOut').textContent = `${rawOut} / ${rawMax}`;
  document.getElementById('auScalePctOut').textContent = `${pctOut.toFixed(1)}%`;

  let statusMsg = '✓ Signal within normal linear range.';
  if (sigType === '4_20' && sigVal < 3.8) statusMsg = '⚠️ Loop Fault / Wire Break (< 3.8 mA live-zero threshold)!';
  else if (sigVal > sMax * 1.02) statusMsg = '⚠️ Over-Range Warning (Exceeds upper signal limit).';
  else if (sigVal < sMin) statusMsg = '⚠️ Under-Range Warning (Below lower signal limit).';

  document.getElementById('auScaleStatus').textContent = statusMsg;
}

function calculateVfdSpeed() {
  const kw = Number(document.getElementById('auVfdKw').value);
  const freq = Number(document.getElementById('auVfdFreq').value);
  const poles = Number(document.getElementById('auVfdPoles').value) || 4;
  const baseFreq = Number(document.getElementById('auVfdBaseFreq').value) || 50;
  const slip = Number(document.getElementById('auVfdSlip').value) || 0;

  if (!Number.isFinite(freq) || freq <= 0 || !Number.isFinite(kw) || kw <= 0) {
    document.getElementById('auVfdActRpm').textContent = '— RPM';
    return;
  }

  const syncRpm = (120 * freq) / poles;
  const actRpm = syncRpm * (1 - slip / 100);
  const torqueNm = actRpm > 0 ? (9550 * kw) / actRpm : 0;

  document.getElementById('auVfdActRpm').textContent = `${Math.round(actRpm)} RPM`;
  document.getElementById('auVfdSyncRpm').textContent = `Synchronous Speed (Ns): ${Math.round(syncRpm)} RPM (Ns = 120f / P)`;
  document.getElementById('auVfdTorque').textContent = `Rated Torque @ ${kw} kW: ${torqueNm.toFixed(1)} Nm`;
  document.getElementById('auVfdModeNote').textContent = freq > baseFreq
    ? `⚠️ Above Base Freq (${baseFreq} Hz): Field-Weakening Region — Available motor torque drops!`
    : `✓ Constant Torque Region (≤ ${baseFreq} Hz V/f ratio maintained).`;
}

function calculateStarDelta() {
  const val = Number(document.getElementById('auSdVal').value);
  const unit = document.getElementById('auSdUnit').value;
  const volt = Number(document.getElementById('auSdVolt').value) || 400;
  const pf = Number(document.getElementById('auSdPf').value) || 0.85;
  const eff = Number(document.getElementById('auSdEff').value) || 0.90;

  if (!Number.isFinite(val) || val <= 0) {
    document.getElementById('auSdLineAmp').textContent = '— A';
    return;
  }

  const watt = unit === 'hp' ? val * 745.7 : val * 1000;
  const lineAmp = watt / (Math.sqrt(3) * volt * pf * eff);
  const phaseAmp = lineAmp / Math.sqrt(3);
  const starAmp = lineAmp / 3;

  const STD_CONTACTORS = [9, 12, 18, 25, 32, 40, 50, 65, 80, 95, 115, 150, 185, 225, 265, 330, 400, 500, 630];
  const mainDeltaCont = STD_CONTACTORS.find(c => c >= phaseAmp) || Math.ceil(phaseAmp);
  const starCont = STD_CONTACTORS.find(c => c >= starAmp) || Math.ceil(starAmp);

  const STD_BREAKERS = [10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630];
  const mccb = STD_BREAKERS.find(b => b >= lineAmp * 1.25) || Math.ceil(lineAmp * 1.25);

  document.getElementById('auSdLineAmp').textContent = `${lineAmp.toFixed(1)} A`;
  document.getElementById('auSdPhaseAmp').textContent = `${phaseAmp.toFixed(1)} A`;
  document.getElementById('auSdMainDelta').textContent = `${mainDeltaCont} A (AC-3)`;
  document.getElementById('auSdStar').textContent = `${starCont} A (AC-3)`;
  document.getElementById('auSdOlrPhase').innerHTML = `<strong>OLR Setting (Under Main Contactor):</strong> ${phaseAmp.toFixed(1)} A (If placed on Main Line: ${lineAmp.toFixed(1)} A)`;
  document.getElementById('auSdBreaker').textContent = `Main Backup Breaker (125%): ${mccb} A ${mccb > 63 ? 'MCCB' : 'MCB'} | Star-Delta Timer: 5–10 sec`;
}
