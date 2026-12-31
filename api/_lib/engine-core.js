const { selectWireForArea } = require('./swg-wire-db');

function degToRad(deg) {
  return (deg * Math.PI) / 180;
}

function snapCapacitorUf(rawUf) {
  const std = [1.5, 2, 2.5, 3.15, 3.5, 4, 5, 6, 8, 10, 12.5, 15, 16, 20, 25, 30, 35, 40, 45, 50, 60, 80, 100, 120, 150, 200, 250];
  let best = std[0];
  let minDiff = Infinity;
  for (const s of std) {
    const diff = Math.abs(s - rawUf);
    if (diff < minDiff) { minDiff = diff; best = s; }
  }
  return best;
}

function validateCoreGeometry(inputs, motorType, freq) {
  const D = Number(inputs.boreId);
  const L = Number(inputs.coreLen);
  const slots = Number(inputs.slots);
  const OD = Number(inputs.rotorOd);
  const Hs = Number(inputs.slotDepth);
  const Ws = Number(inputs.slotWidth);
  const poles = Number(inputs.poles) || 4;
  const duty = inputs.duty || 'standard';

  if (!(D > 10) || !(L > 10) || !(slots >= 4) || !(Hs > 1) || !(Ws > 1)) {
    throw new Error('Method C-এর জন্য Stator Bore ID, Core Length, Slots, Slot Depth এবং Slot Width সঠিকভাবে দিন।');
  }
  if (!(OD > 5) || OD >= D) {
    throw new Error(`Rotor OD (${OD} mm) অবশ্যই Stator Bore ID (${D} mm) থেকে ছোট হতে হবে।`);
  }

  const alerts = [];
  const checks = [];

  // 1. Air Gap Check
  const airGapMm = (D - OD) / 2;
  let airGapStatus = 'Optimal';
  if (airGapMm < 0.20) {
    airGapStatus = 'Too Tight';
    alerts.push(`⚠️ Air Gap খুব কম (${airGapMm.toFixed(2)} mm < 0.20 mm): রোটর স্টেটরে ঘষা খেতে পারে (Bearing/Shaft চেক করুন)।`);
  } else if (airGapMm > 1.80) {
    airGapStatus = 'Wide Gap';
    alerts.push(`⚠️ Air Gap বেশি (${airGapMm.toFixed(2)} mm > 1.80 mm): নো-লোড কারেন্ট বেশি হবে এবং Power Factor কমতে পারে।`);
  }
  checks.push({ label: 'Radial Air Gap', value: `${airGapMm.toFixed(2)} mm`, status: airGapStatus });

  // 2. Tooth Width & Circumference Consistency Check
  const boreCircMm = Math.PI * D;
  const midCircMm = Math.PI * (D + Hs);
  const slotPitchBoreMm = boreCircMm / slots;
  const slotPitchMidMm = midCircMm / slots;
  const Wt = Number(inputs.toothWidth) > 0
    ? Number(inputs.toothWidth)
    : Math.max(1.5, slotPitchMidMm - Ws);

  if (Number(inputs.toothWidth) > 0 && (Ws + Wt) > slotPitchMidMm * 1.18) {
    alerts.push(`⚠️ Slot Width (${Ws} mm) + Tooth Width (${Wt} mm) কোরের পরিধির চেয়ে বেশি দেখাচ্ছে—অনুগ্রহ করে মাপগুলো পুনরায় যাচাই করুন।`);
  }

  // 3. Usable Slot Area (Accounting for Wedge + Slot Liner Paper)
  const hEff = Math.max(2.0, Hs - 1.8);
  const wEff = Math.max(1.5, Ws - 0.7);
  const grossSlotArea = Hs * Ws;
  const usableSlotArea = hEff * wEff * 0.88;

  // 4. Core Capacity Power Estimate (Esson Output Coefficient C0)
  const is3Ph = motorType === '3ph_induction' || String(inputs.phase || '') === '3';
  const isSub = motorType === 'submersible' || duty === 'submersible';
  const isFan = motorType === 'fan_motor';

  let c0 = is3Ph ? 1.75 : 1.32;
  if (isSub) c0 = is3Ph ? 2.40 : 1.95;
  if (isFan) c0 = 0.65;
  if (duty === 'heavy') c0 *= 0.88;

  const syncRps = (2 * freq) / poles;
  const dM = D / 1000;
  const lM = L / 1000;
  const coreKva = c0 * dM * dM * lM * syncRps * 60;
  const coreEff = isFan ? 0.62 : (is3Ph ? (coreKva > 4 ? 0.86 : 0.82) : 0.74);
  const corePf = isFan ? 0.90 : (is3Ph ? 0.84 : 0.86);
  const coreRatedW = coreKva * 1000 * coreEff * corePf;

  const targetPowerW = Number(inputs.targetPower) > 0
    ? (inputs.targetUnit === 'kw'
        ? Number(inputs.targetPower) * 1000
        : (inputs.targetUnit === 'w' ? Number(inputs.targetPower) : Number(inputs.targetPower) * 745.7))
    : coreRatedW;

  const powerRatio = targetPowerW / Math.max(1, coreRatedW);
  let coreCapStatus = 'Matched';
  if (Number(inputs.targetPower) > 0) {
    if (powerRatio > 1.25) {
      coreCapStatus = 'Core Undersized';
      alerts.push(`🚨 Core Overload Warning: এই কোরের নিরাপদ ক্ষমতা ~${(coreRatedW / 745.7).toFixed(2)} HP (${(coreRatedW / 1000).toFixed(2)} kW), কিন্তু আপনি ${(targetPowerW / 745.7).toFixed(2)} HP চাইছেন—মোটর অতিরিক্ত গরম হতে পারে!`);
    } else if (powerRatio < 0.65) {
      coreCapStatus = 'Oversized Core';
      alerts.push(`ℹ️ Core Oversized: এই কোর দিয়ে ~${(coreRatedW / 745.7).toFixed(2)} HP পর্যন্ত নেওয়া সম্ভব, তাই বর্তমান ডিজাইন খুব ঠান্ডা (Cool) চলবে।`);
    }
  }
  checks.push({
    label: 'Core Est. Capacity',
    value: `${(coreRatedW / 745.7).toFixed(2)} HP (${(coreRatedW / 1000).toFixed(2)} kW)`,
    status: coreCapStatus
  });

  // 5. Magnetic Flux & Tooth Flux Density Check
  const bav = isFan ? 0.34 : (isSub ? 0.50 : (duty === 'heavy' ? 0.44 : 0.48));
  const polePitchM = (Math.PI * dM) / poles;
  const kStack = 0.94;
  let fluxWb = bav * polePitchM * lM * kStack;

  const teethPerPole = (slots / poles) * 0.64;
  const toothAreaM2 = (Wt / 1000) * lM * kStack * teethPerPole;
  let btPeak = toothAreaM2 > 0 ? (fluxWb / toothAreaM2) : 1.5;

  // Auto-optimize flux if tooth saturation > 1.75 T
  if (btPeak > 1.75) {
    const scaleDown = 1.68 / btPeak;
    fluxWb *= scaleDown;
    btPeak = 1.68;
    alerts.push(`⚠️ High Tooth Density এড়াতে Flux অপ্টিমাইজ করে দাঁতের ফ্লাক্স ঘনত্ব ~1.68 T-তে নিরাপদ রাখা হয়েছে (টার্ন সামান্য বাড়বে)।`);
  }
  checks.push({
    label: 'Tooth Flux Density',
    value: `${btPeak.toFixed(2)} T`,
    status: btPeak <= 1.72 ? 'Safe (≤1.75 T)' : 'Near Limit'
  });

  return {
    D, L, OD, slots, Hs, Ws, Wt, poles, duty, freq,
    is3Ph, isSub, isFan,
    airGapMm, airGapStatus,
    slotPitchBoreMm,
    grossSlotArea, usableSlotArea,
    coreRatedW, targetPowerW, coreCapStatus,
    coreEff, corePf,
    polePitchM, fluxWb, btPeak,
    alerts, checks
  };
}

