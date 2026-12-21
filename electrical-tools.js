/* =========================================================
   EEEGPT ELECTRICAL TOOLS SUITE (electrical-tools.js)
   Module 01: AC Capacity & Room Cooling Calculator
   Standards: ASHRAE Fundamentals • BNBC 2020 Part VIII Ch 2
========================================================= */

let acActiveMode = 'detailed';
let acPrevDetUnit = 'ft';
let acPrevQuickUnit = 'ft';

const AC_CLIMATE_PRESETS = {
  peak_bd: {
    label: 'Bangladesh Peak Summer (38°C Out / 24°C In)',
    deltaTF: 25.2,   // 14°C = 25.2°F
    deltaWGr: 45     // grains/lb humidity diff
  },
  humid_bd: {
    label: 'Bangladesh Humid Monsoon (34°C Out / 24°C In)',
    deltaTF: 18.0,   // 10°C = 18°F
    deltaWGr: 75     // High monsoon latent load
  },
  precision: {
    label: 'Server / Precision Room (38°C Out / 21°C In)',
    deltaTF: 30.6,   // 17°C = 30.6°F
    deltaWGr: 50
  },
  mild: {
    label: 'Moderate / Cool Climate (32°C Out / 24°C In)',
    deltaTF: 14.4,   // 8°C = 14.4°F
    deltaWGr: 35
  }
};

const AC_WALL_U = {
  brick: 0.42,       // Standard 5"-10" Plastered Brick Wall
  curtain: 0.75,     // Glass Curtain / Light Partition
  insulated: 0.25    // Insulated / Cavity Wall
};

const AC_SUN_CLTD = {
  shaded: 0,         // Shaded / North-Facing / Interior
  moderate: 6,       // Moderate East / South
  heavy: 12          // Heavy Direct West / South-West
};

const AC_SUN_SHGF = {
  shaded: 35,        // BTU/hr·ft²
  moderate: 115,
  heavy: 185
};

const AC_GLASS_PROPS = {
  clear_none:    { u: 1.04, sc: 0.95, label: 'Single Clear Glass (No Curtain)' },
  clear_curtain: { u: 1.04, sc: 0.55, label: 'Single Glass + Curtains/Blinds' },
  double_tinted: { u: 0.55, sc: 0.45, label: 'Double Glazed / Tinted Glass' }
};

const AC_OCCUPANT_HEAT = {
  seated:   { s: 245, l: 155, label: 'Seated / Rest / Bedroom' },
  office:   { s: 250, l: 200, label: 'Office / Light Work' },
  moderate: { s: 300, l: 450, label: 'Moderate Work / Shop / Factory' },
  heavy:    { s: 580, l: 870, label: 'Gym / Heavy Physical Work' }
};

/* ---------- NAVIGATION ---------- */
function showAcCalculator() {
  if (typeof hideAllPages === 'function') hideAllPages();
  const page = document.getElementById('acPage');
  if (page) page.classList.add('on');
  calculateAcLoad();
  history.pushState({ page: 'ac' }, '', '#ac-calculator');
}

function setAcMode(mode) {
  acActiveMode = mode === 'quick' ? 'quick' : 'detailed';
  const isQuick = acActiveMode === 'quick';

  const detPanel = document.getElementById('acDetailedPanel');
  const qPanel = document.getElementById('acQuickPanel');
  const detTab = document.getElementById('acModeDetailed');
  const qTab = document.getElementById('acModeQuick');

  if (detPanel) detPanel.classList.toggle('hidden', isQuick);
  if (qPanel) qPanel.classList.toggle('hidden', !isQuick);
  if (detTab) detTab.classList.toggle('active', !isQuick);
  if (qTab) qTab.classList.toggle('active', isQuick);

  calculateAcLoad();
}

/* ---------- UNIT CONVERSION HELPERS ---------- */
function convertAcInputVal(id, factor) {
  const el = document.getElementById(id);
  if (!el || el.value.trim() === '') return;
  const val = Number(el.value);
  if (Number.isFinite(val) && val >= 0) {
    el.value = (val * factor).toFixed(2).replace(/\.?0+$/, '');
  }
}

function onAcUnitChange() {
  const unitEl = document.getElementById('acDimUnit');
  if (!unitEl) return;
  const newUnit = unitEl.value;
  if (newUnit !== acPrevDetUnit) {
    const factor = newUnit === 'm' ? 0.3048 : (1 / 0.3048);
    ['acLength', 'acWidth', 'acHeight', 'acWinWidth', 'acWinHeight'].forEach(id => {
      convertAcInputVal(id, factor);
    });
    acPrevDetUnit = newUnit;
  }
  const suffix = newUnit === 'm' ? 'm' : 'ft';
  document.querySelectorAll('.ac-det-unit-lbl').forEach(el => {
    el.textContent = suffix;
  });
  calculateAcLoad();
}

function onAcQuickUnitChange() {
  const unitEl = document.getElementById('acQUnit');
  if (!unitEl) return;
  const newUnit = unitEl.value;
  if (newUnit !== acPrevQuickUnit) {
    const factor = newUnit === 'm' ? 0.3048 : (1 / 0.3048);
    ['acQLength', 'acQWidth', 'acQHeight'].forEach(id => {
      convertAcInputVal(id, factor);
    });
    acPrevQuickUnit = newUnit;
  }
  const suffix = newUnit === 'm' ? 'm' : 'ft';
  document.querySelectorAll('.ac-q-unit-lbl').forEach(el => {
    el.textContent = suffix;
  });
  calculateAcLoad();
}

/* ---------- STANDARD AC CAPACITY MAPPER ---------- */
function recommendStandardAcUnit(reqTon) {
  if (!Number.isFinite(reqTon) || reqTon <= 0) {
    return { text: '—', note: 'Enter valid room dimensions.' };
  }

  // Standard market capacities in Bangladesh (Tons)
  const STD_TONS = [1.0, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0];

  // Allow 2% tolerance within safety margin so 3.005 TR doesn't unnecessarily jump to 4.0 TR
  const matched = STD_TONS.find(t => (t * 1.02) >= reqTon);

  if (matched) {
    const btu = Math.round(matched * 12000).toLocaleString('en-US');
    let note = `Single standard AC unit (${btu} BTU/hr)`;
    if (reqTon <= 0.78) {
      note = `1.0 Ton is standard in Bangladesh market (0.75 Ton / 9,000 BTU Inverter also sufficient if available).`;
    } else if (matched === 3.0) {
      note = `Alternative: 2 × 1.5 Ton Split AC units for uniform air distribution.`;
    } else if (matched === 4.0) {
      note = `Alternative: 2 × 2.0 Ton Split AC units or 4.0 Ton Ceiling Cassette/Package.`;
    } else if (matched === 5.0) {
      note = `Alternative: 2 × 2.5 Ton Split/Cassette units or 5.0 Ton Floor-Standing/Package.`;
    }
    return { text: `${matched.toFixed(1)} Ton (${btu} BTU/hr)`, note, stdTon: matched };
  }

  // Above 5 Ton: suggest multiple 2.0 / 2.5 Ton units or VRF/Chiller
  const count25 = Math.ceil(reqTon / 2.5);
  const count20 = Math.ceil(reqTon / 2.0);
  return {
    text: `${count25} × 2.5 Ton (${(count25 * 2.5).toFixed(1)} TR Total)`,
    note: `Large zone (>5 TR): Use ${count25} × 2.5 Ton or ${count20} × 2.0 Ton Split/Cassette units, or VRF/Central HVAC.`,
    stdTon: count25 * 2.5
  };
}

function estimateAcElectrical(stdTon, reqTon) {
  const tonBasis = stdTon || reqTon;
  if (!Number.isFinite(tonBasis) || tonBasis <= 0) return { text: '—', sub: '—' };

  const kwThermal = tonBasis * 3.51685;
  // Typical Inverter COP ~3.3, Standard Non-Inverter COP ~2.9
  const kwElecInv = kwThermal / 3.3;
  const kwElecStd = kwThermal / 2.9;

  if (tonBasis <= 2.5) {
    const ampInv = (kwElecInv * 1000) / (230 * 0.90);
    const ampStd = (kwElecStd * 1000) / (230 * 0.90);
    return {
      text: `~${kwElecInv.toFixed(2)} – ${kwElecStd.toFixed(2)} kWₑ`,
      sub: `~${ampInv.toFixed(1)}–${ampStd.toFixed(1)} A @ 230V 1-Ph (PF 0.90)`
    };
  }
  const ampInv3 = (kwElecInv * 1000) / (Math.sqrt(3) * 400 * 0.90);
  const ampStd3 = (kwElecStd * 1000) / (Math.sqrt(3) * 400 * 0.90);
  return {
    text: `~${kwElecInv.toFixed(2)} – ${kwElecStd.toFixed(2)} kWₑ`,
    sub: `~${ampInv3.toFixed(1)}–${ampStd3.toFixed(1)} A @ 400V 3-Ph (PF 0.90)`
  };
}

/* ---------- CORE CALCULATION ENGINE ---------- */
function computeAcQuick(params) {
  const { lenFt, widFt, hgtFt, baseBtuPerSqFt } = params;
  if (!(lenFt > 0 && widFt > 0 && hgtFt > 0 && baseBtuPerSqFt > 0)) return null;

  const areaSqFt = lenFt * widFt;
  const volCuFt = areaSqFt * hgtFt;
  const heightFactor = Math.max(0.88, 1 + 0.06 * (hgtFt - 10));
  const totalBtu = areaSqFt * baseBtuPerSqFt * heightFactor;
  const reqTon = totalBtu / 12000;
  const kwThermal = reqTon * 3.51685;

  return {
    mode: 'quick',
    areaSqFt,
    areaSqM: areaSqFt * 0.092903,
    volCuFt,
    volCuM: volCuFt * 0.0283168,
    heightFactor,
    totalBtu,
    reqTon,
    kwThermal,
    baseBtuPerSqFt
  };
}

function computeAcDetailed(params) {
  const {
    lenFt, widFt, hgtFt,
    climateKey, roofKey, wallCount, wallMatKey, sunKey,
    winQty, winWFt, winHFt, glassKey,
    occCount, occActKey, lightW, equipW, ach, safetyPct
  } = params;

  if (!(lenFt > 0 && widFt > 0 && hgtFt > 0)) return null;
  if (winQty < 0 || winWFt < 0 || winHFt < 0 || occCount < 0 || lightW < 0 || equipW < 0 || ach < 0 || safetyPct < 0) {
    return null;
  }

  const climate = AC_CLIMATE_PRESETS[climateKey] || AC_CLIMATE_PRESETS.peak_bd;
  const uWall = AC_WALL_U[wallMatKey] ?? 0.42;
  const cltdSun = AC_SUN_CLTD[sunKey] ?? 6;
  const shgf = AC_SUN_SHGF[sunKey] ?? 115;
  const glass = AC_GLASS_PROPS[glassKey] || AC_GLASS_PROPS.clear_curtain;
  const occHeat = AC_OCCUPANT_HEAT[occActKey] || AC_OCCUPANT_HEAT.seated;

  const areaSqFt = lenFt * widFt;
  const volCuFt = areaSqFt * hgtFt;

  // Exposed exterior wall length estimation
  let exposedPerimeterFt = 0;
  if (wallCount === 1) exposedPerimeterFt = lenFt;
  else if (wallCount === 2) exposedPerimeterFt = lenFt + widFt;
  else if (wallCount === 3) exposedPerimeterFt = (2 * lenFt) + widFt;
  else exposedPerimeterFt = 2 * (lenFt + widFt);

  const grossWallSqFt = exposedPerimeterFt * hgtFt;
  const winAreaSqFt = winQty * winWFt * winHFt;
  const wallExceededWarning = winAreaSqFt > grossWallSqFt;
  const netWallSqFt = Math.max(0, grossWallSqFt - winAreaSqFt);

  // 1. Wall Conduction + Solar Equivalent
  const qWall = uWall * netWallSqFt * (climate.deltaTF + cltdSun);

  // 2. Roof / Ceiling Gain
  let qRoof = 0;
  if (roofKey === 'mid_cond') qRoof = 0;
  else if (roofKey === 'mid_uncond') qRoof = 0.25 * areaSqFt * (0.4 * climate.deltaTF);
  else if (roofKey === 'top_ins') qRoof = 0.12 * areaSqFt * (climate.deltaTF + 18);
  else if (roofKey === 'top_bare') qRoof = 0.45 * areaSqFt * (climate.deltaTF + 22);
  else if (roofKey === 'metal_tin') qRoof = 0.85 * areaSqFt * (climate.deltaTF + 28);

  // 3. Window Conduction + Solar Gain
  const qGlassCond = glass.u * winAreaSqFt * climate.deltaTF;
  const qGlassSolar = winAreaSqFt * shgf * glass.sc;
  const qGlass = qGlassCond + qGlassSolar;

  // 4. Occupants (Sensible + Latent)
  const qPeopleS = occCount * occHeat.s;
  const qPeopleL = occCount * occHeat.l;

  // 5. Lighting & Electrical Equipment (1 W = 3.41214 BTU/hr)
  const qLight = lightW * 3.41214;
  const qEquip = equipW * 3.41214;

  // 6. Infiltration / Ventilation (ASHRAE Sensible 1.08 & Latent 0.68)
  const cfm = (volCuFt * ach) / 60;
  const qInfS = 1.08 * cfm * climate.deltaTF;
  const qInfL = 0.68 * cfm * climate.deltaWGr;

  const totalSensible = qWall + qRoof + qGlass + qPeopleS + qLight + qEquip + qInfS;
  const totalLatent = qPeopleL + qInfL;
  const subtotalBtu = totalSensible + totalLatent;
  const marginBtu = subtotalBtu * (safetyPct / 100);
  const totalBtu = subtotalBtu + marginBtu;

  const reqTon = totalBtu / 12000;
  const kwThermal = reqTon * 3.51685;
  const shr = subtotalBtu > 0 ? (totalSensible / subtotalBtu) : 1;

  const breakdown = [
    { name: 'Exterior Walls', btu: qWall, type: 'Sensible' },
    { name: 'Roof / Ceiling', btu: qRoof, type: 'Sensible' },
    { name: 'Windows (Solar + Cond.)', btu: qGlass, type: 'Sensible' },
    { name: `Occupants (${occCount})`, btu: qPeopleS + qPeopleL, type: 'Sensible + Latent' },
    { name: `Lighting (${lightW} W)`, btu: qLight, type: 'Sensible' },
    { name: `Equipment (${equipW} W)`, btu: qEquip, type: 'Sensible' },
    { name: `Infiltration / Fresh Air (${ach} ACH)`, btu: qInfS + qInfL, type: 'Sensible + Latent' }
  ];

  return {
    mode: 'detailed',
    areaSqFt,
    areaSqM: areaSqFt * 0.092903,
    volCuFt,
    volCuM: volCuFt * 0.0283168,
    grossWallSqFt,
    netWallSqFt,
    winAreaSqFt,
    wallExceededWarning,
    cfm,
    climate,
    qWall, qRoof, qGlass, qGlassCond, qGlassSolar,
    qPeopleS, qPeopleL, qLight, qEquip, qInfS, qInfL,
    totalSensible,
    totalLatent,
    subtotalBtu,
    marginBtu,
    safetyPct,
    totalBtu,
    reqTon,
    kwThermal,
    shr,
    breakdown
  };
}

