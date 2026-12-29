/* =========================================================
   EEEGPT VIRTUAL PLC LAB — STAGE 05
   I/O Simulation Lab (Momentary PB, Toggle, Sensor, Motor,
   Relay, Lamp, Valve, Analog 4-20mA / 0-10V -> D7/D8/D9)
   + Fixed Multi-Page A4 PDF (Header, Footer & Install Guide)
========================================================= */

const PLC_STORAGE_KEY = 'eeegpt_plc_lab_project_v2';

const PLC_ADDR_PRESETS = {
  inputs: ['I0.0', 'I0.1', 'I0.2', 'I0.3', 'I0.4', 'I0.5', 'I0.6', 'I0.7'],
  outputs: ['Q0.0', 'Q0.1', 'Q0.2', 'Q0.3', 'Q0.4', 'Q0.5', 'Q0.6', 'Q0.7'],
  memory: ['M0.0', 'M0.1', 'M0.2', 'M0.3', 'M0.4', 'M0.5', 'M0.6', 'M0.7'],
  timers: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6'],
  counters: ['C1', 'C2', 'C3', 'C4'],
  registers: ['D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9']
};

const plcState = {
  uiMode: 'auto',
  activeMobileTab: 'ladder',
  activeDesktopTab: 'ladder',
  learnSubTab: 'brands',     // 'brands' | 'lessons' | 'quiz'
  quizAnswers: {},
  hmiScreen: 'conveyor',    // 'conveyor' | 'tank' | 'custom'
  hmiDesignMode: false,
  hmiWidgets: [
    { id: 'hw1', type: 'button', label: 'START PB', addr: 'I0.0', mode: 'pb_no', color: '#16a34a' },
    { id: 'hw2', type: 'button', label: 'STOP NC', addr: 'I0.1', mode: 'pb_nc', color: '#dc2626' },
    { id: 'hw3', type: 'motor', label: 'Main Motor', addr: 'Q0.0', color: '#16a34a' },
    { id: 'hw4', type: 'lamp', label: 'Ready Lamp', addr: 'Q0.1', color: '#22c55e' },
    { id: 'hw5', type: 'gauge', label: 'Analog AI0', addr: 'D8', min: 0, max: 100, unit: '%' },
    { id: 'hw6', type: 'bar', label: 'Tank / Level', addr: 'D8', min: 0, max: 100, unit: '%' },
    { id: 'hw7', type: 'num', label: 'Counter C1', addr: 'C1', editable: false }
  ],
  simMode: 'stop',
  simSpeed: 1,
  scanTimer: null,
  lastTickAt: 0,
  scanCount: 0,
  lastScanMs: 0,
  stepRungIdx: 0,
  activeStepRungId: null,
  brand: 'IEC-Generic',
  projectName: 'Motor_StartStop_Timer',
  leftDockOpen: true,
  rightDockOpen: true,
  vbW: 820,
  vbH: 480,
  cam: { x: 0, y: 0, zoom: 1 },
  isPanning: false,
  panStart: null,
  selectedRungId: 'r1',
  selectedNodeId: null,
  selectedLoc: null,
  rungLayouts: [],
  flowByRung: new Map(),
  edgePrev: new Map(),
  diagnostics: [],
  history: [],
  historyIdx: -1,
  _isPrinting: false,
  _heldInput: null,
  inputs: {
    'I0.0': false, 'I0.1': true, 'I0.2': false, 'I0.3': false,
    'I0.4': false, 'I0.5': false, 'I0.6': false, 'I0.7': false
  },
  inputMeta: {
    'I0.0': { mode: 'pb_no', label: 'START_PB' },
    'I0.1': { mode: 'pb_nc', label: 'STOP_NC' },
    'I0.2': { mode: 'sensor', label: 'PROX_SENS' },
    'I0.3': { mode: 'toggle', label: 'AUTO_SW' },
    'I0.4': { mode: 'toggle', label: 'FLOAT_SW' },
    'I0.5': { mode: 'toggle', label: 'LIMIT_SW' },
    'I0.6': { mode: 'toggle', label: 'AUX_IN6' },
    'I0.7': { mode: 'toggle', label: 'AUX_IN7' }
  },
  outputs: {
    'Q0.0': false, 'Q0.1': false, 'Q0.2': false, 'Q0.3': false,
    'Q0.4': false, 'Q0.5': false, 'Q0.6': false, 'Q0.7': false
  },
  outputMeta: {
    'Q0.0': { device: 'motor', label: 'MOTOR_KM1' },
    'Q0.1': { device: 'lamp', label: 'RUN_LAMP' },
    'Q0.2': { device: 'alarm', label: 'ALARM_BZ' },
    'Q0.3': { device: 'valve', label: 'VALVE_SOL' },
    'Q0.4': { device: 'relay', label: 'RELAY_K4' },
    'Q0.5': { device: 'lamp', label: 'PILOT_5' },
    'Q0.6': { device: 'lamp', label: 'PILOT_6' },
    'Q0.7': { device: 'lamp', label: 'PILOT_7' }
  },
  analog: {
    ai0: 35,  // 0-100% -> writes to D8
    ai1: 50   // 0-100% -> writes to D9
  },
  memory: {
    'M0.0': false, 'M0.1': false, 'M0.2': false, 'M0.3': false,
    'M0.4': false, 'M0.5': false, 'M0.6': false, 'M0.7': false
  },
  registers: {
    'D0': 0, 'D1': 0, 'D2': 0, 'D3': 0, 'D4': 0,
    'D5': 0, 'D6': 0, 'D7': 0, 'D8': 35, 'D9': 50
  },
  timers: {},
  counters: {},
  rungs: []
};

function plcEsc(str) {
  return String(str || '').replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function plcUid(prefix = 'id') {
  return prefix + '_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 999);
}

/* =========================================================
   PRESETS & UNDO / REDO HISTORY
========================================================= */
function getPlcPresetData(name) {
  if (name === 'blank') {
    return {
      projectName: 'New_PLC_Project',
      rungs: [
        {
          id: plcUid('r'),
          comment: 'Rung 001 — Tap Toolbox to add Contacts & Coils',
          branches: [[{ id: plcUid('n'), kind: 'NO', addr: 'I0.0', label: 'IN_1' }]],
          seriesPost: [],
          outputs: [{ id: plcUid('n'), kind: 'COIL', addr: 'Q0.0', label: 'OUT_1' }]
        }
      ]
    };
  }
  if (name === 'rev') {
    return {
      projectName: 'Forward_Reverse_Interlock',
      rungs: [
        {
          id: plcUid('r'),
          comment: 'Forward Motor Control with Reverse Interlock',
          branches: [
            [{ id: plcUid('n'), kind: 'NO', addr: 'I0.0', label: 'FWD_PB' }],
            [{ id: plcUid('n'), kind: 'NO', addr: 'Q0.0', label: 'FWD_SEAL' }]
          ],
          seriesPost: [
            { id: plcUid('n'), kind: 'NO', addr: 'I0.1', label: 'STOP_OK' },
            { id: plcUid('n'), kind: 'NC', addr: 'Q0.1', label: 'REV_LOCK' }
          ],
          outputs: [{ id: plcUid('n'), kind: 'COIL', addr: 'Q0.0', label: 'FWD_KM1' }]
        },
        {
          id: plcUid('r'),
          comment: 'Reverse Motor Control with Forward Interlock',
          branches: [
            [{ id: plcUid('n'), kind: 'NO', addr: 'I0.2', label: 'REV_PB' }],
            [{ id: plcUid('n'), kind: 'NO', addr: 'Q0.1', label: 'REV_SEAL' }]
          ],
          seriesPost: [
            { id: plcUid('n'), kind: 'NO', addr: 'I0.1', label: 'STOP_OK' },
            { id: plcUid('n'), kind: 'NC', addr: 'Q0.0', label: 'FWD_LOCK' }
          ],
          outputs: [{ id: plcUid('n'), kind: 'COIL', addr: 'Q0.1', label: 'REV_KM2' }]
        }
      ]
    };
  }
  if (name === 'tank') {
    return {
      projectName: 'Auto_Water_Tank_Control',
      rungs: [
        {
          id: plcUid('r'),
          comment: 'Auto Pump Start on Low Level (I0.0) & Stop at High (I0.1)',
          branches: [
            [{ id: plcUid('n'), kind: 'NO', addr: 'I0.0', label: 'LOW_LVL' }],
            [{ id: plcUid('n'), kind: 'NO', addr: 'Q0.0', label: 'PUMP_SEAL' }]
          ],
          seriesPost: [{ id: plcUid('n'), kind: 'NO', addr: 'I0.1', label: 'HIGH_OK' }],
          outputs: [
            { id: plcUid('n'), kind: 'COIL', addr: 'Q0.0', label: 'PUMP_ON' },
            { id: plcUid('n'), kind: 'COIL', addr: 'Q0.1', label: 'RUN_LED' }
          ]
        },
        {
          id: plcUid('r'),
          comment: 'Dry-Run Fault Alarm Timer (5s)',
          branches: [
            [
              { id: plcUid('n'), kind: 'NO', addr: 'Q0.0', label: 'PUMP_ON' },
              { id: plcUid('n'), kind: 'NC', addr: 'I0.2', label: 'FLOW_SW' }
            ]
          ],
          seriesPost: [],
          outputs: [{ id: plcUid('n'), kind: 'TON', addr: 'T1', label: 'DRY_TMR', pt: 5.0 }]
        },
        {
          id: plcUid('r'),
          comment: 'Timer T1 Done -> Fault Buzzer Q0.2',
          branches: [[{ id: plcUid('n'), kind: 'NO', addr: 'T1', label: 'T1_DONE' }]],
          seriesPost: [],
          outputs: [{ id: plcUid('n'), kind: 'COIL', addr: 'Q0.2', label: 'ALARM_BZ' }]
        }
      ]
    };
  }
  if (name === 'batch') {
    return {
      projectName: 'Batch_Counter_Math_Demo',
      rungs: [
        {
          id: plcUid('r'),
          comment: 'Rising Edge Sensor I0.0 increments D0 (+1)',
          branches: [[{ id: plcUid('n'), kind: 'P', addr: 'I0.0', label: 'PART_IN' }]],
          seriesPost: [],
          outputs: [{ id: plcUid('n'), kind: 'MATH', op: 'ADD', srcA: 'D0', srcB: '1', dst: 'D0', addr: 'D0', label: 'INC_D0' }]
        },
        {
          id: plcUid('r'),
          comment: 'Compare D0 >= 5 -> Turn ON Batch Complete (Q0.0)',
          branches: [[{ id: plcUid('n'), kind: 'CMP', cmpOp: '>=', left: 'D0', right: '5', addr: 'D0', label: 'TARGET_5' }]],
          seriesPost: [],
          outputs: [{ id: plcUid('n'), kind: 'COIL', addr: 'Q0.0', label: 'BATCH_OK' }]
        },
        {
          id: plcUid('r'),
          comment: 'Reset Button (I0.2) -> MOV 0 into D0',
          branches: [[{ id: plcUid('n'), kind: 'NO', addr: 'I0.2', label: 'RESET_PB' }]],
          seriesPost: [],
          outputs: [{ id: plcUid('n'), kind: 'MOV', src: '0', dst: 'D0', addr: 'D0', label: 'CLR_D0' }]
        }
      ]
    };
  }
  if (name === 'analog') {
    return {
      projectName: 'Analog_Temp_VFD_Control',
      rungs: [
        {
          id: plcUid('r'),
          comment: 'Temp Sensor AI0 (D8) >= 60% -> Start Cooling Motor (Q0.0)',
          branches: [[{ id: plcUid('n'), kind: 'CMP', cmpOp: '>=', left: 'D8', right: '60', addr: 'D8', label: 'TEMP_HI' }]],
          seriesPost: [{ id: plcUid('n'), kind: 'NO', addr: 'I0.1', label: 'ESTOP_OK' }],
          outputs: [
            { id: plcUid('n'), kind: 'COIL', addr: 'Q0.0', label: 'COOL_FAN' },
            { id: plcUid('n'), kind: 'MOV', src: 'D8', dst: 'D7', addr: 'D7', label: 'VFD_SPD' }
          ]
        },
        {
          id: plcUid('r'),
          comment: 'High Temp Alarm AI0 (D8) >= 85% -> Alarm Lamp (Q0.2)',
          branches: [[{ id: plcUid('n'), kind: 'CMP', cmpOp: '>=', left: 'D8', right: '85', addr: 'D8', label: 'OVER_TMP' }]],
          seriesPost: [],
          outputs: [{ id: plcUid('n'), kind: 'COIL', addr: 'Q0.2', label: 'ALARM_BZ' }]
        },
        {
          id: plcUid('r'),
          comment: 'Motor Stopped -> Set VFD Analog Output (D7) = 0',
          branches: [[{ id: plcUid('n'), kind: 'NC', addr: 'Q0.0', label: 'FAN_OFF' }]],
          seriesPost: [],
          outputs: [{ id: plcUid('n'), kind: 'MOV', src: '0', dst: 'D7', addr: 'D7', label: 'ZERO_AQ' }]
        }
      ]
    };
  }

  return {
    projectName: 'Motor_StartStop_Timer',
    rungs: [
      {
        id: 'r1',
        comment: 'DOL Motor Start (I0.0) / Stop (I0.1 NC) Seal-In Latch',
        branches: [
          [{ id: 'n1', kind: 'NO', addr: 'I0.0', label: 'START_PB' }],
          [{ id: 'n4', kind: 'NO', addr: 'Q0.0', label: 'SEAL_IN' }]
        ],
        seriesPost: [{ id: 'n2', kind: 'NO', addr: 'I0.1', label: 'STOP_NC_IN' }],
        outputs: [{ id: 'n3', kind: 'COIL', addr: 'Q0.0', label: 'MOTOR_KM1' }]
      },
      {
        id: 'r2',
        comment: 'Motor Running -> 5s On-Delay Timer (T1)',
        branches: [[{ id: 'n5', kind: 'NO', addr: 'Q0.0', label: 'MOTOR_RUN' }]],
        seriesPost: [],
        outputs: [{ id: 'n6', kind: 'TON', addr: 'T1', label: 'DELAY_5S', pt: 5.0 }]
      },
      {
        id: 'r3',
        comment: 'Timer T1 Done -> Auto Ready Lamp (Q0.1)',
        branches: [[{ id: 'n7', kind: 'NO', addr: 'T1', label: 'T1_DONE' }]],
        seriesPost: [],
        outputs: [{ id: 'n8', kind: 'COIL', addr: 'Q0.1', label: 'READY_LAMP' }]
      },
      {
        id: 'r4',
        comment: 'Sensor Pulse (I0.2) -> Batch Counter C1 (PV = 5)',
        branches: [[{ id: 'n9', kind: 'NO', addr: 'I0.2', label: 'PROX_SENS' }]],
        seriesPost: [],
        outputs: [{ id: 'n10', kind: 'CTU', addr: 'C1', label: 'PART_CNT', pv: 5 }]
      },
      {
        id: 'r5',
        comment: 'Counter C1 Done -> Batch Full Output (Q0.2)',
        branches: [[{ id: 'n12', kind: 'NO', addr: 'C1', label: 'C1_DONE' }]],
        seriesPost: [],
        outputs: [{ id: 'n13', kind: 'COIL', addr: 'Q0.2', label: 'BATCH_FULL' }]
      }
    ]
  };
}

function pushPlcHistory() {
  const snap = JSON.stringify({
    projectName: plcState.projectName,
    brand: plcState.brand,
    rungs: plcState.rungs
  });
  if (plcState.historyIdx >= 0 && plcState.history[plcState.historyIdx] === snap) return;
  plcState.history = plcState.history.slice(0, plcState.historyIdx + 1);
  plcState.history.push(snap);
  if (plcState.history.length > 40) plcState.history.shift();
  plcState.historyIdx = plcState.history.length - 1;
}

function undoPlc() {
  if (plcState.simMode !== 'stop' || plcState.historyIdx <= 0) return;
  plcState.historyIdx--;
  const data = JSON.parse(plcState.history[plcState.historyIdx]);
  plcState.projectName = data.projectName;
  plcState.brand = data.brand || plcState.brand;
  plcState.rungs = data.rungs;
  plcState.selectedNodeId = null;
  plcState.selectedLoc = null;
  if (plcState.rungs.length > 0 && !plcState.rungs.some(r => r.id === plcState.selectedRungId)) {
    plcState.selectedRungId = plcState.rungs[0].id;
  }
  renderPlcAll();
}

function redoPlc() {
  if (plcState.simMode !== 'stop' || plcState.historyIdx >= plcState.history.length - 1) return;
  plcState.historyIdx++;
  const data = JSON.parse(plcState.history[plcState.historyIdx]);
  plcState.projectName = data.projectName;
  plcState.brand = data.brand || plcState.brand;
  plcState.rungs = data.rungs;
  plcState.selectedNodeId = null;
  plcState.selectedLoc = null;
  renderPlcAll();
}

function loadPlcPreset(name) {
  togglePlcMenu(true);
  stopPlcExecution();
  const data = getPlcPresetData(name);
  plcState.projectName = data.projectName;
  plcState.rungs = data.rungs;
  plcState.selectedRungId = plcState.rungs[0]?.id || null;
  plcState.selectedNodeId = null;
  plcState.selectedLoc = null;
  plcState.history = [];
  plcState.historyIdx = -1;
  pushPlcHistory();
  renderPlcAll();
  requestAnimationFrame(() => plcFitToScreen());
}

/* =========================================================
   UI MODE, DOCKS, TABS & MENU
========================================================= */
function getPlcResolvedMode() {
  if (plcState.uiMode === 'mobile' || plcState.uiMode === 'desktop') return plcState.uiMode;
  return window.innerWidth >= 860 ? 'desktop' : 'mobile';
}

function setPlcUiMode(mode) {
  plcState.uiMode = mode;
  applyPlcUiLayout();
  requestAnimationFrame(() => {
    syncPlcViewBox();
    renderPlcAll();
  });
}

function togglePlcUiMode() {
  const cur = getPlcResolvedMode();
  setPlcUiMode(cur === 'desktop' ? 'mobile' : 'desktop');
}

function applyPlcUiLayout() {
  const page = document.getElementById('plcLabPage');
  if (!page) return;
  const mode = getPlcResolvedMode();
  page.classList.toggle('plc-is-desktop', mode === 'desktop');
  page.classList.toggle('plc-is-mobile', mode === 'mobile');
  page.classList.toggle('plc-is-running', plcState.simMode !== 'stop');

  const btn = document.getElementById('plcUiSwitchBtn');
  if (btn) {
    btn.innerHTML = mode === 'desktop'
      ? '<span>📱</span><small>Mobile</small>'
      : '<span>🖥️</span><small>Desktop</small>';
    btn.title = mode === 'desktop' ? 'Switch to Mobile UI' : 'Switch to Desktop IDE';
  }
}

function togglePlcDock(side) {
  if (side === 'left') plcState.leftDockOpen = !plcState.leftDockOpen;
  if (side === 'right') plcState.rightDockOpen = !plcState.rightDockOpen;
  const leftEl = document.getElementById('plcLeftDock');
  const rightEl = document.getElementById('plcRightDock');
  if (leftEl) leftEl.classList.toggle('collapsed', !plcState.leftDockOpen);
  if (rightEl) rightEl.classList.toggle('collapsed', !plcState.rightDockOpen);
  requestAnimationFrame(() => syncPlcViewBox());
}

function togglePlcMenu(forceClose) {
  const menu = document.getElementById('plcOverflowMenu');
  if (!menu) return;
  if (forceClose === true) menu.classList.add('hidden');
  else menu.classList.toggle('hidden');
}

function setPlcMobileTab(tab) {
  plcState.activeMobileTab = tab;
  document.querySelectorAll('.plc-mob-tab').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tab);
  });
  document.querySelectorAll('.plc-mob-panel').forEach(p => {
    p.classList.toggle('hidden', p.dataset.panel !== tab);
  });
  const mobLangBar = document.querySelector('.plc-mob-lang-bar');
  if (mobLangBar) mobLangBar.classList.toggle('hidden', tab !== 'ladder');

  if (tab === 'ladder') {
    setPlcDesktopLang(plcState.activeDesktopTab === 'hmi' || plcState.activeDesktopTab === 'learn' ? 'ladder' : plcState.activeDesktopTab);
  } else if (tab === 'hmi' && typeof renderPlcHmiHtml === 'function') {
    renderPlcHmiHtml('plcMobHmiWrap');
  } else if (tab === 'learn' && typeof renderPlcLearnHtml === 'function') {
    renderPlcLearnHtml('plcMobLearnWrap');
  } else if (tab === 'monitor') {
    renderPlcMonitorHtml('plcMobMonitorWrap');
  } else if (tab === 'iolab') {
    renderPlcIoLabHtml('plcMobIoLabWrap');
  } else if (tab === 'hmi') {
    renderPlcHmiHtml('plcMobHmiWrap');
  } else if (tab === 'learn') {
    renderPlcLearnHtml('plcMobLearnWrap');
  }
}

function setPlcDesktopLang(lang) {
  plcState.activeDesktopTab = lang;
  document.querySelectorAll('.plc-lang-tab').forEach(b => {
    b.classList.toggle('active', b.dataset.lang === lang);
  });
  const canvasWrap = document.getElementById('plcCanvasWrap');
  const stubWrap = document.getElementById('plcStageStubPanel');
  if (!canvasWrap || !stubWrap) return;

  if (lang === 'ladder') {
    canvasWrap.classList.remove('hidden');
    stubWrap.classList.add('hidden');
    requestAnimationFrame(() => {
      syncPlcViewBox();
      renderPlcLadderSvg();
    });
  } else if (lang === 'fbd') {
    canvasWrap.classList.add('hidden');
    stubWrap.classList.remove('hidden');
    renderPlcFbdView('plcStageStubPanel');
  } else if (lang === 'st') {
    canvasWrap.classList.add('hidden');
    stubWrap.classList.remove('hidden');
    renderPlcStView('plcStageStubPanel');
  } else if (lang === 'sfc') {
    canvasWrap.classList.add('hidden');
    stubWrap.classList.remove('hidden');
    renderPlcSfcView('plcStageStubPanel');
  } else if (lang === 'projects') {
    canvasWrap.classList.add('hidden');
    stubWrap.classList.remove('hidden');
    renderPlcProjectsHtml('plcStageStubPanel');
  } else if (lang === 'vfd') {
    canvasWrap.classList.add('hidden');
    stubWrap.classList.remove('hidden');
    renderPlcVfdCommHtml('plcStageStubPanel');
  } else if (lang === 'ai') {
    canvasWrap.classList.add('hidden');
    stubWrap.classList.remove('hidden');
    renderPlcAiAssistantHtml('plcStageStubPanel');
  } else if (lang === 'hmi' && typeof renderPlcHmiHtml === 'function') {
    canvasWrap.classList.add('hidden');
    stubWrap.classList.remove('hidden');
    renderPlcHmiHtml('plcStageStubPanel');
  } else if (lang === 'learn' && typeof renderPlcLearnHtml === 'function') {
    canvasWrap.classList.add('hidden');
    stubWrap.classList.remove('hidden');
    renderPlcLearnHtml('plcStageStubPanel');
  }
}

function setPlcBrand(brand) {
  plcState.brand = brand;
  const sel = document.getElementById('plcBrandSelect');
  if (sel) sel.value = brand;
  const mobSel = document.getElementById('plcLearnBrandSelect');
  if (mobSel) mobSel.value = brand;
  pushPlcHistory();
  renderPlcAll();
  if (plcState.activeMobileTab === 'learn' && getPlcResolvedMode() === 'mobile') {
    renderPlcLearnHtml('plcMobLearnWrap');
  } else if (plcState.activeDesktopTab === 'learn' && getPlcResolvedMode() === 'desktop') {
    renderPlcLearnHtml('plcStageStubPanel');
  }
}

function renamePlcProject() {
  if (plcState.simMode !== 'stop') return;
  const next = prompt('Project Name:', plcState.projectName);
  if (next !== null && next.trim()) {
    plcState.projectName = next.trim().slice(0, 40);
    pushPlcHistory();
    renderPlcAll();
  }
}

/* =========================================================
   LADDER LOGIC EDITOR ACTIONS
========================================================= */
function getSelectedRung() {
  return plcState.rungs.find(r => r.id === plcState.selectedRungId) || plcState.rungs[0] || null;
}

function addPlcRung() {
  if (plcState.simMode !== 'stop') {
    alert('এডিট করতে আগে STOP বাটনে ক্লিক করুন।');
    return;
  }
  const num = String(plcState.rungs.length + 1).padStart(3, '0');
  const newRung = {
    id: plcUid('r'),
    comment: `Rung ${num}`,
    branches: [[{ id: plcUid('n'), kind: 'NO', addr: 'I0.0', label: 'INPUT' }]],
    seriesPost: [],
    outputs: [{ id: plcUid('n'), kind: 'COIL', addr: 'Q0.0', label: 'OUTPUT' }]
  };
  const idx = plcState.rungs.findIndex(r => r.id === plcState.selectedRungId);
  if (idx >= 0) plcState.rungs.splice(idx + 1, 0, newRung);
  else plcState.rungs.push(newRung);

  plcState.selectedRungId = newRung.id;
  plcState.selectedNodeId = null;
  plcState.selectedLoc = null;
  pushPlcHistory();
  renderPlcAll();
}

function moveSelectedPlcRung(dir) {
  if (plcState.simMode !== 'stop') return;
  const idx = plcState.rungs.findIndex(r => r.id === plcState.selectedRungId);
  if (idx < 0) return;
  const target = idx + dir;
  if (target < 0 || target >= plcState.rungs.length) return;
  const [moved] = plcState.rungs.splice(idx, 1);
  plcState.rungs.splice(target, 0, moved);
  pushPlcHistory();
  renderPlcAll();
}

function addPlcParallelBranch() {
  if (plcState.simMode !== 'stop') {
    alert('এডিট করতে আগে STOP বাটনে ক্লিক করুন।');
    return;
  }
  const rung = getSelectedRung();
  if (!rung) return;
  rung.branches.push([{ id: plcUid('n'), kind: 'NO', addr: 'M0.0', label: 'BRANCH' }]);
  const newBrIdx = rung.branches.length - 1;
  const newNode = rung.branches[newBrIdx][0];
  plcState.selectedNodeId = newNode.id;
  plcState.selectedLoc = { rungId: rung.id, zone: 'branch', branchIdx: newBrIdx, nodeIdx: 0 };
  pushPlcHistory();
  renderPlcAll();
}

function addPlcParallelOutput() {
  if (plcState.simMode !== 'stop') {
    alert('এডিট করতে আগে STOP বাটনে ক্লিক করুন।');
    return;
  }
  const rung = getSelectedRung();
  if (!rung) return;
  const node = { id: plcUid('n'), kind: 'COIL', addr: 'Q0.1', label: 'OUT_2' };
  rung.outputs.push(node);
  plcState.selectedNodeId = node.id;
  plcState.selectedLoc = { rungId: rung.id, zone: 'output', branchIdx: 0, nodeIdx: rung.outputs.length - 1 };
  pushPlcHistory();
  renderPlcAll();
}

function insertPlcElement(kind) {
  if (plcState.simMode !== 'stop') {
    alert('নতুন এলিমেন্ট যোগ করতে আগে STOP মোডে যান।');
    return;
  }
  let rung = getSelectedRung();
  if (!rung) {
    addPlcRung();
    rung = getSelectedRung();
  }

  const isOutputKind = ['COIL', 'SET', 'RST', 'TON', 'TOF', 'TP', 'CTU', 'CTD', 'MOV', 'MATH'].includes(kind);
  const defaults = {
    NO: { addr: 'I0.0', label: 'IN_NO' },
    NC: { addr: 'I0.1', label: 'IN_NC' },
    P: { addr: 'I0.0', label: 'RISE_P' },
    N: { addr: 'I0.0', label: 'FALL_N' },
    CMP: { addr: 'D8', cmpOp: '>=', left: 'D8', right: '60', label: 'CMP' },
    COIL: { addr: 'Q0.0', label: 'OUT' },
    SET: { addr: 'Q0.0', label: 'SET_OUT' },
    RST: { addr: 'Q0.0', label: 'RST_OUT' },
    TON: { addr: 'T1', label: 'TIMER_ON', pt: 5.0 },
    TOF: { addr: 'T2', label: 'TIMER_OFF', pt: 3.0 },
    TP: { addr: 'T3', label: 'PULSE_TMR', pt: 2.0 },
    CTU: { addr: 'C1', label: 'CNT_UP', pv: 5 },
    CTD: { addr: 'C2', label: 'CNT_DN', pv: 5 },
    MOV: { addr: 'D0', src: '10', dst: 'D0', label: 'MOV_VAL' },
    MATH: { addr: 'D0', op: 'ADD', srcA: 'D0', srcB: '1', dst: 'D0', label: 'ADD_D0' }
  }[kind] || { addr: 'M0.0', label: 'TAG' };

  const newNode = { id: plcUid('n'), kind, ...defaults };
  const loc = plcState.selectedLoc && plcState.selectedLoc.rungId === rung.id ? plcState.selectedLoc : null;

  if (isOutputKind) {
    if (loc && loc.zone === 'output') {
      rung.outputs.splice(loc.nodeIdx + 1, 0, newNode);
      plcState.selectedLoc = { rungId: rung.id, zone: 'output', branchIdx: 0, nodeIdx: loc.nodeIdx + 1 };
    } else {
      rung.outputs.push(newNode);
      plcState.selectedLoc = { rungId: rung.id, zone: 'output', branchIdx: 0, nodeIdx: rung.outputs.length - 1 };
    }
  } else {
    if (loc && loc.zone === 'post') {
      rung.seriesPost.splice(loc.nodeIdx + 1, 0, newNode);
      plcState.selectedLoc = { rungId: rung.id, zone: 'post', branchIdx: 0, nodeIdx: loc.nodeIdx + 1 };
    } else if (loc && loc.zone === 'branch' && rung.branches[loc.branchIdx]) {
      rung.branches[loc.branchIdx].splice(loc.nodeIdx + 1, 0, newNode);
      plcState.selectedLoc = { rungId: rung.id, zone: 'branch', branchIdx: loc.branchIdx, nodeIdx: loc.nodeIdx + 1 };
    } else {
      if (!rung.branches[0]) rung.branches[0] = [];
      rung.branches[0].push(newNode);
      plcState.selectedLoc = { rungId: rung.id, zone: 'branch', branchIdx: 0, nodeIdx: rung.branches[0].length - 1 };
    }
  }

  plcState.selectedNodeId = newNode.id;
  pushPlcHistory();
  renderPlcAll();
}

function deleteSelectedPlcItem() {
  if (plcState.simMode !== 'stop') return;
  const rung = getSelectedRung();
  if (!rung) return;

  if (plcState.selectedNodeId && plcState.selectedLoc && plcState.selectedLoc.rungId === rung.id) {
    const loc = plcState.selectedLoc;
    if (loc.zone === 'branch' && rung.branches[loc.branchIdx]) {
      rung.branches[loc.branchIdx].splice(loc.nodeIdx, 1);
      if (rung.branches[loc.branchIdx].length === 0 && rung.branches.length > 1) {
        rung.branches.splice(loc.branchIdx, 1);
      }
    } else if (loc.zone === 'post') {
      rung.seriesPost.splice(loc.nodeIdx, 1);
    } else if (loc.zone === 'output') {
      rung.outputs.splice(loc.nodeIdx, 1);
    }
    plcState.selectedNodeId = null;
    plcState.selectedLoc = null;
    pushPlcHistory();
    renderPlcAll();
    return;
  }

  if (plcState.rungs.length <= 1) {
    alert('সর্বনিম্ন ১টি Rung থাকতে হবে।');
    return;
  }
  if (!confirm('Selected Rung-টি কি ডিলিট করতে চান?')) return;
  const idx = plcState.rungs.findIndex(r => r.id === rung.id);
  plcState.rungs.splice(idx, 1);
  plcState.selectedRungId = plcState.rungs[Math.max(0, idx - 1)]?.id || null;
  plcState.selectedNodeId = null;
  plcState.selectedLoc = null;
  pushPlcHistory();
  renderPlcAll();
}

function findNodeById(nodeId) {
  for (const r of plcState.rungs) {
    for (let bi = 0; bi < r.branches.length; bi++) {
      const ni = r.branches[bi].findIndex(n => n.id === nodeId);
      if (ni >= 0) return { rung: r, zone: 'branch', branchIdx: bi, nodeIdx: ni, node: r.branches[bi][ni] };
    }
    const pi = r.seriesPost.findIndex(n => n.id === nodeId);
    if (pi >= 0) return { rung: r, zone: 'post', branchIdx: 0, nodeIdx: pi, node: r.seriesPost[pi] };
    const oi = r.outputs.findIndex(n => n.id === nodeId);
    if (oi >= 0) return { rung: r, zone: 'output', branchIdx: 0, nodeIdx: oi, node: r.outputs[oi] };
  }
  return null;
}

