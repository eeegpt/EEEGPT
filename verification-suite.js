/* =========================================================
   EEEGPT – MASTER ENGINEERING VERIFICATION SYSTEM (v2.0)
   File: verification-suite.js (Zero UI / Zero Production Side-Effects)
   Usage in Browser Console:
     EEEGPT_VERIFY.runAll()
     EEEGPT_VERIFY.runModule('cable')   // 'ac'|'tx'|'gen'|'lux'|'earth'|'pfi'|'conv'|'load'|'brk'|'sub'|'ups'|'cable'
     EEEGPT_VERIFY.runLegacyExisting()
     EEEGPT_VERIFY.runCoverageAudit()
     EEEGPT_VERIFY.registerModule({ key, name, fn, onclick, tests })
========================================================= */

(function (global) {
  'use strict';

  /* ---------- PURE ASSERTION HELPERS ---------- */
  function makeCase(moduleName, testName, checkFn) {
    try {
      const outcome = checkFn();
      return {
        module: moduleName,
        test: testName,
        status: outcome.pass ? 'PASS' : 'FAIL',
        pass: Boolean(outcome.pass),
        expected: outcome.expected,
        actual: outcome.actual,
        note: outcome.note || ''
      };
    } catch (err) {
      return {
        module: moduleName,
        test: testName,
        status: 'FAIL',
        pass: false,
        expected: 'No runtime exception',
        actual: `Error: ${err && err.message ? err.message : String(err)}`,
        note: 'Exception thrown during execution'
      };
    }
  }

  function approx(actual, expected, tol = 0.05, note = '') {
    const ok = typeof actual === 'number' && Number.isFinite(actual) && Math.abs(actual - expected) <= tol;
    return {
      pass: ok,
      expected: `${expected} (±${tol})`,
      actual: typeof actual === 'number' ? Number(actual.toFixed(4)) : actual,
      note
    };
  }

  function equal(actual, expected, note = '') {
    return {
      pass: actual === expected,
      expected,
      actual,
      note
    };
  }

  function truthy(actual, desc = 'true', note = '') {
    return {
      pass: Boolean(actual),
      expected: desc,
      actual: Boolean(actual),
      note
    };
  }

  /* ---------- INDEPENDENT REFERENCE & BOUNDARY TEST SUITES (12 TOOLS) ---------- */
  const BUILTIN_SUITES = {
    /* 01. AC CAPACITY & ROOM COOLING */
    ac: (mod) => [
      makeCase(mod, '[Ref] Quick 20x15x10 ft @ 85 BTU/ft² = 25,500 BTU (2.5 Ton)', () => {
        const r = computeAcQuick({ lenFt: 20, widFt: 15, hgtFt: 10, baseBtuPerSqFt: 85 });
        const rec = recommendStandardAcUnit(r.reqTon);
        return (Math.round(r.totalBtu) === 25500 && rec.stdTon === 2.5)
          ? equal(rec.stdTon, 2.5, `BTU=${Math.round(r.totalBtu)}`)
          : equal(`${Math.round(r.totalBtu)} BTU / ${rec.stdTon}T`, '25500 BTU / 2.5T');
      }),
      makeCase(mod, '[Boundary] Multi-unit recommendation above 5 TR (6.5 TR -> 3x2.5T = 7.5 TR)', () => {
        const rec = recommendStandardAcUnit(6.5);
        return equal(rec.stdTon, 7.5, rec.text);
      }),
      makeCase(mod, '[Boundary] Window area > Gross wall area clamps netWallSqFt to 0 & warns', () => {
        const r = computeAcDetailed({
          lenFt: 10, widFt: 10, hgtFt: 10,
          climateKey: 'peak_bd', roofKey: 'mid_cond', wallCount: 1, wallMatKey: 'brick', sunKey: 'moderate',
          winQty: 3, winWFt: 6, winHFt: 7, glassKey: 'clear_curtain',
          occCount: 2, occActKey: 'seated', lightW: 40, equipW: 100, ach: 0.5, safetyPct: 10
        });
        return (r && r.wallExceededWarning === true && r.netWallSqFt === 0)
          ? equal(r.netWallSqFt, 0, 'Clamped + warning triggered')
          : equal(`netWall=${r?.netWallSqFt}, warn=${r?.wallExceededWarning}`, 'netWall=0, warn=true');
      }),
      makeCase(mod, '[Boundary] Safety margin 0% vs 30% exact scaling', () => {
        const base = {
          lenFt: 12, widFt: 12, hgtFt: 10,
          climateKey: 'peak_bd', roofKey: 'mid_cond', wallCount: 2, wallMatKey: 'brick', sunKey: 'moderate',
          winQty: 1, winWFt: 4, winHFt: 4, glassKey: 'clear_curtain',
          occCount: 2, occActKey: 'seated', lightW: 50, equipW: 100, ach: 0.5
        };
        const r0 = computeAcDetailed({ ...base, safetyPct: 0 });
        const r30 = computeAcDetailed({ ...base, safetyPct: 30 });
        return approx(r30.totalBtu, r0.subtotalBtu * 1.30, 0.01);
      }),
      makeCase(mod, '[Invalid] Zero length & negative window qty return null', () => {
        const qZero = computeAcQuick({ lenFt: 0, widFt: 10, hgtFt: 10, baseBtuPerSqFt: 85 });
        const dNeg = computeAcDetailed({
          lenFt: 12, widFt: 10, hgtFt: 10,
          climateKey: 'peak_bd', roofKey: 'mid_cond', wallCount: 2, wallMatKey: 'brick', sunKey: 'moderate',
          winQty: -1, winWFt: 4, winHFt: 4, glassKey: 'clear_curtain',
          occCount: 2, occActKey: 'seated', lightW: 50, equipW: 100, ach: 0.5, safetyPct: 10
        });
        return (qZero === null && dNeg === null)
          ? equal('null & null', 'null & null')
          : equal(`${qZero} & ${dNeg}`, 'null & null');
      })
    ],

    /* 02. TRANSFORMER LOADING */
    tx: (mod) => [
      makeCase(mod, '[Ref] 3-Ph 1000 kVA @ 400V, 900 A, PF 0.90 -> 62.35% Safe + PFI Recovery', () => {
        const r = computeTxLoading({ phase: '3', ratedKva: 1000, ratedVolt: 400, loadVal: 900, loadUnit: 'amp', pf: 0.90, safeLimitPct: 80 });
        const expKva = (Math.sqrt(3) * 400 * 900) / 1000;
        const expFreed = expKva - (expKva * 0.90 / 0.98);
        const ok = Math.abs(r.loadingPct - 62.3538) < 0.05 && r.statusLevel === 'safe' && Math.abs(r.pfiRecovery.freedKva - expFreed) < 0.1;
        return ok
          ? approx(r.loadingPct, 62.3538, 0.05, `Freed=${r.pfiRecovery.freedKva.toFixed(2)} kVA`)
          : equal(`${r.loadingPct.toFixed(2)}% / freed=${r.pfiRecovery?.freedKva?.toFixed(2)}`, `62.35% / freed=${expFreed.toFixed(2)}`);
      }),
      makeCase(mod, '[Boundary] High loading warning zone (85% > 80% safe limit, <= 100%)', () => {
        const r = computeTxLoading({ phase: '3', ratedKva: 500, ratedVolt: 400, loadVal: 425, loadUnit: 'kva', pf: 0.85, safeLimitPct: 80 });
        return (r.statusLevel === 'warn' && r.remSafeKva === -25 && r.rem100Kva === 75)
          ? equal(r.statusLevel, 'warn', 'remSafe=-25, rem100=75')
          : equal(`${r.statusLevel} (remSafe=${r.remSafeKva})`, 'warn (remSafe=-25)');
      }),
      makeCase(mod, '[Boundary] Zero load (0 kW) -> 0.0% loading without error', () => {
        const r = computeTxLoading({ phase: '3', ratedKva: 500, ratedVolt: 400, loadVal: 0, loadUnit: 'kw', pf: 0.85, safeLimitPct: 80 });
        return (!r.error && r.loadingPct === 0 && r.statusLevel === 'safe')
          ? equal(r.loadingPct, 0)
          : equal(r.error || r.loadingPct, 0);
      }),
      makeCase(mod, '[Invalid] Zero rated kVA, negative voltage & safeLimit > 100% rejected', () => {
        const e1 = computeTxLoading({ phase: '3', ratedKva: 0, ratedVolt: 400, loadVal: 100, loadUnit: 'kw', pf: 0.85, safeLimitPct: 80 });
        const e2 = computeTxLoading({ phase: '3', ratedKva: 500, ratedVolt: -400, loadVal: 100, loadUnit: 'kw', pf: 0.85, safeLimitPct: 80 });
        const e3 = computeTxLoading({ phase: '3', ratedKva: 500, ratedVolt: 400, loadVal: 100, loadUnit: 'kw', pf: 0.85, safeLimitPct: 105 });
        return truthy(e1.error && e2.error && e3.error, 'All 3 invalid inputs return error');
      })
    ],

    /* 03. GENERATOR SIZING */
    gen: (mod) => [
      makeCase(mod, '[Ref] 1-Ph 230V, 10 kW Base (Div 1.0, PF 0.85, 80% load) -> 15 kVA', () => {
        const r = computeGenSizing({
          phase: '1', voltage: 230, baseConnKw: 10, diversity: 1.0, basePf: 0.85,
          targetLoadPct: 80, maxDipPct: 15, motors: []
        });
        return (r.recGenKva === 15 && r.minRoomArea === '20 m²')
          ? equal(r.recGenKva, 15, `req=${r.requiredGenKva.toFixed(2)} kVA`)
          : equal(`${r.recGenKva} kVA / ${r.minRoomArea}`, '15 kVA / 20 m²');
      }),
      makeCase(mod, '[Ref] 20 kW Base + 20 HP Soft-Starter (3x) Seq 0 -> 100 kVA + ATS >= 1.25x CB', () => {
        const r = computeGenSizing({
          phase: '3', voltage: 400, baseConnKw: 20, diversity: 1.0, basePf: 0.85,
          targetLoadPct: 80, maxDipPct: 15,
          motors: [{ name: 'Chiller', val: 20, unit: 'hp', starter: 'soft_start', seq: '0' }]
        });
        const atsValid = r.atsRating >= r.mainCb * 1.25;
        return (r.recGenKva === 100 && atsValid)
          ? equal(r.recGenKva, 100, `MainCB=${r.mainCb}A, ATS=${r.atsRating}A`)
          : equal(`${r.recGenKva} kVA (ATS=${r.atsRating})`, '100 kVA (ATS >= 1.25x CB)');
      }),
      makeCase(mod, '[Invalid] MaxDip < 5%, TargetLoad > 100% & negative motor rejected', () => {
        const e1 = computeGenSizing({ phase: '3', voltage: 400, baseConnKw: 20, diversity: 0.8, basePf: 0.85, targetLoadPct: 80, maxDipPct: 4, motors: [] });
        const e2 = computeGenSizing({ phase: '3', voltage: 400, baseConnKw: 20, diversity: 0.8, basePf: 0.85, targetLoadPct: 105, maxDipPct: 15, motors: [] });
        const e3 = computeGenSizing({ phase: '3', voltage: 400, baseConnKw: 20, diversity: 0.8, basePf: 0.85, targetLoadPct: 80, maxDipPct: 15, motors: [{ name: 'M', val: -5, unit: 'kw', starter: 'dol', seq: '1' }] });
        return truthy(e1.error && e2.error && e3.error, 'All 3 invalid inputs return error');
      })
    ],

    /* 04. LIGHTING / LUX */
    lux: (mod) => [
      makeCase(mod, '[Ref] 5x4m (20 m²), 150 Lux, 3600 lm, UF 0.65, MF 0.80 -> 2 fixtures (1x2 grid) & 3.6 W/m²', () => {
        const r = computeLux({ length: 5, width: 4, unit: 'm', targetLux: 150, lumens: 3600, watts: 36, uf: 0.65, mf: 0.80 });
        const ok = r.requiredCount === 2 && r.grid.rows === 1 && r.grid.cols === 2 && Math.abs(r.lpdWm2 - 3.6) < 0.01;
        return ok
          ? equal(r.requiredCount, 2, `Grid=${r.grid.rows}x${r.grid.cols}, LPD=${r.lpdWm2} W/m²`)
          : equal(`${r.requiredCount} (${r.grid.rows}x${r.grid.cols})`, '2 (1x2)');
      }),
      makeCase(mod, '[Boundary] Long corridor 20x2m aligns columns along length (1x6 grid)', () => {
        const r = computeLux({ length: 20, width: 2, unit: 'm', targetLux: 100, lumens: 1800, watts: 18, uf: 0.55, mf: 0.80 });
        return (r.requiredCount === 6 && r.grid.rows === 1 && r.grid.cols === 6)
          ? equal(`${r.grid.rows}x${r.grid.cols}`, '1x6')
          : equal(`${r.grid.rows}x${r.grid.cols} (N=${r.requiredCount})`, '1x6 (N=6)');
      }),
      makeCase(mod, '[Invalid] UF > 1, MF = 0 & negative wattage rejected', () => {
        const e1 = computeLux({ length: 10, width: 8, unit: 'm', targetLux: 300, lumens: 3600, watts: 36, uf: 1.2, mf: 0.8 });
        const e2 = computeLux({ length: 10, width: 8, unit: 'm', targetLux: 300, lumens: 3600, watts: 36, uf: 0.65, mf: 0 });
        const e3 = computeLux({ length: 10, width: 8, unit: 'm', targetLux: 300, lumens: 3600, watts: -10, uf: 0.65, mf: 0.8 });
        return truthy(e1.error && e2.error && e3.error, 'All 3 invalid inputs return error');
      })
    ],

    /* 05. EARTHING */
    earth: (mod) => [
      makeCase(mod, '[Ref] GI Pipe 6.5m x 50mm, rho=50 -> R1 = 7.28 Ohm', () => {
        const r = computeEarthing({
          type: 'gi_pipe', lengthM: 6.5, diaMm: 50, rho: 50, qty: 1, spacingM: 6.5,
          targetKey: 'rsc_sub', phaseCableMm2: 95, faultKa: 10, faultTimeS: 0.5, condMat: 'cu_bare'
        });
        return approx(r.singleOhm, 7.28, 0.08);
      }),
      makeCase(mod, '[Ref] High Fault 25 kA, 1.0s XLPE (k=143) governs over BNBC ECC (185 mm² > 50 mm²)', () => {
        const r = computeEarthing({
          type: 'cu_rod', lengthM: 3.33, diaMm: 16, rho: 50, qty: 1, spacingM: 3.33,
          targetKey: 'rsc_sub', phaseCableMm2: 95, faultKa: 25, faultTimeS: 1.0, condMat: 'cu_xlpe'
        });
        return (r.bnbcEccCu === 50 && r.adiabaticStd === 185 && r.governingConductor === 185)
          ? equal(r.governingConductor, 185, `BNBC=${r.bnbcEccCu}, Thermal=${r.adiabaticStd}`)
          : equal(r.governingConductor, 185);
      }),
      makeCase(mod, '[Boundary] GI Steel minimum 25 mm² floor & tight spacing screening warning', () => {
        const r = computeEarthing({
          type: 'cu_rod', lengthM: 4, diaMm: 16, rho: 50, qty: 2, spacingM: 1,
          targetKey: 'rsc_sub', phaseCableMm2: 10, faultKa: 1.0, faultTimeS: 0.5, condMat: 'gi_steel'
        });
        return (r.governingConductor === 25 && Boolean(r.spacingWarn) && r.efficiencyPct < 100)
          ? equal(r.governingConductor, 25, `Eff=${r.efficiencyPct.toFixed(1)}%`)
          : equal(`cond=${r.governingConductor}, warn=${Boolean(r.spacingWarn)}`, 'cond=25, warn=true');
      }),
      makeCase(mod, '[Invalid] Multi-electrode with 0 spacing rejected', () => {
        const r = computeEarthing({
          type: 'cu_rod', lengthM: 3.33, diaMm: 16, rho: 50, qty: 4, spacingM: 0,
          targetKey: 'rsc_sub', phaseCableMm2: 95, faultKa: 10, faultTimeS: 0.5, condMat: 'cu_bare'
        });
        return truthy(r.error, 'Returns spacing validation error');
      })
    ],

    /* 06. PFI / CAPACITOR BANK */
    pfi: (mod) => [
      makeCase(mod, '[Ref] 1-Ph 230V, 20 kW (PF 0.75->0.95) -> Qc = 11.06 kVAR & 250V Cap Rating', () => {
        const r = computePfiAnalysis({
          loadVal: 20, loadUnit: 'kw', phase: '1', voltage: 230, pf1: 0.75, pf2: 0.95,
          loadVarPct: 25, harmonicKey: 'low', mode: 'auto', ratioMode: 'auto_opt', minStepPref: 'auto', relayPref: 'auto', manualStages: []
        });
        const ok = Math.abs(r.qcReq - 11.0647) < 0.05 && r.harm.capVolt === 250 && Math.abs(r.effectiveRatio - 0.8464) < 0.002;
        return ok
          ? approx(r.qcReq, 11.0647, 0.05, `CapV=${r.harm.capVolt}V, Ratio=${r.effectiveRatio.toFixed(4)}`)
          : equal(`Qc=${r.qcReq?.toFixed(2)}, CapV=${r.harm?.capVolt}`, 'Qc=11.06, CapV=250');
      }),
      makeCase(mod, '[Ref] 14% Detuned Reactor 525V @ 400V 3-Ph -> effectiveRatio = 0.6750', () => {
        const r = computePfiAnalysis({
          loadVal: 100, loadUnit: 'kw', phase: '3', voltage: 400, pf1: 0.78, pf2: 0.98,
          loadVarPct: 25, harmonicKey: 'high', mode: 'auto', ratioMode: 'auto_opt', minStepPref: 'auto', relayPref: 'auto', manualStages: []
        });
        return (r.harm.capVolt === 525 && Math.abs(r.effectiveRatio - 0.6750) < 0.002)
          ? approx(r.effectiveRatio, 0.6750, 0.002, `NP=${r.nameplateKvar.toFixed(1)} kVAR @ 525V`)
          : equal(`CapV=${r.harm.capVolt}, Ratio=${r.effectiveRatio?.toFixed(4)}`, 'CapV=525, Ratio=0.6750');
      }),
      makeCase(mod, '[Boundary] Target PF <= Current PF returns noCompensationNeeded = true', () => {
        const r = computePfiAnalysis({
          loadVal: 100, loadUnit: 'kw', phase: '3', voltage: 400, pf1: 0.98, pf2: 0.95,
          loadVarPct: 25, harmonicKey: 'low', mode: 'auto', ratioMode: 'auto_opt', minStepPref: 'auto', relayPref: 'auto', manualStages: []
        });
        return equal(r.noCompensationNeeded, true);
      }),
      makeCase(mod, '[Boundary] Overvoltage Warning when 480V system uses 440V Standard Cap', () => {
        const r = computePfiAnalysis({
          loadVal: 100, loadUnit: 'kw', phase: '3', voltage: 480, pf1: 0.78, pf2: 0.98,
          loadVarPct: 25, harmonicKey: 'low', mode: 'auto', ratioMode: 'auto_opt', minStepPref: 'auto', relayPref: 'auto', manualStages: []
        });
        const hasOv = r.warnings.some(w => w.includes('Overvoltage'));
        return truthy(hasOv, 'Overvoltage warning triggered');
      }),
      makeCase(mod, '[Invalid] Zero load, PF > 1 & MinLoad < 5% rejected', () => {
        const base = { loadUnit: 'kw', phase: '3', voltage: 400, pf2: 0.98, harmonicKey: 'low', mode: 'auto', ratioMode: 'auto_opt', minStepPref: 'auto', relayPref: 'auto', manualStages: [] };
        const e1 = computePfiAnalysis({ ...base, loadVal: 0, pf1: 0.8, loadVarPct: 25 });
        const e2 = computePfiAnalysis({ ...base, loadVal: 100, pf1: 1.2, loadVarPct: 25 });
        const e3 = computePfiAnalysis({ ...base, loadVal: 100, pf1: 0.8, loadVarPct: 2 });
        return truthy(e1.error && e2.error && e3.error, 'All 3 invalid inputs return error');
      })
    ],

    /* 07. POWER CONVERTER */
    conv: (mod) => [
      makeCase(mod, '[Ref] 3-Ph 400V, 25 A -> kW (PF 0.85, Eff 0.90) = 13.2502 kW', () => {
        const r = computePowerConvert({ convId: 'ak', value: 25, phase: 3, voltage: 400, pf: 0.85, eff: 0.90 });
        return approx(r.result, (Math.sqrt(3) * 400 * 25 * 0.85 * 0.90) / 1000, 0.005);
      }),
      makeCase(mod, '[Ref] 1-Ph 230V, 15 HP -> Amp (PF 0.85, Eff 0.90) = 63.572 A', () => {
        const r = computePowerConvert({ convId: 'ha', value: 15, phase: 1, voltage: 230, pf: 0.85, eff: 0.90 });
        return approx(r.result, (15 * 745.7) / (230 * 0.85 * 0.90), 0.01);
      }),
      makeCase(mod, '[Boundary] Zero value returns 0 cleanly across conversions', () => {
        const r = computePowerConvert({ convId: 'kwamp', value: 0, phase: 3, voltage: 400, pf: 0.85, eff: 0.90 });
        return equal(r.result, 0);
      }),
      makeCase(mod, '[Invalid] Zero voltage, PF=0 & Eff > 1 rejected', () => {
        const e1 = computePowerConvert({ convId: 'kwamp', value: 10, phase: 3, voltage: 0, pf: 0.85, eff: 0.90 });
        const e2 = computePowerConvert({ convId: 'kwamp', value: 10, phase: 3, voltage: 400, pf: 0, eff: 0.90 });
        const e3 = computePowerConvert({ convId: 'kwamp', value: 10, phase: 3, voltage: 400, pf: 0.85, eff: 1.2 });
        return truthy(e1.error && e2.error && e3.error, 'All 3 invalid inputs return error');
      })
    ],

    /* 08. LOAD CALCULATOR */
    load: (mod) => [
      makeCase(mod, '[Ref] Exact 7.5 kW Demand Boundary remains Single Phase (230V)', () => {
        const r = computeLoad({ items: [{ qty: 1, kw: '10', hours: 5 }], diversityFactor: 0.75 });
        const expAmp = (7.5 * 1000) / (230 * 0.90);
        return (r.maxDemandKW === 7.5 && r.meterType.includes('Single Phase') && Math.abs(r.mainCurrent - expAmp) < 0.1)
          ? approx(r.mainCurrent, expAmp, 0.1, r.meterType)
          : equal(`${r.maxDemandKW}kW / ${r.meterType}`, '7.5kW / Single Phase');
      }),
      makeCase(mod, '[Boundary] Empty or zero-quantity items give 0 kW & 0 kWh without NaN', () => {
        const r = computeLoad({ items: [{ qty: 0, watt: '100', hours: 5 }], diversityFactor: 0.75 });
        return (!r.error && r.totalKW === 0 && r.totalKWh === 0 && r.monthlyKWh === 0)
          ? equal(r.totalKW, 0)
          : equal(r.error || r.totalKW, 0);
      }),
      makeCase(mod, '[Invalid] Diversity factor 0 or > 1 rejected', () => {
        const e1 = computeLoad({ items: [], diversityFactor: 0 });
        const e2 = computeLoad({ items: [], diversityFactor: 1.1 });
        return truthy(e1.error && e2.error, 'Invalid diversity factors rejected');
      })
    ],

    /* 09. BREAKER SELECTION */
    brk: (mod) => [
      makeCase(mod, '[Ref] 110 kW VFD Motor (3-Ph 400V, Sub-Panel) -> 315A MCCB & Type C/B Curve', () => {
        const r = computeBreaker({ loadType: 'motor_vfd', val: 110, unit: 'kw', phase: '3', voltage: 400, pf: 0.85, eff: 0.90, location: 'sub_panel' });
        return (r.In === 315 && r.frameType === 'MCCB' && r.curve.includes('Type C'))
          ? equal(r.In, 315, `${r.frameType}, ${r.curve}`)
          : equal(`${r.In}A ${r.frameType}`, '315A MCCB');
      }),
      makeCase(mod, '[Boundary] Large 1000 kVA Main LT Transformer -> ACB >= 1600A & Parallel Cable', () => {
        const r = computeBreaker({ loadType: 'transformer', val: 1000, unit: 'kva', phase: '3', voltage: 400, pf: 0.80, eff: 1.0, location: 'main_lt' });
        return (r.frameType === 'ACB' && r.In === 1600 && r.recCableText.includes('×'))
          ? equal(r.In, 1600, `${r.frameType}, ${r.recCableText}`)
          : equal(`${r.In}A ${r.frameType} (${r.recCableText})`, '1600A ACB (Parallel)');
      }),
      makeCase(mod, '[Boundary] DC System 110V 50A -> DC-MCB 50A (2-Pole DC)', () => {
        const r = computeBreaker({ loadType: 'dc_load', val: 50, unit: 'amp', phase: 'dc', voltage: 110, pf: 1.0, eff: 1.0, location: 'branch' });
        return (r.frameType === 'DC-MCB' && r.In === 50 && r.poles.includes('DC'))
          ? equal(`${r.In}A ${r.frameType}`, '50A DC-MCB')
          : equal(`${r.In}A ${r.frameType}`, '50A DC-MCB');
      }),
      makeCase(mod, '[Invalid] Negative voltage & PF > 1 rejected', () => {
        const e1 = computeBreaker({ loadType: 'general', val: 10, unit: 'kw', phase: '3', voltage: -400, pf: 0.85, eff: 1.0, location: 'branch' });
        const e2 = computeBreaker({ loadType: 'general', val: 10, unit: 'kw', phase: '3', voltage: 400, pf: 1.2, eff: 1.0, location: 'branch' });
        return truthy(e1.error && e2.error, 'Invalid inputs rejected');
      })
    ],

    /* 10. SUBSTATION, GENERATOR & FAULT (kA) */
    sub: (mod) => [
      makeCase(mod, '[Ref] 1000 kW Load (Div 0.70, Exp 20%, 400V, 5%Z) -> 1250 kVA Tx, Isc=36.08 kA (50 kA Icu)', () => {
        const r = computeSubstationTool({ connKw: 1000, divFactor: 0.70, expPct: 20, voltage: 400, zPct: 5.0, genTargetPct: 80 });
        return (r.txKva === 1250 && Math.abs(r.iscKa - 36.084) < 0.05 && r.recIcu === 50)
          ? approx(r.iscKa, 36.084, 0.05, `Tx=${r.txKva}kVA, Icu>=${r.recIcu}kA`)
          : equal(`Tx=${r.txKva}, Isc=${r.iscKa?.toFixed(2)}, Icu=${r.recIcu}`, 'Tx=1250, Isc=36.08, Icu=50');
      }),
      makeCase(mod, '[Invalid] Zero impedance %Z & Generator target > 100% rejected', () => {
        const e1 = computeSubstationTool({ connKw: 200, divFactor: 0.7, expPct: 10, voltage: 400, zPct: 0, genTargetPct: 80 });
        const e2 = computeSubstationTool({ connKw: 200, divFactor: 0.7, expPct: 10, voltage: 400, zPct: 4.5, genTargetPct: 110 });
        return truthy(e1.error && e2.error, 'Invalid inputs rejected');
      })
    ],

    /* 11. IPS / UPS & BATTERY BACKUP */
    ups: (mod) => [
      makeCase(mod, '[Ref] 1000W Load, 24V 200Ah (Lead-Acid 50% DoD, Eff 0.85) -> 2 hr 2 min & 2000 VA', () => {
        const r = computeUps({ loadW: 1000, dcV: 24, ah: 200, strings: 1, eff: 0.85, dod: 0.50 });
        return (r.totalBattUnits === 2 && Math.abs(r.hoursFloat - 2.04) < 0.01 && r.recVa === 2000)
          ? approx(r.hoursFloat, 2.04, 0.01, `${r.timeStr}, ${r.recVa} VA`)
          : equal(`${r.hoursFloat?.toFixed(2)}h / ${r.recVa}VA`, '2.04h / 2000VA');
      }),
      makeCase(mod, '[Invalid] Fractional strings & DoD > 1 rejected', () => {
        const e1 = computeUps({ loadW: 400, dcV: 12, ah: 200, strings: 1.5, eff: 0.85, dod: 0.80 });
        const e2 = computeUps({ loadW: 400, dcV: 12, ah: 200, strings: 1, eff: 0.85, dod: 1.2 });
        return truthy(e1.error && e2.error, 'Invalid inputs rejected');
      })
    ],

    /* 12. CABLE SIZING & AUDIT */
    cable: (mod) => [
      makeCase(mod, '[Ref] 1-Ph 230V 2kW Light (PF 1.0, 20m, BYA Conduit, 35°C) -> 1.5 mm² Cu, 10A MCB, ECC 1.5 mm²', () => {
        const r = computeNewCable({
          job: 'final', loadType: 'kw', load: 2, phaseType: '1', voltage: 230, pf: 1.0,
          length: 20, distanceUnit: 'm', ambient: 35, maxDrop: 2.5,
          material: 'cu', insulation: 'pvc', cableType: 'BYA_SINGLE', installation: 'conduitConcealed', groupFactor: 1.0
        });
        return (r.selectedCableSize?.size === 1.5 && r.selectedBreakerIn === 10 && r.eccSize === 1.5)
          ? equal(r.selectedCableSize.size, 1.5, `In=${r.selectedBreakerIn}A, VD=${r.recVd.percent.toFixed(2)}%`)
          : equal(`${r.selectedCableSize?.size}mm² / ${r.selectedBreakerIn}A`, '1.5mm² / 10A');
      }),
      makeCase(mod, '[Boundary] BNBC Guard rejects Aluminium in Final Branch Circuits (Light/Fan)', () => {
        const r = computeNewCable({
          job: 'final', loadType: 'w', load: 500, phaseType: '1', voltage: 230, pf: 1.0,
          length: 15, distanceUnit: 'm', ambient: 35, maxDrop: 2.5,
          material: 'al', insulation: 'pvc', cableType: 'NYY_SINGLE', installation: 'conduitConcealed', groupFactor: 1.0
        });
        return equal(r.databaseCompatible, false, 'BNBC Al final-circuit prohibition enforced');
      }),
      makeCase(mod, '[Boundary] Ambient 50°C PVC Derating reduces 16mm² Cu NYY 3-Core (75A -> ~56.65A -> 50A Breaker)', () => {
        const r = computeExistingCable({
          material: 'cu', insulation: 'pvc', cableType: 'NYY_3_CORE', size: 16, runs: 1,
          installation: 'tray', phaseVal: '3', voltage: 400, pf: 0.85, length: 30,
          distanceUnit: 'm', ambient: 50, groupFactor: 1.0
        });
        const expIz = 75 * (0.71 / 0.94);
        return (!r.verificationRequired && Math.abs(r.totalIz - expIz) < 0.2 && r.In === 50)
          ? approx(r.totalIz, expIz, 0.2, `MaxBreaker=${r.In}A`)
          : equal(`Iz=${r.totalIz?.toFixed(2)}, In=${r.In}`, `Iz=${expIz.toFixed(2)}, In=50`);
      }),
      makeCase(mod, '[Invalid] Zero load & unsupported ambient 80°C handled safely', () => {
        const r1 = computeNewCable({
          job: 'machine', loadType: 'kw', load: 0, phaseType: '3', voltage: 400, pf: 0.85,
          length: 30, distanceUnit: 'm', ambient: 80, maxDrop: 2.5,
          material: 'cu', insulation: 'pvc', cableType: 'BYA_SINGLE', installation: 'conduitConcealed', groupFactor: 1.0
        });
        const r2 = computeExistingCable({
          material: 'cu', insulation: 'pvc', cableType: 'BYA_SINGLE', size: 16, runs: 1,
          installation: 'conduitConcealed', phaseVal: '3', voltage: 0, pf: 0.85, length: 30,
          distanceUnit: 'm', ambient: 35, groupFactor: 1.0
        });
        return truthy(r1.selectedCableSize === null && r1.messages.length > 0 && r2.verificationRequired === true, 'Invalid cable inputs safely guarded');
      })
    ]
  };

  /* ---------- DYNAMIC PLUGIN REGISTRY ---------- */
  const MODULE_REGISTRY = [
    { key: 'ac',    name: '01. AC Capacity & Room Cooling',  fn: 'verifyAcTestCases',             onclick: 'showAcCalculator',        tests: BUILTIN_SUITES.ac },
    { key: 'tx',    name: '02. Transformer Loading',         fn: 'verifyTxLoadingTestCases',      onclick: 'showTxLoadingCalculator', tests: BUILTIN_SUITES.tx },
    { key: 'gen',   name: '03. Generator Sizing',            fn: 'verifyGenSizingTestCases',      onclick: 'showGenSizingCalculator', tests: BUILTIN_SUITES.gen },
    { key: 'lux',   name: '04. Lighting / Lux',              fn: 'verifyLuxTestCases',            onclick: 'showLuxCalculator',       tests: BUILTIN_SUITES.lux },
    { key: 'earth', name: '05. Earthing',                    fn: 'verifyEarthingTestCases',       onclick: 'showEarthingCalculator',  tests: BUILTIN_SUITES.earth },
    { key: 'pfi',   name: '06. PFI / Capacitor Bank',        fn: 'verifyPfiTestCases',            onclick: 'showPfiCalculator',       tests: BUILTIN_SUITES.pfi },
    { key: 'conv',  name: '07. Power Converter',             fn: 'verifyPowerConverterTestCases', onclick: 'showConverter',           tests: BUILTIN_SUITES.conv },
    { key: 'load',  name: '08. Load Calculator',             fn: 'verifyLoadTestCases',           onclick: 'showLoadCalculator',      tests: BUILTIN_SUITES.load },
    { key: 'brk',   name: '09. MCB / MCCB / ACB Selection',  fn: 'verifyBreakerTestCases',        onclick: 'showBreakerSelection',    tests: BUILTIN_SUITES.brk },
    { key: 'sub',   name: '10. Substation, Gen & Fault kA',  fn: 'verifySubstationTestCases',     onclick: 'showSubstationTool',      tests: BUILTIN_SUITES.sub },
    { key: 'ups',   name: '11. IPS / UPS & Battery Backup',  fn: 'verifyUpsTestCases',            onclick: 'showUpsCalculator',       tests: BUILTIN_SUITES.ups },
    { key: 'cable', name: '12. Cable Sizing & Audit',        fn: 'verifyCableTestCases',          onclick: 'showCableCalculator',     tests: BUILTIN_SUITES.cable }
  ];

  /* ---------- RUN EXISTING verify*TestCases() SAFELY ---------- */
  function runExistingVerifier(meta) {
    if (!meta.fn) return [];
    const fn = global[meta.fn];
    if (typeof fn !== 'function') {
      return [
        makeCase(meta.name, `${meta.fn}()`, () => ({
          pass: false,
          expected: 'Function defined',
          actual: 'undefined',
          note: 'Make sure electrical-tools.js is loaded first'
        }))
      ];
    }

    const origTable = console.table;
    let rows = [];
    try {
      console.table = function () {};
      rows = fn();
    } catch (err) {
      console.table = origTable;
      return [
        makeCase(meta.name, `${meta.fn}()`, () => ({
          pass: false,
          expected: 'Array of passing tests',
          actual: `Threw: ${err.message}`,
          note: 'Runtime crash inside existing verifier'
        }))
      ];
    } finally {
      console.table = origTable;
    }

    if (!Array.isArray(rows) || rows.length === 0) {
      return [
        makeCase(meta.name, `${meta.fn}()`, () => ({
          pass: false,
          expected: 'Non-empty test result array',
          actual: typeof rows,
          note: 'Invalid return value'
        }))
      ];
    }

    return rows.map((row, idx) => {
      const testLabel = row && row.name ? `[Existing] ${row.name}` : `[Existing] Case #${idx + 1}`;
      const isPass = Boolean(row && row.pass === true);
      const snapshot = row ? JSON.stringify(row) : 'null';
      return {
        module: meta.name,
        test: testLabel,
        status: isPass ? 'PASS' : 'FAIL',
        pass: isPass,
        expected: 'pass: true',
        actual: isPass ? 'pass: true' : snapshot,
        note: isPass ? '' : 'Existing verifier reported pass: false'
      };
    });
  }

  /* ---------- COVERAGE & UI SMOKE GUARD ---------- */
  function buildCoverageReport() {
    const modName = '00. Coverage & UI Smoke Guard';
    const results = [];

    if (typeof document === 'undefined') {
      return { key: 'coverage', name: modName, existingCount: 0, independentCount: 0, results: [], untestedTools: [] };
    }

    const buttons = Array.from(document.querySelectorAll('#electricalPage .tool'));
    const registeredHandlers = new Set(MODULE_REGISTRY.map(m => m.onclick).filter(Boolean));
    const untestedTools = [];

    results.push(
      makeCase(modName, '[Smoke] Electrical page has >= 12 tool buttons', () => ({
        pass: buttons.length >= 12,
        expected: '>= 12 buttons',
        actual: `${buttons.length} buttons`,
        note: ''
      }))
    );

    buttons.forEach((btn, idx) => {
      const title = (btn.querySelector('b')?.textContent || `Tool #${idx + 1}`).trim();
      const rawClick = btn.getAttribute('onclick') || '';
      const match = rawClick.match(/([a-zA-Z0-9_$]+)\s*\(/);
      const handlerName = match ? match[1] : '';

      results.push(
        makeCase(modName, `[UI Handler] "${title}" -> ${handlerName}() exists`, () => ({
          pass: Boolean(handlerName && typeof global[handlerName] === 'function'),
          expected: 'Global function defined',
          actual: handlerName ? typeof global[handlerName] : 'missing onclick',
          note: rawClick
        }))
      );

      const isCovered = handlerName && registeredHandlers.has(handlerName);
      if (!isCovered) untestedTools.push(`${title} (${handlerName || 'no-onclick'})`);

      results.push(
        makeCase(modName, `[Test Guard] "${title}" has registered verification module`, () => ({
          pass: Boolean(isCovered),
          expected: 'Registered in EEEGPT_VERIFY',
          actual: isCovered ? 'Covered' : '⚠️ UNTESTED TOOL DETECTED',
          note: isCovered ? '' : 'Register tests via EEEGPT_VERIFY.registerModule({ key, name, fn, onclick, tests })'
        }))
      );
    });

    return {
      key: 'coverage',
      name: modName,
      existingCount: 0,
      independentCount: results.length,
      results,
      untestedTools
    };
  }

  /* ---------- RUNNERS ---------- */
  function runSingleModuleInternal(meta, includeIndependent = true) {
    const existingResults = runExistingVerifier(meta);
    let indResults = [];
    if (includeIndependent && typeof meta.tests === 'function') {
      indResults = meta.tests(meta.name) || [];
    }
    return {
      key: meta.key,
      name: meta.name,
      existingCount: existingResults.length,
      independentCount: indResults.length,
      results: [...existingResults, ...indResults]
    };
  }

  function printSummaryReport(moduleReports, titleLabel) {
    const allResults = [];
    const moduleSummaryRows = moduleReports.map(mr => {
      const passed = mr.results.filter(r => r.pass).length;
      const failed = mr.results.length - passed;
      allResults.push(...mr.results);
      return {
        Module: mr.name,
        Existing: mr.existingCount,
        Independent: mr.independentCount,
        Total: mr.results.length,
        Passed: passed,
        Failed: failed,
        Status: failed === 0 ? '✅ PASS' : '❌ FAIL'
      };
    });

    const totalTests = allResults.length;
    const totalPassed = allResults.filter(r => r.pass).length;
    const totalFailed = totalTests - totalPassed;
    const failedCases = allResults.filter(r => !r.pass);

    console.log(`\n================ ${titleLabel} ================`);
    console.table(moduleSummaryRows);

    if (failedCases.length > 0) {
      console.error(`❌ ${failedCases.length} TEST(S) FAILED:`);
      console.table(failedCases.map(f => ({
        Module: f.module,
        Test: f.test,
        Expected: f.expected,
        Actual: f.actual,
        Note: f.note
      })));
    } else {
      console.log(`✅ ALL ${totalPassed}/${totalTests} TESTS PASSED! (${MODULE_REGISTRY.length} Tools Covered, 0 Failures)`);
    }

    return {
      totalTests,
      totalPassed,
      totalFailed,
      allPassed: totalFailed === 0,
      coveredModules: MODULE_REGISTRY.length,
      moduleSummary: moduleSummaryRows,
      failedCases,
      allResults
    };
  }

  const EEEGPT_VERIFY = {
    registerModule(cfg) {
      if (!cfg || !cfg.key || !cfg.name) {
        console.warn('EEEGPT_VERIFY.registerModule requires { key, name, tests }');
        return false;
      }
      const idx = MODULE_REGISTRY.findIndex(m => m.key === cfg.key);
      const entry = {
        key: String(cfg.key),
        name: String(cfg.name),
        fn: cfg.fn || null,
        onclick: cfg.onclick || null,
        tests: typeof cfg.tests === 'function' ? cfg.tests : () => []
      };
      if (idx >= 0) MODULE_REGISTRY[idx] = entry;
      else MODULE_REGISTRY.push(entry);
      return true;
    },
    runAll() {
      const cov = buildCoverageReport();
      const reports = [cov, ...MODULE_REGISTRY.map(m => runSingleModuleInternal(m, true))];
      return printSummaryReport(reports, 'EEEGPT MASTER ENGINEERING VERIFICATION (ALL 12+ TOOLS)');
    },
    runLegacyExisting() {
      const reports = MODULE_REGISTRY.map(m => runSingleModuleInternal(m, false));
      return printSummaryReport(reports, 'EEEGPT EXISTING VERIFIERS SUMMARY');
    },
    runCoverageAudit() {
      const cov = buildCoverageReport();
      return printSummaryReport([cov], 'EEEGPT TOOL COVERAGE & UI SMOKE AUDIT');
    },
    runModule(keyOrName) {
      const q = String(keyOrName || '').trim().toLowerCase();
      const meta = MODULE_REGISTRY.find(m => m.key === q || m.name.toLowerCase().includes(q));
      if (!meta) {
        console.warn(`Unknown module "${keyOrName}". Valid keys: ${MODULE_REGISTRY.map(m => m.key).join(', ')}`);
        return null;
      }
      const report = runSingleModuleInternal(meta, true);
      return printSummaryReport([report], `EEEGPT MODULE VERIFICATION: ${meta.name}`);
    },
    listModules() {
      return MODULE_REGISTRY.map(m => ({ key: m.key, name: m.name, verifier: m.fn, onclick: m.onclick }));
    },
    helpers: { makeCase, approx, equal, truthy }
  };

  global.EEEGPT_VERIFY = EEEGPT_VERIFY;
})(window);