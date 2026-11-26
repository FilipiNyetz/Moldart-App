import assert from "node:assert/strict";
import { test } from "node:test";
import {
  calculateCosts,
  money,
  parseNumber,
  roundCents,
  validSettings,
  validTime,
} from "../src/models/calculations";
import {
  captureSnapshot,
  createInitialData,
  defaultSettings,
} from "../src/models/seed";

test("Mini Jesus matches every value supplied in the specification", () => {
  const product = createInitialData().products[0];
  const result = calculateCosts(product, product.snapshot, 25);
  assert.deepEqual(result, {
    filament: 7.5,
    printing: 4.25,
    finishing: 6,
    additional: 1.5,
    total: 19.25,
    suggested: 24.07,
    profit: 5.75,
    margin: 23,
  });
  assert.equal(money(result.total), "R$ 19,25");
});
test("rounds components before adding, and suggested price upward", () => {
  const data = createInitialData();
  const snapshot = captureSnapshot(
    { ...data.filaments[0], pricePerKg: 105 },
    {
      ...defaultSettings,
      energy: 0.3,
      depreciation: 0,
      maintenance: 0,
      labor: 0.3,
      margin: 20,
    },
  );
  const result = calculateCosts(
    { grams: 1, printMinutes: 1, finishMinutes: 1, additional: 0.005 },
    snapshot,
  );
  assert.equal(result.total, 0.14); // 0.11 + 0.01 + 0.01 + 0.01
  assert.equal(result.suggested, 0.18);
  assert.equal(
    calculateCosts(
      { grams: 0, printMinutes: 0, finishMinutes: 0, additional: 20 },
      snapshot,
    ).suggested,
    25,
  );
});
test("no price leaves profit and margin blank; a sale below cost produces loss", () => {
  const p = createInitialData().products[0];
  assert.equal(calculateCosts(p, p.snapshot).profit, undefined);
  assert.equal(calculateCosts(p, p.snapshot).margin, undefined);
  const loss = calculateCosts(p, p.snapshot, 10);
  assert.equal(loss.profit, -9.25);
  assert.equal(loss.margin, -92.5);
});
test("snapshots isolate saved products from later configuration and filament edits", () => {
  const data = createInitialData(),
    product = data.products[0];
  const before = calculateCosts(product, product.snapshot);
  data.settings.energy = 100;
  data.settings.margin = 80;
  data.filaments[0].pricePerKg = 500;
  assert.deepEqual(calculateCosts(product, product.snapshot), before);
  assert.notEqual(
    calculateCosts(product, captureSnapshot(data.filaments[0], data.settings))
      .total,
    before.total,
  );
});
test("accepts zero rates and stock, and rejects invalid times, negative values and margins", () => {
  assert.equal(validTime("0", "0"), true);
  assert.equal(validTime("0", "0", true), false);
  assert.equal(validTime("4", "50", true), true);
  assert.equal(validTime("1", "60"), false);
  assert.equal(validTime("1,5", "0"), false);
  assert.equal(validTime("-1", "2"), false);
  assert.equal(parseNumber("0"), 0);
  assert.equal(parseNumber("19,25"), 19.25);
  for (const invalid of ["", "-1", "Infinity", "1e2", "abc", "1,2,3"])
    assert.equal(parseNumber(invalid), undefined);
  assert.equal(
    validSettings({
      energy: 0,
      depreciation: 0,
      maintenance: 0,
      labor: 0,
      additional: 0,
      margin: 0,
    }),
    true,
  );
  assert.equal(validSettings({ ...defaultSettings, margin: 99.9 }), true);
  assert.equal(validSettings({ ...defaultSettings, margin: 100 }), false);
  assert.equal(validSettings({ ...defaultSettings, labor: -1 }), false);
});
test("zero-cost product and zero desired margin produce a valid zero suggestion", () => {
  const data = createInitialData();
  const snapshot = captureSnapshot(
    { ...data.filaments[0], pricePerKg: 0 },
    {
      energy: 0,
      depreciation: 0,
      maintenance: 0,
      labor: 0,
      additional: 0,
      margin: 0,
    },
  );
  const result = calculateCosts(
    { grams: 10, printMinutes: 30, finishMinutes: 0, additional: 0 },
    snapshot,
    5,
  );
  assert.equal(result.total, 0);
  assert.equal(result.suggested, 0);
  assert.equal(result.margin, 100);
});
test("decimal rounding handles values near binary floating point boundaries", () => {
  assert.equal(roundCents(10.075), 1008);
  assert.equal(roundCents(1.005), 101);
  assert.equal(roundCents(0.105), 11);
  const data = createInitialData();
  const snapshot = captureSnapshot(
    { ...data.filaments[0], pricePerKg: 100.75 },
    { ...defaultSettings, margin: 99.99 },
  );
  const result = calculateCosts(
    { grams: 100, printMinutes: 0, finishMinutes: 0, additional: 0 },
    snapshot,
  );
  assert.equal(result.filament, 10.08);
  assert.equal(result.suggested, 100800);
});