/* =========================================================
   ELEMENT & RUNG INSPECTOR MODAL
========================================================= */
function openPlcInspectorModal() {
  if (plcState.simMode !== 'stop') {
    alert('এডিট করতে আগে STOP বাটনে ক্লিক করুন।');
    return;
  }
  const modal = document.getElementById('plcInspectorModal');
  const title = document.getElementById('plcInspTitle');
  const body = document.getElementById('plcInspBody');
  if (!modal || !title || !body) return;

  const found = plcState.selectedNodeId ? findNodeById(plcState.selectedNodeId) : null;
  if (found) {
    const n = found.node;
    const isOut = found.zone === 'output';
    const typeOpts = isOut
      ? ['COIL', 'SET', 'RST', 'TON', 'TOF', 'TP', 'CTU', 'CTD', 'MOV', 'MATH']
      : ['NO', 'NC', 'P', 'N', 'CMP'];

    const addrList = [
      ...PLC_ADDR_PRESETS.inputs,
      ...PLC_ADDR_PRESETS.outputs,
      ...PLC_ADDR_PRESETS.memory,
      ...PLC_ADDR_PRESETS.timers,
      ...PLC_ADDR_PRESETS.counters,
      ...PLC_ADDR_PRESETS.registers
    ];

    title.textContent = `Edit ${n.kind} (${n.addr || n.dst || ''})`;
    body.innerHTML = `
      <div class="plc-insp-grid">
        <div>
          <label for="plcInspKind">Instruction Type</label>
          <select id="plcInspKind" onchange="onPlcInspKindChange()">
            ${typeOpts.map(k => `<option value="${k}" ${n.kind === k ? 'selected' : ''}>${k}</option>`).join('')}
          </select>
        </div>
        <div>
          <label for="plcInspLabel">Tag / Label</label>
          <input id="plcInspLabel" type="text" value="${plcEsc(n.label || '')}" placeholder="e.g. START_PB">
        </div>

        <div id="plcInspStdAddrWrap" class="plc-insp-subgrid">
          <div>
            <label for="plcInspAddrPreset">Quick Address</label>
            <select id="plcInspAddrPreset" onchange="document.getElementById('plcInspAddr').value=this.value">
              <option value="">-- Pick --</option>
              ${addrList.map(a => `<option value="${a}" ${n.addr === a ? 'selected' : ''}>${a}</option>`).join('')}
            </select>
          </div>
          <div>
            <label for="plcInspAddr">Address *</label>
            <input id="plcInspAddr" type="text" value="${plcEsc(n.addr || '')}" placeholder="I0.0 / Q0.0 / T1 / C1 / D0">
          </div>
        </div>

        <div id="plcInspTimerWrap" class="${['TON', 'TOF', 'TP'].includes(n.kind) ? '' : 'hidden'}">
          <label for="plcInspPt">Timer Preset (sec)</label>
          <input id="plcInspPt" type="number" min="0.1" step="0.5" value="${Number(n.pt) || 5}">
        </div>
        <div id="plcInspCounterWrap" class="${['CTU', 'CTD'].includes(n.kind) ? '' : 'hidden'}">
          <label for="plcInspPv">Counter Preset (PV)</label>
          <input id="plcInspPv" type="number" min="1" step="1" value="${Number(n.pv) || 5}">
        </div>

        <div id="plcInspCmpWrap" class="plc-insp-subgrid ${n.kind === 'CMP' ? '' : 'hidden'}">
          <div>
            <label for="plcInspCmpLeft">Left (D8=AI0, C1, T1)</label>
            <input id="plcInspCmpLeft" type="text" value="${plcEsc(n.left || 'D8')}">
          </div>
          <div>
            <label for="plcInspCmpOp">Operator</label>
            <select id="plcInspCmpOp">
              ${['==', '!=', '>', '>=', '<', '<='].map(op => `<option value="${op}" ${(n.cmpOp || '>=') === op ? 'selected' : ''}>${op}</option>`).join('')}
            </select>
          </div>
          <div>
            <label for="plcInspCmpRight">Right (Val / D1)</label>
            <input id="plcInspCmpRight" type="text" value="${plcEsc(n.right ?? '60')}">
          </div>
        </div>

        <div id="plcInspMovWrap" class="plc-insp-subgrid ${n.kind === 'MOV' ? '' : 'hidden'}">
          <div>
            <label for="plcInspMovSrc">Source (Num / D8 / C1)</label>
            <input id="plcInspMovSrc" type="text" value="${plcEsc(n.src ?? '10')}">
          </div>
          <div>
            <label for="plcInspMovDst">Dest Register (D0..D9)</label>
            <input id="plcInspMovDst" type="text" value="${plcEsc(n.dst || 'D0')}">
          </div>
        </div>

        <div id="plcInspMathWrap" class="plc-insp-subgrid ${n.kind === 'MATH' ? '' : 'hidden'}">
          <div>
            <label for="plcInspMathOp">Operation</label>
            <select id="plcInspMathOp">
              ${['ADD', 'SUB', 'MUL', 'DIV'].map(op => `<option value="${op}" ${(n.op || 'ADD') === op ? 'selected' : ''}>${op}</option>`).join('')}
            </select>
          </div>
          <div>
            <label for="plcInspMathA">Input A (D0 / Num)</label>
            <input id="plcInspMathA" type="text" value="${plcEsc(n.srcA || 'D0')}">
          </div>
          <div>
            <label for="plcInspMathB">Input B (1 / D1)</label>
            <input id="plcInspMathB" type="text" value="${plcEsc(n.srcB ?? '1')}">
          </div>
          <div>
            <label for="plcInspMathDst">Dest Register</label>
            <input id="plcInspMathDst" type="text" value="${plcEsc(n.dst || 'D0')}">
          </div>
        </div>
      </div>
      <div class="plc-insp-actions">
        <button type="button" class="plc-btn primary" onclick="savePlcElementProps()">✓ Apply Changes</button>
        <button type="button" class="plc-btn sec" onclick="closePlcInspectorModal()">Cancel</button>
      </div>
    `;
    onPlcInspKindChange();
  } else {
    const rung = getSelectedRung();
    if (!rung) return;
    title.textContent = `Edit Rung Comment`;
    body.innerHTML = `
      <div class="plc-insp-grid">
        <div style="grid-column: 1 / -1;">
          <label for="plcInspRungComment">Rung Comment / Description</label>
          <input id="plcInspRungComment" type="text" value="${plcEsc(rung.comment)}" placeholder="Describe what this rung does...">
        </div>
      </div>
      <div class="plc-insp-actions">
        <button type="button" class="plc-btn primary" onclick="savePlcRungComment()">✓ Save Comment</button>
        <button type="button" class="plc-btn sec" onclick="closePlcInspectorModal()">Cancel</button>
      </div>
    `;
  }
  modal.classList.add('open');
}

function onPlcInspKindChange() {
  const k = document.getElementById('plcInspKind')?.value || '';
  const stdW = document.getElementById('plcInspStdAddrWrap');
  const tw = document.getElementById('plcInspTimerWrap');
  const cw = document.getElementById('plcInspCounterWrap');
  const cmpW = document.getElementById('plcInspCmpWrap');
  const movW = document.getElementById('plcInspMovWrap');
  const mathW = document.getElementById('plcInspMathWrap');

  if (stdW) stdW.classList.toggle('hidden', ['CMP', 'MOV', 'MATH'].includes(k));
  if (tw) tw.classList.toggle('hidden', !['TON', 'TOF', 'TP'].includes(k));
  if (cw) cw.classList.toggle('hidden', !['CTU', 'CTD'].includes(k));
  if (cmpW) cmpW.classList.toggle('hidden', k !== 'CMP');
  if (movW) movW.classList.toggle('hidden', k !== 'MOV');
  if (mathW) mathW.classList.toggle('hidden', k !== 'MATH');
}

function savePlcElementProps() {
  const found = plcState.selectedNodeId ? findNodeById(plcState.selectedNodeId) : null;
  if (!found) { closePlcInspectorModal(); return; }

  const kind = document.getElementById('plcInspKind').value;
  const label = (document.getElementById('plcInspLabel').value || '').trim().slice(0, 16);
  found.node.kind = kind;
  found.node.label = label || kind;

  if (kind === 'CMP') {
    found.node.left = (document.getElementById('plcInspCmpLeft').value || 'D8').trim().toUpperCase();
    found.node.cmpOp = document.getElementById('plcInspCmpOp').value || '>=';
    found.node.right = (document.getElementById('plcInspCmpRight').value || '60').trim().toUpperCase();
    found.node.addr = found.node.left;
  } else if (kind === 'MOV') {
    found.node.src = (document.getElementById('plcInspMovSrc').value || '0').trim().toUpperCase();
    found.node.dst = (document.getElementById('plcInspMovDst').value || 'D0').trim().toUpperCase();
    found.node.addr = found.node.dst;
  } else if (kind === 'MATH') {
    found.node.op = document.getElementById('plcInspMathOp').value || 'ADD';
    found.node.srcA = (document.getElementById('plcInspMathA').value || 'D0').trim().toUpperCase();
    found.node.srcB = (document.getElementById('plcInspMathB').value || '1').trim().toUpperCase();
    found.node.dst = (document.getElementById('plcInspMathDst').value || 'D0').trim().toUpperCase();
    found.node.addr = found.node.dst;
  } else {
    const rawAddr = (document.getElementById('plcInspAddr').value || '').trim().toUpperCase().slice(0, 12);
    const addr = typeof normalizePlcAddr === 'function' ? normalizePlcAddr(rawAddr) : rawAddr;
    if (!addr) { alert('Address খালি রাখা যাবে না!'); return; }
    found.node.addr = addr;
    if (['TON', 'TOF', 'TP'].includes(kind)) {
      found.node.pt = Math.max(0.1, Number(document.getElementById('plcInspPt').value) || 5);
    }
    if (['CTU', 'CTD'].includes(kind)) {
      found.node.pv = Math.max(1, parseInt(document.getElementById('plcInspPv').value, 10) || 5);
    }
  }

  closePlcInspectorModal();
  pushPlcHistory();
  renderPlcAll();
}

function savePlcRungComment() {
  const rung = getSelectedRung();
  if (!rung) { closePlcInspectorModal(); return; }
  rung.comment = (document.getElementById('plcInspRungComment').value || '').trim();
  closePlcInspectorModal();
  pushPlcHistory();
  renderPlcAll();
}

function closePlcInspectorModal() {
  const modal = document.getElementById('plcInspectorModal');
  if (modal) modal.classList.remove('open');
}

/* =========================================================
   SAVE / LOAD / JSON EXPORT & IMPORT
========================================================= */
function savePlcToLocal() {
  togglePlcMenu(true);
  localStorage.setItem(PLC_STORAGE_KEY, JSON.stringify({
    projectName: plcState.projectName,
    brand: plcState.brand,
    rungs: plcState.rungs,
    inputMeta: plcState.inputMeta,
    outputMeta: plcState.outputMeta,
    hmiScreen: plcState.hmiScreen,
    hmiWidgets: plcState.hmiWidgets
  }));
  alert(`"${plcState.projectName}" লোকাল স্টোরেজে সেভ হয়েছে!`);
}

function loadPlcFromLocal() {
  togglePlcMenu(true);
  try {
    const raw = localStorage.getItem(PLC_STORAGE_KEY);
    if (!raw) { alert('কোনো সেভ করা PLC প্রজেক্ট পাওয়া যায়নি।'); return; }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.rungs) || parsed.rungs.length === 0) return;
    stopPlcExecution();
    plcState.projectName = parsed.projectName || 'Saved_Project';
    plcState.brand = parsed.brand || 'IEC-Generic';
    plcState.rungs = parsed.rungs;
    if (parsed.inputMeta) plcState.inputMeta = { ...plcState.inputMeta, ...parsed.inputMeta };
    if (parsed.outputMeta) plcState.outputMeta = { ...plcState.outputMeta, ...parsed.outputMeta };
    if (parsed.hmiScreen) plcState.hmiScreen = parsed.hmiScreen;
    if (Array.isArray(parsed.hmiWidgets)) plcState.hmiWidgets = parsed.hmiWidgets;
    plcState.selectedRungId = plcState.rungs[0].id;
    plcState.selectedNodeId = null;
    plcState.selectedLoc = null;
    pushPlcHistory();
    renderPlcAll();
    requestAnimationFrame(() => plcFitToScreen());
  } catch (err) {
    alert('লোড করতে সমস্যা হয়েছে: ' + err.message);
  }
}

function exportPlcJson() {
  togglePlcMenu(true);
  const payload = {
    app: 'EEEGPT Virtual PLC Lab',
    version: 5,
    projectName: plcState.projectName,
    brand: plcState.brand,
    rungs: plcState.rungs,
    inputMeta: plcState.inputMeta,
    outputMeta: plcState.outputMeta,
    hmiScreen: plcState.hmiScreen,
    hmiWidgets: plcState.hmiWidgets
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${plcState.projectName.replace(/\s+/g, '_')}.plc.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function importPlcJson() {
  togglePlcMenu(true);
  const picker = document.createElement('input');
  picker.type = 'file';
  picker.accept = '.json,application/json';
  picker.onchange = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data.rungs) || data.rungs.length === 0) {
        alert('সঠিক EEEGPT PLC JSON ফাইল নয়।');
        return;
      }
      stopPlcExecution();
      plcState.projectName = data.projectName || 'Imported_Project';
      plcState.brand = data.brand || 'IEC-Generic';
      plcState.rungs = data.rungs;
      if (data.inputMeta) plcState.inputMeta = { ...plcState.inputMeta, ...data.inputMeta };
      if (data.outputMeta) plcState.outputMeta = { ...plcState.outputMeta, ...data.outputMeta };
      if (data.hmiScreen) plcState.hmiScreen = data.hmiScreen;
      if (Array.isArray(data.hmiWidgets)) plcState.hmiWidgets = data.hmiWidgets;
      plcState.selectedRungId = plcState.rungs[0].id;
      plcState.selectedNodeId = null;
      plcState.selectedLoc = null;
      pushPlcHistory();
      renderPlcAll();
      requestAnimationFrame(() => plcFitToScreen());
    } catch (err) {
      alert('JSON ফাইল পড়া যায়নি: ' + err.message);
    }
  };
  picker.click();
}

/* =========================================================
   EXECUTION ENGINE & STAGE 05 I/O LAB
========================================================= */
function resetPlcRuntimeMemory() {
  Object.keys(plcState.outputs).forEach(k => { plcState.outputs[k] = false; });
  Object.keys(plcState.memory).forEach(k => { plcState.memory[k] = false; });
  Object.keys(plcState.registers).forEach(k => { plcState.registers[k] = 0; });
  plcState.registers['D8'] = Number(plcState.analog.ai0) || 0;
  plcState.registers['D9'] = Number(plcState.analog.ai1) || 0;

  plcState.timers = {};
  plcState.counters = {};
  plcState.flowByRung.clear();
  plcState.edgePrev.clear();
  plcState.scanCount = 0;
  plcState.lastScanMs = 0;
  plcState.stepRungIdx = 0;
  plcState.activeStepRungId = null;

  plcState.rungs.forEach(r => {
    [...(r.seriesPost || []), ...(r.outputs || [])].forEach(n => {
      if (['TON', 'TOF', 'TP'].includes(n.kind)) {
        plcState.timers[n.addr] = { type: n.kind, pt: Number(n.pt) || 5.0, et: 0.0, done: false, active: false };
      } else if (n.kind === 'CTU' || n.kind === 'CTD') {
        plcState.counters[n.addr] = { type: n.kind, pv: parseInt(n.pv, 10) || 5, cv: 0, done: false };
      }
    });
  });
}

function getTickIntervalMs() {
  const spd = Number(plcState.simSpeed) || 1;
  if (spd === 0.2) return 350;
  if (spd === 0.5) return 150;
  if (spd === 2) return 25;
  return 55;
}

function setPlcSimSpeed(val) {
  plcState.simSpeed = Number(val) || 1;
  if (plcState.simMode === 'run') {
    clearInterval(plcState.scanTimer);
    plcState.lastTickAt = performance.now();
    plcState.scanTimer = setInterval(runPlcScanCycle, getTickIntervalMs());
  }
  updatePlcStatusBar();
}

function togglePlcRun() {
  plcState.simMode = plcState.simMode === 'run' ? 'stop' : 'run';
  if (plcState.simMode === 'run') {
    startPlcStage8ScanLoop();
  } else {
    stopPlcStage8ScanLoop();
    Object.keys(plcState.outputs).forEach(k => { plcState.outputs[k] = false; });
    if (plcState.timers && plcState.timers.T1) {
      plcState.timers.T1.et = 0;
      plcState.timers.T1.done = false;
    }
    if (plcState.sfc) {
      plcState.sfc.activeStep = 'S0';
      plcState.sfc.stepElapsed = 0;
    }
  }
  renderPlcAll();
  refreshActiveLangView();
}

function stopPlcExecution() {
  clearInterval(plcState.scanTimer);
  plcState.scanTimer = null;
  plcState.simMode = 'stop';
  resetPlcRuntimeMemory();
  renderPlcAll();
}

function stepPlcScan() {
  if (plcState.rungs.length === 0) return;
  if (plcState.simMode === 'run') {
    clearInterval(plcState.scanTimer);
    plcState.scanTimer = null;
    plcState.simMode = 'step';
  } else if (plcState.simMode === 'stop') {
    resetPlcRuntimeMemory();
    plcState.simMode = 'step';
    plcState.stepRungIdx = 0;
  }

  const dtSec = 0.25 * (Number(plcState.simSpeed) || 1);
  const rung = plcState.rungs[plcState.stepRungIdx];
  if (rung) {
    plcState.activeStepRungId = rung.id;
    plcState.selectedRungId = rung.id;
    const t0 = performance.now();
    executeSingleRung(rung, dtSec);
    plcState.lastScanMs = Math.max(1, Math.round((performance.now() - t0) * 100) / 100);
  }

  plcState.stepRungIdx++;
  if (plcState.stepRungIdx >= plcState.rungs.length) {
    plcState.stepRungIdx = 0;
    plcState.scanCount++;
  }
  renderPlcAll();
}

function runPlcScanCycle() {
  if (plcState.simMode !== 'run') return;
  const now = performance.now();
  const rawDt = Math.max(0.01, (now - (plcState.lastTickAt || now)) / 1000);
  plcState.lastTickAt = now;
  const dtSec = Math.min(0.5, rawDt) * (Number(plcState.simSpeed) || 1);

  const t0 = performance.now();
  plcState.rungs.forEach(r => executeSingleRung(r, dtSec));
  plcState.scanCount++;
  plcState.lastScanMs = Math.max(0.2, Math.round((performance.now() - t0) * 100) / 100);

  renderPlcLadderSvg();
  syncPlcIoButtonStates();
  updatePlcLivePanels();
  updatePlcStatusBar();
}

function readPlcNumeric(token) {
  const s = String(token ?? '').trim().toUpperCase();
  if (s === '') return 0;
  if (!isNaN(Number(s))) return Number(s);
  if (s in plcState.registers) return Number(plcState.registers[s]) || 0;
  if (s in plcState.counters) return Number(plcState.counters[s].cv) || 0;
  if (s in plcState.timers) return Number(plcState.timers[s].et) || 0;
  if (s.endsWith('.CV') && s.slice(0, -3) in plcState.counters) return plcState.counters[s.slice(0, -3)].cv;
  if (s.endsWith('.ET') && s.slice(0, -3) in plcState.timers) return plcState.timers[s.slice(0, -3)].et;
  return isAddrOn(s) ? 1 : 0;
}

function writePlcRegister(addr, val) {
  const key = String(addr || 'D0').trim().toUpperCase();
  plcState.registers[key] = Math.round(Number(val) * 100) / 100 || 0;
}

function executeSingleRung(r, dtSec) {
  const flow = { branchNodes: [], branchOut: [], mergePower: false, postNodes: [], rungOut: false };

  let anyBranch = false;
  (r.branches || [[]]).forEach((br, bi) => {
    let cur = true;
    const rowFlow = [];
    if (br.length === 0) cur = true;
    br.forEach(node => {
      const pre = cur;
      const pass = evaluatePlcContact(node);
      const post = pre && pass;
      cur = post;
      rowFlow.push({ pre, pass, post });
    });
    flow.branchNodes[bi] = rowFlow;
    flow.branchOut[bi] = cur;
    if (cur) anyBranch = true;
  });

  flow.mergePower = anyBranch;
  let postCur = anyBranch;

  (r.seriesPost || []).forEach(node => {
    const pre = postCur;
    const pass = evaluatePlcContact(node);
    const post = pre && pass;
    postCur = post;
    flow.postNodes.push({ pre, pass, post });
  });

  flow.rungOut = postCur;
  plcState.flowByRung.set(r.id, flow);

  (r.outputs || []).forEach(out => {
    const pwr = flow.rungOut;
    if (out.kind === 'COIL') {
      setAddrVal(out.addr, pwr);
    } else if (out.kind === 'SET') {
      if (pwr) setAddrVal(out.addr, true);
    } else if (out.kind === 'RST') {
      if (pwr) {
        if (out.addr in plcState.timers) {
          plcState.timers[out.addr].et = 0;
          plcState.timers[out.addr].done = false;
          plcState.timers[out.addr].active = false;
        } else if (out.addr in plcState.counters) {
          plcState.counters[out.addr].cv = 0;
          plcState.counters[out.addr].done = false;
        } else if (out.addr in plcState.registers) {
          plcState.registers[out.addr] = 0;
        } else {
          setAddrVal(out.addr, false);
        }
      }
    } else if (out.kind === 'TON') {
      if (!plcState.timers[out.addr]) {
        plcState.timers[out.addr] = { type: 'TON', pt: Number(out.pt) || 5.0, et: 0, done: false };
      }
      const tm = plcState.timers[out.addr];
      tm.pt = Number(out.pt) || tm.pt;
      if (pwr) {
        tm.et = Math.min(tm.pt, tm.et + dtSec);
        tm.done = tm.et >= tm.pt;
      } else {
        tm.et = 0;
        tm.done = false;
      }
    } else if (out.kind === 'TOF') {
      if (!plcState.timers[out.addr]) {
        plcState.timers[out.addr] = { type: 'TOF', pt: Number(out.pt) || 3.0, et: 0, done: false };
      }
      const tm = plcState.timers[out.addr];
      tm.pt = Number(out.pt) || tm.pt;
      if (pwr) {
        tm.et = 0;
        tm.done = true;
      } else if (tm.done) {
        tm.et = Math.min(tm.pt, tm.et + dtSec);
        if (tm.et >= tm.pt) tm.done = false;
      }
    } else if (out.kind === 'TP') {
      if (!plcState.timers[out.addr]) {
        plcState.timers[out.addr] = { type: 'TP', pt: Number(out.pt) || 2.0, et: 0, done: false, active: false };
      }
      const tm = plcState.timers[out.addr];
      tm.pt = Number(out.pt) || tm.pt;
      const prev = Boolean(plcState.edgePrev.get(out.id));
      if (pwr && !prev && !tm.active) {
        tm.active = true;
        tm.et = 0;
        tm.done = true;
      }
      if (tm.active) {
        tm.et = Math.min(tm.pt, tm.et + dtSec);
        if (tm.et >= tm.pt) {
          tm.active = false;
          tm.done = false;
          tm.et = 0;
        }
      }
      plcState.edgePrev.set(out.id, pwr);
    } else if (out.kind === 'CTU' || out.kind === 'CTD') {
      if (!plcState.counters[out.addr]) {
        plcState.counters[out.addr] = { type: out.kind, pv: parseInt(out.pv, 10) || 5, cv: 0, done: false };
      }
      const cnt = plcState.counters[out.addr];
      cnt.pv = parseInt(out.pv, 10) || cnt.pv;
      const prev = Boolean(plcState.edgePrev.get(out.id));
      if (pwr && !prev) {
        if (out.kind === 'CTU') cnt.cv++;
        else cnt.cv = Math.max(0, cnt.cv - 1);
      }
      cnt.done = out.kind === 'CTU' ? (cnt.cv >= cnt.pv) : (cnt.cv <= 0);
      plcState.edgePrev.set(out.id, pwr);
    } else if (out.kind === 'MOV') {
      if (pwr) writePlcRegister(out.dst || 'D0', readPlcNumeric(out.src ?? '0'));
    } else if (out.kind === 'MATH') {
      const prev = Boolean(plcState.edgePrev.get(out.id));
      if (pwr && !prev) {
        const a = readPlcNumeric(out.srcA || 'D0');
        const b = readPlcNumeric(out.srcB ?? '1');
        let res = a + b;
        if (out.op === 'SUB') res = a - b;
        else if (out.op === 'MUL') res = a * b;
        else if (out.op === 'DIV') res = b === 0 ? 0 : (a / b);
        writePlcRegister(out.dst || 'D0', res);
      }
      plcState.edgePrev.set(out.id, pwr);
    }
  });
}

function evaluatePlcContact(node) {
  if (node.kind === 'CMP') {
    const l = readPlcNumeric(node.left || 'D8');
    const r = readPlcNumeric(node.right ?? '0');
    const op = node.cmpOp || '>=';
    if (op === '==') return l === r;
    if (op === '!=') return l !== r;
    if (op === '>') return l > r;
    if (op === '>=') return l >= r;
    if (op === '<') return l < r;
    if (op === '<=') return l <= r;
    return false;
  }

  const val = isAddrOn(node.addr);
  if (node.kind === 'NO') return val;
  if (node.kind === 'NC') return !val;
  if (node.kind === 'P' || node.kind === 'N') {
    const key = 'edge_' + node.id;
    const prev = Boolean(plcState.edgePrev.get(key));
    plcState.edgePrev.set(key, val);
    return node.kind === 'P' ? (val && !prev) : (!val && prev);
  }
  return false;
}

/* =========================================================
   HARDWARE INPUT INTERACTION (MOMENTARY PB, TOGGLE, SENSOR, ANALOG)
========================================================= */
function onPlcInputDown(addr, evt) {
  if (evt) evt.preventDefault();
  const meta = plcState.inputMeta[addr] || { mode: 'toggle' };

  if (meta.mode === 'pb_no') {
    plcState.inputs[addr] = true;
    plcState._heldInput = { addr, releaseVal: false };
  } else if (meta.mode === 'pb_nc') {
    plcState.inputs[addr] = false;
    plcState._heldInput = { addr, releaseVal: true };
  } else if (meta.mode === 'sensor') {
    plcState.inputs[addr] = true;
    setTimeout(() => {
      plcState.inputs[addr] = false;
      if (plcState.simMode === 'run') runPlcScanCycle();
      else syncPlcIoButtonStates();
      updatePlcLivePanels();
    }, 900);
  } else {
    plcState.inputs[addr] = !plcState.inputs[addr];
  }

  if (plcState.simMode === 'run') runPlcScanCycle();
  else {
    syncPlcIoButtonStates();
    updatePlcLivePanels();
  }
}

function releaseHeldPlcInput() {
  if (!plcState._heldInput) return;
  const { addr, releaseVal } = plcState._heldInput;
  plcState._heldInput = null;
  plcState.inputs[addr] = releaseVal;
  if (plcState.simMode === 'run') runPlcScanCycle();
  else {
    syncPlcIoButtonStates();
    updatePlcLivePanels();
  }
}

function setPlcInputMode(addr, mode) {
  if (!plcState.inputMeta[addr]) plcState.inputMeta[addr] = { mode: 'toggle', label: addr };
  plcState.inputMeta[addr].mode = mode;
  plcState.inputs[addr] = (mode === 'pb_nc');
  renderPlcAll();
}

function setPlcOutputDevice(addr, dev) {
  if (!plcState.outputMeta[addr]) plcState.outputMeta[addr] = { device: 'lamp', label: addr };
  plcState.outputMeta[addr].device = dev;
  updatePlcLivePanels();
}

function onPlcAnalogInput(ch, val) {
  const pct = Math.max(0, Math.min(100, Number(val) || 0));
  if (ch === 'ai0') {
    plcState.analog.ai0 = pct;
    plcState.registers['D8'] = pct;
  } else {
    plcState.analog.ai1 = pct;
    plcState.registers['D9'] = pct;
  }
  if (plcState.simMode === 'run') runPlcScanCycle();
  else updatePlcLivePanels();
}

function togglePlcMemBit(addr) {
  plcState.memory[addr] = !plcState.memory[addr];
  if (plcState.simMode === 'run') runPlcScanCycle();
  else renderPlcAll();
}

function editPlcRegisterPrompt(reg) {
  const cur = plcState.registers[reg] ?? 0;
  const val = prompt(`Set value for ${reg}:`, String(cur));
  if (val !== null && val.trim() !== '' && !isNaN(Number(val))) {
    writePlcRegister(reg, Number(val));
    if (plcState.simMode === 'run') runPlcScanCycle();
    else renderPlcAll();
  }
}

function setAddrVal(addr, val) {
  if (addr.startsWith('Q')) plcState.outputs[addr] = Boolean(val);
  else if (addr.startsWith('M')) plcState.memory[addr] = Boolean(val);
}

function isAddrOn(addr) {
  if (addr in plcState.inputs) return Boolean(plcState.inputs[addr]);
  if (addr in plcState.outputs) return Boolean(plcState.outputs[addr]);
  if (addr in plcState.memory) return Boolean(plcState.memory[addr]);
  if (addr in plcState.timers) return Boolean(plcState.timers[addr].done);
  if (addr in plcState.counters) return Boolean(plcState.counters[addr].done);
  return false;
}

/* =========================================================
   PROGRAM DIAGNOSTICS
========================================================= */
function validatePlcProgram() {
  const warnings = [];
  const coilMap = new Map();

  plcState.rungs.forEach((r, idx) => {
    const rNum = String(idx + 1).padStart(3, '0');
    if (!r.outputs || r.outputs.length === 0) {
      warnings.push(`Rung ${rNum}: Output instruction নেই।`);
    }
    (r.outputs || []).forEach(o => {
      if (o.kind === 'COIL') {
        if (coilMap.has(o.addr)) {
          warnings.push(`Double Coil (${o.addr}): Rung ${coilMap.get(o.addr)} ও Rung ${rNum}-এ একই COIL আছে।`);
        } else {
          coilMap.set(o.addr, rNum);
        }
      }
    });
  });

  plcState.diagnostics = warnings;
  const pill = document.getElementById('plcDiagPill');
  if (pill) {
    pill.className = 'plc-diag-pill ' + (warnings.length > 0 ? 'warn' : 'ok');
    pill.textContent = warnings.length > 0 ? `⚠️ ${warnings.length} Warn` : '✓ 0 Warn';
  }
}

function showPlcDiagnostics() {
  validatePlcProgram();
  if (plcState.diagnostics.length === 0) {
    alert('✅ কোন এরর বা ওয়ার্নিং নেই! প্রোগ্রাম লজিক ক্লিন আছে।');
  } else {
    alert('⚠️ Logic Diagnostics:\n\n' + plcState.diagnostics.map((w, i) => `${i + 1}. ${w}`).join('\n'));
  }
}

/* =========================================================
   SVG LADDER RENDERER (SHARED FOR SCREEN + MULTI-PAGE PDF)
========================================================= */
function getPlcPalette() {
  const isDark = !plcState._isPrinting && document.body.classList.contains('dark-mode');
  return isDark
    ? { bg: '#11161b', grid: '#1e2730', rail: '#38bdf8', wire: '#64748b', active: '#22c55e', text: '#f1f5f9', muted: '#94a3b8', box: '#1b242d', addr: '#34d399', comment: '#60a5fa', sel: '#3b82f6', step: '#f59e0b' }
    : { bg: '#ffffff', grid: '#edf2f7', rail: '#0f172a', wire: '#475569', active: '#16a34a', text: '#0f172a', muted: '#64748b', box: '#f8fafc', addr: '#0369a1', comment: '#059669', sel: '#2563eb', step: '#d97706' };
}

