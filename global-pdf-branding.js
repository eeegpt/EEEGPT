/* =========================================================
   EEEGPT — GLOBAL PDF WATERMARK, HEADER & INSTALL FOOTER (STAGE 09)
   Unified Branding across all Calculators, Audit, Standards & Monitoring
========================================================= */

(function (global) {
  'use strict';

  const PRINT_BTN_PAGES = [
    'loadPage',
    'converterPage',
    'breakerPage',
    'substationToolPage',
    'upsPage',
    'electronicsPage',
    'automationToolsPage'
  ];

  function getActivePageInfo() {
    const active = document.querySelector('.page.on');
    if (!active) {
      return { id: 'eeegpt', title: 'EEEGPT Engineering Report', sub: 'Electrical Engineering Platform' };
    }
    const titleEl = active.querySelector('.top .title, .plc-title-wrap strong, .sim-proj-title, .mon-dt-head-title');
    const subEl = active.querySelector('.top .sub, .mon-dt-head-sub');
    return {
      id: active.id || 'report',
      title: (titleEl && titleEl.textContent.trim()) || 'EEEGPT Engineering Report',
      sub: (subEl && subEl.textContent.trim()) || 'Professional Electrical Engineering Tools'
    };
  }

  function buildQrFallbackSvg() {
    try {
      if (typeof global.qrcode === 'function') {
        const qr = global.qrcode(0, 'M');
        qr.addData('https://eeegpt.vercel.app/');
        qr.make();
        return qr.createSvgTag({ cellSize: 2, margin: 1, scalable: true });
      }
    } catch (e) {}
    return `
      <svg viewBox="0 0 44 44" width="44" height="44">
        <rect width="44" height="44" fill="#ffffff" stroke="#06449e" stroke-width="1.5" rx="4"/>
        <text x="22" y="19" text-anchor="middle" font-size="7.5" font-weight="800" fill="#06449e">EEEGPT</text>
        <text x="22" y="29" text-anchor="middle" font-size="6" font-weight="700" fill="#059669">PWA APP</text>
      </svg>
    `;
  }

  function ensureGlobalPrintChrome() {
    const appEl = document.querySelector('.app');
    if (!appEl) return;

    // 1. Global Watermark
    if (!document.getElementById('eeegptGlobalPrintWatermark')) {
      const wm = document.createElement('div');
      wm.id = 'eeegptGlobalPrintWatermark';
      wm.className = 'eeegpt-global-watermark';
      wm.setAttribute('aria-hidden', 'true');
      wm.innerHTML = `
        <img src="assets/android-icon.webp" alt="EEEGPT Watermark">
        <span>EEEGPT</span>
      `;
      document.body.appendChild(wm);
    }

    // 2. Global Report Header (before .app)
    if (!document.getElementById('eeegptGlobalPrintHeader')) {
      const hd = document.createElement('div');
      hd.id = 'eeegptGlobalPrintHeader';
      hd.className = 'eeegpt-global-print-header';
      appEl.parentNode.insertBefore(hd, appEl);
    }

    // 3. Global App Install & Branding Footer (after .app)
    if (!document.getElementById('eeegptGlobalPrintFooter')) {
      const ft = document.createElement('div');
      ft.id = 'eeegptGlobalPrintFooter';
      ft.className = 'eeegpt-global-print-footer';
      appEl.parentNode.insertBefore(ft, appEl.nextSibling);
    }
  }

  function updateGlobalPrintMetadata() {
    ensureGlobalPrintChrome();
    const info = getActivePageInfo();
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
    const timeStr = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    const shortCode = info.id.replace(/Page$/i, '').toUpperCase().slice(0, 6) || 'REPORT';
    const refId = `EEEGPT-${shortCode}-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;

    const hd = document.getElementById('eeegptGlobalPrintHeader');
    if (hd) {
      hd.innerHTML = `
        <div class="egp-head-l">
          <img src="assets/icon.webp" alt="EEEGPT">
          <div>
            <strong>EEEGPT — ${info.title}</strong>
            <small>${info.sub}</small>
          </div>
        </div>
        <div class="egp-head-r">
          <strong>Design Ref: ${refId}</strong>
          <small>Report Date: ${dateStr} • ${timeStr}</small>
        </div>
      `;
    }

    const ft = document.getElementById('eeegptGlobalPrintFooter');
    if (ft) {
      ft.innerHTML = `
        <div class="egp-foot-install">
          <div class="egp-foot-text">
            <strong>📱 Install EEEGPT Android App (Works Offline):</strong>
            <span>1) Android ফোনে ওপেন করুন: <b>https://eeegpt.vercel.app/</b> &nbsp; 2) Browser Menu (⋮) → <b>Install App / Add to Home Screen</b> সিলেক্ট করুন &nbsp; 3) Home Screen থেকে ইন্টারনেট ছাড়াই (Offline) সব ইঞ্জিনিয়ারিং টুল ব্যবহার করুন।</span>
          </div>
          <div class="egp-foot-qr" title="https://eeegpt.vercel.app/">
            ${buildQrFallbackSvg()}
          </div>
        </div>
        <div class="egp-foot-bar">
          <span><strong>EEEGPT</strong> | Professional Electrical Engineering Platform</span>
          <span>https://eeegpt.vercel.app/ • Ref: ${refId}</span>
        </div>
      `;
    }
  }

  function injectMissingPrintButtons() {
    PRINT_BTN_PAGES.forEach((pageId) => {
      const page = document.getElementById(pageId);
      if (!page || page.querySelector('.egp-auto-print-bar')) return;

      const card = page.querySelector('.card');
      if (!card) return;

      const bar = document.createElement('div');
      bar.className = 'egp-auto-print-bar mon-print-hide';
      bar.innerHTML = `
        <button type="button" class="audit-btn-sec" onclick="eeegptPrintActiveTool()">
          🖨️ Print / Save Branded PDF
        </button>
      `;
      page.appendChild(bar);
    });
  }

  function eeegptPrintActiveTool() {
    updateGlobalPrintMetadata();
    global.print();
  }

  function initGlobalPdfBranding() {
    ensureGlobalPrintChrome();
    injectMissingPrintButtons();
    updateGlobalPrintMetadata();
    global.addEventListener('beforeprint', updateGlobalPrintMetadata);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGlobalPdfBranding);
  } else {
    initGlobalPdfBranding();
  }

  global.eeegptPrintActiveTool = eeegptPrintActiveTool;
  global.updateGlobalPrintMetadata = updateGlobalPrintMetadata;
})(window);