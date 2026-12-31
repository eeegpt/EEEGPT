const { findSwgByNumber, findSwgByMm, selectWireForArea } = require('./swg-wire-db');

function degToRad(deg) {
  return (deg * Math.PI) / 180;
}

function get3PhEfficiencyAndPf(powerW) {
  if (powerW < 1000) return { eff: 0.78, pf: 0.80 };
  if (powerW <= 4000) return { eff: 0.84, pf: 0.83 };
  if (powerW <= 15000) return { eff: 0.88, pf: 0.85 };
  if (powerW <= 45000) return { eff: 0.91, pf: 0.87 };
  return { eff: 0.93, pf: 0.88 };
}

function normalizeConnection(rawConn, powerW) {
  const c = String(rawConn || '').trim().toLowerCase();
  if (c.includes('2y') || c.includes('parallel_star') || c === 'double_star') {
    return { key: '2Y', base: 'star', parallelCircuits: 2, label: 'Double Star (2Y)' };
  }
  if (c.includes('2d') || c.includes('parallel_delta') || c === 'double_delta') {
    return { key: '2D', base: 'delta', parallelCircuits: 2, label: 'Double Delta (2Δ)' };
  }
  if (c.includes('star') || c === 'y') {
    return { key: 'Y', base: 'star', parallelCircuits: 1, label: 'Star (Y)' };
  }
  if (c.includes('delta') || c === 'd' || c === 'Δ') {
    return { key: 'D', base: 'delta', parallelCircuits: 1, label: 'Delta (Δ)' };
  }
  // Industrial BD / IEC Default: <= 2.2 kW (3 HP) = Star (Y), >= 3.0 kW = Delta (Δ)
  if (powerW > 2300) {
    return { key: 'D', base: 'delta', parallelCircuits: 1, label: 'Delta (Δ)' };
  }
  return { key: 'Y', base: 'star', parallelCircuits: 1, label: 'Star (Y)' };
}

function normalizeLayer(rawLayer, powerW, slots) {
  const l = String(rawLayer || '').trim().toLowerCase();
  if (l.includes('double') || l === '2') return 'double';
  if (l.includes('single') || l === '1') return 'single';
  // Default: <= 5.5 kW & <= 24 slots -> Single Layer; larger -> Double Layer
  return (powerW >= 6500 || slots >= 36) ? 'double' : 'single';
}

function compute3PhWindingFactors(slots, poles, layer) {
  const tauSlots = slots / poles;
  const q = slots / (3 * poles); // Slots per pole per phase
  const slotAngleDeg = (180 * poles) / slots;

  // Distribution Factor Kd (60 deg phase belt)
  const qSafe = Math.max(1, q);
  const kd =
    Math.sin(degToRad((qSafe * slotAngleDeg) / 2)) /
    (qSafe * Math.sin(degToRad(slotAngleDeg / 2)));

  let coilSpan = Math.round(tauSlots);
  let pitchStr = '';
  let coilsPerGroup = 1;

  if (layer === 'double') {
    // Optimal 5/6 short-pitch to suppress 5th & 7th harmonics
    coilSpan = Math.max(2, Math.round(tauSlots * 0.833));
    if (coilSpan >= tauSlots && tauSlots >= 4) coilSpan = Math.floor(tauSlots) - 1;
    pitchStr = `1-${coilSpan + 1} (Short-Pitched ${coilSpan}/${Math.round(tauSlots)})`;
    coilsPerGroup = Math.max(1, Math.round(q));
  } else {
    // Single layer concentric or chain/lap
    const qInt = Math.max(1, Math.round(q));
    if (qInt >= 4 && qInt % 2 === 0) {
      const steps = qInt / 2;
      const pitches = [];
      let sumSpan = 0;
      for (let s = 0; s < steps; s++) {
        const sp = Math.max(2, Math.round(tauSlots) - (s * 2) - 1);
        pitches.unshift(`1-${sp + 1}`);
        sumSpan += sp;
      }
      coilSpan = sumSpan / steps;
      pitchStr = pitches.join(', ') + ' (Concentric)';
      coilsPerGroup = steps;
    } else if (qInt === 3) {
      const spOuter = Math.max(3, Math.round(tauSlots));
      const spInner = Math.max(2, spOuter - 2);
      coilSpan = (spOuter + spInner) / 2;
      pitchStr = `1-${spInner + 1}, 1-${spOuter + 1} (Half-Coiled 2+1)`;
      coilsPerGroup = 1.5;
    } else {
      coilSpan = Math.max(2, Math.round(tauSlots));
      pitchStr = `1-${coilSpan + 1} (Full Pitch)`;
      coilsPerGroup = 1;
    }
  }

  const betaDeg = (coilSpan / tauSlots) * 180;
  const kp = Math.sin(degToRad(betaDeg / 2));
  const kw = kd * kp;

  return {
    tauSlots,
    q,
    kd: Number(kd.toFixed(4)),
    kp: Number(kp.toFixed(4)),
    kw: Number(kw.toFixed(4)),
    coilSpan,
    pitchStr,
    coilsPerGroup
  };
}

