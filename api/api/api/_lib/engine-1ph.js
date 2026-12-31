const { findSwgByNumber, findSwgByMm, selectWireForArea } = require('./swg-wire-db');

const STD_CAP_RUN_UF = [1.5, 2, 2.2, 2.5, 3.15, 4, 5, 6, 8, 10, 12.5, 15, 20, 25, 30, 35, 40, 45, 50, 60];
const STD_CAP_START_UF = [40, 50, 60, 80, 100, 120, 150, 200, 250, 300];

function pickClosestCap(targetUf, stdList) {
  let best = stdList[0];
  let diff = Infinity;
  for (const c of stdList) {
    const d = Math.abs(c - targetUf);
    if (d < diff) {
      diff = d;
      best = c;
    }
  }
  return best;
}

function getMotorDisplayName(motorType) {
  const map = {
    '1ph_cap_run': 'Single Phase Capacitor Run (PSC)',
    '1ph_cap_start': 'Single Phase Capacitor Start (CSIR)',
    '1ph_cap_start_run': 'Single Phase Dual Capacitor (Start + Run)',
    'submersible': '1-Phase Submersible Pump Motor',
    'fan_motor': 'Ceiling / Table Fan Motor (1-Phase)'
  };
  return map[motorType] || 'Single Phase Induction Motor';
}

function buildConcentricPitches(slots, poles, isFan) {
  const spp = slots / poles;
  if (isFan || spp <= 2.5) {
    const span = Math.max(1, Math.round(spp));
    return {
      coilsPerGroup: 1,
      mainPitch: `1-${span + 1}`,
      auxPitch: `1-${span + 1}`,
      avgSpan: span
    };
  }

  if (spp >= 9) {
    // 3 concentric coils per pole (e.g. 24-slot 2-pole spp=12 -> 1-8, 1-10, 1-12)
    const outer = Math.round(spp);
    const mid = Math.max(4, outer - 2);
    const inner = Math.max(2, outer - 4);
    const auxOuter = Math.max(4, outer - 1);
    const auxInner = Math.max(2, auxOuter - 2);
    return {
      coilsPerGroup: 3,
      mainPitch: `1-${inner}, 1-${mid}, 1-${outer}`,
      auxPitch: `1-${auxInner}, 1-${auxOuter}`,
      avgSpan: (inner + mid + outer - 3) / 3
    };
  }

  if (spp >= 5) {
    // 2 concentric coils per pole (e.g. 24-slot 4-pole spp=6 -> 1-4, 1-6)
    const outer = Math.round(spp);
    const inner = Math.max(2, outer - 2);
    return {
      coilsPerGroup: 2,
      mainPitch: `1-${inner}, 1-${outer}`,
      auxPitch: `1-${inner}, 1-${outer}`,
      avgSpan: (inner + outer - 2) / 2
    };
  }

  const span = Math.max(2, Math.round(spp));
  return {
    coilsPerGroup: 1,
    mainPitch: `1-${span}`,
    auxPitch: `1-${span}`,
    avgSpan: span - 1
  };
}

function distributeTurnsAcrossCoils(totalTurnsPerPole, coilsPerGroup) {
  if (coilsPerGroup <= 1) return [Math.round(totalTurnsPerPole)];
  if (coilsPerGroup === 2) {
    const outer = Math.round(totalTurnsPerPole * 0.56);
    const inner = Math.max(1, Math.round(totalTurnsPerPole) - outer);
    return [inner, outer];
  }
  const outer = Math.round(totalTurnsPerPole * 0.40);
  const mid = Math.round(totalTurnsPerPole * 0.34);
  const inner = Math.max(1, Math.round(totalTurnsPerPole) - outer - mid);
  return [inner, mid, outer];
}

