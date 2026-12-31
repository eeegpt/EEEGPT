function parseSlotSpan(pitchStr, fallbackSpan) {
  const nums = String(pitchStr || '').match(/\d+/g);
  if (nums && nums.length >= 2) {
    const a = Number(nums[0]);
    const b = Number(nums[1]);
    if (b > a) return b - a;
  }
  return fallbackSpan;
}

function build3PhDiagram(design, inputs) {
  const poles = Number(inputs.poles) || parseInt(design.ratings?.poles, 10) || 4;
  const slots = Number(inputs.slots) || parseInt(design.ratings?.slots, 10) || 36;
  const p3 = design.threePhase || {};
  const isDouble = p3.layerKey === 'double';
  const tau = slots / poles;
  const span = parseSlotSpan(p3.coilPitch, Math.max(2, Math.round(isDouble ? tau * 0.833 : tau)));

  // Standard 60-degree phase belt sequence: +U, -W, +V, -U, +W, -V
  const beltCycle = [
    { phase: 'U', pol: '+', color: '#dc2626', label: 'R (U)' },
    { phase: 'W', pol: '-', color: '#2563eb', label: 'B (W)' },
    { phase: 'V', pol: '+', color: '#d97706', label: 'Y (V)' },
    { phase: 'U', pol: '-', color: '#dc2626', label: 'R (U)' },
    { phase: 'W', pol: '+', color: '#2563eb', label: 'B (W)' },
    { phase: 'V', pol: '-', color: '#d97706', label: 'Y (V)' }
  ];

  const totalBelts = 3 * poles;
  const topLayer = new Array(slots);

  // Distribute slots cleanly across 3*P phase belts (handles integer & fractional q)
  for (let b = 0; b < totalBelts; b++) {
    const startIdx = Math.round((b * slots) / totalBelts);
    const endIdx = Math.round(((b + 1) * slots) / totalBelts);
    const belt = beltCycle[b % 6];
    for (let s = startIdx; s < endIdx; s++) {
      const slotNo = (s % slots) + 1;
      topLayer[slotNo - 1] = {
        slot: slotNo,
        phase: belt.phase,
        pol: belt.pol,
        color: belt.color,
        label: belt.label
      };
    }
  }

  const slotMap = topLayer.map((top, idx) => {
    const bottomIdx = (idx - span + slots) % slots;
    const bot = topLayer[bottomIdx];
    return {
      slot: idx + 1,
      topPhase: top.phase,
      topPol: top.pol,
      color: top.color,
      bottomPhase: isDouble ? bot.phase : null,
      bottomPol: isDouble ? (bot.pol === '+' ? '-' : '+') : null,
      bottomColor: isDouble ? bot.color : null
    };
  });

  // Build sample representative coils for Linear Diagram (First 2 poles / max 18 coils)
  const coils = [];
  for (let i = 0; i < slots; i++) {
    const s = slotMap[i];
    if (!isDouble && s.topPol === '-') continue; // Single layer draws outgoing half
    const endSlot = ((i + span) % slots) + 1;
    coils.push({
      from: i + 1,
      to: endSlot,
      phase: s.topPhase,
      pol: s.topPol,
      color: s.color
    });
  }

  return {
    type: '3ph',
    slots,
    poles,
    layer: isDouble ? 'double' : 'single',
    span,
    connBase: p3.connBase || 'star',
    connLabel: p3.connection || 'Star (Y)',
    coilsPerGroup: p3.coilsPerGroup || Math.max(1, Math.round(slots / (3 * poles))),
    groupsPerPhase: poles,
    slotMap,
    coils,
    phaseLegend: [
      { code: 'U (R)', color: '#dc2626', leads: 'U1 — U2' },
      { code: 'V (Y)', color: '#d97706', leads: 'V1 — V2' },
      { code: 'W (B)', color: '#2563eb', leads: 'W1 — W2' }
    ],
    groupRule: p3.parallelCircuits === 2
      ? `প্রতি ফেজে ${poles}টি গ্রুপ — ২টি প্যারালাল সার্কিট (2Y/2Δ): প্রথম ${poles / 2} গ্রুপ ও শেষ ${poles / 2} গ্রুপ আলাদা প্যারালাল`
      : `প্রতি ফেজে ${poles}টি গ্রুপ — Series সংযোগ: Finish-to-Finish, Start-to-Start (N-S-N-S পোলারিটি)`,
    terminalNotes: p3.connBase === 'star'
      ? 'Star Point: U2-V2-W2 একসাথে শর্ট করুন • 3-Ph সাপ্লাই দিন: U1 (R), V1 (Y), W1 (B)'
      : 'Delta Bridge: U1-W2 (R), V1-U2 (Y), W1-V2 (B) শর্ট করুন • স্টার-ডেল্টার জন্য ৬টি লিড বাইরে রাখুন'
  };
}