function readNum(id) {
  const el = document.getElementById(id);
  if (!el || el.value.trim() === '') return NaN;
  return Number(el.value);
}

function calculateAcLoad() {
  const panel = document.getElementById('acResultPanel');
  if (!panel) return;

  const recUnitEl = document.getElementById('acRecUnit');
  const recNoteEl = document.getElementById('acRecNote');
  const reqLoadEl = document.getElementById('acReqLoadLine');
  const areaEl = document.getElementById('acResArea');
  const splitEl = document.getElementById('acResSplit');
  const marginEl = document.getElementById('acResMargin');
  const elecEl = document.getElementById('acResElec');
  const elecSubEl = document.getElementById('acResElecSub');
  const bdCard = document.getElementById('acBreakdownWrap');
  const bdBody = document.getElementById('acBreakdownBody');
  const warnEl = document.getElementById('acStatusWarning');
  const formulaEl = document.getElementById('acFormulaDetails');

  let res = null;

  if (acActiveMode === 'quick') {
    const unit = document.getElementById('acQUnit')?.value || 'ft';
    const mult = unit === 'm' ? (1 / 0.3048) : 1;
    const lenFt = readNum('acQLength') * mult;
    const widFt = readNum('acQWidth') * mult;
    const hgtFt = readNum('acQHeight') * mult;
    const baseBtuPerSqFt = Number(document.getElementById('acQPreset')?.value || 85);

    res = computeAcQuick({ lenFt, widFt, hgtFt, baseBtuPerSqFt });

    if (!res) {
      recUnitEl.textContent = '—';
      recNoteEl.textContent = 'Enter positive room length, width, and ceiling height.';
      reqLoadEl.textContent = '—';
      if (bdCard) bdCard.classList.add('hidden');
      if (warnEl) {
        warnEl.style.display = 'block';
        warnEl.textContent = '⚠️ Please enter valid positive dimensions greater than zero.';
      }
      return;
    }

    const rec = recommendStandardAcUnit(res.reqTon);
    const elec = estimateAcElectrical(rec.stdTon, res.reqTon);

    recUnitEl.textContent = rec.text;
    recNoteEl.textContent = rec.note;
    reqLoadEl.textContent = `${Math.round(res.totalBtu).toLocaleString('en-US')} BTU/hr  •  ${res.reqTon.toFixed(2)} Ton (TR)  •  ${res.kwThermal.toFixed(2)} kW(th)`;

    areaEl.textContent = `${res.areaSqFt.toFixed(1)} sq ft (${res.areaSqM.toFixed(1)} m²)`;
    splitEl.textContent = 'Quick Area Rule';
    marginEl.textContent = `Height Factor: ${res.heightFactor.toFixed(2)}×`;
    elecEl.textContent = elec.text;
    elecSubEl.textContent = elec.sub;

    if (bdCard) bdCard.classList.add('hidden');
    if (warnEl) {
      warnEl.style.display = 'block';
      warnEl.innerHTML = 'ℹ️ <strong>Preliminary Quick Estimate:</strong> Square-footage rules do not account for glass solar gain, bare roof slabs, high occupancy, or machinery heat. Switch to <strong>Detailed Heat Load</strong> for final engineering selection.';
    }

    if (formulaEl) {
      formulaEl.innerHTML = `
        <div class="formula-line">
          <strong>1. Area &amp; Height Adjustment:</strong><br>
          Floor Area = ${res.areaSqFt.toFixed(1)} sq ft (${res.areaSqM.toFixed(2)} m²) | Room Volume = ${Math.round(res.volCuFt).toLocaleString('en-US')} cu ft<br>
          Height Factor = 1 + 0.06 × (H_ft − 10) = <strong>${res.heightFactor.toFixed(3)}</strong>
        </div>
        <div class="formula-line">
          <strong>2. Cooling Load Formula (Bangladesh Tropical Quick Rule):</strong><br>
          Cooling Load = ${res.areaSqFt.toFixed(1)} sq ft × ${res.baseBtuPerSqFt} BTU/hr·ft² × ${res.heightFactor.toFixed(3)} = <strong>${Math.round(res.totalBtu).toLocaleString('en-US')} BTU/hr</strong><br>
          Required Tonnage = ${Math.round(res.totalBtu).toLocaleString('en-US')} / 12,000 = <strong>${res.reqTon.toFixed(3)} TR</strong> (${res.kwThermal.toFixed(2)} kW_th)
        </div>
        <div class="formula-line">
          <strong>3. References &amp; Conversions:</strong><br>
          1 Ton of Refrigeration (TR) = 12,000 BTU/hr = 3.517 kW_thermal | BNBC 2020 Part VIII Chapter 2.
        </div>
      `;
    }
    return;
  }

  // DETAILED MODE
  const unit = document.getElementById('acDimUnit')?.value || 'ft';
  const mult = unit === 'm' ? (1 / 0.3048) : 1;

  const params = {
    lenFt: readNum('acLength') * mult,
    widFt: readNum('acWidth') * mult,
    hgtFt: readNum('acHeight') * mult,
    climateKey: document.getElementById('acClimate')?.value || 'peak_bd',
    roofKey: document.getElementById('acRoof')?.value || 'mid_cond',
    wallCount: Number(document.getElementById('acWallCount')?.value || 2),
    wallMatKey: document.getElementById('acWallMat')?.value || 'brick',
    sunKey: document.getElementById('acSun')?.value || 'moderate',
    winQty: readNum('acWinQty'),
    winWFt: readNum('acWinWidth') * mult,
    winHFt: readNum('acWinHeight') * mult,
    glassKey: document.getElementById('acGlassType')?.value || 'clear_curtain',
    occCount: readNum('acOccupants'),
    occActKey: document.getElementById('acOccActivity')?.value || 'seated',
    lightW: readNum('acLightWatt'),
    equipW: readNum('acEquipWatt'),
    ach: Number(document.getElementById('acAch')?.value || 0.5),
    safetyPct: readNum('acSafetyPct')
  };

  res = computeAcDetailed(params);

  if (!res) {
    recUnitEl.textContent = '—';
    recNoteEl.textContent = 'Enter valid room dimensions and non-negative load values.';
    reqLoadEl.textContent = '—';
    if (bdCard) bdCard.classList.add('hidden');
    if (warnEl) {
      warnEl.style.display = 'block';
      warnEl.textContent = '⚠️ Please enter positive Room Length, Width, Ceiling Height, and non-negative window/equipment values.';
    }
    return;
  }

  const rec = recommendStandardAcUnit(res.reqTon);
  const elec = estimateAcElectrical(rec.stdTon, res.reqTon);

  recUnitEl.textContent = rec.text;
  recNoteEl.textContent = rec.note;
  reqLoadEl.textContent = `${Math.round(res.totalBtu).toLocaleString('en-US')} BTU/hr  •  ${res.reqTon.toFixed(2)} Ton (TR)  •  ${res.kwThermal.toFixed(2)} kW(th)`;

  areaEl.textContent = `${res.areaSqFt.toFixed(1)} sq ft (${res.areaSqM.toFixed(1)} m²)`;
  const sensPct = res.subtotalBtu > 0 ? Math.round((res.totalSensible / res.subtotalBtu) * 100) : 100;
  const latPct = 100 - sensPct;
  splitEl.textContent = `S: ${sensPct}% | L: ${latPct}% (SHR ${res.shr.toFixed(2)})`;
  marginEl.textContent = `+${res.safetyPct}% (+${Math.round(res.marginBtu).toLocaleString('en-US')} BTU/hr)`;
  elecEl.textContent = elec.text;
  elecSubEl.textContent = elec.sub;

  if (bdCard && bdBody) {
    bdCard.classList.remove('hidden');
    bdBody.innerHTML = res.breakdown.map(item => {
      const share = res.subtotalBtu > 0 ? ((item.btu / res.subtotalBtu) * 100) : 0;
      return `
        <tr>
          <td>
            <strong>${item.name}</strong>
            <div class="ac-bar-track"><span class="ac-bar-fill" style="width:${Math.min(100, share).toFixed(1)}%"></span></div>
          </td>
          <td>${item.type}</td>
          <td style="font-weight:700;">${Math.round(item.btu).toLocaleString('en-US')}</td>
          <td>${share.toFixed(1)}%</td>
        </tr>
      `;
    }).join('') + `
      <tr class="ac-total-row">
        <td colspan="2"><strong>Subtotal (Before ${res.safetyPct}% Margin)</strong></td>
        <td><strong>${Math.round(res.subtotalBtu).toLocaleString('en-US')}</strong></td>
        <td><strong>100%</strong></td>
      </tr>
      <tr class="ac-total-row">
        <td colspan="2"><strong>Design Cooling Load (+${res.safetyPct}% Margin)</strong></td>
        <td><strong>${Math.round(res.totalBtu).toLocaleString('en-US')}</strong></td>
        <td><strong>${res.reqTon.toFixed(2)} TR</strong></td>
      </tr>
    `;
  }

  if (warnEl) {
    if (res.wallExceededWarning) {
      warnEl.style.display = 'block';
      warnEl.innerHTML = `⚠️ <strong>Geometry Check:</strong> Entered window area (${res.winAreaSqFt.toFixed(1)} sq ft) exceeds gross exposed wall area (${res.grossWallSqFt.toFixed(1)} sq ft). Net opaque wall area clamped to 0 sq ft—verify exposed walls or window dimensions.`;
    } else {
      warnEl.style.display = 'none';
      warnEl.textContent = '';
    }
  }

  if (formulaEl) {
    formulaEl.innerHTML = `
      <div class="formula-line">
        <strong>1. Geometry &amp; Design Conditions (${res.climate.label}):</strong><br>
        Area = ${res.areaSqFt.toFixed(1)} sq ft (${res.areaSqM.toFixed(2)} m²) | Volume = ${Math.round(res.volCuFt).toLocaleString('en-US')} cu ft (${res.volCuM.toFixed(1)} m³)<br>
        Net Wall = ${res.netWallSqFt.toFixed(1)} sq ft | Window Area = ${res.winAreaSqFt.toFixed(1)} sq ft | ΔT = ${res.climate.deltaTF}°F | ΔW = ${res.climate.deltaWGr} gr/lb
      </div>
      <div class="formula-line">
        <strong>2. Envelope &amp; Solar Gains (ASHRAE Conduction + SHGF):</strong><br>
        • Walls: U × A_net × (ΔT + CLTD_sun) = <strong>${Math.round(res.qWall).toLocaleString('en-US')} BTU/hr</strong><br>
        • Roof / Ceiling: <strong>${Math.round(res.qRoof).toLocaleString('en-US')} BTU/hr</strong><br>
        • Windows: Cond (${Math.round(res.qGlassCond)}) + Solar (${Math.round(res.qGlassSolar)}) = <strong>${Math.round(res.qGlass).toLocaleString('en-US')} BTU/hr</strong>
      </div>
      <div class="formula-line">
        <strong>3. Internal &amp; Ventilation Gains:</strong><br>
        • Occupants: Sensible ${Math.round(res.qPeopleS)} + Latent ${Math.round(res.qPeopleL)} = <strong>${Math.round(res.qPeopleS + res.qPeopleL).toLocaleString('en-US')} BTU/hr</strong><br>
        • Lighting + Equipment: (${params.lightW} + ${params.equipW}) W × 3.412 = <strong>${Math.round(res.qLight + res.qEquip).toLocaleString('en-US')} BTU/hr</strong><br>
        • Infiltration (${res.cfm.toFixed(1)} CFM): 1.08·CFM·ΔT (${Math.round(res.qInfS)}) + 0.68·CFM·ΔW (${Math.round(res.qInfL)}) = <strong>${Math.round(res.qInfS + res.qInfL).toLocaleString('en-US')} BTU/hr</strong>
      </div>
      <div class="formula-line">
        <strong>4. Engineering References &amp; Limitations:</strong><br>
        • <strong>References:</strong> ASHRAE Handbook — Fundamentals (Heat Load Balance); BNBC 2020 Part VIII Ch. 2 (HVAC &amp; Ventilation).<br>
        • <strong>Limitation:</strong> Simplified steady-state peak load model; excludes 24-hour thermal mass lag, duct losses, and dedicated fresh-air AHU pre-cooling. For central chilled-water plants, perform full hourly RTS/CLTD simulation.
      </div>
    `;
  }
}

function resetAcCalculator() {
  acPrevDetUnit = 'ft';
  acPrevQuickUnit = 'ft';
  const defaults = {
    acDimUnit: 'ft', acLength: 14, acWidth: 12, acHeight: 10,
    acClimate: 'peak_bd', acRoof: 'mid_cond', acWallCount: '2',
    acWallMat: 'brick', acSun: 'moderate',
    acWinQty: 2, acWinWidth: 4, acWinHeight: 4, acGlassType: 'clear_curtain',
    acOccupants: 2, acOccActivity: 'seated', acLightWatt: 60, acEquipWatt: 150,
    acAch: '0.5', acSafetyPct: 10,
    acQUnit: 'ft', acQLength: 15, acQWidth: 12, acQHeight: 10, acQPreset: '85'
  };
  Object.keys(defaults).forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = defaults[id];
  });
  document.querySelectorAll('.ac-det-unit-lbl, .ac-q-unit-lbl').forEach(el => {
    el.textContent = 'ft';
  });
  calculateAcLoad();
}