function estimateCapacitorSpec(motorType, powerW, voltage, freq, iAux, kRatio) {
  if (motorType === 'fan_motor') {
    const uf = pickClosestCap(Math.max(1.5, (powerW / 75) * 2.5), STD_CAP_RUN_UF);
    return {
      type: 'Permanent Run Capacitor (MPP)',
      runCap: `${uf} µF / 440 VAC`,
      startCap: 'Not Required'
    };
  }

  const runUfRaw = ((iAux * 1e6) / (2 * Math.PI * freq * voltage * Math.max(1.05, kRatio * 0.92)));
  const runUf = pickClosestCap(Math.max(4, Math.min(60, runUfRaw)), STD_CAP_RUN_UF);
  const hp = powerW / 745.7;
  const startUf = pickClosestCap(Math.max(40, Math.min(300, hp * 110)), STD_CAP_START_UF);

  if (motorType === '1ph_cap_start') {
    return {
      type: 'Start Capacitor (Electrolytic + Centrifugal Switch)',
      runCap: 'Not Required',
      startCap: `${startUf} µF / 275–330 VAC`
    };
  }
  if (motorType === '1ph_cap_start_run') {
    return {
      type: 'Two-Value Dual Capacitor (CSCR)',
      runCap: `${runUf} µF / 440 VAC`,
      startCap: `${startUf} µF / 275–330 VAC (via Switch)`
    };
  }
  return {
    type: 'Permanent Run Capacitor (PSC / Oil-Filled MPP)',
    runCap: `${runUf} µF / 440 VAC`,
    startCap: 'Not Required'
  };
}

function buildTestingInstructions(is1PhCapStart) {
  return [
    '১. Insulation Resistance (Megger Test): 500V DC Megger দিয়ে Main ও Aux বনাম Motor Body মাপুন — মান কমপক্ষে ≥ 100 MΩ (Submersible হলে ≥ 20 MΩ) হতে হবে।',
    '২. Main বনাম Auxiliary Leakage Test: Main ও Aux আলাদা কয়েলের মধ্যে মেগার টেস্ট করুন (কোনো শর্ট থাকা যাবে না)।',
    '৩. Winding Continuity & Resistance: ডিজিটাল মিটারে Main ও Aux কয়েলের Ω চেক করুন; সাধারণত Aux রেজিস্ট্যান্স Main থেকে বেশি হবে।',
    is1PhCapStart
      ? '৪. Centrifugal Switch Check: মোটর ৭৫% স্পিডে উঠলে Start Capacitor বিচ্ছিন্ন হচ্ছে কিনা অ্যাম্পিয়ার মিটার দিয়ে নিশ্চিত করুন।'
      : '৪. Capacitor Test: ক্যাপাসিটর মিটার দিয়ে µF যাচাই করুন এবং কানেকশন শেষে নো-লোড কারেন্ট (FLC-এর ৩০–৪৫%) দেখুন।',
    '৫. Rotation Reversal: মোটরের ঘূর্ণন উল্টাতে চাইলে শুধু Auxiliary (অথবা শুধু Main) দুই প্রান্তের সংযোগ অদলবদল করুন।'
  ];
}

