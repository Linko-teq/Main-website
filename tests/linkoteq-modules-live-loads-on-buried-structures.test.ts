import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateDynamicLoadAllowancePercent,
  calculateLiveLoadsAtDepth,
  calculateLiveLoadsOnBuriedStructures,
  DEFAULT_LIVE_LOADS_INPUTS,
  LIVE_LOAD_PRESETS,
  validateLiveLoadsInputs,
  type LiveLoadsOnBuriedStructuresInput,
} from "../lib/linkoteq-modules/live-loads-on-buried-structures.ts";

test("calculateDynamicLoadAllowancePercent conforms to AASHTO LRFD and CSA S6:19 formulas", () => {
  // AASHTO: 33% at surface, decreases linearly with depth, 0% at >= 2.44m (8 ft)
  const imSurface = calculateDynamicLoadAllowancePercent("AASHTO", 0.0);
  assert.equal(imSurface, 33.0);

  const im1m = calculateDynamicLoadAllowancePercent("AASHTO", 1.0);
  // 33 * (1 - 0.41 * 1.0) = 33 * 0.59 = 19.47 -> rounded to 19.5
  assert.equal(im1m, 19.5);

  const imDeep = calculateDynamicLoadAllowancePercent("AASHTO", 3.0);
  assert.equal(imDeep, 0.0);

  // CSA S6:19: 40% at surface, min 10% for buried structures
  const dlaSurface = calculateDynamicLoadAllowancePercent("CSA", 0.0);
  assert.equal(dlaSurface, 40.0);

  const dla1m = calculateDynamicLoadAllowancePercent("CSA", 1.0);
  // 40 * (1 - 0.41 * 1.0) = 40 * 0.59 = 23.6
  assert.equal(dla1m, 23.6);

  const dlaDeep = calculateDynamicLoadAllowancePercent("CSA", 4.0);
  assert.equal(dlaDeep, 10.0); // clamped at 10% minimum per CSA

  // None & Custom
  assert.equal(calculateDynamicLoadAllowancePercent("NONE", 1.5), 0.0);
  assert.equal(calculateDynamicLoadAllowancePercent("CUSTOM", 1.5, 25.0), 25.0);
});

test("Single wheel spread, area, and vertical pressure match analytical formulations", () => {
  const inputs: LiveLoadsOnBuriedStructuresInput = {
    standard: "AASHTO_LRFD_9TH",
    wheelLoadKn: 72.5,
    tireWidthM: 0.51,
    tireLengthM: 0.25,
    transverseWheelSpacingM: 1.80,
    longitudinalAxleSpacingM: 4.30,
    depthOfFillM: 1.20,
    distributionSlopeFactor: 1.15,
    soilUnitWeightKnM3: 19.0,
    lateralEarthPressureCoeff: 0.50,
    dynamicLoadMode: "NONE", // isolate static geometry
    structureSpanM: 3.0,
  };

  const res = calculateLiveLoadsOnBuriedStructures(inputs);

  // Spread width W = 0.51 + 1.15 * 1.2 = 0.51 + 1.38 = 1.89 m
  assert.equal(res.single.spreadWidthM, 1.89);
  // Spread length L = 0.25 + 1.15 * 1.2 = 0.25 + 1.38 = 1.63 m
  assert.equal(res.single.spreadLengthM, 1.63);

  // Area A = 1.89 * 1.63 = 3.0807 m² -> rounded to 3.081 m²
  const expectedArea = 1.89 * 1.63;
  assert.ok(Math.abs(res.single.footprintAreaM2 - expectedArea) < 0.002);

  // Static pressure q = 72.5 / 3.0807 = 23.5336 kPa -> 23.53 kPa
  const expectedPressure = 72.5 / expectedArea;
  assert.ok(Math.abs(res.single.verticalPressureKpa - expectedPressure) < 0.05);

  // Centerline Boussinesq peak stress: 3P / (2 * pi * H^2) = (3 * 72.5) / (2 * pi * 1.44) = 24.02 kPa
  const expectedBoussinesq = (3 * 72.5) / (2 * Math.PI * 1.44);
  assert.ok(Math.abs(res.single.boussinesqCenterlinePressureKpa - expectedBoussinesq) < 0.05);
});