function renderPlcNodeSvg(node, x, y, pal, isSelected, flowInfo) {
  const isLive = !plcState._isPrinting && plcState.simMode !== 'stop';
  const preOn = isLive && flowInfo ? Boolean(flowInfo.pre) : false;
  const postOn = isLive && flowInfo ? Boolean(flowInfo.post) : false;
  const selfOn = isLive && (['COIL', 'SET', 'RST'].includes(node.kind) ? isAddrOn(node.addr) : (flowInfo ? Boolean(flowInfo.pass) : false));

  const leftWireCol = preOn ? pal.active : pal.wire;
  const rightWireCol = postOn ? pal.active : pal.wire;
  const bodyCol = (preOn && selfOn) || (['COIL', 'SET', 'RST'].includes(node.kind) && selfOn) || (isLive && ['TON', 'TP', 'MOV', 'MATH'].includes(node.kind) && preOn)
    ? pal.active
    : (isSelected ? pal.sel : pal.wire);

  const half = 48;
  let sym = '';
  let topText = typeof formatPlcAddr === 'function' ? formatPlcAddr(node.addr || '') : (node.addr || '');
  const abHint = plcState.brand === 'Allen-Bradley'
    ? ({ NO: 'XIC', NC: 'XIO', COIL: 'OTE', SET: 'OTL', RST: 'OTU' }[node.kind] || '')
    : '';

  if (['NO', 'NC', 'P', 'N'].includes(node.kind)) {
    const contactGlow = isLive && selfOn;
    const edgeCh = (node.kind === 'P' || node.kind === 'N') ? node.kind : '';
    sym = `
      <line x1="${x - half}" y1="${y}" x2="${x - 8}" y2="${y}" stroke="${leftWireCol}" stroke-width="${preOn ? 2.8 : 2}"/>
      <line x1="${x + 8}" y1="${y}" x2="${x + half}" y2="${y}" stroke="${rightWireCol}" stroke-width="${postOn ? 2.8 : 2}"/>
      <line x1="${x - 8}" y1="${y - 14}" x2="${x - 8}" y2="${y + 14}" stroke="${contactGlow ? pal.active : bodyCol}" stroke-width="2.6"/>
      <line x1="${x + 8}" y1="${y - 14}" x2="${x + 8}" y2="${y + 14}" stroke="${contactGlow ? pal.active : bodyCol}" stroke-width="2.6"/>
      ${node.kind === 'NC' ? `<line x1="${x - 10}" y1="${y + 12}" x2="${x + 10}" y2="${y - 12}" stroke="${contactGlow ? pal.active : bodyCol}" stroke-width="2"/>` : ''}
      ${edgeCh ? `<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="10.5" font-weight="900" fill="${contactGlow ? pal.active : bodyCol}">${edgeCh}</text>` : ''}
      ${contactGlow ? `<rect x="${x - 13}" y="${y - 16}" width="26" height="32" rx="4" fill="${pal.active}" opacity="0.22"/>` : ''}
    `;
  } else if (node.kind === 'CMP') {
    topText = `${node.left || 'D8'} ${node.cmpOp || '>='} ${node.right ?? '0'}`;
    sym = `
      <line x1="${x - half}" y1="${y}" x2="${x - 36}" y2="${y}" stroke="${leftWireCol}" stroke-width="${preOn ? 2.8 : 2}"/>
      <line x1="${x + 36}" y1="${y}" x2="${x + half}" y2="${y}" stroke="${rightWireCol}" stroke-width="${postOn ? 2.8 : 2}"/>
      <rect x="${x - 36}" y="${y - 18}" width="72" height="36" rx="5" fill="${pal.box}" stroke="${selfOn && isLive ? pal.active : bodyCol}" stroke-width="2.2"/>
      <text x="${x}" y="${y + 4}" text-anchor="middle" font-size="10" font-weight="800" fill="${selfOn && isLive ? pal.active : pal.text}">${plcEsc(topText)}</text>
    `;
    topText = 'CMP';
  } else if (['COIL', 'SET', 'RST'].includes(node.kind)) {
    const innerTxt = node.kind === 'SET' ? 'S' : (node.kind === 'RST' ? 'R' : '');
    const coilOn = isLive && (preOn || selfOn);
    sym = `
      <line x1="${x - half}" y1="${y}" x2="${x - 14}" y2="${y}" stroke="${leftWireCol}" stroke-width="${preOn ? 2.8 : 2}"/>
      <line x1="${x + 14}" y1="${y}" x2="${x + half}" y2="${y}" stroke="${coilOn ? pal.active : pal.wire}" stroke-width="${coilOn ? 2.8 : 2}"/>
      <path d="M ${x - 10} ${y - 14} A 15 15 0 0 0 ${x - 10} ${y + 14}" fill="none" stroke="${selfOn ? pal.active : bodyCol}" stroke-width="2.6"/>
      <path d="M ${x + 10} ${y - 14} A 15 15 0 0 1 ${x + 10} ${y + 14}" fill="none" stroke="${selfOn ? pal.active : bodyCol}" stroke-width="2.6"/>
      ${innerTxt ? `<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" font-weight="900" fill="${selfOn ? pal.active : bodyCol}">${innerTxt}</text>` : ''}
      ${selfOn ? `<circle cx="${x}" cy="${y}" r="11" fill="${pal.active}" opacity="0.26"/>` : ''}
    `;
  } else if (['TON', 'TOF', 'TP', 'CTU', 'CTD'].includes(node.kind)) {
    const tm = plcState.timers[node.addr];
    const ct = plcState.counters[node.addr];
    const isTm = ['TON', 'TOF', 'TP'].includes(node.kind);
    const line2 = isTm
      ? (isLive && tm ? `${tm.et.toFixed(1)}/${tm.pt}s` : `PT:${node.pt || 5}s`)
      : (isLive && ct ? `${ct.cv}/${ct.pv}` : `PV:${node.pv || 5}`);
    const blkDone = isTm ? (tm && tm.done) : (ct && ct.done);
    const blkCol = isLive && blkDone ? pal.active : (isLive && preOn ? '#0ea5e9' : bodyCol);

    sym = `
      <line x1="${x - half}" y1="${y}" x2="${x - 36}" y2="${y}" stroke="${leftWireCol}" stroke-width="${preOn ? 2.8 : 2}"/>
      <line x1="${x + 36}" y1="${y}" x2="${x + half}" y2="${y}" stroke="${isLive && blkDone ? pal.active : pal.wire}" stroke-width="2"/>
      <rect x="${x - 36}" y="${y - 21}" width="72" height="42" rx="5" fill="${pal.box}" stroke="${blkCol}" stroke-width="${isLive && (preOn || blkDone) ? 2.6 : 2}"/>
      <text x="${x}" y="${y - 5}" text-anchor="middle" font-size="10.5" font-weight="800" fill="${blkCol}">${plcEsc(node.kind)}</text>
      <text x="${x}" y="${y + 11}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${pal.text}">${plcEsc(line2)}</text>
    `;
  } else if (node.kind === 'MOV' || node.kind === 'MATH') {
    const hdr = node.kind === 'MOV' ? 'MOV' : (node.op || 'ADD');
    const txt = node.kind === 'MOV'
      ? `${node.src ?? 0}→${node.dst || 'D0'}`
      : `${node.srcA || 'D0'},${node.srcB ?? 1}→${node.dst || 'D0'}`;
    topText = node.dst || 'D0';
    sym = `
      <line x1="${x - half}" y1="${y}" x2="${x - 38}" y2="${y}" stroke="${leftWireCol}" stroke-width="${preOn ? 2.8 : 2}"/>
      <line x1="${x + 38}" y1="${y}" x2="${x + half}" y2="${y}" stroke="${preOn ? pal.active : pal.wire}" stroke-width="2"/>
      <rect x="${x - 38}" y="${y - 21}" width="76" height="42" rx="5" fill="${pal.box}" stroke="${preOn ? pal.active : bodyCol}" stroke-width="${preOn ? 2.6 : 2}"/>
      <text x="${x}" y="${y - 5}" text-anchor="middle" font-size="10" font-weight="800" fill="${preOn ? pal.active : pal.text}">${plcEsc(hdr)}</text>
      <text x="${x}" y="${y + 11}" text-anchor="middle" font-size="8.8" font-weight="700" fill="${pal.muted}">${plcEsc(txt)}</text>
    `;
  }

  const selBox = isSelected
    ? `<rect x="${x - 44}" y="${y - 38}" width="88" height="78" rx="7" fill="${pal.sel}" fill-opacity="0.08" stroke="${pal.sel}" stroke-width="1.6" stroke-dasharray="4,3"/>`
    : '';

  return `
    <g data-plc-node="${node.id}" style="cursor:pointer;">
      <rect x="${x - 48}" y="${y - 38}" width="96" height="80" fill="transparent"/>
      ${selBox}
      ${sym}
      <text x="${x}" y="${y - 25}" text-anchor="middle" font-size="10.5" font-weight="800" fill="${pal.addr}">${plcEsc(topText)}</text>
      ${abHint ? `<text x="${x + 28}" y="${y - 12}" font-size="7.5" font-weight="800" fill="${pal.muted}">${abHint}</text>` : ''}
      <text x="${x}" y="${y + 33}" text-anchor="middle" font-size="9.5" font-weight="600" fill="${pal.muted}">${plcEsc(node.label)}</text>
    </g>
  `;
}

function computePlcLayout(rungsSubset = plcState.rungs, startRungIndex = 0, startY = 76) {
  const leftRailX = 64;
  const branchStartX = leftRailX + 24;
  const COL_W = 122;
  const ROW_H = 82;

  let maxCols = 3;
  rungsSubset.forEach(r => {
    const brCols = Math.max(1, ...(r.branches || [[]]).map(b => b.length));
    const postCols = (r.seriesPost || []).length;
    if (brCols + postCols > maxCols) maxCols = brCols + postCols;
  });

  const rightRailX = Math.max(720, branchStartX + maxCols * COL_W + 170);
  const layouts = [];
  let curY = startY;

  rungsSubset.forEach((r, idx) => {
    const brCount = Math.max(1, (r.branches || []).length);
    const outCount = Math.max(1, (r.outputs || []).length);
    const totalRows = Math.max(brCount, outCount);
    const blockH = Math.max(122, 46 + totalRows * ROW_H);
    layouts.push({
      rung: r,
      num: String(startRungIndex + idx + 1).padStart(3, '0'),
      y: curY,
      topY: curY - 52,
      botY: curY - 52 + blockH,
      blockH
    });
    curY += blockH;
  });

  return {
    leftRailX,
    branchStartX,
    rightRailX,
    COL_W,
    ROW_H,
    totalH: Math.max(180, curY - 26),
    layouts
  };
}

function buildLadderRungsMarkup(L, pal) {
  const isLive = !plcState._isPrinting && plcState.simMode !== 'stop';
  let rungsMarkup = '';

  L.layouts.forEach((lay) => {
    const r = lay.rung;
    const curY = lay.y;
    const isRungSel = !plcState._isPrinting && plcState.simMode === 'stop' && r.id === plcState.selectedRungId;
    const isStepNow = !plcState._isPrinting && plcState.simMode === 'step' && r.id === plcState.activeStepRungId;
    const branches = r.branches && r.branches.length > 0 ? r.branches : [[]];
    const maxBrCols = Math.max(1, ...branches.map(b => b.length));
    const mergeX = L.branchStartX + maxBrCols * L.COL_W + 12;

    const flow = isLive ? plcState.flowByRung.get(r.id) : null;
    const leftFeedCol = isLive ? pal.active : pal.wire;

    const boxStroke = isStepNow ? pal.step : (isRungSel ? pal.sel : 'transparent');
    const boxFill = isStepNow ? pal.step : (isRungSel ? pal.sel : 'transparent');
    const boxOp = isStepNow ? 0.09 : (isRungSel ? 0.05 : 0);

    rungsMarkup += `
      <g data-plc-rung="${r.id}">
        <rect x="14" y="${lay.topY}" width="${L.rightRailX}" height="${lay.botY - lay.topY - 8}" rx="8"
          fill="${boxFill}" fill-opacity="${boxOp}"
          stroke="${boxStroke}" stroke-width="${isStepNow ? 2 : 1}" stroke-dasharray="${isStepNow ? 'none' : '4,3'}"/>
        <text x="38" y="${curY + 4}" text-anchor="middle" font-size="11.5" font-weight="800" fill="${isStepNow ? pal.step : (isRungSel ? pal.sel : pal.muted)}" style="cursor:pointer;">${isStepNow ? '▶' : ''}${lay.num}</text>
        <text x="${L.leftRailX + 10}" y="${curY - 38}" font-size="10.5" font-weight="700" fill="${pal.comment}" style="cursor:pointer;">// ${plcEsc(r.comment || 'Rung ' + lay.num)}</text>
        <line x1="${L.leftRailX}" y1="${curY}" x2="${L.branchStartX}" y2="${curY}" stroke="${leftFeedCol}" stroke-width="${isLive ? 2.8 : 2}"/>
    `;

    branches.forEach((br, bi) => {
      const by = curY + bi * L.ROW_H;
      const brFlow = flow && flow.branchNodes[bi] ? flow.branchNodes[bi] : [];
      const brOutOn = Boolean(flow && flow.branchOut[bi]);

      if (bi > 0) {
        rungsMarkup += `<line x1="${L.branchStartX}" y1="${curY + (bi - 1) * L.ROW_H}" x2="${L.branchStartX}" y2="${by}" stroke="${leftFeedCol}" stroke-width="${isLive ? 2.6 : 2}"/>`;
      }

      let px = L.branchStartX;
      br.forEach((node, ni) => {
        const nf = brFlow[ni] || { pre: false, pass: false, post: false };
        const nx = L.branchStartX + 58 + ni * L.COL_W;
        if (nx - 48 > px) {
          const wCol = isLive && nf.pre ? pal.active : pal.wire;
          rungsMarkup += `<line x1="${px}" y1="${by}" x2="${nx - 48}" y2="${by}" stroke="${wCol}" stroke-width="${isLive && nf.pre ? 2.8 : 2}"/>`;
        }
        const isSel = !plcState._isPrinting && plcState.simMode === 'stop' && node.id === plcState.selectedNodeId;
        rungsMarkup += renderPlcNodeSvg(node, nx, by, pal, isSel, nf);
        px = nx + 48;
      });

      if (mergeX > px) {
        const endCol = isLive && brOutOn ? pal.active : pal.wire;
        rungsMarkup += `<line x1="${px}" y1="${by}" x2="${mergeX}" y2="${by}" stroke="${endCol}" stroke-width="${isLive && brOutOn ? 2.8 : 2}"/>`;
      }
      if (bi > 0 && branches.length > 1) {
        const vCol = isLive && (brOutOn || (flow && flow.branchOut[bi - 1])) ? pal.active : pal.wire;
        rungsMarkup += `<line x1="${mergeX}" y1="${by}" x2="${mergeX}" y2="${curY + (bi - 1) * L.ROW_H}" stroke="${vCol}" stroke-width="${isLive && brOutOn ? 2.8 : 2}"/>`;
      }
    });

    let postX = mergeX;
    (r.seriesPost || []).forEach((node, pi) => {
      const nf = flow && flow.postNodes[pi] ? flow.postNodes[pi] : { pre: false, pass: false, post: false };
      const nx = mergeX + 58 + pi * L.COL_W;
      if (nx - 48 > postX) {
        const wCol = isLive && nf.pre ? pal.active : pal.wire;
        rungsMarkup += `<line x1="${postX}" y1="${curY}" x2="${nx - 48}" y2="${curY}" stroke="${wCol}" stroke-width="${isLive && nf.pre ? 2.8 : 2}"/>`;
      }
      const isSel = !plcState._isPrinting && plcState.simMode === 'stop' && node.id === plcState.selectedNodeId;
      rungsMarkup += renderPlcNodeSvg(node, nx, curY, pal, isSel, nf);
      postX = nx + 48;
    });

    const outputs = r.outputs || [];
    const outX = L.rightRailX - 74;
    const outBusX = outX - 54;
    const rungOutOn = Boolean(flow && flow.rungOut);
    const outFeedCol = isLive && rungOutOn ? pal.active : pal.wire;

    if (outBusX > postX) {
      rungsMarkup += `<line x1="${postX}" y1="${curY}" x2="${outBusX}" y2="${curY}" stroke="${outFeedCol}" stroke-width="${isLive && rungOutOn ? 2.8 : 2}"/>`;
    }

    if (outputs.length === 0) {
      rungsMarkup += `<line x1="${outBusX}" y1="${curY}" x2="${L.rightRailX}" y2="${curY}" stroke="${pal.wire}" stroke-width="2" stroke-dasharray="4,3"/>`;
    } else {
      outputs.forEach((outNode, oi) => {
        const oy = curY + oi * L.ROW_H;
        const outNf = { pre: rungOutOn, pass: isAddrOn(outNode.addr), post: rungOutOn };
        if (oi > 0) {
          rungsMarkup += `
            <line x1="${outBusX}" y1="${curY + (oi - 1) * L.ROW_H}" x2="${outBusX}" y2="${oy}" stroke="${outFeedCol}" stroke-width="${isLive && rungOutOn ? 2.8 : 2}"/>
            <line x1="${L.rightRailX}" y1="${curY + (oi - 1) * L.ROW_H}" x2="${L.rightRailX}" y2="${oy}" stroke="${pal.rail}" stroke-width="2"/>
          `;
        }
        rungsMarkup += `<line x1="${outBusX}" y1="${oy}" x2="${outX - 48}" y2="${oy}" stroke="${outFeedCol}" stroke-width="${isLive && rungOutOn ? 2.8 : 2}"/>`;
        const isSel = !plcState._isPrinting && plcState.simMode === 'stop' && outNode.id === plcState.selectedNodeId;
        rungsMarkup += renderPlcNodeSvg(outNode, outX, oy, pal, isSel, outNf);
        rungsMarkup += `<line x1="${outX + 48}" y1="${oy}" x2="${L.rightRailX}" y2="${oy}" stroke="${isLive && (rungOutOn || isAddrOn(outNode.addr)) ? pal.active : pal.wire}" stroke-width="2"/>`;
      });
    }

    rungsMarkup += `</g>`;
  });

  return rungsMarkup;
}

function getPlcContentBounds() {
  const L = computePlcLayout();
  return { minX: 10, minY: 12, maxX: L.rightRailX + 24, maxY: L.totalH + 20 };
}

function renderPlcLadderSvg() {
  const svg = document.getElementById('plcLadderSvg');
  if (!svg) return;

  const pal = getPlcPalette();
  const vw = plcState.vbW / plcState.cam.zoom;
  const vh = plcState.vbH / plcState.cam.zoom;
  const L = computePlcLayout();
  plcState.rungLayouts = L.layouts;
  const isLive = !plcState._isPrinting && plcState.simMode !== 'stop';
  const rungsMarkup = buildLadderRungsMarkup(L, pal);

  svg.setAttribute('viewBox', `${plcState.cam.x} ${plcState.cam.y} ${vw} ${vh}`);
  svg.innerHTML = `
    <defs>
      <pattern id="plcGridPat" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="${pal.grid}" stroke-width="0.9"/>
      </pattern>
    </defs>
    <rect x="${plcState.cam.x}" y="${plcState.cam.y}" width="${vw}" height="${vh}" fill="${pal.bg}"/>
    <rect x="${plcState.cam.x}" y="${plcState.cam.y}" width="${vw}" height="${vh}" fill="url(#plcGridPat)"/>
    <line x1="${L.leftRailX}" y1="20" x2="${L.leftRailX}" y2="${L.totalH}" stroke="${isLive ? pal.active : pal.rail}" stroke-width="3.5"/>
    <line x1="${L.rightRailX}" y1="20" x2="${L.rightRailX}" y2="${L.totalH}" stroke="${pal.rail}" stroke-width="3.5"/>
    ${rungsMarkup}
  `;

  const badge = document.getElementById('plcZoomBadge');
  if (badge) badge.textContent = `${Math.round(plcState.cam.zoom * 100)}%`;
}

/* =========================================================
   ZOOM IN / ZOOM OUT / FIT TO DISPLAY
========================================================= */
function plcZoomAt(factor, clientX, clientY) {
  const svg = document.getElementById('plcLadderSvg');
  if (!svg) return;
  const oldZoom = plcState.cam.zoom;
  const newZoom = Math.max(0.25, Math.min(3.0, oldZoom * factor));
  if (Math.abs(newZoom - oldZoom) < 0.001) return;

  const rect = svg.getBoundingClientRect();
  const relX = clientX !== undefined && rect.width ? (clientX - rect.left) / rect.width : 0.5;
  const relY = clientY !== undefined && rect.height ? (clientY - rect.top) / rect.height : 0.5;

  const oldVW = plcState.vbW / oldZoom;
  const oldVH = plcState.vbH / oldZoom;
  const newVW = plcState.vbW / newZoom;
  const newVH = plcState.vbH / newZoom;

  const worldX = plcState.cam.x + relX * oldVW;
  const worldY = plcState.cam.y + relY * oldVH;

  plcState.cam.zoom = newZoom;
  plcState.cam.x = worldX - relX * newVW;
  plcState.cam.y = worldY - relY * newVH;
  renderPlcLadderSvg();
}

function plcFitToScreen() {
  const b = getPlcContentBounds();
  const spanW = Math.max(240, b.maxX - b.minX);
  const spanH = Math.max(200, b.maxY - b.minY);
  const zoom = Math.max(0.25, Math.min(1.35, Math.min(plcState.vbW / spanW, plcState.vbH / spanH) * 0.94));
  const vw = plcState.vbW / zoom;
  const vh = plcState.vbH / zoom;

  plcState.cam = {
    zoom,
    x: (b.minX + b.maxX) / 2 - vw / 2,
    y: (b.minY + b.maxY) / 2 - vh / 2
  };
  renderPlcLadderSvg();
}

function syncPlcViewBox() {
  if (plcState._isPrinting) return;
  const wrap = document.getElementById('plcCanvasWrap');
  if (!wrap) return;
  const cw = wrap.clientWidth;
  const ch = wrap.clientHeight;
  if (!cw || !ch) return;

  const aspect = cw / ch;
  const baseAspect = 820 / 480;
  let vbW = 820;
  let vbH = 480;
  if (aspect > baseAspect) vbW = Math.ceil(480 * aspect);
  else vbH = Math.ceil(820 / aspect);

  if (plcState.vbW !== vbW || plcState.vbH !== vbH) {
    plcState.vbW = vbW;
    plcState.vbH = vbH;
    renderPlcLadderSvg();
  }
}

/* =========================================================
   FIXED MULTI-PAGE A4 PDF EXPORT (HEADER + FOOTER + INSTALL GUIDE)
========================================================= */
function buildPrintColumnSvg(rungsSub, startIdx, colNum, showEndMarker, maxColHeight) {
  const pal = getPlcPalette();
  const L = computePlcLayout(rungsSub, startIdx, 76);
  const endExtra = showEndMarker ? 52 : 0;
  const colTotalH = L.totalH + endExtra;
  const viewH = Math.max(colTotalH + 20, maxColHeight || (colTotalH + 20));
  const vbW = L.rightRailX + 26;
  const rungsMarkup = buildLadderRungsMarkup(L, pal);

  let endMarkup = '';
  if (showEndMarker) {
    const ey = L.totalH + 22;
    const midX = (L.leftRailX + L.rightRailX) / 2;
    endMarkup = `
      <line x1="${L.leftRailX}" y1="${ey}" x2="${midX - 42}" y2="${ey}" stroke="${pal.wire}" stroke-width="2"/>
      <rect x="${midX - 42}" y="${ey - 15}" width="84" height="30" rx="5" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
      <text x="${midX}" y="${ey + 4}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#0f172a">END</text>
      <line x1="${midX + 42}" y1="${ey}" x2="${L.rightRailX}" y2="${ey}" stroke="${pal.wire}" stroke-width="2"/>
    `;
  }

  return `
    <div class="plc-print-col">
      <div class="plc-print-col-head">Ladder (${colNum})</div>
      <svg class="plc-print-col-svg" viewBox="0 0 ${vbW} ${viewH}" preserveAspectRatio="xMidYMin meet">
        <rect x="0" y="0" width="${vbW}" height="${viewH}" fill="#ffffff"/>
        <line x1="${L.leftRailX}" y1="16" x2="${L.leftRailX}" y2="${colTotalH + 10}" stroke="#0f172a" stroke-width="3.2"/>
        <line x1="${L.rightRailX}" y1="16" x2="${L.rightRailX}" y2="${colTotalH + 10}" stroke="#0f172a" stroke-width="3.2"/>
        ${rungsMarkup}
        ${endMarkup}
      </svg>
    </div>
  `;
}


/* =========================================================
   STAGE 05: I/O LAB, MONITOR & IN-PLACE BUTTON UPDATES
========================================================= */
function renderPlcIoLabHtml(targetId) {
  const el = document.getElementById(targetId);
  if (!el) return;

  const isLive = plcState.simMode !== 'stop';
  const modeLabels = {
    pb_no: 'NO Pushbutton (Hold)',
    pb_nc: 'NC Stop PB (Hold)',
    toggle: 'Toggle Switch',
    sensor: 'Sensor (1s Pulse)'
  };
  const devLabels = {
    motor: '⚙️ 3-Ph Motor',
    relay: '🧲 Contactor/Relay',
    lamp: '💡 Pilot Lamp',
    alarm: '🚨 Alarm / Buzzer',
    valve: '🚰 Solenoid Valve'
  };

  const inCards = Object.keys(plcState.inputs).map(addr => {
    const on = Boolean(plcState.inputs[addr]);
    const meta = plcState.inputMeta[addr] || { mode: 'toggle', label: addr };
    return `
      <div class="plc-iolab-card ${on ? 'on' : ''}">
        <div class="plc-iolab-top">
          <strong>${addr}</strong>
          <select onchange="setPlcInputMode('${addr}', this.value)" title="Hardware Input Type">
            ${Object.entries(modeLabels).map(([k, v]) => `<option value="${k}" ${meta.mode === k ? 'selected' : ''}>${v}</option>`).join('')}
          </select>
        </div>
        <button type="button" class="plc-iolab-act-btn ${on ? 'on' : ''}" data-plc-in="${addr}"
                onpointerdown="onPlcInputDown('${addr}', event)">
          <span>${plcEsc(meta.label)}</span>
          <small>${on ? 'STATE: 1 (HIGH)' : 'STATE: 0 (LOW)'}</small>
        </button>
      </div>
    `;
  }).join('');

  const outCards = Object.keys(plcState.outputs).map(addr => {
    const on = isLive && Boolean(plcState.outputs[addr]);
    const meta = plcState.outputMeta[addr] || { device: 'lamp', label: addr };
    let visual = `<div class="plc-dev-lamp ${on ? 'on' : ''}"></div>`;
    if (meta.device === 'motor') {
      visual = `<div class="plc-dev-motor ${on ? 'spinning' : ''}">⚙️</div>`;
    } else if (meta.device === 'relay') {
      visual = `<div class="plc-dev-relay ${on ? 'on' : ''}">${on ? 'CLOSED' : 'OPEN'}</div>`;
    } else if (meta.device === 'alarm') {
      visual = `<div class="plc-dev-alarm ${on ? 'on' : ''}">🚨</div>`;
    } else if (meta.device === 'valve') {
      visual = `<div class="plc-dev-valve ${on ? 'on' : ''}">${on ? 'FLOW ON' : 'CLOSED'}</div>`;
    }

    return `
      <div class="plc-iolab-card ${on ? 'out-on' : ''}" data-plc-out-card="${addr}">
        <div class="plc-iolab-top">
          <strong>${addr}</strong>
          <select onchange="setPlcOutputDevice('${addr}', this.value)" title="Field Device">
            ${Object.entries(devLabels).map(([k, v]) => `<option value="${k}" ${meta.device === k ? 'selected' : ''}>${v}</option>`).join('')}
          </select>
        </div>
        <div class="plc-iolab-dev-box">
          ${visual}
          <div>
            <strong>${plcEsc(meta.label)}</strong>
            <small>${on ? 'ENERGIZED' : 'IDLE'}</small>
          </div>
        </div>
      </div>
    `;
  }).join('');

  const ai0 = plcState.analog.ai0;
  const ai1 = plcState.analog.ai1;
  const aq0 = Math.max(0, Math.min(100, Number(plcState.registers['D7']) || 0));

  el.innerHTML = `
    <div class="plc-iolab-wrap">
      <div class="plc-panel-card">
        <h4>🎚️ Analog Input / Output Lab (4–20mA / 0–10V → Registers D7, D8, D9)</h4>
        <div class="plc-analog-grid">
          <div class="plc-analog-ch">
            <div class="plc-analog-head">
              <strong>AI0 → D8 (Temp / Level)</strong>
              <span id="plcAi0Label">${ai0}% • ${(4 + (ai0 / 100) * 16).toFixed(1)} mA</span>
            </div>
            <input type="range" min="0" max="100" value="${ai0}" oninput="onPlcAnalogInput('ai0', this.value)">
          </div>

          <div class="plc-analog-ch">
            <div class="plc-analog-head">
              <strong>AI1 → D9 (Pressure / Flow)</strong>
              <span id="plcAi1Label">${ai1}% • ${(ai1 / 10).toFixed(1)} V</span>
            </div>
            <input type="range" min="0" max="100" value="${ai1}" oninput="onPlcAnalogInput('ai1', this.value)">
          </div>

          <div class="plc-analog-ch">
            <div class="plc-analog-head">
              <strong>AQ0 ← D7 (VFD Speed Output)</strong>
              <span id="plcAq0Label">${aq0}% • ${(aq0 * 0.5).toFixed(1)} Hz</span>
            </div>
            <div class="plc-aq-track"><div id="plcAq0Fill" class="plc-aq-fill" style="width:${aq0}%;"></div></div>
          </div>
        </div>
      </div>

      <div class="plc-panel-card">
        <h4>🔘 Digital Inputs (I0.0 – I0.7) <small style="font-weight:500;">(Select PB / Switch / Sensor)</small></h4>
        <div class="plc-iolab-grid">${inCards}</div>
      </div>

      <div class="plc-panel-card">
        <h4>⚙️ Digital Field Outputs (Q0.0 – Q0.7) <small style="font-weight:500;">(${isLive ? 'LIVE' : 'Press RUN to energize'})</small></h4>
        <div class="plc-iolab-grid">${outCards}</div>
      </div>
    </div>
  `;
}

function renderPlcMonitorHtml(targetId) {
  const el = document.getElementById(targetId);
  if (!el) return;

  const tRows = Object.entries(plcState.timers).map(([k, tm]) => `
    <tr>
      <td><strong>${k}</strong> (${tm.type})</td>
      <td>${tm.pt.toFixed(1)}s</td>
      <td>${tm.et.toFixed(1)}s</td>
      <td><span class="plc-mon-badge ${tm.done ? 'on' : ''}">${tm.done ? 'DONE (1)' : (tm.active ? 'TIMING' : 'IDLE')}</span></td>
    </tr>
  `).join('') || '<tr><td colspan="4" style="color:var(--m);">No Timers in program</td></tr>';

  const cRows = Object.entries(plcState.counters).map(([k, ct]) => `
    <tr>
      <td><strong>${k}</strong> (${ct.type})</td>
      <td>${ct.pv}</td>
      <td>${ct.cv}</td>
      <td><span class="plc-mon-badge ${ct.done ? 'on' : ''}">${ct.done ? 'DONE (1)' : 'COUNTING'}</span></td>
    </tr>
  `).join('') || '<tr><td colspan="4" style="color:var(--m);">No Counters in program</td></tr>';

  const memGrid = Object.keys(plcState.memory).map(m => `
    <button type="button" class="plc-mem-chip ${plcState.memory[m] ? 'on' : ''}" onclick="togglePlcMemBit('${m}')">
      <span>${m}</span><small>${plcState.memory[m] ? '1' : '0'}</small>
    </button>
  `).join('');

  const regGrid = Object.keys(plcState.registers).map(d => `
    <button type="button" class="plc-reg-chip" onclick="editPlcRegisterPrompt('${d}')" title="Tap to set value">
      <span>${d}</span><strong>${plcState.registers[d]}</strong>
    </button>
  `).join('');

  el.innerHTML = `
    <div class="plc-mon-grid">
      <div class="plc-panel-card">
        <h4>⏱️ Timers (TON / TOF / TP)</h4>
        <table class="plc-mon-table">
          <thead><tr><th>Timer</th><th>PT</th><th>ET</th><th>Status</th></tr></thead>
          <tbody>${tRows}</tbody>
        </table>
      </div>

      <div class="plc-panel-card">
        <h4>🔢 Counters (CTU / CTD)</h4>
        <table class="plc-mon-table">
          <thead><tr><th>Counter</th><th>PV</th><th>CV</th><th>Status</th></tr></thead>
          <tbody>${cRows}</tbody>
        </table>
      </div>

      <div class="plc-panel-card">
        <h4>🧠 Internal Memory Bits (M0.0 – M0.7)</h4>
        <div class="plc-chip-grid">${memGrid}</div>
      </div>

      <div class="plc-panel-card">
        <h4>📦 Data Registers (D0 – D9) <small style="font-weight:500;">(D8=AI0, D9=AI1, D7=AQ0)</small></h4>
        <div class="plc-chip-grid">${regGrid}</div>
      </div>
    </div>
  `;
}

function syncPlcIoButtonStates() {
  const isLive = plcState.simMode !== 'stop';
  Object.keys(plcState.inputs).forEach(addr => {
    const on = Boolean(plcState.inputs[addr]);
    document.querySelectorAll(`[data-plc-in="${addr}"]`).forEach(btn => {
      btn.classList.toggle('on', on);
      const sm = btn.querySelector('small');
      if (sm) sm.textContent = btn.classList.contains('plc-iolab-act-btn') ? (on ? 'STATE: 1 (HIGH)' : 'STATE: 0 (LOW)') : (on ? 'ON' : 'OFF');
    });
  });

  Object.keys(plcState.outputs).forEach(addr => {
    const on = isLive && Boolean(plcState.outputs[addr]);
    document.querySelectorAll(`[data-plc-out="${addr}"]`).forEach(led => {
      led.classList.toggle('on', on);
      const sm = led.querySelector('small');
      if (sm) sm.textContent = on ? 'HIGH' : 'LOW';
    });
  });
}

function updatePlcLivePanels() {
  if (plcState.activeMobileTab === 'monitor' && getPlcResolvedMode() === 'mobile') {
    renderPlcMonitorHtml('plcMobMonitorWrap');
  } else if (plcState.activeMobileTab === 'iolab' && getPlcResolvedMode() === 'mobile') {
    const ai0Lbl = document.getElementById('plcAi0Label');
    const ai1Lbl = document.getElementById('plcAi1Label');
    const aq0Lbl = document.getElementById('plcAq0Label');
    const aq0Fill = document.getElementById('plcAq0Fill');
    if (ai0Lbl) ai0Lbl.textContent = `${plcState.analog.ai0}% • ${(4 + (plcState.analog.ai0 / 100) * 16).toFixed(1)} mA`;
    if (ai1Lbl) ai1Lbl.textContent = `${plcState.analog.ai1}% • ${(plcState.analog.ai1 / 10).toFixed(1)} V`;
    const aq0 = Math.max(0, Math.min(100, Number(plcState.registers['D7']) || 0));
    if (aq0Lbl) aq0Lbl.textContent = `${aq0}% • ${(aq0 * 0.5).toFixed(1)} Hz`;
    if (aq0Fill) aq0Fill.style.width = `${aq0}%`;
    renderPlcIoLabHtml('plcMobIoLabWrap');
  }

  if (plcState.activeMobileTab === 'hmi' && getPlcResolvedMode() === 'mobile') {
    if (typeof syncPlcHmiLiveValues === 'function') syncPlcHmiLiveValues();
  }

  if (plcState.activeDesktopTab === 'monitor' && getPlcResolvedMode() === 'desktop') {
    renderPlcMonitorHtml('plcStageStubPanel');
  } else if (plcState.activeDesktopTab === 'iolab' && getPlcResolvedMode() === 'desktop') {
    renderPlcIoLabHtml('plcStageStubPanel');
  } else if (plcState.activeDesktopTab === 'hmi' && getPlcResolvedMode() === 'desktop') {
    if (typeof syncPlcHmiLiveValues === 'function') syncPlcHmiLiveValues();
  }
}

function renderPlcIoWidgets() {
  const isDt = getPlcResolvedMode() === 'desktop';
  const inKeys = Object.keys(plcState.inputs).slice(0, isDt ? 8 : 6);
  const outKeys = Object.keys(plcState.outputs).slice(0, isDt ? 8 : 6);
  const isLive = plcState.simMode !== 'stop';

  const buildInputs = (cls) => inKeys.map(k => {
    const on = Boolean(plcState.inputs[k]);
    const meta = plcState.inputMeta[k] || { mode: 'toggle' };
    const badge = meta.mode === 'pb_no' ? 'PB' : (meta.mode === 'pb_nc' ? 'NC' : (meta.mode === 'sensor' ? 'SN' : 'SW'));
    const dispK = typeof formatPlcAddr === 'function' ? formatPlcAddr(k) : k;
    return `<button type="button" class="${cls} ${on ? 'on' : ''}" data-plc-in="${k}" onpointerdown="onPlcInputDown('${k}', event)" title="${badge}: ${plcEsc(meta.label || k)}"><span>${plcEsc(dispK)}</span><small>${on ? 'ON' : 'OFF'}</small></button>`;
  }).join('');

  const buildOutputs = (cls) => outKeys.map(k => {
    const on = isLive && Boolean(plcState.outputs[k]);
    const dispK = typeof formatPlcAddr === 'function' ? formatPlcAddr(k) : k;
    return `<div class="${cls} ${on ? 'on' : ''}" data-plc-out="${k}"><span>${plcEsc(dispK)}</span><small>${on ? 'HIGH' : 'LOW'}</small></div>`;
  }).join('');

  const mobIn = document.getElementById('plcMobInputs');
  const mobOut = document.getElementById('plcMobOutputs');
  const dtIn = document.getElementById('plcDtInputs');
  const dtOut = document.getElementById('plcDtOutputs');

  if (mobIn) mobIn.innerHTML = buildInputs('plc-io-btn');
  if (mobOut) mobOut.innerHTML = buildOutputs('plc-io-led');
  if (dtIn) dtIn.innerHTML = buildInputs('plc-dt-io-btn');
  if (dtOut) dtOut.innerHTML = buildOutputs('plc-dt-io-led');

  updatePlcLivePanels();

  const titleEl = document.getElementById('plcProjTitle');
  if (titleEl) titleEl.textContent = plcState.projectName;

  const mainProgBtn = document.getElementById('plcExplorerMainBtn');
  if (mainProgBtn) mainProgBtn.textContent = `↳ Main Program (${plcState.rungs.length} Rungs)`;
}

function updatePlcStatusBar() {
  const runBtn = document.getElementById('plcRunBtn');
  if (runBtn) {
    runBtn.classList.toggle('running', plcState.simMode === 'run');
    runBtn.innerHTML = plcState.simMode === 'run'
      ? '<span>⏹️</span><small>STOP</small>'
      : '<span>▶️</span><small>RUN</small>';
  }

  const scanEl = document.getElementById('plcScanCounter');
  if (scanEl) scanEl.textContent = `Scan: ${plcState.scanCount} | ${plcState.lastScanMs}ms`;

  const stBar = document.getElementById('plcStatusBar');
  if (stBar) {
    const found = plcState.selectedNodeId ? findNodeById(plcState.selectedNodeId) : null;
    if (plcState.simMode === 'run') {
      stBar.className = 'plc-status-bar is-run';
      stBar.innerHTML = `<span>● RUNNING (${plcState.simSpeed}x) • ${plcEsc(plcState.brand)}</span><span>Hold I0.0 (PB) / Tap I0.1 (NC)</span>`;
    } else if (plcState.simMode === 'step') {
      stBar.className = 'plc-status-bar is-step';
      stBar.innerHTML = `<span>⏭️ STEP MODE • Next: Rung ${String(plcState.stepRungIdx + 1).padStart(3, '0')}</span><span>Tap Step</span>`;
    } else if (found) {
      stBar.className = 'plc-status-bar is-stop';
      stBar.innerHTML = `<span>Selected: ${plcEsc(found.node.kind)} ${plcEsc(found.node.addr)}</span><span>Double-tap / Edit</span>`;
    } else {
      stBar.className = 'plc-status-bar is-stop';
      stBar.innerHTML = `<span>● EDIT / STOP • ${plcState.rungs.length} Rung(s)</span><span>Tap RUN or I/O Lab</span>`;
    }
  }
}

function renderPlcAll() {
  applyPlcUiLayout();
  validatePlcProgram();
  renderPlcLadderSvg();
  renderPlcIoWidgets();
  updatePlcStatusBar();
}

/* =========================================================
   POINTER, TAP, DOUBLE-TAP, DRAG-DROP & PINCH EVENTS
========================================================= */
function getPlcSvgPoint(evt) {
  const svg = document.getElementById('plcLadderSvg');
  if (!svg) return { x: 0, y: 0 };
  const pt = svg.createSVGPoint();
  pt.x = evt.clientX;
  pt.y = evt.clientY;
  const ctm = svg.getScreenCTM();
  if (!ctm) return { x: 0, y: 0 };
  const t = pt.matrixTransform(ctm.inverse());
  return { x: t.x, y: t.y };
}

function onPlcToolDragStart(evt, kind) {
  if (evt.dataTransfer) evt.dataTransfer.setData('text/plain', kind);
}

function onPlcCanvasDrop(evt) {
  evt.preventDefault();
  if (plcState.simMode !== 'stop') return;
  const kind = evt.dataTransfer ? evt.dataTransfer.getData('text/plain') : '';
  if (!kind) return;

  const pt = getPlcSvgPoint(evt);
  const hitRung = plcState.rungLayouts.find(l => pt.y >= l.topY && pt.y <= l.botY);
  if (hitRung) {
    plcState.selectedRungId = hitRung.rung.id;
    plcState.selectedNodeId = null;
    plcState.selectedLoc = null;
  }
  insertPlcElement(kind);
}

function bindPlcEvents() {
  const svg = document.getElementById('plcLadderSvg');
  if (!svg || svg.dataset.bound === '1') return;
  svg.dataset.bound = '1';

  const activePointers = new Map();
  let pinchState = null;
  let lastTap = { id: null, time: 0 };

  svg.addEventListener('wheel', (e) => {
    e.preventDefault();
    plcZoomAt(e.deltaY < 0 ? 1.12 : 0.89, e.clientX, e.clientY);
  }, { passive: false });

  svg.addEventListener('pointerdown', (e) => {
    togglePlcMenu(true);
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 2) {
      plcState.isPanning = false;
      const pts = [...activePointers.values()];
      pinchState = {
        dist: Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y),
        mx: (pts[0].x + pts[1].x) / 2,
        my: (pts[0].y + pts[1].y) / 2
      };
      return;
    }

    const nodeEl = e.target.closest('[data-plc-node]');
    const rungEl = e.target.closest('[data-plc-rung]');

    plcState.isPanning = true;
    plcState.panStart = {
      cx: e.clientX,
      cy: e.clientY,
      camX: plcState.cam.x,
      camY: plcState.cam.y,
      moved: false,
      nodeId: nodeEl ? nodeEl.getAttribute('data-plc-node') : null,
      rungId: rungEl ? rungEl.getAttribute('data-plc-rung') : null
    };
  });

  window.addEventListener('pointermove', (e) => {
    if (activePointers.has(e.pointerId)) {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (activePointers.size === 2 && pinchState) {
      const pts = [...activePointers.values()];
      const newDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const newMx = (pts[0].x + pts[1].x) / 2;
      const newMy = (pts[0].y + pts[1].y) / 2;
      const rect = svg.getBoundingClientRect();
      if (rect.width && rect.height) {
        const vw = plcState.vbW / plcState.cam.zoom;
        const vh = plcState.vbH / plcState.cam.zoom;
        plcState.cam.x -= ((newMx - pinchState.mx) / rect.width) * vw;
        plcState.cam.y -= ((newMy - pinchState.my) / rect.height) * vh;
      }
      if (pinchState.dist > 10) plcZoomAt(newDist / pinchState.dist, newMx, newMy);
      else renderPlcLadderSvg();
      pinchState = { dist: newDist, mx: newMx, my: newMy };
      return;
    }

    if (plcState.isPanning && plcState.panStart) {
      const dx = e.clientX - plcState.panStart.cx;
      const dy = e.clientY - plcState.panStart.cy;
      if (Math.hypot(dx, dy) > 5) plcState.panStart.moved = true;
      const rect = svg.getBoundingClientRect();
      if (rect.width && rect.height && plcState.panStart.moved) {
        const vw = plcState.vbW / plcState.cam.zoom;
        const vh = plcState.vbH / plcState.cam.zoom;
        plcState.cam.x = plcState.panStart.camX - (dx / rect.width) * vw;
        plcState.cam.y = plcState.panStart.camY - (dy / rect.height) * vh;
        renderPlcLadderSvg();
      }
    }
  });

  const endPtr = (e) => {
    if (e && e.pointerId !== undefined) activePointers.delete(e.pointerId);
    if (activePointers.size < 2) pinchState = null;

    releaseHeldPlcInput();

    if (plcState.isPanning && plcState.panStart && !plcState.panStart.moved) {
      const ps = plcState.panStart;
      if (plcState.simMode === 'stop') {
        if (ps.nodeId) {
          const found = findNodeById(ps.nodeId);
          if (found) {
            plcState.selectedRungId = found.rung.id;
            plcState.selectedNodeId = found.node.id;
            plcState.selectedLoc = {
              rungId: found.rung.id,
              zone: found.zone,
              branchIdx: found.branchIdx,
              nodeIdx: found.nodeIdx
            };
            const now = Date.now();
            if (lastTap.id === ps.nodeId && now - lastTap.time < 360) {
              openPlcInspectorModal();
              lastTap = { id: null, time: 0 };
            } else {
              lastTap = { id: ps.nodeId, time: now };
            }
          }
        } else if (ps.rungId) {
          plcState.selectedRungId = ps.rungId;
          plcState.selectedNodeId = null;
          plcState.selectedLoc = null;
        } else {
          plcState.selectedNodeId = null;
          plcState.selectedLoc = null;
        }
        renderPlcAll();
      }
    }

    plcState.isPanning = false;
    plcState.panStart = null;
  };
  window.addEventListener('pointerup', endPtr);
  window.addEventListener('pointercancel', endPtr);

  if (!window._plcResizeBound) {
    window._plcResizeBound = true;
    window.addEventListener('resize', () => {
      const p = document.getElementById('plcLabPage');
      if (p && p.classList.contains('on')) {
        applyPlcUiLayout();
        syncPlcViewBox();
      }
    });
  }
}

function showPlcLab(pushHist = true) {
  hideAllPages();
  const page = document.getElementById('plcLabPage');
  if (page) page.classList.add('on');
  if (plcState.rungs.length === 0) {
    const def = getPlcPresetData('dol');
    plcState.projectName = def.projectName;
    plcState.rungs = def.rungs;
    plcState.selectedRungId = def.rungs[0].id;
    pushPlcHistory();
  }
  resetPlcRuntimeMemory();
  bindPlcEvents();
  applyPlcUiLayout();
  requestAnimationFrame(() => {
    syncPlcViewBox();
    plcFitToScreen();
    renderPlcAll();
  });
  if (pushHist) history.pushState({ page: 'plcLab' }, '', '#plc-lab');
}

function backFromPlcLab() {
  stopPlcExecution();
  navBackTo('automation', '#automation', () => {
    hideAllPages();
    document.getElementById('automationPage').classList.add('on');
  });
}
/* =========================================================
   STAGE 06: VIRTUAL HMI DESIGNER & LIVE SIMULATION ENGINE
========================================================= */
function getActiveHmiContainerId() {
  return getPlcResolvedMode() === 'desktop' ? 'plcStageStubPanel' : 'plcMobHmiWrap';
}

function setPlcHmiScreen(scr) {
  plcState.hmiScreen = scr;
  if (scr !== 'custom') plcState.hmiDesignMode = false;
  renderPlcHmiHtml(getActiveHmiContainerId());
}

function togglePlcHmiDesignMode() {
  plcState.hmiDesignMode = !plcState.hmiDesignMode;
  renderPlcHmiHtml(getActiveHmiContainerId());
}

function readPlcHmiValue(addr) {
  const a = String(addr || '').trim().toUpperCase();
  if (!a) return 0;
  if (a in plcState.registers) return Number(plcState.registers[a]) || 0;
  if (a in plcState.counters) return Number(plcState.counters[a].cv) || 0;
  if (a in plcState.timers) return Number(plcState.timers[a].et) || 0;
  return isAddrOn(a) ? 1 : 0;
}

function onHmiSetpointInput(val) {
  const pct = Math.max(0, Math.min(100, Number(val) || 0));
  plcState.analog.ai0 = pct;
  plcState.registers['D8'] = pct;
  if (plcState.simMode === 'run') runPlcScanCycle();
  else syncPlcHmiLiveValues();
}

function onHmiWidgetDown(widgetId, evt) {
  if (evt) evt.preventDefault();
  const w = plcState.hmiWidgets.find(item => item.id === widgetId);
  if (!w) return;
  const addr = w.addr;

  if (w.mode === 'pb_no') {
    if (addr in plcState.inputs) plcState.inputs[addr] = true;
    else if (addr in plcState.memory) plcState.memory[addr] = true;
    plcState._heldHmi = { addr, releaseVal: false };
  } else if (w.mode === 'pb_nc') {
    if (addr in plcState.inputs) plcState.inputs[addr] = false;
    else if (addr in plcState.memory) plcState.memory[addr] = false;
    plcState._heldHmi = { addr, releaseVal: true };
  } else {
    if (addr in plcState.inputs) plcState.inputs[addr] = !plcState.inputs[addr];
    else if (addr in plcState.memory) plcState.memory[addr] = !plcState.memory[addr];
  }

  if (plcState.simMode === 'run') runPlcScanCycle();
  else {
    syncPlcIoButtonStates();
    syncPlcHmiLiveValues();
  }
}

window.addEventListener('pointerup', () => {
  if (!plcState._heldHmi) return;
  const { addr, releaseVal } = plcState._heldHmi;
  plcState._heldHmi = null;
  if (addr in plcState.inputs) plcState.inputs[addr] = releaseVal;
  else if (addr in plcState.memory) plcState.memory[addr] = releaseVal;
  if (plcState.simMode === 'run') runPlcScanCycle();
  else {
    syncPlcIoButtonStates();
    syncPlcHmiLiveValues();
  }
});

function buildHmiGaugeSvg(title, val, min, max, unit, valId, needleId) {
  const ratio = Math.max(0, Math.min(1, (val - min) / Math.max(0.001, max - min)));
  const deg = -120 + ratio * 240;
  return `
    <div class="hmi-gauge-card">
      <svg viewBox="0 0 120 96" class="hmi-gauge-svg">
        <path d="M 22 76 A 42 42 0 1 1 98 76" fill="none" stroke="#e2e8f0" stroke-width="8" stroke-linecap="round"/>
        <path d="M 22 76 A 42 42 0 0 1 60 18" fill="none" stroke="#22c55e" stroke-width="6" stroke-linecap="round"/>
        <path d="M 60 18 A 42 42 0 0 1 94 40" fill="none" stroke="#f59e0b" stroke-width="6" stroke-linecap="round"/>
        <path d="M 94 40 A 42 42 0 0 1 98 76" fill="none" stroke="#ef4444" stroke-width="6" stroke-linecap="round"/>
        <g id="${needleId}" transform="rotate(${deg.toFixed(1)} 60 60)">
          <polygon points="58,62 62,62 60,22" fill="#0f172a"/>
          <circle cx="60" cy="60" r="5" fill="#0f172a"/>
        </g>
        <text x="20" y="90" font-size="8" font-weight="700" fill="#64748b">${min}</text>
        <text x="100" y="90" text-anchor="end" font-size="8" font-weight="700" fill="#64748b">${max}</text>
      </svg>
      <div class="hmi-gauge-val" id="${valId}">${Number(val).toFixed(1)} <small>${plcEsc(unit)}</small></div>
      <div class="hmi-gauge-lbl">${plcEsc(title)}</div>
    </div>
  `;
}

function renderPlcHmiHtml(targetId) {
  const el = document.getElementById(targetId);
  if (!el) return;

  const scr = plcState.hmiScreen || 'conveyor';
  const isLive = plcState.simMode !== 'stop';
  const topTabs = `
    <div class="hmi-topbar">
      <div class="hmi-screen-tabs">
        <button type="button" class="${scr === 'conveyor' ? 'active' : ''}" onclick="setPlcHmiScreen('conveyor')">🏭 Conveyor Drive</button>
        <button type="button" class="${scr === 'tank' ? 'active' : ''}" onclick="setPlcHmiScreen('tank')">💧 Water Tank</button>
        <button type="button" class="${scr === 'custom' ? 'active' : ''}" onclick="setPlcHmiScreen('custom')">🧩 Custom Designer</button>
      </div>
      <div class="hmi-top-right">
        ${scr === 'custom' ? `<button type="button" class="hmi-des-btn ${plcState.hmiDesignMode ? 'on' : ''}" onclick="togglePlcHmiDesignMode()">${plcState.hmiDesignMode ? '🎮 Operate' : '✏️ Design'}</button>` : ''}
        <span class="hmi-plc-pill ${isLive ? 'on' : ''}" onclick="togglePlcRun()" title="Tap to Run/Stop PLC">${isLive ? '● PLC RUN' : '● PLC STOP (Tap RUN)'}</span>
      </div>
    </div>
  `;

  let bodyHtml = '';

  if (scr === 'conveyor') {
    const motorOn = isLive && Boolean(plcState.outputs['Q0.0']);
    const readyOn = isLive && Boolean(plcState.outputs['Q0.1']);
    const alarmOn = isLive && Boolean(plcState.outputs['Q0.2']);
    const setPct = Number(plcState.registers['D8']) || 0;
    const hz = motorOn ? (setPct > 0 ? setPct * 0.5 : 50.0) : 0;
    const amps = motorOn ? (3.5 + (hz / 50) * 14.2) : 0;
    const rpm = motorOn ? Math.round((hz / 50) * 1460) : 0;
    const temp = 28 + Math.round((setPct / 100) * 52);

    bodyHtml = `
      <div class="hmi-panel-shell">
        <div class="hmi-gauges-grid">
          ${buildHmiGaugeSvg('Frequency', hz, 0, 70, 'Hz', 'hmiConvHzVal', 'hmiConvHzNeedle')}
          ${buildHmiGaugeSvg('Motor Current', amps, 0, 30, 'A', 'hmiConvAmpVal', 'hmiConvAmpNeedle')}
          ${buildHmiGaugeSvg('Motor Speed', rpm, 0, 1500, 'RPM', 'hmiConvRpmVal', 'hmiConvRpmNeedle')}
          ${buildHmiGaugeSvg('Drive Temp', temp, 0, 100, '°C', 'hmiConvTmpVal', 'hmiConvTmpNeedle')}
        </div>

        <div class="hmi-conv-ctrl">
          <div class="hmi-motor-stage">
            <div class="hmi-motor-graphic ${motorOn ? 'running' : ''}" id="hmiConvMotorBox">
              <div class="hmi-rotor-ring" id="hmiConvRotor">⚙️</div>
              <div>
                <strong id="hmiConvStateTxt">${motorOn ? 'RUNNING' : 'STOPPED'}</strong>
                <small>Q0.0 Motor • Q0.1 Ready: <b id="hmiConvReady">${readyOn ? 'ON' : 'OFF'}</b> • Q0.2 Alarm: <b id="hmiConvAlarm">${alarmOn ? 'ALARM!' : 'OK'}</b></small>
              </div>
            </div>
            <div class="hmi-belt-track ${motorOn ? 'running' : ''}" id="hmiConvBelt">
              <span>CONVEYOR BELT</span>
            </div>
          </div>

          <div class="hmi-ctrl-pad">
            <div class="hmi-setpoint-box">
              <label>Frequency / Speed Setpoint (AI0 → D8): <strong id="hmiSetPctLbl">${setPct}%</strong></label>
              <input type="range" min="0" max="100" value="${setPct}" oninput="onHmiSetpointInput(this.value)">
            </div>

            <div class="hmi-pb-row">
              <button type="button" class="hmi-big-pb start" onpointerdown="onPlcInputDown('I0.0', event)">
                <span>▶</span><small>START (I0.0)</small>
              </button>
              <button type="button" class="hmi-big-pb stop" onpointerdown="onPlcInputDown('I0.1', event)">
                <span>⏻</span><small>STOP (I0.1)</small>
              </button>
              <button type="button" class="hmi-big-pb aux" onpointerdown="onPlcInputDown('I0.2', event)">
                <span>⚡</span><small>SENS/RST (I0.2)</small>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  } else if (scr === 'tank') {
    const lvl = Math.max(0, Math.min(100, Number(plcState.registers['D8']) || 0));
    const pumpOn = isLive && Boolean(plcState.outputs['Q0.0']);
    const alarmOn = isLive && Boolean(plcState.outputs['Q0.2']);
    bodyHtml = `
      <div class="hmi-panel-shell">
        <div class="hmi-tank-layout">
          <div class="hmi-tank-visual">
            <div class="hmi-tank-vessel">
              <div class="hmi-tank-water" id="hmiTankWater" style="height:${lvl}%;"></div>
              <div class="hmi-tank-pct" id="hmiTankPct">${lvl}%</div>
            </div>
            <div class="hmi-tank-pipe">
              <span id="hmiTankPumpBadge" class="hmi-pump-pill ${pumpOn ? 'on' : ''}">⚙️ PUMP (Q0.0): ${pumpOn ? 'FILLING' : 'OFF'}</span>
              <span id="hmiTankAlarmBadge" class="hmi-alarm-pill ${alarmOn ? 'on' : ''}">🚨 ALARM (Q0.2): ${alarmOn ? 'FAULT' : 'NORMAL'}</span>
            </div>
          </div>

          <div class="hmi-ctrl-pad">
            <div class="hmi-setpoint-box">
              <label>Tank Level Sensor (AI0 → D8): <strong id="hmiTankSliderLbl">${lvl}%</strong></label>
              <input type="range" min="0" max="100" value="${lvl}" oninput="onHmiSetpointInput(this.value)">
            </div>
            <div class="hmi-pb-row">
              <button type="button" class="hmi-big-pb start" onpointerdown="onPlcInputDown('I0.0', event)"><span>▼</span><small>LOW LVL (I0.0)</small></button>
              <button type="button" class="hmi-big-pb stop" onpointerdown="onPlcInputDown('I0.1', event)"><span>▲</span><small>HIGH OK (I0.1)</small></button>
              <button type="button" class="hmi-big-pb aux" onpointerdown="onPlcInputDown('I0.2', event)"><span>💧</span><small>FLOW SW (I0.2)</small></button>
            </div>
          </div>
        </div>
      </div>
    `;
  } else {
    const des = plcState.hmiDesignMode;
    const widgetsHtml = plcState.hmiWidgets.map(w => {
      const val = readPlcHmiValue(w.addr);
      const isOn = isLive ? Boolean(val) : (w.addr in plcState.inputs && Boolean(plcState.inputs[w.addr]));
      let inner = '';

      if (w.type === 'button') {
        const btnOn = w.addr in plcState.inputs ? Boolean(plcState.inputs[w.addr]) : Boolean(plcState.memory[w.addr]);
        inner = `
          <button type="button" class="hmi-w-btn ${btnOn ? 'on' : ''}" data-hmi-wid="${w.id}" style="--wcol:${plcEsc(w.color || '#16a34a')}"
                  onpointerdown="onHmiWidgetDown('${w.id}', event)">
            <strong>${plcEsc(w.label)}</strong>
            <small>${plcEsc(w.addr)} • ${btnOn ? 'ON (1)' : 'OFF (0)'}</small>
          </button>
        `;
      } else if (w.type === 'lamp') {
        inner = `
          <div class="hmi-w-lamp-wrap" data-hmi-wid="${w.id}">
            <div class="hmi-w-lamp ${isOn ? 'on' : ''}" style="--wcol:${plcEsc(w.color || '#22c55e')}"></div>
            <strong>${plcEsc(w.label)}</strong>
            <small>${plcEsc(w.addr)} • ${isOn ? 'HIGH' : 'LOW'}</small>
          </div>
        `;
      } else if (w.type === 'motor') {
        inner = `
          <div class="hmi-w-motor-wrap" data-hmi-wid="${w.id}">
            <div class="hmi-w-motor-ico ${isOn ? 'spinning' : ''}">⚙️</div>
            <strong>${plcEsc(w.label)}</strong>
            <small>${plcEsc(w.addr)} • ${isOn ? 'RUNNING' : 'STOPPED'}</small>
          </div>
        `;
      } else if (w.type === 'gauge') {
        inner = buildHmiGaugeSvg(w.label, val, Number(w.min) || 0, Number(w.max) || 100, w.unit || '', `hmiWVal_${w.id}`, `hmiWNdl_${w.id}`);
      } else if (w.type === 'bar') {
        const pct = Math.max(0, Math.min(100, ((val - (Number(w.min) || 0)) / Math.max(1, (Number(w.max) || 100) - (Number(w.min) || 0))) * 100));
        inner = `
          <div class="hmi-w-bar-wrap" data-hmi-wid="${w.id}">
            <strong>${plcEsc(w.label)} (${plcEsc(w.addr)})</strong>
            <div class="hmi-w-bar-track"><div class="hmi-w-bar-fill" style="width:${pct}%;"></div></div>
            <small>${val} ${plcEsc(w.unit || '')}</small>
          </div>
        `;
      } else {
        inner = `
          <div class="hmi-w-num-wrap" data-hmi-wid="${w.id}">
            <small>${plcEsc(w.label)} (${plcEsc(w.addr)})</small>
            <strong>${val} ${plcEsc(w.unit || '')}</strong>
          </div>
        `;
      }

      const desTools = des ? `
        <div class="hmi-w-des-bar">
          <button type="button" onclick="moveHmiWidget('${w.id}', -1)" title="Move Left">◀</button>
          <button type="button" onclick="moveHmiWidget('${w.id}', 1)" title="Move Right">▶</button>
          <button type="button" onclick="openHmiWidgetModal('${w.id}')" title="Edit Widget">✏️</button>
          <button type="button" class="del" onclick="deleteHmiWidget('${w.id}')" title="Delete">🗑️</button>
        </div>
      ` : '';

      return `<div class="hmi-custom-cell">${desTools}${inner}</div>`;
    }).join('');

    bodyHtml = `
      <div class="hmi-panel-shell">
        ${des ? `
          <div class="hmi-des-toolbar">
            <span>✏️ Design Mode: যেকোনো Widget যোগ, এডিট বা PLC Address বাইন্ড করুন</span>
            <button type="button" class="plc-btn primary" style="margin:0;" onclick="openHmiWidgetModal('')">＋ Add Widget</button>
          </div>
        ` : ''}
        <div class="hmi-custom-grid">${widgetsHtml || '<p style="color:var(--m);">Design Mode অন করে Widget যোগ করুন।</p>'}</div>
      </div>
    `;
  }

  el.innerHTML = `<div class="hmi-root">${topTabs}${bodyHtml}</div>`;
}