function calculateSinglePhase(payload) {
  const { motorType, method, inputs } = payload;
  const alerts = [];

  const isFan = motorType === 'fan_motor';
  const isSub = motorType === 'submersible';
  const isCapStartOnly = motorType === '1ph_cap_start';

  // ==================== METHOD A (NAMEPLATE) ====================
  if (method === 'A') {
    const rawPower = Number(inputs.power);
    const pUnit = inputs.powerUnit || 'hp';
    const powerW = pUnit === 'kw' ? rawPower * 1000 : (pUnit === 'w' ? rawPower : rawPower * 745.7);
    const voltage = Number(inputs.voltage) || 230;
    const freq = Number(inputs.freq) || 50;
    const poles = Number(inputs.poles) || (isFan ? 14 : 4);
    const slots = Number(inputs.slots) || (isFan ? 28 : 24);

    if (slots % poles !== 0 && !isFan) {
      alerts.push(`⚠️ Slots (${slots}) ও Poles (${poles}) পুরোপুরি বিভাজ্য নয়—Asymmetric coil distribution ব্যবহার হবে।`);
    }

    // Efficiency & Power Factor estimate
    let eff = 0.76;
    if (isFan) eff = 0.56;
    else if (powerW < 400) eff = 0.66;
    else if (powerW > 1400) eff = 0.81;

    const pf = isCapStartOnly ? 0.78 : (isFan ? 0.90 : 0.88);
    const iLine = (Number(inputs.current) > 0) ? Number(inputs.current) : (powerW / (voltage * eff * pf));

    // Current split & current density (A/mm²)
    let iMain, iAux, jMain, jAux, kRatio;
    if (isFan) {
      iMain = iLine * 0.68;
      iAux = iLine * 0.55;
      jMain = 4.0;
      jAux = 4.0;
      kRatio = 1.08;
    } else if (isSub) {
      iMain = iLine * 0.82;
      iAux = iLine * 0.36;
      jMain = 7.2; // Water-cooled submersible allows higher J
      jAux = 8.0;
      kRatio = 1.25;
    } else if (isCapStartOnly) {
      iMain = iLine;
      iAux = iLine * 0.60; // Short-time starting duty
      jMain = 4.8;
      jAux = 10.5;
      kRatio = 1.32;
    } else {
      iMain = iLine * 0.80;
      iAux = iLine * 0.38;
      jMain = 4.8;
      jAux = 5.4;
      kRatio = 1.28;
    }

    // Empirical D^2*L sizing for EMF turns
    let dMm, lMm, bav;
    if (isFan) {
      dMm = 118;
      lMm = Math.max(12, Math.min(22, (powerW / 75) * 15));
      bav = 0.34;
    } else {
      const kvaInput = (voltage * iLine) / 1000;
      const syncRps = (2 * freq) / poles;
      const co = isSub ? 2.4 : 1.75; // Output coefficient
      const d2lM3 = kvaInput / (co * syncRps * 60);
      const lOverD = isSub ? 2.6 : 0.88;
      dMm = Math.pow((d2lM3 * 1e9) / lOverD, 1 / 3);
      lMm = dMm * lOverD;
      bav = isSub ? 0.48 : 0.45;
    }

    const polePitchM = (Math.PI * (dMm / 1000)) / poles;
    const fluxWb = bav * polePitchM * (lMm / 1000);
    const kwMain = isFan ? 0.94 : 0.85;
    const eMain = voltage * (isFan ? 0.94 : 0.95);
    const totalTurnsMainSeries = Math.max(40, Math.round(eMain / (4.44 * freq * fluxWb * kwMain)));
    const mainTurnsPerPole = Math.round(totalTurnsMainSeries / poles);

    const pitchInfo = buildConcentricPitches(slots, poles, isFan);
    const mainCoilTurnsArr = distributeTurnsAcrossCoils(mainTurnsPerPole, pitchInfo.coilsPerGroup);

    const auxTurnsPerPole = Math.round(mainTurnsPerPole * kRatio);
    const auxCoilCount = isFan ? 1 : Math.max(1, pitchInfo.coilsPerGroup - (pitchInfo.coilsPerGroup === 3 ? 1 : 0));
    const auxCoilTurnsArr = distributeTurnsAcrossCoils(auxTurnsPerPole, auxCoilCount);

    const maxWireDia = isFan ? 0.40 : (powerW > 1800 ? 1.25 : 1.05);
    const mainWire = selectWireForArea(iMain / jMain, maxWireDia);
    const auxWire = selectWireForArea(iAux / jAux, maxWireDia);

    // Mean Length per Turn (MLT in meters)
    const mltM = (2 * (lMm / 1000)) + (2.5 * polePitchM * (pitchInfo.avgSpan / (slots / poles))) + 0.06;
    const totalMainCoils = poles * pitchInfo.coilsPerGroup;
    const totalAuxCoils = poles * auxCoilCount;
    const mainLenM = Number((totalTurnsMainSeries * mltM).toFixed(1));
    const auxLenM = Number(((auxTurnsPerPole * poles) * mltM).toFixed(1));

    const mainWeightG = Math.round(mainLenM * mainWire.gramPerM);
    const auxWeightG = Math.round(auxLenM * auxWire.gramPerM);
    const mainRes20 = Number((mainLenM * mainWire.ohmPerM20).toFixed(2));
    const auxRes20 = Number((auxLenM * auxWire.ohmPerM20).toFixed(2));

    const capSpec = estimateCapacitorSpec(motorType, powerW, voltage, freq, iAux, kRatio);

    return {
      stage: 4,
      motorTypeLabel: getMotorDisplayName(motorType),
      methodLabel: 'Method A (Nameplate Based)',
      ratings: {
        power: `${rawPower} ${pUnit.toUpperCase()} (${(powerW / 1000).toFixed(2)} kW)`,
        voltage: `${voltage} V, ${freq} Hz`,
        estLineCurrent: `${iLine.toFixed(2)} A`,
        poles: `${poles}-Pole (${Math.round((120 * freq) / poles)} RPM Sync)`,
        slots: `${slots} Slots`
      },
      mainWinding: {
        coilPitch: pitchInfo.mainPitch,
        turnsPerCoil: mainCoilTurnsArr.join(' - '),
        turnsPerPole: mainTurnsPerPole,
        totalCoils: totalMainCoils,
        swg: `${mainWire.swg} SWG (${mainWire.mm} mm)`,
        parallel: `${mainWire.parallel}× Strand`,
        totalAreaMm2: mainWire.totalArea,
        connection: `Series (${poles} Pole Groups — Finish-to-Finish / Start-to-Start)`,
        wireLengthM: mainLenM,
        copperWeightG: mainWeightG,
        resistance20C: mainRes20,
        resistance75C: Number((mainRes20 * 1.216).toFixed(2))
      },
      auxWinding: {
        coilPitch: pitchInfo.auxPitch,
        turnsPerCoil: auxCoilTurnsArr.join(' - '),
        turnsPerPole: auxTurnsPerPole,
        totalCoils: totalAuxCoils,
        swg: `${auxWire.swg} SWG (${auxWire.mm} mm)`,
        parallel: `${auxWire.parallel}× Strand`,
        totalAreaMm2: auxWire.totalArea,
        connection: `Series (${poles} Groups, shifted 90° electrical from Main)`,
        wireLengthM: auxLenM,
        copperWeightG: auxWeightG,
        resistance20C: auxRes20,
        resistance75C: Number((auxRes20 * 1.216).toFixed(2))
      },
      capacitor: capSpec,
      totals: {
        totalLengthM: Number((mainLenM + auxLenM).toFixed(1)),
        totalCopperKg: Number(((mainWeightG + auxWeightG) / 1000).toFixed(3)),
        insulationGrade: inputs.insulationClass || 'Class F (155°C)'
      },
      diagramMeta: { slots, poles, mainPitch: pitchInfo.mainPitch, auxPitch: pitchInfo.auxPitch, isFan },
      alerts: [
        'ℹ️ Method A (Nameplate) থেকে পাওয়া ডাইমেনশন আনুমানিক Core-এর ওপর ভিত্তি করে। আসল স্টেটর মাপ থাকলে Method C-তে যাচাই করলে আরও নিখুঁত টার্ন পাবেন।',
        ...alerts
      ],
      testing: buildTestingInstructions(isCapStartOnly || motorType === '1ph_cap_start_run')
    };
  }

  // ==================== METHOD B (OLD WINDING) ====================
  if (method === 'B') {
    const slots = Number(inputs.slots) || 24;
    const poles = Number(inputs.poles) || 4;
    const parallel = Number(inputs.parallel) || 1;
    const gaugeVal = Number(inputs.wireGauge);
    const gaugeUnit = inputs.wireGaugeUnit || 'swg';

    const mainWireBase = gaugeUnit === 'mm' ? findSwgByMm(gaugeVal) : findSwgByNumber(gaugeVal);
    if (!mainWireBase) throw new Error('Invalid Main Wire Gauge.');

    const mainTotalArea = Number((mainWireBase.area * parallel).toFixed(4));
    const equivSingle = selectWireForArea(mainTotalArea, 1.8);

    const parseTurnsSum = (str) => {
      const nums = String(str || '').split(/[^0-9.]+/).map(Number).filter(n => n > 0);
      return nums.length > 0 ? nums.reduce((a, b) => a + b, 0) : 0;
    };

    const mainCoilTurnsSum = parseTurnsSum(inputs.turns);
    const mainTurnsSeries = mainCoilTurnsSum * poles;

    // Estimate MLT using standard frame scale from slot/pole
    const estMltM = isFan ? 0.14 : Math.max(0.24, Math.min(0.60, 0.22 + (slots / 120) + (mainTotalArea * 0.08)));
    const mainLenM = Number((mainTurnsSeries * estMltM).toFixed(1));
    const mainWeightG = Math.round(mainLenM * mainWireBase.gramPerM * parallel);
    const mainRes20 = Number(((mainLenM * mainWireBase.ohmPerM20) / parallel).toFixed(2));

    let auxSection = null;
    const auxTurnsSum = parseTurnsSum(inputs.auxTurns);
    if (auxTurnsSum > 0 || inputs.auxGauge) {
      const auxWireBase = findSwgByNumber(inputs.auxGauge || (mainWireBase.swg + 3));
      const auxTurnsSeries = (auxTurnsSum || Math.round(mainCoilTurnsSum * 1.25)) * poles;
      const auxLenM = Number((auxTurnsSeries * estMltM).toFixed(1));
      const auxWeightG = Math.round(auxLenM * auxWireBase.gramPerM);
      const auxRes20 = Number((auxLenM * auxWireBase.ohmPerM20).toFixed(2));

      const ratio = mainCoilTurnsSum > 0 ? (auxTurnsSum / mainCoilTurnsSum) : 1.25;
      if (ratio < 0.85 || ratio > 2.1) {
        alerts.push(`⚠️ Aux/Main Turns Ratio (${ratio.toFixed(2)}) অস্বাভাবিক—পুরোনো কয়েল গোনা ঠিক আছে কিনা যাচাই করুন।`);
      }

      auxSection = {
        coilPitch: inputs.auxPitch || inputs.pitch,
        turnsPerCoil: inputs.auxTurns || String(Math.round(mainCoilTurnsSum * 1.25)),
        turnsPerPole: auxTurnsSum || Math.round(mainCoilTurnsSum * 1.25),
        totalCoils: poles,
        swg: `${auxWireBase.swg} SWG (${auxWireBase.mm} mm)`,
        parallel: '1× Strand',
        totalAreaMm2: auxWireBase.area,
        connection: '1-Phase Auxiliary Series Group (90° shifted)',
        wireLengthM: auxLenM,
        copperWeightG: auxWeightG,
        resistance20C: auxRes20,
        resistance75C: Number((auxRes20 * 1.216).toFixed(2))
      };
    }

    const totalWeightG = mainWeightG + (auxSection ? auxSection.copperWeightG : 0);
    const totalLenM = Number((mainLenM + (auxSection ? auxSection.wireLengthM : 0)).toFixed(1));
    const capUf = Number(inputs.capUf);

    if (parallel > 1 && equivSingle.parallel === 1) {
      alerts.push(`💡 টিপস: ${parallel}× ${mainWireBase.swg} SWG-এর বদলে সিঙ্গেল ${equivSingle.swg} SWG (${equivSingle.mm} mm) তারের ক্রস-সেকশন সমতুল্য (${equivSingle.totalArea} mm²)।`);
    }

    return {
      stage: 4,
      motorTypeLabel: getMotorDisplayName(motorType),
      methodLabel: 'Method B (Old Winding Verification & Data)',
      ratings: {
        power: 'Based on Existing Winding Data',
        voltage: '230 V, 50 Hz (1-Phase)',
        estLineCurrent: `Max Safe Continuous ~${(mainTotalArea * 5.0).toFixed(1)} A (@ 5 A/mm²)`,
        poles: `${poles}-Pole`,
        slots: `${slots} Slots`
      },
      mainWinding: {
        coilPitch: inputs.pitch,
        turnsPerCoil: inputs.turns,
        turnsPerPole: mainCoilTurnsSum,
        totalCoils: poles,
        swg: `${mainWireBase.swg} SWG (${mainWireBase.mm} mm)`,
        parallel: `${parallel}× Strand`,
        totalAreaMm2: mainTotalArea,
        connection: inputs.connection || '1-Phase Series Group',
        wireLengthM: mainLenM,
        copperWeightG: mainWeightG,
        resistance20C: mainRes20,
        resistance75C: Number((mainRes20 * 1.216).toFixed(2))
      },
      auxWinding: auxSection || {
        coilPitch: inputs.pitch,
        turnsPerCoil: 'Not Entered',
        turnsPerPole: 0,
        totalCoils: 0,
        swg: '—',
        parallel: '—',
        totalAreaMm2: 0,
        connection: 'Enter Aux details in Method B if applicable',
        wireLengthM: 0,
        copperWeightG: 0,
        resistance20C: 0,
        resistance75C: 0
      },
      capacitor: capUf > 0
        ? { type: 'Existing / Specified Capacitor', runCap: `${capUf} µF / 440 VAC`, startCap: isCapStartOnly ? `${capUf} µF / 275 VAC` : '—' }
        : estimateCapacitorSpec(motorType, (mainTotalArea * 5 * 230 * 0.78), 230, 50, mainTotalArea * 2.2, 1.25),
      totals: {
        totalLengthM: totalLenM,
        totalCopperKg: Number((totalWeightG / 1000).toFixed(3)),
        insulationGrade: 'Match Original Winding Class (Class F Recommended)'
      },
      diagramMeta: { slots, poles, mainPitch: inputs.pitch, auxPitch: inputs.auxPitch || inputs.pitch, isFan },
      alerts: [
        'ℹ️ Wire Length ও Copper Weight আনুমানিক Mean Turn Length অনুযায়ী হিসাব করা হয়েছে; পুরোনো কয়েলের আসল ওজনের সাথে ±10% মিলিয়ে তার কিনুন।',
        ...alerts
      ],
      testing: buildTestingInstructions(isCapStartOnly || motorType === '1ph_cap_start_run')
    };
  }

  // ==================== METHOD C (NEW DESIGN FROM CORE) ====================
  const D = Number(inputs.boreId);
  const L = Number(inputs.coreLen);
  const slots = Number(inputs.slots);
  const Hs = Number(inputs.slotDepth);
  const Ws = Number(inputs.slotWidth);
  const Wt = Number(inputs.toothWidth) || ((Math.PI * D) / slots) * 0.48;
  const voltage = Number(inputs.voltage) || 230;
  const poles = Number(inputs.poles) || (isFan ? 14 : 4);
  const freq = 50;
  const duty = inputs.duty || 'standard';

  const bav = duty === 'heavy' ? 0.42 : (duty === 'submersible' ? 0.48 : 0.45);
  const polePitchM = (Math.PI * (D / 1000)) / poles;
  const fluxWb = bav * polePitchM * (L / 1000);

  // Tooth flux density check (B_t max 1.75 T)
  const slotsPerPole = slots / poles;
  const toothAreaM2 = (Wt / 1000) * (L / 1000) * 0.94 * (slotsPerPole * 0.64);
  const btPeak = toothAreaM2 > 0 ? (fluxWb / toothAreaM2) : 1.5;
  if (btPeak > 1.78) {
    alerts.push(`⚠️ High Tooth Flux Density (${btPeak.toFixed(2)} T > 1.75 T): কোর গরম হতে পারে—টার্ন ১০% বাড়ানো নিরাপদ।`);
  }

  const kwMain = isFan ? 0.94 : 0.85;
  const totalTurnsMainSeries = Math.max(40, Math.round((voltage * 0.95) / (4.44 * freq * fluxWb * kwMain)));
  const mainTurnsPerPole = Math.round(totalTurnsMainSeries / poles);

  const pitchInfo = buildConcentricPitches(slots, poles, isFan);
  const mainCoilTurnsArr = distributeTurnsAcrossCoils(mainTurnsPerPole, pitchInfo.coilsPerGroup);

  const kRatio = isFan ? 1.08 : 1.25;
  const auxTurnsPerPole = Math.round(mainTurnsPerPole * kRatio);
  const auxCoilCount = isFan ? 1 : Math.max(1, pitchInfo.coilsPerGroup - (pitchInfo.coilsPerGroup === 3 ? 1 : 0));
  const auxCoilTurnsArr = distributeTurnsAcrossCoils(auxTurnsPerPole, auxCoilCount);

  // Slot Fill capacity & Power calculation
  const slotAreaMm2 = Hs * Ws;
  const usableSlotAreaMm2 = slotAreaMm2 * 0.78; // Minus liner paper
  const maxCopperAreaPerSlot = usableSlotAreaMm2 * 0.42; // 42% space factor for round wire
  const avgTurnsInSlot = mainTurnsPerPole / Math.max(1, pitchInfo.coilsPerGroup);
  const maxWireAreaFromSlot = maxCopperAreaPerSlot / Math.max(1, avgTurnsInSlot);

  // Estimated motor power from Core Volume D^2*L
  const syncRps = (2 * freq) / poles;
  const co = duty === 'submersible' ? 2.3 : 1.65;
  const estKva = co * Math.pow(D / 1000, 2) * (L / 1000) * syncRps * 60;
  const estPowerW = estKva * 1000 * 0.76;
  const targetPowerW = Number(inputs.targetPower) > 0
    ? (inputs.targetUnit === 'kw' ? Number(inputs.targetPower) * 1000 : Number(inputs.targetPower) * 745.7)
    : estPowerW;

  const iLineEst = targetPowerW / (voltage * 0.76 * 0.88);
  const jMain = duty === 'submersible' ? 7.2 : (duty === 'heavy' ? 4.2 : 4.8);
  const desiredWireArea = (iLineEst * 0.80) / jMain;

  const chosenMainArea = Math.min(desiredWireArea, maxWireAreaFromSlot * 1.05);
  if (desiredWireArea > maxWireAreaFromSlot * 1.08) {
    alerts.push(`⚠️ Slot Space Limit: খাঁজের জায়গা (${slotAreaMm2.toFixed(1)} mm²) অনুযায়ী সর্বোচ্চ নিরাপদ তার সাইজ নির্ধারণ করা হয়েছে (Fill Factor ≤ 44%)।`);
  }

  const mainWire = selectWireForArea(chosenMainArea, 1.25);
  const auxWire = selectWireForArea(chosenMainArea * 0.55, 1.15);

  const mltM = (2 * (L / 1000)) + (2.5 * polePitchM * (pitchInfo.avgSpan / (slots / poles))) + 0.06;
  const mainLenM = Number((totalTurnsMainSeries * mltM).toFixed(1));
  const auxLenM = Number(((auxTurnsPerPole * poles) * mltM).toFixed(1));
  const mainWeightG = Math.round(mainLenM * mainWire.gramPerM);
  const auxWeightG = Math.round(auxLenM * auxWire.gramPerM);
  const mainRes20 = Number((mainLenM * mainWire.ohmPerM20).toFixed(2));
  const auxRes20 = Number((auxLenM * auxWire.ohmPerM20).toFixed(2));

  const actualSlotFillPct = ((mainWire.totalArea * avgTurnsInSlot) / usableSlotAreaMm2) * 100;
  if (actualSlotFillPct > 48) {
    alerts.push(`⚠️ Slot Fill Factor ${actualSlotFillPct.toFixed(0)}% (খাঁজে তার ঢুকানো একটু টাইট হতে পারে — পাতলা ১টি স্লট পেপার ব্যবহার করুন)।`);
  }

  const capSpec = estimateCapacitorSpec(motorType, targetPowerW, voltage, freq, iLineEst * 0.38, kRatio);

  return {
    stage: 4,
    motorTypeLabel: getMotorDisplayName(motorType),
    methodLabel: 'Method C (New Design from Stator/Rotor Core)',
    ratings: {
      power: `Est. ${(targetPowerW / 745.7).toFixed(2)} HP (${(targetPowerW / 1000).toFixed(2)} kW)`,
      voltage: `${voltage} V, ${freq} Hz`,
      estLineCurrent: `${iLineEst.toFixed(2)} A`,
      poles: `${poles}-Pole (${Math.round((120 * freq) / poles)} RPM Sync)`,
      slots: `${slots} Slots | Fill ~${actualSlotFillPct.toFixed(0)}%`
    },
    mainWinding: {
      coilPitch: pitchInfo.mainPitch,
      turnsPerCoil: mainCoilTurnsArr.join(' - '),
      turnsPerPole: mainTurnsPerPole,
      totalCoils: poles * pitchInfo.coilsPerGroup,
      swg: `${mainWire.swg} SWG (${mainWire.mm} mm)`,
      parallel: `${mainWire.parallel}× Strand`,
      totalAreaMm2: mainWire.totalArea,
      connection: `Series (${poles} Pole Groups)`,
      wireLengthM: mainLenM,
      copperWeightG: mainWeightG,
      resistance20C: mainRes20,
      resistance75C: Number((mainRes20 * 1.216).toFixed(2))
    },
    auxWinding: {
      coilPitch: pitchInfo.auxPitch,
      turnsPerCoil: auxCoilTurnsArr.join(' - '),
      turnsPerPole: auxTurnsPerPole,
      totalCoils: poles * auxCoilCount,
      swg: `${auxWire.swg} SWG (${auxWire.mm} mm)`,
      parallel: `${auxWire.parallel}× Strand`,
      totalAreaMm2: auxWire.totalArea,
      connection: `Series (${poles} Groups, shifted 90° elec.)`,
      wireLengthM: auxLenM,
      copperWeightG: auxWeightG,
      resistance20C: auxRes20,
      resistance75C: Number((auxRes20 * 1.216).toFixed(2))
    },
    capacitor: capSpec,
    totals: {
      totalLengthM: Number((mainLenM + auxLenM).toFixed(1)),
      totalCopperKg: Number(((mainWeightG + auxWeightG) / 1000).toFixed(3)),
      insulationGrade: duty === 'submersible' ? 'PVC / Poly Submersible' : 'Class F (Nomex / Melinex)'
    },
    diagramMeta: { slots, poles, mainPitch: pitchInfo.mainPitch, auxPitch: pitchInfo.auxPitch, isFan },
    alerts,
    testing: buildTestingInstructions(isCapStartOnly || motorType === '1ph_cap_start_run')
  };
}

module.exports = {
  calculateSinglePhase
};