test("Dual wheel transverse overlap transition is correctly identified", () => {
  // Transverse spacing = 1.80m, tireWidth = 0.51m, slope = 1.15
  // Overlap occurs when W1 > Sx => 0.51 + 1.15 * H > 1.80 => H > (1.80 - 0.51) / 1.15 = 1.29 / 1.15 ≈ 1.1217 m
  const baseInput: LiveLoadsOnBuriedStructuresInput = {
    standard: "AASHTO_LRFD_9TH",
    wheelLoadKn: 72.5,
    tireWidthM: 0.51,
    tireLengthM: 0.25,
    transverseWheelSpacingM: 1.80,
    longitudinalAxleSpacingM: 4.30,
    depthOfFillM: 0.80, // H < 1.1217m => NOT overlapping
    distributionSlopeFactor: 1.15,
    soilUnitWeightKnM3: 19.0,
    lateralEarthPressureCoeff: 0.50,
    dynamicLoadMode: "NONE",
  };

  const shallow = calculateLiveLoadsOnBuriedStructures(baseInput);
  assert.equal(shallow.dual.isOverlapped, false);
  assert.ok(shallow.dual.transverseClearGapM > 0);
  assert.equal(shallow.dual.verticalPressureKpa, shallow.single.verticalPressureKpa);

  // Deeper fill: H = 1.50m => overlapping
  const deepInput: LiveLoadsOnBuriedStructuresInput = {
    ...baseInput,
    depthOfFillM: 1.50,
  };
  const deep = calculateLiveLoadsOnBuriedStructures(deepInput);
  assert.equal(deep.dual.isOverlapped, true);
  assert.equal(deep.dual.transverseClearGapM, 0);

  // Merged width = Sx + W1 = 1.80 + (0.51 + 1.15 * 1.5) = 1.80 + 2.235 = 4.035 m
  assert.equal(deep.dual.effectiveSpreadWidthM, 4.035);
  // Merged area = 4.035 * (0.25 + 1.15 * 1.5) = 4.035 * 1.975 = 7.9691 m²
  const expectedMergedArea = 4.035 * 1.975;
  assert.ok(Math.abs(deep.dual.footprintAreaM2 - expectedMergedArea) < 0.002);
  // Total load = 2 * 72.5 = 145 kN => pressure = 145 / 7.9691 = 18.195 kPa
  assert.ok(Math.abs(deep.dual.verticalPressureKpa - 145 / expectedMergedArea) < 0.05);
});

test("Four-load tandem arrangement correctly handles 2D biaxial overlap", () => {
  // Tandem spacing Sy = 1.20m, tireLength = 0.25m, slope = 1.15
  // Longitudinal overlap occurs when L1 > Sy => 0.25 + 1.15 * H > 1.20 => H > (1.20 - 0.25) / 1.15 = 0.95 / 1.15 ≈ 0.826 m
  const tandemInput: LiveLoadsOnBuriedStructuresInput = {
    standard: "AASHTO_LRFD_9TH",
    wheelLoadKn: 55.0,
    tireWidthM: 0.51,
    tireLengthM: 0.25,
    transverseWheelSpacingM: 1.80,
    longitudinalAxleSpacingM: 1.20,
    depthOfFillM: 1.50, // Both transverse (H > 1.12m) and longitudinal (H > 0.826m) overlap!
    distributionSlopeFactor: 1.15,
    soilUnitWeightKnM3: 19.0,
    lateralEarthPressureCoeff: 0.50,
    dynamicLoadMode: "NONE",
  };

  const res = calculateLiveLoadsOnBuriedStructures(tandemInput);

  assert.equal(res.fourLoad.isTransverseOverlapped, true);
  assert.equal(res.fourLoad.isLongitudinalOverlapped, true);

  // W4 = Sx + W1 = 1.80 + (0.51 + 1.15 * 1.5) = 1.80 + 2.235 = 4.035 m
  assert.equal(res.fourLoad.effectiveSpreadWidthM, 4.035);
  // L4 = Sy + L1 = 1.20 + (0.25 + 1.15 * 1.5) = 1.20 + 1.975 = 3.175 m
  assert.equal(res.fourLoad.effectiveSpreadLengthM, 3.175);

  const expectedArea = 4.035 * 3.175;
  assert.ok(Math.abs(res.fourLoad.footprintAreaM2 - expectedArea) < 0.002);

  const totalLoad = 4 * 55.0; // 220 kN
  const expectedPressure = totalLoad / expectedArea;
  assert.ok(Math.abs(res.fourLoad.verticalPressureKpa - expectedPressure) < 0.05);
});