function syncPlcHmiLiveValues() {
  const scr = plcState.hmiScreen || 'conveyor';
  const isLive = plcState.simMode !== 'stop';

  const setNeedle = (id, val, min, max) => {
    const ndl = document.getElementById(id);
    if (!ndl) return;
    const ratio = Math.max(0, Math.min(1, (val - min) / Math.max(0.001, max - min)));
    ndl.setAttribute('transform', `rotate(${(-120 + ratio * 240).toFixed(1)} 60 60)`);
  };

  if (scr === 'conveyor') {
    const motorOn = isLive && Boolean(plcState.outputs['Q0.0']);
    const readyOn = isLive && Boolean(plcState.outputs['Q0.1']);
    const alarmOn = isLive && Boolean(plcState.outputs['Q0.2']);
    const setPct = Number(plcState.registers['D8']) || 0;
    const hz = motorOn ? (setPct > 0 ? setPct * 0.5 : 50.0) : 0;
    const amps = motorOn ? (3.5 + (hz / 50) * 14.2) : 0;
    const rpm = motorOn ? Math.round((hz / 50) * 1460) : 0;
    const temp = 28 + Math.round((setPct / 100) * 52);

    const hzEl = document.getElementById('hmiConvHzVal');
    const ampEl = document.getElementById('hmiConvAmpVal');
    const rpmEl = document.getElementById('hmiConvRpmVal');
    const tmpEl = document.getElementById('hmiConvTmpVal');
    if (hzEl) hzEl.innerHTML = `${hz.toFixed(1)} <small>Hz</small>`;
    if (ampEl) ampEl.innerHTML = `${amps.toFixed(1)} <small>A</small>`;
    if (rpmEl) rpmEl.innerHTML = `${rpm.toFixed(0)} <small>RPM</small>`;
    if (tmpEl) tmpEl.innerHTML = `${temp.toFixed(1)} <small>°C</small>`;

    setNeedle('hmiConvHzNeedle', hz, 0, 70);
    setNeedle('hmiConvAmpNeedle', amps, 0, 30);
    setNeedle('hmiConvRpmNeedle', rpm, 0, 1500);
    setNeedle('hmiConvTmpNeedle', temp, 0, 100);

    const mb = document.getElementById('hmiConvMotorBox');
    const belt = document.getElementById('hmiConvBelt');
    const st = document.getElementById('hmiConvStateTxt');
    const rd = document.getElementById('hmiConvReady');
    const al = document.getElementById('hmiConvAlarm');
    const sp = document.getElementById('hmiSetPctLbl');
    if (mb) mb.classList.toggle('running', motorOn);
    if (belt) belt.classList.toggle('running', motorOn);
    if (st) st.textContent = motorOn ? 'RUNNING' : 'STOPPED';
    if (rd) rd.textContent = readyOn ? 'ON' : 'OFF';
    if (al) al.textContent = alarmOn ? 'ALARM!' : 'OK';
    if (sp) sp.textContent = `${setPct}%`;
  } else if (scr === 'tank') {
    const lvl = Math.max(0, Math.min(100, Number(plcState.registers['D8']) || 0));
    const pumpOn = isLive && Boolean(plcState.outputs['Q0.0']);
    const alarmOn = isLive && Boolean(plcState.outputs['Q0.2']);
    const tw = document.getElementById('hmiTankWater');
    const tp = document.getElementById('hmiTankPct');
    const tl = document.getElementById('hmiTankSliderLbl');
    const pb = document.getElementById('hmiTankPumpBadge');
    const ab = document.getElementById('hmiTankAlarmBadge');
    if (tw) tw.style.height = `${lvl}%`;
    if (tp) tp.textContent = `${lvl}%`;
    if (tl) tl.textContent = `${lvl}%`;
    if (pb) { pb.classList.toggle('on', pumpOn); pb.textContent = `⚙️ PUMP (Q0.0): ${pumpOn ? 'FILLING' : 'OFF'}`; }
    if (ab) { ab.classList.toggle('on', alarmOn); ab.textContent = `🚨 ALARM (Q0.2): ${alarmOn ? 'FAULT' : 'NORMAL'}`; }
  } else {
    plcState.hmiWidgets.forEach(w => {
      const val = readPlcHmiValue(w.addr);
      const isOn = isLive ? Boolean(val) : (w.addr in plcState.inputs && Boolean(plcState.inputs[w.addr]));
      const dom = document.querySelector(`[data-hmi-wid="${w.id}"]`);
      if (w.type === 'button' && dom) {
        const btnOn = w.addr in plcState.inputs ? Boolean(plcState.inputs[w.addr]) : Boolean(plcState.memory[w.addr]);
        dom.classList.toggle('on', btnOn);
        const sm = dom.querySelector('small');
        if (sm) sm.textContent = `${w.addr} • ${btnOn ? 'ON (1)' : 'OFF (0)'}`;
      } else if (w.type === 'lamp' && dom) {
        const lp = dom.querySelector('.hmi-w-lamp');
        const sm = dom.querySelector('small');
        if (lp) lp.classList.toggle('on', isOn);
        if (sm) sm.textContent = `${w.addr} • ${isOn ? 'HIGH' : 'LOW'}`;
      } else if (w.type === 'motor' && dom) {
        const ic = dom.querySelector('.hmi-w-motor-ico');
        const sm = dom.querySelector('small');
        if (ic) ic.classList.toggle('spinning', isOn);
        if (sm) sm.textContent = `${w.addr} • ${isOn ? 'RUNNING' : 'STOPPED'}`;
      } else if (w.type === 'gauge') {
        const gv = document.getElementById(`hmiWVal_${w.id}`);
        if (gv) gv.innerHTML = `${Number(val).toFixed(1)} <small>${plcEsc(w.unit || '')}</small>`;
        setNeedle(`hmiWNdl_${w.id}`, val, Number(w.min) || 0, Number(w.max) || 100);
      } else if (w.type === 'bar' && dom) {
        const pct = Math.max(0, Math.min(100, ((val - (Number(w.min) || 0)) / Math.max(1, (Number(w.max) || 100) - (Number(w.min) || 0))) * 100));
        const bf = dom.querySelector('.hmi-w-bar-fill');
        const sm = dom.querySelector('small');
        if (bf) bf.style.width = `${pct}%`;
        if (sm) sm.textContent = `${val} ${w.unit || ''}`;
      } else if (w.type === 'num' && dom) {
        const st = dom.querySelector('strong');
        if (st) st.textContent = `${val} ${w.unit || ''}`;
      }
    });
  }
}

function moveHmiWidget(widgetId, dir) {
  const idx = plcState.hmiWidgets.findIndex(w => w.id === widgetId);
  if (idx < 0) return;
  const target = idx + dir;
  if (target < 0 || target >= plcState.hmiWidgets.length) return;
  const [item] = plcState.hmiWidgets.splice(idx, 1);
  plcState.hmiWidgets.splice(target, 0, item);
  renderPlcHmiHtml(getActiveHmiContainerId());
}

function deleteHmiWidget(widgetId) {
  plcState.hmiWidgets = plcState.hmiWidgets.filter(w => w.id !== widgetId);
  renderPlcHmiHtml(getActiveHmiContainerId());
}

function openHmiWidgetModal(widgetId) {
  const modal = document.getElementById('plcInspectorModal');
  const title = document.getElementById('plcInspTitle');
  const body = document.getElementById('plcInspBody');
  if (!modal || !title || !body) return;

  const w = widgetId ? plcState.hmiWidgets.find(x => x.id === widgetId) : null;
  title.textContent = w ? `Edit HMI Widget` : `Add HMI Widget`;
  const curType = w ? w.type : 'button';

  body.innerHTML = `
    <input type="hidden" id="hmiEditWidId" value="${plcEsc(widgetId || '')}">
    <div class="plc-insp-grid">
      <div>
        <label for="hmiWidType">Widget Type</label>
        <select id="hmiWidType">
          <option value="button" ${curType === 'button' ? 'selected' : ''}>🔘 Pushbutton / Switch</option>
          <option value="lamp" ${curType === 'lamp' ? 'selected' : ''}>💡 Indicator Lamp</option>
          <option value="motor" ${curType === 'motor' ? 'selected' : ''}>⚙️ Spinning Motor</option>
          <option value="gauge" ${curType === 'gauge' ? 'selected' : ''}>⏲️ Analog Dial Gauge</option>
          <option value="bar" ${curType === 'bar' ? 'selected' : ''}>📊 Level / Progress Bar</option>
          <option value="num" ${curType === 'num' ? 'selected' : ''}>🔢 Numeric Display</option>
        </select>
      </div>
      <div>
        <label for="hmiWidLabel">Display Label</label>
        <input id="hmiWidLabel" type="text" value="${plcEsc(w ? w.label : 'Pump Switch')}">
      </div>
      <div>
        <label for="hmiWidAddr">PLC Address (I0.0 / Q0.0 / D8 / C1)</label>
        <input id="hmiWidAddr" type="text" value="${plcEsc(w ? w.addr : 'I0.0')}">
      </div>
      <div>
        <label for="hmiWidMode">Button Mode (if Button)</label>
        <select id="hmiWidMode">
          <option value="pb_no" ${w && w.mode === 'pb_no' ? 'selected' : ''}>Momentary NO PB</option>
          <option value="pb_nc" ${w && w.mode === 'pb_nc' ? 'selected' : ''}>Momentary NC PB</option>
          <option value="toggle" ${!w || w.mode === 'toggle' ? 'selected' : ''}>Toggle Switch</option>
        </select>
      </div>
      <div>
        <label for="hmiWidMin">Min (for Gauge/Bar)</label>
        <input id="hmiWidMin" type="number" value="${w && w.min !== undefined ? w.min : 0}">
      </div>
      <div>
        <label for="hmiWidMax">Max (for Gauge/Bar)</label>
        <input id="hmiWidMax" type="number" value="${w && w.max !== undefined ? w.max : 100}">
      </div>
      <div>
        <label for="hmiWidUnit">Unit (e.g. Hz, %, °C)</label>
        <input id="hmiWidUnit" type="text" value="${plcEsc(w ? (w.unit || '') : '%')}">
      </div>
      <div>
        <label for="hmiWidColor">Accent Color</label>
        <input id="hmiWidColor" type="color" value="${plcEsc(w && w.color ? w.color : '#16a34a')}" style="height:38px; padding:2px;">
      </div>
    </div>
    <div class="plc-insp-actions">
      <button type="button" class="plc-btn primary" onclick="saveHmiWidgetFromModal()">✓ Save Widget</button>
      <button type="button" class="plc-btn sec" onclick="closePlcInspectorModal()">Cancel</button>
    </div>
  `;
  modal.classList.add('open');
}

function saveHmiWidgetFromModal() {
  const id = document.getElementById('hmiEditWidId').value;
  const obj = {
    id: id || plcUid('hw'),
    type: document.getElementById('hmiWidType').value,
    label: (document.getElementById('hmiWidLabel').value || 'Widget').trim(),
    addr: (document.getElementById('hmiWidAddr').value || 'I0.0').trim().toUpperCase(),
    mode: document.getElementById('hmiWidMode').value,
    min: Number(document.getElementById('hmiWidMin').value) || 0,
    max: Number(document.getElementById('hmiWidMax').value) || 100,
    unit: (document.getElementById('hmiWidUnit').value || '').trim(),
    color: document.getElementById('hmiWidColor').value || '#16a34a'
  };

  if (id) {
    const idx = plcState.hmiWidgets.findIndex(w => w.id === id);
    if (idx >= 0) plcState.hmiWidgets[idx] = obj;
  } else {
    plcState.hmiWidgets.push(obj);
  }
  closePlcInspectorModal();
  renderPlcHmiHtml(getActiveHmiContainerId());
}
/* =========================================================
   STAGE 07: PLC BRAND PROFILES, BENGALI LEARNING & QUIZ
========================================================= */
const PLC_BRAND_PROFILES = {
  'IEC-Generic': {
    name: 'IEC 61131-3 Generic',
    software: 'CODESYS / OpenPLC',
    inFmt: 'I0.0 – I0.7', outFmt: 'Q0.0 – Q0.7', memFmt: 'M0.0 – M0.7',
    regFmt: 'D0 – D9', tmrFmt: 'T1 – T6', cntFmt: 'C1 – C4',
    analogNote: 'Normalized 0–100% Engineering Units',
    specialBits: 'Standard IEC TON / TOF / TP / CTU / CTD',
    summary: 'আন্তর্জাতিক IEC 61131-3 স্ট্যান্ডার্ড—যেকোনো আধুনিক PLC শেখার মূল ভিত্তি।'
  },
  'Siemens S7-1200': {
    name: 'Siemens S7-1200 / S7-1500',
    software: 'TIA Portal',
    inFmt: 'I0.0 – I0.7', outFmt: 'Q0.0 – Q0.7', memFmt: 'M0.0 – M0.7',
    regFmt: 'MW0 – MW18', tmrFmt: 'T1 (IEC_Timer)', cntFmt: 'C1 (IEC_Counter)',
    analogNote: '0–10V / 4–20mA → Raw Count 0 to 27648 (IW64)',
    specialBits: 'System Clock Memory: M0.5 (1Hz), FirstScan: M1.0',
    summary: 'ফ্যাক্টরি অটোমেশনে সবচেয়ে জনপ্রিয় জার্মান PLC। DB (Data Block) ও NORM_X / SCALE_X ব্যবহার হয়।'
  },
  'Mitsubishi FX': {
    name: 'Mitsubishi MELSEC FX3U / FX5U',
    software: 'GX Works2 / GX Works3',
    inFmt: 'X0 – X7 (Octal)', outFmt: 'Y0 – Y7 (Octal)', memFmt: 'M0 – M7',
    regFmt: 'D0 – D9', tmrFmt: 'T0 – T5 (K10 = 1s)', cntFmt: 'C0 – C3',
    analogNote: '0–10V / 4–20mA → Raw Count 0 to 4000',
    specialBits: 'M8000 (Always ON), M8002 (Initial Pulse), M8013 (1s Clock)',
    summary: 'গার্মেন্টস ও জাপানিজ মেশিনে ব্যাপক ব্যবহৃত। X ও Y অ্যাড্রেস Octal (0–7, 10–17) হয়।'
  },
  'Delta DVP': {
    name: 'Delta DVP-SS2 / EX2 / AS',
    software: 'WPLSoft / ISPSoft',
    inFmt: 'X0 – X7', outFmt: 'Y0 – Y7', memFmt: 'M0 – M7',
    regFmt: 'D0 – D9', tmrFmt: 'T0 – T5 (100ms)', cntFmt: 'C0 – C3',
    analogNote: '4–20mA → Raw Count 0 to 4000 / 2000 (FROM/TO বা D1110)',
    specialBits: 'M1000 (Always ON), M1002 (First Scan), M1013 (1s Clock)',
    summary: 'বাংলাদেশের ইন্ডাস্ট্রিতে সাশ্রয়ী ও বহুল ব্যবহৃত তাইওয়ানিজ PLC। Modbus RS-485 বিল্ট-ইন থাকে।'
  },
  'Omron CP1': {
    name: 'Omron CP1E / CJ2M',
    software: 'CX-Programmer / Sysmac',
    inFmt: '0.00 – 0.07', outFmt: '100.00 – 100.07', memFmt: 'W0.00 – W0.07',
    regFmt: 'D0 – D9', tmrFmt: 'TIM 0 – TIM 5', cntFmt: 'CNT 0 – CNT 3',
    analogNote: '0–10V / 4–20mA → 0 to 4000 / 8000 (CIO Word)',
    specialBits: 'P_On (Always ON), P_First_Cycle, P_1s (1s Pulse)',
    summary: 'Channel + Bit ফরম্যাট (CIO 0.00 ইনপুট, CIO 100.00 আউটপুট) ও TIM/CNT ইনস্ট্রাকশন ব্যবহৃত হয়।'
  },
  'Schneider M221': {
    name: 'Schneider Modicon M221 / M241',
    software: 'EcoStruxure Machine Expert',
    inFmt: '%I0.0 – %I0.7', outFmt: '%Q0.0 – %Q0.7', memFmt: '%M0 – %M7',
    regFmt: '%MW0 – %MW9', tmrFmt: '%TM0 – %TM5', cntFmt: '%C0 – %C3',
    analogNote: '0–10V → %IW0.0 (0 to 1000 or 0 to 10000)',
    specialBits: '%S0 (Cold Start), %S6 (1s Time Base)',
    summary: 'ইউরোপিয়ান ইন্ডাস্ট্রিয়াল PLC—প্রতিটি অ্যাড্রেসের আগে % চিহ্ন (%I, %Q, %MW) বসে।'
  },
  'Allen-Bradley': {
    name: 'Allen-Bradley MicroLogix / CompactLogix',
    software: 'RSLogix 500 / Studio 5000',
    inFmt: 'I:0/0 – I:0/7', outFmt: 'O:0/0 – O:0/7', memFmt: 'B3:0/0 – B3:0/7',
    regFmt: 'N7:0 – N7:9', tmrFmt: 'T4:0 – T4:5', cntFmt: 'C5:0 – C5:3',
    analogNote: '4–20mA → 6241 to 31208 (or 0–4095) with SCP instruction',
    specialBits: 'S:1/15 (First Pass), XIC = NO, XIO = NC, OTE = Coil',
    summary: 'আমেরিকান স্ট্যান্ডার্ড PLC। এখানে NO-কে XIC, NC-কে XIO এবং Coil-কে OTE বলা হয়।'
  }
};

