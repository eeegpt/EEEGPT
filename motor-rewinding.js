/* =========================================================
   EEEGPT — MOTOR REWINDING PREMIUM MODULE (STAGE 01)
   Subscription, Role-Based Access & Admin Management Shell
   NOTE: Formulas & Calculation Engine stay strictly on Backend
========================================================= */

(function (global) {
  'use strict';

  const MR_VIEW_KEY = 'eeegpt_mr_view_mode_v1';

  const mrState = {
    loading: false,
    access: null, // { authenticated, role, hasToolAccess, hasFormulaAccess, status, daysLeft, subscription }
   adminList: [],
    activityList: [],
    adminTab: 'subs', // 'subs' | 'workspace' | 'formulas' | 'activity'
    history: [],
    adminData: null,
    adminLoading: false,
    adminTestOut: null,
    swgFilter: '',
    viewMode: (function () {
      try {
        const saved = localStorage.getItem(MR_VIEW_KEY);
        if (saved === 'desktop' || saved === 'mobile') return saved;
      } catch (e) {}
      return global.innerWidth >= 900 ? 'desktop' : 'mobile';
    })(),
    error: ''
  };

  function applyMrViewModeClass() {
    const page = document.getElementById('motorRewindingPage');
    if (!page) return;
    page.classList.toggle('mr-desktop-active', mrState.viewMode === 'desktop');
  }

  function setMrViewMode(mode) {
    mrState.viewMode = mode === 'desktop' ? 'desktop' : 'mobile';
    try { localStorage.setItem(MR_VIEW_KEY, mrState.viewMode); } catch (e) {}
    applyMrViewModeClass();
    const btn = document.getElementById('mrViewSwitchBtn');
    if (btn) {
      btn.innerHTML = mrState.viewMode === 'desktop' ? '📱 Mobile' : '🖥️ Desktop';
      btn.title = mrState.viewMode === 'desktop' ? 'Switch to Phone UI' : 'Switch to Desktop UI';
    }
  }

  function toggleMrViewMode() {
    setMrViewMode(mrState.viewMode === 'desktop' ? 'mobile' : 'desktop');
  }

  function mrEsc(str) {
    return String(str || '').replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function mrFormatDate(ts) {
    if (!ts) return '—';
    const d = new Date(Number(ts));
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function getRewindingApiBase() {
    if (
      location.hostname === 'eeegpt.vercel.app' ||
      location.hostname.endsWith('.vercel.app')
    ) {
      return '/api/rewinding';
    }
    return 'https://eeegpt.vercel.app/api/rewinding';
  }

  async function getIdTokenOrNull() {
    try {
      const user = global.firebaseAuth && global.firebaseAuth.currentUser;
      if (!user) return null;
      return await user.getIdToken();
    } catch (e) {
      return null;
    }
  }

  async function mrApiFetch(path, options = {}) {
    const token = await getIdTokenOrNull();
    const headers = { ...(options.headers || {}) };
    if (token) headers.Authorization = 'Bearer ' + token;
    if (options.body && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    const res = await fetch(getRewindingApiBase() + path, {
      ...options,
      headers,
      cache: 'no-store'
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  function showMotorRewinding() {
    if (typeof global.hideAllPages === 'function') global.hideAllPages();
    const page = document.getElementById('motorRewindingPage');
    if (page) {
      page.classList.add('on');
      applyMrViewModeClass();
    }
    global.history.pushState({ page: 'motorRewinding' }, '', '#motor-rewinding');
    refreshMotorRewindingAccess();
  }

  function backFromMotorRewinding() {
    if (typeof global.navBackTo === 'function') {
      global.navBackTo('electrical', '#electrical', () => {
        if (typeof global.hideAllPages === 'function') global.hideAllPages();
        document.getElementById('electricalPage')?.classList.add('on');
      });
    } else {
      if (typeof global.hideAllPages === 'function') global.hideAllPages();
      document.getElementById('electricalPage')?.classList.add('on');
    }
  }

  async function refreshMotorRewindingAccess() {
    const page = document.getElementById('motorRewindingPage');
    if (!page || !page.classList.contains('on')) return;

    mrState.loading = true;
    mrState.error = '';
    renderMotorRewindingPage();

   try {
      const data = await mrApiFetch('/access', { method: 'GET' });
      mrState.access = data;
      if (!data.hasToolAccess && typeof global.triggerPublicRewindingGuideOnOpen === 'function') {
        global.triggerPublicRewindingGuideOnOpen();
      }
      if (data.hasToolAccess) {
        loadUserDesignHistory(false);
      }
      if (data.role === 'admin') {
        await loadAdminSubscriptions(false);
        loadAdminEngineeringData(false);
      }
    } catch (err) {
      mrState.error = err.message;
      const user = global.currentCloudUser;
      mrState.access = {
        authenticated: Boolean(user),
        email: user ? (user.email || '') : '',
        name: user ? (user.displayName || '') : '',
        role: user ? 'free' : 'guest',
        hasToolAccess: false,
        hasFormulaAccess: false,
        status: 'error',
        subscription: null
      };
    } finally {
      mrState.loading = false;
      renderMotorRewindingPage();
    }
  }

  async function loadAdminSubscriptions(rerender = true) {
    try {
      const data = await mrApiFetch('/subscribe', { method: 'GET' });
      mrState.adminList = Array.isArray(data.items) ? data.items : [];
      if (rerender) renderMotorRewindingPage();
    } catch (err) {
      if (rerender) alert('Admin load error: ' + err.message);
    }
  }

  async function submitRewindingRequest() {
    const planDuration = document.getElementById('mrReqPlan')?.value || '1m';
    const paymentMethod = document.getElementById('mrReqMethod')?.value || '';
    const trxId = document.getElementById('mrReqTrx')?.value.trim() || '';
    const phone = document.getElementById('mrReqPhone')?.value.trim() || '';
    const note = document.getElementById('mrReqNote')?.value.trim() || '';

    if (!paymentMethod || !trxId || !phone) {
      alert('অনুগ্রহ করে Payment Method, Transaction ID এবং Contact Number দিন।');
      return;
    }

    const btn = document.getElementById('mrReqSubmitBtn');
    if (btn) { btn.disabled = true; btn.textContent = 'Submitting...'; }

    try {
      await mrApiFetch('/subscribe', {
        method: 'POST',
        body: JSON.stringify({
          action: 'request',
          planDuration,
          paymentMethod,
          trxId,
          phone,
          note
        })
      });
      alert('✅ Subscription request submitted! Admin verify করার পর আপনার Access চালু হবে।');
      await refreshMotorRewindingAccess();
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = '📩 Submit Subscription Request'; }
    }
  }

  async function adminManageSubscription(action, targetUid, defaultDays = 30) {
    let days = defaultDays;
    let note = '';

    if (action === 'approve' || action === 'extend') {
      const val = prompt('কত দিনের জন্য Access দেবেন? (e.g. 30, 90, 180, 365)', String(defaultDays));
      if (val === null) return;
      days = Number(val);
      if (!Number.isFinite(days) || days < 1) {
        alert('Valid number of days required.');
        return;
      }
    } else if (action === 'revoke') {
      const reason = prompt('Access বন্ধ (Revoke) করার কারণ লিখুন:', 'Expired / Revoked by Admin');
      if (reason === null) return;
      note = reason;
    }

    try {
      await mrApiFetch('/subscribe', {
        method: 'POST',
        body: JSON.stringify({ action, targetUid, days, note })
      });
      await loadAdminSubscriptions(true);
      await refreshMotorRewindingAccess();
    } catch (err) {
      alert('Admin action failed: ' + err.message);
    }
  }

  async function adminDirectGrant() {
    const targetEmail = document.getElementById('mrAdminGrantEmail')?.value.trim() || '';
    const days = Number(document.getElementById('mrAdminGrantDays')?.value || 30);
    const note = document.getElementById('mrAdminGrantNote')?.value.trim() || 'Direct grant by Admin';

    if (!targetEmail) {
      alert('User-এর Google Email লিখুন।');
      return;
    }

    try {
      await mrApiFetch('/subscribe', {
        method: 'POST',
        body: JSON.stringify({ action: 'grant', targetEmail, days, note })
      });
      alert(`✅ ${targetEmail}-কে ${days} দিনের Premium Access দেওয়া হয়েছে।`);
      document.getElementById('mrAdminGrantEmail').value = '';
      await loadAdminSubscriptions(true);
    } catch (err) {
      alert('Grant failed: ' + err.message);
    }
  }

  async function loadUserDesignHistory(rerender = true) {
    try {
      const data = await mrApiFetch('/history', { method: 'GET' });
      mrState.history = Array.isArray(data.items) ? data.items : [];
      if (rerender) renderMotorRewindingPage();
    } catch (err) {
      if (rerender) alert('History load error: ' + err.message);
    }
  }

  async function deleteUserDesignHistory(id) {
    if (!confirm('এই সেভড ডিজাইনটি মুছে ফেলবেন?')) return;
    try {
      await mrApiFetch('/history?id=' + encodeURIComponent(id), { method: 'DELETE' });
      mrState.history = mrState.history.filter(h => h.id !== id);
      renderMotorRewindingPage();
    } catch (err) {
      alert('Delete failed: ' + err.message);
    }
  }

  function openSavedDesignEntry(id) {
    const item = mrState.history.find(h => h.id === id);
    if (!item) return;
    if (mrState.access?.role === 'admin') {
      mrState.adminTab = 'workspace';
      renderMotorRewindingPage();
    }
    setTimeout(() => {
      if (typeof global.reopenMrSavedDesign === 'function') {
        global.reopenMrSavedDesign(item);
      }
    }, 60);
  }

  async function loadAdminEngineeringData(rerender = true) {
    mrState.adminLoading = true;
    if (rerender) renderMotorRewindingPage();
    try {
      const data = await mrApiFetch('/admin-formulas', { method: 'GET' });
      mrState.adminData = data;
    } catch (err) {
      if (rerender) alert('Admin engineering load failed: ' + err.message);
    } finally {
      mrState.adminLoading = false;
      if (rerender) renderMotorRewindingPage();
    }
  }

  async function saveAdminDesignParams() {
    const payload = {
      action: 'save_params',
      version: document.getElementById('mrAdmVer')?.value.trim() || 'v1.0.1',
      j1Ph: Number(document.getElementById('mrAdmJ1')?.value) || 4.8,
      j3Ph: Number(document.getElementById('mrAdmJ3')?.value) || 4.8,
      jSubmersible: Number(document.getElementById('mrAdmJSub')?.value) || 7.2,
      bavDefault: Number(document.getElementById('mrAdmBav')?.value) || 0.48,
      maxToothFluxT: Number(document.getElementById('mrAdmBt')?.value) || 1.75,
      maxSlotFillPct: Number(document.getElementById('mrAdmFill')?.value) || 45,
      note: document.getElementById('mrAdmVerNote')?.value.trim() || 'Parameter update'
    };

    try {
      const res = await mrApiFetch('/admin-formulas', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      alert(`✅ Formula Version ${res.params.version} সংরক্ষিত হয়েছে!`);
      await loadAdminEngineeringData(true);
    } catch (err) {
      alert('Save failed: ' + err.message);
    }
  }

  async function runAdminSandboxTest(preset) {
    const presets = {
      '1ph': {
        motorType: '1ph_cap_run',
        method: 'A',
        inputs: { motorType: '1ph_cap_run', method: 'A', power: 1.5, powerUnit: 'hp', voltage: 230, rpm: 2880, poles: 2, freq: 50, phase: '1', slots: 24 }
      },
      '3ph': {
        motorType: '3ph_induction',
        method: 'A',
        inputs: { motorType: '3ph_induction', method: 'A', power: 5.5, powerUnit: 'kw', voltage: 400, rpm: 1440, poles: 4, freq: 50, phase: '3', connection: 'delta', slots: 36 }
      },
      'core': {
        motorType: '3ph_induction',
        method: 'C',
        inputs: { motorType: '3ph_induction', method: 'C', boreId: 115, coreLen: 110, slots: 36, rotorOd: 114.1, slotDepth: 16.5, slotWidth: 6.8, toothWidth: 5.2, voltage: 400, poles: 4 }
      }
    };
    try {
      const res = await mrApiFetch('/admin-formulas', {
        method: 'POST',
        body: JSON.stringify({ action: 'test_calc', payload: presets[preset] || presets['1ph'] })
      });
      mrState.adminTestOut = res.design;
      renderMotorRewindingPage();
    } catch (err) {
      alert('Sandbox test error: ' + err.message);
    }
  }

  function filterAdminSwgTable(val) {
    mrState.swgFilter = String(val || '').trim().toLowerCase();
    renderMotorRewindingPage();
  }

  async function loadAdminActivityLog(rerender = true) {
    try {
      const data = await mrApiFetch('/activity', { method: 'GET' });
      mrState.activityList = Array.isArray(data.items) ? data.items : [];
      if (rerender) renderMotorRewindingPage();
    } catch (err) {
      if (rerender) alert('Activity load error: ' + err.message);
    }
  }

  function setMrAdminTab(tab) {
    mrState.adminTab = tab;
    if (tab === 'activity' && mrState.activityList.length === 0) {
      loadAdminActivityLog(true);
      return;
    }
    renderMotorRewindingPage();
  }

  function renderPublicGuideCard() {
    return `
      <div class="card mr-guide-card">
        <div class="mr-card-head">
          <div>
            <div class="label" style="margin:0;">PUBLIC USER GUIDE &amp; MANUAL</div>
            <h3 style="margin:4px 0 0; font-size:15px;">📘 Motor Rewinding User Guide PDF</h3>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="audit-btn-sec" style="height:38px;" onclick="openRewindingGuideModal()">
              👁️ Preview Guide
            </button>
            <button type="button" class="audit-btn-primary" style="flex:0 0 auto; height:38px; padding:0 14px;" onclick="downloadRewindingGuidePdf({ auto: false })">
              📥 Download PDF
            </button>
          </div>
        </div>
        <p class="mr-desc">
          নতুন ও পুরোনো মোটরের Nameplate পড়া, Stator Slot মাপা, Coil Pitch, SWG এবং Subscription নেওয়ার নিয়ম সবার জন্য উন্মুক্ত (EEEGPT Watermark ও App Install গাইডসহ)।
        </p>
      </div>
    `;
  }

  function renderSubscriptionHistory(sub) {
    const hist = Array.isArray(sub?.history) ? sub.history : [];
    if (!hist.length) return '';
    const isAdmin = mrState.access?.role === 'admin';
    return `
      <details class="load-details" style="margin-top:12px;">
        <summary>📜 Account History (${hist.length})</summary>
        <div class="mr-hist-list">
          ${hist.map(h => {
            const rawBy = String(h.by || '');
            const byLabel = isAdmin
              ? rawBy
              : (rawBy && rawBy.includes('@') ? 'Admin' : (rawBy || 'Admin'));
            return `
              <div class="mr-hist-row">
                <strong>${mrEsc(String(h.action || '').toUpperCase())}</strong>
                <span>${mrFormatDate(h.at)} • Approved by ${mrEsc(byLabel)}</span>
                ${h.trxId ? `<small>TrxID: ${mrEsc(h.trxId)}</small>` : ''}
                ${h.note ? `<small>${mrEsc(h.note)}</small>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </details>
    `;
  }

  function renderFreeOrGuestGate(acc) {
    const sub = acc?.subscription;
    const isPending = acc?.status === 'pending';
    const isExpired = acc?.status === 'expired';
    const isRevoked = acc?.status === 'revoked';

    let statusBanner = '';
    if (!acc?.authenticated) {
      statusBanner = `
        <div class="mr-gate-banner is-guest">
          <strong>🔒 Premium Engineering Module</strong>
          <p>Motor Rewinding Tool ব্যবহার করতে Google অ্যাকাউন্ট দিয়ে Sign In করুন এবং Subscription নিন।</p>
          <button type="button" class="cloud-login-btn" onclick="eeegptGoogleLogin()">
            <span>Sign in with Google</span>
          </button>
        </div>
      `;
    } else if (isPending) {
      statusBanner = `
        <div class="mr-gate-banner is-pending">
          <strong>⏳ Subscription Request Pending</strong>
          <p>আপনার রিকোয়েস্ট (TrxID: <b>${mrEsc(sub?.pendingRequest?.trxId || '—')}</b>) Admin যাচাইয়ের অপেক্ষায় আছে।</p>
        </div>
      `;
    } else if (isExpired) {
      statusBanner = `
        <div class="mr-gate-banner is-expired">
          <strong>⚠️ Subscription Expired</strong>
          <p>আপনার মেয়াদ (${mrFormatDate(sub?.expiresAt)}) শেষ হয়ে গেছে। পুনরায় ব্যবহার করতে Renew Request পাঠান।</p>
        </div>
      `;
    } else if (isRevoked) {
      statusBanner = `
        <div class="mr-gate-banner is-expired">
          <strong>🚫 Access Revoked</strong>
          <p>Admin আপনার অ্যাক্সেস বন্ধ করেছেন। বিস্তারিত জানতে যোগাযোগ করুন।</p>
        </div>
      `;
    } else {
      statusBanner = `
        <div class="mr-gate-banner is-free">
          <strong>👤 Free User Account (${mrEsc(acc.email)})</strong>
          <p>Free User শুধু User Guide PDF দেখতে পারবেন। Calculation Engine ব্যবহারের জন্য Premium Subscription প্রয়োজন।</p>
        </div>
      `;
    }

    const requestFormHtml = acc?.authenticated ? `
      <div class="card" style="margin-top:12px;">
        <div class="label">REQUEST PREMIUM SUBSCRIPTION</div>
        <div class="audit-form-grid">
          <div>
            <label for="mrReqPlan">Subscription Plan</label>
            <select id="mrReqPlan">
              <option value="1m">1 Month (30 Days)</option>
              <option value="3m">3 Months (90 Days)</option>
              <option value="6m">6 Months (180 Days)</option>
              <option value="1y">1 Year (365 Days)</option>
            </select>
          </div>
          <div>
            <label for="mrReqMethod">Payment Method</label>
            <select id="mrReqMethod">
              <option value="bKash">bKash</option>
              <option value="Nagad">Nagad</option>
              <option value="Rocket">Rocket</option>
              <option value="Bank">Bank Transfer</option>
            </select>
          </div>
          <div>
            <label for="mrReqTrx">Transaction ID (TrxID) *</label>
            <input id="mrReqTrx" type="text" placeholder="e.g. BK9X72LM41">
          </div>
          <div>
            <label for="mrReqPhone">Your Mobile / WhatsApp *</label>
            <input id="mrReqPhone" type="text" placeholder="e.g. 017XXXXXXXX">
          </div>
          <div class="full">
            <label for="mrReqNote">Note (Optional)</label>
            <input id="mrReqNote" type="text" placeholder="Workshop / Company name or note...">
          </div>
        </div>
        <div class="audit-btn-row">
          <button type="button" id="mrReqSubmitBtn" class="audit-btn-primary" onclick="submitRewindingRequest()">
            📩 Submit Subscription Request
          </button>
        </div>
        ${renderSubscriptionHistory(sub)}
      </div>
    ` : '';

    return statusBanner + renderPublicGuideCard() + requestFormHtml;
  }

  function renderWorkspaceShell(acc) {
    const sub = acc?.subscription;
    const isAdmin = acc?.role === 'admin';
    const daysLeft = Number(acc?.daysLeft || 0);
    const expiryInfo = (!isAdmin && sub?.expiresAt)
      ? `<span class="mr-expiry-pill">Expires: ${mrFormatDate(sub.expiresAt)} (${daysLeft}d left)</span>`
      : '';

    const expiryAlertHtml = (!isAdmin && daysLeft > 0 && daysLeft <= 7) ? `
      <div class="mr-gate-banner ${daysLeft <= 2 ? 'is-expired' : 'is-pending'}">
        <strong>${daysLeft <= 2 ? '🚨 জরুরি মেয়াদ সতর্কতা' : '⏳ Subscription Expiry Notification'}</strong>
        <p>আপনার Premium Subscription-এর মেয়াদ আর মাত্র <b>${daysLeft} দিন</b> বাকি (${mrFormatDate(sub?.expiresAt)})। মেয়াদ শেষ হওয়ার আগেই Renew করুন।</p>
      </div>
    ` : '';

    return `
      ${expiryAlertHtml}
      <div class="card mr-tool-card" style="margin-top:4px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
          <div class="label" style="margin:0;">MOTOR REWINDING WORKSPACE</div>
          ${expiryInfo}
        </div>
        <p class="mr-desc mr-placeholder-box">
          ⏳ Loading Visual Input UI...
        </p>
      </div>

      ${typeof renderUserDesignHistoryCard === 'function' ? renderUserDesignHistoryCard() : ''}
      ${!isAdmin ? renderSubscriptionHistory(sub) : ''}
    `;
  }

  function renderUserDesignHistoryCard() {
    const list = mrState.history || [];
    const rows = list.length === 0
      ? `<p class="mr-desc" style="margin-top:6px;">এখনো কোনো ডিজাইন সেভ হয়নি। ক্যালকুলেশন চালালেই এখানে অটো সেভ হবে।</p>`
      : `<div class="mr-hist-list">
          ${list.map(item => {
            const s = item.summary || {};
            const meta = s.connection
              ? `${s.connection} • ${s.turnsPerCoil}T • ${s.swg} • ${s.pitch}`
              : `Main: ${s.mainTurns || '—'}T (${s.mainSwg || '—'}) • Aux: ${s.auxTurns || '—'}T`;
            return `
              <div class="mr-hist-row mr-hist-flex">
                <div style="flex:1; min-width:0;">
                  <strong>${mrEsc(s.motorTypeLabel || item.motorType)} (Method ${mrEsc(item.method)})</strong>
                  <small style="display:block; color:var(--m);">${mrEsc(meta)}</small>
                  <small style="display:block; color:var(--m);">${mrFormatDate(item.createdAt)}</small>
                </div>
                <div style="display:flex; gap:5px; flex-shrink:0;">
                  <button type="button" class="audit-btn-sec" style="height:30px; font-size:11px;" onclick="openSavedDesignEntry('${mrEsc(item.id)}')">🔄 Open</button>
                  <button type="button" class="audit-btn-sec" style="height:30px; font-size:11px; color:#dc2626;" onclick="deleteUserDesignHistory('${mrEsc(item.id)}')">🗑️</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>`;

    return `
      <div class="card" style="margin-top:12px;">
        <div class="mr-card-head">
          <div class="label" style="margin:0;">📜 SAVED WINDING DESIGN HISTORY (${list.length})</div>
          <button type="button" class="audit-btn-sec" style="height:30px; font-size:11px;" onclick="loadUserDesignHistory(true)">🔄 Refresh</button>
        </div>
        ${rows}
      </div>
    `;
  }

  function renderAdminPanel(acc) {
    const pendingCount = mrState.adminList.filter(i => i.effectiveStatus === 'pending').length;
    const activeCount = mrState.adminList.filter(i => i.effectiveStatus === 'active').length;

    const tabsHtml = `
      <div class="load-tabs" style="grid-template-columns: repeat(4, 1fr); margin-bottom:12px;">
        <button type="button" class="load-tab ${mrState.adminTab === 'subs' ? 'active' : ''}" onclick="setMrAdminTab('subs')">
          👥 Subs (${mrState.adminList.length})
        </button>
        <button type="button" class="load-tab ${mrState.adminTab === 'workspace' ? 'active' : ''}" onclick="setMrAdminTab('workspace')">
          ⚙️ Workspace
        </button>
        <button type="button" class="load-tab ${mrState.adminTab === 'formulas' ? 'active' : ''}" onclick="setMrAdminTab('formulas')">
          📐 Formulas
        </button>
        <button type="button" class="load-tab ${mrState.adminTab === 'activity' ? 'active' : ''}" onclick="setMrAdminTab('activity')">
          📊 Activity
        </button>
      </div>
    `;

    if (mrState.adminTab === 'workspace') {
      return tabsHtml + renderWorkspaceShell(acc);
    }

    if (mrState.adminTab === 'activity') {
      const actRows = mrState.activityList.length === 0
        ? `<tr><td colspan="4" style="text-align:center; color:var(--m); padding:18px;">No calculation activity recorded yet.</td></tr>`
        : mrState.activityList.map(a => `
            <tr>
              <td style="text-align:left;"><b>${mrEsc(a.email || a.uid)}</b></td>
              <td>${mrEsc(a.motorTypeLabel || a.motorType)}</td>
              <td>Method ${mrEsc(a.method || 'A')}</td>
              <td>${new Date(a.at).toLocaleString('en-GB')}</td>
            </tr>
          `).join('');

      return tabsHtml + `
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <div class="label" style="margin:0;">USER CALCULATION ACTIVITY MONITOR (LATEST 60)</div>
            <button type="button" class="audit-btn-sec" style="height:30px; font-size:11px;" onclick="loadAdminActivityLog(true)">🔄 Refresh</button>
          </div>
          <div class="audit-table-wrap">
            <table class="audit-table">
              <thead>
                <tr><th>User Email</th><th>Motor Designed</th><th>Method</th><th>Date &amp; Time</th></tr>
              </thead>
              <tbody>${actRows}</tbody>
            </table>
          </div>
        </div>
      `;
    }

    if (mrState.adminTab === 'formulas') {
      return tabsHtml + renderAdminEngineeringPanel();
    }

    const rowsHtml = mrState.adminList.length === 0
      ? `<tr><td colspan="6" style="text-align:center; color:var(--m); padding:18px;">No subscription users yet.</td></tr>`
      : mrState.adminList.map(item => {
          const st = item.effectiveStatus || 'none';
          const badgeCls = st === 'active' ? 'audit-status-excellent'
            : (st === 'pending' ? 'audit-status-yellow' : 'audit-status-red');
          const reqInfo = item.pendingRequest
            ? `${mrEsc(item.pendingRequest.paymentMethod)} • ${mrEsc(item.pendingRequest.trxId)} (${item.pendingRequest.days}d)`
            : '—';

          return `
            <tr>
              <td style="text-align:left;">
                <strong>${mrEsc(item.email || item.uid)}</strong>
                <div style="font-size:10.5px; color:var(--m);">${mrEsc(item.name || '')}</div>
              </td>
              <td><span class="${badgeCls}">${mrEsc(st.toUpperCase())}</span></td>
              <td>${item.expiresAt ? mrFormatDate(item.expiresAt) : '—'}</td>
              <td>${item.daysLeft || 0} d</td>
              <td style="font-size:11px;">${reqInfo}</td>
              <td class="audit-row-act">
                ${st === 'pending'
                  ? `<button type="button" onclick="adminManageSubscription('approve', '${mrEsc(item.uid)}', ${item.pendingRequest?.days || 30})">✓ Approve</button>`
                  : `<button type="button" onclick="adminManageSubscription('extend', '${mrEsc(item.uid)}', 30)">＋ Extend</button>`}
                ${st !== 'revoked'
                  ? `<button type="button" class="del" onclick="adminManageSubscription('revoke', '${mrEsc(item.uid)}')">🚫 Revoke</button>`
                  : ''}
              </td>
            </tr>
          `;
        }).join('');

    return tabsHtml + `
      <div class="audit-summary-grid" style="grid-template-columns: repeat(3, 1fr);">
        <div class="audit-kpi"><div class="k-num">${mrState.adminList.length}</div><div class="k-lbl">Total Users</div></div>
        <div class="audit-kpi yellow-kpi"><div class="k-num">${pendingCount}</div><div class="k-lbl">Pending</div></div>
        <div class="audit-kpi green-kpi"><div class="k-num">${activeCount}</div><div class="k-lbl">Active Premium</div></div>
      </div>

      <div class="card" style="margin-bottom:12px;">
        <div class="label">DIRECT GRANT ACCESS (BY GOOGLE EMAIL)</div>
        <div class="audit-form-grid">
          <div>
            <label for="mrAdminGrantEmail">User Google Email *</label>
            <input id="mrAdminGrantEmail" type="email" placeholder="user@gmail.com">
          </div>
          <div>
            <label for="mrAdminGrantDays">Duration (Days)</label>
            <input id="mrAdminGrantDays" type="number" min="1" value="30">
          </div>
          <div class="full">
            <label for="mrAdminGrantNote">Note</label>
            <input id="mrAdminGrantNote" type="text" placeholder="Payment verified / VIP access">
          </div>
        </div>
        <div class="audit-btn-row">
          <button type="button" class="audit-btn-primary" onclick="adminDirectGrant()">＋ Grant Premium Access</button>
          <button type="button" class="audit-btn-sec" onclick="loadAdminSubscriptions(true)">🔄 Refresh List</button>
        </div>
      </div>

      <div class="card">
        <div class="label">SUBSCRIPTION REQUESTS &amp; USERS</div>
        <div class="audit-table-wrap">
          <table class="audit-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Status</th>
                <th>Expiry Date</th>
                <th>Left</th>
                <th>Last Request / TrxID</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderMotorRewindingPage() {
    const page = document.getElementById('motorRewindingPage');
    if (!page) return;

    const acc = mrState.access;
    let bodyHtml = '';

    if (mrState.loading && !acc) {
      bodyHtml = `<div class="card" style="text-align:center; padding:24px;">⏳ Verifying Account &amp; Subscription Permission...</div>`;
    } else if (acc && acc.role === 'admin') {
      bodyHtml = renderAdminPanel(acc);
    } else if (acc && acc.hasToolAccess) {
      bodyHtml = renderWorkspaceShell(acc);
    } else {
      bodyHtml = renderFreeOrGuestGate(acc);
    }

    const errBox = mrState.error
      ? `<div class="audit-alert-banner">⚠️ Server Check Note: ${mrEsc(mrState.error)}</div>`
      : '';

    const isApproved = Boolean(acc && acc.hasToolAccess);
    const viewBtnLabel = mrState.viewMode === 'desktop' ? '📱 Mobile' : '🖥️ Desktop';

    page.innerHTML = `
      <div class="top" onclick="backFromMotorRewinding()">
        <img class="mini" src="assets/icon.webp" alt="EEEGPT">
        <div style="flex:1; min-width:0;">
          <div class="title">Motor Rewinding Design</div>
          <div class="sub">1-Ph &amp; 3-Ph Winding • Slot &amp; SWG Engineering Tool</div>
        </div>
        <div class="mr-top-btns" onclick="event.stopPropagation()">
          ${isApproved ? `<button type="button" class="audit-btn-sec mr-top-mini-btn" onclick="openRewindingGuideModal()" title="Open User Guide">📘 Guide</button>` : ''}
          <button type="button" id="mrViewSwitchBtn" class="mr-view-switch-btn" onclick="toggleMrViewMode()" title="Switch Phone / Desktop UI">${viewBtnLabel}</button>
          <button type="button" class="audit-btn-sec mr-top-mini-btn" onclick="refreshMotorRewindingAccess()" title="Refresh">🔄</button>
        </div>
      </div>
      ${errBox}
      ${bodyHtml}
    `;
    applyMrViewModeClass();
  }

  global.onRewindingAuthChanged = function () {
    const page = document.getElementById('motorRewindingPage');
    if (page && page.classList.contains('on')) {
      refreshMotorRewindingAccess();
    }
  };

  global.setMrViewMode = setMrViewMode;
  global.toggleMrViewMode = toggleMrViewMode;
  global.showMotorRewinding = showMotorRewinding;
  global.backFromMotorRewinding = backFromMotorRewinding;
  global.refreshMotorRewindingAccess = refreshMotorRewindingAccess;
  global.submitRewindingRequest = submitRewindingRequest;
  global.adminManageSubscription = adminManageSubscription;
  global.adminDirectGrant = adminDirectGrant;
  function renderAdminEngineeringPanel() {
    if (mrState.adminLoading && !mrState.adminData) {
      return `<div class="card" style="text-align:center; padding:20px;">⏳ Loading Admin Engineering Engine &amp; Databases...</div>`;
    }

    const d = mrState.adminData;
    if (!d) {
      return `
        <div class="card">
          <div class="label">ADMIN ENGINEERING PANEL</div>
          <button type="button" class="audit-btn-primary" onclick="loadAdminEngineeringData(true)">🔓 Load Engineering Formulas &amp; Databases</button>
        </div>
      `;
    }

    const p = d.params || {};
    const swgRows = (d.swgTable || []).filter(row => {
      if (!mrState.swgFilter) return true;
      return String(row.swg).includes(mrState.swgFilter) || String(row.mm).includes(mrState.swgFilter);
    });

    const formulasHtml = (d.formulas || []).map(sec => `
      <div class="mr-adm-fgroup">
        <h4>📐 ${mrEsc(sec.group)}</h4>
        ${sec.items.map(it => `
          <div class="mr-adm-fitem">
            <strong>${mrEsc(it.name)}</strong>
            <code>${mrEsc(it.formula)}</code>
            <small>${mrEsc(it.note)}</small>
          </div>
        `).join('')}
      </div>
    `).join('');

    const versionsHtml = (d.versions || []).map(v => `
      <div class="mr-hist-row">
        <strong>${mrEsc(v.version)}</strong> — ${mrEsc(v.note)}
        <small>${mrFormatDate(v.at)} • ${mrEsc(v.by)}</small>
      </div>
    `).join('');

    const activityHtml = (d.recentActivity || []).slice(0, 15).map(a => `
      <tr>
        <td style="text-align:left;"><b>${mrEsc(a.summary?.motorTypeLabel || a.motorType)}</b> (M-${mrEsc(a.method)})</td>
        <td style="font-size:10.5px;">${mrEsc(a.uid)}</td>
        <td>${mrFormatDate(a.createdAt)}</td>
        <td style="font-size:11px;">${mrEsc(a.summary?.swg || a.summary?.mainSwg || '—')}</td>
      </tr>
    `).join('');

    return `
      <!-- 1. PARAMETER & VERSION CONTROL -->
      <div class="card" style="margin-bottom:12px;">
        <div class="mr-card-head">
          <div class="label" style="margin:0;">⚙️ MOTOR DESIGN PARAMETERS &amp; VERSION CONTROL</div>
          <span class="mr-role-pill admin">${mrEsc(p.version || 'v1.0.0')}</span>
        </div>
        <div class="audit-form-grid">
          <div><label>Formula Version *</label><input id="mrAdmVer" type="text" value="${mrEsc(p.version || 'v1.0.0')}"></div>
          <div><label>Version Change Note</label><input id="mrAdmVerNote" type="text" placeholder="e.g. Adjusted 3-Ph J limit"></div>
          <div><label>1-Ph Current Density (A/mm²)</label><input id="mrAdmJ1" type="number" step="0.1" value="${p.j1Ph || 4.8}"></div>
          <div><label>3-Ph Current Density (A/mm²)</label><input id="mrAdmJ3" type="number" step="0.1" value="${p.j3Ph || 4.8}"></div>
          <div><label>Submersible J (A/mm²)</label><input id="mrAdmJSub" type="number" step="0.1" value="${p.jSubmersible || 7.2}"></div>
          <div><label>Default Bav (Tesla)</label><input id="mrAdmBav" type="number" step="0.01" value="${p.bavDefault || 0.48}"></div>
          <div><label>Max Tooth Flux Bt (Tesla)</label><input id="mrAdmBt" type="number" step="0.05" value="${p.maxToothFluxT || 1.75}"></div>
          <div><label>Max Slot Fill Limit (%)</label><input id="mrAdmFill" type="number" step="1" value="${p.maxSlotFillPct || 45}"></div>
        </div>
        <div class="audit-btn-row">
          <button type="button" class="audit-btn-primary" onclick="saveAdminDesignParams()">💾 Save Version &amp; Parameters</button>
          <button type="button" class="audit-btn-sec" onclick="loadAdminEngineeringData(true)">🔄 Refresh</button>
        </div>
        ${versionsHtml ? `<details class="load-details" style="margin-top:10px;"><summary>📜 Version History (${d.versions.length})</summary><div class="mr-hist-list">${versionsHtml}</div></details>` : ''}
      </div>

      <!-- 2. ENGINEERING FORMULAS (ADMIN ONLY) -->
      <div class="card" style="margin-bottom:12px;">
        <div class="label">🔒 BACKEND ENGINEERING FORMULAS &amp; CALCULATION LOGIC</div>
        ${formulasHtml}
      </div>

      <!-- 3. ADMIN SANDBOX TESTING -->
      <div class="card" style="margin-bottom:12px;">
        <div class="label">🧪 CALCULATION ENGINE TEST SANDBOX</div>
        <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:8px;">
          <button type="button" class="audit-btn-sec" style="height:34px;" onclick="runAdminSandboxTest('1ph')">Test 1-Ph 1.5HP</button>
          <button type="button" class="audit-btn-sec" style="height:34px;" onclick="runAdminSandboxTest('3ph')">Test 3-Ph 5.5kW</button>
          <button type="button" class="audit-btn-sec" style="height:34px;" onclick="runAdminSandboxTest('core')">Test Empty Core (C)</button>
        </div>
        ${mrState.adminTestOut ? `<pre class="mr-adm-json">${mrEsc(JSON.stringify(mrState.adminTestOut, null, 2))}</pre>` : '<p class="mr-desc">উপরের যেকোনো বাটনে চাপলে সরাসরি Backend Engine থেকে Raw Design JSON টেস্ট রেজাল্ট দেখাবে।</p>'}
      </div>

      <!-- 4. SWG WIRE GAUGE DATABASE -->
      <div class="card" style="margin-bottom:12px;">
        <div class="mr-card-head">
          <div class="label" style="margin:0;">🧵 SWG &amp; COPPER WIRE DATABASE (${(d.swgTable || []).length} Sizes)</div>
          <input type="text" placeholder="Search SWG or mm..." value="${mrEsc(mrState.swgFilter)}" oninput="filterAdminSwgTable(this.value)" style="height:32px; width:165px; font-size:11.5px;">
        </div>
        <div class="audit-table-wrap" style="max-height:280px;">
          <table class="audit-table" style="min-width:540px;">
            <thead><tr><th>SWG</th><th>Dia (mm)</th><th>Area (mm²)</th><th>Res @ 20°C (Ω/m)</th><th>Wt (g/m)</th></tr></thead>
            <tbody>
              ${swgRows.map(w => `<tr><td><b>${w.swg}</b></td><td>${w.mm}</td><td>${w.area}</td><td>${w.ohmPerM20}</td><td>${w.gramPerM}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- 5. USER ACTIVITY MONITORING -->
      <div class="card">
        <div class="label">👁️ RECENT USER CALCULATION ACTIVITY (${(d.recentActivity || []).length})</div>
        <div class="audit-table-wrap">
          <table class="audit-table" style="min-width:520px;">
            <thead><tr><th>Motor &amp; Method</th><th>User UID</th><th>Date</th><th>Output Wire</th></tr></thead>
            <tbody>${activityHtml || '<tr><td colspan="4" style="padding:14px; color:var(--m);">No user design activity recorded yet.</td></tr>'}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  global.setMrAdminTab = setMrAdminTab;
  global.loadAdminSubscriptions = loadAdminSubscriptions;
  global.loadAdminActivityLog = loadAdminActivityLog;
  global.loadUserDesignHistory = loadUserDesignHistory;
  global.deleteUserDesignHistory = deleteUserDesignHistory;
  global.openSavedDesignEntry = openSavedDesignEntry;
  global.loadAdminEngineeringData = loadAdminEngineeringData;
  global.saveAdminDesignParams = saveAdminDesignParams;
  global.runAdminSandboxTest = runAdminSandboxTest;
  global.filterAdminSwgTable = filterAdminSwgTable;

  if (global.EEEGPT_VERIFY && typeof global.EEEGPT_VERIFY.registerModule === 'function') {
    global.EEEGPT_VERIFY.registerModule({
      key: 'rewinding',
      name: '13. Motor Rewinding & Global PDF (Stages 01-10)',
      onclick: 'showMotorRewinding',
      tests: (mod) => {
        const H = global.EEEGPT_VERIFY.helpers;
        return [
          H.makeCase(mod, '[Stage 01] Auth Gate & Subscription Handlers Loaded', () =>
            H.truthy(
              typeof global.showMotorRewinding === 'function' &&
              typeof global.submitRewindingRequest === 'function' &&
              typeof global.adminDirectGrant === 'function',
              'Subscription & Admin handlers active'
            )
          ),
          H.makeCase(mod, '[Stage 02] Public Guide PDF Ready (Auto-Download Disabled)', () =>
            H.truthy(
              typeof global.downloadRewindingGuidePdf === 'function' &&
              typeof global.openRewindingGuideModal === 'function',
              'Manual User Guide PDF functions exported'
            )
          ),
          H.makeCase(mod, '[Stage 03] Visual Input Validation (1-Ph, 3-Ph & Core Error Guard)', () => {
            const ok1 = global.validateAndBuildRewindingPayload({
              motorType: '1ph_cap_run', method: 'A', power: 1, voltage: 230, rpm: 2880, slots: 24
            });
            const badCore = global.validateAndBuildRewindingPayload({
              motorType: '3ph_induction', method: 'C', boreId: 90, rotorOd: 92, coreLen: 100, slots: 36, slotDepth: 15, slotWidth: 6, voltage: 400
            });
            return H.truthy(
              ok1 && ok1.valid === true && badCore && badCore.valid === false,
              'Valid payload passed & invalid Rotor OD >= Bore ID rejected'
            );
          }),
          H.makeCase(mod, '[Stage 07] Design Report PDF Export Handlers Loaded', () =>
            H.truthy(
              typeof global.downloadRewindingDesignPdf === 'function' &&
              typeof global.printRewindingDesignPdf === 'function',
              'Design PDF export & print ready'
            )
          ),
          H.makeCase(mod, '[Stage 08] Admin Engineering Panel & History Re-Open Loaded', () =>
            H.truthy(
              typeof global.loadAdminEngineeringData === 'function' &&
              typeof global.loadUserDesignHistory === 'function' &&
              typeof global.reopenMrSavedDesign === 'function',
              'Admin panel & user history ready'
            )
          ),
          H.makeCase(mod, '[Stage 09] Global PDF Watermark, Header & App Install Footer Ready', () =>
            H.truthy(
              Boolean(document.getElementById('eeegptGlobalPrintWatermark')) &&
              Boolean(document.getElementById('eeegptGlobalPrintHeader')) &&
              Boolean(document.getElementById('eeegptGlobalPrintFooter')),
              'Global PDF branding DOM chrome injected'
            )
          ),
          H.makeCase(mod, '[Stage 10 Security] Formulas & SWG DB Strictly Isolated from Frontend', () =>
            H.truthy(
              typeof global.SWG_TABLE === 'undefined' &&
              typeof global.calculateSinglePhase === 'undefined' &&
              typeof global.calculateThreePhase === 'undefined' &&
              typeof global.calculateFromEmptyCore === 'undefined',
              'Zero backend calculation formulas leaked to window'
            )
          )
        ];
      }
    });
  }
})(window);