/* ---------- BUILT-IN CALCULATION VERIFICATION SUITE ---------- */
window.verifyAcTestCases = function () {
  const tc1 = computeAcQuick({ lenFt: 15, widFt: 12, hgtFt: 10, baseBtuPerSqFt: 85 });
  const tc2 = computeAcDetailed({
    lenFt: 14, widFt: 12, hgtFt: 10,
    climateKey: 'peak_bd', roofKey: 'mid_cond', wallCount: 2, wallMatKey: 'brick', sunKey: 'moderate',
    winQty: 2, winWFt: 4, winHFt: 4, glassKey: 'clear_curtain',
    occCount: 2, occActKey: 'seated', lightW: 60, equipW: 150, ach: 0.5, safetyPct: 10
  });
  const tc3 = computeAcDetailed({
    lenFt: 20, widFt: 15, hgtFt: 11,
    climateKey: 'peak_bd', roofKey: 'top_bare', wallCount: 2, wallMatKey: 'brick', sunKey: 'heavy',
    winQty: 3, winWFt: 4, winHFt: 5, glassKey: 'clear_none',
    occCount: 6, occActKey: 'office', lightW: 200, equipW: 800, ach: 1.0, safetyPct: 10
  });
  const tc4 = computeAcQuick({ lenFt: 4 / 0.3048, widFt: 3.5 / 0.3048, hgtFt: 3.05 / 0.3048, baseBtuPerSqFt: 85 });
  const tcInvalid = computeAcQuick({ lenFt: -5, widFt: 10, hgtFt: 10, baseBtuPerSqFt: 85 });

  const report = [
    {
      name: 'TC-1 Quick 15x12 ft',
      btu: Math.round(tc1.totalBtu),
      ton: Number(tc1.reqTon.toFixed(3)),
      rec: recommendStandardAcUnit(tc1.reqTon).text,
      pass: Math.round(tc1.totalBtu) === 15300 && recommendStandardAcUnit(tc1.reqTon).stdTon === 1.5
    },
    {
      name: 'TC-2 Detailed Mid-Floor Bedroom',
      btu: Math.round(tc2.totalBtu),
      ton: Number(tc2.reqTon.toFixed(3)),
      rec: recommendStandardAcUnit(tc2.reqTon).text,
      pass: Math.abs(tc2.totalBtu - 8980) < 60 && recommendStandardAcUnit(tc2.reqTon).stdTon === 1.0
    },
    {
      name: 'TC-3 Detailed Top-Floor Sunlit Office',
      btu: Math.round(tc3.totalBtu),
      ton: Number(tc3.reqTon.toFixed(3)),
      rec: recommendStandardAcUnit(tc3.reqTon).text,
      pass: Math.abs(tc3.totalBtu - 36110) < 150 && recommendStandardAcUnit(tc3.reqTon).stdTon === 3.0
    },
    {
      name: 'TC-4 Metric + Negative Input Guard',
      areaSqM: Number(tc4.areaSqM.toFixed(2)),
      invalidHandled: tcInvalid === null,
      pass: Math.abs(tc4.areaSqM - 14.0) < 0.05 && tcInvalid === null
    }
  ];
  console.table(report);
  return report;
};

/* =========================================================
   Module 02: Transformer Loading Calculator (1-Ph & 3-Ph)
   Standards: IEC 60076-7 • IEEE C57.91 • BNBC 2020 • RSC 10.5
========================================================= */

const TX_PRESETS_3PH = [50, 100, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500];
const TX_PRESETS_1PH = [10, 15, 25, 37.5, 50, 75, 100];

function showTxLoadingCalculator() {
  if (typeof hideAllPages === 'function') hideAllPages();
  const page = document.getElementById('txLoadPage');
  if (page) page.classList.add('on');
  populateTxPresets();
  calculateTxLoading();
  history.pushState({ page: 'txLoad' }, '', '#transformer-loading');
}

function populateTxPresets() {
  const sel = document.getElementById('txPresetSelect');
  const phase = document.getElementById('txPhase')?.value || '3';
  const ratedInput = document.getElementById('txRatedKva');
  if (!sel) return;

  const list = phase === '1' ? TX_PRESETS_1PH : TX_PRESETS_3PH;
  const curVal = ratedInput ? Number(ratedInput.value) : NaN;

  sel.innerHTML = `<option value="custom">Custom Rating</option>` +
    list.map(v => `<option value="${v}">${v} kVA (Standard ${phase}-Ph)</option>`).join('');

  if (list.includes(curVal)) {
    sel.value = String(curVal);
  } else {
    sel.value = 'custom';
  }
}

function onTxPhaseChange() {
  const phase = document.getElementById('txPhase')?.value || '3';
  const voltEl = document.getElementById('txRatedVolt');
  const kvaEl = document.getElementById('txRatedKva');
  const loadEl = document.getElementById('txLoadVal');
  const unitEl = document.getElementById('txLoadUnit');

  if (phase === '1') {
    if (voltEl) voltEl.value = 230;
    if (kvaEl && Number(kvaEl.value) > 100) kvaEl.value = 25;
    if (loadEl && unitEl && unitEl.value !== 'amp' && Number(loadEl.value) > 100) loadEl.value = 16;
  } else {
    if (voltEl) voltEl.value = 400;
    if (kvaEl && Number(kvaEl.value) < 50) kvaEl.value = 500;
    if (loadEl && unitEl && unitEl.value !== 'amp' && Number(loadEl.value) < 50) loadEl.value = 340;
  }
  populateTxPresets();
  calculateTxLoading();
}

function onTxPresetChange() {
  const sel = document.getElementById('txPresetSelect');
  const kvaEl = document.getElementById('txRatedKva');
  if (!sel || !kvaEl) return;
  if (sel.value !== 'custom') {
    kvaEl.value = sel.value;
  }
  calculateTxLoading();
}

function onTxCustomKvaInput() {
  const sel = document.getElementById('txPresetSelect');
  const kvaEl = document.getElementById('txRatedKva');
  const phase = document.getElementById('txPhase')?.value || '3';
  if (!sel || !kvaEl) return;
  const list = phase === '1' ? TX_PRESETS_1PH : TX_PRESETS_3PH;
  const val = Number(kvaEl.value);
  sel.value = list.includes(val) ? String(val) : 'custom';
  calculateTxLoading();
}

function computeTxLoading(params) {
  const { phase, ratedKva, ratedVolt, loadVal, loadUnit, pf, safeLimitPct } = params;

  if (!Number.isFinite(ratedKva) || ratedKva <= 0) {
    return { error: 'Transformer Rated Capacity (kVA) must be greater than 0.' };
  }
  if (!Number.isFinite(ratedVolt) || ratedVolt <= 0) {
    return { error: 'Rated Voltage (V) must be greater than 0.' };
  }
  if (!Number.isFinite(loadVal) || loadVal < 0) {
    return { error: 'Actual Load must be 0 or greater.' };
  }
  if (!Number.isFinite(pf) || pf <= 0 || pf > 1) {
    return { error: 'Power Factor must be greater than 0 and at most 1.00.' };
  }
  if (!Number.isFinite(safeLimitPct) || safeLimitPct < 10 || safeLimitPct > 100) {
    return { error: 'Safe Loading Limit (%) must be between 10% and 100%.' };
  }

  const phFactor = phase === '1' ? 1 : Math.sqrt(3);
  const ratedAmp = (ratedKva * 1000) / (phFactor * ratedVolt);

  let actualKva = 0;
  let actualKw = 0;
  let actualAmp = 0;

  if (loadUnit === 'kw') {
    actualKw = loadVal;
    actualKva = actualKw / pf;
    actualAmp = (actualKva * 1000) / (phFactor * ratedVolt);
  } else if (loadUnit === 'kva') {
    actualKva = loadVal;
    actualKw = actualKva * pf;
    actualAmp = (actualKva * 1000) / (phFactor * ratedVolt);
  } else {
    actualAmp = loadVal;
    actualKva = (phFactor * ratedVolt * actualAmp) / 1000;
    actualKw = actualKva * pf;
  }

  const actualKvar = Math.sqrt(Math.max(0, (actualKva * actualKva) - (actualKw * actualKw)));
  const loadingPct = (actualKva / ratedKva) * 100;

  const rem100Kva = ratedKva - actualKva;
  const rem100Kw = rem100Kva * pf;
  const rem100Amp = ratedAmp - actualAmp;

  const safeCapKva = ratedKva * (safeLimitPct / 100);
  const remSafeKva = safeCapKva - actualKva;
  const remSafeKw = remSafeKva * pf;

  let statusLevel = 'safe';
  let statusTitle = 'Normal Safe Operating Range';
  let statusMsg = 'Transformer loading is within the recommended continuous thermal limit.';

  if (loadingPct > 100) {
    statusLevel = 'overload';
    statusTitle = `CRITICAL OVERLOAD ALERT (${loadingPct.toFixed(1)}%)`;
    statusMsg = `Exceeds nameplate rating by ${Math.abs(rem100Kva).toFixed(2)} kVA (${Math.abs(rem100Amp).toFixed(1)} A). Immediate load shedding, PFI correction, or transformer capacity upgrade required!`;
  } else if (loadingPct > safeLimitPct) {
    statusLevel = 'warn';
    statusTitle = `High Loading Warning (${loadingPct.toFixed(1)}% > ${safeLimitPct}% Limit)`;
    statusMsg = `Exceeds ${safeLimitPct}% safe planning limit by ${Math.abs(remSafeKva).toFixed(2)} kVA. Monitor top-oil/winding temperatures and avoid adding new heavy loads.`;
  } else if (loadingPct < 20 && loadingPct > 0) {
    statusLevel = 'safe';
    statusTitle = `Lightly Loaded (${loadingPct.toFixed(1)}%)`;
    statusMsg = 'Ample reserve capacity available. Note: Operating very far below 25% increases relative no-load core loss share.';
  }

  // PFI capacity recovery insight (if PF < 0.95 and active load > 0)
  let pfiRecovery = null;
  if (pf < 0.95 && actualKw > 0) {
    const kvaAt098 = actualKw / 0.98;
    const pctAt098 = (kvaAt098 / ratedKva) * 100;
    const freedKva = actualKva - kvaAt098;
    pfiRecovery = { kvaAt098, pctAt098, freedKva };
  }

  return {
    phase,
    ratedKva,
    ratedVolt,
    ratedAmp,
    actualKva,
    actualKw,
    actualKvar,
    actualAmp,
    pf,
    safeLimitPct,
    loadingPct,
    rem100Kva,
    rem100Kw,
    rem100Amp,
    safeCapKva,
    remSafeKva,
    remSafeKw,
    statusLevel,
    statusTitle,
    statusMsg,
    pfiRecovery
  };
}

