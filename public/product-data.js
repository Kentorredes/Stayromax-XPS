/* global module */
// Planning options only. Source and release gates are in docs/product-register.md.
(function (root) {
  "use strict";
  const board = {
    lengthMm: 1250,
    widthMm: 600,
    finish: "smooth",
    thicknesses: [25, 30, 40, 50, 60, 70, 75, 100, 150, 200],
    edges: ["shiplap", "square"],
    grades: [
      { id: "IV", compressive: 173, density: "22–28", flexural: 345 },
      { id: "VI", compressive: 276, density: "32–35", flexural: 414 },
      { id: "VII", compressive: 414, density: "40–45", flexural: 517 },
      { id: "V", compressive: 690, density: "≥48", flexural: 690 },
    ],
  };
  board.area = (board.lengthMm * board.widthMm) / 1e6;
  board.size = board.widthMm + " × " + board.lengthMm;
  // Official roof page expresses the indicative R-value with lambda = 0.030 W/m·K.
  board.lambda = 0.030;
  board.rValue = (thicknessMm) => thicknessMm / 1000 / 0.030;
  const insert = { type: "13", finish: "rough" };
  const insertDesigns = Object.freeze([
    Object.freeze({ no: "01", block: Object.freeze([40, 25, 20]), insert: Object.freeze([40, 20, 10]) }),
    Object.freeze({ no: "02", block: Object.freeze([40, 30, 20]), insert: Object.freeze([40, 20, 10]) }),
    Object.freeze({ no: "03", block: Object.freeze([40, 25, 20]), insert: Object.freeze([40, 20, 11.5]) }),
    Object.freeze({ no: "04", block: Object.freeze([40, 30, 20]), insert: Object.freeze([40, 20, 11.5]) }),
    Object.freeze({ no: "05", block: Object.freeze([40, 20, 20]), insert: Object.freeze([40, 20, 7.5]) }),
    Object.freeze({ no: "06", block: Object.freeze([40, 19, 20]), insert: Object.freeze([40, 19, 7.5]) }),
    Object.freeze({ no: "07", block: Object.freeze([39, 20, 20]), insert: Object.freeze([39, 20, 6]) }),
    Object.freeze({ no: "08", block: Object.freeze([39.5, 20, 20]), insert: Object.freeze([39.5, 20, 6]) }),
    Object.freeze({ no: "09", block: Object.freeze([40, 20, 20]), insert: Object.freeze([40, 20, 6]) }),
  ]);
  const insertDensities = Object.freeze([
    Object.freeze({ density: "30–32", compressive: "210–224" }),
    Object.freeze({ density: "32–35", compressive: "224–245" }),
    Object.freeze({ density: "38–42", compressive: "266–294" }),
    Object.freeze({ density: "42–45", compressive: "295–315" }),
  ]);
  const geofoam = Object.freeze({
    blockMm: Object.freeze([2500, 700, 400]),
    grades: Object.freeze([
      Object.freeze({ id: "G1", density: "32–35", compressive: 105, flexural: 414, ref: "XPS 29", proposed: false }),
      Object.freeze({ id: "G2", density: "38–40", compressive: 160, flexural: 517, ref: "XPS 36", proposed: false }),
      Object.freeze({ id: "G3", density: "42–45", compressive: 220, flexural: 600, ref: "XPS 36", proposed: true }),
      Object.freeze({ id: "G4", density: "48–50", compressive: 280, flexural: 689, ref: "XPS 48", proposed: false }),
    ]),
    conductivity: 0.029,
    waterAbsorption: "≤0.5",
    oxygenIndex: "≥24",
  });
  // Integer arithmetic keeps exact multiples exact.
  function scaled(value, places, max, allowZero = false) {
    const raw = String(value).trim();
    if (!/^\d{1,6}(?:\.\d+)?$/.test(raw)) throw new RangeError("decimal");
    const [whole, part = ""] = raw.split(".");
    if (
      part.length > places ||
      Number(raw) > max ||
      (!allowZero && !Number(raw))
    )
      throw new RangeError("range");
    return BigInt(whole + part.padEnd(places, "0"));
  }
  function fillEstimate(
    length,
    width,
    depth,
    allowance,
    blockMm = geofoam.blockMm,
  ) {
    const dimensions = [length, width, depth].map((v) => scaled(v, 3, 10000));
    const percent = scaled(allowance, 2, 100, true);
    const volume = dimensions.reduce((a, b) => a * b);
    const adjusted = volume * (10000n + percent);
    const result = {
      volume: Number(volume) / 1e9,
      adjusted: Number(adjusted) / 1e13,
    };
    if (blockMm) {
      if (!Array.isArray(blockMm) || blockMm.length !== 3)
        throw new RangeError("dimensions");
      const unit = blockMm
        .map((v) => scaled(v, 0, 100000))
        .reduce((a, b) => a * b);
      result.unit = Number(unit) / 1e9;
      result.count = String((adjusted + unit * 10000n - 1n) / (unit * 10000n));
    }
    return result;
  }
  const catalogue = { board, insert, insertDesigns, insertDensities, geofoam, fillEstimate };
  if (typeof module !== "undefined") module.exports = catalogue;
  else root.spfProducts = catalogue;
})(globalThis);
