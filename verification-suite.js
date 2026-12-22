/* =========================================================
   EEEGPT – MASTER ENGINEERING VERIFICATION SYSTEM
   File: verification-suite.js (Zero UI / Zero Production Side-Effects)
   Usage in Browser Console:
     EEEGPT_VERIFY.runAll()
     EEEGPT_VERIFY.runModule('pfi')   // 'ac' | 'tx' | 'gen' | 'lux' | 'earth' | 'pfi'
     EEEGPT_VERIFY.runLegacyExisting()
========================================================= */

(function (global) {
  'use strict';

  const MODULE_META = [
    { key: 'ac',    name: '01. AC Capacity & Room Cooling', fn: 'verifyAcTestCases' },
    { key: 'tx',    name: '02. Transformer Loading',        fn: 'verifyTxLoadingTestCases' },
    { key: 'gen',   name: '03. Generator Sizing',           fn: 'verifyGenSizingTestCases' },
    { key: 'lux',   name: '04. Lighting / Lux',             fn: 'verifyLuxTestCases' },
    { key: 'earth', name: '05. Earthing',                   fn: 'verifyEarthingTestCases' },
    { key: 'pfi',   name: '06. PFI / Capacitor Bank',       fn: 'verifyPfiTestCases' }
  ];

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

  /* ---------- RUN EXISTING verify*TestCases() SAFELY ---------- */
  function runExistingVerifier(meta) {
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

    // Temporarily suppress console.table spam from individual verifiers while collecting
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

  /* ---------- INDEPENDENT REFERENCE & BOUNDARY TEST SUITES ---------- */
  function getIndependentSuites() {
    return {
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
          const expKva = (Math.sqrt(3) * 400 * 900) / 1000; // 623.538 kVA
          const expFreed = expKva - (expKva * 0.90 / 0.98); // ~50.90 kVA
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
      ]
    };
  }

  /* ---------- RUNNERS ---------- */
  function runSingleModuleInternal(meta, includeIndependent = true) {
    const existingResults = runExistingVerifier(meta);
    const indSuites = getIndependentSuites();
    const indResults = includeIndependent && typeof indSuites[meta.key] === 'function'
      ? indSuites[meta.key](meta.name)
      : [];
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
      console.log(`✅ ALL ${totalPassed}/${totalTests} TESTS PASSED! Zero failures.`);
    }

    return {
      totalTests,
      totalPassed,
      totalFailed,
      allPassed: totalFailed === 0,
      moduleSummary: moduleSummaryRows,
      failedCases,
      allResults
    };
  }

  const EEEGPT_VERIFY = {
    runAll() {
      const reports = MODULE_META.map(m => runSingleModuleInternal(m, true));
      return printSummaryReport(reports, 'EEEGPT MASTER ENGINEERING VERIFICATION (FULL SUITE)');
    },
    runLegacyExisting() {
      const reports = MODULE_META.map(m => runSingleModuleInternal(m, false));
      return printSummaryReport(reports, 'EEEGPT EXISTING VERIFIERS SUMMARY');
    },
    runModule(keyOrName) {
      const q = String(keyOrName || '').trim().toLowerCase();
      const meta = MODULE_META.find(m => m.key === q || m.name.toLowerCase().includes(q));
      if (!meta) {
        console.warn(`Unknown module "${keyOrName}". Valid keys: ${MODULE_META.map(m => m.key).join(', ')}`);
        return null;
      }
      const report = runSingleModuleInternal(meta, true);
      return printSummaryReport([report], `EEEGPT MODULE VERIFICATION: ${meta.name}`);
    },
    listModules() {
      return MODULE_META.map(m => ({ key: m.key, name: m.name, verifier: m.fn }));
    }
  };

  global.EEEGPT_VERIFY = EEEGPT_VERIFY;
})(window);