function calculateTxLoading() {
  const banner = document.getElementById('txAlertBanner');
  const pctEl = document.getElementById('txLoadingPct');
  const subEl = document.getElementById('txLoadingSub');
  const fillEl = document.getElementById('txGaugeFill');
  const curEl = document.getElementById('txCurrentCompare');
  const curNoteEl = document.getElementById('txCurrentNote');
  const pwrEl = document.getElementById('txPowerBreakdown');
  const pwrNoteEl = document.getElementById('txPowerNote');
  const rem100El = document.getElementById('txRemNameplate');
  const rem100SubEl = document.getElementById('txRemNameplateSub');
  const remSafeEl = document.getElementById('txRemSafe');
  const remSafeSubEl = document.getElementById('txRemSafeSub');
  const pfiTipEl = document.getElementById('txPfiTip');
  const formulaEl = document.getElementById('txFormulaDetails');
  if (!pctEl) return;

  const params = {
    phase: document.getElementById('txPhase')?.value || '3',
    ratedKva: Number(document.getElementById('txRatedKva')?.value),
    ratedVolt: Number(document.getElementById('txRatedVolt')?.value),
    loadVal: Number(document.getElementById('txLoadVal')?.value),
    loadUnit: document.getElementById('txLoadUnit')?.value || 'kw',
    pf: Number(document.getElementById('txPf')?.value),
    safeLimitPct: Number(document.getElementById('txSafeLimitPct')?.value)
  };

  const res = computeTxLoading(params);

  if (res.error) {
    pctEl.textContent = '— %';
    subEl.textContent = res.error;
    if (fillEl) { fillEl.style.width = '0%'; fillEl.className = 'tx-gauge-fill'; }
    if (banner) {
      banner.className = 'tx-alert warn';
      banner.innerHTML = `<strong>⚠️ Input Validation:</strong> ${res.error}`;
    }
    if (pfiTipEl) pfiTipEl.classList.add('hidden');
    return;
  }

  pctEl.textContent = `${res.loadingPct.toFixed(1)}%`;
  subEl.textContent = `${res.actualKva.toFixed(2)} kVA actual load of ${res.ratedKva} kVA rated (${res.phase}-Phase, ${res.ratedVolt} V)`;

  if (fillEl) {
    fillEl.style.width = `${Math.min(100, res.loadingPct).toFixed(1)}%`;
    fillEl.className = `tx-gauge-fill ${res.statusLevel}`;
  }

  if (banner) {
    banner.className = `tx-alert ${res.statusLevel}`;
    const ico = res.statusLevel === 'overload' ? '🚨' : (res.statusLevel === 'warn' ? '⚠️' : '✅');
    banner.innerHTML = `<strong>${ico} ${res.statusTitle}</strong><div style="margin-top:3px;">${res.statusMsg}</div>`;
  }

  curEl.textContent = `${res.actualAmp.toFixed(1)} A / ${res.ratedAmp.toFixed(1)} A`;
  curNoteEl.textContent = `Actual Secondary Current vs Nameplate FLC (${res.phase}-Ph)`;

  pwrEl.textContent = `${res.actualKw.toFixed(2)} kW | ${res.actualKvar.toFixed(2)} kVAR`;
  pwrNoteEl.textContent = `Apparent Load: ${res.actualKva.toFixed(2)} kVA @ PF ${res.pf.toFixed(2)}`;

  if (res.rem100Kva >= 0) {
    rem100El.textContent = `${res.rem100Kva.toFixed(2)} kVA (${res.rem100Kw.toFixed(2)} kW)`;
    rem100El.style.color = '';
    rem100SubEl.textContent = `${res.rem100Amp.toFixed(1)} A remaining up to 100% rating`;
  } else {
    rem100El.textContent = `OVERLOADED by ${Math.abs(res.rem100Kva).toFixed(2)} kVA`;
    rem100El.style.color = '#dc2626';
    rem100SubEl.textContent = `Exceeds 100% rating by ${Math.abs(res.rem100Amp).toFixed(1)} A`;
  }

  if (res.remSafeKva >= 0) {
    remSafeEl.textContent = `${res.remSafeKva.toFixed(2)} kVA (${res.remSafeKw.toFixed(2)} kW)`;
    remSafeEl.style.color = '';
    remSafeSubEl.textContent = `Available headroom up to ${res.safeLimitPct}% limit (${res.safeCapKva.toFixed(1)} kVA)`;
  } else {
    remSafeEl.textContent = `Exceeded by ${Math.abs(res.remSafeKva).toFixed(2)} kVA`;
    remSafeEl.style.color = '#d97706';
    remSafeSubEl.textContent = `Above ${res.safeLimitPct}% limit (${res.safeCapKva.toFixed(1)} kVA)`;
  }

  if (pfiTipEl) {
    if (res.pfiRecovery) {
      pfiTipEl.classList.remove('hidden');
      pfiTipEl.innerHTML = `💡 <strong>PFI Optimization Tip:</strong> Improving Power Factor from <strong>${res.pf.toFixed(2)}</strong> to <strong>0.98</strong> for the same ${res.actualKw.toFixed(1)} kW active load reduces apparent demand to <strong>${res.pfiRecovery.kvaAt098.toFixed(2)} kVA (${res.pfiRecovery.pctAt098.toFixed(1)}% loading)</strong> — freeing up <strong>${res.pfiRecovery.freedKva.toFixed(2)} kVA</strong> of transformer capacity!`;
    } else {
      pfiTipEl.classList.add('hidden');
    }
  }

  if (formulaEl) {
    const phText = res.phase === '1' ? 'V' : '√3 × V';
    formulaEl.innerHTML = `
      <div class="formula-line">
        <strong>1. Rated Full-Load Current (I_rated):</strong><br>
        I_rated = (kVA × 1000) / (${phText}) = (${res.ratedKva} × 1000) / (${res.phase === '1' ? res.ratedVolt : '1.732 × ' + res.ratedVolt}) = <strong>${res.ratedAmp.toFixed(2)} A</strong>
      </div>
      <div class="formula-line">
        <strong>2. Actual Apparent Power &amp; Loading (%):</strong><br>
        S_actual = <strong>${res.actualKva.toFixed(2)} kVA</strong> | P_actual = <strong>${res.actualKw.toFixed(2)} kW</strong> | Q_actual = <strong>${res.actualKvar.toFixed(2)} kVAR</strong><br>
        % Loading = (S_actual / S_rated) × 100 = (${res.actualKva.toFixed(2)} / ${res.ratedKva}) × 100 = <strong>${res.loadingPct.toFixed(2)}%</strong>
      </div>
      <div class="formula-line">
        <strong>3. References &amp; Assumptions:</strong><br>
        • <strong>Standards:</strong> IEC 60076-7 / IEEE C57.91 (Transformer Loading &amp; Thermal Aging), BNBC 2020 Part VIII Ch. 1 (230V/400V Supply), RSC Sec 10.5–10.6.<br>
        • <strong>Limitations:</strong> Assumes balanced phase currents, rated cooling/ventilation, and ambient temperature ≤ 40°C. Single-phase imbalance or high harmonic distortion (nonlinear VFD/SMPS loads) increases neutral/winding heating even below 100% kVA. Verify phase-by-phase clamp readings and oil/winding temperature indicators onsite.
      </div>
    `;
  }
}

function resetTxLoading() {
  const phase = document.getElementById('txPhase');
  if (phase) phase.value = '3';
  const kva = document.getElementById('txRatedKva');
  if (kva) kva.value = 500;
  const volt = document.getElementById('txRatedVolt');
  if (volt) volt.value = 400;
  const load = document.getElementById('txLoadVal');
  if (load) load.value = 340;
  const unit = document.getElementById('txLoadUnit');
  if (unit) unit.value = 'kw';
  const pf = document.getElementById('txPf');
  if (pf) pf.value = 0.85;
  const safe = document.getElementById('txSafeLimitPct');
  if (safe) safe.value = 80;
  populateTxPresets();
  calculateTxLoading();
}

window.verifyTxLoadingTestCases = function () {
  const tc1 = computeTxLoading({ phase: '3', ratedKva: 500, ratedVolt: 400, loadVal: 340, loadUnit: 'kw', pf: 0.85, safeLimitPct: 80 });
  const tc2 = computeTxLoading({ phase: '3', ratedKva: 250, ratedVolt: 400, loadVal: 400, loadUnit: 'amp', pf: 0.80, safeLimitPct: 80 });
  const tc3 = computeTxLoading({ phase: '1', ratedKva: 25, ratedVolt: 230, loadVal: 18, loadUnit: 'kva', pf: 0.90, safeLimitPct: 80 });
  const tc4 = computeTxLoading({ phase: '3', ratedKva: 500, ratedVolt: 400, loadVal: 100, loadUnit: 'kw', pf: 1.5, safeLimitPct: 80 });

  const report = [
    {
      name: 'TC-1 3-Ph 500kVA @ 340kW',
      loadingPct: Number(tc1.loadingPct.toFixed(1)),
      rem100Kva: Number(tc1.rem100Kva.toFixed(1)),
      status: tc1.statusLevel,
      pass: Math.abs(tc1.loadingPct - 80.0) < 0.1 && Math.abs(tc1.rem100Kva - 100.0) < 0.1 && tc1.statusLevel === 'safe'
    },
    {
      name: 'TC-2 3-Ph 250kVA @ 400A Overload',
      loadingPct: Number(tc2.loadingPct.toFixed(2)),
      rem100Kva: Number(tc2.rem100Kva.toFixed(2)),
      status: tc2.statusLevel,
      pass: Math.abs(tc2.loadingPct - 110.85) < 0.1 && tc2.statusLevel === 'overload'
    },
    {
      name: 'TC-3 1-Ph 25kVA @ 18kVA',
      loadingPct: Number(tc3.loadingPct.toFixed(1)),
      remSafeKva: Number(tc3.remSafeKva.toFixed(1)),
      status: tc3.statusLevel,
      pass: Math.abs(tc3.loadingPct - 72.0) < 0.1 && Math.abs(tc3.remSafeKva - 2.0) < 0.1
    },
    {
      name: 'TC-4 Invalid PF Guard',
      error: tc4.error,
      pass: Boolean(tc4.error)
    }
  ];
  console.table(report);
  return report;
};
/* =========================================================
   Module 03: Generator Sizing Calculator (Steady + Motor Starting)
   Standards: ISO 8528-1 • NFPA 110 • IEEE 446 • BNBC 2020 Table 8.1.24 • RSC Sec 10.8
========================================================= */

const GEN_STD_RATINGS_3PH = [15, 20, 30, 45, 60, 80, 100, 125, 150, 200, 250, 300, 350, 400, 500, 625, 750, 1000, 1250, 1500, 2000, 2500];
const GEN_STD_RATINGS_1PH = [3, 5, 7.5, 10, 15, 20, 25, 30, 45, 60];

const GEN_STARTER_FACTORS = {
  dol:        { mult: 6.0, startPf: 0.35, label: 'DOL (6.0× FLC)' },
  star_delta: { mult: 2.2, startPf: 0.35, label: 'Star-Delta (2.2× FLC)' },
  soft_start: { mult: 3.0, startPf: 0.40, label: 'Soft Starter (3.0× FLC)' },
  vfd:        { mult: 1.2, startPf: 0.85, label: 'VFD / Inverter (1.2× FLC)' }
};

function showGenSizingCalculator() {
  if (typeof hideAllPages === 'function') hideAllPages();
  const page = document.getElementById('genSizingPage');
  if (page) page.classList.add('on');
  calculateGenSizing();
  history.pushState({ page: 'genSizing' }, '', '#generator-sizing');
}

function onGenPhaseChange() {
  const phase = document.getElementById('genPhase')?.value || '3';
  const voltEl = document.getElementById('genVoltage');
  if (voltEl) voltEl.value = phase === '1' ? 230 : 400;
  calculateGenSizing();
}

function addGenMotorRow(preset) {
  const list = document.getElementById('genMotorRows');
  if (!list) return;

  const p = preset || { name: '', val: 15, unit: 'kw', starter: 'dol', seq: '1' };
  const row = document.createElement('div');
  row.className = 'gen-motor-row';
  row.innerHTML = `
    <input type="text" class="gm-name" value="${p.name || ''}" placeholder="Motor name (e.g. Fire Pump / Lift)" oninput="calculateGenSizing()">
    <div class="gm-val-wrap">
      <input type="number" class="gm-val" min="0" step="any" value="${p.val}" placeholder="Power" oninput="calculateGenSizing()">
      <select class="gm-unit" onchange="calculateGenSizing()">
        <option value="kw" ${p.unit === 'kw' ? 'selected' : ''}>kW</option>
        <option value="hp" ${p.unit === 'hp' ? 'selected' : ''}>HP</option>
      </select>
    </div>
    <select class="gm-starter" onchange="calculateGenSizing()">
      <option value="dol" ${p.starter === 'dol' ? 'selected' : ''}>DOL (6×)</option>
      <option value="star_delta" ${p.starter === 'star_delta' ? 'selected' : ''}>Star-Delta (2.2×)</option>
      <option value="soft_start" ${p.starter === 'soft_start' ? 'selected' : ''}>Soft Starter (3×)</option>
      <option value="vfd" ${p.starter === 'vfd' ? 'selected' : ''}>VFD (1.2×)</option>
    </select>
    <select class="gm-seq" onchange="calculateGenSizing()">
      <option value="1" ${p.seq === '1' ? 'selected' : ''}>Step 1</option>
      <option value="2" ${p.seq === '2' ? 'selected' : ''}>Step 2</option>
      <option value="3" ${p.seq === '3' ? 'selected' : ''}>Step 3</option>
      <option value="0" ${p.seq === '0' ? 'selected' : ''}>Base (Simul.)</option>
    </select>
    <button type="button" class="remove-load gm-del" onclick="removeGenMotorRow(this)" title="Remove Motor">×</button>
  `;
  list.appendChild(row);
  calculateGenSizing();
}

function removeGenMotorRow(btn) {
  const row = btn.closest('.gen-motor-row');
  const list = document.getElementById('genMotorRows');
  if (!row || !list) return;
  if (list.children.length > 1) {
    row.remove();
  } else {
    row.querySelector('.gm-name').value = '';
    row.querySelector('.gm-val').value = '0';
  }
  calculateGenSizing();
}

function getBnbcGenRoomArea(genKw) {
  if (genKw <= 25) return '20 m²';
  if (genKw <= 48) return '24 m²';
  if (genKw <= 100) return '30 m²';
  if (genKw <= 150) return '36 m²';
  if (genKw <= 300) return '48 m²';
  if (genKw <= 500) return '56 m²';
  return '65 m²+ (Scaled per BNBC)';
}

