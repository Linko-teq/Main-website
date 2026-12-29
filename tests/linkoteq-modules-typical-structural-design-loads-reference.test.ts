import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateTypicalStructuralLoads,
  PRESET_ASSEMBLIES,
  TYPICAL_STRUCTURAL_LOAD_CATALOG,
  TYPICAL_STRUCTURAL_LOADS_BENCHMARKS,
  WORKBOOK_CONVERSION_FACTOR_PSF_TO_KPA,
} from "../lib/linkoteq-modules/typical-structural-design-loads-reference.ts";

test("Typical Structural Design Loads: catalog items match exact workbook psf and kPa values", () => {
  assert.equal(TYPICAL_STRUCTURAL_LOAD_CATALOG.length, 44);

  for (const item of TYPICAL_STRUCTURAL_LOAD_CATALOG) {
    const expectedKPa = Number((item.psf * WORKBOOK_CONVERSION_FACTOR_PSF_TO_KPA).toFixed(6));
    assert.ok(
      Math.abs(item.kPa - expectedKPa) < 1e-5,
      `Item ${item.id} (${item.name}) kPa ${item.kPa} does not match ${item.psf} * 0.048 = ${expectedKPa}`,
    );
  }

  // Spot-check key items from Loading_sheet.xls
  const felt = TYPICAL_STRUCTURAL_LOAD_CATALOG.find((i) => i.id === "roof-4ply-gravel");
  assert.ok(felt);
  assert.equal(felt.psf, 6.7);
  assert.equal(felt.kPa, 0.3216);

  const ballast = TYPICAL_STRUCTURAL_LOAD_CATALOG.find((i) => i.id === "roof-ballast");
  assert.ok(ballast);
  assert.equal(ballast.psf, 12.0);
  assert.equal(ballast.kPa, 0.576);

  const deck22 = TYPICAL_STRUCTURAL_LOAD_CATALOG.find((i) => i.id === "roof-metal-deck-22ga");
  assert.ok(deck22);
  assert.equal(deck22.psf, 1.76);
  assert.equal(deck22.kPa, 0.08448);

  const slab64 = TYPICAL_STRUCTURAL_LOAD_CATALOG.find((i) => i.id === "floor-slab-64mm-deck");
  assert.ok(slab64);
  assert.equal(slab64.psf, 39.7);
  assert.equal(slab64.kPa, 1.9056);

  const coreslab200 = TYPICAL_STRUCTURAL_LOAD_CATALOG.find((i) => i.id === "floor-coreslab-200mm");
  assert.ok(coreslab200);
  assert.equal(coreslab200.psf, 62.0);
  assert.equal(coreslab200.kPa, 2.976);

  const block190 = TYPICAL_STRUCTURAL_LOAD_CATALOG.find((i) => i.id === "wall-block-190mm-normal");
  assert.ok(block190);
  assert.equal(block190.psf, 45.6);
  assert.equal(block190.kPa, 2.1888);
});

test("Benchmark 1: Typical Roof 1 (4-Ply Built-up with Gravel) matches Loading_sheet.xls R69-R73", () => {
  const bm = TYPICAL_STRUCTURAL_LOADS_BENCHMARKS[0];
  const res = calculateTypicalStructuralLoads(bm.input);

  assert.equal(res.status, "OK");
  assert.equal(res.totalDeadLoadKPa, 0.47088);
  assert.equal(res.totalDeadLoadPsf, 9.81);
  assert.equal(res.deadLineLoadKNPerM, 2.82528);
  assert.equal(res.combinations.governingCombinationName, "1.25D + 1.5S + 0.5L");
  assert.equal(res.combinations.governingUlsKPa, 3.2886);
  assert.equal(res.governingFactoredLineLoadKNPerM, 19.7316);
});

test("Benchmark 2: Typical Roof 2 (Ballasted Single-Ply EPDM) matches Loading_sheet.xls R69-R73", () => {
  const bm = TYPICAL_STRUCTURAL_LOADS_BENCHMARKS[1];
  const res = calculateTypicalStructuralLoads(bm.input);

  assert.equal(res.status, "OK");
  assert.equal(res.totalDeadLoadKPa, 0.69792);
  assert.equal(res.totalDeadLoadPsf, 14.54);
  assert.equal(res.deadLineLoadKNPerM, 5.2344);
  assert.equal(res.combinations.governingCombinationName, "1.25D + 1.5S + 0.5L");
  assert.equal(res.combinations.governingUlsKPa, 4.1724);
  assert.equal(res.governingFactoredLineLoadKNPerM, 31.293);
});

test("Benchmark 3: Typical Suspended Floor with 50mm Normal Density Topping and Partitions", () => {
  const bm = TYPICAL_STRUCTURAL_LOADS_BENCHMARKS[2];
  const res = calculateTypicalStructuralLoads(bm.input);

  assert.equal(res.status, "OK");
  assert.equal(res.totalDeadLoadKPa, 4.6896);
  assert.equal(res.totalDeadLoadPsf, 97.7);
  assert.equal(res.totalLiveLoadKPa, 3.36);
  assert.equal(res.deadPointLoadKN, 253.2384);
  assert.equal(res.livePointLoadKN, 181.44);
  assert.equal(res.combinations.governingUlsKPa, 10.902);
  assert.equal(res.governingFactoredPointLoadKN, 588.708);
});