function design3PhFromCore(inputs, motorType, geo) {
  const { slots, poles, freq, fluxWb, polePitchM, L, usableSlotArea, targetPowerW, coreEff, corePf, isSub, duty, alerts, checks } = geo;
  if (slots % 3 !== 0) {
    throw new Error(`3-Phase মোটরে Stator Slots (${slots}) অবশ্যই ৩ দ্বারা বিভাজ্য হতে হবে (যেমন 24, 36, 48)।`);
  }

  const voltageL = Number(inputs.voltage) || 400;
  const rawConn = String(inputs.connection || '').trim().toLowerCase();
  let conn = { key: 'Y', base: 'star', parallelCircuits: 1, label: 'Star (Y)' };
  if (rawConn.includes('2y')) conn = { key: '2Y', base: 'star', parallelCircuits: 2, label: 'Double Star (2Y)' };
  else if (rawConn.includes('2d')) conn = { key: '2D', base: 'delta', parallelCircuits: 2, label: 'Double Delta (2Δ)' };
  else if (rawConn.includes('delta') || rawConn === 'd') conn = { key: 'D', base: 'delta', parallelCircuits: 1, label: 'Delta (Δ)' };
  else if (!rawConn && targetPowerW > 2300) conn = { key: 'D', base: 'delta', parallelCircuits: 1, label: 'Delta (Δ)' };

  const rawLayer = String(inputs.windingLayer || '').trim().toLowerCase();
  const layer = (rawLayer === 'double' || (!rawLayer && (targetPowerW >= 6500 || slots >= 36))) ? 'double' : 'single';

  const tauSlots = slots / poles;
  const q = slots / (3 * poles);
  const slotAngleDeg = (180 * poles) / slots;
  const kd = Math.sin(degToRad((Math.max(1, q) * slotAngleDeg) / 2)) / (Math.max(1, q) * Math.sin(degToRad(slotAngleDeg / 2)));

  let coilSpan = Math.round(tauSlots);
  let pitchStr = `1-${coilSpan + 1} (Full Pitch)`;
  let coilsPerGroup = 1;

  if (layer === 'double') {
    coilSpan = Math.max(2, Math.round(tauSlots * 0.833));
    if (coilSpan >= tauSlots && tauSlots >= 4) coilSpan = Math.floor(tauSlots) - 1;
    pitchStr = `1-${coilSpan + 1} (Short-Pitched ${coilSpan}/${Math.round(tauSlots)})`;
    coilsPerGroup = Math.max(1, Math.round(q));
  } else if (Math.round(q) >= 4 && Math.round(q) % 2 === 0) {
    const steps = Math.round(q) / 2;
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
  } else if (Math.round(q) === 3) {
    const spO = Math.max(3, Math.round(tauSlots));
    const spI = Math.max(2, spO - 2);
    coilSpan = (spO + spI) / 2;
    pitchStr = `1-${spI + 1}, 1-${spO + 1} (Half-Coiled 2+1)`;
    coilsPerGroup = 1.5;
  }

  const kp = Math.sin(degToRad(((coilSpan / tauSlots) * 180) / 2));
  const kw = kd * kp;

  const vPhase = conn.base === 'star' ? (voltageL / Math.sqrt(3)) : voltageL;
  const turnsPerPhaseSeries = Math.max(24, Math.round((vPhase * 0.95) / (4.44 * freq * fluxWb * kw)));
  const coilsPerPhase = layer === 'double' ? (slots / 3) : (slots / 6);
  const totalCoils = layer === 'double' ? slots : (slots / 2);
  const turnsPerCoil = Math.max(1, Math.round((turnsPerPhaseSeries * conn.parallelCircuits) / coilsPerPhase));

  const iLineEst = targetPowerW / (Math.sqrt(3) * voltageL * coreEff * corePf);
  const iPhaseEst = conn.base === 'delta' ? (iLineEst / Math.sqrt(3)) : iLineEst;
  const iCoil = iPhaseEst / conn.parallelCircuits;

  const effSlotArea = usableSlotArea * (layer === 'double' ? 0.92 : 1.0);
  const conductorsPerSlot = layer === 'double' ? (turnsPerCoil * 2) : turnsPerCoil;
  const maxCuAreaPerSlot = effSlotArea * 0.44;
  const maxWireAreaSlot = maxCuAreaPerSlot / Math.max(1, conductorsPerSlot);

  const jTarget = isSub ? 7.2 : (duty === 'heavy' ? 4.3 : 4.8);
  const desiredWireArea = iCoil / jTarget;
  const chosenWireArea = Math.min(desiredWireArea, maxWireAreaSlot * 1.04);

  if (desiredWireArea > maxWireAreaSlot * 1.12) {
    alerts.push(`⚠️ Slot Space Limit: খাঁজের জায়গা (${geo.grossSlotArea.toFixed(1)} mm²) ছোট হওয়ায় ফিট হওয়ার মতো সর্বোচ্চ তার নেওয়া হয়েছে। প্রয়োজনে Single Layer বা Star (Y) চেক করুন।`);
  }

  const wire = selectWireForArea(chosenWireArea, 1.35);
  const fillPct = ((wire.totalArea * conductorsPerSlot) / effSlotArea) * 100;
  const actualJ = iCoil / Math.max(0.01, wire.totalArea);

  let fillStatus = 'Optimal';
  if (fillPct > 48) {
    fillStatus = 'Tight Fit';
    alerts.push(`⚠️ Slot Fill Factor ${fillPct.toFixed(1)}% (>45%): কয়েল একটু টাইট হতে পারে—পাতলা Class F Nomex/Mylar পেপার দিন।`);
  } else if (fillPct < 24) {
    fillStatus = 'Loose / Ample';
  }
  checks.push({ label: 'Slot Fill Factor', value: `${fillPct.toFixed(1)}%`, status: fillStatus });
  checks.push({ label: 'Current Density (J)', value: `${actualJ.toFixed(2)} A/mm²`, status: actualJ <= (isSub ? 8 : 5.5) ? 'Safe' : 'High' });

  const overhang = layer === 'double' ? 2.45 : 2.65;
  const mltM = (2 * (L / 1000)) + (overhang * polePitchM * (coilSpan / tauSlots)) + 0.07;
  const totalLenM = Number((turnsPerCoil * totalCoils * mltM).toFixed(1));
  const perPhaseLenM = Number((totalLenM / 3).toFixed(1));
  const totalWeightG = Math.round(totalLenM * wire.gramPerM);
  const perPhaseWeightG = Math.round(totalWeightG / 3);
  const rPhase20 = Number(((perPhaseLenM * wire.ohmPerM20) / Math.pow(conn.parallelCircuits, 2)).toFixed(3));
  const rLine20 = Number((conn.base === 'star' ? (2 * rPhase20) : ((2 / 3) * rPhase20)).toFixed(3));

  return {
    stage: 6,
    isThreePhase: true,
    phase: 3,
    motorTypeLabel: isSub ? '3-Phase Submersible Pump Motor' : '3-Phase Induction Motor',
    methodLabel: 'Method C (No Old Winding — Core Design)',
    ratings: {
      power: `${(targetPowerW / 745.7).toFixed(2)} HP (${(targetPowerW / 1000).toFixed(2)} kW)`,
      voltage: `${voltageL} V (3-Ph, ${freq} Hz)`,
      estLineCurrent: `${iLineEst.toFixed(2)} A (Phase: ${iPhaseEst.toFixed(2)} A)`,
      poles: `${poles}-Pole (${Math.round((120 * freq) / poles)} RPM Sync)`,
      slots: `${slots} Slots | Fill ${fillPct.toFixed(0)}%`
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
      coilPitch: pitchStr,
      kd: Number(kd.toFixed(4)),
      kp: Number(kp.toFixed(4)),
      kw: Number(kw.toFixed(4)),
      turnsPerCoil,
      coilsPerPhase,
      totalCoils,
      groupsPerPhase: poles,
      coilsPerGroup: Number(coilsPerGroup.toFixed(1)),
      swg: `${wire.swg} SWG (${wire.mm} mm)`,
      parallelStrands: `${wire.parallel}× Strand`,
      totalAreaMm2: wire.totalArea,
      perPhaseLenM,
      perPhaseWeightG,
      rPhase20,
      rPhase75: Number((rPhase20 * 1.216).toFixed(3)),
      rLine20,
      rLine75: Number((rLine20 * 1.216).toFixed(3)),
      groupConnection: `Series (${poles} Groups/Phase — Finish-to-Finish)`,
      terminalGuide: conn.base === 'star'
        ? 'Star (Y): Join U2-V2-W2 together; Supply L1-L2-L3 to U1-V1-W1'
        : 'Delta (Δ): Join U1-W2 (L1), V1-U2 (L2), W1-V2 (L3) — 6 leads for Y-Δ Starter'
    },
    totals: {
      totalLengthM: totalLenM,
      totalCopperKg: Number((totalWeightG / 1000).toFixed(3)),
      insulationGrade: isSub ? 'PVC / Poly Submersible' : 'Class F (155°C)'
    },
    coreValidation: {
      airGapMm: Number(geo.airGapMm.toFixed(2)),
      corePowerHp: Number((geo.coreRatedW / 745.7).toFixed(2)),
      corePowerKw: Number((geo.coreRatedW / 1000).toFixed(2)),
      toothFluxT: Number(geo.btPeak.toFixed(2)),
      slotFillPct: Number(fillPct.toFixed(1)),
      currentDensity: Number(actualJ.toFixed(2)),
      checks
    },
    alerts,
    testing: [
      '১. Megger Test: 500V/1000V মেগারে Phase-to-Body এবং Phase-to-Phase ≥ 100 MΩ হতে হবে।',
      '২. Resistance Balance: U1-U2, V1-V2, W1-W2 রেজিস্ট্যান্স ±3%-এর মধ্যে সমান হতে হবে।',
      conn.base === 'star'
        ? '৩. Star Connection: U2-V2-W2 শর্ট করে Star Point বানান ও U1-V1-W1-এ R-Y-B দিন।'
        : '৩. Delta Connection: U1-W2, V1-U2, W1-V2 শর্ট করুন বা ৬টি লিড স্টার-ডেল্টা স্টার্টারে দিন।',
      '৪. No-Load Trial: নতুন ডিজাইন প্রথমবার চালিয়ে ১০ মিনিট কোর তাপমাত্রা ও ৩-ফেজ নো-লোড কারেন্ট (FLC-এর ২৫–৪০%) মাপুন।'
    ]
  };
}

