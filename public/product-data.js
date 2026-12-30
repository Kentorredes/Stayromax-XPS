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
  const insert = { type: "13", finish: "rough" };
  const geofoam = Object.freeze({ blockMm: Object.freeze([2500, 700, 400]) });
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
  const catalogue = { board, insert, geofoam, fillEstimate };
  if (typeof module !== "undefined") module.exports = catalogue;
  else root.spfProducts = catalogue;
})(globalThis);