test("Benchmark 4: Typical Cavity Wall 1 (90mm Block + 75mm Space + 190mm Normal Weight Block)", () => {
  const bm = TYPICAL_STRUCTURAL_LOADS_BENCHMARKS[3];
  const res = calculateTypicalStructuralLoads(bm.input);

  assert.equal(res.status, "OK");
  assert.equal(res.totalDeadLoadKPa, 3.5424);
  assert.equal(res.totalDeadLoadPsf, 73.8);
  assert.equal(res.deadLineLoadKNPerM, 14.87808);
  assert.equal(res.combinations.governingCombinationName, "1.4D");
  assert.equal(res.combinations.governingUlsKPa, 4.95936);
  assert.equal(res.governingFactoredLineLoadKNPerM, 20.82931);
});

test("Typical Cavity Wall 2 (90mm Block + 75mm Space + 240mm Normal Weight Block)", () => {
  const preset = PRESET_ASSEMBLIES["cavity-wall-2"];
  assert.equal(preset.expectedTotalKPa, 3.9936);
  assert.equal(preset.expectedTotalPsf, 83.2);

  const res = calculateTypicalStructuralLoads({
    selectedPresetId: "cavity-wall-2",
    tributaryWidthM: 3.5,
  });

  assert.equal(res.totalDeadLoadKPa, 3.9936);
  assert.equal(res.totalDeadLoadPsf, 83.2);
  assert.equal(res.deadLineLoadKNPerM, 13.9776);
  assert.equal(res.combinations.governingUlsKPa, 5.59104);
});

test("Topping calculations: normal, semi-low, and low density topping thicknesses", () => {
  // 50mm normal density topping: 5 * 0.24 = 1.20 kPa
  const normal50 = calculateTypicalStructuralLoads({
    selectedPresetId: "custom",
    selectedLayers: [],
    toppingType: "normal",
    toppingThicknessMm: 50,
  });
  assert.equal(normal50.totalDeadLoadKPa, 1.2);
  assert.equal(normal50.totalDeadLoadPsf, 25.0);

  // 40mm semi-low density topping: 4 * 0.19008 = 0.76032 kPa
  const semi40 = calculateTypicalStructuralLoads({
    selectedPresetId: "custom",
    selectedLayers: [],
    toppingType: "semi-low",
    toppingThicknessMm: 40,
  });
  assert.equal(semi40.totalDeadLoadKPa, 0.76032);
  assert.equal(semi40.totalDeadLoadPsf, 15.84);

  // 60mm low density topping: 6 * 0.15 = 0.90 kPa
  const low60 = calculateTypicalStructuralLoads({
    selectedPresetId: "custom",
    selectedLayers: [],
    toppingType: "low",
    toppingThicknessMm: 60,
  });
  assert.equal(low60.totalDeadLoadKPa, 0.9);
  assert.equal(low60.totalDeadLoadPsf, 18.75);
});

test("Factored load combinations and boundary condition handling", () => {
  // Empty layers trigger warning
  const emptyRes = calculateTypicalStructuralLoads({
    selectedPresetId: "custom",
    selectedLayers: [],
  });
  assert.equal(emptyRes.status, "WARNING");
  assert.ok(emptyRes.diagnostics.some((d) => d.includes("dead load is 0.0 kPa")));

  // Large tributary width triggers warning
  const wideRes = calculateTypicalStructuralLoads({
    selectedPresetId: "roof-composition-1",
    tributaryWidthM: 35.0,
  });
  assert.equal(wideRes.status, "WARNING");
  assert.ok(wideRes.diagnostics.some((d) => d.includes("unusually large")));

  // Custom multi-layer composite with snow and live load combinations
  const comboRes = calculateTypicalStructuralLoads({
    selectedPresetId: "custom",
    selectedLayers: [
      { catalogId: "roof-4ply-gravel", multiplier: 1 },
      { catalogId: "roof-metal-deck-20ga", multiplier: 1 },
    ],
    specifiedLiveLoadKPa: 1.0,
    specifiedSnowLoadKPa: 2.0,
    tributaryWidthM: 2.5,
  });

  const expectedD = Number((0.3216 + 0.09984).toFixed(6)); // 0.42144 kPa
  assert.equal(comboRes.totalDeadLoadKPa, expectedD);
  // 1.4D = 1.4 * 0.42144 = 0.590016
  // 1.25D + 1.5L = 1.25 * 0.42144 + 1.5 * 1.0 = 0.5268 + 1.5 = 2.0268
  // 1.25D + 1.5S + 0.5L = 0.5268 + 3.0 + 0.5 = 4.0268 (governs)
  assert.equal(comboRes.combinations.governingCombinationName, "1.25D + 1.5S + 0.5L");
  assert.equal(comboRes.combinations.governingUlsKPa, 4.0268);
});