function build1PhDiagram(design, inputs, motorType) {
  const poles = Number(inputs.poles) || parseInt(design.ratings?.poles, 10) || 4;
  const slots = Number(inputs.slots) || parseInt(design.ratings?.slots, 10) || 24;
  const isFan = motorType === 'fan_motor';
  const slotsPerPole = slots / poles;
  const span = Math.max(1, Math.round(slotsPerPole) - (isFan ? 0 : 1));

  const slotMap = new Array(slots);
  for (let i = 0; i < slots; i++) {
    slotMap[i] = {
      slot: i + 1,
      topPhase: 'M',
      topPol: '+',
      color: '#2563eb',
      bottomPhase: null,
      bottomPol: null,
      bottomColor: null
    };
  }

  if (isFan || slotsPerPole <= 2.5) {
    // Ceiling/Table Fan alternating Main & Aux poles
    for (let i = 0; i < slots; i++) {
      const poleIdx = Math.floor(i / 2);
      const pol = poleIdx % 2 === 0 ? '+' : '-';
      const isMain = i % 2 === 0;
      slotMap[i] = {
        slot: i + 1,
        topPhase: isMain ? 'M' : 'A',
        topPol: pol,
        color: isMain ? '#2563eb' : '#ea580c',
        bottomPhase: null,
        bottomPol: null,
        bottomColor: null
      };
    }
  } else {
    // 1-Phase Induction: ~67% Main centered per pole, ~33% Aux shifted 90 deg electrical
    const mainCountPerPole = Math.max(2, Math.round(slotsPerPole * 0.66));
    for (let p = 0; p < poles; p++) {
      const pol = p % 2 === 0 ? '+' : '-';
      const start = Math.round(p * slotsPerPole);
      const end = Math.round((p + 1) * slotsPerPole);
      for (let s = start; s < end; s++) {
        const idx = s % slots;
        const offset = s - start;
        const isMain = offset < mainCountPerPole;
        slotMap[idx] = {
          slot: idx + 1,
          topPhase: isMain ? 'M' : 'A',
          topPol: pol,
          color: isMain ? '#2563eb' : '#ea580c',
          bottomPhase: null,
          bottomPol: null,
          bottomColor: null
        };
      }
    }
  }

  const coils = [];
  for (let i = 0; i < slots; i++) {
    const s = slotMap[i];
    if (s.topPol === '-') continue;
    const endSlot = ((i + (isFan ? 1 : span)) % slots) + 1;
    coils.push({
      from: i + 1,
      to: endSlot,
      phase: s.topPhase,
      pol: s.topPol,
      color: s.color
    });
  }

  const capText = design.capacitor?.runCap && design.capacitor.runCap !== 'Not Required'
    ? design.capacitor.runCap
    : (design.capacitor?.startCap || 'Capacitor');

  return {
    type: '1ph',
    slots,
    poles,
    layer: 'single',
    span: isFan ? 1 : span,
    isFan,
    capText,
    slotMap,
    coils,
    phaseLegend: [
      { code: 'Main (Running)', color: '#2563eb', leads: 'M1 — M2' },
      { code: 'Aux (Starting)', color: '#ea580c', leads: 'A1 — A2' }
    ],
    groupRule: `Main ও Auxiliary উভয় কয়েলে ${poles}টি করে পোল গ্রুপ Series-এ (Finish-to-Finish, Start-to-Start) সংযুক্ত হবে।`,
    terminalNotes: `Common = M1+A1 (Neutral) • Line = M2 • Capacitor (${capText}) যুক্ত হবে M2 ও A2-এর মাঝে। (ঘূর্ণন উল্টাতে A1 ↔ A2 বদল করুন)`
  };
}

function attachWindingDiagram(design, payload) {
  if (!design || !payload) return design;
  const inputs = payload.inputs || {};
  design.windingDiagram = design.isThreePhase
    ? build3PhDiagram(design, inputs)
    : build1PhDiagram(design, inputs, payload.motorType);
  return design;
}

module.exports = {
  attachWindingDiagram
};