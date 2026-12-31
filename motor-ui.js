/* =========================================================
   EEEGPT — MOTOR REWINDING VISUAL INPUT UI (STAGE 03)
   Method A (Nameplate) • Method B (Old Winding) • Method C (New Design)
   Visual SVG Diagrams + Bangla Technician Guide (Zero Formula Exposure)
========================================================= */

(function (global) {
  'use strict';

  const MOTOR_TYPES = [
    { id: '1ph_cap_run',       label: '1-Phase Capacitor Run (পাম্প / সাধারণ মোটর)', phase: '1' },
    { id: '1ph_cap_start',     label: '1-Phase Capacitor Start (ক্লাচ / হেভি স্টার্টিং)', phase: '1' },
    { id: '1ph_cap_start_run', label: '1-Phase Dual Capacitor (Start + Run)', phase: '1' },
    { id: '3ph_induction',     label: '3-Phase Induction Motor (ইন্ডাস্ট্রিয়াল মোটর)', phase: '3' },
    { id: 'submersible',       label: 'Submersible Motor (সাবমার্সিবল পাম্প)', phase: '1' },
    { id: 'fan_motor',         label: 'Ceiling / Table Fan (সিলিং / টেবিল ফ্যান)', phase: '1' },
    { id: 'dahlander_2speed',  label: 'Special: 2-Speed Dahlander Motor (Δ / YY)', phase: '3' },
    { id: '1ph_split_phase',   label: 'Special: 1-Ph Split-Phase (No Capacitor)', phase: '1' }
  ];

  const FIELD_VISUAL_HELP = {
    power: {
      title: '① Motor Power (HP বা kW)',
      bn: 'মোটরের নেমপ্লেটে লেখা ক্ষমতা দিন। যদি শুধু kW থাকে তবে Unit থেকে kW সিলেক্ট করুন। (১ HP ≈ ০.৭৪৬ kW)',
      ex: 'উদাহরণ: 1 HP, 2 HP, 5.5 kW',
      diagram: 'nameplate'
    },
    voltage: {
      title: '② Supply Voltage (ভোল্টেজ)',
      bn: 'বাসাবাড়ির সিঙ্গেল ফেজ হলে 220V বা 230V, আর ইন্ডাস্ট্রিয়াল ৩-ফেজ হলে 400V বা 415V দিন।',
      ex: 'উদাহরণ: 230 V (1-Ph) | 400 V (3-Ph)',
      diagram: 'nameplate'
    },
    current: {
      title: '③ Full Load Ampere (কারেন্ট)',
      bn: 'নেমপ্লেটে লেখা মোটরের ফুল-লোড অ্যাম্পিয়ার (FLA)। পুরোনো কয়েল না থাকলে এটি আনুমানিক দিন বা খালি রাখুন।',
      ex: 'উদাহরণ: 4.5 A (1-Ph 1HP) | 11.2 A (3-Ph 5.5kW)',
      diagram: 'nameplate'
    },
    rpm: {
      title: '④ Speed (RPM) ও Pole সংখ্যা',
      bn: '50 Hz লাইনে: ~2880 RPM = 2-Pole, ~1440 RPM = 4-Pole, ~960 RPM = 6-Pole, ~720 RPM = 8-Pole। ফ্যানে সাধারণত 12–16 Pole হয়।',
      ex: 'উদাহরণ: 1440 RPM (4-Pole)',
      diagram: 'nameplate'
    },
    slots: {
      title: '⑤ Total Stator Slots (Z — মোট খাঁজ সংখ্যা)',
      bn: 'স্টেটরের ভেতরের গোল অংশে কয়টি লোহার খাঁজ (Slot) আছে তা আঙুল বা মার্কার দিয়ে গুনে লিখুন।',
      ex: 'উদাহরণ: 24, 36, 48 বা ফ্যানে 28 (14+14)',
      diagram: 'stator'
    },
    boreId: {
      title: '⑥ Stator Bore ID (D — ভেতরের ব্যাস)',
      bn: 'ভার্নিয়ার ক্যালিপার্স বা স্কেল দিয়ে স্টেটরের ভেতরের ফাঁকা গোল অংশের এক মাথা থেকে বিপরীত মাথা পর্যন্ত মাপ (mm-এ) নিন।',
      ex: 'উদাহরণ: 75 mm (1HP) | 125 mm (7.5HP)',
      diagram: 'stator'
    },
    coreLen: {
      title: '⑦ Core Stack Length (L — কোরের দৈর্ঘ্য)',
      bn: 'স্টেটরের শুধু লোহার কোর পাতের দৈর্ঘ্য (mm-এ) মাপুন। কয়েলের বাইরের বর্ধিত অংশ বা বডি বাদ দেবেন।',
      ex: 'উদাহরণ: 65 mm | 110 mm | 160 mm',
      diagram: 'stator'
    },
    slotDepth: {
      title: '⑧ Slot Depth (Hs — খাঁজের গভীরতা)',
      bn: 'স্টেটরের একটি খাঁজের মুখ (দাঁতের আগা) থেকে ভেতরের তলা পর্যন্ত গভীরতা mm-এ মাপুন।',
      ex: 'উদাহরণ: 12 mm – 24 mm',
      diagram: 'stator'
    },
    slotWidth: {
      title: '⑨ Slot Width (Ws — খাঁজের প্রস্থ)',
      bn: 'খাঁজের ভেতরের মাঝখানের চওড়া মাপ mm-এ দিন (ইনসুলেশন পেপারের জায়গা বোঝার জন্য)।',
      ex: 'উদাহরণ: 5.5 mm – 9.5 mm',
      diagram: 'stator'
    },
    toothWidth: {
      title: '⑩ Tooth Width (Wt — দাঁতের চওড়া)',
      bn: 'দুটি খাঁজের মাঝখানের লোহার দাঁতের (Tooth) প্রস্থ mm-এ মাপুন। কোর স্যাচুরেশন এড়াতে এটি জরুরি।',
      ex: 'উদাহরণ: 4.5 mm – 8.0 mm',
      diagram: 'stator'
    },
    rotorOd: {
      title: '⑪ Rotor Outer Dia (OD — রোটরের ব্যাস)',
      bn: 'রোটরের বাইরের গোল অংশের মাপ mm-এ নিন। এটি সবসময় Stator Bore ID (D) থেকে ০.৫–২ mm ছোট হবে।',
      ex: 'উদাহরণ: D = 90 mm হলে Rotor OD ≈ 89.2 mm',
      diagram: 'stator'
    },
    pitch: {
      title: '⑫ Coil Pitch (কয়েল পিচ)',
      bn: 'একটি কয়েলের এক পাশ Slot 1-এ বসে অন্য পাশ যত নম্বর স্লটে বসে (যেমন ১ থেকে ৮ বা ১ থেকে ১০-১২)। একাধিক কয়েল থাকলে কমা দিয়ে লিখুন।',
      ex: 'উদাহরণ: 1-8 অথবা 1-8, 1-10, 1-12',
      diagram: 'pitch'
    },
    turns: {
      title: '⑬ Turns per Coil (প্রতি কয়েলে প্যাঁচ সংখ্যা)',
      bn: 'পুরোনো একটি কয়েল কেটে মোট তার গুনুন। যদি ২টা তার একসাথে বাঁধা (Parallel) থাকে তবে মোট তারকে ২ দিয়ে ভাগ করে Turns লিখুন।',
      ex: 'উদাহরণ: 45 Turns বা Multi-coil: 30, 45, 55',
      diagram: 'pitch'
    },
    wireGauge: {
      title: '⑭ Wire Gauge (SWG বা mm)',
      bn: 'তারের ইনসুলেশন পুড়িয়ে বা ঘষে তুলে Bare Copper মাপুন। SWG (যেমন 21 SWG) অথবা Micrometer দিয়ে mm (যেমন 0.813 mm) দিন।',
      ex: 'উদাহরণ: 20 SWG বা 0.91 mm',
      diagram: 'wire'
    }
  };

  let mrUiState = {
    motorType: '1ph_cap_run',
    method: 'A', // 'A' | 'B' | 'C'
    activeHelpKey: 'power',
    lastPayload: null
  };

  function getMotorMeta(id) {
    return MOTOR_TYPES.find(m => m.id === id) || MOTOR_TYPES[0];
  }

  function renderDiagramSvg(kind, activeHelpKey) {
    if (kind === 'stator') {
      const hlD = activeHelpKey === 'boreId' ? '#dc2626' : '#06449e';
      const hlL = activeHelpKey === 'coreLen' ? '#dc2626' : '#059669';
      const hlSlot = ['slots', 'slotDepth', 'slotWidth', 'toothWidth'].includes(activeHelpKey) ? '#dc2626' : '#334155';
      const hlRod = activeHelpKey === 'rotorOd' ? '#dc2626' : '#0284c7';

      return `
        <svg viewBox="0 0 420 220" class="mrui-svg">
          <!-- Stator Cross Section -->
          <circle cx="105" cy="105" r="82" fill="#e2e8f0" stroke="#334155" stroke-width="2"/>
          <circle cx="105" cy="105" r="50" fill="#ffffff" stroke="${hlD}" stroke-width="2.5"/>
          <g stroke="${hlSlot}" stroke-width="2.4">
            <line x1="105" y1="55" x2="105" y2="38"/><line x1="105" y1="155" x2="105" y2="172"/>
            <line x1="55" y1="105" x2="38" y2="105"/><line x1="155" y1="105" x2="172" y2="105"/>
            <line x1="70" y1="70" x2="58" y2="58"/><line x1="140" y1="140" x2="152" y2="152"/>
            <line x1="140" y1="70" x2="152" y2="58"/><line x1="70" y1="140" x2="58" y2="152"/>
          </g>
          <!-- Bore ID Arrow -->
          <line x1="57" y1="105" x2="153" y2="105" stroke="${hlD}" stroke-width="2" stroke-dasharray="4,2"/>
          <polygon points="57,105 64,101 64,109" fill="${hlD}"/>
          <polygon points="153,105 146,101 146,109" fill="${hlD}"/>
          <text x="105" y="99" text-anchor="middle" font-size="10.5" font-weight="800" fill="${hlD}">D (Bore ID)</text>

          <!-- Slot Detail Callout -->
          <rect x="97" y="34" width="16" height="22" fill="none" stroke="${hlSlot}" stroke-width="1.5" stroke-dasharray="2,1"/>
          <text x="105" y="19" text-anchor="middle" font-size="9.5" font-weight="800" fill="${hlSlot}">Slot (Hs / Ws / Wt)</text>
          <text x="105" y="206" text-anchor="middle" font-size="10" font-weight="800" fill="#0f172a">Stator Core &amp; Slots (Z)</text>

          <!-- Core Length + Rotor Side View -->
          <rect x="232" y="34" width="150" height="72" rx="4" fill="#cbd5e1" stroke="#334155" stroke-width="1.8"/>
          <rect x="232" y="52" width="150" height="36" fill="#f8fafc" stroke="#64748b" stroke-width="1.2"/>
          <line x1="232" y1="118" x2="382" y2="118" stroke="${hlL}" stroke-width="2.2"/>
          <polygon points="232,118 239,114 239,122" fill="${hlL}"/>
          <polygon points="382,118 375,114 375,122" fill="${hlL}"/>
          <text x="307" y="133" text-anchor="middle" font-size="10" font-weight="800" fill="${hlL}">L = Core Length (mm)</text>

          <!-- Rotor -->
          <rect x="250" y="152" width="114" height="34" rx="4" fill="#94a3b8" stroke="${hlRod}" stroke-width="2"/>
          <line x1="224" y1="169" x2="390" y2="169" stroke="#334155" stroke-width="3"/>
          <line x1="368" y1="152" x2="368" y2="186" stroke="${hlRod}" stroke-width="2"/>
          <text x="307" y="203" text-anchor="middle" font-size="10" font-weight="800" fill="${hlRod}">Rotor Outer Dia (OD)</text>
        </svg>
      `;
    }

    if (kind === 'pitch') {
      return `
        <svg viewBox="0 0 420 185" class="mrui-svg">
          <text x="210" y="18" text-anchor="middle" font-size="11" font-weight="800" fill="#06449e">COIL PITCH &amp; WINDING SPAN GUIDE (EXAMPLE: 1–8)</text>
          ${Array.from({ length: 10 }, (_, i) => {
            const x = 24 + i * 38;
            const isActive = i === 0 || i === 7;
            return `
              <rect x="${x}" y="70" width="22" height="44" rx="4" fill="${isActive ? '#fef2f2' : '#e2e8f0'}" stroke="${isActive ? '#dc2626' : '#334155'}" stroke-width="1.8"/>
              <text x="${x + 11}" y="129" text-anchor="middle" font-size="10" font-weight="800" fill="${isActive ? '#dc2626' : '#0f172a'}">${i + 1}</text>
            `;
          }).join('')}
          <path d="M 35 70 C 35 28, 301 28, 301 70" fill="none" stroke="#dc2626" stroke-width="3.5"/>
          <path d="M 35 114 L 35 148 M 301 114 L 301 148" stroke="#059669" stroke-width="2.5"/>
          <rect x="96" y="34" width="144" height="20" rx="5" fill="#fef2f2" stroke="#dc2626"/>
          <text x="168" y="48" text-anchor="middle" font-size="10" font-weight="800" fill="#b91c1c">Coil Pitch = 1 to 8</text>
          <text x="35" y="164" text-anchor="middle" font-size="10" font-weight="800" fill="#059669">Start Lead</text>
          <text x="301" y="164" text-anchor="middle" font-size="10" font-weight="800" fill="#059669">Finish Lead</text>
          <text x="210" y="179" text-anchor="middle" font-size="9.5" fill="#475569">যত নম্বর স্লটে ঢুকবে এবং যত নম্বরে বের হবে সেটাই Pitch</text>
        </svg>
      `;
    }

    if (kind === 'wire') {
      return `
        <svg viewBox="0 0 420 175" class="mrui-svg">
          <circle cx="95" cy="86" r="62" fill="#f1f5f9" stroke="#334155" stroke-width="2"/>
          <circle cx="95" cy="86" r="18" fill="#ffffff" stroke="#64748b" stroke-width="1.5"/>
          <rect x="91" y="24" width="8" height="22" fill="#0f172a"/>
          <rect x="135" y="82" width="22" height="8" fill="#0f172a"/>
          <rect x="91" y="126" width="8" height="22" fill="#0f172a"/>
          <rect x="33" y="82" width="22" height="8" fill="#0f172a"/>
          <text x="95" y="164" text-anchor="middle" font-size="10" font-weight="800" fill="#0f172a">SWG Gauge Plate</text>

          <rect x="182" y="22" width="224" height="128" rx="10" fill="#eff6ff" stroke="#3b82f6" stroke-width="1.6"/>
          <text x="294" y="44" text-anchor="middle" font-size="11" font-weight="800" fill="#1d4ed8">তারের গেজ মাপার সঠিক নিয়ম</text>
          <text x="194" y="66" font-size="10.5" fill="#0f172a">১. তারের Enamel ছুলে পরিষ্কার করুন।</text>
          <text x="194" y="86" font-size="10.5" fill="#0f172a">২. SWG প্লেট বা Micrometer-এ মাপুন।</text>
          <text x="194" y="106" font-size="10.5" font-weight="700" fill="#059669">৩. জোড়া তার থাকলে Parallel সংখ্যা দিন</text>
          <text x="204" y="122" font-size="10" fill="#065f46">(যেমন: ২টা তার একসাথে = Parallel 2)</text>
          <text x="194" y="140" font-size="9.5" fill="#475569">উদাঃ 20 SWG = 0.914 mm | 22 SWG = 0.711 mm</text>
        </svg>
      `;
    }

    // Default: Nameplate
    return `
      <svg viewBox="0 0 420 180" class="mrui-svg">
        <rect x="10" y="10" width="400" height="160" rx="10" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
        <rect x="10" y="10" width="400" height="28" rx="8" fill="#06449e"/>
        <text x="210" y="29" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="800">MOTOR NAMEPLATE READING GUIDE</text>

        <text x="24" y="62" font-size="11.5" font-weight="700" fill="#0f172a">① POWER: 2.2 kW / 3.0 HP</text>
        <text x="225" y="62" font-size="11.5" font-weight="700" fill="#0f172a">② VOLTS: 400V Δ / 230V</text>
        <text x="24" y="90" font-size="11.5" font-weight="700" fill="#0f172a">③ AMPS: 4.8 A / 9.8 A</text>
        <text x="225" y="90" font-size="11.5" font-weight="700" fill="#0f172a">④ SPEED: 1440 RPM (4P)</text>
        <text x="24" y="118" font-size="11" font-weight="600" fill="#334155">FREQ: 50 Hz • PHASE: 1~ / 3~</text>
        <text x="225" y="118" font-size="11" font-weight="600" fill="#334155">INS: Class F • CONN: Δ / Y</text>

        <rect x="22" y="132" width="376" height="26" rx="6" fill="#ecfdf5" stroke="#10b981"/>
        <text x="210" y="149" text-anchor="middle" font-size="10.5" font-weight="700" fill="#065f46">যেকোনো ইনপুটের পাশে থাকা (? ছবি) বাটনে চাপলে বিস্তারিত গাইড দেখতে পাবেন</text>
      </svg>
    `;
  }

  function helpBtn(key) {
    return `<button type="button" class="mrui-help-btn" onclick="setMrFieldHelp('${key}')" title="ছবি ও নিয়ম দেখুন">? ছবি</button>`;
  }

  function renderVisualGuideSidebar() {
    const info = FIELD_VISUAL_HELP[mrUiState.activeHelpKey] || FIELD_VISUAL_HELP.power;
    return `
      <div class="mrui-guide-sticky">
        <div class="mrui-guide-head">
          <span>📐 VISUAL MEASUREMENT GUIDE</span>
          <div class="mrui-diag-tabs">
            <button type="button" class="${info.diagram === 'nameplate' ? 'active' : ''}" onclick="setMrFieldHelp('power')">Nameplate</button>
            <button type="button" class="${info.diagram === 'stator' ? 'active' : ''}" onclick="setMrFieldHelp('boreId')">Stator</button>
            <button type="button" class="${info.diagram === 'pitch' ? 'active' : ''}" onclick="setMrFieldHelp('pitch')">Pitch</button>
            <button type="button" class="${info.diagram === 'wire' ? 'active' : ''}" onclick="setMrFieldHelp('wireGauge')">Wire</button>
          </div>
        </div>
        <div class="mrui-svg-box">
          ${renderDiagramSvg(info.diagram, mrUiState.activeHelpKey)}
        </div>
        <div class="mrui-help-card">
          <h4>${info.title}</h4>
          <p>${info.bn}</p>
          <div class="mrui-help-ex">${info.ex}</div>
        </div>
      </div>
    `;
  }

  function renderMethodFieldsHtml() {
    const mType = mrUiState.motorType;
    const is1Ph = mType !== '3ph_induction' && mType !== 'dahlander_2speed';
    const isSub = mType === 'submersible';
    const isFan = mType === 'fan_motor';

    if (mrUiState.method === 'A') {
      return `
        <div class="mrui-sec-title">Method A — Nameplate Based Inputs (নেমপ্লেট দেখে তথ্য দিন)</div>
        <div class="mrui-grid">
          <div class="mrui-field">
            <div class="mrui-lbl-row">
              <label for="mrA_power">Power (ক্ষমতা) *</label>
              ${helpBtn('power')}
            </div>
            <div class="mrui-pair">
              <input id="mrA_power" type="number" min="0.01" step="any" placeholder="e.g. 1.5">
              <select id="mrA_powerUnit">
                <option value="hp" selected>HP</option>
                <option value="kw">kW</option>
                <option value="w">Watt (ফ্যান)</option>
              </select>
            </div>
            <small class="mrui-hint">উদাঃ 1 HP, 5.5 kW বা সিলিং ফ্যানে 75 W</small>
          </div>

          <div class="mrui-field">
            <div class="mrui-lbl-row">
              <label for="mrA_volt">Voltage (ভোল্টেজ V) *</label>
              ${helpBtn('voltage')}
            </div>
            <input id="mrA_volt" type="number" min="12" step="any" value="${is1Ph ? 230 : 400}">
            <small class="mrui-hint">1-Phase: 220/230V • 3-Phase: 400/415V</small>
          </div>

          <div class="mrui-field">
            <div class="mrui-lbl-row">
              <label for="mrA_amp">Nameplate Ampere (A)</label>
              ${helpBtn('current')}
            </div>
            <input id="mrA_amp" type="number" min="0" step="any" placeholder="e.g. 4.8">
            <small class="mrui-hint">নেমপ্লেটে লেখা ফুল-লোড কারেন্ট (ঐচ্ছিক)</small>
          </div>

          <div class="mrui-field">
            <div class="mrui-lbl-row">
              <label for="mrA_rpm">Speed (RPM) / Poles *</label>
              ${helpBtn('rpm')}
            </div>
            <div class="mrui-pair">
              <input id="mrA_rpm" type="number" min="100" step="any" value="${isFan ? 340 : 1440}">
              <select id="mrA_poles">
                <option value="2">2-Pole (~2880)</option>
                <option value="4" ${!isFan ? 'selected' : ''}>4-Pole (~1440)</option>
                <option value="6">6-Pole (~960)</option>
                <option value="8">8-Pole (~720)</option>
                <option value="12">12-Pole (Fan)</option>
                <option value="14" ${isFan ? 'selected' : ''}>14-Pole (Fan)</option>
                <option value="16">16-Pole (Fan)</option>
              </select>
            </div>
            <small class="mrui-hint">RPM অনুযায়ী Pole সিলেক্ট করুন</small>
          </div>

          <div class="mrui-field">
            <div class="mrui-lbl-row">
              <label for="mrA_freq">Frequency (Hz)</label>
            </div>
            <select id="mrA_freq">
              <option value="50" selected>50 Hz (Bangladesh Standard)</option>
              <option value="60">60 Hz</option>
            </select>
            <small class="mrui-hint">বাংলাদেশে স্ট্যান্ডার্ড ফ্রিকোয়েন্সি 50 Hz</small>
          </div>

          <div class="mrui-field">
            <div class="mrui-lbl-row">
              <label for="mrA_phase">Phase &amp; Connection</label>
            </div>
            <div class="mrui-pair">
              <select id="mrA_phase" onchange="onMrPhaseSync()">
                <option value="1" ${is1Ph ? 'selected' : ''}>1-Phase</option>
                <option value="3" ${!is1Ph ? 'selected' : ''}>3-Phase</option>
              </select>
              <select id="mrA_conn">
                ${is1Ph
                  ? '<option value="1ph_cap" selected>Main + Aux (Cap)</option>'
                  : '<option value="delta" selected>Delta (Δ)</option><option value="star">Star (Y)</option>'}
              </select>
            </div>
            <small class="mrui-hint">৩-ফেজে মোটরের কানেকশন Star না Delta</small>
          </div>

          <div class="mrui-field">
            <div class="mrui-lbl-row">
              <label for="mrA_slots">Stator Slots (Z — যদি জানা থাকে)</label>
              ${helpBtn('slots')}
            </div>
            <input id="mrA_slots" type="number" min="4" step="1" value="${isFan ? 28 : (is1Ph ? 24 : 36)}">
            <small class="mrui-hint">স্টেটরের মোট খাঁজ সংখ্যা (যেমন 24, 36, 48)</small>
          </div>

          <div class="mrui-field">
            <div class="mrui-lbl-row">
              <label for="mrA_insClass">Insulation &amp; Cooling</label>
            </div>
            <select id="mrA_insClass">
              <option value="F" selected>Class F (155°C — Standard Enamel)</option>
              <option value="B">Class B (130°C)</option>
              <option value="H">Class H (180°C — Heavy Duty)</option>
              ${isSub ? '<option value="PVC_SUB" selected>Submersible Water-Cooled (PVC/Poly)</option>' : ''}
            </select>
            <small class="mrui-hint">তারের এন্যামেল ও পেপার গ্রেড</small>
          </div>
        </div>
      `;
    }

    if (mrUiState.method === 'B') {
      return `
        <div class="mrui-sec-title">Method B — Old Winding Based Inputs (পুরোনো কয়েলের ডাটা দিন)</div>
        <div class="mrui-grid">
          <div class="mrui-field">
            <div class="mrui-lbl-row">
              <label for="mrB_slots">Total Stator Slots (Z) *</label>
              ${helpBtn('slots')}
            </div>
            <input id="mrB_slots" type="number" min="4" step="1" value="${isFan ? 28 : (is1Ph ? 24 : 36)}">
            <small class="mrui-hint">স্টেটরের ভেতরে মোট কয়টি খাঁজ (Slot) আছে</small>
          </div>

          <div class="mrui-field">
            <div class="mrui-lbl-row">
              <label for="mrB_poles">Motor Poles (পোল সংখ্যা) *</label>
              ${helpBtn('rpm')}
            </div>
            <select id="mrB_poles">
              <option value="2">2-Pole (~2880 RPM)</option>
              <option value="4" ${!isFan ? 'selected' : ''}>4-Pole (~1440 RPM)</option>
              <option value="6">6-Pole (~960 RPM)</option>
              <option value="8">8-Pole (~720 RPM)</option>
              <option value="12">12-Pole (Fan)</option>
              <option value="14" ${isFan ? 'selected' : ''}>14-Pole (Fan)</option>
              <option value="16">16-Pole (Fan)</option>
            </select>
            <small class="mrui-hint">পুরোনো কয়েলের গ্রুপ ও RPM দেখে পোল দিন</small>
          </div>

          <div class="mrui-field">
            <div class="mrui-lbl-row">
              <label for="mrB_pitch">Main / Stator Coil Pitch *</label>
              ${helpBtn('pitch')}
            </div>
            <input id="mrB_pitch" type="text" placeholder="e.g. 1-8 অথবা 1-6, 1-8, 1-10, 1-12">
            <small class="mrui-hint">কয়েলটি কোন স্লট থেকে কোন স্লটে বসেছিল</small>
          </div>

          <div class="mrui-field">
            <div class="mrui-lbl-row">
              <label for="mrB_turns">Turns per Coil (প্যাঁচ সংখ্যা) *</label>
              ${helpBtn('turns')}
            </div>
            <input id="mrB_turns" type="text" placeholder="e.g. 48 অথবা 25, 35, 45">
            <small class="mrui-hint">প্রতি কয়েলে তারের প্যাঁচ সংখ্যা</small>
          </div>

          <div class="mrui-field">
            <div class="mrui-lbl-row">
              <label for="mrB_gauge">Main Wire Gauge *</label>
              ${helpBtn('wireGauge')}
            </div>
            <div class="mrui-pair">
              <input id="mrB_gauge" type="number" min="0.1" step="any" placeholder="e.g. 21">
              <select id="mrB_gaugeUnit">
                <option value="swg" selected>SWG</option>
                <option value="mm">mm (Dia)</option>
              </select>
            </div>
            <small class="mrui-hint">SWG নম্বর অথবা মাইক্রোমিটারের mm দিন</small>
          </div>

          <div class="mrui-field">
            <div class="mrui-lbl-row">
              <label for="mrB_parallel">Parallel Wire (জোড়া তার)</label>
              ${helpBtn('wireGauge')}
            </div>
            <select id="mrB_parallel">
              <option value="1" selected>1 (Single Wire)</option>
              <option value="2">2 Parallel (Double)</option>
              <option value="3">3 Parallel</option>
              <option value="4">4 Parallel</option>
            </select>
            <small class="mrui-hint">একসাথে কয়টা তার ধরে কয়েল বাঁধা ছিল</small>
          </div>

          <div class="mrui-field">
            <div class="mrui-lbl-row">
              <label for="mrB_windingType">Winding Type (বাঁধাইয়ের ধরন)</label>
            </div>
            <select id="mrB_windingType">
              <option value="single_concentric" ${is1Ph ? 'selected' : ''}>Single Layer Concentric (কনসেন্ট্রিক)</option>
              <option value="single_chain">Single Layer Chain / Basket</option>
              <option value="double_lap" ${!is1Ph ? 'selected' : ''}>Double Layer Lap (ডাবল লেয়ার)</option>
              <option value="fan_inner_outer">Fan Inner / Outer Winding</option>
            </select>
            <small class="mrui-hint">কয়েল বসানোর ধরন</small>
          </div>

          <div class="mrui-field">
            <div class="mrui-lbl-row">
              <label for="mrB_conn">Coil Group Connection</label>
            </div>
            <select id="mrB_conn">
              <option value="series_star" ${!is1Ph ? 'selected' : ''}>Series — Star (Y)</option>
              <option value="series_delta">Series — Delta (Δ)</option>
              <option value="parallel_star">Parallel — Star (2Y)</option>
              <option value="parallel_delta">Parallel — Delta (2Δ)</option>
              <option value="1ph_series" ${is1Ph ? 'selected' : ''}>1-Phase Series Group</option>
            </select>
            <small class="mrui-hint">গ্রুপের মাথাগুলো Series না Parallel-এ জোড়া</small>
          </div>

          ${is1Ph ? `
          <div class="mrui-field">
            <div class="mrui-lbl-row">
              <label for="mrB_auxTurns">Starting / Aux Turns &amp; Pitch</label>
              ${helpBtn('turns')}
            </div>
            <div class="mrui-pair">
              <input id="mrB_auxTurns" type="text" placeholder="Turns (e.g. 65)">
              <input id="mrB_auxPitch" type="text" placeholder="Pitch (e.g. 1-10)">
            </div>
            <small class="mrui-hint">1-Phase হলে Starting কয়েলের প্যাঁচ ও পিচ</small>
          </div>

          <div class="mrui-field">
            <div class="mrui-lbl-row">
              <label for="mrB_auxGauge">Starting Wire Gauge &amp; Cap (µF)</label>
              ${helpBtn('wireGauge')}
            </div>
            <div class="mrui-pair">
              <input id="mrB_auxGauge" type="number" min="0.1" step="any" placeholder="SWG (e.g. 24)">
              <input id="mrB_capUf" type="number" min="1" step="any" placeholder="Cap µF (e.g. 20)">
            </div>
            <small class="mrui-hint">Starting তারের SWG ও ক্যাপাসিটর মান</small>
          </div>
          ` : ''}
        </div>
      `;
    }

    // Method C — New Winding Design (No Old Coil)
    return `
      <div class="mrui-sec-title">Method C — New Winding Design (কয়েল না থাকলে স্টেটর/রোটরের মাপ দিন)</div>
      <div class="mrui-grid">
        <div class="mrui-field">
          <div class="mrui-lbl-row">
            <label for="mrC_boreId">Stator Bore ID (D — mm) *</label>
            ${helpBtn('boreId')}
          </div>
          <input id="mrC_boreId" type="number" min="15" step="any" placeholder="e.g. 85" oninput="updateMrAirGapPreview()">
          <small class="mrui-hint">স্টেটরের ভেতরের গোল ব্যাস (mm-এ)</small>
        </div>

        <div class="mrui-field">
          <div class="mrui-lbl-row">
            <label for="mrC_coreLen">Core Stack Length (L — mm) *</label>
            ${helpBtn('coreLen')}
          </div>
          <input id="mrC_coreLen" type="number" min="10" step="any" placeholder="e.g. 90">
          <small class="mrui-hint">লোহার কোর পাতের দৈর্ঘ্য (mm-এ)</small>
        </div>

        <div class="mrui-field">
          <div class="mrui-lbl-row">
            <label for="mrC_slots">Total Stator Slots (Z) *</label>
            ${helpBtn('slots')}
          </div>
          <input id="mrC_slots" type="number" min="4" step="1" value="${isFan ? 28 : (is1Ph ? 24 : 36)}">
          <small class="mrui-hint">মোট খাঁজের সংখ্যা</small>
        </div>

        <div class="mrui-field">
          <div class="mrui-lbl-row">
            <label for="mrC_rotorOd">Rotor Outer Dia (OD — mm) *</label>
            ${helpBtn('rotorOd')}
          </div>
          <input id="mrC_rotorOd" type="number" min="10" step="any" placeholder="e.g. 84.2" oninput="updateMrAirGapPreview()">
          <small class="mrui-hint" id="mrC_airGapPreview">রোটরের বাইরের মাপ (D থেকে সামান্য ছোট হবে)</small>
        </div>

        <div class="mrui-field">
          <div class="mrui-lbl-row">
            <label for="mrC_slotDepth">Slot Depth (Hs — mm) *</label>
            ${helpBtn('slotDepth')}
          </div>
          <input id="mrC_slotDepth" type="number" min="3" step="any" placeholder="e.g. 14">
          <small class="mrui-hint">খাঁজের গভীরতা (তারের জায়গা হিসাব করতে)</small>
        </div>

        <div class="mrui-field">
          <div class="mrui-lbl-row">
            <label for="mrC_slotWidth">Slot Width (Ws — mm) *</label>
            ${helpBtn('slotWidth')}
          </div>
          <input id="mrC_slotWidth" type="number" min="2" step="any" placeholder="e.g. 6.5">
          <small class="mrui-hint">খাঁজের ভেতরের চওড়া</small>
        </div>

        <div class="mrui-field">
          <div class="mrui-lbl-row">
            <label for="mrC_toothWidth">Tooth Width (Wt — mm)</label>
            ${helpBtn('toothWidth')}
          </div>
          <input id="mrC_toothWidth" type="number" min="1.5" step="any" placeholder="e.g. 5.0">
          <small class="mrui-hint">দুই খাঁজের মাঝের লোহার দাঁতের চওড়া</small>
        </div>

        <div class="mrui-field">
          <div class="mrui-lbl-row">
            <label for="mrC_volt">Target Voltage &amp; Poles *</label>
            ${helpBtn('voltage')}
          </div>
          <div class="mrui-pair">
            <input id="mrC_volt" type="number" min="12" step="any" value="${is1Ph ? 230 : 400}">
            <select id="mrC_poles">
              <option value="2">2-Pole</option>
              <option value="4" ${!isFan ? 'selected' : ''}>4-Pole</option>
              <option value="6">6-Pole</option>
              <option value="8">8-Pole</option>
              <option value="14" ${isFan ? 'selected' : ''}>14-Pole (Fan)</option>
            </select>
          </div>
          <small class="mrui-hint">সাপ্লাই ভোল্টেজ ও কাঙ্ক্ষিত পোল</small>
        </div>

        <div class="mrui-field">
          <div class="mrui-lbl-row">
            <label for="mrC_targetPower">Target Power (যদি জানা থাকে)</label>
            ${helpBtn('power')}
          </div>
          <div class="mrui-pair">
            <input id="mrC_targetPower" type="number" min="0" step="any" placeholder="Optional (e.g. 2)">
            <select id="mrC_targetUnit">
              <option value="hp" selected>HP</option>
              <option value="kw">kW</option>
            </select>
          </div>
          <small class="mrui-hint">খালি রাখলে Core সাইজ থেকে বের করা হবে</small>
        </div>

        <div class="mrui-field">
          <div class="mrui-lbl-row">
            <label for="mrC_duty">Duty / Insulation Grade</label>
          </div>
          <select id="mrC_duty">
            <option value="standard" selected>Standard Continuous (S1 / Class F)</option>
            <option value="heavy">Heavy Duty / High Torque (Cooler Temp)</option>
            <option value="submersible">Submersible Water-Cooled (PVC)</option>
          </select>
          <small class="mrui-hint">কাজের পরিবেশ ও কুলিং অনুযায়ী</small>
        </div>

        ${!is1Ph ? `
        <div class="mrui-field">
          <div class="mrui-lbl-row">
            <label for="mrC_conn">3-Phase Connection &amp; Layer</label>
          </div>
          <div class="mrui-pair">
            <select id="mrC_conn">
              <option value="" selected>Auto (Industrial Standard)</option>
              <option value="star">Star (Y)</option>
              <option value="delta">Delta (Δ)</option>
            </select>
            <select id="mrC_layer">
              <option value="" selected>Auto Layer</option>
              <option value="single">Single Layer</option>
              <option value="double">Double Layer</option>
            </select>
          </div>
          <small class="mrui-hint">খালি রাখলে Core পাওয়ার অনুযায়ী Auto নির্বাচন হবে</small>
        </div>
        ` : ''}
      </div>
    `;
  }

  function renderVisualToolBody() {
    const motorOptions = MOTOR_TYPES.map(m =>
      `<option value="${m.id}" ${m.id === mrUiState.motorType ? 'selected' : ''}>${m.label}</option>`
    ).join('');

    return `
      <div class="mrui-shell">
        <!-- TOP CONFIG BAR -->
        <div class="mrui-top-cfg">
          <div class="mrui-type-pick">
            <label for="mrUiMotorType">মোটরের ধরন নির্বাচন করুন (Motor Type):</label>
            <select id="mrUiMotorType" onchange="onMrMotorTypeChange(this.value)">
              ${motorOptions}
            </select>
          </div>
          <div class="mrui-preset-row">
            <span class="mrui-preset-lbl">নমুনা টেস্ট ডাটা:</span>
            <button type="button" class="audit-btn-sec" style="height:30px; font-size:11px;" onclick="loadMrSampleInput('1ph_pump')">💧 1-Ph 1HP Pump</button>
            <button type="button" class="audit-btn-sec" style="height:30px; font-size:11px;" onclick="loadMrSampleInput('3ph_5kw')">⚙️ 3-Ph 5.5kW</button>
            <button type="button" class="audit-btn-sec" style="height:30px; font-size:11px;" onclick="loadMrSampleInput('empty_core')">📐 Empty Stator (C)</button>
            <button type="button" class="audit-btn-sec" style="height:30px; font-size:11px;" onclick="loadMrSampleInput('fan')">🌀 Ceiling Fan</button>
          </div>
        </div>

        <!-- 3 METHOD TABS -->
        <div class="mrui-method-tabs">
          <button type="button" class="mrui-tab ${mrUiState.method === 'A' ? 'active' : ''}" onclick="setMrInputMethod('A')">
            <b>Method A</b>
            <small>Nameplate দেখে</small>
          </button>
          <button type="button" class="mrui-tab ${mrUiState.method === 'B' ? 'active' : ''}" onclick="setMrInputMethod('B')">
            <b>Method B</b>
            <small>পুরোনো Winding দেখে</small>
          </button>
          <button type="button" class="mrui-tab ${mrUiState.method === 'C' ? 'active' : ''}" onclick="setMrInputMethod('C')">
            <b>Method C</b>
            <small>কয়েল না থাকলে (Core)</small>
          </button>
        </div>

        <!-- RESPONSIVE 2-COL WORKSPACE (INPUT LEFT + VISUAL GUIDE RIGHT) -->
        <div class="mrui-workspace-grid">
          <div class="mrui-form-col">
            <div id="mrUiFieldsWrap">${renderMethodFieldsHtml()}</div>

            <div class="mrui-action-bar">
              <button type="button" class="audit-btn-primary" onclick="submitMrVisualInputs()">
                ⚡ Validate &amp; Prepare Design
              </button>
              <button type="button" class="audit-btn-sec" onclick="clearMrVisualInputs()">
                Reset
              </button>
            </div>

            <div id="mrUiValidationOut" class="mrui-val-out hidden"></div>
          </div>

          <aside class="mrui-guide-col" id="mrUiGuideCol">
            ${renderVisualGuideSidebar()}
          </aside>
        </div>
      </div>
    `;
  }

  function mountVisualUiNow() {
    const page = document.getElementById('motorRewindingPage');
    if (!page) return;
    const toolCard = page.querySelector('.mr-tool-card');
    if (!toolCard) return;

    let host = toolCard.querySelector('#mrVisualUiMount');
    if (!host) {
      // Remove Stage 01 placeholder alert/info box inside .mr-tool-card when mounting Stage 03 UI
      const oldNotice = toolCard.querySelector('.mr-stage-note, .mr-placeholder-box');
      if (oldNotice) oldNotice.remove();

      host = document.createElement('div');
      host.id = 'mrVisualUiMount';
      toolCard.appendChild(host);
    }

    if (!host.dataset.rendered) {
      host.dataset.rendered = '1';
      host.innerHTML = renderVisualToolBody();
    }
  }

  function rerenderVisualBody() {
    const host = document.getElementById('mrVisualUiMount');
    if (!host) return;
    host.innerHTML = renderVisualToolBody();
  }

  function setMrInputMethod(method) {
    mrUiState.method = ['A', 'B', 'C'].includes(method) ? method : 'A';
    mrUiState.activeHelpKey = method === 'A' ? 'power' : (method === 'B' ? 'pitch' : 'boreId');
    rerenderVisualBody();
  }

  function onMrMotorTypeChange(typeId) {
    mrUiState.motorType = typeId;
    rerenderVisualBody();
  }

  function onMrPhaseSync() {
    const ph = document.getElementById('mrA_phase')?.value;
    const vEl = document.getElementById('mrA_volt');
    const cEl = document.getElementById('mrA_conn');
    if (vEl) vEl.value = ph === '3' ? 400 : 230;
    if (cEl) {
      cEl.innerHTML = ph === '3'
        ? '<option value="delta" selected>Delta (Δ)</option><option value="star">Star (Y)</option>'
        : '<option value="1ph_cap" selected>Main + Aux (Cap)</option>';
    }
  }

  function setMrFieldHelp(key) {
    mrUiState.activeHelpKey = key;
    const col = document.getElementById('mrUiGuideCol');
    if (col) col.innerHTML = renderVisualGuideSidebar();
    if (global.innerWidth < 768 && col) {
      col.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function updateMrAirGapPreview() {
    const d = Number(document.getElementById('mrC_boreId')?.value);
    const od = Number(document.getElementById('mrC_rotorOd')?.value);
    const el = document.getElementById('mrC_airGapPreview');
    if (!el) return;
    if (Number.isFinite(d) && Number.isFinite(od) && d > 0 && od > 0) {
      const gap = (d - od) / 2;
      if (gap <= 0) {
        el.innerHTML = `<span style="color:#dc2626; font-weight:700;">⚠️ ভুল মাপ: Rotor OD অবশ্যই Stator Bore ID (${d} mm) থেকে ছোট হতে হবে!</span>`;
      } else {
        el.innerHTML = `<span style="color:#059669; font-weight:700;">✓ Air Gap = ${gap.toFixed(2)} mm (Stator ID − Rotor OD)</span>`;
      }
    } else {
      el.textContent = 'রোটরের বাইরের মাপ (D থেকে সামান্য ছোট হবে)';
    }
  }

  function loadMrSampleInput(preset) {
    if (preset === '1ph_pump') {
      mrUiState.motorType = '1ph_cap_run';
      mrUiState.method = 'A';
      mrUiState.activeHelpKey = 'power';
      rerenderVisualBody();
      document.getElementById('mrA_power').value = '1';
      document.getElementById('mrA_powerUnit').value = 'hp';
      document.getElementById('mrA_volt').value = '230';
      document.getElementById('mrA_amp').value = '5.2';
      document.getElementById('mrA_rpm').value = '2880';
      document.getElementById('mrA_poles').value = '2';
      document.getElementById('mrA_slots').value = '24';
    } else if (preset === '3ph_5kw') {
      mrUiState.motorType = '3ph_induction';
      mrUiState.method = 'B';
      mrUiState.activeHelpKey = 'pitch';
      rerenderVisualBody();
      document.getElementById('mrB_slots').value = '36';
      document.getElementById('mrB_poles').value = '4';
      document.getElementById('mrB_pitch').value = '1-10';
      document.getElementById('mrB_turns').value = '32';
      document.getElementById('mrB_gauge').value = '19';
      document.getElementById('mrB_gaugeUnit').value = 'swg';
      document.getElementById('mrB_parallel').value = '2';
      document.getElementById('mrB_windingType').value = 'double_lap';
      document.getElementById('mrB_conn').value = 'series_delta';
    } else if (preset === 'empty_core') {
      mrUiState.motorType = '3ph_induction';
      mrUiState.method = 'C';
      mrUiState.activeHelpKey = 'boreId';
      rerenderVisualBody();
      document.getElementById('mrC_boreId').value = '115';
      document.getElementById('mrC_coreLen').value = '110';
      document.getElementById('mrC_slots').value = '36';
      document.getElementById('mrC_rotorOd').value = '114.1';
      document.getElementById('mrC_slotDepth').value = '16.5';
      document.getElementById('mrC_slotWidth').value = '6.8';
      document.getElementById('mrC_toothWidth').value = '5.2';
      document.getElementById('mrC_volt').value = '400';
      document.getElementById('mrC_poles').value = '4';
      document.getElementById('mrC_targetPower').value = '5.5';
      document.getElementById('mrC_targetUnit').value = 'kw';
      updateMrAirGapPreview();
    } else if (preset === 'fan') {
      mrUiState.motorType = 'fan_motor';
      mrUiState.method = 'A';
      mrUiState.activeHelpKey = 'rpm';
      rerenderVisualBody();
      document.getElementById('mrA_power').value = '75';
      document.getElementById('mrA_powerUnit').value = 'w';
      document.getElementById('mrA_volt').value = '230';
      document.getElementById('mrA_amp').value = '0.35';
      document.getElementById('mrA_rpm').value = '340';
      document.getElementById('mrA_poles').value = '14';
      document.getElementById('mrA_slots').value = '28';
    }
    showUiBanner('✓ নমুনা ডাটা বসানো হয়েছে! চাইলে যেকোনো মান পরিবর্তন করে Validate চাপুন।', false);
  }

  function showUiBanner(htmlMsg, isError) {
    const out = document.getElementById('mrUiValidationOut');
    if (!out) return;
    out.classList.remove('hidden', 'is-err', 'is-ok');
    out.classList.add(isError ? 'is-err' : 'is-ok');
    out.innerHTML = htmlMsg;
  }

  function validateAndBuildRewindingPayload(inputObj) {
    const data = inputObj || collectInputsFromDom();
    const errors = [];
    const motorMeta = getMotorMeta(data.motorType);

    if (data.method === 'A') {
      if (!(Number(data.power) > 0)) errors.push('Power (HP / kW / W) অবশ্যই ০-এর বেশি হতে হবে।');
      if (!(Number(data.voltage) >= 12)) errors.push('সঠিক Voltage দিন (যেমন 230V বা 400V)।');
      if (!(Number(data.rpm) > 50)) errors.push('সঠিক RPM দিন।');
      if (!(Number(data.slots) >= 4)) errors.push('Stator Slot সংখ্যা (কমপক্ষে ৪) দিন।');
    } else if (data.method === 'B') {
      if (!(Number(data.slots) >= 4)) errors.push('Total Stator Slots (Z) দিন।');
      if (!String(data.pitch || '').trim()) errors.push('Coil Pitch (যেমন 1-8) লিখুন।');
      if (!String(data.turns || '').trim()) errors.push('Turns per Coil (প্যাঁচ সংখ্যা) লিখুন।');
      if (!(Number(data.wireGauge) > 0)) errors.push('Wire Gauge (SWG বা mm) দিন।');
    } else if (data.method === 'C') {
      if (!(Number(data.boreId) > 10)) errors.push('Stator Bore ID (D mm) অবশ্যই ১০ mm-এর বেশি হতে হবে।');
      if (!(Number(data.coreLen) > 10)) errors.push('Core Stack Length (L mm) দিন।');
      if (!(Number(data.slots) >= 4)) errors.push('Total Stator Slots (Z) দিন।');
      if (!(Number(data.rotorOd) > 5)) errors.push('Rotor Outer Dia (OD mm) দিন।');
      if (Number(data.rotorOd) >= Number(data.boreId)) {
        errors.push('Rotor OD অবশ্যই Stator Bore ID (D) থেকে ছোট হতে হবে!');
      }
      if (!(Number(data.slotDepth) > 1)) errors.push('Slot Depth (Hs mm) দিন।');
      if (!(Number(data.slotWidth) > 1)) errors.push('Slot Width (Ws mm) দিন।');
      if (!(Number(data.voltage) >= 12)) errors.push('Target Voltage দিন।');
    }

    return {
      valid: errors.length === 0,
      errors,
      payload: {
        motorType: data.motorType,
        motorLabel: motorMeta.label,
        method: data.method,
        inputs: data
      }
    };
  }

  function collectInputsFromDom() {
    const method = mrUiState.method;
    const base = { motorType: mrUiState.motorType, method };

    if (method === 'A') {
      return {
        ...base,
        power: Number(document.getElementById('mrA_power')?.value),
        powerUnit: document.getElementById('mrA_powerUnit')?.value || 'hp',
        voltage: Number(document.getElementById('mrA_volt')?.value),
        current: Number(document.getElementById('mrA_amp')?.value) || null,
        rpm: Number(document.getElementById('mrA_rpm')?.value),
        poles: Number(document.getElementById('mrA_poles')?.value),
        freq: Number(document.getElementById('mrA_freq')?.value) || 50,
        phase: document.getElementById('mrA_phase')?.value || '1',
        connection: document.getElementById('mrA_conn')?.value || '1ph_cap',
        slots: Number(document.getElementById('mrA_slots')?.value),
        insulationClass: document.getElementById('mrA_insClass')?.value || 'F'
      };
    }

    if (method === 'B') {
      return {
        ...base,
        slots: Number(document.getElementById('mrB_slots')?.value),
        poles: Number(document.getElementById('mrB_poles')?.value),
        pitch: document.getElementById('mrB_pitch')?.value.trim(),
        turns: document.getElementById('mrB_turns')?.value.trim(),
        wireGauge: Number(document.getElementById('mrB_gauge')?.value),
        wireGaugeUnit: document.getElementById('mrB_gaugeUnit')?.value || 'swg',
        parallel: Number(document.getElementById('mrB_parallel')?.value) || 1,
        windingType: document.getElementById('mrB_windingType')?.value,
        connection: document.getElementById('mrB_conn')?.value,
        auxTurns: document.getElementById('mrB_auxTurns')?.value.trim() || '',
        auxPitch: document.getElementById('mrB_auxPitch')?.value.trim() || '',
        auxGauge: Number(document.getElementById('mrB_auxGauge')?.value) || null,
        capUf: Number(document.getElementById('mrB_capUf')?.value) || null
      };
    }

    return {
      ...base,
      boreId: Number(document.getElementById('mrC_boreId')?.value),
      coreLen: Number(document.getElementById('mrC_coreLen')?.value),
      slots: Number(document.getElementById('mrC_slots')?.value),
      rotorOd: Number(document.getElementById('mrC_rotorOd')?.value),
      slotDepth: Number(document.getElementById('mrC_slotDepth')?.value),
      slotWidth: Number(document.getElementById('mrC_slotWidth')?.value),
      toothWidth: Number(document.getElementById('mrC_toothWidth')?.value) || null,
      voltage: Number(document.getElementById('mrC_volt')?.value),
      poles: Number(document.getElementById('mrC_poles')?.value),
      targetPower: Number(document.getElementById('mrC_targetPower')?.value) || null,
      targetUnit: document.getElementById('mrC_targetUnit')?.value || 'hp',
      duty: document.getElementById('mrC_duty')?.value || 'standard',
      connection: document.getElementById('mrC_conn')?.value || '',
      windingLayer: document.getElementById('mrC_layer')?.value || ''
    };
  }

  async function submitMrVisualInputs() {
    const check = validateAndBuildRewindingPayload();
    if (!check.valid) {
      showUiBanner(
        `<strong>⚠️ নিচের তথ্যগুলো সঠিকভাবে দিন:</strong><br>` +
        check.errors.map(e => `• ${e}`).join('<br>'),
        true
      );
      return;
    }

    mrUiState.lastPayload = check.payload;
    await executeSecureRewindingDesign(check.payload);
  }

  function clearMrVisualInputs() {
    rerenderVisualBody();
  }

  function getMrApiBase() {
    if (
      location.hostname === 'eeegpt.vercel.app' ||
      location.hostname.endsWith('.vercel.app') ||
      location.port === '3000'
    ) {
      return '';
    }
    return 'https://eeegpt.vercel.app';
  }

  function renderMrAuthBar() {
    const page = document.getElementById('motorRewindingPage');
    if (!page) return;

    let bar = document.getElementById('mrInlineAuthBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'mrInlineAuthBar';
      bar.className = 'cloud-auth-bar mon-print-hide';
      const topEl = page.querySelector('.top');
      if (topEl && topEl.parentNode) {
        topEl.parentNode.insertBefore(bar, topEl.nextSibling);
      } else {
        page.prepend(bar);
      }
    }

    const user = global.currentCloudUser;
    const targetState = user ? ('in:' + (user.uid || '')) : 'out';
    if (bar.dataset.authState === targetState) return;
    bar.dataset.authState = targetState;

    const googleSvg = `<svg width="16" height="16" viewBox="0 0 24 24"><path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"/><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"/><path fill="#FBBC05" d="M5.3 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.6 7.4C.6 9.3 0 11.1 0 12.5s.6 3.2 1.6 5.1l3.7-2.8z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 21.4 7.4 24 12 24z"/></svg>`;

    if (user) {
      bar.style.display = 'none';
      bar.innerHTML = '';
    } else {
      bar.style.display = 'flex';
      bar.innerHTML = `
        <div class="cloud-auth-info">
          <span class="cloud-auth-icon">🔐</span>
          <div class="cloud-auth-text">
            <strong>Sign in to Unlock Premium / Admin</strong>
            <small>Monitoring বা Settings-এ Sign In থাকলে এখানেও অটো চালু হবে</small>
          </div>
        </div>
        <button type="button" class="cloud-login-btn" onclick="eeegptGoogleLogin()">
          ${googleSvg}<span>Sign in</span>
        </button>
      `;
    }
  }

  function switch3PhOption(field, value) {
    const base = global.__lastMrPayload;
    if (!base || !base.inputs) return;
    const nextPayload = {
      ...base,
      inputs: {
        ...base.inputs,
        [field]: value
      }
    };
    executeSecureRewindingDesign(nextPayload);
  }
  global.switchMr3PhOption = switch3PhOption;

  let mrActiveDiagramView = 'circular'; // 'circular' | 'linear' | 'terminal'

  function renderCircularSlotSvg(wd) {
    const slots = wd.slots || 24;
    const map = wd.slotMap || [];
    const cx = 190;
    const cy = 175;
    const rOuter = 136;
    const rInner = 98;
    const rNum = 152;
    const rBot = 82;

    const slotShapes = map.map((s, idx) => {
      const deg = (idx * 360) / slots - 90;
      const rad = (deg * Math.PI) / 180;
      const x1 = cx + rInner * Math.cos(rad);
      const y1 = cy + rInner * Math.sin(rad);
      const x2 = cx + rOuter * Math.cos(rad);
      const y2 = cy + rOuter * Math.sin(rad);
      const xn = cx + rNum * Math.cos(rad);
      const yn = cy + rNum * Math.sin(rad);
      const xb = cx + rBot * Math.cos(rad);
      const yb = cy + rBot * Math.sin(rad);
      const slotR = slots > 36 ? 5.2 : 6.8;

      return `
        <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${s.color}" stroke-width="${slots > 36 ? 4 : 5.5}" stroke-linecap="round"/>
        <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="${slotR}" fill="${s.color}"/>
        <text x="${x2.toFixed(1)}" y="${(y2 + 2.5).toFixed(1)}" text-anchor="middle" font-size="${slots > 36 ? 6.5 : 7.5}" font-weight="800" fill="#ffffff">${s.topPhase}${s.topPol}</text>
        ${s.bottomPhase ? `<circle cx="${xb.toFixed(1)}" cy="${yb.toFixed(1)}" r="${slotR - 0.8}" fill="${s.bottomColor}" opacity="0.85"/>` : ''}
        <text x="${xn.toFixed(1)}" y="${(yn + 3).toFixed(1)}" text-anchor="middle" font-size="${slots > 36 ? 7 : 8.5}" font-weight="700" fill="#334155">${s.slot}</text>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 380 350" class="mrui-diag-svg">
        <circle cx="${cx}" cy="${cy}" r="120" fill="#f8fafc" stroke="#cbd5e1" stroke-width="26"/>
        <circle cx="${cx}" cy="${cy}" r="64" fill="#ffffff" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,3"/>
        <text x="${cx}" y="${cy - 8}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#06449e">${wd.slots} SLOTS • ${wd.poles} POLES</text>
        <text x="${cx}" y="${cy + 7}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">${wd.layer === 'double' ? 'Double Layer' : 'Single Layer'} • Pitch Span: ${wd.span}</text>
        <text x="${cx}" y="${cy + 21}" text-anchor="middle" font-size="8.5" fill="#059669">${wd.type === '3ph' ? wd.connLabel : 'Main (Blue) + Aux (Orange)'}</text>
        ${slotShapes}
      </svg>
    `;
  }

  function renderLinearCoilSvg(wd) {
    const slots = wd.slots || 24;
    const map = wd.slotMap || [];
    const coils = wd.coils || [];
    const showSlots = Math.min(slots, 36);
    const step = 20;
    const leftPad = 22;
    const width = Math.max(460, leftPad * 2 + showSlots * step);
    const ySlot = 112;

    const slotNodes = map.slice(0, showSlots).map((s, idx) => {
      const x = leftPad + idx * step;
      return `
        <rect x="${x}" y="${ySlot}" width="12" height="36" rx="2.5" fill="#f1f5f9" stroke="${s.color}" stroke-width="1.8"/>
        <text x="${x + 6}" y="${ySlot + 13}" text-anchor="middle" font-size="6.8" font-weight="800" fill="${s.color}">${s.topPhase}</text>
        <text x="${x + 6}" y="${ySlot + 24}" text-anchor="middle" font-size="7" font-weight="800" fill="#0f172a">${s.topPol}</text>
        <text x="${x + 6}" y="${ySlot + 48}" text-anchor="middle" font-size="7.5" font-weight="700" fill="#334155">${s.slot}</text>
      `;
    }).join('');

    const coilArches = coils
      .filter(c => c.from <= showSlots && c.to <= showSlots && c.to > c.from)
      .slice(0, 18)
      .map((c, idx) => {
        const x1 = leftPad + (c.from - 1) * step + 6;
        const x2 = leftPad + (c.to - 1) * step + 6;
        const archH = Math.max(24, ySlot - 32 - (idx % 3) * 14);
        const mx = (x1 + x2) / 2;
        return `
          <path d="M ${x1} ${ySlot} Q ${mx} ${archH}, ${x2} ${ySlot}" fill="none" stroke="${c.color}" stroke-width="2" opacity="0.9"/>
          <line x1="${x1}" y1="${ySlot + 36}" x2="${x1}" y2="${ySlot + 58}" stroke="${c.color}" stroke-width="1.6"/>
          <line x1="${x2}" y1="${ySlot + 36}" x2="${x2}" y2="${ySlot + 58}" stroke="${c.color}" stroke-width="1.6" stroke-dasharray="2,2"/>
        `;
      }).join('');

    return `
      <svg viewBox="0 0 ${width} 195" class="mrui-diag-svg">
        <text x="${width / 2}" y="18" text-anchor="middle" font-size="11" font-weight="800" fill="#06449e">
          LINEAR SLOT-WISE WINDING DIAGRAM (SLOTS 1–${showSlots}${slots > 36 ? ` of ${slots}` : ''} • SPAN ${wd.span})
        </text>
        ${coilArches}
        ${slotNodes}
        <text x="${width / 2}" y="186" text-anchor="middle" font-size="9" font-weight="700" fill="#475569">Solid Line = Start Lead (S)  |  Dashed Line = Finish Lead (F)</text>
      </svg>
    `;
  }

  function renderTerminalConnectionSvg(wd) {
    if (wd.type === '3ph') {
      const isStar = wd.connBase === 'star';
      return `
        <svg viewBox="0 0 420 200" class="mrui-diag-svg">
          <rect x="8" y="8" width="404" height="184" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
          <text x="210" y="27" text-anchor="middle" font-size="11.5" font-weight="800" fill="#06449e">3-PHASE TERMINAL BOX &amp; GROUP CONNECTION (${wd.connLabel})</text>

          <text x="24" y="50" font-size="10" font-weight="800" fill="#0f172a">Phase Group Chain (${wd.groupsPerPhase} Groups/Phase):</text>
          <rect x="24" y="58" width="52" height="24" rx="5" fill="#fee2e2" stroke="#dc2626"/><text x="50" y="74" text-anchor="middle" font-size="9.5" font-weight="800" fill="#991b1b">G1 (N)</text>
          <line x1="76" y1="70" x2="106" y2="70" stroke="#0f172a" stroke-width="1.8"/>
          <rect x="106" y="58" width="52" height="24" rx="5" fill="#fee2e2" stroke="#dc2626"/><text x="132" y="74" text-anchor="middle" font-size="9.5" font-weight="800" fill="#991b1b">G2 (S)</text>
          <text x="24" y="98" font-size="9" fill="#475569">F1→F2, S2→S3 (অল্টারনেট পোলারিটি) — মোট ৬টি লিড: U1,V1,W1 ও U2,V2,W2</text>

          <rect x="55" y="110" width="310" height="72" rx="8" fill="#ffffff" stroke="#334155" stroke-width="1.8"/>
          ${isStar
            ? `<line x1="115" y1="128" x2="305" y2="128" stroke="#059669" stroke-width="5" stroke-linecap="round"/>
               <text x="210" y="121" text-anchor="middle" font-size="9" font-weight="800" fill="#059669">STAR (Y) SHORTING BAR</text>`
            : `<line x1="115" y1="128" x2="115" y2="164" stroke="#dc2626" stroke-width="5" stroke-linecap="round"/>
               <line x1="210" y1="128" x2="210" y2="164" stroke="#d97706" stroke-width="5" stroke-linecap="round"/>
               <line x1="305" y1="128" x2="305" y2="164" stroke="#2563eb" stroke-width="5" stroke-linecap="round"/>
               <text x="210" y="121" text-anchor="middle" font-size="9" font-weight="800" fill="#dc2626">DELTA (Δ) VERTICAL LINKS</text>`
          }
          <circle cx="115" cy="128" r="9" fill="#2563eb"/><text x="115" y="131" text-anchor="middle" font-size="8" font-weight="800" fill="#fff">W2</text>
          <circle cx="210" cy="128" r="9" fill="#dc2626"/><text x="210" y="131" text-anchor="middle" font-size="8" font-weight="800" fill="#fff">U2</text>
          <circle cx="305" cy="128" r="9" fill="#d97706"/><text x="305" y="131" text-anchor="middle" font-size="8" font-weight="800" fill="#fff">V2</text>

          <circle cx="115" cy="164" r="9" fill="#dc2626"/><text x="115" y="167" text-anchor="middle" font-size="8" font-weight="800" fill="#fff">U1</text>
          <circle cx="210" cy="164" r="9" fill="#d97706"/><text x="210" y="167" text-anchor="middle" font-size="8" font-weight="800" fill="#fff">V1</text>
          <circle cx="305" cy="164" r="9" fill="#2563eb"/><text x="305" y="167" text-anchor="middle" font-size="8" font-weight="800" fill="#fff">W1</text>

          <text x="115" y="191" text-anchor="middle" font-size="9" font-weight="800" fill="#dc2626">L1 (R)</text>
          <text x="210" y="191" text-anchor="middle" font-size="9" font-weight="800" fill="#b45309">L2 (Y)</text>
          <text x="305" y="191" text-anchor="middle" font-size="9" font-weight="800" fill="#2563eb">L3 (B)</text>
        </svg>
      `;
    }

    return `
      <svg viewBox="0 0 420 190" class="mrui-diag-svg">
        <rect x="8" y="8" width="404" height="174" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
        <text x="210" y="28" text-anchor="middle" font-size="11.5" font-weight="800" fill="#06449e">1-PHASE CONNECTION &amp; CAPACITOR SCHEMATIC</text>

        <rect x="110" y="48" width="110" height="32" rx="6" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <text x="165" y="68" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1e40af">MAIN (M1 — M2)</text>

        <rect x="110" y="108" width="110" height="32" rx="6" fill="#ffedd5" stroke="#ea580c" stroke-width="2"/>
        <text x="165" y="128" text-anchor="middle" font-size="10.5" font-weight="800" fill="#9a3412">AUX (A1 — A2)</text>

        <line x1="60" y1="64" x2="110" y2="64" stroke="#0f172a" stroke-width="2.2"/>
        <line x1="60" y1="124" x2="110" y2="124" stroke="#0f172a" stroke-width="2.2"/>
        <line x1="60" y1="64" x2="60" y2="124" stroke="#0f172a" stroke-width="2.2"/>
        <circle cx="60" cy="94" r="5" fill="#0f172a"/>
        <text x="32" y="98" text-anchor="middle" font-size="10" font-weight="800" fill="#0f172a">N (Com)</text>

        <line x1="220" y1="64" x2="340" y2="64" stroke="#dc2626" stroke-width="2.2"/>
        <text x="366" y="68" text-anchor="middle" font-size="10" font-weight="800" fill="#dc2626">L (230V)</text>

        <line x1="220" y1="124" x2="295" y2="124" stroke="#ea580c" stroke-width="2.2"/>
        <line x1="295" y1="64" x2="295" y2="86" stroke="#059669" stroke-width="2.2"/>
        <line x1="295" y1="102" x2="295" y2="124" stroke="#059669" stroke-width="2.2"/>
        <line x1="278" y1="86" x2="312" y2="86" stroke="#059669" stroke-width="3"/>
        <line x1="278" y1="102" x2="312" y2="102" stroke="#059669" stroke-width="3"/>
        <text x="355" y="98" text-anchor="middle" font-size="9.5" font-weight="800" fill="#059669">${wd.capText || 'Capacitor'}</text>

        <text x="210" y="168" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">ঘূর্ণন দিক উল্টাতে চাইলে শুধু Aux-এর A1 ও A2 তার অদলবদল করুন</text>
      </svg>
    `;
  }

  function renderWindingDiagramSection(design, isForPdf) {
    const wd = design.windingDiagram;
    if (!wd) return '';

    const legendHtml = (wd.phaseLegend || []).map(p =>
      `<span class="mrui-wd-leg-pill"><i style="background:${p.color};"></i><b>${p.code}</b> (${p.leads})</span>`
    ).join('');

    if (isForPdf) {
      return `
        <div class="mrui-wd-box">
          <div class="mrui-wd-head">
            <strong>🗺️ Slot-wise Winding &amp; Connection Diagram</strong>
          </div>
          <div class="mrui-wd-legend">${legendHtml}</div>
          <div class="mrui-wd-pdf-2col">
            <div class="mrui-wd-svg-wrap">${renderCircularSlotSvg(wd)}</div>
            <div class="mrui-wd-svg-wrap">${renderTerminalConnectionSvg(wd)}</div>
          </div>
          <div class="mrui-wd-svg-wrap" style="margin-top:6px;">${renderLinearCoilSvg(wd)}</div>
          <div class="mrui-wd-notes">
            <div><b>Group Rule:</b> ${wd.groupRule}</div>
            <div><b>Terminal Leads:</b> ${wd.terminalNotes}</div>
          </div>
        </div>
      `;
    }

    const svgBody = mrActiveDiagramView === 'linear'
      ? renderLinearCoilSvg(wd)
      : (mrActiveDiagramView === 'terminal' ? renderTerminalConnectionSvg(wd) : renderCircularSlotSvg(wd));

    return `
      <div class="mrui-wd-box" id="mrWindingDiagramBox">
        <div class="mrui-wd-head">
          <strong>🗺️ Interactive Slot-wise Winding Diagram</strong>
          <div class="mrui-3ph-toggles">
            <button type="button" class="${mrActiveDiagramView === 'circular' ? 'active' : ''}" onclick="setMrDiagramView('circular')">Stator Map</button>
            <button type="button" class="${mrActiveDiagramView === 'linear' ? 'active' : ''}" onclick="setMrDiagramView('linear')">Linear Pitch</button>
            <button type="button" class="${mrActiveDiagramView === 'terminal' ? 'active' : ''}" onclick="setMrDiagramView('terminal')">Terminal / Leads</button>
          </div>
        </div>
        <div class="mrui-wd-legend">${legendHtml}</div>
        <div class="mrui-wd-svg-wrap" id="mrWdSvgWrap">${svgBody}</div>
        <div class="mrui-wd-notes">
          <div><b>Group Rule:</b> ${wd.groupRule}</div>
          <div><b>Terminal Leads:</b> ${wd.terminalNotes}</div>
        </div>
      </div>
    `;
  }

  function setMrDiagramView(view) {
    mrActiveDiagramView = view;
    const design = global.__lastMrDesignResult;
    if (!design || !design.windingDiagram) return;
    const box = document.getElementById('mrWindingDiagramBox');
    if (box) {
      box.outerHTML = renderWindingDiagramSection(design, false);
    }
  }
  global.setMrDiagramView = setMrDiagramView;

  function renderDesignCoreSectionsHtml(design, isForPdf) {
    const r = design.ratings || {};
    const t = design.totals || {};
    const rawAlerts = Array.isArray(design.alerts) ? design.alerts : [];
    const alerts = isForPdf
      ? rawAlerts.filter(x => !String(x).includes('Quick Switch'))
      : rawAlerts;

    const alertsHtml = alerts.length > 0
      ? `<div class="mrui-res-alerts">${alerts.map(x => `<div>${x}</div>`).join('')}</div>`
      : '';

    const testHtml = (design.testing || []).map(line => `<li>${line}</li>`).join('');

    
    const cv = design.coreValidation;
    const coreValHtml = cv && Array.isArray(cv.checks) ? `
      <div class="mrui-core-val-box">
        <div class="mrui-core-val-title">📐 Stage 06 Core &amp; Electromagnetic Validation</div>
        <div class="mrui-core-val-grid">
          ${cv.checks.map(chk => `
            <div class="mrui-cv-chip">
              <small>${chk.label}</small>
              <strong>${chk.value}</strong>
              <span>${chk.status}</span>
            </div>
          `).join('')}
        </div>
      </div>
    ` : '';

    const diagramHtml = renderWindingDiagramSection(design, isForPdf);

    if (design.isThreePhase && design.threePhase) {
      const p3 = design.threePhase;
      return `
        <div class="mrui-res-kpis">
          <div><small>POWER</small><strong>${r.power || '—'}</strong></div>
          <div><small>VOLTAGE &amp; FREQ</small><strong>${r.voltage || '—'}</strong></div>
          <div><small>LINE / PHASE AMP</small><strong>${r.estLineCurrent || '—'}</strong></div>
          <div><small>POLES &amp; SLOTS</small><strong>${r.poles || '—'} • ${r.slots || '—'}</strong></div>
        </div>

        <div class="mrui-res-cols">
          <div class="mrui-res-box main">
            <h4>⚡ 3-Phase Balanced Winding (R-Y-B / U-V-W)</h4>
            <div><b>Winding Layer:</b> ${p3.layer}</div>
            <div><b>Coil Pitch:</b> <span class="mrui-hl">${p3.coilPitch}</span></div>
            <div><b>Turns / Coil:</b> <span class="mrui-hl">${p3.turnsPerCoil} Turns</span></div>
            <div><b>Wire Gauge:</b> <span class="mrui-hl">${p3.swg}</span> × ${p3.parallelStrands}</div>
            <div><b>Copper Area:</b> ${p3.totalAreaMm2} mm²</div>
            <div><b>Coils Distribution:</b> ${p3.totalCoils} Total Coils (${p3.coilsPerPhase}/Phase, ${p3.coilsPerGroup}/Group)</div>
            <div><b>Winding Factors:</b> Kd = ${p3.kd} | Kp = ${p3.kp} | Kw = ${p3.kw}</div>
          </div>

          <div class="mrui-res-box aux">
            <h4>🔌 Connection, Copper &amp; Resistance</h4>
            <div><b>Connection:</b> <span class="mrui-hl">${p3.connection}</span> (Vp = ${p3.vPhase} V, Ip = ${p3.iPhase} A)</div>
            <div><b>Internal Groups:</b> ${p3.groupConnection}</div>
            <div><b>Per-Phase Wire:</b> ${p3.perPhaseLenM} m (~${p3.perPhaseWeightG} g / phase)</div>
            <div><b>Phase Res (20°C / 75°C):</b> ${p3.rPhase20} Ω / ${p3.rPhase75} Ω</div>
            <div><b>Line-to-Line (20°C / 75°C):</b> <span class="mrui-hl">${p3.rLine20} Ω / ${p3.rLine75} Ω</span></div>
            <div class="mrui-lead-box"><b>Terminal Leads:</b> ${p3.terminalGuide}</div>
          </div>
        </div>

        <div class="mrui-res-cap-bar">
            <div><b>📦 Total 3-Phase Copper:</b> <strong>${t.totalCopperKg} kg</strong> (${t.totalLengthM} m total) | <b>Insulation:</b> ${t.insulationGrade}</div>
          </div>

          ${coreValHtml}
          ${diagramHtml}
          ${alertsHtml}

        <div class="mrui-res-test">
          <strong>🛠️ 3-Phase Testing &amp; Direction Instructions (বাংলায়):</strong>
          <ol>${testHtml}</ol>
        </div>
      `;
    }

    const m = design.mainWinding || {};
    const a = design.auxWinding || {};
    const c = design.capacitor || {};

    return `
      <div class="mrui-res-kpis">
        <div><small>POWER</small><strong>${r.power || '—'}</strong></div>
        <div><small>VOLTAGE &amp; FREQ</small><strong>${r.voltage || '—'}</strong></div>
        <div><small>LINE CURRENT</small><strong>${r.estLineCurrent || '—'}</strong></div>
        <div><small>POLES &amp; SLOTS</small><strong>${r.poles || '—'} • ${r.slots || '—'}</strong></div>
      </div>

      <div class="mrui-res-cols">
        <div class="mrui-res-box main">
          <h4>🔵 Main (Running) Winding</h4>
          <div><b>Coil Pitch:</b> ${m.coilPitch}</div>
          <div><b>Turns / Coil:</b> <span class="mrui-hl">${m.turnsPerCoil}</span> (Pole Total: ${m.turnsPerPole})</div>
          <div><b>Wire Gauge:</b> <span class="mrui-hl">${m.swg}</span> × ${m.parallel}</div>
          <div><b>Total Area:</b> ${m.totalAreaMm2} mm²</div>
          <div><b>Connection:</b> ${m.connection}</div>
          <div><b>Wire Length &amp; Wt:</b> ${m.wireLengthM} m (~${m.copperWeightG} g)</div>
          <div><b>Resistance (20°C / 75°C):</b> ${m.resistance20C} Ω / ${m.resistance75C} Ω</div>
        </div>

        <div class="mrui-res-box aux">
          <h4>🟠 Auxiliary (Starting) Winding</h4>
          <div><b>Coil Pitch:</b> ${a.coilPitch}</div>
          <div><b>Turns / Coil:</b> <span class="mrui-hl">${a.turnsPerCoil}</span> (Pole Total: ${a.turnsPerPole})</div>
          <div><b>Wire Gauge:</b> <span class="mrui-hl">${a.swg}</span> × ${a.parallel}</div>
          <div><b>Total Area:</b> ${a.totalAreaMm2} mm²</div>
          <div><b>Connection:</b> ${a.connection}</div>
          <div><b>Wire Length &amp; Wt:</b> ${a.wireLengthM} m (~${a.copperWeightG} g)</div>
          <div><b>Resistance (20°C / 75°C):</b> ${a.resistance20C} Ω / ${a.resistance75C} Ω</div>
        </div>
      </div>

      <div class="mrui-res-cap-bar">
        <div><b>🔋 Capacitor (${c.type || 'Standard'}):</b> Run: <strong>${c.runCap}</strong> | Start: <strong>${c.startCap}</strong></div>
        <div><b>📦 Total Copper:</b> <strong>${t.totalCopperKg} kg</strong> (${t.totalLengthM} m) | <b>Insulation:</b> ${t.insulationGrade}</div>
      </div>

      ${coreValHtml}
      ${diagramHtml}
      ${alertsHtml}

      <div class="mrui-res-test">
        <strong>🛠️ Winding Testing &amp; Direction Instructions (বাংলায়):</strong>
        <ol>${testHtml}</ol>
      </div>
    `;
  }

  function renderWindingDiagramBlockHtml(wd, isForPdf) {
    const slotList = Array.isArray(wd.slotMap) ? wd.slotMap : [];
    const totalSlots = Number(wd.totalSlots) || slotList.length || 24;
    const boxW = Math.max(540, totalSlots * 18 + 36);
    const stepX = (boxW - 36) / Math.max(1, totalSlots);

    const colorOf = (label) => {
      const s = String(label || '').toUpperCase();
      if (s.startsWith('R') || s.startsWith('U')) return '#dc2626';
      if (s.startsWith('Y') || s.startsWith('V')) return '#d97706';
      if (s.startsWith('B') || s.startsWith('W')) return '#2563eb';
      if (s.includes('M+A')) return '#7c3aed';
      if (s.startsWith('M')) return '#2563eb';
      if (s.startsWith('A')) return '#ea580c';
      return '#64748b';
    };

    const barsSvg = slotList.map((sl, idx) => {
      const x = 18 + idx * stepX;
      const w = Math.max(10, stepX - 3);
      const c1 = colorOf(sl.top || sl.main || sl.phase);
      const c2 = sl.bottom ? colorOf(sl.bottom) : c1;
      const lbl = sl.short || sl.top || sl.phase || '—';
      return `
        <rect x="${x.toFixed(1)}" y="24" width="${w.toFixed(1)}" height="24" rx="2.5" fill="${c1}" opacity="0.9"/>
        ${sl.bottom ? `<rect x="${x.toFixed(1)}" y="50" width="${w.toFixed(1)}" height="18" rx="2.5" fill="${c2}" opacity="0.75"/>` : ''}
        <text x="${(x + w / 2).toFixed(1)}" y="40" text-anchor="middle" font-size="8" font-weight="800" fill="#ffffff">${lbl}</text>
        <text x="${(x + w / 2).toFixed(1)}" y="${sl.bottom ? 80 : 62}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#334155">${sl.slot || (idx + 1)}</text>
      `;
    }).join('');

    const legendHtml = wd.isThreePhase
      ? `<span class="mrui-wd-leg"><i style="background:#dc2626"></i> R (U)</span>
         <span class="mrui-wd-leg"><i style="background:#d97706"></i> Y (V)</span>
         <span class="mrui-wd-leg"><i style="background:#2563eb"></i> B (W)</span>`
      : `<span class="mrui-wd-leg"><i style="background:#2563eb"></i> Main (Run)</span>
         <span class="mrui-wd-leg"><i style="background:#ea580c"></i> Aux (Start)</span>
         <span class="mrui-wd-leg"><i style="background:#7c3aed"></i> Shared (M+A)</span>`;

    const connText = wd.connectionDiagramText || '';

    return `
      <div class="mrui-wd-box ${isForPdf ? 'is-pdf' : ''}">
        <div class="mrui-wd-head">
          <strong>🗺️ Slot-wise Winding &amp; Connection Diagram (${totalSlots} Slots • ${wd.poles || 4}-Pole)</strong>
          <div class="mrui-wd-legs">${legendHtml}</div>
        </div>
        <div class="mrui-wd-svg-scroll">
          <svg viewBox="0 0 ${boxW} ${slotList[0]?.bottom ? 92 : 74}" class="mrui-wd-svg">
            <text x="18" y="14" font-size="9.5" font-weight="800" fill="#06449e">Slot-wise Coil Placement (1 to ${totalSlots})</text>
            ${barsSvg}
          </svg>
        </div>
        ${connText ? `<div class="mrui-wd-conn">${connText}</div>` : ''}
      </div>
    `;
  }

  function renderRewindingResultHtml(design) {
    const is3Ph = Boolean(design.isThreePhase && design.threePhase);
    const p3 = design.threePhase || {};
    const isStar = p3.connBase === 'star';
    const isDouble = p3.layerKey === 'double';

    const switchBar = is3Ph ? `
      <div class="mrui-3ph-toggles">
        <button type="button" class="${isStar ? 'active' : ''}" onclick="switchMr3PhOption('connection','star')">Star (Y)</button>
        <button type="button" class="${!isStar ? 'active' : ''}" onclick="switchMr3PhOption('connection','delta')">Delta (Δ)</button>
        <button type="button" class="${!isDouble ? 'active' : ''}" onclick="switchMr3PhOption('windingLayer','single')">Single Layer</button>
        <button type="button" class="${isDouble ? 'active' : ''}" onclick="switchMr3PhOption('windingLayer','double')">Double Layer</button>
      </div>
    ` : '';

    return `
      <div class="mrui-res-card" id="mrDesignResultCard">
        <div class="mrui-res-head mrui-res-head-flex">
          <div>
            <span class="mrui-res-badge">✓ VERIFIED ${is3Ph ? '3-PHASE' : '1-PHASE'} DESIGN</span>
            <h3>${design.motorTypeLabel}</h3>
            <small>${design.methodLabel}${is3Ph ? ` • ${p3.connection} • ${p3.layer}` : ''}</small>
          </div>
          <div class="mrui-res-actions">
            ${switchBar}
            <div class="mrui-pdf-btns">
              <button type="button" class="mrui-pdf-dl-btn" onclick="downloadRewindingDesignPdf()">📥 Download PDF</button>
              <button type="button" class="mrui-pdf-pr-btn" onclick="printRewindingDesignPdf()">🖨️ Print</button>
            </div>
          </div>
        </div>

        ${renderDesignCoreSectionsHtml(design, false)}
      </div>
    `;
  }

  function ensureDesignPdfHost() {
    let host = document.getElementById('mrDesignPrintHost');
    if (!host) {
      host = document.createElement('div');
      host.id = 'mrDesignPrintHost';
      host.className = 'mr-guide-print-host';
      document.body.appendChild(host);
    }
    return host;
  }

  function buildDesignReportPdfHtml(design) {
    const helpers = global.__mrPdfHelpers || {};
    const dateStr = typeof helpers.getFormattedDate === 'function'
      ? helpers.getFormattedDate()
      : new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const qrSvg = typeof helpers.buildQrSvgMarkup === 'function'
      ? helpers.buildQrSvgMarkup('https://eeegpt.vercel.app/')
      : '';
    const refId = 'EEEGPT-MR-' + String(Date.now()).slice(-6);
    const is3Ph = Boolean(design.isThreePhase && design.threePhase);
    const subTitle = is3Ph
      ? `${design.motorTypeLabel} • ${design.methodLabel} • ${design.threePhase.connection}`
      : `${design.motorTypeLabel} • ${design.methodLabel}`;

    return `
      <div class="mr-guide-pages">
        <div class="mr-pdf-page is-last mr-design-pdf-page">
          <div class="mr-pdf-watermark" aria-hidden="true">
            <img src="assets/android-icon.webp" alt="EEEGPT Watermark">
            <span>EEEGPT</span>
          </div>

          <div class="mr-pdf-header">
            <div class="mr-pdf-head-l">
              <img src="assets/icon.webp" alt="EEEGPT">
              <div>
                <strong>EEEGPT — MOTOR REWINDING DESIGN REPORT</strong>
                <small>Professional Electrical Engineering Platform</small>
              </div>
            </div>
            <div class="mr-pdf-head-r">
              <strong>Ref: ${refId}</strong>
              <small>Date: ${dateStr} • Verified Engineering Sheet</small>
            </div>
          </div>

          <div class="mr-pdf-body">
            <div class="mr-pdf-title-box">
              <h1>${design.motorTypeLabel}</h1>
              <p>${subTitle}</p>
            </div>
            ${renderDesignCoreSectionsHtml(design, true)}
          </div>

          <div class="mr-pdf-footer">
            <div class="mr-pdf-install-col">
              <strong>📱 Install EEEGPT App (https://eeegpt.vercel.app/):</strong>
              <span>1) Android ব্রাউজারে ওপেন করুন <b>https://eeegpt.vercel.app/</b> &nbsp; 2) Menu → <b>Install App / Add to Home Screen</b> চাপুন &nbsp; 3) Home Screen থেকে Offline সুবিধাসহ ব্যবহার করুন।</span>
            </div>
            <div class="mr-pdf-qr-box" title="Scan to open EEEGPT">
              ${qrSvg}
            </div>
            <div class="mr-pdf-page-col">
              <strong>EEEGPT</strong>
              <small>Page 1 of 1</small>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  async function downloadRewindingDesignPdf() {
    const design = global.__lastMrDesignResult;
    if (!design) {
      alert('প্রথমে Validate & Prepare Design বাটনে ক্লিক করে একটি ডিজাইন তৈরি করুন।');
      return;
    }

    const helpers = global.__mrPdfHelpers || {};
    const notify = typeof helpers.showGuideToast === 'function' ? helpers.showGuideToast : () => {};
    notify('📥 Generating Motor Rewinding Design Report PDF...');

    try {
      if (typeof helpers.ensureQrLib === 'function') await helpers.ensureQrLib();
      const html2pdf = typeof helpers.ensureHtml2Pdf === 'function'
        ? await helpers.ensureHtml2Pdf()
        : global.html2pdf;

      if (!html2pdf) throw new Error('PDF library unavailable');

      const host = ensureDesignPdfHost();
      host.innerHTML = buildDesignReportPdfHtml(design);
      host.classList.add('is-rendering-pdf');

      const target = host.querySelector('.mr-guide-pages');
      const safeName = String(design.motorTypeLabel || 'Motor_Rewinding')
        .replace(/[^a-zA-Z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');

      await html2pdf().set({
        margin: 0,
        filename: `EEEGPT_${safeName}_Design_Report.pdf`,
        image: { type: 'jpeg', quality: 0.96 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      }).from(target).save();

      host.classList.remove('is-rendering-pdf');
      notify('✅ Design Report PDF downloaded!');
    } catch (err) {
      const host = document.getElementById('mrDesignPrintHost');
      if (host) host.classList.remove('is-rendering-pdf');
      printRewindingDesignPdf();
    }
  }

  async function printRewindingDesignPdf() {
    const design = global.__lastMrDesignResult;
    if (!design) {
      alert('প্রথমে একটি ডিজাইন তৈরি করুন।');
      return;
    }
    const helpers = global.__mrPdfHelpers || {};
    if (typeof helpers.ensureQrLib === 'function') await helpers.ensureQrLib().catch(() => {});
    const host = ensureDesignPdfHost();
    host.innerHTML = buildDesignReportPdfHtml(design);
    document.body.classList.add('printing-mr-design');
    setTimeout(() => {
      global.print();
      setTimeout(() => document.body.classList.remove('printing-mr-design'), 600);
    }, 120);
  }

  global.downloadRewindingDesignPdf = downloadRewindingDesignPdf;
  global.printRewindingDesignPdf = printRewindingDesignPdf;

  async function executeSecureRewindingDesign(payload) {
    const user = global.currentCloudUser;
    if (!user || typeof user.getIdToken !== 'function') {
      showUiBanner('⚠️ ক্যালকুলেশন চালাতে অনুগ্রহ করে প্রথমে Google Sign In করুন।', true);
      return;
    }

   showUiBanner('⏳ Secure Server-এ Winding Design হিসাব হচ্ছে...', false);

    try {
      const token = await user.getIdToken();
      const apiUrl = `${getMrApiBase()}/api/rewinding/calculate`;
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Server Error (${res.status})`);
      }

      if (data.ok === false && data.stagePending) {
        showUiBanner(`ℹ️ ${data.message}`, false);
        return;
      }

      global.__lastMrPayload = payload;
      global.__lastMrDesignResult = data.design;
      global.__lastMrDesignRef = data.historyId || ('EEEGPT-MR-' + String(Date.now()).slice(-6));
      showUiBanner(renderRewindingResultHtml(data.design), false);
    } catch (err) {
      showUiBanner(`❌ ক্যালকুলেশন ব্যর্থ হয়েছে: ${err.message}`, true);
    }
  }

  function hookAuthAutoSync() {
    renderMrAuthBar();
    let retries = 0;
    const waitAuth = setInterval(() => {
      retries++;
      if (global.firebaseAuth && typeof global.firebaseAuth.onAuthStateChanged === 'function') {
        clearInterval(waitAuth);
        if (!global.__mrAuthHooked) {
          global.__mrAuthHooked = true;
          global.firebaseAuth.onAuthStateChanged(() => {
            renderMrAuthBar();
            if (typeof global.refreshMotorRewindingAccess === 'function') {
              global.refreshMotorRewindingAccess();
            }
          });
        }
      } else if (retries > 40) {
        clearInterval(waitAuth);
      }
    }, 250);
  }

  function initVisualObserver() {
    const page = document.getElementById('motorRewindingPage');
    if (!page) return;
    renderMrAuthBar();
    mountVisualUiNow();
    hookAuthAutoSync();
    if (global.MutationObserver && !page.dataset.mrUiObserved) {
      page.dataset.mrUiObserved = '1';
      const obs = new MutationObserver(() => {
        obs.disconnect();
        try {
          renderMrAuthBar();
          mountVisualUiNow();
        } finally {
          obs.observe(page, { childList: true });
        }
      });
      obs.observe(page, { childList: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initVisualObserver);
  } else {
    initVisualObserver();
  }

  global.executeSecureRewindingDesign = executeSecureRewindingDesign;

  global.mountMotorRewindingVisualUI = mountVisualUiNow;
  global.setMrInputMethod = setMrInputMethod;
  global.onMrMotorTypeChange = onMrMotorTypeChange;
  global.onMrPhaseSync = onMrPhaseSync;
  global.setMrFieldHelp = setMrFieldHelp;
  global.updateMrAirGapPreview = updateMrAirGapPreview;
  global.loadMrSampleInput = loadMrSampleInput;
  function reopenMrSavedDesign(item) {
    if (!item || !item.inputs) return;
    mrUiState.motorType = item.motorType || item.inputs.motorType || '1ph_cap_run';
    mrUiState.method = item.method || item.inputs.method || 'A';
    rerenderVisualBody();

    const inp = item.inputs;
    const setVal = (id, v) => {
      const el = document.getElementById(id);
      if (el && v !== undefined && v !== null) el.value = v;
    };

    if (mrUiState.method === 'A') {
      setVal('mrA_power', inp.power);
      setVal('mrA_powerUnit', inp.powerUnit);
      setVal('mrA_volt', inp.voltage);
      setVal('mrA_amp', inp.current);
      setVal('mrA_rpm', inp.rpm);
      setVal('mrA_poles', inp.poles);
      setVal('mrA_freq', inp.freq);
      setVal('mrA_phase', inp.phase);
      onMrPhaseSync();
      setVal('mrA_conn', inp.connection);
      setVal('mrA_slots', inp.slots);
      setVal('mrA_insClass', inp.insulationClass);
    } else if (mrUiState.method === 'B') {
      setVal('mrB_slots', inp.slots);
      setVal('mrB_poles', inp.poles);
      setVal('mrB_pitch', inp.pitch);
      setVal('mrB_turns', inp.turns);
      setVal('mrB_gauge', inp.wireGauge);
      setVal('mrB_gaugeUnit', inp.wireGaugeUnit);
      setVal('mrB_parallel', inp.parallel);
      setVal('mrB_windingType', inp.windingType);
      setVal('mrB_conn', inp.connection);
      setVal('mrB_auxTurns', inp.auxTurns);
      setVal('mrB_auxPitch', inp.auxPitch);
      setVal('mrB_auxGauge', inp.auxGauge);
      setVal('mrB_capUf', inp.capUf);
    } else if (mrUiState.method === 'C') {
      setVal('mrC_boreId', inp.boreId);
      setVal('mrC_coreLen', inp.coreLen);
      setVal('mrC_slots', inp.slots);
      setVal('mrC_rotorOd', inp.rotorOd);
      setVal('mrC_slotDepth', inp.slotDepth);
      setVal('mrC_slotWidth', inp.slotWidth);
      setVal('mrC_toothWidth', inp.toothWidth);
      setVal('mrC_volt', inp.voltage);
      setVal('mrC_poles', inp.poles);
      setVal('mrC_targetPower', inp.targetPower);
      setVal('mrC_targetUnit', inp.targetUnit);
      setVal('mrC_duty', inp.duty);
      setVal('mrC_conn', inp.connection);
      setVal('mrC_layer', inp.windingLayer);
      updateMrAirGapPreview();
    }

    const host = document.getElementById('mrVisualUiMount');
    if (host) host.scrollIntoView({ behavior: 'smooth', block: 'start' });
    submitMrVisualInputs();
  }

  global.reopenMrSavedDesign = reopenMrSavedDesign;
  global.submitMrVisualInputs = submitMrVisualInputs;
  global.clearMrVisualInputs = clearMrVisualInputs;
  global.validateAndBuildRewindingPayload = validateAndBuildRewindingPayload;
})(window);