test("Soil overburden and lateral earth pressure calculations verify equilibrium", () => {
  const inputs = { ...DEFAULT_LIVE_LOADS_INPUTS, depthOfFillM: 2.0, soilUnitWeightKnM3: 20.0, lateralEarthPressureCoeff: 0.50 };
  const res = calculateLiveLoadsOnBuriedStructures(inputs);

  // Soil dead load pressure = gamma * H = 20 * 2 = 40.0 kPa
  assert.equal(res.soilDeadLoadPressureKpa, 40.0);

  // Total vertical pressure = 40.0 + governing live load
  assert.equal(res.totalVerticalPressureKpa, 40.0 + res.governingLiveLoadPressureKpa);

  // Lateral soil pressure = K * 40.0 = 20.0 kPa
  assert.equal(res.lateralSoilPressureKpa, 20.0);

  // Lateral live load surcharge = K * governing live load
  assert.equal(res.lateralLiveLoadSurchargeKpa, Math.round(0.5 * res.governingLiveLoadPressureKpa * 100) / 100);

  // Lateral total = soil + live surcharge
  assert.equal(res.lateralTotalPressureKpa, res.lateralSoilPressureKpa + res.lateralLiveLoadSurchargeKpa);
});

test("All 4 standard presets execute cleanly without errors", () => {
  for (const preset of LIVE_LOAD_PRESETS) {
    const res = calculateLiveLoadsOnBuriedStructures(preset.inputs);
    assert.ok(res.governingLiveLoadPressureKpa > 0, `Preset ${preset.id} must produce positive live pressure`);
    assert.ok(res.totalVerticalPressureKpa > res.governingLiveLoadPressureKpa, `Total pressure must exceed live pressure`);
    assert.ok(res.depthSweep.length > 0, `Depth sweep must be populated for ${preset.id}`);
  }
});

test("Validation throws on non-physical negative or zero inputs", () => {
  assert.throws(() => {
    calculateLiveLoadsOnBuriedStructures({ ...DEFAULT_LIVE_LOADS_INPUTS, wheelLoadKn: -10 });
  }, /Wheel load must be strictly positive/);

  assert.throws(() => {
    calculateLiveLoadsOnBuriedStructures({ ...DEFAULT_LIVE_LOADS_INPUTS, depthOfFillM: 0 });
  }, /Depth of earth fill must be strictly positive/);

  assert.throws(() => {
    calculateLiveLoadsOnBuriedStructures({ ...DEFAULT_LIVE_LOADS_INPUTS, distributionSlopeFactor: -0.5 });
  }, /Soil distribution slope factor must be strictly positive/);

  assert.throws(() => {
    calculateLiveLoadsOnBuriedStructures({ ...DEFAULT_LIVE_LOADS_INPUTS, lateralEarthPressureCoeff: -0.2 });
  }, /Lateral earth pressure coefficient/);
});

test("Depth sweep monotonically decreases live load percentage as depth increases", () => {
  const res = calculateLiveLoadsOnBuriedStructures(DEFAULT_LIVE_LOADS_INPUTS);
  const sweep = res.depthSweep;

  assert.ok(sweep.length >= 10, "Depth sweep should have at least 10 steps");
  // Live load pressure should decrease with depth
  assert.ok(
    sweep[0].governingLivePressureKpa > sweep[sweep.length - 1].governingLivePressureKpa,
    "Live pressure must attenuate with increasing depth",
  );
  // Soil dead load pressure should increase with depth
  assert.ok(
    sweep[sweep.length - 1].soilDeadLoadPressureKpa > sweep[0].soilDeadLoadPressureKpa,
    "Soil dead load must increase linearly with depth",
  );
  // Live load ratio percentage must decrease with depth
  assert.ok(
    sweep[0].liveLoadRatioPercent > sweep[sweep.length - 1].liveLoadRatioPercent,
    "Live load ratio percentage must decrease with depth",
  );
});
