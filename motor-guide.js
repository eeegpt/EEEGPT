/* =========================================================
   EEEGPT — MOTOR REWINDING PUBLIC USER GUIDE PDF (STAGE 02)
   Visual Manual (Bangla + English) + Branded A4 Watermark & Install Footer
========================================================= */

(function (global) {
  'use strict';

  const GUIDE_AUTODL_KEY = 'eeegpt_mr_guide_autodl_v1';
  let html2PdfPromise = null;
  let qrLibPromise = null;

  function loadExternalScript(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing && existing.dataset.loaded === '1') return resolve();
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => {
        s.dataset.loaded = '1';
        resolve();
      };
      s.onerror = () => reject(new Error('Script load failed: ' + src));
      document.head.appendChild(s);
    });
  }

  function ensureHtml2Pdf() {
    if (global.html2pdf) return Promise.resolve(global.html2pdf);
    if (!html2PdfPromise) {
      html2PdfPromise = loadExternalScript(
        'https://cdn.jsdelivr.net/npm/html2pdf.js@0.10.1/dist/html2pdf.bundle.min.js'
      ).then(() => global.html2pdf);
    }
    return html2PdfPromise;
  }

  function ensureQrLib() {
    if (global.qrcode) return Promise.resolve(global.qrcode);
    if (!qrLibPromise) {
      qrLibPromise = loadExternalScript(
        'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js'
      ).then(() => global.qrcode).catch(() => null);
    }
    return qrLibPromise;
  }

  function buildQrSvgMarkup(urlText) {
    try {
      if (typeof global.qrcode === 'function') {
        const qr = global.qrcode(0, 'M');
        qr.addData(urlText);
        qr.make();
        return qr.createSvgTag({ cellSize: 2, margin: 1, scalable: true });
      }
    } catch (e) {}
    return `
      <svg viewBox="0 0 44 44" width="44" height="44">
        <rect width="44" height="44" fill="#ffffff" stroke="#06449e" stroke-width="1.5" rx="4"/>
        <text x="22" y="19" text-anchor="middle" font-size="7" font-weight="800" fill="#06449e">EEEGPT</text>
        <text x="22" y="29" text-anchor="middle" font-size="6" font-weight="700" fill="#059669">PWA APP</text>
      </svg>
    `;
  }

  function showGuideToast(msg) {
    let toast = document.getElementById('mrGuideToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'mrGuideToast';
      toast.className = 'mr-guide-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast.__timer);
    toast.__timer = setTimeout(() => toast.classList.remove('show'), 3600);
  }

  function getFormattedDate() {
    return new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  function buildPageChrome(pageNo, totalPages, qrSvg, dateStr) {
    const header = `
      <div class="mr-pdf-header">
        <div class="mr-pdf-head-l">
          <img src="assets/icon.webp" alt="EEEGPT">
          <div>
            <strong>EEEGPT — Motor Rewinding Official User Guide</strong>
            <small>Professional Electrical Engineering Platform • Bangla &amp; English Visual Manual</small>
          </div>
        </div>
        <div class="mr-pdf-head-r">
          <strong>Ref: EEEGPT-MR-GUIDE-V1</strong>
          <small>Date: ${dateStr} • Public Edition</small>
        </div>
      </div>
    `;

    const watermark = `
      <div class="mr-pdf-watermark" aria-hidden="true">
        <img src="assets/android-icon.webp" alt="EEEGPT Watermark">
        <span>EEEGPT</span>
      </div>
    `;

    const footer = `
      <div class="mr-pdf-footer">
        <div class="mr-pdf-install-col">
          <strong>📱 Install EEEGPT Android App (Works Offline):</strong>
          <span>1) ব্রাউজারে ওপেন করুন: <b>https://eeegpt.vercel.app/</b> &nbsp; 2) Menu (⋮) → <b>Install App / Add to Home Screen</b> &nbsp; 3) Home Screen থেকে ইন্টারনেট ছাড়াই (Offline) ক্যালকুলেটর চালান।</span>
        </div>
        <div class="mr-pdf-qr-box" title="Scan to open EEEGPT">
          ${qrSvg}
        </div>
        <div class="mr-pdf-page-col">
          <strong>EEEGPT</strong>
          <small>Page ${pageNo} of ${totalPages}</small>
        </div>
      </div>
    `;

    return { header, watermark, footer };
  }

  function buildSvgNameplate() {
    return `
      <svg viewBox="0 0 360 150" class="mr-diag-svg">
        <rect x="8" y="8" width="344" height="134" rx="8" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
        <rect x="8" y="8" width="344" height="24" rx="6" fill="#06449e"/>
        <text x="180" y="24" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="800">3-PHASE INDUCTION MOTOR NAMEPLATE (EXAMPLE)</text>
        <text x="22" y="50" font-size="10.5" font-weight="700" fill="#0f172a">POWER: 5.5 kW / 7.5 HP</text>
        <text x="200" y="50" font-size="10.5" font-weight="700" fill="#0f172a">VOLTS: 400V Δ / 690V Y</text>
        <text x="22" y="72" font-size="10.5" font-weight="700" fill="#0f172a">AMPS: 11.2 A / 6.5 A</text>
        <text x="200" y="72" font-size="10.5" font-weight="700" fill="#0f172a">SPEED: 1440 RPM (4-Pole)</text>
        <text x="22" y="94" font-size="10.5" font-weight="700" fill="#0f172a">FREQ: 50 Hz • PH: 3~</text>
        <text x="200" y="94" font-size="10.5" font-weight="700" fill="#0f172a">COS φ: 0.85 • INS: Class F</text>
        <circle cx="155" cy="46" r="7" fill="#dc2626"/><text x="155" y="49" text-anchor="middle" fill="#fff" font-size="8" font-weight="800">1</text>
        <circle cx="336" cy="46" r="7" fill="#dc2626"/><text x="336" y="49" text-anchor="middle" fill="#fff" font-size="8" font-weight="800">2</text>
        <circle cx="155" cy="68" r="7" fill="#dc2626"/><text x="155" y="71" text-anchor="middle" fill="#fff" font-size="8" font-weight="800">3</text>
        <circle cx="336" cy="68" r="7" fill="#dc2626"/><text x="336" y="71" text-anchor="middle" fill="#fff" font-size="8" font-weight="800">4</text>
        <rect x="20" y="108" width="320" height="24" rx="4" fill="#ecfdf5" stroke="#059669"/>
        <text x="180" y="124" text-anchor="middle" font-size="9.5" font-weight="700" fill="#065f46">① HP/kW   ② Voltage &amp; Δ/Y   ③ Ampere (FLC)   ④ RPM (Pole নির্ণয়)</text>
      </svg>
    `;
  }

  function buildSvgStatorMeasurement() {
    return `
      <svg viewBox="0 0 360 155" class="mr-diag-svg">
        <!-- Left: Stator Bore & Slots -->
        <circle cx="82" cy="78" r="62" fill="#e2e8f0" stroke="#334155" stroke-width="2"/>
        <circle cx="82" cy="78" r="36" fill="#ffffff" stroke="#06449e" stroke-width="2"/>
        <!-- Sample Slots -->
        <g stroke="#0f172a" stroke-width="2">
          <line x1="82" y1="42" x2="82" y2="30"/><line x1="82" y1="114" x2="82" y2="126"/>
          <line x1="46" y1="78" x2="34" y2="78"/><line x1="118" y1="78" x2="130" y2="78"/>
          <line x1="56" y1="52" x2="48" y2="44"/><line x1="108" y1="104" x2="116" y2="112"/>
          <line x1="108" y1="52" x2="116" y2="44"/><line x1="56" y1="104" x2="48" y2="112"/>
        </g>
        <!-- Bore ID Arrow -->
        <line x1="48" y1="78" x2="116" y2="78" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="3,2"/>
        <text x="82" y="74" text-anchor="middle" font-size="9" font-weight="800" fill="#dc2626">ID (D)</text>
        <text x="82" y="150" text-anchor="middle" font-size="9" font-weight="700" fill="#0f172a">Stator Bore (D) &amp; Slots (Z)</text>

        <!-- Right: Core Length L & Slot Depth -->
        <rect x="180" y="28" width="140" height="84" rx="4" fill="#cbd5e1" stroke="#334155" stroke-width="2"/>
        <rect x="180" y="48" width="140" height="44" fill="#f8fafc" stroke="#64748b" stroke-width="1.2"/>
        <line x1="180" y1="126" x2="320" y2="126" stroke="#dc2626" stroke-width="2"/>
        <polygon points="180,126 186,123 186,129" fill="#dc2626"/>
        <polygon points="320,126 314,123 314,129" fill="#dc2626"/>
        <text x="250" y="140" text-anchor="middle" font-size="9.5" font-weight="800" fill="#dc2626">Core Stack Length (L mm)</text>
        <text x="250" y="74" text-anchor="middle" font-size="9.5" font-weight="700" fill="#06449e">Stator Core (Laminated)</text>
      </svg>
    `;
  }

  function buildSvgCoilPitch() {
    return `
      <svg viewBox="0 0 360 135" class="mr-diag-svg">
        <!-- Slots 1 to 10 -->
        ${Array.from({ length: 10 }, (_, i) => {
          const x = 26 + i * 33;
          return `
            <rect x="${x}" y="52" width="16" height="32" rx="3" fill="#e2e8f0" stroke="#334155" stroke-width="1.5"/>
            <text x="${x + 8}" y="98" text-anchor="middle" font-size="9" font-weight="800" fill="#0f172a">${i + 1}</text>
          `;
        }).join('')}
        <!-- Coil Pitch 1 to 8 -->
        <path d="M 34 52 C 34 14, 265 14, 265 52" fill="none" stroke="#dc2626" stroke-width="3"/>
        <path d="M 34 84 L 34 114 M 265 84 L 265 114" stroke="#059669" stroke-width="2.5"/>
        <text x="150" y="20" text-anchor="middle" font-size="10" font-weight="800" fill="#dc2626">Coil Pitch = 1 - 8 (Slot 1 থেকে 8)</text>
        <text x="34" y="126" text-anchor="middle" font-size="9" font-weight="800" fill="#059669">Start</text>
        <text x="265" y="126" text-anchor="middle" font-size="9" font-weight="800" fill="#059669">Finish</text>
      </svg>
    `;
  }

  function buildSvgWireGauge() {
    return `
      <svg viewBox="0 0 360 125" class="mr-diag-svg">
        <!-- SWG Wheel -->
        <circle cx="72" cy="62" r="48" fill="#f1f5f9" stroke="#334155" stroke-width="2"/>
        <circle cx="72" cy="62" r="14" fill="#ffffff" stroke="#64748b" stroke-width="1.5"/>
        <rect x="69" y="14" width="6" height="16" fill="#0f172a"/>
        <rect x="104" y="59" width="16" height="6" fill="#0f172a"/>
        <rect x="69" y="94" width="6" height="16" fill="#0f172a"/>
        <rect x="24" y="59" width="16" height="6" fill="#0f172a"/>
        <text x="72" y="121" text-anchor="middle" font-size="9" font-weight="800" fill="#0f172a">SWG Gauge Plate</text>

        <!-- Micrometer / Wire Dia Info -->
        <rect x="155" y="18" width="192" height="88" rx="8" fill="#eff6ff" stroke="#3b82f6" stroke-width="1.5"/>
        <text x="251" y="38" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1e40af">WIRE GAUGE (SWG / mm)</text>
        <text x="167" y="56" font-size="9.5" fill="#1e293b">• Enamel ছুলে Bare Copper মাপুন।</text>
        <text x="167" y="72" font-size="9.5" fill="#1e293b">• একাধিক তার একসাথে থাকলে</text>
        <text x="174" y="85" font-size="9.5" font-weight="700" fill="#059669">  Parallel Wire (e.g. 2 × 21 SWG) লিখুন।</text>
        <text x="167" y="99" font-size="9" fill="#475569">• Paper: Class F / Nomex / Mylar</text>
      </svg>
    `;
  }

  function buildGuideHtml() {
    const dateStr = getFormattedDate();
    const qrSvg = buildQrSvgMarkup('https://eeegpt.vercel.app/');
    const totalPages = 4;

    const p1 = buildPageChrome(1, totalPages, qrSvg, dateStr);
    const p2 = buildPageChrome(2, totalPages, qrSvg, dateStr);
    const p3 = buildPageChrome(3, totalPages, qrSvg, dateStr);
    const p4 = buildPageChrome(4, totalPages, qrSvg, dateStr);

    return `
      <div class="mr-guide-pages">

        <!-- PAGE 1: OVERVIEW & WORKFLOW -->
        <div class="mr-pdf-page">
          ${p1.watermark}
          ${p1.header}
          <div class="mr-pdf-body">
            <div class="mr-pdf-title-box">
              <h1>EEEGPT Motor Rewinding Tool — ব্যবহার বিধি ও গাইড</h1>
              <p>পুরোনো Winding থাকুক বা না থাকুক, সঠিক তথ্য দিয়ে পেশাদার Motor Rewinding Design তৈরি করার সম্পূর্ণ নির্দেশিকা।</p>
            </div>

            <div class="mr-pdf-sec">
              <h3>১. সাপোর্টেড মোটর ও ইঞ্জিনিয়ারিং আউটপুট</h3>
              <table class="mr-pdf-table">
                <thead>
                  <tr><th>Motor Category</th><th>টুল থেকে যা যা পাবেন</th></tr>
                </thead>
                <tbody>
                  <tr><td><b>1-Phase Motors</b></td><td>Capacitor Run, Capacitor Start, Dual Capacitor, Submersible Pump ও Ceiling/Table Fan ডিজাইন।</td></tr>
                  <tr><td><b>3-Phase Induction</b></td><td>Single/Double Layer, Star (Y) / Delta (Δ), Short-Pitch Factor (Kp, Kd), 6-Terminal Lead ও Line-to-Line Ω।</td></tr>
                  <tr><td><b>Engineering Output</b></td><td>Coil Pitch, Turns/Coil, SWG ও Parallel Wire, Copper Length/Weight (kg), Capacitor ও A4 PDF Report।</td></tr>
                </tbody>
              </table>
            </div>

            <div class="mr-pdf-sec">
              <h3>২. তিনটি Input Method-এ ডিজাইন করার নিয়ম</h3>
              <ul class="mr-pdf-list">
                <li><b>Method A — Nameplate Based:</b> মোটরের গায়ে থাকা প্লেট থেকে HP/kW, Voltage, Ampere, RPM, Hz, Phase ও Connection (Star/Delta) দিয়ে হিসাব করুন।</li>
                <li><b>Method B — Old Winding Based:</b> পুরোনো কয়েল কাটার সময় প্রাপ্ত Slot, Pole, Coil Pitch, Turns, Wire Gauge (SWG), Parallel Wire ও Connection বসিয়ে যাচাই/রিওয়াইন্ড করুন।</li>
                <li><b>Method C — New Winding Design (কয়েল না থাকলে):</b> মোটরের ভেতরে কোনো তার না থাকলে Stator Bore ID (D), Core Length (L), Slot সংখ্যা ও Slot মাপ দিয়ে একদম নতুন Engineering Design তৈরি করুন।</li>
              </ul>
            </div>

            <div class="mr-pdf-sec">
              <h3>৩. ধাপে ধাপে ডিজাইন ও PDF রিপোর্ট তৈরির নিয়ম</h3>
              <ol class="mr-pdf-list">
                <li>EEEGPT অ্যাপে <b>Electrical → Motor Rewinding Design</b> ওপেন করে <b>Google Sign In</b> সম্পন্ন করুন।</li>
                <li>মোটরের ধরন (1-Phase / 3-Phase / Submersible / Fan) এবং উপযুক্ত Input Method (A, B অথবা C) নির্বাচন করুন।</li>
                <li>প্রতিটি ঘরের পাশে থাকা <b>(? ছবি)</b> বাটনে ক্লিক করে মাপ নেওয়ার নিয়ম দেখে সঠিক সংখ্যা বসান।</li>
                <li><b>Validate &amp; Prepare Design</b> চাপলে রেজাল্ট পাওয়া যাবে এবং সেখান থেকে <b>Download Design PDF</b> দিয়ে প্রিন্ট/সেভ করতে পারবেন।</li>
              </ol>
            </div>
          </div>
          ${p1.footer}
        </div>

        <!-- PAGE 2: NAMEPLATE & STATOR MEASUREMENT -->
        <div class="mr-pdf-page">
          ${p2.watermark}
          ${p2.header}
          <div class="mr-pdf-body">
            <div class="mr-pdf-sec">
              <h3>৪. Nameplate থেকে তথ্য সংগ্রহ করার নিয়ম (Method A)</h3>
              ${buildSvgNameplate()}
              <ul class="mr-pdf-list">
                <li><b>① HP / kW:</b> মোটরের আসল ক্ষমতা (১ HP = ০.৭৪৬ kW)। এটি দিয়ে কয়েলের কারেন্ট ও তারের মোটা-চিকন নির্ধারিত হয়।</li>
                <li><b>② Voltage &amp; Connection:</b> 220/230V হলে Single Phase; 400/415V (Δ/Y) হলে Three Phase। ডেল্টা না স্টার তা দেখে নিন।</li>
                <li><b>③ Ampere (FLC):</b> ফুল-লোড কারেন্ট। তারের কারেন্ট ডেনসিটি (A/mm²) যাচাই করতে এটি অত্যন্ত জরুরি।</li>
                <li><b>④ RPM &amp; Frequency (50 Hz):</b> ~2880 RPM = 2-Pole, ~1440 RPM = 4-Pole, ~960 RPM = 6-Pole, ~720 RPM = 8-Pole।</li>
              </ul>
            </div>

            <div class="mr-pdf-sec">
              <h3>৫. Stator Slot ও Core Measurement নেওয়ার নিয়ম (Method C)</h3>
              ${buildSvgStatorMeasurement()}
              <ul class="mr-pdf-list">
                <li><b>Stator Slot সংখ্যা (Z):</b> স্টেটরের ভেতরের খাঁজ (Slot) গুলো গুনে লিখুন (যেমন: ২৪, ৩৬, ৪৮ বা ৭২ স্লট)।</li>
                <li><b>Stator Bore ID (D):</b> ভার্নিয়ার ক্যালিপার্স বা স্কেল দিয়ে স্টেটরের ভেতরের ফাঁকা গোল ব্যাস (mm-এ) মাপুন।</li>
                <li><b>Core Stack Length (L):</b> লোহার কোর প্যাকেটের এক প্রান্ত থেকে অন্য প্রান্ত পর্যন্ত দৈর্ঘ্য (mm-এ) মাপুন (কয়েলের বাড়তি অংশ বাদ দিয়ে)।</li>
                <li><b>Rotor Outer Diameter (OD):</b> রোটরের বাইরের ব্যাস মাপুন এবং কোনো ঘষা বা বিয়ারিং লুজ আছে কি না পরীক্ষা করুন।</li>
              </ul>
            </div>
          </div>
          ${p2.footer}
        </div>

        <!-- PAGE 3: COIL PITCH, TURNS & WIRE GAUGE -->
        <div class="mr-pdf-page">
          ${p3.watermark}
          ${p3.header}
          <div class="mr-pdf-body">
            <div class="mr-pdf-sec">
              <h3>৬. Coil Turn, Coil Pitch ও Connection বোঝার নিয়ম (Method B)</h3>
              ${buildSvgCoilPitch()}
              <ul class="mr-pdf-list">
                <li><b>Coil Pitch (কয়েল পিচ):</b> একটি কয়েলের বাম পাশ যে স্লটে (Slot 1) বসে, তার ডান পাশ কত নম্বর স্লটে (যেমন Slot 8 বা 10) বসেছে সেটাই Pitch (যেমন: <b>1–8</b> বা <b>1–10–12</b>)।</li>
                <li><b>Turns per Coil (প্যাঁচ সংখ্যা):</b> পুরোনো কয়েল কেটে তারের সংখ্যা গুনুন। যদি Parallel ২টা তার একসাথে বাঁধা থাকে, তবে মোট তারকে ২ দিয়ে ভাগ করলে আসল Turns পাওয়া যাবে।</li>
                <li><b>Main ও Auxiliary Winding (Single Phase):</b> মোটা তার ও বেশি জায়গার কয়েল হলো <b>Running (Main)</b>, আর চিকন তারের কয়েল হলো <b>Starting (Auxiliary)</b>।</li>
                <li><b>Start &amp; Finish (3-Phase):</b> প্রতিটি ফেজের ৩টি কয়েল গ্রুপ কীভাবে Series বা Parallel-এ জোড়া দেওয়া আছে (Star বা Delta) তা নোট করুন।</li>
              </ul>
            </div>

            <div class="mr-pdf-sec">
              <h3>৭. Wire Gauge (SWG / mm) সঠিকভাবে মাপার নিয়ম</h3>
              ${buildSvgWireGauge()}
              <ul class="mr-pdf-list">
                <li>তারের ওপরের ইনসুলেশন (Varnish/Enamel) লাইটার বা শিরিশ কাগজ দিয়ে হালকাভাবে পরিষ্কার করে <b>Bare Copper</b> মাপুন।</li>
                <li>মাইক্রোমিটারে <b>mm</b> অথবা Standard Wire Gauge (SWG) প্লেটে কোন খাঁজে সহজে ঢোকে তা দেখুন (যেমন: 20 SWG ≈ 0.914 mm)।</li>
                <li>একসাথে ২ বা ৩ তার প্যারালাল থাকলে মোট Cross-Section Area বাড়ে এবং বেন্ডিং সহজ হয়।</li>
              </ul>
            </div>
          </div>
          ${p3.footer}
        </div>

        <!-- PAGE 4: RESULT & TESTING -->
        <div class="mr-pdf-page is-last">
          ${p4.watermark}
          ${p4.header}
          <div class="mr-pdf-body">
            <div class="mr-pdf-sec">
              <h3>৮. Calculation Result বোঝার নিয়ম</h3>
              <ul class="mr-pdf-list">
                <li><b>Poles &amp; Coil Group:</b> মোট কয়টি কয়েল সেট তৈরি হবে এবং প্রতি গ্রুপে কয়টি কয়েল থাকবে।</li>
                <li><b>Coil Pitch &amp; Turns/Coil:</b> ফর্মায় কত সাইজে ও কত প্যাঁচে কয়েল তৈরি করতে হবে।</li>
                <li><b>Wire Size (SWG) &amp; Parallel Wire:</b> কত নম্বর তামার তার এবং কয় প্যারালাল ব্যবহার করতে হবে।</li>
                <li><b>Slot-wise Diagram &amp; Start/Finish:</b> কোন স্লটে কোন ফেজ (R/Y/B বা Main/Aux) বসবে এবং কীভাবে U1-V1-W1 সংযোগ হবে।</li>
                <li><b>Capacitor Spec (1-Phase):</b> Starting ও Running ক্যাপাসিটরের মান (µF ও ভোল্টেজ)।</li>
                <li><b>Approx. Copper Length &amp; Weight + Resistance:</b> আনুমানিক কত কেজি/মিটার তামার তার লাগবে এবং ওহম (Ω) মান কত হওয়া উচিত।</li>
              </ul>
            </div>

            <div class="mr-pdf-sec">
              <h3>৯. Rewinding শেষে Mandatory Testing নির্দেশনা</h3>
              <table class="mr-pdf-table">
                <thead>
                  <tr><th>Test Name</th><th>কীভাবে পরীক্ষা করবেন ও Pass Limit</th></tr>
                </thead>
                <tbody>
                  <tr><td><b>1. Winding Continuity &amp; Balance</b></td><td>মাল্টিমিটারে ৩ ফেজের রেজিস্ট্যান্স মাপুন—সব ফেজ সমান (±২% এর মধ্যে) হতে হবে।</td></tr>
                  <tr><td><b>2. Insulation Resistance (Megger)</b></td><td>500V DC মেগার দিয়ে Winding বনাম Body পরীক্ষা করুন। মান অবশ্যই <b>≥ 5 MΩ</b> (নতুন রিওয়াইন্ডিংয়ে ≥ 50 MΩ উত্তম) হতে হবে।</td></tr>
                  <tr><td><b>3. High-Potential / Varnish Bake</b></td><td>ইনসুলেশন পেপার (Slot Liner + Wedge) বসিয়ে ওভেন বা হিট-ল্যাম্পে ভালোভাবে Varnish শুকিয়ে নিন।</td></tr>
                  <tr><td><b>4. No-Load Trial Run</b></td><td>লোড ছাড়া চালিয়ে Clamp Meter দিয়ে ৩ ফেজের কারেন্ট মাপুন (সাধারণত FLC-এর ৩০%–৪৫%) এবং তাপমাত্রা/ভাইব্রেশন দেখুন।</td></tr>
                </tbody>
              </table>
            </div>

            <div class="mr-pdf-sec" style="background:#f0fdf4; border:1px solid #a7f3d0; border-radius:8px; padding:10px;">
              <h3 style="margin-top:0; color:#065f46;">⚠️ গুরুত্বপূর্ণ সেফটি ও ইঞ্জিনিয়ারিং সতর্কতা</h3>
              <p style="margin:0; font-size:11px; line-height:1.5; color:#065f46;">
                রিওয়াইন্ডিংয়ের আগে সবসময় Core-এর ল্যামিনেশন শর্ট (Hot Spot) এবং বিয়ারিং সিট পরীক্ষা করুন। কেবলমাত্র পর্যাপ্ত ও সঠিক ইনপুট দিলেই নির্ভরযোগ্য ডিজাইন পাওয়া যাবে।
              </p>
            </div>
          </div>
          ${p4.footer}
        </div>

      </div>
    `;
  }

  function ensureGuideHost() {
    let host = document.getElementById('mrGuidePrintHost');
    if (!host) {
      host = document.createElement('div');
      host.id = 'mrGuidePrintHost';
      host.className = 'mr-guide-print-host';
      document.body.appendChild(host);
    }
    return host;
  }

  async function openRewindingGuideModal() {
    await ensureQrLib();
    let modal = document.getElementById('mrGuideModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'mrGuideModal';
      modal.className = 'plcg-modal-backdrop';
      modal.onclick = (e) => { if (e.target === modal) closeRewindingGuideModal(); };
      modal.innerHTML = `
        <div class="plcg-modal-box">
          <div class="plcg-modal-head">
            <div>
              <h3>📘 Motor Rewinding User Guide</h3>
              <small>Public Visual Manual • Branded A4 PDF Ready</small>
            </div>
            <div class="plcg-head-btns">
              <button type="button" class="plcg-pdf-btn" onclick="downloadRewindingGuidePdf({ auto: false })">📥 Download PDF</button>
              <button type="button" class="plcg-pdf-btn" style="background:#0f172a;" onclick="printRewindingGuidePdf()">🖨️ Print</button>
              <button type="button" class="plcg-close-btn" onclick="closeRewindingGuideModal()">×</button>
            </div>
          </div>
          <div id="mrGuideModalBody" class="plcg-modal-body"></div>
        </div>
      `;
      document.body.appendChild(modal);
    }
    const body = document.getElementById('mrGuideModalBody');
    if (body) body.innerHTML = buildGuideHtml();
    modal.classList.add('open');
  }

  function closeRewindingGuideModal() {
    const modal = document.getElementById('mrGuideModal');
    if (modal) modal.classList.remove('open');
  }

  function printRewindingGuidePdf() {
    const host = ensureGuideHost();
    host.innerHTML = buildGuideHtml();
    document.body.classList.add('printing-mr-guide');
    setTimeout(() => {
      global.print();
      setTimeout(() => document.body.classList.remove('printing-mr-guide'), 600);
    }, 120);
  }

  async function downloadRewindingGuidePdf(opts = {}) {
    const isAuto = Boolean(opts.auto);
    showGuideToast('📥 Preparing Motor Rewinding User Guide PDF...');

    try {
      await ensureQrLib();
      const html2pdf = await ensureHtml2Pdf();
      const host = ensureGuideHost();
      host.innerHTML = buildGuideHtml();
      host.classList.add('is-rendering-pdf');

      const target = host.querySelector('.mr-guide-pages');
      const opt = {
        margin: 0,
        filename: 'EEEGPT_Motor_Rewinding_User_Guide.pdf',
        image: { type: 'jpeg', quality: 0.96 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['css', 'legacy'], after: '.mr-pdf-page:not(.is-last)' }
      };

      await html2pdf().set(opt).from(target).save();
      host.classList.remove('is-rendering-pdf');
      showGuideToast('✅ User Guide PDF downloaded!');
    } catch (err) {
      const host = document.getElementById('mrGuidePrintHost');
      if (host) host.classList.remove('is-rendering-pdf');
      if (!isAuto) {
        await openRewindingGuideModal();
        printRewindingGuidePdf();
      } else {
        showGuideToast('ℹ️ Offline mode: Tap "Preview Guide" or "Download PDF" to save.');
      }
    }
  }

  // Auto PDF download disabled: user can download User Guide PDF manually when needed
  global.triggerPublicRewindingGuideOnOpen = function () {};

  global.__mrPdfHelpers = {
    ensureHtml2Pdf,
    ensureQrLib,
    buildQrSvgMarkup,
    showGuideToast,
    getFormattedDate
  };

  global.openRewindingGuideModal = openRewindingGuideModal;
  global.closeRewindingGuideModal = closeRewindingGuideModal;
  global.printRewindingGuidePdf = printRewindingGuidePdf;
  global.downloadRewindingGuidePdf = downloadRewindingGuidePdf;
})(window);