function computeGenSizing(params) {
  const { phase, voltage, baseConnKw, diversity, basePf, targetLoadPct, maxDipPct, motors } = params;

  if (!Number.isFinite(voltage) || voltage <= 0) return { error: 'Supply Voltage must be greater than 0.' };
  if (!Number.isFinite(baseConnKw) || baseConnKw < 0) return { error: 'Connected Base Load (kW) must be 0 or greater.' };
  if (!Number.isFinite(diversity) || diversity <= 0 || diversity > 1) return { error: 'Demand / Diversity Factor must be between 0.01 and 1.00.' };
  if (!Number.isFinite(basePf) || basePf <= 0 || basePf > 1) return { error: 'Base Power Factor must be between 0.01 and 1.00.' };
  if (!Number.isFinite(targetLoadPct) || targetLoadPct < 30 || targetLoadPct > 100) return { error: 'Target Generator Loading (%) must be between 30% and 100%.' };
  if (!Number.isFinite(maxDipPct) || maxDipPct < 5 || maxDipPct > 35) return { error: 'Max Allowable Voltage Dip (%) must be between 5% and 35%.' };

  // 1. Base Demand (Non-motor / General Connected Load)
  const baseDemandKw = baseConnKw * diversity;
  const baseDemandKva = baseDemandKw / basePf;
  const baseDemandKvar = Math.sqrt(Math.max(0, baseDemandKva * baseDemandKva - baseDemandKw * baseDemandKw));

  // 2. Motor Processing (Assume standard motor eff = 0.90, running PF = 0.85)
  const MOTOR_EFF = 0.90;
  const MOTOR_PF = 0.85;
  const MOTOR_SIN = Math.sqrt(1 - MOTOR_PF * MOTOR_PF);
  const XD_PRIME = 0.25; // Typical industrial brushless alternator transient reactance (pu)
  const dipFrac = maxDipPct / 100;

  const parsedMotors = [];
  for (let i = 0; i < (motors || []).length; i++) {
    const m = motors[i];
    const val = Number(m.val);
    if (!Number.isFinite(val) || val < 0) return { error: 'Motor power values cannot be negative.' };
    if (val === 0) continue;

    const mechKw = m.unit === 'hp' ? val * 0.7457 : val;
    const runKw = mechKw / MOTOR_EFF;
    const runKva = runKw / MOTOR_PF;
    const runKvar = runKva * MOTOR_SIN;

    const st = GEN_STARTER_FACTORS[m.starter] || GEN_STARTER_FACTORS.dol;
    const startKva = runKva * st.mult;
    const startKw = Math.max(runKw, startKva * st.startPf);
    const startKvar = Math.sqrt(Math.max(0, startKva * startKva - startKw * startKw));

    parsedMotors.push({
      label: (m.name && m.name.trim()) ? m.name.trim() : `Motor #${i + 1}`,
      rawLabel: `${val} ${m.unit === 'hp' ? 'HP' : 'kW'}`,
      starterKey: m.starter,
      starterLabel: st.label,
      seq: String(m.seq ?? '1'),
      mechKw,
      runKw,
      runKva,
      runKvar,
      startKva,
      startKw,
      startKvar
    });
  }

  // 3. Steady-State Totals (Base Demand + All Running Motors)
  let totalMotorRunKw = 0;
  let totalMotorRunKvar = 0;
  parsedMotors.forEach(m => {
    totalMotorRunKw += m.runKw;
    totalMotorRunKvar += m.runKvar;
  });

  const steadyKw = baseDemandKw + totalMotorRunKw;
  const steadyKvar = baseDemandKvar + totalMotorRunKvar;
  const steadyKva = Math.sqrt(steadyKw * steadyKw + steadyKvar * steadyKvar);
  const steadyPf = steadyKva > 0 ? (steadyKw / steadyKva) : basePf;

  if (steadyKva <= 0 && parsedMotors.length === 0) {
    return { error: 'Enter at least one Base Connected Load or Motor Load greater than 0.' };
  }

  const reqGenSteadyKva = steadyKva / (targetLoadPct / 100);
  const reqGenSteadyKwKva = steadyKw / 0.80; // Alternator engine rating @ 0.80 PF

  // 4. Step-by-Step Starting Sequence Analysis
  // Group '0' starts at Step 1 simultaneously with Step 1 motors (or on its own if no Step 1)
  const seqOrder = ['1', '2', '3'];
  const simMotors = parsedMotors.filter(m => m.seq === '0');
  const stepResults = [];

  let accumRunKw = baseDemandKw;
  let accumRunKvar = baseDemandKvar;

  // If there are simultaneous ('0') motors AND no Step 1 motors, treat '0' as Step 1 startup
  const hasStep1 = parsedMotors.some(m => m.seq === '1');
  if (simMotors.length > 0 && !hasStep1) {
    const startKvaSum = simMotors.reduce((s, m) => s + m.startKva, 0);
    const startKwSum = simMotors.reduce((s, m) => s + m.startKw, 0);
    const startKvarSum = simMotors.reduce((s, m) => s + m.startKvar, 0);
    const peakKw = accumRunKw + startKwSum;
    const peakKvar = accumRunKvar + startKvarSum;
    const peakKva = Math.sqrt(peakKw * peakKw + peakKvar * peakKvar);
    const dipReqKva = startKvaSum * XD_PRIME * ((1 - dipFrac) / dipFrac);
    const stepReqKva = Math.max(dipReqKva, peakKva / 1.35, peakKw / 0.80);

    stepResults.push({
      stepName: 'Startup (Simultaneous)',
      startingDesc: simMotors.map(m => `${m.label} [${m.starterLabel}]`).join(' + '),
      preRunKva: Math.sqrt(accumRunKw * accumRunKw + accumRunKvar * accumRunKvar),
      startKva: startKvaSum,
      peakKva,
      peakKw,
      dipReqKva,
      stepReqKva
    });

    simMotors.forEach(m => { accumRunKw += m.runKw; accumRunKvar += m.runKvar; });
  }

  seqOrder.forEach(seqKey => {
    const group = parsedMotors.filter(m => m.seq === seqKey);
    const startingGroup = (seqKey === '1' && hasStep1 && simMotors.length > 0)
      ? [...simMotors, ...group]
      : group;

    if (startingGroup.length === 0) return;

    const startKvaSum = startingGroup.reduce((s, m) => s + m.startKva, 0);
    const startKwSum = startingGroup.reduce((s, m) => s + m.startKw, 0);
    const startKvarSum = startingGroup.reduce((s, m) => s + m.startKvar, 0);

    const preRunKva = Math.sqrt(accumRunKw * accumRunKw + accumRunKvar * accumRunKvar);
    const peakKw = accumRunKw + startKwSum;
    const peakKvar = accumRunKvar + startKvarSum;
    const peakKva = Math.sqrt(peakKw * peakKw + peakKvar * peakKvar);

    // Voltage dip sizing formula: S_gen >= S_LR * X'd * (1 - dV) / dV
    const dipReqKva = startKvaSum * XD_PRIME * ((1 - dipFrac) / dipFrac);
    // Alternator 135% momentary overload & engine 0.80 PF mechanical kW peak check
    const stepReqKva = Math.max(dipReqKva, peakKva / 1.35, peakKw / 0.80);

    stepResults.push({
      stepName: `Step ${seqKey}`,
      startingDesc: startingGroup.map(m => `${m.label} (${m.rawLabel}, ${m.starterLabel})`).join(' + '),
      preRunKva,
      startKva: startKvaSum,
      peakKva,
      peakKw,
      dipReqKva,
      stepReqKva
    });

    startingGroup.forEach(m => {
      accumRunKw += m.runKw;
      accumRunKvar += m.runKvar;
    });
  });

  let maxStepReqKva = 0;
  let maxStartSurgeKva = 0;
  let maxPeakStepKva = steadyKva;
  let governingStep = null;

  stepResults.forEach(sr => {
    if (sr.startKva > maxStartSurgeKva) maxStartSurgeKva = sr.startKva;
    if (sr.peakKva > maxPeakStepKva) maxPeakStepKva = sr.peakKva;
    if (sr.stepReqKva > maxStepReqKva) {
      maxStepReqKva = sr.stepReqKva;
      governingStep = sr;
    }
  });

  const requiredGenKva = Math.max(reqGenSteadyKva, reqGenSteadyKwKva, maxStepReqKva);

  let governingFactor = `Steady-State Load (${targetLoadPct}% target)`;
  if (maxStepReqKva > Math.max(reqGenSteadyKva, reqGenSteadyKwKva) && governingStep) {
    governingFactor = governingStep.dipReqKva >= Math.max(governingStep.peakKva / 1.35, governingStep.peakKw / 0.80)
      ? `Motor Starting Voltage Dip (≤${maxDipPct}% at ${governingStep.stepName})`
      : `Peak Starting kVA/kW Step (${governingStep.stepName})`;
  } else if (reqGenSteadyKwKva > reqGenSteadyKva) {
    governingFactor = 'Prime Mover Engine kW Rating (0.80 PF)';
  }

  const stdList = phase === '1' ? GEN_STD_RATINGS_1PH : GEN_STD_RATINGS_3PH;
  const recGenKva = stdList.find(g => g >= requiredGenKva) || Math.ceil(requiredGenKva);
  const recGenKw = recGenKva * 0.80;

  const phFactor = phase === '1' ? 1 : Math.sqrt(3);
  const recGenFlc = (recGenKva * 1000) / (phFactor * voltage);
  const steadyLoadPct = (steadyKva / recGenKva) * 100;
  const kwLoadPct = (steadyKw / recGenKw) * 100;

  // Actual voltage dip on recommended generator during worst starting step
  const worstStartKva = governingStep ? governingStep.startKva : 0;
  const estDipPct = worstStartKva > 0
    ? ((worstStartKva * XD_PRIME) / (recGenKva + worstStartKva * XD_PRIME)) * 100
    : 0;

  // RSC Sec 10.8.7 & BNBC Table 8.1.24 compliance specs
  const STD_BREAKERS = [16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3200, 4000];
  const mainCb = STD_BREAKERS.find(b => b >= recGenFlc) || Math.ceil(recGenFlc);
  const atsRating = STD_BREAKERS.find(b => b >= mainCb * 1.25) || Math.ceil(mainCb * 1.25);
  const minRoomArea = getBnbcGenRoomArea(recGenKw);

  return {
    phase,
    voltage,
    baseConnKw,
    diversity,
    baseDemandKw,
    baseDemandKva,
    parsedMotors,
    steadyKw,
    steadyKvar,
    steadyKva,
    steadyPf,
    reqGenSteadyKva,
    stepResults,
    maxStartSurgeKva,
    maxPeakStepKva,
    maxStepReqKva,
    requiredGenKva,
    governingFactor,
    recGenKva,
    recGenKw,
    recGenFlc,
    steadyLoadPct,
    kwLoadPct,
    estDipPct,
    mainCb,
    atsRating,
    minRoomArea,
    targetLoadPct,
    maxDipPct
  };
}

function calculateGenSizing() {
  const recEl = document.getElementById('genRecRating');
  const recSubEl = document.getElementById('genRecSub');
  const reqKvaEl = document.getElementById('genReqKva');
  const steadyEl = document.getElementById('genSteadyVal');
  const steadySubEl = document.getElementById('genSteadySub');
  const startEl = document.getElementById('genStartVal');
  const startSubEl = document.getElementById('genStartSub');
  const loadPctEl = document.getElementById('genLoadPct');
  const loadPctSubEl = document.getElementById('genLoadPctSub');
  const bnbcEl = document.getElementById('genBnbcSpec');
  const bnbcSubEl = document.getElementById('genBnbcSub');
  const stepBody = document.getElementById('genStepTableBody');
  const stepWrap = document.getElementById('genStepTableWrap');
  const warnEl = document.getElementById('genWarnBox');
  const formulaEl = document.getElementById('genFormulaDetails');
  if (!recEl) return;

  const motorRows = Array.from(document.querySelectorAll('#genMotorRows .gen-motor-row')).map(row => ({
    name: row.querySelector('.gm-name')?.value || '',
    val: row.querySelector('.gm-val')?.value || 0,
    unit: row.querySelector('.gm-unit')?.value || 'kw',
    starter: row.querySelector('.gm-starter')?.value || 'dol',
    seq: row.querySelector('.gm-seq')?.value || '1'
  }));

  const params = {
    phase: document.getElementById('genPhase')?.value || '3',
    voltage: Number(document.getElementById('genVoltage')?.value),
    baseConnKw: Number(document.getElementById('genBaseKw')?.value),
    diversity: Number(document.getElementById('genDiversity')?.value),
    basePf: Number(document.getElementById('genBasePf')?.value),
    targetLoadPct: Number(document.getElementById('genTargetPct')?.value),
    maxDipPct: Number(document.getElementById('genMaxDip')?.value),
    motors: motorRows
  };

  const res = computeGenSizing(params);

  if (res.error) {
    recEl.textContent = '— kVA';
    recSubEl.textContent = res.error;
    if (warnEl) {
      warnEl.style.display = 'block';
      warnEl.textContent = `⚠️ ${res.error}`;
    }
    if (stepWrap) stepWrap.classList.add('hidden');
    return;
  }

  recEl.textContent = `${res.recGenKva} kVA (${res.recGenKw.toFixed(0)} kW)`;
  recSubEl.textContent = `Governing Criterion: ${res.governingFactor}`;
  reqKvaEl.textContent = `Minimum Required: ${res.requiredGenKva.toFixed(1)} kVA  •  Rated Output: ${res.recGenFlc.toFixed(0)} A @ ${res.voltage} V (${res.phase}-Ph)`;

  steadyEl.textContent = `${res.steadyKva.toFixed(1)} kVA (${res.steadyKw.toFixed(1)} kW)`;
  steadySubEl.textContent = `Base Demand ${res.baseDemandKw.toFixed(1)} kW + Motors @ Combined PF ${res.steadyPf.toFixed(2)}`;

  if (res.parsedMotors.length > 0) {
    startEl.textContent = `${res.maxStartSurgeKva.toFixed(1)} kVA Surge`;
    startSubEl.textContent = `Peak Step: ${res.maxPeakStepKva.toFixed(1)} kVA | Est. Dip: ${res.estDipPct.toFixed(1)}% (Limit ≤${res.maxDipPct}%)`;
  } else {
    startEl.textContent = 'No Motor Surge';
    startSubEl.textContent = 'Pure base / resistive-inductive load';
  }

  loadPctEl.textContent = `${res.steadyLoadPct.toFixed(1)}% kVA (${res.kwLoadPct.toFixed(1)}% kW)`;
  loadPctSubEl.textContent = res.steadyLoadPct <= res.targetLoadPct
    ? `✓ Within ${res.targetLoadPct}% continuous target`
    : `⚠️ Above ${res.targetLoadPct}% target due to motor step margin`;

  bnbcEl.textContent = `Room ≥ ${res.minRoomArea} | ATS ≥ ${res.atsRating} A`;
  bnbcSubEl.textContent = `BNBC Table 8.1.24 & RSC Sec 10.8.7 (1.25× Main CB ${res.mainCb} A)`;

  if (stepWrap && stepBody) {
    if (res.stepResults.length > 0) {
      stepWrap.classList.remove('hidden');
      stepBody.innerHTML = res.stepResults.map(sr => `
        <tr>
          <td><strong>${sr.stepName}</strong></td>
          <td style="text-align:left;">${sr.startingDesc}</td>
          <td>${sr.preRunKva.toFixed(1)}</td>
          <td style="color:#d97706; font-weight:700;">${sr.startKva.toFixed(1)}</td>
          <td style="font-weight:700;">${sr.peakKva.toFixed(1)}</td>
          <td style="color:#2563eb; font-weight:800;">${sr.stepReqKva.toFixed(1)} kVA</td>
        </tr>
      `).join('');
    } else {
      stepWrap.classList.add('hidden');
    }
  }

  if (warnEl) {
    if (res.parsedMotors.some(m => m.starterKey === 'dol' && m.mechKw >= 11)) {
      warnEl.style.display = 'block';
      warnEl.innerHTML = `💡 <strong>Engineering Optimization:</strong> You have a ≥11 kW motor on <strong>DOL</strong> starting. Switching to <strong>Star-Delta</strong> or <strong>Soft-Starter / VFD</strong> significantly cuts starting surge kVA and can allow a smaller generator!`;
    } else if (res.steadyLoadPct < 30 && res.parsedMotors.length > 0) {
      warnEl.style.display = 'block';
      warnEl.innerHTML = `ℹ️ <strong>Wet-Stacking Advisory:</strong> Generator steady-state running load is low (${res.steadyLoadPct.toFixed(1)}%) because motor starting dip governed sizing. Consider <strong>VFD/Soft-Starter</strong> or <strong>Stepped Starting</strong> to avoid diesel engine wet-stacking (<30% continuous load).`;
    } else {
      warnEl.style.display = 'none';
    }
  }

  if (formulaEl) {
    formulaEl.innerHTML = `
      <div class="formula-line">
        <strong>1. Steady-State Running Load vs Motor Starting Load:</strong><br>
        • Base Demand = ${res.baseConnKw} kW × ${res.diversity} Diversity = <strong>${res.baseDemandKw.toFixed(2)} kW</strong> (${res.baseDemandKva.toFixed(2)} kVA @ PF ${res.basePf})<br>
        • Total Steady-State (Base + All Motors Running) = <strong>${res.steadyKw.toFixed(2)} kW | ${res.steadyKva.toFixed(2)} kVA</strong> (Required @ ${res.targetLoadPct}% Target = <strong>${res.reqGenSteadyKva.toFixed(1)} kVA</strong>)<br>
        • Worst-Case Motor Starting Transient Requirement = <strong>${res.maxStepReqKva.toFixed(1)} kVA</strong> (Voltage Dip S_gen ≥ S_LR × X'd × (1−ΔV)/ΔV, X'd = 0.25 pu)
      </div>
      <div class="formula-line">
        <strong>2. BNBC 2020 &amp; RSC V1.0 Mandatory Generator Compliance Rules:</strong><br>
        • <strong>Room Area (BNBC 2020 Table 8.1.24 / RSC Table 8.2.9):</strong> Minimum <strong>${res.minRoomArea}</strong> for ${res.recGenKw.toFixed(0)} kW unit.<br>
        • <strong>Fire Separation &amp; Fuel (RSC Sec 3.4.2.1.3):</strong> Min <strong>2-hour fire-rated</strong> room (or ≥ 3 m exterior), indoor fuel tank <strong>≤ 2,500 L (660 gal)</strong>, exhaust per <strong>NFPA 37</strong> with non-flammable blanket (RSC Sec 10.8.4).<br>
        • <strong>Earthing &amp; Clearances (RSC Sec 10.8.2 &amp; 10.8.5):</strong> <strong>2 separate frame earth connections</strong> mandatory; <strong>≥ 1.07 m (3 ft 6 in)</strong> working clearance around unit.<br>
        • <strong>Changeover / ATS &amp; Lifts (RSC Sec 10.8.7 &amp; 10.8.3):</strong> Interlocked changeover ≥ <strong>1.25× Main CB (${res.atsRating} A)</strong>; Lift auto-transfer within <strong>≤ 60 seconds</strong>.<br>
        • <strong>High-Rise (&gt;20 m, RSC Sec 3.6.5):</strong> Min <strong>60-minute</strong> fuel reserve for Exit Signs, Fire Alarm, Fire Pump, Smoke Control &amp; Fire Lifts (NFPA 110).
      </div>
      <div class="formula-line">
        <strong>3. Assumptions &amp; Limitations:</strong><br>
        Assumes motor η = 90%, running PF = 0.85, alternator transient reactance X'd = 0.25 pu, and standard 0.80 PF prime/standby alternator rating. Always confirm exact Locked-Rotor kVA (Code Letter) and alternator decrement curve from OEM datasheet.
      </div>
    `;
  }
}

