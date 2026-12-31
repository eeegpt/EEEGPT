/* =========================================================
   EEEGPT — MOTOR REWINDING PREMIUM MODULE (STAGE 01)
   Subscription, Role-Based Access & Admin Management Shell
   NOTE: Formulas & Calculation Engine stay strictly on Backend
========================================================= */

(function (global) {
  'use strict';

  const mrState = {
    loading: false,
    access: null, // { authenticated, role, hasToolAccess, hasFormulaAccess, status, daysLeft, subscription }
    adminList: [],
    adminTab: 'subs', // 'subs' | 'workspace' | 'formulas'
    error: ''
  };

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
    if (page) page.classList.add('on');
    global.history.pushState({ page: 'motorRewinding' }, '', '#motor-rewinding');
    if (typeof global.triggerPublicRewindingGuideOnOpen === 'function') {
      global.triggerPublicRewindingGuideOnOpen();
    }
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
      if (data.role === 'admin') {
        await loadAdminSubscriptions(false);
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

  function setMrAdminTab(tab) {
    mrState.adminTab = tab;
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
    return `
      <details class="load-details" style="margin-top:12px;">
        <summary>📜 Subscription History (${hist.length})</summary>
        <div class="mr-hist-list">
          ${hist.map(h => `
            <div class="mr-hist-row">
              <strong>${mrEsc(String(h.action || '').toUpperCase())}</strong>
              <span>${mrFormatDate(h.at)} • ${mrEsc(h.by || '')}</span>
              ${h.trxId ? `<small>TrxID: ${mrEsc(h.trxId)}</small>` : ''}
              ${h.note ? `<small>${mrEsc(h.note)}</small>` : ''}
            </div>
          `).join('')}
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
    return `
      <div class="mr-gate-banner is-active">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div>
            <strong>${isAdmin ? '🛡️ Admin Full Access' : '✅ Premium Subscription Active'}</strong>
            <p style="margin:3px 0 0;">
              User: <b>${mrEsc(acc.email)}</b>
              ${!isAdmin && sub?.expiresAt ? ` • Expires: <b>${mrFormatDate(sub.expiresAt)}</b> (${acc.daysLeft} days left)` : ' • Unlimited Owner Access'}
            </p>
          </div>
          <span class="mr-role-pill ${isAdmin ? 'admin' : 'premium'}">${isAdmin ? 'ADMIN' : 'PREMIUM'}</span>
        </div>
      </div>

      ${renderPublicGuideCard()}

      <div class="card" style="margin-top:12px;">
        <div class="label">MOTOR REWINDING WORKSPACE (STAGE 03–07 TARGET)</div>
        <p class="mr-desc">
          ✓ Permission Verified via Backend! পরবর্তী স্টেজে এখানে Visual Input UI (Nameplate / Old Winding / New Stator Design),
          Secure Backend Calculation Engine এবং Winding Diagram + Branded PDF Generator যুক্ত হবে।
        </p>
      </div>

      ${!isAdmin ? renderSubscriptionHistory(sub) : ''}
    `;
  }

  function renderAdminPanel(acc) {
    const pendingCount = mrState.adminList.filter(i => i.effectiveStatus === 'pending').length;
    const activeCount = mrState.adminList.filter(i => i.effectiveStatus === 'active').length;

    const tabsHtml = `
      <div class="load-tabs" style="grid-template-columns: repeat(3, 1fr); margin-bottom:12px;">
        <button type="button" class="load-tab ${mrState.adminTab === 'subs' ? 'active' : ''}" onclick="setMrAdminTab('subs')">
          👥 Subscriptions (${mrState.adminList.length})
        </button>
        <button type="button" class="load-tab ${mrState.adminTab === 'workspace' ? 'active' : ''}" onclick="setMrAdminTab('workspace')">
          ⚙️ Tool Workspace
        </button>
        <button type="button" class="load-tab ${mrState.adminTab === 'formulas' ? 'active' : ''}" onclick="setMrAdminTab('formulas')">
          📐 Admin Formulas
        </button>
      </div>
    `;

    if (mrState.adminTab === 'workspace') {
      return tabsHtml + renderWorkspaceShell(acc);
    }

    if (mrState.adminTab === 'formulas') {
      return tabsHtml + `
        <div class="card">
          <div class="label">ADMIN ENGINEERING PANEL (STAGE 08 TARGET)</div>
          <p class="mr-desc">
            🔒 এই অংশটি শুধুমাত্র Admin-এর জন্য সংরক্ষিত। Stage 04–08-এ Backend Formula Source, SWG &amp; Wire Gauge Database,
            Motor Design Validation এবং Formula Version Control এখানে যুক্ত হবে।
          </p>
        </div>
      `;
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

    page.innerHTML = `
      <div class="top" onclick="backFromMotorRewinding()">
        <img class="mini" src="assets/icon.webp" alt="EEEGPT">
        <div style="flex:1;">
          <div class="title">Motor Rewinding Design</div>
          <div class="sub">Subscription-Based Professional Engineering Tool</div>
        </div>
        <button type="button" class="audit-btn-sec" style="height:32px; font-size:11px;" onclick="event.stopPropagation(); refreshMotorRewindingAccess();">🔄</button>
      </div>
      ${errBox}
      ${bodyHtml}
    `;
  }

  global.onRewindingAuthChanged = function () {
    const page = document.getElementById('motorRewindingPage');
    if (page && page.classList.contains('on')) {
      refreshMotorRewindingAccess();
    }
  };

  global.showMotorRewinding = showMotorRewinding;
  global.backFromMotorRewinding = backFromMotorRewinding;
  global.refreshMotorRewindingAccess = refreshMotorRewindingAccess;
  global.submitRewindingRequest = submitRewindingRequest;
  global.adminManageSubscription = adminManageSubscription;
  global.adminDirectGrant = adminDirectGrant;
  global.setMrAdminTab = setMrAdminTab;
  global.loadAdminSubscriptions = loadAdminSubscriptions;

  if (global.EEEGPT_VERIFY && typeof global.EEEGPT_VERIFY.registerModule === 'function') {
    global.EEEGPT_VERIFY.registerModule({
      key: 'rewinding',
      name: '13. Motor Rewinding (Stage 01 Gate)',
      onclick: 'showMotorRewinding',
      tests: (mod) => [
        global.EEEGPT_VERIFY.helpers.makeCase(mod, '[Stage 01] Module & Auth Gate Functions Loaded', () =>
          global.EEEGPT_VERIFY.helpers.truthy(
            typeof global.showMotorRewinding === 'function' &&
            typeof global.submitRewindingRequest === 'function' &&
            typeof global.adminDirectGrant === 'function',
            'All Stage 01 handlers exported'
          )
        )
      ]
    });
  }
})(window);