function build3PhTestingInstructions(connBase) {
  return [
    '১. Insulation Resistance (Megger Test): 500V/1000V DC Megger দিয়ে U-V-W বনাম Body এবং ফেজ-টু-ফেজ (U-V, V-W, W-U) মাপুন — মান ≥ 100 MΩ হতে হবে।',
    '২. 3-Phase Resistance Balance: ডিজিটাল মিলি-ওহম মিটারে U1-U2, V1-V2, W1-W2 রেজিস্ট্যান্স মাপুন — তিন ফেজের পার্থক্য ±3%-এর মধ্যে থাকতে হবে।',
    connBase === 'star'
      ? '৩. Star (Y) Terminal Connection: U2-V2-W2 একসাথে শর্ট করে Star Point বানান এবং U1-V1-W1-এ R-Y-B লাইন দিন।'
      : '৩. Delta (Δ) Terminal Connection: U1-W2, V1-U2 এবং W1-V2 শর্ট করে R-Y-B দিন (অথবা Star-Delta স্টার্টারের জন্য ৬টি লিড বাইরে রাখুন)।',
    '৪. No-Load Current Test: লোড ছাড়া মোটর চালিয়ে R, Y, B তিন ফেজের কারেন্ট মাপুন (সাধারণত FLC-এর ২৫–৪০% ও সুষম হবে)।',
    '৫. Direction Reversal: মোটরের ঘূর্ণন উল্টাতে চাইলে সাপ্লাই টার্মিনালের যেকোনো ২টি ফেজ (যেমন R ও Y) অদলবদল করুন।'
  ];
}

