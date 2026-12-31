const { selectWireForArea } = require('./swg-wire-db');

function calculateSpecialMotor(payload) {
  const { motorType, method, inputs } = payload;
  const freq = Number(inputs.freq) || 50;
  const alerts = [];

  // 1. 2-SPEED DAHLANDER MOTOR (3-PHASE 4P/2P or 8P/4P)
  if (motorType === 'dahlander_2speed') {
    const rawPower = Number(inputs.power) || 3;
    const pUnit = inputs.powerUnit || 'hp';
    const powerW = pUnit === 'kw' ? rawPower * 1000 : (pUnit === 'w' ? rawPower : rawPower * 745.7);
    const voltageL = Number(inputs.voltage) || 400;
    const slots = Number(inputs.slots) || 36;
    const lowPoles = Number(inputs.poles) >= 6 ? 8 : 4;
    const highPoles = lowPoles / 2;

    if (slots % (3 * lowPoles) !== 0) {
      alerts.push(`⚠️ Dahlander মোটরে সাধারণত Slots (${slots}) ÷ (3 × ${lowPoles} Poles) পূর্ণসংখ্যা হলে সুষম কয়েল বসে।`);
    }

    const iLow = Number(inputs.current) > 0
      ? Number(inputs.current)
      : powerW / (Math.sqrt(3) * voltageL * 0.84 * 0.83);
    const iHigh = iLow * 1.35; // High-speed (YY) draws higher torque/power current

    const pitchSlots = Math.max(3, Math.round(slots / lowPoles));
    const syncRpsLow = (2 * freq) / lowPoles;
    const kvaIn = (Math.sqrt(3) * voltageL * iLow) / 1000;
    const d2lM3 = kvaIn / (1.65 * syncRpsLow * 60);
    const dMm = Math.pow((d2lM3 * 1e9) / 0.95, 1 / 3);
    const lMm = dMm * 0.95;

    const polePitchM = (Math.PI * (dMm / 1000)) / lowPoles;
    const fluxWb = 0.46 * polePitchM * (lMm / 1000);

    // Dahlander Δ (Low) -> YY (High) uses Delta phase voltage at low speed
    const turnsPerPhaseLow = Math.max(36, Math.round((voltageL * 0.95) / (4.44 * freq * fluxWb * 0.955)));
    const coilsPerPhase = slots / 3;
    const turnsPerCoil = Math.max(2, Math.round(turnsPerPhaseLow / coilsPerPhase));

    const wire = selectWireForArea((iHigh / 2) / 4.7, 1.25);
    const mltM = (2 * (lMm / 1000)) + (2.5 * polePitchM) + 0.07;
    const totalLenM = Number((turnsPerCoil * slots * mltM).toFixed(1));
    const perPhaseLenM = Number((totalLenM / 3).toFixed(1));
    const totalWeightG = Math.round(totalLenM * wire.gramPerM);
    const rPhase20 = Number((perPhaseLenM * wire.ohmPerM20).toFixed(3));

    return {
      stage: 11,
      isThreePhase: true,
      phase: 3,
      motorTypeLabel: `2-Speed Dahlander Motor (${lowPoles}P / ${highPoles}P)`,
      methodLabel: `Special Winding (Method ${method}) • Δ / YY Constant Torque`,
      ratings: {
        power: `${rawPower} ${pUnit.toUpperCase()} (${(powerW / 1000).toFixed(2)} kW)`,
        voltage: `${voltageL} V (3-Ph, ${freq} Hz)`,
        estLineCurrent: `Low: ${iLow.toFixed(1)} A | High: ${iHigh.toFixed(1)} A`,
        poles: `${lowPoles}P (${Math.round((120 * freq) / lowPoles)} RPM) / ${highPoles}P (${Math.round((120 * freq) / highPoles)} RPM)`,
        slots: `${slots} Slots (Single/Consequent Tap)`
      },
      threePhase: {
        layer: 'Single / Double Layer Consequent-Pole Dahlander',
        layerKey: 'double',
        connection: 'Δ (Low Speed) / YY (High Speed)',
        connKey: 'dahlander',
        connBase: 'delta',
        parallelCircuits: 1,
        vPhase: voltageL,
        iPhase: Number((iHigh / 2).toFixed(2)),
        coilPitch: `1-${pitchSlots + 1} (Low-Speed Full Pitch)`,
        kd: 0.9598,
        kp: 1.0,
        kw: 0.9598,
        turnsPerCoil,
        coilsPerPhase,
        totalCoils: slots,
        groupsPerPhase: lowPoles,
        coilsPerGroup: Number((slots / (3 * lowPoles)).toFixed(1)),
        swg: `${wire.swg} SWG (${wire.mm} mm)`,
        parallelStrands: `${wire.parallel}× Strand`,
        totalAreaMm2: wire.totalArea,
        perPhaseLenM,
        perPhaseWeightG: Math.round(totalWeightG / 3),
        rPhase20,
        rPhase75: Number((rPhase20 * 1.216).toFixed(3)),
        rLine20: Number(((2 / 3) * rPhase20).toFixed(3)),
        rLine75: Number(((2 / 3) * rPhase20 * 1.216).toFixed(3)),
        groupConnection: 'Consequent Pole (Start-to-Finish Tap at Mid-Point 2U-2V-2W)',
        terminalGuide: 'Low Speed: Supply 1U-1V-1W (Leave 2U-2V-2W Open) | High Speed: Short 1U-1V-1W & Supply 2U-2V-2W'
      },
      totals: {
        totalLengthM: totalLenM,
        totalCopperKg: Number((totalWeightG / 1000).toFixed(3)),
        insulationGrade: 'Class F (155°C)'
      },
      alerts: [
        'ℹ️ Dahlander কানেকশনে প্রতিটি ফেজের মাঝখান থেকে ৩টি ট্যাপ লিড (2U, 2V, 2W) বের করতে হবে।',
        ...alerts
      ],
      testing: [
        '১. ৬টি টার্মিনাল (1U-1V-1W ও 2U-2V-2W) দিয়েই কন্টিনিউটি সমান থাকতে হবে (Delta Ring লুপ পরীক্ষা করুন)।',
        '২. Low Speed টেস্ট: 1U-1V-1W-এ ভোল্টেজ দিন (2U-2V-2W খোলা রেখে) — মোটর ধীর গতিতে (যেমন 1440 RPM) ঘুরবে।',
        '৩. High Speed টেস্ট: 1U-1V-1W একসাথে শর্ট করে 2U-2V-2W-এ সাপ্লাই দিন — একই দিকে দ্বিগুণ গতিতে ঘুরবে।',
        '৪. মেগার টেস্ট: Winding বনাম Body ≥ 100 MΩ হতে হবে।'
      ]
    };
  }

  // 2. 1-PHASE SPLIT-PHASE (RESISTANCE START — NO CAPACITOR)
  const rawPower = Number(inputs.power) || 0.5;
  const pUnit = inputs.powerUnit || 'hp';
  const powerW = pUnit === 'kw' ? rawPower * 1000 : (pUnit === 'w' ? rawPower : rawPower * 745.7);
  const voltage = Number(inputs.voltage) || 230;
  const poles = Number(inputs.poles) || 4;
  const slots = Number(inputs.slots) || 24;

  const iLine = Number(inputs.current) > 0
    ? Number(inputs.current)
    : powerW / (voltage * 0.70 * 0.78);

  const syncRps = (2 * freq) / poles;
  const d2lM3 = (voltage * iLine / 1000) / (1.25 * syncRps * 60);
  const dMm = Math.pow((d2lM3 * 1e9) / 0.88, 1 / 3);
  const lMm = dMm * 0.88;
  const polePitchM = (Math.PI * (dMm / 1000)) / poles;
  const fluxWb = 0.44 * polePitchM * (lMm / 1000);

  const turnsPerPoleMain = Math.max(30, Math.round((voltage * 0.93) / (4.44 * freq * fluxWb * 0.82 * poles)));
  const coilsPerPoleMain = Math.max(1, Math.floor((slots / poles) * 0.34));
  const turnsPerCoilMain = Math.max(1, Math.round(turnsPerPoleMain / coilsPerPoleMain));
  const mainWire = selectWireForArea(iLine / 4.8, 1.2);

  // Split-phase Aux uses ~70% turns and ~35% area for higher R/X phase shift
  const turnsPerPoleAux = Math.max(25, Math.round(turnsPerPoleMain * 0.72));
  const coilsPerPoleAux = Math.max(1, Math.floor((slots / poles) * 0.16));
  const turnsPerCoilAux = Math.max(1, Math.round(turnsPerPoleAux / coilsPerPoleAux));
  const auxWire = selectWireForArea(mainWire.totalArea * 0.35, 0.8);

  const mltM = (2 * (lMm / 1000)) + (2.5 * polePitchM) + 0.06;
  const mainLenM = Number((turnsPerPoleMain * poles * mltM).toFixed(1));
  const auxLenM = Number((turnsPerPoleAux * poles * (mltM * 0.92)).toFixed(1));
  const mainWt = Math.round(mainLenM * mainWire.gramPerM);
  const auxWt = Math.round(auxLenM * auxWire.gramPerM);

  const slotPitch = Math.max(2, Math.round(slots / poles));
  return {
    stage: 11,
    isThreePhase: false,
    phase: 1,
    motorTypeLabel: '1-Phase Split-Phase Motor (Resistance Start)',
    methodLabel: `Special Winding (Method ${method}) • No Capacitor`,
    ratings: {
      power: `${rawPower} ${pUnit.toUpperCase()} (${(powerW / 1000).toFixed(2)} kW)`,
      voltage: `${voltage} V (1-Ph, ${freq} Hz)`,
      estLineCurrent: `${iLine.toFixed(2)} A`,
      poles: `${poles}-Pole (${Math.round((120 * freq) / poles)} RPM Sync)`,
      slots: `${slots} Slots`
    },
    mainWinding: {
      coilPitch: slotPitch >= 6 ? `1-${slotPitch - 2}, 1-${slotPitch}` : `1-${slotPitch}`,
      turnsPerCoil: turnsPerCoilMain,
      turnsPerPole: turnsPerPoleMain,
      coilsPerPole: coilsPerPoleMain,
      swg: `${mainWire.swg} SWG (${mainWire.mm} mm)`,
      parallel: `${mainWire.parallel}× Strand`,
      totalAreaMm2: mainWire.totalArea,
      wireLengthM: mainLenM,
      copperWeightG: mainWt,
      resistance20C: Number((mainLenM * mainWire.ohmPerM20).toFixed(2)),
      resistance75C: Number((mainLenM * mainWire.ohmPerM20 * 1.216).toFixed(2)),
      connection: `Series (${poles} Pole Groups)`
    },
    auxWinding: {
      coilPitch: `1-${slotPitch}`,
      turnsPerCoil: turnsPerCoilAux,
      turnsPerPole: turnsPerPoleAux,
      coilsPerPole: coilsPerPoleAux,
      swg: `${auxWire.swg} SWG (${auxWire.mm} mm)`,
      parallel: `${auxWire.parallel}× Strand`,
      totalAreaMm2: auxWire.totalArea,
      wireLengthM: auxLenM,
      copperWeightG: auxWt,
      resistance20C: Number((auxLenM * auxWire.ohmPerM20).toFixed(2)),
      resistance75C: Number((auxLenM * auxWire.ohmPerM20 * 1.216).toFixed(2)),
      connection: `Series via Centrifugal Switch (High-R Starting)`
    },
    capacitor: {
      type: 'Resistance Split-Phase (Centrifugal Switch)',
      runCap: 'Not Required',
      startCap: 'Not Required'
    },
    totals: {
      totalLengthM: Number((mainLenM + auxLenM).toFixed(1)),
      totalCopperKg: Number(((mainWt + auxWt) / 1000).toFixed(3)),
      insulationGrade: 'Class F (155°C)'
    },
    alerts: [
      '⚠️ Split-Phase মোটরে কোনো Capacitor থাকে না—কিন্তু Centrifugal Switch কাজ না করলে Starting কয়েল কয়েক সেকেন্ডেই পুড়ে যাবে!',
      ...alerts
    ],
    testing: [
      '১. Centrifugal Switch পরীক্ষা: স্থির অবস্থায় Switch অবশ্যই Close (0 Ω) থাকবে এবং 75% স্পিডে Open হতে হবে।',
      '২. Resistance Check: Aux ওহম (Ω) অবশ্যই Main-এর চেয়ে অনেক বেশি (৩–৫ গুণ) হবে।',
      '৩. Direction Reversal: Aux (Starting) লিড দুটি অদলবদল করে মোটরের ঘূর্ণন দিক পরিবর্তন করুন।'
    ]
  };
}

module.exports = {
  calculateSpecialMotor
};