function resetGenSizing() {
  const phase = document.getElementById('genPhase');
  if (phase) phase.value = '3';
  const volt = document.getElementById('genVoltage');
  if (volt) volt.value = 400;
  const base = document.getElementById('genBaseKw');
  if (base) base.value = 40;
  const div = document.getElementById('genDiversity');
  if (div) div.value = '0.80';
  const pf = document.getElementById('genBasePf');
  if (pf) pf.value = 0.85;
  const tgt = document.getElementById('genTargetPct');
  if (tgt) tgt.value = 80;
  const dip = document.getElementById('genMaxDip');
  if (dip) dip.value = 15;

  const list = document.getElementById('genMotorRows');
  if (list) {
    list.innerHTML = '';
    addGenMotorRow({ name: 'Fire / Water Pump', val: 15, unit: 'kw', starter: 'dol', seq: '1' });
  }
}

window.verifyGenSizingTestCases = function () {
  const tc1 = computeGenSizing({
    phase: '3', voltage: 400, baseConnKw: 40, diversity: 0.80, basePf: 0.85, targetLoadPct: 80, maxDipPct: 15,
    motors: [{ name: 'Pump', val: 15, unit: 'kw', starter: 'dol', seq: '1' }]
  });
  const tc2 = computeGenSizing({
    phase: '3', voltage: 400, baseConnKw: 40, diversity: 0.80, basePf: 0.85, targetLoadPct: 80, maxDipPct: 15,
    motors: [{ name: 'Pump', val: 15, unit: 'kw', starter: 'vfd', seq: '1' }]
  });
  const tc3 = computeGenSizing({
    phase: '3', voltage: 400, baseConnKw: 50, diversity: 0.70, basePf: 0.85, targetLoadPct: 80, maxDipPct: 15,
    motors: [
      { name: 'Chiller', val: 22, unit: 'kw', starter: 'star_delta', seq: '1' },
      { name: 'AHU', val: 15, unit: 'kw', starter: 'star_delta', seq: '2' }
    ]
  });
  const tc4 = computeGenSizing({
    phase: '3', voltage: 400, baseConnKw: 0, diversity: 0.8, basePf: 0.85, targetLoadPct: 80, maxDipPct: 15, motors: []
  });

  const report = [
    {
      name: 'TC-1 40kW Base + 15kW DOL',
      steadyKva: Number(tc1.steadyKva.toFixed(1)),
      reqKva: Number(tc1.requiredGenKva.toFixed(1)),
      recGen: `${tc1.recGenKva} kVA`,
      pass: tc1.recGenKva === 200 && tc1.governingFactor.includes('Voltage Dip')
    },
    {
      name: 'TC-2 Same Load with VFD',
      steadyKva: Number(tc2.steadyKva.toFixed(1)),
      reqKva: Number(tc2.requiredGenKva.toFixed(1)),
      recGen: `${tc2.recGenKva} kVA`,
      pass: tc2.recGenKva === 80 && tc2.governingFactor.includes('Steady-State')
    },
    {
      name: 'TC-3 Sequenced Step 1 & Step 2',
      steadyKva: Number(tc3.steadyKva.toFixed(1)),
      recGen: `${tc3.recGenKva} kVA`,
      roomArea: tc3.minRoomArea,
      pass: tc3.recGenKva === 125 && tc3.minRoomArea === '30 m²'
    },
    {
      name: 'TC-4 Zero Load Guard',
      error: tc4.error,
      pass: Boolean(tc4.error)
    }
  ];
  console.table(report);
  return report;
};
/* =========================================================
   Module 04: Lighting / Lux Calculator (Lumen Method)
   Standards: BNBC 2020 Pt VIII Sec 1.2.3 (Tables 8.1.5–8.1.14) • RSC Sec 10.12 & 10.15
========================================================= */

const LUX_SPACE_PRESETS = {
  custom:        { lux: null, uf: null, mf: null, note: 'Custom illumination target' },
  res_living:    { lux: 200,  uf: 0.65, mf: 0.80, note: 'BNBC 2020 Table 8.1.5 (Residential Living / Drawing: 150–200 Lux)' },
  res_bedroom:   { lux: 150,  uf: 0.65, mf: 0.80, note: 'BNBC 2020 Table 8.1.5 (Bedroom General: 150 Lux)' },
  res_kitchen:   { lux: 250,  uf: 0.65, mf: 0.75, note: 'BNBC 2020 Table 8.1.5 (Kitchen / Study Counter: 200–300 Lux)' },
  office_gen:    { lux: 350,  uf: 0.68, mf: 0.80, note: 'BNBC 2020 Table 8.1.6 (General Office / Desk: 300–500 Lux)' },
  rmg_sewing:    { lux: 500,  uf: 0.65, mf: 0.75, note: 'BNBC 2020 / Industrial RMG (Sewing & Fine Inspection: 500–750 Lux)' },
  ind_general:   { lux: 150,  uf: 0.60, mf: 0.70, note: 'BNBC 2020 Table 8.1.10 & RSC Boiler Rule (Min 150 Lux)' },
  warehouse:     { lux: 100,  uf: 0.58, mf: 0.70, note: 'BNBC 2020 Storage / Warehouse (100–150 Lux; RSC 10.15 Enclosures)' },
  corridor:      { lux: 100,  uf: 0.55, mf: 0.80, note: 'BNBC Corridor (100 Lux normal; RSC 10.12.2 ≥10 Lux Emergency)' }
};

const LUX_FIXTURE_PRESETS = {
  custom:   { lm: null, w: null },
  led_18w:  { lm: 1800,  w: 18 },
  led_20w:  { lm: 2200,  w: 20 },
  led_36w:  { lm: 3600,  w: 36 },
  led_45w:  { lm: 4500,  w: 45 },
  hb_50w:   { lm: 6500,  w: 50 },
  hb_100w:  { lm: 13000, w: 100 },
  hb_150w:  { lm: 19500, w: 150 }
};

function showLuxCalculator() {
  if (typeof hideAllPages === 'function') hideAllPages();
  const page = document.getElementById('luxPage');
  if (page) page.classList.add('on');
  calculateLux();
  history.pushState({ page: 'lux' }, '', '#lighting-lux');
}

function onLuxSpacePresetChange() {
  const key = document.getElementById('luxSpacePreset')?.value || 'custom';
  const preset = LUX_SPACE_PRESETS[key];
  if (!preset || key === 'custom') {
    calculateLux();
    return;
  }
  if (preset.lux !== null && document.getElementById('luxTarget')) {
    document.getElementById('luxTarget').value = preset.lux;
  }
  if (preset.uf !== null && document.getElementById('luxUf')) {
    document.getElementById('luxUf').value = preset.uf;
  }
  if (preset.mf !== null && document.getElementById('luxMf')) {
    document.getElementById('luxMf').value = preset.mf;
  }
  calculateLux();
}

function onLuxFixturePresetChange() {
  const key = document.getElementById('luxFixturePreset')?.value || 'custom';
  const preset = LUX_FIXTURE_PRESETS[key];
  if (!preset || key === 'custom') {
    calculateLux();
    return;
  }
  if (preset.lm !== null && document.getElementById('luxLumens')) {
    document.getElementById('luxLumens').value = preset.lm;
  }
  if (preset.w !== null && document.getElementById('luxWatts')) {
    document.getElementById('luxWatts').value = preset.w;
  }
  calculateLux();
}

function suggestLightingGrid(nReq, lengthM, widthM) {
  if (nReq <= 1) return { rows: 1, cols: 1, totalGrid: 1 };
  const targetRatio = lengthM / widthM; // cols / rows should approximate length / width

  let best = { rows: 1, cols: nReq, totalGrid: nReq, score: Infinity };
  const maxDim = Math.min(nReq + 2, 40);

  for (let rows = 1; rows <= maxDim; rows++) {
    const cols = Math.ceil(nReq / rows);
    const total = rows * cols;
    const overshoot = total - nReq;
    if (overshoot > Math.max(2, Math.floor(nReq * 0.2))) continue;

    const gridRatio = cols / rows;
    const ratioPenalty = Math.abs(Math.log(gridRatio / targetRatio));
    const score = (overshoot * 0.55) + (ratioPenalty * 2.5);

    if (score < best.score) {
      best = { rows, cols, totalGrid: total, score };
    }
  }
  return best;
}

function computeLux(params) {
  const { length, width, unit, targetLux, lumens, watts, uf, mf } = params;

  if (!Number.isFinite(length) || length <= 0) return { error: 'Room Length must be greater than 0.' };
  if (!Number.isFinite(width) || width <= 0) return { error: 'Room Width must be greater than 0.' };
  if (!Number.isFinite(targetLux) || targetLux <= 0) return { error: 'Required Lux Level must be greater than 0.' };
  if (!Number.isFinite(lumens) || lumens <= 0) return { error: 'Luminaire Lumen Output must be greater than 0.' };
  if (!Number.isFinite(watts) || watts < 0) return { error: 'Luminaire Wattage cannot be negative.' };
  if (!Number.isFinite(uf) || uf <= 0 || uf > 1) return { error: 'Utilization Factor (UF) must be between 0.01 and 1.00.' };
  if (!Number.isFinite(mf) || mf <= 0 || mf > 1) return { error: 'Maintenance Factor (MF) must be between 0.01 and 1.00.' };

  const FT_TO_M = 0.3048;
  const lengthM = unit === 'ft' ? length * FT_TO_M : length;
  const widthM = unit === 'ft' ? width * FT_TO_M : width;
  const areaM2 = lengthM * widthM;
  const areaFt2 = areaM2 / (FT_TO_M * FT_TO_M);

  // BNBC 2020 Sec 1.2.3.1 Lumen Method: N = (E * A) / (Phi * UF * MF)
  const effectiveLumens = lumens * uf * mf;
  const totalLumensRequired = targetLux * areaM2;
  const exactCount = totalLumensRequired / effectiveLumens;
  const requiredCount = Math.max(1, Math.ceil(exactCount));

  const grid = suggestLightingGrid(requiredCount, lengthM, widthM);
  const achievedLuxExact = (requiredCount * effectiveLumens) / areaM2;
  const achievedLuxGrid = (grid.totalGrid * effectiveLumens) / areaM2;

  const spacingAlongLength = lengthM / grid.cols;
  const spacingAlongWidth = widthM / grid.rows;
  const wallOffsetLength = spacingAlongLength / 2;
  const wallOffsetWidth = spacingAlongWidth / 2;

  const totalWattsReq = requiredCount * watts;
  const totalWattsGrid = grid.totalGrid * watts;
  const lpdWm2 = areaM2 > 0 ? (totalWattsReq / areaM2) : 0;

  return {
    lengthM,
    widthM,
    areaM2,
    areaFt2,
    targetLux,
    lumens,
    watts,
    uf,
    mf,
    effectiveLumens,
    totalLumensRequired,
    exactCount,
    requiredCount,
    grid,
    achievedLuxExact,
    achievedLuxGrid,
    spacingAlongLength,
    spacingAlongWidth,
    wallOffsetLength,
    wallOffsetWidth,
    totalWattsReq,
    totalWattsGrid,
    lpdWm2
  };
}