function calculateThreePhase(payload) {
  const { motorType, method, inputs } = payload;
  const alerts = [];

  const isSub3Ph = motorType === 'submersible';
  const freq = Number(inputs.freq) || 50;

  // ==================== METHOD A (NAMEPLATE 3-PHASE) ====================
  if (method === 'A') {
    const rawPower = Number(inputs.power);
    const pUnit = inputs.powerUnit || 'hp';
    const powerW = pUnit === 'kw' ? rawPower * 1000 : (pUnit === 'w' ? rawPower : rawPower * 745.7);
    const voltageL = Number(inputs.voltage) || 400;
    const poles = Number(inputs.poles) || 4;
    const slots = Number(inputs.slots) || (poles === 2 ? 24 : 36);

    if (slots % 3 !== 0) {
      throw new Error(`3-Phase মোটরে Stator Slots (${slots}) অবশ্যই ৩ দ্বারা বিভাজ্য হতে হবে (যেমন 24, 36, 48)।`);
    }
    if (slots % (3 * poles) !== 0) {
      alerts.push(`⚠️ Slots (${slots}) ÷ (3 × ${poles} Poles) পূর্ণসংখ্যা নয়—Fractional-Slot (Asymmetric) কয়েল গ্রুপ ব্যবহার হবে।`);
    }

    const conn = normalizeConnection(inputs.connection, powerW);
    const layer = normalizeLayer(inputs.windingLayer || inputs.windingType, powerW, slots);

    const { eff, pf } = get3PhEfficiencyAndPf(powerW);
    const iLine = Number(inputs.current) > 0
      ? Number(inputs.current)
      : powerW / (Math.sqrt(3) * voltageL * eff * pf);

    const vPhase = conn.base === 'star' ? (voltageL / Math.sqrt(3)) : voltageL;
    const iPhase = conn.base === 'delta' ? (iLine / Math.sqrt(3)) : iLine;
    const iCoil = iPhase / conn.parallelCircuits;

    const wf = compute3PhWindingFactors(slots, poles, layer);

    // Core Volume D^2*L Estimation
    const kvaIn = (Math.sqrt(3) * voltageL * iLine) / 1000;
    const syncRps = (2 * freq) / poles;
    const c0 = isSub3Ph ? 2.45 : (1.72 + 0.25 * Math.log10(Math.max(1, kvaIn)));
    const d2lM3 = kvaIn / (c0 * syncRps * 60);
    const lOverD = isSub3Ph ? 2.8 : (poles === 2 ? 1.15 : 0.95);
    const dMm = Math.pow((d2lM3 * 1e9) / lOverD, 1 / 3);
    const lMm = dMm * lOverD;
    const bav = isSub3Ph ? 0.50 : 0.48;

    const polePitchM = (Math.PI * (dMm / 1000)) / poles;
    const fluxWb = bav * polePitchM * (lMm / 1000);
    const ePhase = vPhase * 0.95;

    // Turns per phase in series (multiplied by parallelCircuits if 2Y/2D)
    const turnsPerPhaseSeries = Math.max(24, Math.round(ePhase / (4.44 * freq * fluxWb * wf.kw)));
    const coilsPerPhase = layer === 'double' ? (slots / 3) : (slots / 6);
    const totalCoils = layer === 'double' ? slots : (slots / 2);

    const turnsPerCoil = Math.max(1, Math.round((turnsPerPhaseSeries * conn.parallelCircuits) / coilsPerPhase));
    const actualTurnsPerPhaseSeries = Math.round((turnsPerCoil * coilsPerPhase) / conn.parallelCircuits);

    const jTarget = isSub3Ph ? 7.2 : (powerW > 15000 ? 4.4 : 4.8);
    const maxWireDia = powerW > 20000 ? 1.50 : 1.25;
    const wire = selectWireForArea(iCoil / jTarget, maxWireDia);

    // Mean Length per Turn (MLT)
    const overhangFactor = layer === 'double' ? 2.45 : 2.65;
    const mltM = (2 * (lMm / 1000)) + (overhangFactor * polePitchM * (wf.coilSpan / wf.tauSlots)) + 0.07;
    const turnsTotalAll3Ph = turnsPerCoil * totalCoils;
    const totalLenM = Number((turnsTotalAll3Ph * mltM).toFixed(1));
    const perPhaseLenM = Number((totalLenM / 3).toFixed(1));

    const totalWeightG = Math.round(totalLenM * wire.gramPerM);
    const perPhaseWeightG = Math.round(totalWeightG / 3);

    const rPhase20 = Number(((perPhaseLenM * wire.ohmPerM20) / Math.pow(conn.parallelCircuits, 2)).toFixed(3));
    const rLine20 = Number((conn.base === 'star' ? (2 * rPhase20) : ((2 / 3) * rPhase20)).toFixed(3));

    return {
      stage: 5,
      isThreePhase: true,
      phase: 3,
      motorTypeLabel: isSub3Ph ? '3-Phase Submersible Pump Motor' : '3-Phase Induction Motor',
      methodLabel: 'Method A (Nameplate Based)',
      ratings: {
        power: `${rawPower} ${pUnit.toUpperCase()} (${(powerW / 1000).toFixed(2)} kW)`,
        voltage: `${voltageL} V (3-Ph, ${freq} Hz)`,
        estLineCurrent: `${iLine.toFixed(2)} A (Phase: ${iPhase.toFixed(2)} A)`,
        poles: `${poles}-Pole (${Math.round((120 * freq) / poles)} RPM Sync)`,
        slots: `${slots} Slots (q = ${Number(wf.q.toFixed(2))})`
      },
      threePhase: {
        layer: layer === 'double' ? 'Double Layer (2 Sides/Slot)' : 'Single Layer (1 Side/Slot)',
        layerKey: layer,
        connection: conn.label,
        connKey: conn.key,
        connBase: conn.base,
        parallelCircuits: conn.parallelCircuits,
        vPhase: Number(vPhase.toFixed(1)),
        iPhase: Number(iPhase.toFixed(2)),
        coilPitch: wf.pitchStr,
        kd: wf.kd,
        kp: wf.kp,
        kw: wf.kw,
        turnsPerCoil,
        coilsPerPhase,
        totalCoils,
        groupsPerPhase: poles,
        coilsPerGroup: Number(wf.coilsPerGroup.toFixed(1)),
        swg: `${wire.swg} SWG (${wire.mm} mm)`,
        parallelStrands: `${wire.parallel}× Strand`,
        totalAreaMm2: wire.totalArea,
        perPhaseLenM,
        perPhaseWeightG,
        rPhase20,
        rPhase75: Number((rPhase20 * 1.216).toFixed(3)),
        rLine20,
        rLine75: Number((rLine20 * 1.216).toFixed(3)),
        groupConnection: conn.parallelCircuits === 2
          ? '2-Parallel Circuits per Phase (Groups Split 50/50)'
          : `Series (${poles} Groups/Phase — Finish-to-Finish / Alternate N-S)`,
        terminalGuide: conn.base === 'star'
          ? 'Star (Y): Join U2-V2-W2 together; Connect L1-L2-L3 to U1-V1-W1'
          : 'Delta (Δ): Join U1-W2 (L1), V1-U2 (L2), W1-V2 (L3) — 6 leads for Y-Δ Starter'
      },
      totals: {
        totalLengthM: totalLenM,
        totalCopperKg: Number((totalWeightG / 1000).toFixed(3)),
        insulationGrade: isSub3Ph ? 'PVC / Poly Submersible' : (inputs.insulationClass || 'Class F (155°C)')
      },
      alerts: [
        'ℹ️ ডেল্টা (Δ) এবং স্টার (Y) বা সিঙ্গেল/ডাবল লেয়ারের মধ্যে তুলনা করতে নিচের Quick Switch বাটন ব্যবহার করুন।',
        ...alerts
      ],
      testing: build3PhTestingInstructions(conn.base)
    };
  }

  // ==================== METHOD B (OLD WINDING 3-PHASE) ====================
  if (method === 'B') {
    const slots = Number(inputs.slots) || 36;
    const poles = Number(inputs.poles) || 4;
    const parallelStrands = Number(inputs.parallel) || 1;
    const gaugeVal = Number(inputs.wireGauge);
    const gaugeUnit = inputs.wireGaugeUnit || 'swg';
    const voltageL = Number(inputs.voltage) || 400;

    if (slots % 3 !== 0) {
      throw new Error(`3-Phase মোটরে Stator Slots (${slots}) অবশ্যই ৩ দ্বারা বিভাজ্য হতে হবে।`);
    }

    const wireBase = gaugeUnit === 'mm' ? findSwgByMm(gaugeVal) : findSwgByNumber(gaugeVal);
    if (!wireBase) throw new Error('Invalid Wire Gauge.');

    const layer = String(inputs.windingType || '').toLowerCase().includes('double') ? 'double' : 'single';
    const conn = normalizeConnection(inputs.connection, 3000);
    const wf = compute3PhWindingFactors(slots, poles, layer);

    const turnsNums = String(inputs.turns || '').split(/[^0-9.]+/).map(Number).filter(n => n > 0);
    const turnsPerCoil = turnsNums.length > 0 ? Math.round(turnsNums.reduce((a, b) => a + b, 0) / turnsNums.length) : 0;

    const coilsPerPhase = layer === 'double' ? (slots / 3) : (slots / 6);
    const totalCoils = layer === 'double' ? slots : (slots / 2);
    const totalArea = Number((wireBase.area * parallelStrands).toFixed(4));
    const equivSingle = selectWireForArea(totalArea, 1.8);

    const estMltM = Math.max(0.28, Math.min(0.85, 0.25 + (slots / 110) + (totalArea * 0.06)));
    const totalLenM = Number((turnsPerCoil * totalCoils * estMltM).toFixed(1));
    const perPhaseLenM = Number((totalLenM / 3).toFixed(1));
    const totalWeightG = Math.round(totalLenM * wireBase.gramPerM * parallelStrands);
    const perPhaseWeightG = Math.round(totalWeightG / 3);

    const rPhase20 = Number(((perPhaseLenM * wireBase.ohmPerM20) / (parallelStrands * Math.pow(conn.parallelCircuits, 2))).toFixed(3));
    const rLine20 = Number((conn.base === 'star' ? (2 * rPhase20) : ((2 / 3) * rPhase20)).toFixed(3));

    const safeIPhase = totalArea * 4.8 * conn.parallelCircuits;
    const safeILine = conn.base === 'delta' ? (safeIPhase * Math.sqrt(3)) : safeIPhase;

    if (parallelStrands > 1 && equivSingle.parallel === 1) {
      alerts.push(`💡 টিপস: ${parallelStrands}× ${wireBase.swg} SWG-এর বদলে সিঙ্গেল ${equivSingle.swg} SWG (${equivSingle.mm} mm) তার সমতুল্য (${equivSingle.totalArea} mm²)।`);
    }

    return {
      stage: 5,
      isThreePhase: true,
      phase: 3,
      motorTypeLabel: '3-Phase Induction Motor',
      methodLabel: 'Method B (Old Winding Verification & Data)',
      ratings: {
        power: 'Based on Existing Winding',
        voltage: `${voltageL} V (3-Ph, 50 Hz)`,
        estLineCurrent: `Max Safe ~${safeILine.toFixed(1)} A (@ 4.8 A/mm²)`,
        poles: `${poles}-Pole`,
        slots: `${slots} Slots (q = ${Number(wf.q.toFixed(2))})`
      },
      threePhase: {
        layer: layer === 'double' ? 'Double Layer (2 Sides/Slot)' : 'Single Layer (1 Side/Slot)',
        layerKey: layer,
        connection: conn.label,
        connKey: conn.key,
        connBase: conn.base,
        parallelCircuits: conn.parallelCircuits,
        vPhase: Number((conn.base === 'star' ? voltageL / Math.sqrt(3) : voltageL).toFixed(1)),
        iPhase: Number(safeIPhase.toFixed(2)),
        coilPitch: inputs.pitch || wf.pitchStr,
        kd: wf.kd,
        kp: wf.kp,
        kw: wf.kw,
        turnsPerCoil,
        coilsPerPhase,
        totalCoils,
        groupsPerPhase: poles,
        coilsPerGroup: Number(wf.coilsPerGroup.toFixed(1)),
        swg: `${wireBase.swg} SWG (${wireBase.mm} mm)`,
        parallelStrands: `${parallelStrands}× Strand`,
        totalAreaMm2: totalArea,
        perPhaseLenM,
        perPhaseWeightG,
        rPhase20,
        rPhase75: Number((rPhase20 * 1.216).toFixed(3)),
        rLine20,
        rLine75: Number((rLine20 * 1.216).toFixed(3)),
        groupConnection: inputs.connection || `Series (${poles} Groups/Phase)`,
        terminalGuide: conn.base === 'star'
          ? 'Star (Y): Join U2-V2-W2; Supply to U1-V1-W1'
          : 'Delta (Δ): Join U1-W2, V1-U2, W1-V2 (or 6 leads to Star-Delta Panel)'
      },
      totals: {
        totalLengthM: totalLenM,
        totalCopperKg: Number((totalWeightG / 1000).toFixed(3)),
        insulationGrade: 'Match Original Winding Class (Class F Recommended)'
      },
      alerts: [
        'ℹ️ পুরোনো কয়েলের ওজনের সাথে হিসাবকৃত কপার ওজন (±10%) মিলিয়ে তার ক্রয় করুন।',
        ...alerts
      ],
      testing: build3PhTestingInstructions(conn.base)
    };
  }

  // ==================== METHOD C (NEW DESIGN FROM CORE 3-PHASE) ====================
  const D = Number(inputs.boreId);
  const L = Number(inputs.coreLen);
  const slots = Number(inputs.slots);
  const Hs = Number(inputs.slotDepth);
  const Ws = Number(inputs.slotWidth);
  const Wt = Number(inputs.toothWidth) || ((Math.PI * D) / slots) * 0.48;
  const voltageL = Number(inputs.voltage) || 400;
  const poles = Number(inputs.poles) || 4;
  const duty = inputs.duty || 'standard';

  if (slots % 3 !== 0) {
    throw new Error(`3-Phase মোটরে Stator Slots (${slots}) অবশ্যই ৩ দ্বারা বিভাজ্য হতে হবে।`);
  }

  const syncRps = (2 * freq) / poles;
  const co = duty === 'submersible' ? 2.4 : 1.75;
  const estKva = co * Math.pow(D / 1000, 2) * (L / 1000) * syncRps * 60;
  const estPowerW = estKva * 1000 * 0.78;
  const targetPowerW = Number(inputs.targetPower) > 0
    ? (inputs.targetUnit === 'kw' ? Number(inputs.targetPower) * 1000 : Number(inputs.targetPower) * 745.7)
    : estPowerW;

  const conn = normalizeConnection(inputs.connection, targetPowerW);
  const layer = normalizeLayer(inputs.windingLayer || inputs.windingType, targetPowerW, slots);
  const wf = compute3PhWindingFactors(slots, poles, layer);

  const bav = duty === 'heavy' ? 0.44 : (duty === 'submersible' ? 0.50 : 0.48);
  const polePitchM = (Math.PI * (D / 1000)) / poles;
  const fluxWb = bav * polePitchM * (L / 1000);

  // Tooth Flux Density Check
  const toothAreaM2 = (Wt / 1000) * (L / 1000) * 0.94 * (slots / poles) * 0.64;
  const btPeak = toothAreaM2 > 0 ? (fluxWb / toothAreaM2) : 1.5;
  if (btPeak > 1.78) {
    alerts.push(`⚠️ High Tooth Flux Density (${btPeak.toFixed(2)} T > 1.75 T): কোর গরম হওয়া এড়াতে টার্ন ১০% বাড়ান।`);
  }

  const vPhase = conn.base === 'star' ? (voltageL / Math.sqrt(3)) : voltageL;
  const turnsPerPhaseSeries = Math.max(24, Math.round((vPhase * 0.95) / (4.44 * freq * fluxWb * wf.kw)));
  const coilsPerPhase = layer === 'double' ? (slots / 3) : (slots / 6);
  const totalCoils = layer === 'double' ? slots : (slots / 2);
  const turnsPerCoil = Math.max(1, Math.round((turnsPerPhaseSeries * conn.parallelCircuits) / coilsPerPhase));

  const { eff, pf } = get3PhEfficiencyAndPf(targetPowerW);
  const iLineEst = targetPowerW / (Math.sqrt(3) * voltageL * eff * pf);
  const iPhaseEst = conn.base === 'delta' ? (iLineEst / Math.sqrt(3)) : iLineEst;
  const iCoil = iPhaseEst / conn.parallelCircuits;

  const slotAreaMm2 = Hs * Ws;
  const usableSlotAreaMm2 = slotAreaMm2 * (layer === 'double' ? 0.72 : 0.78);
  const conductorsPerSlot = layer === 'double' ? (turnsPerCoil * 2) : turnsPerCoil;
  const maxCopperAreaPerSlot = usableSlotAreaMm2 * 0.43;
  const maxWireAreaFromSlot = maxCopperAreaPerSlot / Math.max(1, conductorsPerSlot);

  const jTarget = duty === 'submersible' ? 7.2 : (duty === 'heavy' ? 4.3 : 4.8);
  const desiredArea = iCoil / jTarget;
  const chosenArea = Math.min(desiredArea, maxWireAreaFromSlot * 1.06);

  if (desiredArea > maxWireAreaFromSlot * 1.10) {
    alerts.push(`⚠️ Slot Space Limit: খাঁজের জায়গা (${slotAreaMm2.toFixed(1)} mm²) অনুযায়ী সর্বোচ্চ নিরাপদ তার নির্ধারণ করা হয়েছে।`);
  }

  const wire = selectWireForArea(chosenArea, 1.35);
  const actualFillPct = ((wire.totalArea * conductorsPerSlot) / usableSlotAreaMm2) * 100;
  if (actualFillPct > 47) {
    alerts.push(`⚠️ Slot Fill Factor ${actualFillPct.toFixed(0)}% (একটু টাইট হতে পারে—পাতলা Nomex/Melinex পেপার ব্যবহার করুন)।`);
  }

  const overhangFactor = layer === 'double' ? 2.45 : 2.65;
  const mltM = (2 * (L / 1000)) + (overhangFactor * polePitchM * (wf.coilSpan / wf.tauSlots)) + 0.07;
  const totalLenM = Number((turnsPerCoil * totalCoils * mltM).toFixed(1));
  const perPhaseLenM = Number((totalLenM / 3).toFixed(1));
  const totalWeightG = Math.round(totalLenM * wire.gramPerM);
  const perPhaseWeightG = Math.round(totalWeightG / 3);

  const rPhase20 = Number(((perPhaseLenM * wire.ohmPerM20) / Math.pow(conn.parallelCircuits, 2)).toFixed(3));
  const rLine20 = Number((conn.base === 'star' ? (2 * rPhase20) : ((2 / 3) * rPhase20)).toFixed(3));

  return {
    stage: 5,
    isThreePhase: true,
    phase: 3,
    motorTypeLabel: duty === 'submersible' ? '3-Phase Submersible Pump Motor' : '3-Phase Induction Motor',
    methodLabel: 'Method C (New Design from Stator Core)',
    ratings: {
      power: `Est. ${(targetPowerW / 745.7).toFixed(2)} HP (${(targetPowerW / 1000).toFixed(2)} kW)`,
      voltage: `${voltageL} V (3-Ph, ${freq} Hz)`,
      estLineCurrent: `${iLineEst.toFixed(2)} A (Phase: ${iPhaseEst.toFixed(2)} A)`,
      poles: `${poles}-Pole (${Math.round((120 * freq) / poles)} RPM Sync)`,
      slots: `${slots} Slots | Fill ~${actualFillPct.toFixed(0)}%`
    },
    threePhase: {
      layer: layer === 'double' ? 'Double Layer (2 Sides/Slot)' : 'Single Layer (1 Side/Slot)',
      layerKey: layer,
      connection: conn.label,
      connKey: conn.key,
      connBase: conn.base,
      parallelCircuits: conn.parallelCircuits,
      vPhase: Number(vPhase.toFixed(1)),
      iPhase: Number(iPhaseEst.toFixed(2)),
      coilPitch: wf.pitchStr,
      kd: wf.kd,
      kp: wf.kp,
      kw: wf.kw,
      turnsPerCoil,
      coilsPerPhase,
      totalCoils,
      groupsPerPhase: poles,
      coilsPerGroup: Number(wf.coilsPerGroup.toFixed(1)),
      swg: `${wire.swg} SWG (${wire.mm} mm)`,
      parallelStrands: `${wire.parallel}× Strand`,
      totalAreaMm2: wire.totalArea,
      perPhaseLenM,
      perPhaseWeightG,
      rPhase20,
      rPhase75: Number((rPhase20 * 1.216).toFixed(3)),
      rLine20,
      rLine75: Number((rLine20 * 1.216).toFixed(3)),
      groupConnection: conn.parallelCircuits === 2
        ? '2-Parallel Circuits per Phase'
        : `Series (${poles} Groups/Phase — Finish-to-Finish)`,
      terminalGuide: conn.base === 'star'
        ? 'Star (Y): Join U2-V2-W2; Supply to U1-V1-W1'
        : 'Delta (Δ): Join U1-W2, V1-U2, W1-V2 (6 leads for Y-Δ Starter)'
    },
    totals: {
      totalLengthM: totalLenM,
      totalCopperKg: Number((totalWeightG / 1000).toFixed(3)),
      insulationGrade: duty === 'submersible' ? 'PVC / Poly Submersible' : 'Class F (155°C)'
    },
    alerts,
    testing: build3PhTestingInstructions(conn.base)
  };
}

module.exports = {
  calculateThreePhase
};