function formatPlcAddr(addr) {
  const s = String(addr || '').trim().toUpperCase();
  const b = plcState.brand || 'IEC-Generic';
  if (!s) return '';

  const mIn = s.match(/^I0\.(\d+)$/);
  const mOut = s.match(/^Q0\.(\d+)$/);
  const mMem = s.match(/^M0\.(\d+)$/);
  const mReg = s.match(/^D(\d+)$/);
  const mTmr = s.match(/^T(\d+)$/);
  const mCnt = s.match(/^C(\d+)$/);

  if (b === 'Siemens S7-1200') {
    if (mReg) return `MW${Number(mReg[1]) * 2}`;
    return s;
  }
  if (b === 'Mitsubishi FX' || b === 'Delta DVP') {
    if (mIn) return `X${mIn[1]}`;
    if (mOut) return `Y${mOut[1]}`;
    if (mMem) return `M${mMem[1]}`;
    if (mTmr) return `T${Math.max(0, Number(mTmr[1]) - 1)}`;
    if (mCnt) return `C${Math.max(0, Number(mCnt[1]) - 1)}`;
    return s;
  }
  if (b === 'Omron CP1') {
    if (mIn) return `0.0${mIn[1]}`;
    if (mOut) return `100.0${mOut[1]}`;
    if (mMem) return `W0.0${mMem[1]}`;
    if (mTmr) return `TIM${Math.max(0, Number(mTmr[1]) - 1)}`;
    if (mCnt) return `CNT${Math.max(0, Number(mCnt[1]) - 1)}`;
    return s;
  }
  if (b === 'Schneider M221') {
    if (mIn) return `%I0.${mIn[1]}`;
    if (mOut) return `%Q0.${mOut[1]}`;
    if (mMem) return `%M${mMem[1]}`;
    if (mReg) return `%MW${mReg[1]}`;
    if (mTmr) return `%TM${Math.max(0, Number(mTmr[1]) - 1)}`;
    if (mCnt) return `%C${Math.max(0, Number(mCnt[1]) - 1)}`;
    return s;
  }
  if (b === 'Allen-Bradley') {
    if (mIn) return `I:0/${mIn[1]}`;
    if (mOut) return `O:0/${mOut[1]}`;
    if (mMem) return `B3:0/${mMem[1]}`;
    if (mReg) return `N7:${mReg[1]}`;
    if (mTmr) return `T4:${Math.max(0, Number(mTmr[1]) - 1)}`;
    if (mCnt) return `C5:${Math.max(0, Number(mCnt[1]) - 1)}`;
    return s;
  }
  return s;
}

function normalizePlcAddr(raw) {
  const s = String(raw || '').trim().toUpperCase();
  if (/^X([0-7])$/.test(s)) return 'I0.' + s.slice(1);
  if (/^Y([0-7])$/.test(s)) return 'Q0.' + s.slice(1);
  if (/^M([0-7])$/.test(s)) return 'M0.' + s.slice(1);
  if (/^%I0\.([0-7])$/.test(s)) return s.slice(1);
  if (/^%Q0\.([0-7])$/.test(s)) return s.slice(1);
  if (/^%M([0-7])$/.test(s)) return 'M0.' + s.slice(2);
  if (/^%MW(\d+)$/.test(s)) return 'D' + s.slice(3);
  if (/^MW(\d+)$/.test(s)) return 'D' + Math.floor(Number(s.slice(2)) / 2);
  if (/^I:0\/([0-7])$/.test(s)) return 'I0.' + s.slice(4);
  if (/^O:0\/([0-7])$/.test(s)) return 'Q0.' + s.slice(4);
  if (/^B3:0\/([0-7])$/.test(s)) return 'M0.' + s.slice(5);
  if (/^N7:(\d+)$/.test(s)) return 'D' + s.slice(3);
  if (/^0\.0([0-7])$/.test(s)) return 'I0.' + s.slice(3);
  if (/^100\.0([0-7])$/.test(s)) return 'Q0.' + s.slice(5);
  if (/^W0\.0([0-7])$/.test(s)) return 'M0.' + s.slice(4);
  return s;
}

const PLC_LESSONS = [
  {
    id: 'l1',
    title: '১. PLC কী ও Scan Cycle কীভাবে কাজ করে?',
    level: 'Beginner',
    preset: 'dol',
    body: 'PLC (Programmable Logic Controller) প্রতি মিলিসেকেন্ডে ৩টি ধাপ পুনরাবৃত্তি করে: (১) Input Scan (সেন্সর/পুশবাটন পড়া), (২) Program Execution (উপর থেকে নিচে প্রতিটি Rung সমাধান করা), (৩) Output Update (মোটর/রিলে অন বা অফ করা)। এটিই হলো PLC Scan Cycle।'
  },
  {
    id: 'l2',
    title: '২. DOL Motor Starter ও Seal-In Latching Logic',
    level: 'Beginner',
    preset: 'dol',
    body: 'Start Pushbutton (I0.0) ছেড়ে দিলেও মোটর যেন চালু থাকে, সেজন্য Output (Q0.0)-এর একটি NO কন্টাক্ট প্যারালালে (OR লজিক) যুক্ত করা হয়—একে Seal-in বা Latching বলে। সিরিজে Stop (I0.1 NC) রাখলে যেকোনো সময় মোটর থামানো যায়।'
  },
  {
    id: 'l3',
    title: '৩. Forward / Reverse Safety Interlocking',
    level: 'Intermediate',
    preset: 'rev',
    body: 'তিন-ফেজ মোটর একসাথে Forward (KM1) ও Reverse (KM2) অন হলে শর্ট-সার্কিট হবে! তাই KM1-এর লাইনে KM2-এর NC কন্টাক্ট এবং KM2-এর লাইনে KM1-এর NC কন্টাক্ট দিয়ে Electrical Interlocking করা হয়।'
  },
  {
    id: 'l4',
    title: '৪. Water Tank Auto Pump & Dry-Run Timer (TON)',
    level: 'Intermediate',
    preset: 'tank',
    body: 'ট্যাঙ্ক খালি হলে Low Sensor (I0.0) পাম্প চালায় এবং High Sensor (I0.1) পাম্প বন্ধ করে। পাম্প চলার পরও ৫ সেকেন্ডে পানি ফ্লো না পেলে TON Timer (T1) অ্যালার্ম (Q0.2) বাজিয়ে ড্রাই-রান থেকে পাম্প রক্ষা করে।'
  },
  {
    id: 'l5',
    title: '৫. Rising Edge (P), Counter ও Data Register Math',
    level: 'Advanced',
    preset: 'batch',
    body: 'যেকোনো বস্তু সেন্সরের সামনে দাঁড়িয়ে থাকলেও যেন কেবল ১ বার গণনা হয়, সেজন্য Rising Edge ─┤P├─ ব্যবহার করা হয়। এরপর MATH (ADD) দিয়ে D0 রেজিস্টারের মান বাড়িয়ে CMP (>= 5) দিয়ে ব্যাচ কমপ্লিট সিগন্যাল দেওয়া হয়।'
  },
  {
    id: 'l6',
    title: '৬. Analog 4–20mA / 0–10V Scaling ও VFD Control',
    level: 'Industrial',
    preset: 'analog',
    body: 'ফিল্ড সেন্সর (তাপমাত্রা/প্রেসার) থেকে 4–20mA বা 0–10V সিগন্যাল আসে। Siemens-এ 0–27648 এবং Mitsubishi/Delta-তে 0–4000 Raw Count-কে Engineering Unit-এ স্কেল করে CMP ও MOV দিয়ে VFD স্পিড কন্ট্রোল করা হয়।'
  }
];

const PLC_QUIZZES = [
  {
    q: '১. একটি NC Stop Pushbutton সাধারণ অবস্থায় PLC ইনপুটে কোন লজিক পাঠায়?',
    opts: ['০ (LOW)', '১ (HIGH)', '২৪V পালস', 'কোনটিই নয়'],
    ans: 1,
    exp: 'NC (Normally Closed) পুশবাটন চাপ না দেওয়া পর্যন্ত সার্কিট যুক্ত রাখে, তাই PLC ইনপুট ১ (HIGH) পায়। চাপ দিলে ০ হয়।'
  },
  {
    q: '২. Mitsubishi ও Delta PLC-তে ইনপুট এবং আউটপুট অ্যাড্রেস কীভাবে লেখা হয়?',
    opts: ['I0.0 ও Q0.0', 'X0 ও Y0', '%I0.0 ও %Q0.0', '0.00 ও 100.00'],
    ans: 1,
    exp: 'Mitsubishi ও Delta PLC-তে ইনপুট X (যেমন X0) এবং আউটপুট Y (যেমন Y0) দিয়ে প্রকাশ করা হয়।'
  },
  {
    q: '৩. Allen-Bradley PLC-তে সাধারণ NO Contact-কে কী নামে ডাকা হয়?',
    opts: ['XIO', 'OTE', 'XIC (Examine If Closed)', 'TON'],
    ans: 2,
    exp: 'Allen-Bradley-তে NO Contact হলো XIC (Examine If Closed) এবং NC Contact হলো XIO (Examine If Open)।'
  },
  {
    q: '৪. Siemens S7-1200 PLC-তে Analog 4–20mA বা 0–10V সিগন্যালের ফুল Raw Count কত?',
    opts: ['4000', '1000', '27648', '1023'],
    ans: 2,
    exp: 'Siemens S7-1200 / S7-1500 PLC-তে নমিনাল এনালগ ফুল রেঞ্জ হলো 0 থেকে 27648।'
  },
  {
    q: '৫. TON (On-Delay Timer)-এর আউটপুট কখন HIGH হয়?',
    opts: ['ইনপুট আসামাত্রই', 'ইনপুট থাকার পর Preset Time (PT) পূর্ণ হলে', 'ইনপুট চলে যাওয়ার পর', 'সবসময় HIGH থাকে'],
    ans: 1,
    exp: 'TON টাইমারে ইনপুট একটানা Preset Time পর্যন্ত চালু থাকলে Elapsed Time (ET = PT) হয়ে Done বিট HIGH হয়।'
  },
  {
    q: '৬. পণ্যের গণনায় (Counting) Rising Edge (─┤P├─) ব্যবহার করার কারণ কী?',
    opts: ['কারেন্ট কমাতে', 'বস্তু সেন্সরের সামনে দাঁড়িয়ে থাকলেও প্রতিবার কেবল ১ বার গণনা করতে', 'মোটরের গতি বাড়াতে', 'টাইমার রিসেট করতে'],
    ans: 1,
    exp: 'Rising Edge কেবল ০ থেকে ১ হওয়ার মুহূর্তে ১টি Scan Cycle-এর জন্য পালস দেয়, তাই বারবার কাউন্ট হয় না।'
  },
  {
    q: '৭. Forward/Reverse কন্ট্রোলে একে অপরের NC কন্টাক্ট সিরিজে দেওয়াকে কী বলে?',
    opts: ['Latching', 'Scaling', 'Interlocking', 'Cascading'],
    ans: 2,
    exp: 'দুটি কন্টাক্টর যেন একসাথে অন হয়ে শর্ট-সার্কিট না করে, সেজন্য একে অপরের NC দিয়ে Interlocking করা হয়।'
  },
  {
    q: '৮. Schneider Modicon M221 PLC-তে মেমরি ওয়ার্ড (Data Register) কীভাবে লেখা হয়?',
    opts: ['D0', 'N7:0', '%MW0', 'CIO 0'],
    ans: 2,
    exp: 'Schneider PLC-তে প্রতিটি অ্যাড্রেসে % থাকে; ইনপুট %I0.0, আউটপুট %Q0.0 এবং মেমরি ওয়ার্ড %MW0।'
  }
];

function setPlcLearnSubTab(sub) {
  plcState.learnSubTab = sub;
  const target = getPlcResolvedMode() === 'desktop' ? 'plcStageStubPanel' : 'plcMobLearnWrap';
  renderPlcLearnHtml(target);
}

function loadLessonPreset(presetName) {
  loadPlcPreset(presetName);
  if (getPlcResolvedMode() === 'desktop') setPlcDesktopLang('ladder');
  else setPlcMobileTab('ladder');
}

function selectPlcQuizOption(qIdx, optIdx) {
  plcState.quizAnswers[qIdx] = optIdx;
  const target = getPlcResolvedMode() === 'desktop' ? 'plcStageStubPanel' : 'plcMobLearnWrap';
  renderPlcLearnHtml(target);
}

function resetPlcQuiz() {
  plcState.quizAnswers = {};
  const target = getPlcResolvedMode() === 'desktop' ? 'plcStageStubPanel' : 'plcMobLearnWrap';
  renderPlcLearnHtml(target);
}