function calculateLux() {
  const countEl = document.getElementById('luxCountOut');
  const countSubEl = document.getElementById('luxCountSub');
  const exactEl = document.getElementById('luxExactOut');
  const areaEl = document.getElementById('luxAreaOut');
  const areaSubEl = document.getElementById('luxAreaSub');
  const gridEl = document.getElementById('luxGridOut');
  const gridSubEl = document.getElementById('luxGridSub');
  const achEl = document.getElementById('luxAchievedOut');
  const achSubEl = document.getElementById('luxAchievedSub');
  const pwrEl = document.getElementById('luxPowerOut');
  const pwrSubEl = document.getElementById('luxPowerSub');
  const formulaEl = document.getElementById('luxFormulaDetails');
  if (!countEl) return;

  const params = {
    length: Number(document.getElementById('luxLength')?.value),
    width: Number(document.getElementById('luxWidth')?.value),
    unit: document.getElementById('luxDimUnit')?.value || 'm',
    targetLux: Number(document.getElementById('luxTarget')?.value),
    lumens: Number(document.getElementById('luxLumens')?.value),
    watts: Number(document.getElementById('luxWatts')?.value) || 0,
    uf: Number(document.getElementById('luxUf')?.value),
    mf: Number(document.getElementById('luxMf')?.value)
  };

  const res = computeLux(params);
  if (res.error) {
    countEl.textContent = '—';
    countSubEl.textContent = res.error;
    exactEl.textContent = '—';
    return;
  }

  countEl.textContent = `${res.requiredCount} Luminaires`;
  countSubEl.textContent = `Exact Calculated: ${res.exactCount.toFixed(2)} fixtures (for ${res.targetLux} Lux)`;
  exactEl.textContent = `Symmetric Grid Option: ${res.grid.rows} Rows × ${res.grid.cols} Cols = ${res.grid.totalGrid} fixtures`;

  areaEl.textContent = `${res.areaM2.toFixed(2)} m²`;
  areaSubEl.textContent = `${res.areaFt2.toFixed(1)} sq ft (${res.lengthM.toFixed(2)} m × ${res.widthM.toFixed(2)} m)`;

  gridEl.textContent = `${res.grid.rows} × ${res.grid.cols} Layout`;
  gridSubEl.textContent = `Spacing: ${res.spacingAlongLength.toFixed(2)}m (L) × ${res.spacingAlongWidth.toFixed(2)}m (W) | Wall offset: ${res.wallOffsetLength.toFixed(2)}m / ${res.wallOffsetWidth.toFixed(2)}m`;

  achEl.textContent = `${Math.round(res.achievedLuxExact)} Lux (${Math.round(res.achievedLuxGrid)} Lux Grid)`;
  achSubEl.textContent = `Effective/fixture: ${res.effectiveLumens.toFixed(0)} lm (UF ${res.uf} × MF ${res.mf})`;

  pwrEl.textContent = res.watts > 0 ? `${res.totalWattsReq} W (${(res.totalWattsReq / 1000).toFixed(2)} kW)` : '— W';
  pwrSubEl.textContent = res.watts > 0
    ? `LPD: ${res.lpdWm2.toFixed(1)} W/m² (Grid total: ${res.totalWattsGrid} W)`
    : 'Enter fixture wattage to view load';

  const presetKey = document.getElementById('luxSpacePreset')?.value || 'custom';
  const presetNote = LUX_SPACE_PRESETS[presetKey]?.note || 'Custom Lux Level';

  if (formulaEl) {
    formulaEl.innerHTML = `
      <div class="formula-line">
        <strong>1. Lumen Method Formula (BNBC 2020 Part VIII, Sec 1.2.3.1):</strong><br>
        N = (E × A) / (Φ × UF × MF) = (${res.targetLux} × ${res.areaM2.toFixed(2)}) / (${res.lumens} × ${res.uf} × ${res.mf})<br>
        N = ${res.totalLumensRequired.toFixed(0)} / ${res.effectiveLumens.toFixed(0)} = <strong>${res.exactCount.toFixed(2)} → ${res.requiredCount} Luminaires</strong>
      </div>
      <div class="formula-line">
        <strong>2. BNBC 2020 &amp; RSC Design Standards:</strong><br>
        • <strong>Target Basis:</strong> ${presetNote}.<br>
        • <strong>Surface Reflectances (BNBC Sec 1.2.3.2 &amp; Table 8.1.4):</strong> Default ceiling/wall/working-plane triplet 0.7 / 0.5 / 0.3 (Offices) or 0.7 / 0.5 / 0.1 (Other premises).<br>
        • <strong>Daylight Supplement (BNBC Sec 1.2.5):</strong> Supplementary artificial lighting required when daylight falls below 150 Lux on working plane.<br>
        • <strong>RSC Warehouse &amp; Egress Rules (Sec 10.12 &amp; 10.15):</strong> Corridors/stairs ≥ 10 Lux emergency, aisles ≥ 2.5 Lux (30 min backup). Storage fixtures must be enclosed (≤165°C), physically guarded, with pendant stems &gt;300 mm laterally braced.
      </div>
      <div class="formula-line">
        <strong>3. Assumptions &amp; Limitations:</strong><br>
        Assumes uniform empty-room horizontal working plane illumination (typically 0.75–0.85 m height) and accurate Room Index matching UF. Tall racking, partitions, or dark machinery reduce actual lux—verify post-installation with a calibrated Lux Meter.
      </div>
    `;
  }
}

function resetLux() {
  if (document.getElementById('luxDimUnit')) document.getElementById('luxDimUnit').value = 'm';
  if (document.getElementById('luxLength')) document.getElementById('luxLength').value = 10;
  if (document.getElementById('luxWidth')) document.getElementById('luxWidth').value = 8;
  if (document.getElementById('luxSpacePreset')) document.getElementById('luxSpacePreset').value = 'office_gen';
  if (document.getElementById('luxTarget')) document.getElementById('luxTarget').value = 300;
  if (document.getElementById('luxFixturePreset')) document.getElementById('luxFixturePreset').value = 'led_36w';
  if (document.getElementById('luxLumens')) document.getElementById('luxLumens').value = 3600;
  if (document.getElementById('luxWatts')) document.getElementById('luxWatts').value = 36;
  if (document.getElementById('luxUf')) document.getElementById('luxUf').value = 0.65;
  if (document.getElementById('luxMf')) document.getElementById('luxMf').value = 0.80;
  calculateLux();
}

window.verifyLuxTestCases = function () {
  const tc1 = computeLux({ length: 10, width: 8, unit: 'm', targetLux: 300, lumens: 3600, watts: 36, uf: 0.65, mf: 0.80 });
  const tc2 = computeLux({ length: 40, width: 30, unit: 'ft', targetLux: 200, lumens: 6500, watts: 50, uf: 0.60, mf: 0.75 });
  const tc3 = computeLux({ length: 10, width: 8, unit: 'm', targetLux: 300, lumens: 0, watts: 36, uf: 0.65, mf: 0.80 });

  const report = [
    {
      name: 'TC-1 10x8m Office 300 Lux',
      areaM2: Number(tc1.areaM2.toFixed(1)),
      exact: Number(tc1.exactCount.toFixed(2)),
      required: tc1.requiredCount,
      grid: `${tc1.grid.rows}x${tc1.grid.cols}`,
      pass: tc1.requiredCount === 13 && Math.abs(tc1.exactCount - 12.82) < 0.02
    },
    {
      name: 'TC-2 40x30ft Factory 200 Lux',
      areaM2: Number(tc2.areaM2.toFixed(2)),
      required: tc2.requiredCount,
      grid: `${tc2.grid.rows}x${tc2.grid.cols}`,
      pass: tc2.requiredCount === 8 && tc2.grid.totalGrid === 8
    },
    {
      name: 'TC-3 Zero Lumens Guard',
      error: tc3.error,
      pass: Boolean(tc3.error)
    }
  ];
  console.table(report);
  return report;
};
/* =========================================================
   Module 05: Earthing Resistance & Conductor Sizing Calculator
   Standards: BS 7430:2011+A1 • IEEE 80/142 • BNBC 2020 Sec 1.3.15 & Table 8.1.26 • RSC Sec 10.10
========================================================= */

const EARTH_SOIL_PRESETS = {
  custom:   null,
  marshy:   25,
  alluvial: 50,
  loam:     100,
  clay_dry: 150,
  sand:     250,
  rocky:    500
};

const EARTH_TARGET_STANDARDS = {
  rsc_sub: { maxOhm: 1.0,  label: 'Substation / Factory RSC Limit (≤ 1.0 Ω, Sec 10.10.4 & 10.13.5)' },
  gen_eqp: { maxOhm: 1.0,  label: 'Equipment / Panel Earth Pit (≤ 1.0 Ω, RSC Sec 10.13.5)' },
  dom_tt:  { maxOhm: 5.0,  label: 'General Residential / Commercial Target (≤ 5.0 Ω)' },
  lps:     { maxOhm: 10.0, label: 'Lightning Protection System (≤ 10.0 Ω, RSC Sec 10.11.4 / IEC 62305)' }
};

function showEarthingCalculator() {
  if (typeof hideAllPages === 'function') hideAllPages();
  const page = document.getElementById('earthingPage');
  if (page) page.classList.add('on');
  onEarthTypeChange(false);
  calculateEarthing();
  history.pushState({ page: 'earthing' }, '', '#earthing');
}

function onEarthTypeChange(shouldCalc = true) {
  const type = document.getElementById('earthType')?.value || 'cu_rod';
  const lenLbl = document.getElementById('earthLenLabel');
  const diaLbl = document.getElementById('earthDiaLabel');
  const lenEl = document.getElementById('earthLen');
  const diaEl = document.getElementById('earthDia');

  if (type === 'plate') {
    if (lenLbl) lenLbl.textContent = 'Plate Height / Side (m)';
    if (diaLbl) diaLbl.textContent = 'Plate Width (mm)';
    if (shouldCalc && lenEl && Number(lenEl.value) > 2) lenEl.value = 0.6;
    if (shouldCalc && diaEl && Number(diaEl.value) < 200) diaEl.value = 600;
  } else if (type === 'gi_pipe') {
    if (lenLbl) lenLbl.textContent = 'Pipe Buried Length (m)';
    if (diaLbl) diaLbl.textContent = 'Pipe Outer Diameter (mm)';
    if (shouldCalc && lenEl && Number(lenEl.value) < 1.5) lenEl.value = 6.5;
    if (shouldCalc && diaEl && (Number(diaEl.value) < 25 || Number(diaEl.value) > 200)) diaEl.value = 50;
  } else {
    if (lenLbl) lenLbl.textContent = 'Rod Buried Length (m)';
    if (diaLbl) diaLbl.textContent = 'Rod Diameter (mm)';
    if (shouldCalc && lenEl && Number(lenEl.value) < 1.5) lenEl.value = 3.33;
    if (shouldCalc && diaEl && Number(diaEl.value) > 100) diaEl.value = 16;
  }

  if (shouldCalc) calculateEarthing();
}

function onEarthSoilPresetChange() {
  const key = document.getElementById('earthSoilPreset')?.value || 'custom';
  const rho = EARTH_SOIL_PRESETS[key];
  if (rho !== null && rho !== undefined && document.getElementById('earthRho')) {
    document.getElementById('earthRho').value = rho;
  }
  calculateEarthing();
}

