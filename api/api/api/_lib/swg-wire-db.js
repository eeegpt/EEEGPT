// Standard Wire Gauge (SWG) Bare Copper Database (IEC / BS Imperial SWG)
const SWG_TABLE = [
  { swg: 10, mm: 3.251 }, { swg: 11, mm: 2.946 }, { swg: 12, mm: 2.642 },
  { swg: 13, mm: 2.337 }, { swg: 14, mm: 2.032 }, { swg: 15, mm: 1.829 },
  { swg: 16, mm: 1.626 }, { swg: 17, mm: 1.422 }, { swg: 18, mm: 1.219 },
  { swg: 19, mm: 1.016 }, { swg: 20, mm: 0.914 }, { swg: 21, mm: 0.813 },
  { swg: 22, mm: 0.711 }, { swg: 23, mm: 0.610 }, { swg: 24, mm: 0.559 },
  { swg: 25, mm: 0.508 }, { swg: 26, mm: 0.457 }, { swg: 27, mm: 0.417 },
  { swg: 28, mm: 0.376 }, { swg: 29, mm: 0.345 }, { swg: 30, mm: 0.315 },
  { swg: 31, mm: 0.295 }, { swg: 32, mm: 0.274 }, { swg: 33, mm: 0.254 },
  { swg: 34, mm: 0.234 }, { swg: 35, mm: 0.213 }, { swg: 36, mm: 0.193 },
  { swg: 37, mm: 0.173 }, { swg: 38, mm: 0.152 }, { swg: 39, mm: 0.132 },
  { swg: 40, mm: 0.122 }
].map(row => {
  const area = (Math.PI * row.mm * row.mm) / 4;
  const enamMm = Number((row.mm * 1.065 + 0.025).toFixed(3));
  const ohmPerM20 = 0.017241 / area;
  const gramPerM = 8.89 * area;
  return {
    ...row,
    area: Number(area.toFixed(4)),
    enamMm,
    ohmPerM20: Number(ohmPerM20.toFixed(5)),
    gramPerM: Number(gramPerM.toFixed(3))
  };
});

function findSwgByNumber(swgNum) {
  const n = Number(swgNum);
  if (!Number.isFinite(n)) return null;
  let best = SWG_TABLE[0];
  let minDiff = Infinity;
  for (const row of SWG_TABLE) {
    const diff = Math.abs(row.swg - n);
    if (diff < minDiff) {
      minDiff = diff;
      best = row;
    }
  }
  return best;
}

function findSwgByMm(diaMm) {
  const d = Number(diaMm);
  if (!Number.isFinite(d) || d <= 0) return null;
  let best = SWG_TABLE[0];
  let minDiff = Infinity;
  for (const row of SWG_TABLE) {
    const diff = Math.abs(row.mm - d);
    if (diff < minDiff) {
      minDiff = diff;
      best = row;
    }
  }
  return best;
}

function selectWireForArea(targetAreaMm2, maxSingleDiaMm = 1.25) {
  const req = Math.max(0.012, Number(targetAreaMm2) || 0.05);

  for (let parallel = 1; parallel <= 4; parallel++) {
    const perStrandArea = req / parallel;
    // Find smallest wire with area >= perStrandArea * 0.96 and diameter <= maxSingleDiaMm
    const candidates = SWG_TABLE
      .filter(w => w.mm <= maxSingleDiaMm && w.area >= perStrandArea * 0.95)
      .sort((a, b) => a.area - b.area);

    if (candidates.length > 0) {
      const w = candidates[0];
      return {
        swg: w.swg,
        mm: w.mm,
        enamMm: w.enamMm,
        parallel,
        singleArea: w.area,
        totalArea: Number((w.area * parallel).toFixed(4)),
        ohmPerM20: Number((w.ohmPerM20 / parallel).toFixed(5)),
        gramPerM: Number((w.gramPerM * parallel).toFixed(3))
      };
    }
  }

  const fallback = SWG_TABLE.find(w => w.swg === 18) || SWG_TABLE[8];
  return {
    swg: fallback.swg,
    mm: fallback.mm,
    enamMm: fallback.enamMm,
    parallel: 4,
    singleArea: fallback.area,
    totalArea: Number((fallback.area * 4).toFixed(4)),
    ohmPerM20: Number((fallback.ohmPerM20 / 4).toFixed(5)),
    gramPerM: Number((fallback.gramPerM * 4).toFixed(3))
  };
}

module.exports = {
  SWG_TABLE,
  findSwgByNumber,
  findSwgByMm,
  selectWireForArea
};