function renderPlcLearnHtml(targetId) {
  const el = document.getElementById(targetId);
  if (!el) return;

  const sub = plcState.learnSubTab || 'brands';
  const b = PLC_BRAND_PROFILES[plcState.brand] || PLC_BRAND_PROFILES['IEC-Generic'];
  const brandKeys = Object.keys(PLC_BRAND_PROFILES);

  const navHtml = `
    <div class="plc-learn-topbar">
      <div class="plc-learn-tabs">
        <button type="button" class="${sub === 'brands' ? 'active' : ''}" onclick="setPlcLearnSubTab('brands')">🏭 PLC Brands</button>
        <button type="button" class="${sub === 'lessons' ? 'active' : ''}" onclick="setPlcLearnSubTab('lessons')">📘 বাংলা Tutorials</button>
        <button type="button" class="${sub === 'quiz' ? 'active' : ''}" onclick="setPlcLearnSubTab('quiz')">📝 Quiz Test</button>
      </div>
      <div class="plc-learn-brand-pick">
        <label for="plcLearnBrandSelect">Active Brand:</label>
        <select id="plcLearnBrandSelect" onchange="setPlcBrand(this.value)">
          ${brandKeys.map(k => `<option value="${k}" ${plcState.brand === k ? 'selected' : ''}>${k}</option>`).join('')}
        </select>
      </div>
    </div>
  `;

  let contentHtml = '';

  if (sub === 'brands') {
    const compareRows = brandKeys.filter(k => k !== 'IEC-Generic').map(k => {
      const p = PLC_BRAND_PROFILES[k];
      const isAct = plcState.brand === k;
      return `
        <tr class="${isAct ? 'plc-brand-active-row' : ''}" onclick="setPlcBrand('${k}')" style="cursor:pointer;">
          <td><strong>${plcEsc(k)}</strong><br><small>${plcEsc(p.software)}</small></td>
          <td>${plcEsc(p.inFmt)}</td>
          <td>${plcEsc(p.outFmt)}</td>
          <td>${plcEsc(p.memFmt)}</td>
          <td>${plcEsc(p.regFmt)}</td>
          <td>${plcEsc(p.tmrFmt)}</td>
        </tr>
      `;
    }).join('');

    contentHtml = `
      <div class="plc-panel-card">
        <div class="plc-brand-hero">
          <div>
            <span class="plc-brand-chip">ACTIVE PROFILE</span>
            <h3>${plcEsc(b.name)}</h3>
            <p>${plcEsc(b.summary)}</p>
          </div>
        </div>
        <div class="plc-brand-specs">
          <div><small>Software</small><strong>${plcEsc(b.software)}</strong></div>
          <div><small>Digital I/O</small><strong>${plcEsc(b.inFmt)} / ${plcEsc(b.outFmt)}</strong></div>
          <div><small>Memory / Data</small><strong>${plcEsc(b.memFmt)} | ${plcEsc(b.regFmt)}</strong></div>
          <div><small>Timers / Counters</small><strong>${plcEsc(b.tmrFmt)} | ${plcEsc(b.cntFmt)}</strong></div>
          <div><small>Analog Scaling</small><strong>${plcEsc(b.analogNote)}</strong></div>
          <div><small>Special Notes</small><strong>${plcEsc(b.specialBits)}</strong></div>
        </div>
      </div>

      <div class="plc-panel-card">
        <h4>📊 ৬টি প্রধান PLC ব্র্যান্ডের তুলনা (ট্যাপ করে Profile বদলান)</h4>
        <div class="plc-brand-table-wrap">
          <table class="plc-mon-table">
            <thead>
              <tr><th>Brand &amp; Software</th><th>Input</th><th>Output</th><th>Memory</th><th>Register</th><th>Timer</th></tr>
            </thead>
            <tbody>${compareRows}</tbody>
          </table>
        </div>
      </div>
    `;
  } else if (sub === 'lessons') {
    contentHtml = `
      <div class="plc-lessons-grid">
        ${PLC_LESSONS.map(ls => `
          <div class="plc-panel-card plc-lesson-card">
            <div class="plc-lesson-head">
              <span class="plc-lesson-lvl">${plcEsc(ls.level)}</span>
              <strong>${plcEsc(ls.title)}</strong>
            </div>
            <p>${plcEsc(ls.body)}</p>
            <button type="button" class="plc-btn primary" onclick="loadLessonPreset('${ls.preset}')">▶ Load Example &amp; Simulate</button>
          </div>
        `).join('')}
      </div>
    `;
  } else {
    let answered = 0;
    let score = 0;
    PLC_QUIZZES.forEach((qz, idx) => {
      if (plcState.quizAnswers[idx] !== undefined) {
        answered++;
        if (plcState.quizAnswers[idx] === qz.ans) score++;
      }
    });

    contentHtml = `
      <div class="plc-panel-card plc-quiz-scorebar">
        <strong>📝 PLC Engineering Assessment — Score: ${score} / ${PLC_QUIZZES.length} (Answered: ${answered})</strong>
        <button type="button" class="plc-btn sec" onclick="resetPlcQuiz()">↻ Reset Quiz</button>
      </div>
      <div class="plc-lessons-grid">
        ${PLC_QUIZZES.map((qz, qi) => {
          const picked = plcState.quizAnswers[qi];
          const isDone = picked !== undefined;
          return `
            <div class="plc-panel-card plc-quiz-card">
              <strong>${plcEsc(qz.q)}</strong>
              <div class="plc-quiz-opts">
                ${qz.opts.map((opt, oi) => {
                  let cls = '';
                  if (isDone) {
                    if (oi === qz.ans) cls = 'correct';
                    else if (oi === picked) cls = 'wrong';
                  }
                  return `<button type="button" class="plc-quiz-opt ${cls}" onclick="selectPlcQuizOption(${qi}, ${oi})">${plcEsc(opt)}</button>`;
                }).join('')}
              </div>
              ${isDone ? `<div class="plc-quiz-exp ${picked === qz.ans ? 'ok' : 'bad'}">${picked === qz.ans ? '✅ সঠিক উত্তর!' : '❌ ভুল উত্তর।'} ${plcEsc(qz.exp)}</div>` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  el.innerHTML = `<div class="plc-learn-root">${navHtml}${contentHtml}</div>`;
}
/* =========================================================
   STAGE 08: FBD, STRUCTURED TEXT (ST) & SFC PROGRAMMING
========================================================= */
plcState.stCode = '';
plcState.stUseCustom = false;
plcState.stStatus = { ok: true, msg: 'Ready — Synced from Ladder' };
plcState.fbdCam = { x: 0, y: 0, zoom: 1 };
plcState.sfc = {
  preset: 'batch',
  activeStep: 'S0',
  stepElapsed: 0,
  steps: [
    { id: 'S0', title: 'S0: IDLE / READY', action: 'All Outputs OFF', out: null, trans: 'I0.0', transLabel: 'START_PB (I0.0)' },
    { id: 'S1', title: 'S1: FILL / MOTOR ON', action: 'SET Q0.0 (Motor/Pump)', out: 'Q0.0', trans: 'T1_3S', transLabel: 'Timer 3.0s Done' },
    { id: 'S2', title: 'S2: PROCESS / HEAT', action: 'SET Q0.1 (Run Lamp)', out: 'Q0.1', trans: 'I0.2', transLabel: 'PROX_SENS (I0.2)' },
    { id: 'S3', title: 'S3: DISCHARGE / DONE', action: 'SET Q0.2 (Batch Alarm)', out: 'Q0.2', trans: 'I0.1_NC', transLabel: 'STOP/RESET (!I0.1)' }
  ]
};

let plcStage8Loop = null;

function startPlcStage8ScanLoop() {
  stopPlcStage8ScanLoop();
  const dt = 0.1;
  runSingleStage8Scan(0);
  plcStage8Loop = setInterval(() => {
    if (plcState.simMode !== 'run') return;
    runSingleStage8Scan(dt);
    renderPlcAll();
    refreshActiveLangView();
  }, 100);
}

function stopPlcStage8ScanLoop() {
  if (plcStage8Loop) {
    clearInterval(plcStage8Loop);
    plcStage8Loop = null;
  }
}

function setPlcAddrState(addr, val) {
  if (!addr) return;
  if (addr.startsWith('Q')) plcState.outputs[addr] = Boolean(val);
  else if (addr.startsWith('M')) plcState.memory[addr] = Boolean(val);
}

function runSingleStage8Scan(dt) {
  if (plcState.activeDesktopTab === 'st' && plcState.stUseCustom && plcState.stCode.trim()) {
    executePlcStCode(plcState.stCode, dt);
    return;
  }
  if (plcState.activeDesktopTab === 'sfc') {
    stepPlcSfcEngine(dt);
    return;
  }

  // Generic Multi-Rung IEC Ladder Scan Cycle (Supports Series, Parallel Latch, TON, CTU, SET/RST)
  plcState.rungs.forEach((r) => {
    const main = (r.branches && r.branches[0]) || [];
    const sub = (r.branches && r.branches[1]) || [];
    if (main.length === 0) return;

    const lastNode = main[main.length - 1];
    const hasOut = lastNode && ['COIL', 'SET', 'RST'].includes(lastNode.kind);
    const logicChain = hasOut ? main.slice(0, -1) : main;

    let power = true;
    logicChain.forEach((node, idx) => {
      if (node.kind === 'TON') {
        const tId = node.addr || 'T1';
        const ptSec = parseFloat(node.pt) || 5.0;
        if (!plcState.timers[tId]) plcState.timers[tId] = { type: 'TON', pt: ptSec, et: 0, done: false };
        const tm = plcState.timers[tId];
        tm.pt = ptSec;
        if (power) {
          tm.et = Math.min(ptSec, Number((tm.et + dt).toFixed(1)));
          tm.done = tm.et >= ptSec;
        } else {
          tm.et = 0;
          tm.done = false;
        }
        power = tm.done;
      } else if (node.kind === 'CTU') {
        const cId = node.addr || 'C1';
        const pvVal = parseInt(node.pv, 10) || 5;
        if (!plcState.counters[cId]) plcState.counters[cId] = { type: 'CTU', pv: pvVal, cv: 0, done: false, prevIn: false };
        const ct = plcState.counters[cId];
        ct.pv = pvVal;
        if (power && !ct.prevIn) {
          ct.cv += 1;
        }
        ct.prevIn = power;
        ct.done = ct.cv >= pvVal;
        power = ct.done;
      } else {
        const mainCond = isNodeEnergized(node);
        const branchCond = (idx === 0 && sub.length > 0) ? isNodeEnergized(sub[0]) : false;
        power = power && (mainCond || branchCond);
      }
    });

    if (hasOut) {
      if (lastNode.kind === 'COIL') setPlcAddrState(lastNode.addr, power);
      else if (lastNode.kind === 'SET' && power) setPlcAddrState(lastNode.addr, true);
      else if (lastNode.kind === 'RST' && power) setPlcAddrState(lastNode.addr, false);
    }
  });
}

function refreshActiveLangView() {
  if (plcState.activeDesktopTab === 'fbd') renderPlcFbdSvgOnly();
  else if (plcState.activeDesktopTab === 'sfc') renderPlcSfcSvgOnly();
  else if (plcState.activeDesktopTab === 'st') {
    const out = document.getElementById('plcStLiveWatch');
    if (out) out.innerHTML = buildStWatchHtml();
  }
}

/* ---------------- 1. FBD (FUNCTION BLOCK DIAGRAM) ---------------- */
function renderPlcFbdView(targetId) {
  const wrap = document.getElementById(targetId);
  if (!wrap) return;
  wrap.innerHTML = `
    <div class="plc-lang-shell">
      <div class="plc-lang-toolbar">
        <strong>🔀 FBD (Function Block Diagram — Live IEC 61131-3)</strong>
        <div class="plc-lang-tb-btns">
          <button type="button" class="plc-btn sec" onclick="plcFbdZoom(1.18)">＋ Zoom</button>
          <button type="button" class="plc-btn sec" onclick="plcFbdZoom(0.84)">－ Zoom</button>
          <button type="button" class="plc-btn sec" onclick="plcFbdReset()">⌖ Fit</button>
          <button type="button" class="plc-btn primary" onclick="setPlcDesktopLang('ladder')">⚡ Ladder</button>
        </div>
      </div>
      <div class="plc-fbd-canvas-wrap">
        <svg id="plcFbdSvg" viewBox="0 0 780 460" preserveAspectRatio="xMidYMid meet"></svg>
      </div>
    </div>
  `;
  renderPlcFbdSvgOnly();
}

function plcFbdZoom(f) {
  plcState.fbdCam.zoom = Math.max(0.45, Math.min(2.5, plcState.fbdCam.zoom * f));
  renderPlcFbdSvgOnly();
}
function plcFbdReset() {
  plcState.fbdCam = { x: 0, y: 0, zoom: 1 };
  renderPlcFbdSvgOnly();
}

function renderPlcFbdSvgOnly() {
  const svg = document.getElementById('plcFbdSvg');
  if (!svg) return;
  const pal = getPlcPalette();
  const fmt = (a) => typeof formatPlcAddr === 'function' ? formatPlcAddr(a) : a;

  let curY = 48;
  let markup = '';

  plcState.rungs.forEach((r) => {
    const main = (r.branches && r.branches[0]) || [];
    const sub = (r.branches && r.branches[1]) || [];
    const outNode = main[main.length - 1] || { addr: 'Q0.0', kind: 'COIL', label: 'OUT' };
    const inNodes = main.slice(0, -1);
    const hasTimer = inNodes.find(n => n.kind === 'TON' || n.kind === 'CTU');
    const logicInputs = inNodes.filter(n => n.kind !== 'TON' && n.kind !== 'CTU');

    markup += `<text x="20" y="${curY - 14}" font-size="11" font-weight="800" fill="${pal.comment}">// Network ${plcEsc(r.num)}: ${plcEsc(r.comment)}</text>`;

    let blockInY = curY + 26;
    const andX = 250;
    const andH = Math.max(46, logicInputs.length * 28 + 14);

    // If parallel branch exists, draw OR (>=1) before AND
    if (sub.length > 0 && logicInputs.length > 0) {
      const orX = 135;
      const a0 = logicInputs[0];
      const a1 = sub[0];
      const on0 = isNodeEnergized(a0);
      const on1 = isNodeEnergized(a1);
      const orOut = on0 || on1;

      markup += `
        <text x="20" y="${curY + 18}" font-size="10.5" font-weight="800" fill="${pal.addr}">${plcEsc(fmt(a0.addr))}</text>
        <line x1="74" y1="${curY + 14}" x2="${orX}" y2="${curY + 14}" stroke="${on0 ? pal.active : pal.wire}" stroke-width="2"/>
        <text x="20" y="${curY + 44}" font-size="10.5" font-weight="800" fill="${pal.addr}">${plcEsc(fmt(a1.addr))}</text>
        <line x1="74" y1="${curY + 40}" x2="${orX}" y2="${curY + 40}" stroke="${on1 ? pal.active : pal.wire}" stroke-width="2"/>
        <rect x="${orX}" y="${curY}" width="56" height="54" rx="5" fill="${pal.box}" stroke="${orOut ? pal.active : pal.wire}" stroke-width="2"/>
        <text x="${orX + 28}" y="${curY + 22}" text-anchor="middle" font-size="11" font-weight="900" fill="${pal.text}">&gt;=1</text>
        <text x="${orX + 28}" y="${curY + 38}" text-anchor="middle" font-size="9" font-weight="700" fill="${pal.muted}">OR</text>
        <line x1="${orX + 56}" y1="${curY + 24}" x2="${andX}" y2="${curY + 24}" stroke="${orOut ? pal.active : pal.wire}" stroke-width="2"/>
      `;
}

    // AND (&) Block
    let andEnergized = true;
    logicInputs.forEach((n, i) => {
      const py = curY + 22 + i * 26;
      const isInv = n.kind === 'NC';
      const nActive = isNodeEnergized(n);
      if (!nActive) andEnergized = false;
      if (!(sub.length > 0 && i === 0)) {
        markup += `
          <text x="145" y="${py + 4}" font-size="10.5" font-weight="800" fill="${pal.addr}">${plcEsc(fmt(n.addr))}</text>
          <line x1="195" y1="${py}" x2="${isInv ? andX - 5 : andX}" y2="${py}" stroke="${nActive ? pal.active : pal.wire}" stroke-width="2"/>
          ${isInv ? `<circle cx="${andX - 3}" cy="${py}" r="4" fill="${pal.bg}" stroke="${nActive ? pal.active : pal.wire}" stroke-width="1.8"/>` : ''}
        `;
      }
    });
    if (plcState.simMode !== 'run') andEnergized = false;

    markup += `
      <rect x="${andX}" y="${curY}" width="64" height="${andH}" rx="5" fill="${pal.box}" stroke="${andEnergized ? pal.active : pal.wire}" stroke-width="2"/>
      <text x="${andX + 32}" y="${curY + 24}" text-anchor="middle" font-size="13" font-weight="900" fill="${pal.text}">&amp;</text>
      <text x="${andX + 32}" y="${curY + 40}" text-anchor="middle" font-size="9" font-weight="700" fill="${pal.muted}">AND</text>
    `;

    let lastX = andX + 64;
    let lastActive = andEnergized;

    // Optional Timer/Counter Block
    if (hasTimer) {
      const bx = 385;
      const tOn = isNodeEnergized(hasTimer);
      const valTxt = hasTimer.kind === 'TON' ? (hasTimer.pt || '5.0s') : (hasTimer.pv || '5');
      markup += `
        <line x1="${lastX}" y1="${blockInY}" x2="${bx}" y2="${blockInY}" stroke="${lastActive ? pal.active : pal.wire}" stroke-width="2"/>
        <rect x="${bx}" y="${curY}" width="110" height="62" rx="6" fill="${pal.box}" stroke="${tOn ? pal.active : pal.wire}" stroke-width="2"/>
        <text x="${bx + 55}" y="${curY + 18}" text-anchor="middle" font-size="11" font-weight="900" fill="${pal.text}">${plcEsc(hasTimer.kind)} (${plcEsc(fmt(hasTimer.addr))})</text>
        <text x="${bx + 8}" y="${curY + 34}" font-size="9" font-weight="700" fill="${pal.muted}">IN</text>
        <text x="${bx + 8}" y="${curY + 50}" font-size="9" font-weight="700" fill="${pal.muted}">PT/PV: ${plcEsc(valTxt)}</text>
        <text x="${bx + 94}" y="${curY + 34}" font-size="9" font-weight="700" fill="${pal.addr}">Q</text>
      `;
      lastX = bx + 110;
      lastActive = isAddrOn(outNode.addr) && plcState.simMode === 'run';
    }

    // Output Coil Assignment Block
    const outX = 560;
    const outOn = plcState.simMode === 'run' && isAddrOn(outNode.addr);
    markup += `
      <line x1="${lastX}" y1="${blockInY}" x2="${outX}" y2="${blockInY}" stroke="${lastActive ? pal.active : pal.wire}" stroke-width="2"/>
      <rect x="${outX}" y="${curY + 6}" width="120" height="42" rx="6" fill="${outOn ? pal.active : pal.box}" stroke="${outOn ? pal.active : pal.wire}" stroke-width="2"/>
      <text x="${outX + 60}" y="${curY + 24}" text-anchor="middle" font-size="11" font-weight="900" fill="${outOn ? '#ffffff' : pal.text}">${plcEsc(fmt(outNode.addr))}</text>
      <text x="${outX + 60}" y="${curY + 39}" text-anchor="middle" font-size="9" font-weight="700" fill="${outOn ? '#dcfce7' : pal.muted}">${plcEsc(outNode.label || 'OUTPUT')}</text>
    `;

    curY += Math.max(105, andH + 46);
  });

  const vw = 760 / plcState.fbdCam.zoom;
  const vh = Math.max(360, curY + 20) / plcState.fbdCam.zoom;
  svg.setAttribute('viewBox', `0 0 ${vw} ${vh}`);
  svg.innerHTML = `<rect x="0" y="0" width="${vw}" height="${vh}" fill="${pal.bg}"/>${markup}`;
}

/* ---------------- 2. STRUCTURED TEXT (ST) EDITOR & COMPILER ---------------- */
function generateStFromLadder() {
  const lines = ['(* Auto-Generated IEC 61131-3 Structured Text *)', ''];
  plcState.rungs.forEach((r) => {
    const main = (r.branches && r.branches[0]) || [];
    const sub = (r.branches && r.branches[1]) || [];
    const outNode = main[main.length - 1];
    if (!outNode) return;

    const terms = [];
    let timerNode = null;
    main.slice(0, -1).forEach((n, idx) => {
      if (n.kind === 'TON' || n.kind === 'CTU') {
        timerNode = n;
        return;
      }
      const expr = n.kind === 'NC' ? `NOT ${n.addr}` : n.addr;
      if (idx === 0 && sub.length > 0) {
        const brExpr = sub[0].kind === 'NC' ? `NOT ${sub[0].addr}` : sub[0].addr;
        terms.push(`(${expr} OR ${brExpr})`);
      } else {
        terms.push(expr);
      }
    });

    const cond = terms.length > 0 ? terms.join(' AND ') : 'TRUE';
    lines.push(`(* Rung ${r.num}: ${r.comment} *)`);
    if (timerNode && timerNode.kind === 'TON') {
      lines.push(`${timerNode.addr}(IN := ${cond}, PT := T#${timerNode.pt || '5.0s'});`);
      lines.push(`${outNode.addr} := ${timerNode.addr}.Q;`);
    } else {
      lines.push(`${outNode.addr} := ${cond};`);
    }
    lines.push('');
  });
  return lines.join('\n');
}

function renderPlcStView(targetId) {
  const wrap = document.getElementById(targetId);
  if (!wrap) return;
  if (!plcState.stCode) plcState.stCode = generateStFromLadder();

  wrap.innerHTML = `
    <div class="plc-lang-shell">
      <div class="plc-lang-toolbar">
        <strong>💻 Structured Text (ST) — IEC 61131-3</strong>
        <div class="plc-lang-tb-btns">
          <button type="button" class="plc-btn sec" onclick="syncStFromLadder()">🔄 Sync Ladder</button>
          <button type="button" class="plc-btn primary" onclick="compileAndRunSt()">▶ Compile &amp; Run ST</button>
        </div>
      </div>

      <div class="plc-st-grid">
        <div class="plc-st-editor-box">
          <textarea id="plcStTextarea" spellcheck="false" oninput="onPlcStEdit(this.value)">${plcEsc(plcState.stCode)}</textarea>
          <div id="plcStStatusBanner" class="plc-st-status ${plcState.stStatus.ok ? 'ok' : 'err'}">
            ${plcEsc(plcState.stStatus.msg)}
          </div>
          <div class="plc-st-syntax-hint">
            <b>Syntax Tips:</b> <code>Q0.0 := (I0.0 OR Q0.0) AND NOT I0.1;</code> | <code>IF I0.2 THEN Q0.2 := TRUE; ELSE Q0.2 := FALSE; END_IF;</code> | <code>T1(IN := Q0.0, PT := T#5s);</code>
          </div>
        </div>
        <div class="plc-st-watch-box">
          <h4>Live Variable Watch</h4>
          <div id="plcStLiveWatch">${buildStWatchHtml()}</div>
        </div>
      </div>
    </div>
  `;
}

function buildStWatchHtml() {
  const rows = [
    ...Object.keys(plcState.inputs).map(k => [k, plcState.inputs[k] ? 'TRUE (1)' : 'FALSE (0)']),
    ...Object.keys(plcState.outputs).map(k => [k, plcState.outputs[k] ? 'TRUE (1)' : 'FALSE (0)']),
    ['T1.ET / Q', `${plcState.timers.T1.et.toFixed(1)}s / ${plcState.timers.T1.done ? 'TRUE' : 'FALSE'}`]
  ];
  return `<table class="plc-mon-table"><tbody>${rows.map(([k, v]) => `<tr><td><strong>${plcEsc(formatPlcAddr(k))}</strong></td><td>${plcEsc(v)}</td></tr>`).join('')}</tbody></table>`;
}

function onPlcStEdit(val) {
  plcState.stCode = val;
  plcState.stUseCustom = true;
}

function syncStFromLadder() {
  plcState.stCode = generateStFromLadder();
  plcState.stUseCustom = false;
  plcState.stStatus = { ok: true, msg: '✅ Synced cleanly from Ladder Diagram.' };
  renderPlcStView('plcStageStubPanel');
}

function evalStBooleanExpr(expr) {
  let e = expr.trim()
    .replace(/\bTRUE\b/gi, 'true')
    .replace(/\bFALSE\b/gi, 'false')
    .replace(/\bAND\b/gi, '&&')
    .replace(/\bOR\b/gi, '||')
    .replace(/\bNOT\b/gi, '!')
    .replace(/\b([IQM]\d+\.\d+)\b/g, (_, addr) => (isAddrOn(addr) ? 'true' : 'false'))
    .replace(/\b(T\d+)\.Q\b/g, (_, t) => (plcState.timers[t] && plcState.timers[t].done ? 'true' : 'false'));

  if (/[^truefalse&|!()\s]/.test(e)) {
    throw new Error('Unknown token in expression: ' + expr);
  }
  return Boolean(Function('"use strict"; return (' + e + ');')());
}

function executePlcStCode(code, dt) {
  const clean = code.replace(/\(\*[\s\S]*?\*\)/g, '');
  const stmts = clean.split(';').map(s => s.trim()).filter(Boolean);

  for (const st of stmts) {
    // 1. Timer Call: T1(IN := expr, PT := T#5s)
    const tmMatch = st.match(/^(T\d+)\s*\(\s*IN\s*:=\s*(.+?)\s*,\s*PT\s*:=\s*T#([\d.]+)s?\s*\)$/i);
    if (tmMatch) {
      const tId = tmMatch[1].toUpperCase();
      const inVal = evalStBooleanExpr(tmMatch[2]);
      const ptSec = Number(tmMatch[3]) || 5;
      if (!plcState.timers[tId]) plcState.timers[tId] = { type: 'TON', pt: ptSec, et: 0, done: false };
      plcState.timers[tId].pt = ptSec;
      if (inVal) {
        plcState.timers[tId].et = Math.min(ptSec, Number((plcState.timers[tId].et + dt).toFixed(1)));
        plcState.timers[tId].done = plcState.timers[tId].et >= ptSec;
      } else {
        plcState.timers[tId].et = 0;
        plcState.timers[tId].done = false;
      }
      continue;
    }

    // 2. IF ... THEN ... [ELSE ...] END_IF
    const ifMatch = st.match(/^IF\s+(.+?)\s+THEN\s+([QM]\d+\.\d+)\s*:=\s*(.+?)(?:\s+ELSE\s+([QM]\d+\.\d+)\s*:=\s*(.+?))?\s+END_IF$/i);
    if (ifMatch) {
      const cond = evalStBooleanExpr(ifMatch[1]);
      if (cond) {
        const target = ifMatch[2].toUpperCase();
        const val = evalStBooleanExpr(ifMatch[3]);
        if (target.startsWith('Q')) plcState.outputs[target] = val;
        else plcState.memory[target] = val;
      } else if (ifMatch[4]) {
        const target2 = ifMatch[4].toUpperCase();
        const val2 = evalStBooleanExpr(ifMatch[5]);
        if (target2.startsWith('Q')) plcState.outputs[target2] = val2;
        else plcState.memory[target2] = val2;
      }
      continue;
    }

    // 3. Direct Assignment: Q0.0 := expr
    const assignMatch = st.match(/^([QM]\d+\.\d+)\s*:=\s*(.+)$/i);
    if (assignMatch) {
      const target = assignMatch[1].toUpperCase();
      const val = evalStBooleanExpr(assignMatch[2]);
      if (target.startsWith('Q')) plcState.outputs[target] = val;
      else plcState.memory[target] = val;
      continue;
    }

    throw new Error('Syntax error near: "' + st.slice(0, 32) + '"');
  }
}

function compileAndRunSt() {
  const ta = document.getElementById('plcStTextarea');
  if (ta) plcState.stCode = ta.value;
  plcState.stUseCustom = true;
  try {
    executePlcStCode(plcState.stCode, 0);
    plcState.stStatus = { ok: true, msg: '✅ Compiled cleanly! ST Engine active.' };
    if (plcState.simMode !== 'run') togglePlcRun();
    else {
      renderPlcAll();
      renderPlcStView('plcStageStubPanel');
    }
  } catch (err) {
    plcState.stStatus = { ok: false, msg: '❌ ' + err.message };
    renderPlcStView('plcStageStubPanel');
  }
}

/* ---------------- 3. SFC (SEQUENTIAL FUNCTION CHART) ---------------- */
function loadPlcSfcPreset(preset) {
  plcState.sfc.preset = preset;
  plcState.sfc.activeStep = 'S0';
  plcState.sfc.stepElapsed = 0;

  if (preset === 'traffic') {
    plcState.sfc.steps = [
      { id: 'S0', title: 'S0: RED LIGHT', action: 'Q0.0 = RED ON', out: 'Q0.0', trans: 'T1_3S', transLabel: '3.0s Elapsed' },
      { id: 'S1', title: 'S1: GREEN LIGHT', action: 'Q0.1 = GREEN ON', out: 'Q0.1', trans: 'T1_3S', transLabel: '3.0s Elapsed' },
      { id: 'S2', title: 'S2: YELLOW LIGHT', action: 'Q0.2 = YELLOW ON', out: 'Q0.2', trans: 'T1_2S', transLabel: '2.0s Elapsed' }
    ];
  } else {
    plcState.sfc.steps = [
      { id: 'S0', title: 'S0: IDLE / READY', action: 'All Outputs OFF', out: null, trans: 'I0.0', transLabel: 'START_PB (I0.0)' },
      { id: 'S1', title: 'S1: FILL / MOTOR ON', action: 'SET Q0.0 (Motor/Pump)', out: 'Q0.0', trans: 'T1_3S', transLabel: 'Timer 3.0s Done' },
      { id: 'S2', title: 'S2: PROCESS / HEAT', action: 'SET Q0.1 (Run Lamp)', out: 'Q0.1', trans: 'I0.2', transLabel: 'PROX_SENS (I0.2)' },
      { id: 'S3', title: 'S3: DISCHARGE / DONE', action: 'SET Q0.2 (Batch Alarm)', out: 'Q0.2', trans: 'I0.1_NC', transLabel: 'STOP/RESET (!I0.1)' }
    ];
  }
  renderPlcSfcView('plcStageStubPanel');
}

function stepPlcSfcEngine(dt) {
  const sfc = plcState.sfc;
  const idx = sfc.steps.findIndex(s => s.id === sfc.activeStep);
  const cur = sfc.steps[idx >= 0 ? idx : 0];
  sfc.stepElapsed = Number((sfc.stepElapsed + dt).toFixed(1));

  Object.keys(plcState.outputs).forEach(k => { plcState.outputs[k] = false; });
  if (cur.out) plcState.outputs[cur.out] = true;

  let goNext = false;
  if (cur.trans === 'I0.0') goNext = Boolean(plcState.inputs['I0.0']);
  else if (cur.trans === 'I0.2') goNext = Boolean(plcState.inputs['I0.2']);
  else if (cur.trans === 'I0.1_NC') goNext = !plcState.inputs['I0.1'];
  else if (cur.trans === 'T1_3S') goNext = sfc.stepElapsed >= 3.0;
  else if (cur.trans === 'T1_2S') goNext = sfc.stepElapsed >= 2.0;

  if (goNext) {
    const nxt = sfc.steps[(idx + 1) % sfc.steps.length];
    sfc.activeStep = nxt.id;
    sfc.stepElapsed = 0;
  }
}

function renderPlcSfcView(targetId) {
  const wrap = document.getElementById(targetId);
  if (!wrap) return;
  wrap.innerHTML = `
    <div class="plc-lang-shell">
      <div class="plc-lang-toolbar">
        <strong>📊 SFC (Sequential Function Chart)</strong>
        <div class="plc-lang-tb-btns">
          <button type="button" class="plc-btn sec" onclick="loadPlcSfcPreset('batch')">🏭 Batch Cycle</button>
          <button type="button" class="plc-btn sec" onclick="loadPlcSfcPreset('traffic')">🚦 Traffic Light</button>
          <button type="button" class="plc-btn primary" onclick="if(plcState.simMode!=='run') togglePlcRun()">▶ Run SFC</button>
        </div>
      </div>
      <div class="plc-fbd-canvas-wrap">
        <svg id="plcSfcSvg" viewBox="0 0 720 460" preserveAspectRatio="xMidYMid meet"></svg>
      </div>
    </div>
  `;
  renderPlcSfcSvgOnly();
}

function renderPlcSfcSvgOnly() {
  const svg = document.getElementById('plcSfcSvg');
  if (!svg) return;
  const pal = getPlcPalette();
  const sfc = plcState.sfc;

  let curY = 24;
  let markup = '';

  sfc.steps.forEach((st, idx) => {
    const isAct = plcState.simMode === 'run' && sfc.activeStep === st.id;
    const isInit = idx === 0;
    const stroke = isAct ? pal.active : pal.wire;

    // Step Box + Action Box
    markup += `
      <rect x="90" y="${curY}" width="175" height="44" rx="5" fill="${isAct ? '#16a34a' : pal.box}" stroke="${stroke}" stroke-width="${isInit ? 3 : 2}"/>
      ${isInit ? `<rect x="94" y="${curY + 4}" width="167" height="36" rx="3" fill="none" stroke="${isAct ? '#ffffff' : pal.rail}" stroke-width="1.2"/>` : ''}
      <text x="177" y="${curY + 26}" text-anchor="middle" font-size="11" font-weight="900" fill="${isAct ? '#ffffff' : pal.text}">${plcEsc(st.title)}</text>

      <line x1="265" y1="${curY + 22}" x2="310" y2="${curY + 22}" stroke="${stroke}" stroke-width="2"/>
      <rect x="310" y="${curY + 4}" width="230" height="36" rx="5" fill="${pal.box}" stroke="${stroke}" stroke-width="1.8"/>
      <text x="322" y="${curY + 26}" font-size="10.5" font-weight="700" fill="${isAct ? pal.active : pal.addr}">N | ${plcEsc(st.action)} ${isAct ? `(${sfc.stepElapsed.toFixed(1)}s)` : ''}</text>
    `;

    // Transition Bar
    const lineY1 = curY + 44;
    const transY = curY + 68;
    const lineY2 = curY + 92;
    markup += `
      <line x1="177" y1="${lineY1}" x2="177" y2="${lineY2}" stroke="${pal.wire}" stroke-width="2"/>
      <line x1="157" y1="${transY}" x2="197" y2="${transY}" stroke="${pal.rail}" stroke-width="3.2"/>
      <text x="208" y="${transY + 4}" font-size="10.5" font-weight="800" fill="${pal.comment}">↳ Transition: ${plcEsc(st.transLabel)}</text>
    `;

    curY += 92;
  });

  // Return loop line back to S0
  markup += `
    <polyline points="177,${curY} 177,${curY + 14} 42,${curY + 14} 42,46 90,46" fill="none" stroke="${pal.wire}" stroke-width="2" stroke-dasharray="5,3"/>
    <polygon points="84,42 92,46 84,50" fill="${pal.wire}"/>
  `;

  svg.setAttribute('viewBox', `0 0 680 ${curY + 28}`);
  svg.innerHTML = `<rect x="0" y="0" width="680" height="${curY + 28}" fill="${pal.bg}"/>${markup}`;
}
/* =========================================================
   STAGE 09: INDUSTRIAL PROJECT LIBRARY & INTERACTIVE MIMICS
========================================================= */
plcState.activeProjectType = 'motor_sd';

const PLC_INDUSTRIAL_PROJECTS = [
  {
    id: 'motor_sd',
    icon: '⚡',
    title: '1. Motor Star-Delta Starter',
    tag: 'Motor Control',
    desc: '৩-ফেজ ইন্ডাস্ট্রিয়াল মোটরের স্টার্টিং কারেন্ট কমানোর জন্য Main, Star (5s) এবং Delta কন্টাক্টরের অটো-সিকোয়েন্স ও ইন্টারলক।',
    ioMap: 'I0.0=Start PB • I0.1=Stop/OLR • Q0.0=Main • Q0.1=Star • Q0.2=Delta • T1=5.0s',
    rungs: [
      {
        id: 'sd_r1', num: '001', comment: 'Master Run Latch (Start I0.0 / Stop I0.1)',
        branches: [
          [
            { kind: 'NO', addr: 'I0.0', label: 'START_PB' },
            { kind: 'NC', addr: 'I0.1', label: 'STOP_OLR' },
            { kind: 'COIL', addr: 'Q0.0', label: 'KM_MAIN' }
          ],
          [{ kind: 'NO', addr: 'Q0.0', label: 'LATCH' }]
        ]
      },
      {
        id: 'sd_r2', num: '002', comment: 'Star-Delta Changeover Timer (5.0s)',
        branches: [[
          { kind: 'NO', addr: 'Q0.0', label: 'KM_MAIN' },
          { kind: 'TON', addr: 'T1', pt: '5.0s', label: 'SD_TMR' },
          { kind: 'COIL', addr: 'M0.0', label: 'SD_DONE' }
        ]]
      },
      {
        id: 'sd_r3', num: '003', comment: 'Star Contactor (Interlocked with Delta)',
        branches: [[
          { kind: 'NO', addr: 'Q0.0', label: 'KM_MAIN' },
          { kind: 'NC', addr: 'M0.0', label: 'T1_NC' },
          { kind: 'NC', addr: 'Q0.2', label: 'INT_D' },
          { kind: 'COIL', addr: 'Q0.1', label: 'KM_STAR' }
        ]]
      },
      {
        id: 'sd_r4', num: '004', comment: 'Delta Contactor (Interlocked with Star)',
        branches: [[
          { kind: 'NO', addr: 'Q0.0', label: 'KM_MAIN' },
          { kind: 'NO', addr: 'M0.0', label: 'T1_NO' },
          { kind: 'NC', addr: 'Q0.1', label: 'INT_Y' },
          { kind: 'COIL', addr: 'Q0.2', label: 'KM_DELTA' }
        ]]
      },
      {
        id: 'sd_r5', num: '005', comment: 'Motor Fault / Stop Lamp',
        branches: [[
          { kind: 'NC', addr: 'Q0.0', label: 'STOPPED' },
          { kind: 'COIL', addr: 'Q0.3', label: 'STOP_LMP' }
        ]]
      }
    ]
  },
  {
    id: 'water_tank',
    icon: '💧',
    title: '2. Water Level Control',
    tag: 'Tank Automation',
    desc: 'ট্যাংকের পানি নিচে নামলে (Min Float) পাম্প অটো চালু হবে এবং Max লেভেলে পৌঁছালে বন্ধ হবে; Dry-Run প্রোটেকশনসহ।',
    ioMap: 'I0.0=Low Level • I0.1=High Level (Full) • I0.2=Auto Mode • I0.3=Dry Fault • Q0.0=Pump',
    rungs: [
      {
        id: 'wt_r1', num: '001', comment: 'Auto Pump Start/Hold (Low I0.0 / High I0.1)',
        branches: [
          [
            { kind: 'NO', addr: 'I0.0', label: 'LOW_LVL' },
            { kind: 'NC', addr: 'I0.1', label: 'HIGH_LVL' },
            { kind: 'NC', addr: 'I0.3', label: 'NO_FAULT' },
            { kind: 'COIL', addr: 'Q0.0', label: 'PUMP_MTR' }
          ],
          [{ kind: 'NO', addr: 'Q0.0', label: 'HOLD' }]
        ]
      },
      {
        id: 'wt_r2', num: '002', comment: 'Tank Full Indicator Lamp',
        branches: [[
          { kind: 'NO', addr: 'I0.1', label: 'HIGH_LVL' },
          { kind: 'COIL', addr: 'Q0.1', label: 'FULL_LMP' }
        ]]
      },
      {
        id: 'wt_r3', num: '003', comment: 'Dry-Run / Sump Empty Alarm',
        branches: [[
          { kind: 'NO', addr: 'I0.3', label: 'DRY_FLT' },
          { kind: 'COIL', addr: 'Q0.2', label: 'ALARM_BZ' }
        ]]
      },
      {
        id: 'wt_r4', num: '004', comment: 'Auto Mode Status Light',
        branches: [[
          { kind: 'NO', addr: 'I0.2', label: 'AUTO_SW' },
          { kind: 'COIL', addr: 'Q0.3', label: 'AUTO_LMP' }
        ]]
      }
    ]
  },
  {
    id: 'conveyor',
    icon: '📦',
    title: '3. Conveyor & Part Counter',
    tag: 'Conveyor System',
    desc: 'কনভেয়ার বেল্টে বক্স/পার্টস সেন্সর (I0.2) দিয়ে গণনা করবে; ৩টি বক্স পূর্ণ হলে ডাইভার্টার গেট (Q0.2) ও অ্যালার্ম চালু হবে।',
    ioMap: 'I0.0=Start • I0.1=Stop • I0.2=Part Sensor • Q0.0=Conveyor • C1=PV 3 • Q0.2=Diverter',
    rungs: [
      {
        id: 'cv_r1', num: '001', comment: 'Conveyor Motor Start/Stop Latch',
        branches: [
          [
            { kind: 'NO', addr: 'I0.0', label: 'START_PB' },
            { kind: 'NC', addr: 'I0.1', label: 'STOP_PB' },
            { kind: 'COIL', addr: 'Q0.0', label: 'CONV_MTR' }
          ],
          [{ kind: 'NO', addr: 'Q0.0', label: 'LATCH' }]
        ]
      },
      {
        id: 'cv_r2', num: '002', comment: 'Part Detection Counter (Target = 3 Boxes)',
        branches: [[
          { kind: 'NO', addr: 'Q0.0', label: 'CONV_RUN' },
          { kind: 'NO', addr: 'I0.2', label: 'PART_SNS' },
          { kind: 'CTU', addr: 'C1', pv: '3', label: 'BOX_CNT' },
          { kind: 'COIL', addr: 'Q0.1', label: 'BATCH_OK' }
        ]]
      },
      {
        id: 'cv_r3', num: '003', comment: 'Diverter Solenoid Gate (When Batch Full)',
        branches: [[
          { kind: 'NO', addr: 'Q0.1', label: 'BATCH_OK' },
          { kind: 'COIL', addr: 'Q0.2', label: 'DIVERTER' }
        ]]
      }
    ]
  },
  {
    id: 'amf',
    icon: '🔌',
    title: '4. Generator AMF Panel',
    tag: 'Generator AMF',
    desc: 'গ্রিড (REB/DESCO) চলে গেলে ৩ সেকেন্ড পর জেনারেটর চালু হবে ও Mains–Gen কন্টাক্টর ইন্টারলক নিশ্চিত করবে।',
    ioMap: 'I0.0=Grid Healthy • I0.1=Emergency Stop • Q0.0=Mains Cont • Q0.1=Gen Start • Q0.2=Gen Cont',
    rungs: [
      {
        id: 'amf_r1', num: '001', comment: 'Mains Contactor (Active when Grid OK & Gen OFF)',
        branches: [[
          { kind: 'NO', addr: 'I0.0', label: 'GRID_OK' },
          { kind: 'NC', addr: 'I0.1', label: 'E_STOP' },
          { kind: 'NC', addr: 'Q0.2', label: 'INT_GEN' },
          { kind: 'COIL', addr: 'Q0.0', label: 'KM_MAINS' }
        ]]
      },
      {
        id: 'amf_r2', num: '002', comment: 'Mains Failure Delay (3.0s) before Gen Crank',
        branches: [[
          { kind: 'NC', addr: 'I0.0', label: 'GRID_FAIL' },
          { kind: 'NC', addr: 'I0.1', label: 'E_STOP' },
          { kind: 'TON', addr: 'T1', pt: '3.0s', label: 'FAIL_DLY' },
          { kind: 'COIL', addr: 'Q0.1', label: 'GEN_RUN' }
        ]]
      },
      {
        id: 'amf_r3', num: '003', comment: 'Generator ATS Contactor (Interlocked with Mains)',
        branches: [[
          { kind: 'NO', addr: 'Q0.1', label: 'GEN_RUN' },
          { kind: 'NC', addr: 'Q0.0', label: 'INT_MAIN' },
          { kind: 'COIL', addr: 'Q0.2', label: 'KM_GEN' }
        ]]
      }
    ]
  },
  {
    id: 'lift',
    icon: '🛗',
    title: '5. Lift / Elevator Automation',
    tag: 'Lift Control',
    desc: '২-তলা লিফটের ডোর-সেফটি ইন্টারলকসহ Up/Down মোটর কন্ট্রোল ও ফ্লোর ইন্ডিকেটর লজিক।',
    ioMap: 'I0.0=Call Floor 2 (Up) • I0.1=Call Floor 1 (Down) • I0.2=Door Closed • Q0.0=Motor Up • Q0.1=Motor Down',
    rungs: [
      {
        id: 'lf_r1', num: '001', comment: 'Lift UP Motor (Door Closed & Down OFF)',
        branches: [[
          { kind: 'NO', addr: 'I0.0', label: 'CALL_UP' },
          { kind: 'NO', addr: 'I0.2', label: 'DOOR_CLS' },
          { kind: 'NC', addr: 'Q0.1', label: 'INT_DN' },
          { kind: 'COIL', addr: 'Q0.0', label: 'MTR_UP' }
        ]]
      },
      {
        id: 'lf_r2', num: '002', comment: 'Lift DOWN Motor (Door Closed & Up OFF)',
        branches: [[
          { kind: 'NO', addr: 'I0.1', label: 'CALL_DN' },
          { kind: 'NO', addr: 'I0.2', label: 'DOOR_CLS' },
          { kind: 'NC', addr: 'Q0.0', label: 'INT_UP' },
          { kind: 'COIL', addr: 'Q0.1', label: 'MTR_DN' }
        ]]
      },
      {
        id: 'lf_r3', num: '003', comment: 'Door Open Safety Warning Lamp',
        branches: [[
          { kind: 'NC', addr: 'I0.2', label: 'DOOR_OPN' },
          { kind: 'COIL', addr: 'Q0.2', label: 'DOOR_ALM' }
        ]]
      }
    ]
  },
  {
    id: 'process',
    icon: '🧪',
    title: '6. Boiler / Batch Process Control',
    tag: 'Process Control',
    desc: 'ইন্ডাস্ট্রিয়াল ব্যাচ মিক্সিং ও হিটিং প্রসেস: ইনলেট ভালভ → মিক্সার + হিটার টাইমার (4s) → ডিসচার্জ ভালভ।',
    ioMap: 'I0.0=Batch Start • I0.1=Stop • I0.2=Tank Full • Q0.0=Inlet Valve • Q0.1=Mixer/Heat • Q0.2=Drain',
    rungs: [
      {
        id: 'pr_r1', num: '001', comment: 'Batch Active Latch',
        branches: [
          [
            { kind: 'NO', addr: 'I0.0', label: 'START_PB' },
            { kind: 'NC', addr: 'I0.1', label: 'STOP_PB' },
            { kind: 'COIL', addr: 'M0.0', label: 'BATCH_ON' }
          ],
          [{ kind: 'NO', addr: 'M0.0', label: 'LATCH' }]
        ]
      },
      {
        id: 'pr_r2', num: '002', comment: 'Inlet Feed Valve (Until Tank Full I0.2)',
        branches: [[
          { kind: 'NO', addr: 'M0.0', label: 'BATCH_ON' },
          { kind: 'NC', addr: 'I0.2', label: 'TANK_FUL' },
          { kind: 'COIL', addr: 'Q0.0', label: 'IN_VALVE' }
        ]]
      },
      {
        id: 'pr_r3', num: '003', comment: 'Mixer & Heater Active when Full',
        branches: [[
          { kind: 'NO', addr: 'M0.0', label: 'BATCH_ON' },
          { kind: 'NO', addr: 'I0.2', label: 'TANK_FUL' },
          { kind: 'NC', addr: 'Q0.2', label: 'NO_DRAIN' },
          { kind: 'COIL', addr: 'Q0.1', label: 'MIX_HEAT' }
        ]]
      },
      {
        id: 'pr_r4', num: '004', comment: 'Heating Timer (4.0s) -> Open Discharge Valve',
        branches: [[
          { kind: 'NO', addr: 'Q0.1', label: 'MIX_HEAT' },
          { kind: 'TON', addr: 'T1', pt: '4.0s', label: 'MIX_TMR' },
          { kind: 'COIL', addr: 'Q0.2', label: 'DRAIN_VLV' }
        ]]
      }
    ]
  }
];

function renderPlcProjectsHtml(targetId) {
  const wrap = document.getElementById(targetId);
  if (!wrap) return;

  wrap.innerHTML = `
    <div class="plc-lang-shell">
      <div class="plc-lang-toolbar">
        <strong>🏭 Industrial Project Library (${PLC_INDUSTRIAL_PROJECTS.length} Ready Projects)</strong>
        <button type="button" class="plc-btn sec" onclick="setPlcDesktopLang('ladder')">⚡ Back to Ladder</button>
      </div>
      <div class="plc-proj-grid">
        ${PLC_INDUSTRIAL_PROJECTS.map(p => `
          <div class="plc-proj-card ${plcState.activeProjectType === p.id ? 'active' : ''}">
            <div class="plc-proj-head">
              <span class="plc-proj-ico">${p.icon}</span>
              <div>
                <span class="plc-proj-tag">${plcEsc(p.tag)}</span>
                <h4>${plcEsc(p.title)}</h4>
              </div>
            </div>
            <p class="plc-proj-desc">${plcEsc(p.desc)}</p>
            <div class="plc-proj-io"><b>I/O Map:</b> ${plcEsc(p.ioMap)}</div>
            <div class="plc-proj-actions">
              <button type="button" class="plc-btn primary" onclick="loadIndustrialProject('${p.id}', false)">📥 Load Ladder</button>
              <button type="button" class="plc-btn sec" onclick="loadIndustrialProject('${p.id}', true)">▶ Load &amp; Run</button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function loadIndustrialProject(projId, autoRun) {
  const proj = PLC_INDUSTRIAL_PROJECTS.find(p => p.id === projId);
  if (!proj) return;

  plcState.projectName = proj.title;
  plcState.activeProjectType = proj.id;
  plcState.rungs = JSON.parse(JSON.stringify(proj.rungs));
  plcState.stCode = '';
  plcState.stUseCustom = false;

  Object.keys(plcState.inputs).forEach(k => { plcState.inputs[k] = false; });
  Object.keys(plcState.outputs).forEach(k => { plcState.outputs[k] = false; });
  Object.keys(plcState.memory).forEach(k => { plcState.memory[k] = false; });
  if (plcState.timers && plcState.timers.T1) { plcState.timers.T1.et = 0; plcState.timers.T1.done = false; }
  if (plcState.counters && plcState.counters.C1) { plcState.counters.C1.cv = 0; plcState.counters.C1.done = false; }

  const titleEl = document.getElementById('plcProjectTitle');
  if (titleEl) titleEl.textContent = proj.title;

  if (autoRun && plcState.simMode !== 'run') {
    togglePlcRun();
  } else {
    renderPlcAll();
  }

  if (window.innerWidth < 768) {
    setPlcMobileTab('ladder');
  } else {
    setPlcDesktopLang('ladder');
  }
  resetPlcCamera();
}

function renderPlcProjectMimicSvg() {
  const p = plcState.activeProjectType;
  const q0 = Boolean(plcState.outputs['Q0.0']);
  const q1 = Boolean(plcState.outputs['Q0.1']);
  const q2 = Boolean(plcState.outputs['Q0.2']);

  if (p === 'water_tank') {
    const levelH = plcState.inputs['I0.1'] ? 72 : (q0 ? 48 : 22);
    return `
      <div class="plc-mimic-box">
        <strong>💧 Live Water Tank Mimic</strong>
        <svg viewBox="0 0 260 110" class="plc-mimic-svg">
          <rect x="20" y="16" width="80" height="80" rx="6" fill="#f1f5f9" stroke="#334155" stroke-width="2.5"/>
          <rect x="22" y="${94 - levelH}" width="76" height="${levelH}" fill="#38bdf8" opacity="0.82"/>
          <text x="60" y="60" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">${plcState.inputs['I0.1'] ? 'FULL' : (q0 ? 'FILLING' : 'LOW')}</text>
          <line x1="100" y1="80" x2="150" y2="80" stroke="${q0 ? '#16a34a' : '#64748b'}" stroke-width="4"/>
          <circle cx="172" cy="80" r="18" fill="${q0 ? '#16a34a' : '#e2e8f0'}" stroke="#334155" stroke-width="2"/>
          <text x="172" y="84" text-anchor="middle" font-size="10" font-weight="800" fill="${q0 ? '#fff' : '#0f172a'}">PUMP</text>
          <circle cx="225" cy="34" r="10" fill="${q1 ? '#16a34a' : '#cbd5e1'}"/>
          <text x="225" y="54" text-anchor="middle" font-size="9" font-weight="700">FULL</text>
          <circle cx="225" cy="78" r="10" fill="${q2 ? '#dc2626' : '#cbd5e1'}"/>
          <text x="225" y="98" text-anchor="middle" font-size="9" font-weight="700">ALARM</text>
        </svg>
      </div>
    `;
  }

  if (p === 'conveyor') {
    const cv = plcState.counters && plcState.counters.C1 ? plcState.counters.C1.cv : 0;
    return `
      <div class="plc-mimic-box">
        <strong>📦 Live Conveyor &amp; Counter Mimic (Count: ${cv}/3)</strong>
        <svg viewBox="0 0 260 95" class="plc-mimic-svg">
          <rect x="20" y="50" width="190" height="16" rx="8" fill="${q0 ? '#16a34a' : '#64748b'}"/>
          <rect x="${plcState.inputs['I0.2'] ? 120 : 50}" y="26" width="28" height="22" rx="3" fill="#f59e0b" stroke="#78350f" stroke-width="1.5"/>
          <text x="115" y="82" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f172a">${q0 ? '▶ BELT RUNNING' : '■ BELT STOPPED'} ${q2 ? '• DIVERTER ON!' : ''}</text>
        </svg>
      </div>
    `;
  }

  if (p === 'lift') {
    const cabinY = q0 ? 18 : (q1 ? 66 : 42);
    return `
      <div class="plc-mimic-box">
        <strong>🛗 Live Elevator Shaft Mimic</strong>
        <svg viewBox="0 0 260 105" class="plc-mimic-svg">
          <rect x="85" y="10" width="54" height="86" fill="#e2e8f0" stroke="#334155" stroke-width="2"/>
          <rect x="92" y="${cabinY}" width="40" height="26" rx="3" fill="${(q0 || q1) ? '#2563eb' : '#475569'}"/>
          <text x="112" y="${cabinY + 17}" text-anchor="middle" font-size="9" font-weight="800" fill="#ffffff">CABIN</text>
          <text x="175" y="34" font-size="10" font-weight="800" fill="${q0 ? '#16a34a' : '#64748b'}">▲ UP: ${q0 ? 'ON' : 'OFF'}</text>
          <text x="175" y="64" font-size="10" font-weight="800" fill="${q1 ? '#2563eb' : '#64748b'}">▼ DN: ${q1 ? 'ON' : 'OFF'}</text>
          <text x="175" y="90" font-size="10" font-weight="800" fill="${q2 ? '#dc2626' : '#64748b'}">🚪 DOOR ALM</text>
        </svg>
      </div>
    `;
  }

  // Default Motor / AMF / Process Mimic
  const running = q0 || q1 || q2;
  return `
    <div class="plc-mimic-box">
      <strong>⚙️ Live Plant Status Mimic</strong>
      <div class="plc-mimic-pills">
        <span class="${q0 ? 'on' : ''}">Q0.0: ${q0 ? 'ACTIVE' : 'OFF'}</span>
        <span class="${q1 ? 'on' : ''}">Q0.1: ${q1 ? 'ACTIVE' : 'OFF'}</span>
        <span class="${q2 ? 'on' : ''}">Q0.2: ${q2 ? 'ACTIVE' : 'OFF'}</span>
        <span class="${running ? 'on' : ''}">${running ? '● RUNNING' : '○ IDLE'}</span>
      </div>
    </div>
  `;
}

// Wrap HMI renderer to automatically include Project Mimic graphic
(function () {
  const prevHmiFn = typeof window.renderPlcHmiHtml === 'function' ? window.renderPlcHmiHtml : null;
  window.renderPlcHmiHtml = function (targetId) {
    if (prevHmiFn) {
      prevHmiFn(targetId);
      const el = document.getElementById(targetId);
      if (el && !el.querySelector('.plc-mimic-box')) {
        el.insertAdjacentHTML('afterbegin', renderPlcProjectMimicSvg());
      }
      return;
    }
    const el = document.getElementById(targetId);
    if (!el) return;
    el.innerHTML = renderPlcProjectMimicSvg();
  };
})();
/* =========================================================
   STAGE 10: VFD DRIVE SIMULATOR & MODBUS RTU/TCP LAB
========================================================= */

// Safe fallback in case any cached/old code references buildSinglePageRungsSvg
function buildSinglePageRungsSvg(rungsSlice, pal) {
  return typeof buildPdfColumnSvg === 'function' ? buildPdfColumnSvg(rungsSlice, 1, true, pal) : '';
}

plcState.vfd = {
  motorName: 'Conveyor Motor (3-Ph 5.5 kW)',
  mode: 'manual', // 'manual' | 'auto_plc'
  running: false,
  dir: 'FWD',
  setpointHz: 35.0,
  actualHz: 0.0,
  ratedRpm: 1500,
  ratedAmps: 11.2,
  accelSec: 3.0,
  decelSec: 3.0,
  tempC: 32.0,
  kwhSaved: 0.0,
  fault: null,
  tripLimitAmps: 18.0
};

plcState.modbus = {
  protocol: 'RTU', // 'RTU' | 'TCP'
  slaveId: 1,
  baud: 9600,
  parity: '8N1',
  ip: '192.168.1.10',
  port: 502,
  fc: '03',
  regAddr: 40001,
  writeVal: 450, // 45.0 Hz
  lastTxHex: '01 03 00 00 00 06 C5 C8',
  lastRxHex: '01 03 0C 01 5E 00 00 00 00 00 00 00 20 00 00 B2 41',
  statusLog: 'Ready — Send Modbus Frame to read/write VFD & PLC registers.'
};

function calcModbusCrc16(bytes) {
  let crc = 0xFFFF;
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc & 1) ? ((crc >> 1) ^ 0xA001) : (crc >> 1);
    }
  }
  return [crc & 0xFF, (crc >> 8) & 0xFF];
}

function toHexBytes(arr) {
  return arr.map(b => (b & 0xFF).toString(16).toUpperCase().padStart(2, '0')).join(' ');
}

function stepPlcVfdEngine(dt) {
  const v = plcState.vfd;
  if (!v) return;

  if (v.mode === 'auto_plc') {
    v.running = Boolean(plcState.outputs['Q0.0']);
    v.dir = plcState.outputs['Q0.2'] ? 'REV' : 'FWD';
    if (plcState.outputs['Q0.1']) v.setpointHz = 25.0;
  }

  const targetHz = (v.running && !v.fault) ? Math.max(0, Math.min(70, Number(v.setpointHz) || 0)) : 0;
  const maxStepUp = (50 / Math.max(0.5, v.accelSec)) * dt;
  const maxStepDn = (50 / Math.max(0.5, v.decelSec)) * dt;

  if (v.actualHz < targetHz) {
    v.actualHz = Math.min(targetHz, Number((v.actualHz + maxStepUp).toFixed(2)));
  } else if (v.actualHz > targetHz) {
    v.actualHz = Math.max(targetHz, Number((v.actualHz - maxStepDn).toFixed(2)));
  }

  if (v.actualHz > 0.1) {
    const loadFactor = 0.35 + 0.65 * Math.min(1.2, v.actualHz / 50);
    v.currentAmps = Number((v.ratedAmps * loadFactor).toFixed(2));
    v.rpm = Math.round((v.actualHz / 50) * v.ratedRpm);
    v.tempC = Math.min(78, Number((v.tempC + 0.08 * dt).toFixed(1)));
    const pSaveKw = 5.5 * (1 - Math.pow(Math.min(1, v.actualHz / 50), 3));
    v.kwhSaved = Number((v.kwhSaved + Math.max(0, pSaveKw) * (dt / 3600)).toFixed(3));
  } else {
    v.currentAmps = 0.01;
    v.rpm = 0;
    v.tempC = Math.max(30, Number((v.tempC - 0.12 * dt).toFixed(1)));
  }

  if (v.currentAmps > v.tripLimitAmps) {
    v.fault = 'OC1: Over-Current Trip';
    v.running = false;
  }

  if (plcState.activeDesktopTab === 'vfd') {
    updatePlcVfdLiveDom();
  }
}

function buildVfdGaugeSvg(title, unit, val, min, max, decimals, warnPct) {
  const pct = Math.max(0, Math.min(1, (val - min) / (max - min)));
  const angleDeg = -120 + pct * 240;
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  const nx = 60 + Math.cos(rad) * 34;
  const ny = 60 + Math.sin(rad) * 34;
  const isWarn = pct >= (warnPct || 0.85);

  return `
    <div class="plc-vfd-gauge-card">
      <svg viewBox="0 0 120 112" class="plc-vfd-gauge-svg">
        <circle cx="60" cy="60" r="46" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2.5"/>
        <path d="M 24 81 A 41 41 0 1 1 96 81" fill="none" stroke="#22c55e" stroke-width="5" stroke-linecap="round"/>
        <path d="M 88 31 A 41 41 0 0 1 96 81" fill="none" stroke="${isWarn ? '#ef4444' : '#f59e0b'}" stroke-width="5" stroke-linecap="round"/>
        <line x1="60" y1="60" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="#0f172a" stroke-width="2.8" stroke-linecap="round"/>
        <circle cx="60" cy="60" r="4.5" fill="#0f172a"/>
        <text x="60" y="90" text-anchor="middle" font-size="8.5" font-weight="800" fill="#475569">${plcEsc(unit)}</text>
        <text x="60" y="101" text-anchor="middle" font-size="7.5" font-weight="700" fill="#64748b">${plcEsc(title)}</text>
      </svg>
      <div class="plc-vfd-gauge-readout">${Number(val || 0).toFixed(decimals)}</div>
    </div>
  `;
}

function updatePlcVfdLiveDom() {
  const v = plcState.vfd;
  const gaugesEl = document.getElementById('plcVfdGaugesRow');
  if (gaugesEl) {
    gaugesEl.innerHTML = [
      buildVfdGaugeSvg('Frequency', 'Hz', v.actualHz, 0, 70, 2, 0.85),
      buildVfdGaugeSvg('Current', 'Amps', v.currentAmps || 0.01, 0, 30, 2, 0.65),
      buildVfdGaugeSvg('Speed', 'RPM', v.rpm || 0, 0, 1500, 0, 0.90),
      buildVfdGaugeSvg('Energy Saving', 'kWh', v.kwhSaved, 0, 500, 2, 0.98),
      buildVfdGaugeSvg('Temperature', 'C°', v.tempC, -20, 80, 1, 0.80)
    ].join('');
  }

  const stEl = document.getElementById('plcVfdRunStateText');
  if (stEl) {
    stEl.textContent = v.fault ? `FAULT: ${v.fault}` : (v.actualHz > 0.2 ? `Running (${v.dir}) • ${v.actualHz.toFixed(1)} Hz` : 'Stopped');
    stEl.className = 'plc-vfd-state-badge ' + (v.fault ? 'fault' : (v.actualHz > 0.2 ? 'run' : 'stop'));
  }

  const regBody = document.getElementById('plcModbusRegBody');
  if (regBody) {
    const regs = [
      ['40001', 'VFD Frequency Setpoint (×10)', Math.round(v.setpointHz * 10), `${v.setpointHz.toFixed(1)} Hz`],
      ['40002', 'VFD Output Frequency (×10)', Math.round(v.actualHz * 10), `${v.actualHz.toFixed(1)} Hz`],
      ['40003', 'Motor Current (×100)', Math.round((v.currentAmps || 0) * 100), `${(v.currentAmps || 0).toFixed(2)} A`],
      ['40004', 'Motor Speed (RPM)', v.rpm || 0, `${v.rpm || 0} RPM`],
      ['40005', 'Drive IGBT Temp (×10)', Math.round(v.tempC * 10), `${v.tempC.toFixed(1)} °C`],
      ['40006', 'Drive Status Word', (v.running ? 1 : 0) | (v.dir === 'REV' ? 2 : 0) | (v.fault ? 8 : 0), v.fault ? 'FAULT' : (v.running ? 'RUN' : 'IDLE')]
    ];
    regBody.innerHTML = regs.map(r => `
      <tr>
        <td><b>${r[0]}</b></td>
        <td>${plcEsc(r[1])}</td>
        <td><code>${r[2]}</code></td>
        <td>${plcEsc(r[3])}</td>
      </tr>
    `).join('');
  }
}

function setVfdControlMode(mode) {
  plcState.vfd.mode = mode;
  renderPlcVfdCommHtml('plcStageStubPanel');
}

function toggleVfdRunStop() {
  const v = plcState.vfd;
  if (v.fault) {
    alert('Reset VFD Fault first!');
    return;
  }
  v.mode = 'manual';
  v.running = !v.running;
  if (plcState.simMode !== 'run') togglePlcRun();
  renderPlcVfdCommHtml('plcStageStubPanel');
}

function toggleVfdDirection() {
  plcState.vfd.dir = plcState.vfd.dir === 'FWD' ? 'REV' : 'FWD';
  renderPlcVfdCommHtml('plcStageStubPanel');
}

function setVfdFreqSetpoint(val) {
  const hz = Math.max(0, Math.min(70, Number(val) || 0));
  plcState.vfd.setpointHz = hz;
  const rng = document.getElementById('plcVfdFreqRange');
  const num = document.getElementById('plcVfdFreqInput');
  if (rng && document.activeElement !== rng) rng.value = hz;
  if (num && document.activeElement !== num) num.value = hz;
  updatePlcVfdLiveDom();
}

function triggerVfdTestFault() {
  plcState.vfd.fault = 'OC1: Over-Current Trip';
  plcState.vfd.running = false;
  updatePlcVfdLiveDom();
}

function resetVfdFault() {
  plcState.vfd.fault = null;
  updatePlcVfdLiveDom();
}

function sendModbusCommand() {
  const mb = plcState.modbus;
  const protoEl = document.getElementById('mbProtoSel');
  const fcEl = document.getElementById('mbFcSel');
  const slaveEl = document.getElementById('mbSlaveId');
  const regEl = document.getElementById('mbRegAddr');
  const valEl = document.getElementById('mbWriteVal');

  if (protoEl) mb.protocol = protoEl.value;
  if (fcEl) mb.fc = fcEl.value;
  if (slaveEl) mb.slaveId = Math.max(1, Math.min(247, parseInt(slaveEl.value, 10) || 1));
  if (regEl) mb.regAddr = parseInt(regEl.value, 10) || 40001;
  if (valEl) mb.writeVal = parseInt(valEl.value, 10) || 0;

  const offset = Math.max(0, mb.regAddr - 40001);
  const hiAddr = (offset >> 8) & 0xFF;
  const loAddr = offset & 0xFF;

  // Execute write if FC06
  if (mb.fc === '06') {
    if (mb.regAddr === 40001) {
      plcState.vfd.setpointHz = Math.max(0, Math.min(70, mb.writeVal / 10));
      mb.statusLog = `✓ FC06 Write OK: 40001 Setpoint = ${plcState.vfd.setpointHz.toFixed(1)} Hz`;
    } else if (mb.regAddr === 40006) {
      plcState.vfd.mode = 'manual';
      plcState.vfd.running = (mb.writeVal & 1) === 1;
      plcState.vfd.dir = (mb.writeVal & 2) === 2 ? 'REV' : 'FWD';
      if (plcState.vfd.running && plcState.simMode !== 'run') togglePlcRun();
      mb.statusLog = `✓ FC06 Write OK: Command Word = ${mb.writeVal} (${plcState.vfd.running ? 'RUN ' + plcState.vfd.dir : 'STOP'})`;
    } else {
      mb.statusLog = `⚠️ Register ${mb.regAddr} is Read-Only! Try 40001 (Freq) or 40006 (Run/Stop).`;
    }
  } else {
    mb.statusLog = `✓ FC${mb.fc} Poll OK: Read from Slave #${mb.slaveId} @ ${mb.regAddr}`;
  }

  const pdu = mb.fc === '06'
    ? [mb.slaveId, 0x06, hiAddr, loAddr, (mb.writeVal >> 8) & 0xFF, mb.writeVal & 0xFF]
    : [mb.slaveId, parseInt(mb.fc, 16), hiAddr, loAddr, 0x00, 0x06];

  const v = plcState.vfd;
  const dataWords = [
    Math.round(v.setpointHz * 10),
    Math.round(v.actualHz * 10),
    Math.round((v.currentAmps || 0) * 100),
    v.rpm || 0,
    Math.round(v.tempC * 10),
    v.running ? 1 : 0
  ];
  const rxPdu = mb.fc === '06'
    ? [...pdu]
    : [mb.slaveId, parseInt(mb.fc, 16), 12, ...dataWords.flatMap(w => [(w >> 8) & 0xFF, w & 0xFF])];

  if (mb.protocol === 'RTU') {
    const txCrc = calcModbusCrc16(pdu);
    const rxCrc = calcModbusCrc16(rxPdu);
    mb.lastTxHex = toHexBytes([...pdu, ...txCrc]);
    mb.lastRxHex = toHexBytes([...rxPdu, ...rxCrc]);
  } else {
    const mbapTx = [0x00, 0x01, 0x00, 0x00, 0x00, pdu.length];
    const mbapRx = [0x00, 0x01, 0x00, 0x00, 0x00, rxPdu.length];
    mb.lastTxHex = toHexBytes([...mbapTx, ...pdu]);
    mb.lastRxHex = toHexBytes([...mbapRx, ...rxPdu]);
  }

  renderPlcVfdCommHtml('plcStageStubPanel');
}

function renderPlcVfdCommHtml(targetId) {
  const wrap = document.getElementById(targetId);
  if (!wrap) return;
  const v = plcState.vfd;
  const mb = plcState.modbus;

  wrap.innerHTML = `
    <div class="plc-lang-shell">
      <!-- VFD DRIVE SIMULATOR PANEL -->
      <div class="plc-vfd-panel">
        <div class="plc-vfd-top">
          <div>
            <strong>⚡ VFD Motor Drive Simulator</strong>
            <small>${plcEsc(v.motorName)} • ${v.mode === 'auto_plc' ? 'PLC Q0.0 Auto Control' : 'Manual HMI Control'}</small>
          </div>
          <span id="plcVfdRunStateText" class="plc-vfd-state-badge ${v.fault ? 'fault' : (v.actualHz > 0.2 ? 'run' : 'stop')}">
            ${v.fault ? `FAULT: ${plcEsc(v.fault)}` : (v.actualHz > 0.2 ? `Running (${v.dir}) • ${v.actualHz.toFixed(1)} Hz` : 'Stopped')}
          </span>
        </div>

        <div id="plcVfdGaugesRow" class="plc-vfd-gauges-grid"></div>

        <div class="plc-vfd-ctrl-grid">
          <div class="plc-vfd-ctrl-box">
            <label>Control Mode</label>
            <div class="plc-vfd-mode-row">
              <button type="button" class="plc-btn ${v.mode === 'manual' ? 'primary' : 'sec'}" onclick="setVfdControlMode('manual')">Manual</button>
              <button type="button" class="plc-btn ${v.mode === 'auto_plc' ? 'primary' : 'sec'}" onclick="setVfdControlMode('auto_plc')">Auto (PLC Q0.0)</button>
            </div>
            <label style="margin-top:8px;">Frequency Setpoint (0–70 Hz)</label>
            <div class="plc-vfd-freq-row">
              <input id="plcVfdFreqRange" type="range" min="0" max="70" step="0.5" value="${v.setpointHz}" oninput="setVfdFreqSetpoint(this.value)">
              <input id="plcVfdFreqInput" type="number" min="0" max="70" step="0.5" value="${v.setpointHz}" oninput="setVfdFreqSetpoint(this.value)">
            </div>
          </div>

          <div class="plc-vfd-ctrl-box">
            <label>Drive Commands &amp; Fault Test</label>
            <div class="plc-vfd-btn-grid">
              <button type="button" class="plc-btn ${v.running ? 'danger' : 'primary'}" onclick="toggleVfdRunStop()">
                ${v.running ? '⏹ STOP' : '▶ START'}
              </button>
              <button type="button" class="plc-btn sec" onclick="toggleVfdDirection()">🔄 ${v.dir}</button>
              <button type="button" class="plc-btn sec" onclick="triggerVfdTestFault()">⚠️ Test Trip</button>
              <button type="button" class="plc-btn sec" onclick="resetVfdFault()">🔧 Reset</button>
            </div>
          </div>
        </div>
      </div>

      <!-- MODBUS RTU / TCP COMMUNICATION LAB -->
      <div class="plc-mb-panel">
        <div class="plc-lang-toolbar">
          <strong>🌐 Communication Lab — Modbus ${plcEsc(mb.protocol)} Simulator</strong>
          <button type="button" class="plc-btn primary" onclick="sendModbusCommand()">📡 Send Packet</button>
        </div>

        <div class="plc-mb-config">
          <div>
            <label>Protocol</label>
            <select id="mbProtoSel" onchange="sendModbusCommand()">
              <option value="RTU" ${mb.protocol === 'RTU' ? 'selected' : ''}>Modbus RTU (RS-485)</option>
              <option value="TCP" ${mb.protocol === 'TCP' ? 'selected' : ''}>Modbus TCP/IP (Port 502)</option>
            </select>
          </div>
          <div>
            <label>Slave / Unit ID</label>
            <input id="mbSlaveId" type="number" min="1" max="247" value="${mb.slaveId}">
          </div>
          <div>
            <label>Function Code</label>
            <select id="mbFcSel">
              <option value="03" ${mb.fc === '03' ? 'selected' : ''}>FC03: Read Holding Regs</option>
              <option value="06" ${mb.fc === '06' ? 'selected' : ''}>FC06: Write Single Reg</option>
            </select>
          </div>
          <div>
            <label>Register (40001=Hz, 40006=Run)</label>
            <input id="mbRegAddr" type="number" value="${mb.regAddr}">
          </div>
          <div>
            <label>Write Value (e.g. 450 = 45.0Hz, 1=Run)</label>
            <input id="mbWriteVal" type="number" value="${mb.writeVal}">
          </div>
        </div>

        <div class="plc-mb-frames">
          <div><small>TX (Master Request Hex):</small><code>${plcEsc(mb.lastTxHex)}</code></div>
          <div><small>RX (Slave Response Hex):</small><code>${plcEsc(mb.lastRxHex)}</code></div>
          <div class="plc-mb-log">${plcEsc(mb.statusLog)}</div>
        </div>

        <div class="plc-mb-table-wrap">
          <table class="plc-mb-table">
            <thead><tr><th>Reg</th><th>Parameter</th><th>Raw</th><th>Engineering</th></tr></thead>
            <tbody id="plcModbusRegBody"></tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  updatePlcVfdLiveDom();
}
/* =========================================================
   STAGE 11: AI PLC ASSISTANT (ONLINE + OFFLINE ANALYZER)
========================================================= */
const PLC_MY_PROJECTS_KEY = 'eeegpt_plc_saved_projects_v1';
const PLC_AUTOSAVE_KEY = 'eeegpt_plc_autosave_draft_v1';

plcState.aiChat = [
  {
    role: 'bot',
    text: 'আসসালামু আলাইকুম! আমি **EEEGPT AI PLC Assistant**। আপনার বর্তমান Ladder প্রোগ্রাম বিশ্লেষণ, Error/Fault খুঁজে বের করা, বাংলায় লজিক ব্যাখ্যা এবং নতুন PLC প্রোগ্রাম তৈরি করতে আমাকে প্রশ্ন করুন অথবা নিচের Quick বাটন চাপুন।'
  }
];
plcState.aiSending = false;
plcState.lastTestResults = null;

function buildPlcProgramSummaryText() {
  const rungsTxt = (plcState.rungs || []).map((r, i) => {
    const main = (r.nodes || []).map(n => `${n.type}(${n.addr || ''}${n.pt ? ' ' + n.pt + 's' : ''}${n.pv ? ' PV=' + n.pv : ''})`).join(' -> ');
    const br = (r.branch || []).map(n => `${n.type}(${n.addr || ''})`).join(' + ');
    return `Rung ${i + 1}: ${main}${br ? ' [Branch OR: ' + br + ']' : ''}`;
  }).join('\n');

  const activeIns = Object.entries(plcState.inputs || {}).filter(([, v]) => v).map(([k]) => k).join(', ') || 'None';
  const activeOuts = Object.entries(plcState.outputs || {}).filter(([, v]) => v).map(([k]) => k).join(', ') || 'None';
  return `Brand: ${plcState.brand || 'GENERIC'}\nMode: ${plcState.simMode}\nInputs ON: ${activeIns}\nOutputs ON: ${activeOuts}\n${rungsTxt}`;
}

function runLocalPlcDiagnostics() {
  const rungs = plcState.rungs || [];
  const issues = [];
  const outCoils = {};
  const timerCoils = new Set();
  const timerContacts = new Set();
  const counterCoils = new Set();
  const counterContacts = new Set();

  if (rungs.length === 0) {
    issues.push({ level: 'error', msg: 'প্রোগ্রামে কোনো Rung নেই! অন্তত ১টি Rung যোগ করুন।' });
  }

  rungs.forEach((r, idx) => {
    const nodes = r.nodes || [];
    const hasOutput = nodes.some(n => ['OUT', 'SET', 'RST', 'TON', 'TOF', 'TP', 'CTU', 'CTD', 'RES', 'ADD', 'SUB', 'MUL', 'DIV'].includes(n.type));
    if (!hasOutput) {
      issues.push({ level: 'error', msg: `Rung ${idx + 1}-এ কোনো Output/Coil/Timer/Counter নেই (অসম্পূর্ণ Rung)।` });
    }
    if (nodes.length > 0 && ['OUT', 'SET', 'RST'].includes(nodes[0].type)) {
      issues.push({ level: 'warn', msg: `Rung ${idx + 1}-এ কোনো Input Contact ছাড়াই সরাসরি Coil (${nodes[0].addr}) দেওয়া হয়েছে (Unconditional Output)।` });
    }

    nodes.forEach(n => {
      if (n.type === 'OUT' && n.addr) {
        outCoils[n.addr] = (outCoils[n.addr] || []);
        outCoils[n.addr].push(idx + 1);
      }
      if (['TON', 'TOF', 'TP'].includes(n.type) && n.addr) timerCoils.add(n.addr);
      if (['CTU', 'CTD'].includes(n.type) && n.addr) counterCoils.add(n.addr);
      if (['NO', 'NC'].includes(n.type) && n.addr) {
        if (n.addr.startsWith('T')) timerContacts.add(n.addr);
        if (n.addr.startsWith('C')) counterContacts.add(n.addr);
      }
    });
  });

  Object.entries(outCoils).forEach(([addr, rList]) => {
    if (rList.length > 1) {
      issues.push({ level: 'error', msg: `Double-Coil Error: ${addr} আউটপুটটি একাধিক Rung (${rList.join(', ')})-এ OUT হিসেবে ব্যবহার হয়েছে! এক্ষেত্রে শেষ Rung-টি আগেরটিকে ওভাররাইট করবে। (SET/RST অথবা Memory Bit M0 ব্যবহার করুন)।` });
    }
  });

  timerContacts.forEach(t => {
    if (!timerCoils.has(t)) {
      issues.push({ level: 'error', msg: `Missing Timer Coil: ${t} কন্টাক্ট ব্যবহার করা হয়েছে, কিন্তু কোনো Rung-এ ${t} টাইমার কয়েল নেই!` });
    }
  });

  counterContacts.forEach(c => {
    if (!counterCoils.has(c)) {
      issues.push({ level: 'error', msg: `Missing Counter Coil: ${c} কন্টাক্ট ব্যবহার করা হয়েছে, কিন্তু কোনো Rung-এ ${c} কাউন্টার কয়েল নেই!` });
    }
  });

  if (plcState.vfd && plcState.vfd.fault) {
    issues.push({ level: 'error', msg: `VFD Fault Active: ${plcState.vfd.fault} — VFD ট্যাব থেকে Fault Reset করুন।` });
  }

  return issues;
}

function diagnosePlcProgramLocal() {
  const issues = runLocalPlcDiagnostics();
  let reply = '';
  if (issues.length === 0) {
    reply = `✅ **প্রোগ্রাম অডিট সফল (0 Errors)!**\nআপনার বর্তমান প্রোগ্রামে (${plcState.rungs.length} Rungs) কোনো Double-Coil, অসম্পূর্ণ Rung বা Missing Timer/Counter পাওয়া যায়নি।\n\n**বর্তমান স্ট্যাটাস:**\n${buildPlcProgramSummaryText()}`;
  } else {
    reply = `🔎 **প্রোগ্রাম ডায়াগনস্টিক রিপোর্ট (${issues.length}টি বিষয় পাওয়া গেছে):**\n` +
      issues.map((it, i) => `${i + 1}. ${it.level === 'error' ? '❌' : '⚠️'} ${it.msg}`).join('\n');
  }
  plcState.aiChat.push({ role: 'user', text: '🔍 আমার বর্তমান PLC প্রোগ্রাম ও Fault চেক করো' });
  plcState.aiChat.push({ role: 'bot', text: reply });
  renderPlcAiAssistantHtml('plcStageStubPanel');
}

function generateOfflinePlcFallback(prompt) {
  const p = prompt.toLowerCase();
  if (p.includes('dol') || p.includes('motor') || p.includes('মোটর')) {
    return `⚡ **3-Phase DOL Motor Starter Logic (বাংলা ব্যাখ্যা):**\n• **I0.0 (NO):** Start Pushbutton\n• **I0.1 (NC):** Stop Pushbutton (ওভারলোড সিরিজ করা থাকে)\n• **Q0.0 (Coil + Branch NO):** Contactor Latch (Seal-in)\n\nনিচের বাটনে ক্লিক করে সরাসরি এডিটরে লোড করতে পারেন অথবা \`🏭 Projects\` থেকে **Motor Control (DOL)** ওপেন করুন।`;
  }
  if (p.includes('water') || p.includes('pump') || p.includes('tank') || p.includes('পানি')) {
    return `💧 **Automatic Water Level Control:**\n• **I0.0:** Low Level Sensor\n• **I0.1:** High Level Sensor (NC)\n• ট্যাংক খালি হলে \`Q0.0\` পাম্প চালু হবে এবং High সেন্সর পেলে বন্ধ হবে। \`🏭 Projects\` থেকে **Water Level Control** লোড করে টেস্ট করুন!`;
  }
  if (p.includes('traffic') || p.includes('timer') || p.includes('টাইমার')) {
    return `🚦 **Timer-based Sequence / Traffic Control:**\n\`TON\` (On-Delay Timer) দিয়ে ধাপে ধাপে সময় নিয়ন্ত্রণ করা হয়। প্রথম টাইমার \`T0\` পূর্ণ হলে তার \`T0\` NO কন্টাক্ট দিয়ে দ্বিতীয় ধাপ (\`Q0.1\` এবং \`T1\`) চালু হয়।`;
  }
  const issues = runLocalPlcDiagnostics();
  return `📘 **Offline PLC Analysis:**\nআপনি এখন অফলাইন মোডে আছেন বা সার্ভার সংযোগ পাওয়া যায়নি।\n\n**বর্তমান প্রোগ্রাম সামারি:**\n\`${buildPlcProgramSummaryText().replace(/\n/g, ' | ')}\`\n\n**Diagnostics:** ${issues.length === 0 ? 'কোনো সিনট্যাক্স এরর পাওয়া যায়নি ✅' : issues.map(x => '• ' + x.msg).join('\n')}`;
}

async function askPlcAiAssistant(customPrompt) {
  if (plcState.aiSending) return;
  const inp = document.getElementById('plcAiInput');
  const q = String(customPrompt !== undefined ? customPrompt : (inp ? inp.value : '')).trim();
  if (!q) return;

  if (inp && customPrompt === undefined) inp.value = '';
  plcState.aiChat.push({ role: 'user', text: q });
  plcState.aiSending = true;
  plcState.aiChat.push({ role: 'bot', text: '⏳ AI ইঞ্জিনিয়ার আপনার PLC প্রোগ্রাম বিশ্লেষণ করছে...' });
  renderPlcAiAssistantHtml('plcStageStubPanel');

  const sysContext = [{
    standard: 'PLC_LAB',
    title: 'Current Virtual PLC Program & Live State',
    clause: plcState.brand || 'GENERIC',
    limits: `Scan=${plcState.scanMs || 100}ms`,
    summary: buildPlcProgramSummaryText() + '\nDiagnostics: ' + JSON.stringify(runLocalPlcDiagnostics())
  }];

  try {
    const apiUrl = (location.hostname === 'eeegpt.vercel.app' || location.hostname.endsWith('.vercel.app'))
      ? '/api/chat'
      : 'https://eeegpt.vercel.app/api/chat';

    const res = await fetch(apiUrl, {
      method: 'POST',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: `[PLC Automation Assistant Request] Reply clearly in Bengali (with technical English terms). User asks: ${q}`,
        history: plcState.aiChat.slice(-6, -1).map(m => ({ role: m.role === 'user' ? 'user' : 'model', text: m.text })),
        context: sysContext
      })
    });

    if (!res.ok) throw new Error('API unavailable');
    const data = await res.json();
    plcState.aiChat[plcState.aiChat.length - 1] = { role: 'bot', text: data.reply || generateOfflinePlcFallback(q) };
  } catch (err) {
    plcState.aiChat[plcState.aiChat.length - 1] = { role: 'bot', text: generateOfflinePlcFallback(q) };
  } finally {
    plcState.aiSending = false;
    renderPlcAiAssistantHtml('plcStageStubPanel');
  }
}