function computeEarthing(params) {
  const { type, lengthM, diaMm, rho, qty, spacingM, targetKey, phaseCableMm2, faultKa, faultTimeS, condMat } = params;

  if (!Number.isFinite(lengthM) || lengthM <= 0) return { error: 'Electrode Length must be greater than 0.' };
  if (!Number.isFinite(diaMm) || diaMm <= 0) return { error: 'Electrode Diameter / Width must be greater than 0.' };
  if (!Number.isFinite(rho) || rho <= 0) return { error: 'Soil Resistivity (Ω·m) must be greater than 0.' };
  if (!Number.isFinite(qty) || qty < 1 || !Number.isInteger(qty)) return { error: 'Electrode Quantity must be a whole number ≥ 1.' };
  if (qty > 1 && (!Number.isFinite(spacingM) || spacingM <= 0)) return { error: 'Electrode Spacing (m) must be greater than 0 when using multiple electrodes.' };
  if (!Number.isFinite(phaseCableMm2) || phaseCableMm2 <= 0) return { error: 'Phase Cable Size (mm²) must be greater than 0.' };
  if (!Number.isFinite(faultKa) || faultKa < 0) return { error: 'Fault Current (kA) cannot be negative.' };
  if (!Number.isFinite(faultTimeS) || faultTimeS <= 0) return { error: 'Fault Clearing Time (s) must be greater than 0.' };

  let singleOhm = 0;
  let formulaUsed = '';
  let minSpecCheck = '';

  if (type === 'plate') {
    const widthM = diaMm / 1000;
    const faceArea = lengthM * widthM;
    // BS 7430 Eq 9.5.2: R = (rho / 4) * sqrt(pi / A)
    singleOhm = (rho / 4) * Math.sqrt(Math.PI / faceArea);
    formulaUsed = `Plate (BS 7430 Eq 9.5.2): R₁ = (ρ/4)·√(π/A), A = ${faceArea.toFixed(3)} m²`;
    if (lengthM < 0.6 || widthM < 0.6) {
      minSpecCheck = '⚠️ Below BNBC 2020 / RSC Sec 10.10.4 minimum plate size (600 × 600 × 6 mm).';
    }
  } else {
    const diaM = diaMm / 1000;
    if (8 * lengthM <= diaM) {
      return { error: 'Electrode length must be significantly larger than its diameter.' };
    }
    // BS 7430 Eq 9.5.3 / Dwight's Formula: R1 = (rho / (2*pi*L)) * (ln(8L/d) - 1)
    singleOhm = (rho / (2 * Math.PI * lengthM)) * (Math.log((8 * lengthM) / diaM) - 1);
    formulaUsed = `Vertical Rod/Pipe (BS 7430 Eq 9.5.3): R₁ = (ρ/2πL)·[ln(8L/d) − 1]`;

    if (type === 'cu_rod' && (diaMm < 12.5 || lengthM < 3.0)) {
      minSpecCheck = '⚠️ BNBC 2020 Sec 1.3.15 / RSC Sec 10.10.4 recommends Cu Rod ≥ 12.7 mm dia × ≥ 3.33 m.';
    } else if (type === 'gi_pipe' && (diaMm < 38 || lengthM < 6.0)) {
      minSpecCheck = '⚠️ BNBC 2020 Sec 1.3.15 requires GI Pipe ≥ 38 mm × 6.5 m (RSC Sec 10.10.4: ≥ 50 mm).';
    }
  }

  // Parallel Mutual Coupling Factor (BS 7430 Sec 9.5.4 for n electrodes in a line at spacing s)
  let totalOhm = singleOhm;
  let lambda = 0;
  let alpha = 0;
  let efficiencyPct = 100;
  let spacingWarn = '';

  if (qty > 1) {
    let sumTerm = 0;
    for (let k = 1; k < qty; k++) {
      sumTerm += (qty - k) / k;
    }
    lambda = (2 / qty) * sumTerm;
    alpha = rho / (2 * Math.PI * singleOhm * spacingM);
    totalOhm = singleOhm * ((1 + lambda * alpha) / qty);
    efficiencyPct = ((singleOhm / qty) / totalOhm) * 100;

    const minRecSpacing = type === 'plate' ? 2.0 : lengthM;
    if (spacingM < minRecSpacing) {
      spacingWarn = `⚠️ Spacing (${spacingM} m) is less than recommended minimum (${minRecSpacing.toFixed(1)} m). Mutual screening reduces electrode efficiency (${efficiencyPct.toFixed(0)}%).`;
    }
  }

  // Target Compliance Evaluation
  const targetMeta = EARTH_TARGET_STANDARDS[targetKey] || EARTH_TARGET_STANDARDS.rsc_sub;
  const meetsTarget = totalOhm <= targetMeta.maxOhm;

  // Estimate rods needed at current spacing to meet target (capped at 40 for search)
  let suggestedQty = qty;
  if (!meetsTarget) {
    for (let nTry = qty + 1; nTry <= 40; nTry++) {
      let sTerm = 0;
      for (let k = 1; k < nTry; k++) sTerm += (nTry - k) / k;
      const lamTry = (2 / nTry) * sTerm;
      const effS = spacingM > 0 ? spacingM : (type === 'plate' ? 2.0 : lengthM);
      const alpTry = rho / (2 * Math.PI * singleOhm * effS);
      const rTry = singleOhm * ((1 + lamTry * alpTry) / nTry);
      if (rTry <= targetMeta.maxOhm) {
        suggestedQty = nTry;
        break;
      }
    }
  }

  // Earthing Conductor Sizing
  // 1. BNBC 2020 Table 8.1.26 (Phase Cable Rule for Copper ECC)
  const STD_SIZES = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300, 400];
  let bnbcEccRaw = phaseCableMm2 < 16 ? phaseCableMm2 : (phaseCableMm2 < 35 ? 16 : phaseCableMm2 / 2);
  const bnbcEccCu = STD_SIZES.find(s => s >= bnbcEccRaw) || Math.ceil(bnbcEccRaw);

  // 2. Thermal Adiabatic Sizing (IEC 60364-5-54 / BS 7430): S = (I * sqrt(t)) / k
  const kMap = {
    cu_bare: { k: 167, label: 'Bare Copper (k=167, BS 7430)' },
    cu_pvc:  { k: 115, label: 'PVC Copper (k=115, IEC 60364)' },
    cu_xlpe: { k: 143, label: 'XLPE Copper (k=143, IEC 60364)' },
    gi_steel:{ k: 80,  label: 'GI Steel Strip/Wire (k=80)' }
  };
  const kInfo = kMap[condMat] || kMap.cu_bare;
  const adiabaticRaw = faultKa > 0 ? ((faultKa * 1000 * Math.sqrt(faultTimeS)) / kInfo.k) : 0;
  const adiabaticStd = adiabaticRaw > 0 ? (STD_SIZES.find(s => s >= adiabaticRaw) || Math.ceil(adiabaticRaw)) : 0;

  // Governing Copper size (at least 12 mm² duplicate lead per RSC Sec 10.10.3.3 for earth pit leads)
  const governingConductor = condMat === 'gi_steel'
    ? Math.max(adiabaticStd, 25)
    : Math.max(bnbcEccCu, adiabaticStd);

  return {
    type,
    lengthM,
    diaMm,
    rho,
    qty,
    spacingM,
    singleOhm,
    totalOhm,
    lambda,
    alpha,
    efficiencyPct,
    formulaUsed,
    minSpecCheck,
    spacingWarn,
    targetMeta,
    meetsTarget,
    suggestedQty,
    bnbcEccCu,
    adiabaticRaw,
    adiabaticStd,
    kInfo,
    governingConductor,
    faultKa,
    faultTimeS,
    phaseCableMm2
  };
}

function calculateEarthing() {
  const resEl = document.getElementById('earthTotalRes');
  const resSubEl = document.getElementById('earthTotalSub');
  const statusEl = document.getElementById('earthStatusLine');
  const singleEl = document.getElementById('earthSingleRes');
  const singleSubEl = document.getElementById('earthSingleSub');
  const condEl = document.getElementById('earthCondSize');
  const condSubEl = document.getElementById('earthCondSub');
  const leadEl = document.getElementById('earthLeadSpec');
  const leadSubEl = document.getElementById('earthLeadSub');
  const effEl = document.getElementById('earthArrayEff');
  const effSubEl = document.getElementById('earthArraySub');
  const warnEl = document.getElementById('earthWarnBox');
  const formulaEl = document.getElementById('earthFormulaDetails');
  if (!resEl) return;

  const params = {
    type: document.getElementById('earthType')?.value || 'cu_rod',
    lengthM: Number(document.getElementById('earthLen')?.value),
    diaMm: Number(document.getElementById('earthDia')?.value),
    rho: Number(document.getElementById('earthRho')?.value),
    qty: Number(document.getElementById('earthQty')?.value),
    spacingM: Number(document.getElementById('earthSpacing')?.value),
    targetKey: document.getElementById('earthTargetStd')?.value || 'rsc_sub',
    phaseCableMm2: Number(document.getElementById('earthPhaseCable')?.value),
    faultKa: Number(document.getElementById('earthFaultKa')?.value),
    faultTimeS: Number(document.getElementById('earthFaultTime')?.value),
    condMat: document.getElementById('earthCondMat')?.value || 'cu_bare'
  };

  const res = computeEarthing(params);
  if (res.error) {
    resEl.textContent = '— Ω';
    resSubEl.textContent = res.error;
    statusEl.textContent = 'Check inputs above';
    return;
  }

  resEl.textContent = `${res.totalOhm.toFixed(2)} Ω`;
  resSubEl.textContent = `${res.qty} × Electrode(s) in Parallel | Target: ≤ ${res.targetMeta.maxOhm.toFixed(1)} Ω`;

  if (res.meetsTarget) {
    statusEl.textContent = `✓ Meets Target (≤ ${res.targetMeta.maxOhm.toFixed(1)} Ω) — Verify onsite with Earth Tester`;
    statusEl.style.background = '#ecfdf5';
    statusEl.style.color = '#065f46';
  } else {
    const sugText = res.suggestedQty > res.qty
      ? `Add ~${res.suggestedQty - res.qty} more electrodes (Total ~${res.suggestedQty}) or use backfill/deeper rod`
      : 'Use deeper rods, wider spacing, or chemical soil enhancement';
    statusEl.textContent = `⚠️ Exceeds ≤ ${res.targetMeta.maxOhm.toFixed(1)} Ω target! (${sugText})`;
    statusEl.style.background = '#fef2f2';
    statusEl.style.color = '#b91c1c';
  }

  singleEl.textContent = `${res.singleOhm.toFixed(2)} Ω`;
  singleSubEl.textContent = res.type === 'plate'
    ? `Single Plate (${res.lengthM}m × ${res.diaMm}mm)`
    : `Single ${res.type === 'gi_pipe' ? 'GI Pipe' : 'Cu Rod'} (${res.lengthM}m × ${res.diaMm}mm)`;

  condEl.textContent = `${res.governingConductor} mm²`;
  condSubEl.textContent = `BNBC ECC: ${res.bnbcEccCu} mm² Cu | Fault (${res.faultKa} kA, ${res.faultTimeS}s): ${res.adiabaticRaw.toFixed(1)} → ${res.adiabaticStd} mm²`;

  leadEl.textContent = '2 × ≥12 mm² Cu (8 SWG)';
  leadSubEl.textContent = 'Duplicate Earth Leads (RSC Sec 10.10.3.3) • No Al/CCA at Pit';

  effEl.textContent = res.qty > 1 ? `${res.efficiencyPct.toFixed(1)}%` : '100% (Single)';
  effSubEl.textContent = res.qty > 1
    ? `Spacing: ${res.spacingM} m (BS 7430 λ=${res.lambda.toFixed(2)}, α=${res.alpha.toFixed(3)})`
    : 'No parallel mutual screening';

  const warns = [res.minSpecCheck, res.spacingWarn].filter(Boolean);
  if (warnEl) {
    if (warns.length > 0) {
      warnEl.style.display = 'block';
      warnEl.innerHTML = warns.join('<br>');
    } else {
      warnEl.style.display = 'none';
    }
  }

  if (formulaEl) {
    formulaEl.innerHTML = `
      <div class="formula-line">
        <strong>1. Theoretical Resistance Formula:</strong><br>
        • ${res.formulaUsed} → <strong>R₁ = ${res.singleOhm.toFixed(2)} Ω</strong><br>
        • Parallel Array (${res.qty} electrodes @ ${res.spacingM} m): R_tot = R₁·(1 + λ·α)/n = <strong>${res.totalOhm.toFixed(2)} Ω</strong>
      </div>
      <div class="formula-line">
        <strong>2. Earthing Conductor &amp; BNBC / RSC Rules:</strong><br>
        • <strong>BNBC 2020 Table 8.1.26:</strong> For ${res.phaseCableMm2} mm² phase conductor → Min Cu ECC = <strong>${res.bnbcEccCu} mm²</strong>.<br>
        • <strong>Fault Thermal Duty (${res.kInfo.label}):</strong> S = (I_f × √t) / k = (${res.faultKa}×1000 × √${res.faultTimeS}) / ${res.kInfo.k} = <strong>${res.adiabaticRaw.toFixed(1)} mm² → ${res.adiabaticStd} mm²</strong>.<br>
        • <strong>RSC Sec 10.10.3.3 &amp; 10.10.4:</strong> Duplicate Copper leads ≥ 8 SWG (12 mm²) mandatory; Aluminium/CCA prohibited at earth electrode; Earth resistance ≤ 1.0 Ω (test every 2 years per Sec 10.13.5).
      </div>
      <div class="formula-line">
        <strong>3. Important Assumptions &amp; Field Testing Disclaimer:</strong><br>
        ⚠️ <strong>Theoretical Estimate Only:</strong> Soil resistivity (ρ) varies widely with moisture, temperature, seasonal water table, and multi-layer strata. This theoretical formula <strong>does NOT guarantee actual site earth resistance</strong>. Measure soil resistivity using the <strong>Wenner 4-Probe method</strong> before design and verify final installed resistance using a calibrated <strong>Fall-of-Potential (61.8% rule) Earth Resistance Tester</strong> per BS 7430 / IEEE 81.
      </div>
    `;
  }
}

function resetEarthing() {
  if (document.getElementById('earthType')) document.getElementById('earthType').value = 'cu_rod';
  if (document.getElementById('earthLen')) document.getElementById('earthLen').value = 3.33;
  if (document.getElementById('earthDia')) document.getElementById('earthDia').value = 16;
  if (document.getElementById('earthSoilPreset')) document.getElementById('earthSoilPreset').value = 'alluvial';
  if (document.getElementById('earthRho')) document.getElementById('earthRho').value = 50;
  if (document.getElementById('earthQty')) document.getElementById('earthQty').value = 4;
  if (document.getElementById('earthSpacing')) document.getElementById('earthSpacing').value = 4;
  if (document.getElementById('earthTargetStd')) document.getElementById('earthTargetStd').value = 'rsc_sub';
  if (document.getElementById('earthPhaseCable')) document.getElementById('earthPhaseCable').value = 150;
  if (document.getElementById('earthFaultKa')) document.getElementById('earthFaultKa').value = 15;
  if (document.getElementById('earthFaultTime')) document.getElementById('earthFaultTime').value = 0.5;
  if (document.getElementById('earthCondMat')) document.getElementById('earthCondMat').value = 'cu_bare';
  onEarthTypeChange(false);
  calculateEarthing();
}

window.verifyEarthingTestCases = function () {
  const tc1 = computeEarthing({
    type: 'cu_rod', lengthM: 3.33, diaMm: 12.5, rho: 50, qty: 1, spacingM: 3.33,
    targetKey: 'rsc_sub', phaseCableMm2: 95, faultKa: 10, faultTimeS: 0.5, condMat: 'cu_bare'
  });
  const tc2 = computeEarthing({
    type: 'cu_rod', lengthM: 6.0, diaMm: 16, rho: 40, qty: 4, spacingM: 6.0,
    targetKey: 'rsc_sub', phaseCableMm2: 150, faultKa: 15, faultTimeS: 0.5, condMat: 'cu_xlpe'
  });
  const tc3 = computeEarthing({
    type: 'plate', lengthM: 0.6, diaMm: 600, rho: 50, qty: 1, spacingM: 2.0,
    targetKey: 'dom_tt', phaseCableMm2: 150, faultKa: 15, faultTimeS: 0.5, condMat: 'cu_xlpe'
  });
  const tc4 = computeEarthing({
    type: 'cu_rod', lengthM: -3, diaMm: 16, rho: 0, qty: 1, spacingM: 3,
    targetKey: 'rsc_sub', phaseCableMm2: 50, faultKa: 10, faultTimeS: 0.5, condMat: 'cu_bare'
  });

  const report = [
    {
      name: 'TC-1 Single BNBC Cu Rod (3.33m)',
      singleOhm: Number(tc1.singleOhm.toFixed(2)),
      bnbcEcc: tc1.bnbcEccCu,
      pass: Math.abs(tc1.singleOhm - 15.92) < 0.15 && tc1.bnbcEccCu === 50
    },
    {
      name: 'TC-2 4x Parallel Cu Rods (6m)',
      totalOhm: Number(tc2.totalOhm.toFixed(2)),
      ecc: tc2.governingConductor,
      pass: Math.abs(tc2.totalOhm - 2.43) < 0.1 && tc2.governingConductor === 95
    },
    {
      name: 'TC-3 600x600 Plate + Ecc',
      singleOhm: Number(tc3.singleOhm.toFixed(2)),
      ecc: tc3.bnbcEccCu,
      pass: Math.abs(tc3.singleOhm - 36.93) < 0.2 && tc3.bnbcEccCu === 95
    },
    {
      name: 'TC-4 Invalid Input Guard',
      error: tc4.error,
      pass: Boolean(tc4.error)
    }
  ];
  console.table(report);
  return report;
};