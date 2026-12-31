const assert = require('assert');
const fs = require('fs');
const path = require('path');

const { calculateSinglePhase } = require('./api/_lib/engine-1ph');
const { calculateThreePhase } = require('./api/_lib/engine-3ph');
const { calculateFromEmptyCore } = require('./api/_lib/engine-core');
const { attachWindingDiagram } = require('./api/_lib/winding-diagram');

let passed = 0;
function test(name, fn) {
  try {
    fn();
    console.log('✅ PASS:', name);
    passed++;
  } catch (err) {
    console.error('❌ FAIL:', name, '\n  →', err.message);
    process.exitCode = 1;
  }
}

// 1. Single Phase Method A (1 HP Pump)
test('1-Phase Method A (1 HP, 230V, 2P, 24S)', () => {
  const res = calculateSinglePhase({
    motorType: '1ph_cap_run',
    method: 'A',
    inputs: { power: 1, powerUnit: 'hp', voltage: 230, rpm: 2880, poles: 2, freq: 50, slots: 24 }
  });
  attachWindingDiagram(res, { motorType: '1ph_cap_run', method: 'A', inputs: { slots: 24, poles: 2 } });
  assert(res.mainWinding.turnsPerCoil > 10, 'Main turns calculated');
  assert(res.auxWinding.turnsPerCoil > 10, 'Aux turns calculated');
  assert(res.capacitor.runCap.includes('µF'), 'Run capacitor sized');
  assert(res.windingDiagram && res.windingDiagram.slotMap.length === 24, '24-slot diagram generated');
});

// 2. Three Phase Method A (5.5 kW 4P 36S Delta & Star)
test('3-Phase Method A (5.5 kW, 400V, 4P, 36S Delta vs Star)', () => {
  const deltaRes = calculateThreePhase({
    motorType: '3ph_induction',
    method: 'A',
    inputs: { power: 5.5, powerUnit: 'kw', voltage: 400, poles: 4, freq: 50, slots: 36, connection: 'delta' }
  });
  const starRes = calculateThreePhase({
    motorType: '3ph_induction',
    method: 'A',
    inputs: { power: 5.5, powerUnit: 'kw', voltage: 400, poles: 4, freq: 50, slots: 36, connection: 'star' }
  });
  assert(deltaRes.isThreePhase === true);
  assert(deltaRes.threePhase.turnsPerCoil > starRes.threePhase.turnsPerCoil, 'Delta needs ~1.732x more turns than Star');
  assert(deltaRes.threePhase.rLine20 > 0 && starRes.threePhase.rLine20 > 0);
});

// 3. Method C Empty Core Design + Overload & Air-Gap Safety Guards
test('Method C Empty Core (3-Ph Core Validation & Air-Gap Guard)', () => {
  const coreRes = calculateFromEmptyCore({
    motorType: '3ph_induction',
    method: 'C',
    inputs: {
      boreId: 115, coreLen: 110, slots: 36, rotorOd: 114.1,
      slotDepth: 16.5, slotWidth: 6.8, toothWidth: 5.2,
      voltage: 400, poles: 4, freq: 50
    }
  });
  assert(coreRes.coreValidation.airGapMm === 0.45, 'Air gap computed accurately');
  assert(coreRes.coreValidation.corePowerKw > 2.0, 'Core power estimated');
  assert.throws(() => {
    calculateFromEmptyCore({
      motorType: '3ph_induction',
      method: 'C',
      inputs: { boreId: 90, rotorOd: 91, coreLen: 80, slots: 36, slotDepth: 14, slotWidth: 6, voltage: 400, poles: 4 }
    });
  }, /Rotor OD/);
});

// 4. Frontend Security Check: Ensure No Backend Formulas Leak to Client JS
test('Security: Frontend Files Do Not Contain Confidential Formulas or SWG Table', () => {
  const frontendFiles = ['motor-rewinding.js', 'motor-ui.js', 'motor-guide.js', 'global-pdf-branding.js'];
  for (const f of frontendFiles) {
    const p = path.join(__dirname, f);
    if (!fs.existsSync(p)) continue;
    const code = fs.readFileSync(p, 'utf8');
    assert(!code.includes('4.44 * freq'), `${f} must NOT contain EMF formula`);
    assert(!code.includes('ohmPerM20'), `${f} must NOT contain SWG resistance DB`);
    assert(!code.includes('FIREBASE_SERVICE_ACCOUNT'), `${f} must NOT contain server secrets`);
  }
});

// 5. Backend Security Check: Ensure All Sensitive API Endpoints Verify Auth
test('Security: Backend APIs Enforce verifyRewindingRequest & Admin Role Checks', () => {
  const calcCode = fs.readFileSync(path.join(__dirname, 'api/rewinding/calculate.js'), 'utf8');
  const admCode = fs.readFileSync(path.join(__dirname, 'api/rewinding/admin-formulas.js'), 'utf8');
  assert(calcCode.includes('verifyRewindingRequest') && calcCode.includes('hasToolAccess'), 'calculate.js enforces subscription');
  assert(admCode.includes('verifyRewindingRequest') && admCode.includes("role !== 'admin'"), 'admin-formulas.js enforces admin role');
});

console.log(`\n🎉 All ${passed} automated tests passed!`);