/* =========================================================
   STAGE 12: 9-POINT PLC ENGINE VERIFICATION & SAVE/EXPORT
========================================================= */
function runPlcSelfTestSuite() {
  const backup = JSON.stringify({
    rungs: plcState.rungs,
    inputs: plcState.inputs,
    outputs: plcState.outputs,
    mem: plcState.mem,
    timers: plcState.timers,
    counters: plcState.counters,
    simMode: plcState.simMode
  });

  const results = [];
  const assertTest = (name, cond, detail) => results.push({ name, pass: Boolean(cond), detail });

  try {
    plcState.simMode = 'run';
    plcState.mem = {}; plcState.timers = {}; plcState.counters = {};

    // Test 1: Series AND + Branch OR
    plcState.inputs = { 'I0.0': true, 'I0.1': true };
    plcState.outputs = {};
    plcState.rungs = [{ id: 't1', nodes: [{ type: 'NO', addr: 'I0.0' }, { type: 'NO', addr: 'I0.1' }, { type: 'OUT', addr: 'Q0.0' }], branch: [{ type: 'NO', addr: 'I0.2' }] }];
    runSingleStage8Scan(0.1);
    assertTest('1. Series AND + Branch OR Logic', plcState.outputs['Q0.0'] === true, 'I0.0 & I0.1 -> Q0.0 = ON');

    // Test 2: Seal-in Latch + NC Stop
    plcState.inputs = { 'I0.0': false, 'I0.1': false };
    plcState.outputs = { 'Q0.0': true };
    plcState.rungs = [{ id: 't2', nodes: [{ type: 'NO', addr: 'I0.0' }, { type: 'NC', addr: 'I0.1' }, { type: 'OUT', addr: 'Q0.0' }], branch: [{ type: 'NO', addr: 'Q0.0' }] }];
    runSingleStage8Scan(0.1);
    const held = plcState.outputs['Q0.0'] === true;
    plcState.inputs['I0.1'] = true;
    runSingleStage8Scan(0.1);
    assertTest('2. Motor DOL Seal-in & NC Stop', held && plcState.outputs['Q0.0'] === false, 'Seal-in holds ON, NC Stop breaks latch');

    // Test 3: SET / RST Persistence
    plcState.inputs = { 'I0.0': true, 'I0.1': false };
    plcState.outputs = {};
    plcState.rungs = [
      { id: 't3a', nodes: [{ type: 'NO', addr: 'I0.0' }, { type: 'SET', addr: 'Q0.1' }], branch: [] },
      { id: 't3b', nodes: [{ type: 'NO', addr: 'I0.1' }, { type: 'RST', addr: 'Q0.1' }], branch: [] }
    ];
    runSingleStage8Scan(0.1);
    plcState.inputs['I0.0'] = false;
    runSingleStage8Scan(0.1);
    const setHeld = plcState.outputs['Q0.1'] === true;
    plcState.inputs['I0.1'] = true;
    runSingleStage8Scan(0.1);
    assertTest('3. SET / RST Latching Accuracy', setHeld && plcState.outputs['Q0.1'] === false, 'SET persists after drop; RST clears');

    // Test 4: TON Timer Accuracy
    plcState.inputs = { 'I0.0': true };
    plcState.timers = {};
    plcState.outputs = {};
    plcState.rungs = [
      { id: 't4a', nodes: [{ type: 'NO', addr: 'I0.0' }, { type: 'TON', addr: 'T0', pt: 1.0 }], branch: [] },
      { id: 't4b', nodes: [{ type: 'NO', addr: 'T0' }, { type: 'OUT', addr: 'Q0.2' }], branch: [] }
    ];
    runSingleStage8Scan(0.5);
    const midOff = !plcState.outputs['Q0.2'];
    runSingleStage8Scan(0.6);
    assertTest('4. TON Timer Timing (1.0s)', midOff && plcState.outputs['Q0.2'] === true, 'OFF at 0.5s -> ON at 1.1s');

    // Test 5: TOF Off-Delay Timer
    plcState.inputs = { 'I0.0': true };
    plcState.timers = {};
    plcState.outputs = {};
    plcState.rungs = [
      { id: 't5a', nodes: [{ type: 'NO', addr: 'I0.0' }, { type: 'TOF', addr: 'T1', pt: 1.0 }], branch: [] },
      { id: 't5b', nodes: [{ type: 'NO', addr: 'T1' }, { type: 'OUT', addr: 'Q0.3' }], branch: [] }
    ];
    runSingleStage8Scan(0.1);
    plcState.inputs['I0.0'] = false;
    runSingleStage8Scan(0.4);
    const holdAfterDrop = plcState.outputs['Q0.3'] === true;
    runSingleStage8Scan(0.7);
    assertTest('5. TOF Off-Delay Timer (1.0s)', holdAfterDrop && plcState.outputs['Q0.3'] === false, 'Stays ON 0.4s after drop, OFF after 1.1s');

    // Test 6: CTU Up-Counter & RES
    plcState.inputs = { 'I0.0': false, 'I0.1': false };
    plcState.counters = {};
    plcState.outputs = {};
    plcState.rungs = [
      { id: 't6a', nodes: [{ type: 'NO', addr: 'I0.0' }, { type: 'CTU', addr: 'C0', pv: 2 }], branch: [] },
      { id: 't6b', nodes: [{ type: 'NO', addr: 'I0.1' }, { type: 'RES', addr: 'C0' }], branch: [] },
      { id: 't6c', nodes: [{ type: 'NO', addr: 'C0' }, { type: 'OUT', addr: 'Q0.0' }], branch: [] }
    ];
    for (let k = 0; k < 2; k++) {
      plcState.inputs['I0.0'] = true; runSingleStage8Scan(0.1);
      plcState.inputs['I0.0'] = false; runSingleStage8Scan(0.1);
    }
    const cntDone = plcState.outputs['Q0.0'] === true && plcState.counters['C0'].cv === 2;
    plcState.inputs['I0.1'] = true; runSingleStage8Scan(0.1);
    assertTest('6. CTU Counter Rising-Edge & RES', cntDone && plcState.counters['C0'].cv === 0, '2 pulses -> DN=1; RES -> CV=0');

    // Test 7: Arithmetic ADD & Comparator >=
    plcState.inputs = { 'I0.0': true };
    plcState.mem = { D0: 10, D1: 15, D2: 0 };
    plcState.outputs = {};
    plcState.rungs = [
      { id: 't7a', nodes: [{ type: 'NO', addr: 'I0.0' }, { type: 'ADD', srcA: 'D0', srcB: 'D1', dest: 'D2' }], branch: [] },
      { id: 't7b', nodes: [{ type: 'CMP_GE', srcA: 'D2', srcB: '25' }, { type: 'OUT', addr: 'Q0.0' }], branch: [] }
    ];
    runSingleStage8Scan(0.1);
    assertTest('7. Math ADD + Comparator (>=)', plcState.mem.D2 === 25 && plcState.outputs['Q0.0'] === true, '10 + 15 = 25 -> Q0.0 ON');

    // Test 8: Structured Text (ST) Execution
    let stOk = false;
    if (typeof runStCodeOnce === 'function') {
      plcState.inputs = { 'I0.0': true, 'I0.1': false };
      plcState.outputs = {};
      plcState.stCode = 'IF I0.0 AND NOT I0.1 THEN Q0.0 := 1; END_IF;';
      runStCodeOnce();
      stOk = plcState.outputs['Q0.0'] === true;
    }
    assertTest('8. Structured Text (ST) Engine', stOk, 'IF I0.0 AND NOT I0.1 -> Q0.0 := 1');

    // Test 9: Modbus RTU CRC-16 Integrity
    const crc = typeof calcModbusCrc16 === 'function' ? calcModbusCrc16([0x01, 0x03, 0x00, 0x00, 0x00, 0x06]) : [0, 0];
    assertTest('9. Modbus RTU CRC-16 Checksum', crc[0] === 0xC5 && crc[1] === 0xC8, `Frame CRC = ${toHexBytes(crc)} (Expected C5 C8)`);
  } finally {
    const rest = JSON.parse(backup);
    plcState.rungs = rest.rungs;
    plcState.inputs = rest.inputs;
    plcState.outputs = rest.outputs;
    plcState.mem = rest.mem;
    plcState.timers = rest.timers;
    plcState.counters = rest.counters;
    plcState.simMode = rest.simMode;
    if (typeof renderPlcAll === 'function') renderPlcAll();
  }

  plcState.lastTestResults = results;
  renderPlcAiAssistantHtml('plcStageStubPanel');
}

function savePlcProjectToLocal() {
  const name = prompt('প্রজেক্টের নাম লিখুন:', plcState.projectName || 'My PLC Project');
  if (!name) return;
  plcState.projectName = name.trim();
  const list = JSON.parse(localStorage.getItem(PLC_MY_PROJECTS_KEY) || '[]');
  const entry = {
    id: 'plc_' + Date.now(),
    name: plcState.projectName,
    brand: plcState.brand || 'GENERIC',
    updatedAt: new Date().toLocaleString(),
    rungs: plcState.rungs,
    stCode: plcState.stCode || '',
    hmiWidgets: plcState.hmiWidgets || []
  };
  const idx = list.findIndex(p => p.name === entry.name);
  if (idx >= 0) list[idx] = entry;
  else list.unshift(entry);
  localStorage.setItem(PLC_MY_PROJECTS_KEY, JSON.stringify(list.slice(0, 30)));
  alert(`✅ "${entry.name}" সেভ করা হয়েছে!`);
  renderPlcAiAssistantHtml('plcStageStubPanel');
}