function design1PhFromCore(inputs, motorType, geo) {
  const { slots, poles, freq, fluxWb, polePitchM, L, usableSlotArea, targetPowerW, coreEff, corePf, isSub, isFan, duty, alerts, checks } = geo;
  const voltage = Number(inputs.voltage) || 230;

  const isCapStart = motorType === '1ph_cap_start';
  const isDualCap = motorType === '1ph_cap_start_run';

  const kwMain = isFan ? 0.90 : 0.82;
  const turnsPerPoleMain = Math.max(25, Math.round((voltage * 0.93) / (4.44 * freq * fluxWb * kwMain * poles)));
  const coilsPerPoleMain = isFan ? 1 : Math.max(1, Math.floor((slots / poles) * 0.34));
  const turnsPerCoilMain = Math.max(1, Math.round(turnsPerPoleMain / coilsPerPoleMain));

  const iLineEst = targetPowerW / (voltage * coreEff * corePf);
  const jTarget = isSub ? 7.2 : (duty === 'heavy' ? 4.3 : 4.8);

  const mainSlotQuota = usableSlotArea * 0.65;
  const maxMainWireArea = (mainSlotQuota * 0.44) / Math.max(1, turnsPerCoilMain);
  const mainWire = selectWireForArea(Math.min(iLineEst / jTarget, maxMainWireArea * 1.05), 1.25);

  const auxRatio = isFan ? 0.92 : (isCapStart ? 1.08 : 1.15);
  const turnsPerPoleAux = Math.max(25, Math.round(turnsPerPoleMain * auxRatio));
  const coilsPerPoleAux = isFan ? 1 : Math.max(1, Math.floor((slots / poles) * 0.16));
  const turnsPerCoilAux = Math.max(1, Math.round(turnsPerPoleAux / coilsPerPoleAux));

  const auxSlotQuota = usableSlotArea * 0.35;
  const maxAuxWireArea = (auxSlotQuota * 0.44) / Math.max(1, turnsPerCoilAux);
  const auxDesiredArea = mainWire.totalArea * (isFan ? 0.90 : (isCapStart ? 0.55 : 0.65));
  const auxWire = selectWireForArea(Math.min(auxDesiredArea, maxAuxWireArea * 1.05), 1.05);

  const mainSlotsUsed = coilsPerPoleMain * 2 * poles;
  const auxSlotsUsed = coilsPerPoleAux * 2 * poles;
  const avgConductorsMain = (turnsPerCoilMain * mainSlotsUsed) / slots;
  const avgConductorsAux = (turnsPerCoilAux * auxSlotsUsed) / slots;
  const fillPct = (((avgConductorsMain * mainWire.totalArea) + (avgConductorsAux * auxWire.totalArea)) / usableSlotArea) * 100;
  const actualJ = iLineEst / Math.max(0.01, mainWire.totalArea);

  if (fillPct > 47) {
    alerts.push(`⚠️ Slot Fill Factor ${fillPct.toFixed(1)}%: খাঁজ একটু টাইট হতে পারে—পাতলা পেপার ব্যবহার করুন।`);
  }
  checks.push({ label: 'Slot Fill Factor', value: `${fillPct.toFixed(1)}%`, status: fillPct <= 45 ? 'Optimal' : 'Tight Fit' });
  checks.push({ label: 'Current Density (J)', value: `${actualJ.toFixed(2)} A/mm²`, status: actualJ <= (isSub ? 8 : 5.5) ? 'Safe' : 'High' });

  const slotPitch = Math.max(2, Math.round(slots / poles));
  const mainPitch = isFan ? '1-2 (Salient Pole)' : (slotPitch >= 6 ? `1-${slotPitch - 2}, 1-${slotPitch}` : `1-${slotPitch}`);
  const auxPitch = isFan ? '1-2 (Inner Winding)' : `1-${slotPitch}`;

  const mltM = (2 * (L / 1000)) + (2.5 * polePitchM) + 0.06;
  const mainLenM = Number((turnsPerPoleMain * poles * mltM).toFixed(1));
  const auxLenM = Number((turnsPerPoleAux * poles * (mltM * 0.92)).toFixed(1));
  const mainWeightG = Math.round(mainLenM * mainWire.gramPerM);
  const auxWeightG = Math.round(auxLenM * auxWire.gramPerM);

  let runCap = 'Not Required';
  let startCap = 'Not Required';
  let capType = 'Permanent Split Capacitor (Run)';
  const rawRunUf = (targetPowerW * coreEff * 1000) / (2 * Math.PI * freq * Math.pow(voltage, 2) * 0.35);
  const runUf = snapCapacitorUf(Math.max(1.5, Math.min(80, isFan ? 2.5 : rawRunUf)));

  if (isCapStart) {
    capType = 'Capacitor Start (Centrifugal Switch)';
    startCap = `${snapCapacitorUf(Math.max(40, (targetPowerW / 745.7) * 75))} µF / 275V AC`;
  } else if (isDualCap) {
    capType = 'Dual Capacitor (Start + Run)';
    runCap = `${runUf} µF / 440V AC`;
    startCap = `${snapCapacitorUf(Math.max(50, (targetPowerW / 745.7) * 65))} µF / 275V AC`;
  } else {
    runCap = `${runUf} µF / 440V AC`;
  }

  return {
    stage: 6,
    isThreePhase: false,
    phase: 1,
    motorTypeLabel: isFan ? '1-Phase Ceiling / Table Fan' : (isSub ? '1-Phase Submersible Motor' : '1-Phase Induction Motor'),
    methodLabel: 'Method C (No Old Winding — Core Design)',
    ratings: {
      power: `${(targetPowerW / 745.7).toFixed(2)} HP (${(targetPowerW / 1000).toFixed(2)} kW)`,
      voltage: `${voltage} V (1-Ph, ${freq} Hz)`,
      estLineCurrent: `${iLineEst.toFixed(2)} A`,
      poles: `${poles}-Pole (${Math.round((120 * freq) / poles)} RPM Sync)`,
      slots: `${slots} Slots | Fill ${fillPct.toFixed(0)}%`
    },
    mainWinding: {
      coilPitch: mainPitch,
      turnsPerCoil: turnsPerCoilMain,
      turnsPerPole: turnsPerPoleMain,
      coilsPerPole: coilsPerPoleMain,
      swg: `${mainWire.swg} SWG (${mainWire.mm} mm)`,
      parallel: `${mainWire.parallel}× Strand`,
      totalAreaMm2: mainWire.totalArea,
      wireLengthM: mainLenM,
      copperWeightG: mainWeightG,
      resistance20C: Number((mainLenM * mainWire.ohmPerM20).toFixed(2)),
      resistance75C: Number((mainLenM * mainWire.ohmPerM20 * 1.216).toFixed(2)),
      connection: `Series (${poles} Pole Groups — Finish-to-Finish)`
    },
    auxWinding: {
      coilPitch: auxPitch,
      turnsPerCoil: turnsPerCoilAux,
      turnsPerPole: turnsPerPoleAux,
      coilsPerPole: coilsPerPoleAux,
      swg: `${auxWire.swg} SWG (${auxWire.mm} mm)`,
      parallel: `${auxWire.parallel}× Strand`,
      totalAreaMm2: auxWire.totalArea,
      wireLengthM: auxLenM,
      copperWeightG: auxWeightG,
      resistance20C: Number((auxLenM * auxWire.ohmPerM20).toFixed(2)),
      resistance75C: Number((auxLenM * auxWire.ohmPerM20 * 1.216).toFixed(2)),
      connection: `Series (${poles} Pole Groups, 90° Elec. Shifted)`
    },
    capacitor: {
      type: capType,
      runCap,
      startCap
    },
    totals: {
      totalLengthM: Number((mainLenM + auxLenM).toFixed(1)),
      totalCopperKg: Number(((mainWeightG + auxWeightG) / 1000).toFixed(3)),
      insulationGrade: isSub ? 'PVC / Poly Submersible' : 'Class F (155°C)'
    },
    coreValidation: {
      airGapMm: Number(geo.airGapMm.toFixed(2)),
      corePowerHp: Number((geo.coreRatedW / 745.7).toFixed(2)),
      corePowerKw: Number((geo.coreRatedW / 1000).toFixed(2)),
      toothFluxT: Number(geo.btPeak.toFixed(2)),
      slotFillPct: Number(fillPct.toFixed(1)),
      currentDensity: Number(actualJ.toFixed(2)),
      checks
    },
    alerts,
    testing: [
      '১. Continuity Check: Main ও Aux রেজিস্ট্যান্স মাপুন—Aux সাধারণত Main-এর তুলনায় বেশি হবে।',
      '২. Megger Insulation Test: 500V DC মেগারে Winding বনাম Body ≥ 50 MΩ হতে হবে।',
      '৩. Capacitor Check: সঠিক ভ্যালুর Capacitor (440V AC) লাগিয়ে ৩–৪ তারের কানেকশন নিশ্চিত করুন।',
      '৪. Thermal Trial Run: প্রথমবার ১০ মিনিট চালিয়ে নো-লোড কারেন্ট ও কোর গরম হচ্ছে কি না পরীক্ষা করুন।'
    ]
  };
}

function calculateFromEmptyCore(payload) {
  const { motorType, inputs } = payload;
  const freq = Number(inputs.freq) || 50;
  const geo = validateCoreGeometry(inputs, motorType, freq);

  if (geo.is3Ph) {
    return design3PhFromCore(inputs, motorType, geo);
  }
  return design1PhFromCore(inputs, motorType, geo);
}

module.exports = {
  calculateFromEmptyCore
};