function loadPlcProjectFromLocal(id) {
  const list = JSON.parse(localStorage.getItem(PLC_MY_PROJECTS_KEY) || '[]');
  const p = list.find(x => x.id === id);
  if (!p) return;
  plcState.projectName = p.name;
  plcState.brand = p.brand || 'GENERIC';
  plcState.rungs = p.rungs || [];
  if (p.stCode) plcState.stCode = p.stCode;
  if (Array.isArray(p.hmiWidgets)) plcState.hmiWidgets = p.hmiWidgets;
  setPlcDesktopLang('ld');
  renderPlcAll();
}

function deletePlcSavedProject(id) {
  if (!confirm('এই সেভ করা প্রজেক্টটি ডিলিট করবেন?')) return;
  const list = JSON.parse(localStorage.getItem(PLC_MY_PROJECTS_KEY) || '[]').filter(x => x.id !== id);
  localStorage.setItem(PLC_MY_PROJECTS_KEY, JSON.stringify(list));
  renderPlcAiAssistantHtml('plcStageStubPanel');
}

function exportPlcProjectJson() {
  const payload = {
    app: 'EEEGPT Virtual PLC Lab',
    projectName: plcState.projectName || 'PLC_Project',
    brand: plcState.brand || 'GENERIC',
    exportedAt: new Date().toISOString(),
    rungs: plcState.rungs,
    stCode: plcState.stCode || '',
    hmiWidgets: plcState.hmiWidgets || []
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(payload.projectName).replace(/\s+/g, '_')}.eeegpt-plc.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function importPlcProjectJson() {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = '.json,application/json';
  inp.onchange = async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    try {
      const parsed = JSON.parse(await f.text());
      if (!Array.isArray(parsed.rungs)) throw new Error('Invalid PLC project JSON');
      plcState.projectName = parsed.projectName || f.name;
      plcState.brand = parsed.brand || 'GENERIC';
      plcState.rungs = parsed.rungs;
      if (parsed.stCode) plcState.stCode = parsed.stCode;
      if (Array.isArray(parsed.hmiWidgets)) plcState.hmiWidgets = parsed.hmiWidgets;
      setPlcDesktopLang('ld');
      renderPlcAll();
      alert(`✅ "${plcState.projectName}" ইমপোর্ট সফল হয়েছে!`);
    } catch (err) {
      alert('Import failed: ' + err.message);
    }
  };
  inp.click();
}

function formatPlcAiMsg(txt) {
  return plcEsc(txt)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\n/g, '<br>');
}

function renderPlcAiAssistantHtml(targetId) {
  const wrap = document.getElementById(targetId);
  if (!wrap) return;
  const savedList = JSON.parse(localStorage.getItem(PLC_MY_PROJECTS_KEY) || '[]');
  const tests = plcState.lastTestResults;
  const passedCount = tests ? tests.filter(t => t.pass).length : 0;

  wrap.innerHTML = `
    <div class="plc-lang-shell">
      <!-- AI PLC ASSISTANT -->
      <div class="plc-ai-panel">
        <div class="plc-lang-toolbar">
          <strong>🤖 AI PLC Assistant (Program Analyzer &amp; Debugger)</strong>
          <button type="button" class="plc-btn primary" onclick="diagnosePlcProgramLocal()">🔍 Diagnose Program</button>
        </div>

        <div class="plc-ai-chips">
          <button type="button" class="plc-btn sec" onclick="askPlcAiAssistant('আমার বর্তমান PLC প্রোগ্রামটি বাংলায় ধাপে ধাপে বুঝিয়ে দাও')">📖 Explain My Logic</button>
          <button type="button" class="plc-btn sec" onclick="askPlcAiAssistant('Motor DOL এবং Seal-in কীভাবে কাজ করে?')">⚡ DOL Logic</button>
          <button type="button" class="plc-btn sec" onclick="askPlcAiAssistant('TON Timer ও Counter কীভাবে ইন্ডাস্ট্রিয়াল প্রজেক্টে ব্যবহার হয়?')">⏱️ Timer/Counter</button>
        </div>

        <div class="plc-ai-chat-box" id="plcAiChatBox">
          ${plcState.aiChat.map(m => `
            <div class="plc-ai-msg ${m.role === 'user' ? 'user' : 'bot'}">${formatPlcAiMsg(m.text)}</div>
          `).join('')}
        </div>

        <form class="plc-ai-input-row" onsubmit="event.preventDefault(); askPlcAiAssistant();">
          <input id="plcAiInput" type="text" placeholder="PLC প্রোগ্রাম, Error বা অটোমেশন প্রশ্ন লিখুন...">
          <button type="submit" class="plc-btn primary" ${plcState.aiSending ? 'disabled' : ''}>Send</button>
        </form>
      </div>

      <!-- STAGE 12: MY PROJECTS & SAVE/EXPORT -->
      <div class="plc-proj-save-panel">
        <div class="plc-lang-toolbar">
          <strong>💾 My Projects (Save, Resume, Export &amp; Import)</strong>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="plc-btn primary" onclick="savePlcProjectToLocal()">💾 Save</button>
            <button type="button" class="plc-btn sec" onclick="exportPlcProjectJson()">📤 Export JSON</button>
            <button type="button" class="plc-btn sec" onclick="importPlcProjectJson()">📥 Import JSON</button>
          </div>
        </div>
        <div class="plc-saved-list">
          ${savedList.length === 0
            ? '<div style="font-size:11.5px; color:#64748b; padding:6px 0;">এখনো কোনো প্রজেক্ট সেভ করা হয়নি। Save বাটনে ক্লিক করে সংরক্ষণ করুন।</div>'
            : savedList.map(p => `
              <div class="plc-saved-row">
                <div>
                  <b>${plcEsc(p.name)}</b>
                  <small>${plcEsc(p.brand)} • ${(p.rungs || []).length} Rungs • ${plcEsc(p.updatedAt || '')}</small>
                </div>
                <div style="display:flex; gap:5px;">
                  <button type="button" class="plc-btn primary" onclick="loadPlcProjectFromLocal('${p.id}')">📂 Load</button>
                  <button type="button" class="plc-btn danger" onclick="deletePlcSavedProject('${p.id}')">🗑️</button>
                </div>
              </div>
            `).join('')}
        </div>
      </div>

      <!-- STAGE 12: AUTOMATED ENGINE VERIFICATION SUITE -->
      <div class="plc-verify-panel">
        <div class="plc-lang-toolbar">
          <strong>✅ Stage 12: PLC Simulation Engine Accuracy Self-Test</strong>
          <button type="button" class="plc-btn primary" onclick="runPlcSelfTestSuite()">🧪 Run 9-Point Verification</button>
        </div>
        ${tests ? `
          <div class="plc-verify-summary ${passedCount === tests.length ? 'ok' : 'fail'}">
            Verification Score: <b>${passedCount} / ${tests.length} PASSED</b> ${passedCount === tests.length ? '🎉 Ready for Production!' : '⚠️ Check failed test'}
          </div>
          <div class="plc-verify-grid">
            ${tests.map(t => `
              <div class="plc-verify-item ${t.pass ? 'pass' : 'fail'}">
                <span>${t.pass ? '✅' : '❌'} <b>${plcEsc(t.name)}</b></span>
                <small>${plcEsc(t.detail)}</small>
              </div>
            `).join('')}
          </div>
        ` : '<div style="font-size:11.5px; color:#64748b; padding-top:6px;">উপরের "Run 9-Point Verification" বাটনে ক্লিক করে Ladder, Timer, Counter, Math, ST এবং Modbus CRC-16 একসাথে ভেরিফাই করুন।</div>'}
      </div>
    </div>
  `;

  const box = document.getElementById('plcAiChatBox');
  if (box) box.scrollTop = box.scrollHeight;
}

// Auto-save & Auto-resume draft on page load
window.addEventListener('beforeunload', () => {
  try {
    localStorage.setItem(PLC_AUTOSAVE_KEY, JSON.stringify({
      projectName: plcState.projectName,
      brand: plcState.brand,
      rungs: plcState.rungs,
      stCode: plcState.stCode
    }));
  } catch (e) {}
});
/* =========================================================
   FINAL PDF EXPORT: 12 + 12 = 24 RUNGS PER A4 PAGE + WATERMARK
========================================================= */
if (!window._plcVfdAutoTicker) {
  window._plcVfdAutoTicker = setInterval(() => {
    if (plcState.simMode === 'run' && typeof stepPlcVfdEngine === 'function') {
      stepPlcVfdEngine(0.1);
    }
  }, 100);
}

function buildPdfColumnSvg(rungsSlice, startNum, pal, isSingleCol, isLastPage) {
  const totalInCol = rungsSlice.length;
  const W = isSingleCol ? 760 : 440;
  const H = isSingleCol
    ? (isLastPage ? 890 : 975)
    : (isLastPage ? 1055 : 1155);
  const L_RAIL = 4;
  const R_RAIL = W - 4;

  const topPad = 32;
  const botPad = 14;
  const usableH = H - topPad - botPad;
  const slotH = isSingleCol
    ? Math.min(180, usableH / Math.max(1, totalInCol))
    : usableH / 12;

  let markup = `
    <line x1="${L_RAIL}" y1="4" x2="${L_RAIL}" y2="${H - 4}" stroke="${pal.rail}" stroke-width="2.8"/>
    <line x1="${R_RAIL}" y1="4" x2="${R_RAIL}" y2="${H - 4}" stroke="${pal.rail}" stroke-width="2.8"/>
  `;

  const getKind = (n) => (n && (n.kind || n.type)) || 'NO';

  const drawContact = (x, y, n, isBranchNode) => {
    const k = getKind(n);
    const addr = n.addr || '';
    const lbl = n.label || '';
    const fsAddr = isSingleCol ? 10 : 8.2;
    const fsLbl = isSingleCol ? 8.2 : 6.6;

    let g = `<rect x="${x - 15}" y="${y - 9}" width="30" height="18" fill="${pal.bg}"/>`;
    if (k === 'NC') {
      g += `
        <line x1="${x - 6}" y1="${y - 8}" x2="${x - 6}" y2="${y + 8}" stroke="${pal.wire}" stroke-width="2"/>
        <line x1="${x + 6}" y1="${y - 8}" x2="${x + 6}" y2="${y + 8}" stroke="${pal.wire}" stroke-width="2"/>
        <line x1="${x - 10}" y1="${y + 7}" x2="${x + 10}" y2="${y - 7}" stroke="${pal.wire}" stroke-width="1.8"/>
      `;
    } else if (k.startsWith('CMP_')) {
      const opMap = { CMP_EQ: '==', CMP_GT: '>', CMP_LT: '<', CMP_GE: '>=', CMP_LE: '<=' };
      g += `
        <rect x="${x - 17}" y="${y - 10}" width="34" height="20" rx="3" fill="#eff6ff" stroke="${pal.addr}" stroke-width="1.5"/>
        <text x="${x}" y="${y + 3}" text-anchor="middle" font-size="8.5" font-weight="800" fill="${pal.addr}">${opMap[k] || 'CMP'}</text>
      `;
    } else {
      g += `
        <line x1="${x - 6}" y1="${y - 8}" x2="${x - 6}" y2="${y + 8}" stroke="${pal.wire}" stroke-width="2"/>
        <line x1="${x + 6}" y1="${y - 8}" x2="${x + 6}" y2="${y + 8}" stroke="${pal.wire}" stroke-width="2"/>
      `;
    }
    const addrY = isBranchNode ? y - 9 : y - 12;
    const lblY = isBranchNode ? y + 14 : y + 15;
    g += `<text x="${x}" y="${addrY}" text-anchor="middle" font-size="${fsAddr}" font-weight="800" fill="${pal.addr}">${plcEsc(addr)}</text>`;
    if (lbl) {
      g += `<text x="${x}" y="${lblY}" text-anchor="middle" font-size="${fsLbl}" font-weight="600" fill="${pal.muted}">${plcEsc(lbl.slice(0, isSingleCol ? 16 : 11))}</text>`;
    }
    return g;
  };

  rungsSlice.forEach((r, idx) => {
    const cy = topPad + idx * slotH + 20;
    const rungNum = r.num || (startNum + idx);
    const comment = r.comment || '';

    const branches = Array.isArray(r.branches) ? r.branches : [r.nodes || []];
    const mainBr = Array.isArray(branches[0]) ? branches[0] : [];
    const subBrs = branches.slice(1).filter(b => Array.isArray(b) && b.length > 0);
    const seriesPost = Array.isArray(r.seriesPost) ? r.seriesPost : [];
    const outputs = Array.isArray(r.outputs) ? r.outputs : [];

    const fsHead = isSingleCol ? 10 : 7.8;
    const headTxt = `// Rung ${String(rungNum).padStart(3, '0')}${comment ? ': ' + comment : ''}`;
    markup += `<text x="${L_RAIL + 7}" y="${cy - 26}" font-size="${fsHead}" font-weight="800" fill="${pal.comment}">${plcEsc(headTxt.slice(0, isSingleCol ? 84 : 52))}</text>`;
    markup += `<line x1="${L_RAIL}" y1="${cy}" x2="${R_RAIL}" y2="${cy}" stroke="${pal.wire}" stroke-width="1.8"/>`;

    const brStartX = isSingleCol ? 78 : 50;
    const nodeGap = isSingleCol ? 95 : 68;
    const brCount = Math.max(1, mainBr.length, ...subBrs.map(b => b.length));
    const brRightX = brStartX + (brCount - 1) * nodeGap + (isSingleCol ? 42 : 30);
    const brLeftX = Math.max(L_RAIL + 8, brStartX - (isSingleCol ? 42 : 30));

    mainBr.forEach((n, ni) => {
      markup += drawContact(brStartX + ni * nodeGap, cy, n, false);
    });

    subBrs.forEach((sub, si) => {
      const by = cy + (si + 1) * (isSingleCol ? 38 : 33);
      markup += `<polyline points="${brLeftX},${cy} ${brLeftX},${by} ${brRightX},${by} ${brRightX},${cy}" fill="none" stroke="${pal.wire}" stroke-width="1.6"/>`;
      sub.forEach((bn, bi) => {
        markup += drawContact(brStartX + bi * nodeGap, by, bn, true);
      });
    });

    const postStartX = brRightX + (isSingleCol ? 48 : 34);
    const postMaxX = isSingleCol ? 600 : 332;
    const postStep = seriesPost.length > 1
      ? Math.min(nodeGap, (postMaxX - postStartX) / seriesPost.length)
      : nodeGap;

    seriesPost.forEach((pn, pi) => {
      const px = Math.min(postMaxX, postStartX + pi * postStep);
      markup += drawContact(px, cy, pn, false);
    });

    outputs.forEach((out, oi) => {
      const ox = (isSingleCol ? 706 : 398) - oi * (isSingleCol ? 78 : 58);
      const ok = getKind(out);
      const oAddr = out.addr || (ok === 'TON' ? 'T0' : 'Q0.0');
      const oLbl = out.label || '';
      const fsAddr = isSingleCol ? 10 : 8.2;
      const fsLbl = isSingleCol ? 8.2 : 6.6;

      if (['TON', 'TOF', 'TP', 'CTU', 'CTD', 'ADD', 'SUB', 'MUL', 'DIV'].includes(ok)) {
        const bw = isSingleCol ? 66 : 48;
        const bh = isSingleCol ? 30 : 24;
        const subTxt = ['TON', 'TOF', 'TP'].includes(ok)
          ? `PT: ${out.pt || 5}s`
          : (['CTU', 'CTD'].includes(ok) ? `PV: ${out.pv || 5}` : (out.dest || 'D2'));
        markup += `
          <rect x="${ox - bw / 2}" y="${cy - bh / 2}" width="${bw}" height="${bh}" rx="4" fill="#f0fdf4" stroke="#059669" stroke-width="1.8"/>
          <text x="${ox}" y="${cy - 2}" text-anchor="middle" font-size="${isSingleCol ? 9.5 : 7.6}" font-weight="900" fill="#065f46">${plcEsc(ok)}</text>
          <text x="${ox}" y="${cy + 8}" text-anchor="middle" font-size="${isSingleCol ? 8.5 : 6.8}" font-weight="700" fill="#047857">${plcEsc(subTxt)}</text>
          <text x="${ox}" y="${cy - bh / 2 - 4}" text-anchor="middle" font-size="${fsAddr}" font-weight="800" fill="${pal.addr}">${plcEsc(oAddr)}</text>
          ${oLbl ? `<text x="${ox}" y="${cy + bh / 2 + 9}" text-anchor="middle" font-size="${fsLbl}" font-weight="600" fill="${pal.muted}">${plcEsc(oLbl.slice(0, isSingleCol ? 14 : 11))}</text>` : ''}
        `;
      } else {
        const tagChar = ok === 'SET' ? 'S' : (ok === 'RST' ? 'R' : (ok === 'RES' ? 'RES' : ''));
        markup += `
          <rect x="${ox - 16}" y="${cy - 9}" width="32" height="18" fill="${pal.bg}"/>
          <path d="M ${ox - 8} ${cy - 8} Q ${ox - 14} ${cy} ${ox - 8} ${cy + 8}" fill="none" stroke="${pal.wire}" stroke-width="2"/>
          <path d="M ${ox + 8} ${cy - 8} Q ${ox + 14} ${cy} ${ox + 8} ${cy + 8}" fill="none" stroke="${pal.wire}" stroke-width="2"/>
          ${tagChar ? `<text x="${ox}" y="${cy + 3}" text-anchor="middle" font-size="8.5" font-weight="900" fill="#b91c1c">${tagChar}</text>` : ''}
          <text x="${ox}" y="${cy - 12}" text-anchor="middle" font-size="${fsAddr}" font-weight="800" fill="${pal.addr}">${plcEsc(oAddr)}</text>
          ${oLbl ? `<text x="${ox}" y="${cy + 15}" text-anchor="middle" font-size="${fsLbl}" font-weight="600" fill="${pal.muted}">${plcEsc(oLbl.slice(0, isSingleCol ? 16 : 11))}</text>` : ''}
        `;
      }
    });
  });

  return `<svg width="100%" height="100%" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${markup}</svg>`;
}

function exportPlcPdf() {
  if (!plcState.rungs || plcState.rungs.length === 0) {
    alert('No ladder rungs to export!');
    return;
  }

  let sheet = document.getElementById('plcPrintSheet');
  if (!sheet) {
    sheet = document.createElement('div');
    sheet.id = 'plcPrintSheet';
    sheet.className = 'plc-print-sheet';
    document.body.appendChild(sheet);
  }

  const pal = {
    bg: '#ffffff',
    rail: '#0f172a',
    wire: '#1e293b',
    addr: '#06449e',
    comment: '#059669',
    muted: '#64748b'
  };

  const PER_COL = 12;
  const PER_PAGE = 24;
  const totalPages = Math.max(1, Math.ceil(plcState.rungs.length / PER_PAGE));
  const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const projName = plcState.projectName || 'PLC_Project';
  const brandName = plcState.brand || 'IEC-Generic';

  const installBoxHtml = `
    <div class="plc-pdf-install-box">
      <div class="plc-pdf-install-head">
        <strong>📲 How to Install EEEGPT App &amp; Simulate This PLC Program (Android • iPhone • PC)</strong>
        <span>Free Offline PWA • https://eeegpt.vercel.app</span>
      </div>
      <div class="plc-pdf-install-grid">
        <div><b>1. Android (Chrome):</b> Open <u>eeegpt.vercel.app</u> → Tap <b>Install</b> at bottom bar (or <b>⋮ Menu → Install App</b>) → Open <b>Automation → Virtual PLC Lab</b>.</div>
        <div><b>2. iPhone / iPad (Safari):</b> Open <u>eeegpt.vercel.app</u> in Safari → Tap <b>Share (□↑)</b> → Tap <b>Add to Home Screen</b> → Tap <b>Add</b>.</div>
        <div><b>3. PC / Laptop (Chrome/Edge):</b> Visit <u>eeegpt.vercel.app</u> → Click <b>Install (⊕)</b> in address bar → Import/Build this Ladder &amp; press <b>▶ RUN</b>.</div>
      </div>
    </div>
  `;

  const pagesHtml = [];
  for (let p = 0; p < totalPages; p++) {
    const isLastPage = p === totalPages - 1;
    const startIdx = p * PER_PAGE;
    const leftRungs = plcState.rungs.slice(startIdx, startIdx + PER_COL);
    const rightRungs = plcState.rungs.slice(startIdx + PER_COL, startIdx + PER_PAGE);
    const isSingleCol = rightRungs.length === 0;
    const col1No = p * 2 + 1;
    const col2No = p * 2 + 2;

    pagesHtml.push(`
      <div class="plc-pdf-page ${isLastPage ? 'is-last-page' : ''}">
        <div class="plc-pdf-watermark">
          <div class="plc-wm-circle">
            <img src="./assets/android-icon.webp" alt="">
          </div>
          <span>EEEGPT</span>
        </div>

        <div class="plc-pdf-head">
          <div class="plc-pdf-head-left">
            <img src="./assets/android-icon.webp" alt="EEEGPT">
            <div>
              <strong>EEEGPT — Virtual PLC &amp; Automation Lab</strong>
              <small>Project: ${plcEsc(projName)} • Brand: ${plcEsc(brandName)} • ${plcState.rungs.length} Rungs</small>
            </div>
          </div>
          <div class="plc-pdf-head-right">
            <strong>LADDER DIAGRAM (${col1No}${rightRungs.length ? '/' + col2No : ''})</strong>
            <small>${today} • Page ${p + 1} of ${totalPages}</small>
          </div>
        </div>

        <div class="plc-pdf-cols ${isSingleCol ? 'single-col' : ''}">
          <div class="plc-pdf-col">
            <div class="plc-pdf-col-title">Ladder ${col1No} (Rungs ${startIdx + 1}–${startIdx + leftRungs.length})</div>
            <div class="plc-pdf-col-svg">${buildPdfColumnSvg(leftRungs, startIdx + 1, pal, isSingleCol, isLastPage)}</div>
          </div>
          ${rightRungs.length > 0 ? `
            <div class="plc-pdf-col">
              <div class="plc-pdf-col-title">Ladder ${col2No} (Rungs ${startIdx + PER_COL + 1}–${startIdx + PER_COL + rightRungs.length})</div>
              <div class="plc-pdf-col-svg">${buildPdfColumnSvg(rightRungs, startIdx + PER_COL + 1, pal, false, isLastPage)}</div>
            </div>
          ` : ''}
        </div>

        ${isLastPage ? installBoxHtml : ''}

        <div class="plc-pdf-foot">
          <span>EEEGPT Engineering Suite • Hrridoy Hassen Inno (inno.eee@hotmail.com)</span>
          <span>https://eeegpt.vercel.app • Page ${p + 1} / ${totalPages}</span>
        </div>
      </div>
    `);
  }

  sheet.innerHTML = pagesHtml.join('');
  document.body.classList.add('printing-plc-pdf');
  setTimeout(() => {
    window.print();
    setTimeout(() => {
      document.body.classList.remove('printing-plc-pdf');
    }, 800);
  }, 180);
}
/* =========================================================
   PLC LAB USER GUIDELINE MODAL + GUIDELINE PDF EXPORT
========================================================= */
function ensurePlcGuideButton() {
  if (document.getElementById('plcGuideBtn')) return;
  const pdfBtn = document.querySelector('button[onclick*="exportPlcPdf"]');
  if (!pdfBtn || !pdfBtn.parentElement) return;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'plcGuideBtn';
  btn.className = pdfBtn.className || '';
  btn.title = 'PLC Lab User Guide & PDF Manual';
  btn.setAttribute('onclick', 'openPlcUserGuide()');
  btn.innerHTML = '📖 Guide';
  pdfBtn.parentElement.insertBefore(btn, pdfBtn);
}

window.addEventListener('DOMContentLoaded', () => {
  ensurePlcGuideButton();
  setTimeout(ensurePlcGuideButton, 800);
});
document.addEventListener('click', () => {
  if (!document.getElementById('plcGuideBtn')) ensurePlcGuideButton();
}, { passive: true });

function buildPlcGuideSectionsHtml() {
  return `
    <div class="plcg-card">
      <div class="plcg-card-head"><span>1</span><strong>Quick Start — ৫ মিনিটে প্রথম PLC প্রোগ্রাম চালান</strong></div>
      <ol class="plcg-list">
        <li><b>Preset লোড করুন:</b> উপরের <b>Presets / Projects</b> থেকে <i>Motor_StartStop_Timer</i> (বা Water Tank / Conveyor) সিলেক্ট করুন।</li>
        <li><b>UI ও Zoom সেট করুন:</b> ফোনে <b>Mobile UI</b> এবং পিসিতে <b>Desktop IDE</b> ব্যবহার করুন। ল্যাডার বড়-ছোট করতে <b>＋ / － / ⌖ Fit</b> বাটন বা দুই আঙুলে Pinch Zoom করুন।</li>
        <li><b>Simulation চালান:</b> উপরের <b>▶ RUN</b> বাটনে ট্যাপ করুন। বামের পাওয়ার রেইল সবুজ হয়ে লাইভ হয়ে যাবে।</li>
        <li><b>Input টেস্ট করুন:</b> <b>I/O Panel</b>-এ গিয়ে <b>I0.0 (Start)</b> অন করলে মোটর <b>Q0.0</b> চালু হবে এবং Seal-In ল্যাচ ধরে রাখবে; <b>I0.1 (Stop)</b> চাপলে মোটর বন্ধ হবে।</li>
      </ol>
    </div>

    <div class="plcg-card">
      <div class="plcg-card-head"><span>2</span><strong>Ladder Editor — নিজে নতুন প্রোগ্রাম তৈরি করার নিয়ম</strong></div>
      <ul class="plcg-list">
        <li><b>Rung যোগ/মুছা:</b> <b>+ Rung</b> চাপলে নতুন Rung তৈরি হবে। প্রতিটি Rung-এর ওপরে ট্যাপ করে বাংলা/ইংরেজি <b>Comment</b> লিখতে পারবেন।</li>
        <li><b>Element বসানো:</b> টুলবক্স থেকে <b>NO (| |)</b>, <b>NC (|/|)</b>, <b>Branch (OR)</b>, <b>Coil ( )</b>, <b>SET (S)</b>, <b>RST (R)</b>, <b>TON/TOF/TP</b>, <b>CTU/CTD</b>, <b>Compare</b> বা <b>Math</b> যোগ করুন।</li>
        <li><b>Address ও মান পরিবর্তন:</b> যেকোনো Contact বা Coil-এর ওপর ট্যাপ করে <b>Address</b> (<code>I0.0</code>, <code>Q0.0</code>, <code>M0.0</code>, <code>T1</code>, <code>C1</code>, <code>D0</code>), <b>Label</b>, Timer <b>PT (sec)</b> বা Counter <b>PV</b> পরিবর্তন করুন।</li>
        <li><b>Parallel Seal-In:</b> একই ইনপুটের নিচে সমান্তরাল লজিক দিতে <b>Branch (OR)</b> ব্যবহার করুন (যেমন <code>I0.0</code>-এর নিচে <code>Q0.0</code> Latch)।</li>
      </ul>
    </div>

    <div class="plcg-card">
      <div class="plcg-card-head"><span>3</span><strong>Symbol &amp; Instruction Reference (প্রয়োজনীয় সিম্বল পরিচিতি)</strong></div>
      <table class="plcg-table">
        <thead>
          <tr><th>Symbol / Code</th><th>Instruction</th><th>কাজ (Function)</th></tr>
        </thead>
        <tbody>
          <tr><td><code>| |</code> (NO)</td><td>Normally Open</td><td>ইনপুট <code>1 (ON)</code> হলে সিগন্যাল পাস করে।</td></tr>
          <tr><td><code>|/|</code> (NC)</td><td>Normally Closed</td><td>ইনপুট <code>0 (OFF)</code> থাকলে সিগন্যাল পাস করে (যেমন Stop / E-Stop)।</td></tr>
          <tr><td><code>( )</code> (COIL)</td><td>Output Coil</td><td>বাম দিকের লজিক সত্য হলে আউটপুট ON করে।</td></tr>
          <tr><td><code>(S) / (R)</code></td><td>SET / RESET</td><td>একবার ON হলে মেমোরি ধরে রাখে (Latch); RESET না করা পর্যন্ত OFF হয় না।</td></tr>
          <tr><td><code>TON / TOF / TP</code></td><td>Timers (PT)</td><td>নির্দিষ্ট সময় (যেমন <code>5.0s</code>) পর আউটপুট ON, OFF বা Pulse দেয়।</td></tr>
          <tr><td><code>CTU / CTD / RES</code></td><td>Counters (PV)</td><td>সেন্সর পালস গণনা করে PV-তে পৌঁছালে Done হয়; <code>RES</code> দিয়ে রিসেট হয়।</td></tr>
          <tr><td><code>==, &gt;, &lt;</code> &amp; <code>ADD/SUB</code></td><td>Compare &amp; Math</td><td><code>D0</code>/<code>AI0</code> ভ্যালু তুলনা ও হিসাব করে কন্ট্রোল চালায়।</td></tr>
        </tbody>
      </table>
    </div>

    <div class="plcg-card">
      <div class="plcg-card-head"><span>4</span><strong>Multi-Language, HMI, VFD, Modbus &amp; AI Assistant</strong></div>
      <ul class="plcg-list">
        <li><b>LAD • FBD • ST • SFC:</b> একই প্রজেক্ট ওপরের ট্যাব থেকে <b>Ladder</b>, <b>Function Block (FBD)</b>, <b>Structured Text (ST)</b> এবং <b>SFC</b>-তে দেখতে ও শিখতে পারবেন।</li>
        <li><b>HMI Designer &amp; Virtual Plant:</b> HMI প্যানেলে Start/Stop পুশবাটন, ল্যাম্প, গেজ, ওয়াটার ট্যাংক লেভেল ও কনভেয়ার লাইভ অ্যানিমেশনসহ প্র্যাকটিস করুন।</li>
        <li><b>VFD &amp; Modbus Lab:</b> ফ্রিকোয়েন্সি (Hz) পরিবর্তন করে মোটর RPM, কারেন্ট ও র‍্যাম্পিং দেখুন এবং Modbus Holding Register (<code>40001+</code>) টেস্ট করুন।</li>
        <li><b>AI PLC Assistant &amp; Diagnostics:</b> কোনো লজিক ভুল হলে বা Missing Coil থাকলে <b>Diagnostics / AI Assistant</b> অটোমেটিক সমস্যা ও সমাধান বলে দেবে।</li>
      </ul>
    </div>

    <div class="plcg-card">
      <div class="plcg-card-head"><span>5</span><strong>PLC Brand Addressing Reference (সকল ব্র্যান্ডের অ্যাড্রেস)</strong></div>
      <table class="plcg-table">
        <thead>
          <tr><th>Brand</th><th>Input</th><th>Output</th><th>Memory Bit</th><th>Timer / Counter / Data</th></tr>
        </thead>
        <tbody>
          <tr><td><b>IEC / Siemens</b></td><td><code>I0.0</code></td><td><code>Q0.0</code></td><td><code>M0.0</code></td><td><code>T1 / C1 / D0 (MW0)</code></td></tr>
          <tr><td><b>Mitsubishi / Delta</b></td><td><code>X0</code></td><td><code>Y0</code></td><td><code>M0</code></td><td><code>T0 / C0 / D0</code></td></tr>
          <tr><td><b>Omron</b></td><td><code>0.00</code></td><td><code>100.00</code></td><td><code>W0.00</code></td><td><code>T0000 / C0000 / D0</code></td></tr>
          <tr><td><b>Allen-Bradley</b></td><td><code>I:0/0</code></td><td><code>O:0/0</code></td><td><code>B3:0/0</code></td><td><code>T4:0 / C5:0 / N7:0</code></td></tr>
        </tbody>
      </table>
    </div>

    <div class="plcg-card">
      <div class="plcg-card-head"><span>6</span><strong>Save, Share PDF &amp; Install EEEGPT App</strong></div>
      <ul class="plcg-list">
        <li><b>Save / Export JSON:</b> আপনার প্রোগ্রাম ফোনে সেভ করে রাখুন অথবা JSON ফাইল হিসেবে অন্যের সাথে শেয়ার করুন।</li>
        <li><b>Ladder PDF Export:</b> <b>📄 PDF</b> চাপলে ১২+১২ = ২৪ র‍্যাং প্রতি A4 পেজ আকারে সুন্দর ইঞ্জিনিয়ারিং ড্রয়িং PDF তৈরি হবে।</li>
        <li><b>App Install (Offline PWA):</b> <b>Android Chrome</b>-এ <code>eeegpt.vercel.app</code> খুলে <b>Install</b> চাপুন; <b>iPhone Safari</b>-তে <b>Share → Add to Home Screen</b>; <b>PC</b>-তে Address Bar-এর <b>Install (⊕)</b> ক্লিক করুন।</li>
      </ul>
    </div>
  `;
}

function openPlcUserGuide() {
  let modal = document.getElementById('plcGuideModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'plcGuideModal';
    modal.className = 'plcg-modal-backdrop';
    modal.setAttribute('onclick', 'if(event.target===this) closePlcUserGuide()');
    modal.innerHTML = `
      <div class="plcg-modal-box" role="dialog" aria-label="PLC Lab User Guide">
        <div class="plcg-modal-head">
          <div>
            <h3>📖 EEEGPT Virtual PLC Lab — User Guide</h3>
            <small>Beginner to Industrial Automation Step-by-Step Manual</small>
          </div>
          <div class="plcg-head-btns">
            <button type="button" class="plcg-pdf-btn" onclick="exportPlcGuidePdf()">📄 Export Guide PDF</button>
            <button type="button" class="plcg-close-btn" onclick="closePlcUserGuide()">✕</button>
          </div>
        </div>
        <div id="plcGuideBody" class="plcg-modal-body"></div>
      </div>
    `;
    document.body.appendChild(modal);
  }
  const body = document.getElementById('plcGuideBody');
  if (body) body.innerHTML = buildPlcGuideSectionsHtml();
  modal.classList.add('open');
}

function closePlcUserGuide() {
  const modal = document.getElementById('plcGuideModal');
  if (modal) modal.classList.remove('open');
}

function exportPlcGuidePdf() {
  let sheet = document.getElementById('plcGuidePrintSheet');
  if (!sheet) {
    sheet = document.createElement('div');
    sheet.id = 'plcGuidePrintSheet';
    sheet.className = 'plcg-print-sheet';
    document.body.appendChild(sheet);
  }

  const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  sheet.innerHTML = `
    <div class="plcg-print-watermark">
      <div class="plc-wm-circle"><img src="./assets/android-icon.webp" alt=""></div>
      <span>EEEGPT</span>
    </div>

    <div class="plcg-print-head">
      <div class="plcg-print-head-l">
        <img src="./assets/android-icon.webp" alt="EEEGPT">
        <div>
          <strong>EEEGPT — Virtual PLC &amp; Automation Lab</strong>
          <small>Official User Guideline &amp; Quick Reference Manual (Mobile + Desktop)</small>
        </div>
      </div>
      <div class="plcg-print-head-r">
        <strong>USER GUIDE MANUAL</strong>
        <small>${today} • https://eeegpt.vercel.app</small>
      </div>
    </div>

    <div class="plcg-print-content">
      ${buildPlcGuideSectionsHtml()}
    </div>

    <div class="plcg-print-foot">
      <span>EEEGPT Engineering Suite • Hrridoy Hassen Inno (inno.eee@hotmail.com)</span>
      <span>Learn • Program • Simulate • Troubleshoot</span>
    </div>
  `;

  closePlcUserGuide();
  document.body.classList.add('printing-plc-guide');

  let restored = false;
  const cleanup = () => {
    if (restored) return;
    restored = true;
    document.body.classList.remove('printing-plc-guide');
  };
  window.addEventListener('afterprint', cleanup, { once: true });

  setTimeout(() => {
    window.print();
    setTimeout(cleanup, 1800);
  }, 180);
}