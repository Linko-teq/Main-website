import assert from "node:assert/strict";
import test from "node:test";

import {
  calculateAccumulationFactorAtDistance,
  calculateBasicSnowLoadFactorCb,
  calculateCharacteristicLength,
  calculateRoofSnowDrifts,
  calculateSlopeFactorCs,
  ROOF_SNOW_DRIFT_BENCHMARKS,
  type RoofSnowDriftInput,
} from "../lib/linkoteq-modules/roof-snow-drifts-at-canopies-and-equipment.ts";

function relErr(actual: number, expected: number): number {
  if (expected === 0) return Math.abs(actual);
  return Math.abs((actual - expected) / expected);
}

test("Benchmark 1: Parapet obstruction verification (RBC Data Center, BM1)", () => {
  const bm = ROOF_SNOW_DRIFT_BENCHMARKS[0];
  const res = calculateRoofSnowDrifts(bm.input);

  assert.equal(res.mode, "OBSTRUCTION");
  assert.equal(res.driftApplicable, true);
  assert.ok(relErr(res.characteristicLengthLcM, bm.expected.characteristicLengthLcM) < 1e-6);
  assert.ok(relErr(res.basicSnowLoadFactorCb, bm.expected.basicSnowLoadFactorCb) < 1e-6);
  assert.ok(relErr(res.peakAccumulationFactorCa0, bm.expected.peakAccumulationFactorCa0) < 1e-6);
  assert.ok(relErr(res.driftLengthXdM, bm.expected.driftLengthXdM) < 1e-6);
  assert.ok(relErr(res.clearanceHeightHPrimeM, bm.expected.clearanceHeightHPrimeM) < 1e-6);
  assert.ok(relErr(res.aerodynamicShadowTenHPrimeM, bm.expected.aerodynamicShadowTenHPrimeM) < 1e-6);

  assert.ok(relErr(res.uniformSnowLoadUlsKpa, bm.expected.uniformSnowLoadUlsKpa) < 1e-6);
  assert.ok(relErr(res.uniformSnowLoadSlsKpa, bm.expected.uniformSnowLoadSlsKpa) < 1e-6);
  assert.ok(relErr(res.peakSnowLoadUlsKpa, bm.expected.peakSnowLoadUlsKpa) < 1e-6);
  assert.ok(relErr(res.peakSnowLoadSlsKpa, bm.expected.peakSnowLoadSlsKpa) < 1e-6);
  assert.ok(relErr(res.additionalSnowLoadAslKpa, bm.expected.additionalSnowLoadAslKpa) < 1e-6);

  assert.ok(relErr(res.accumulationFactorAtX, bm.expected.evaluatedCaAtX!) < 1e-6);
  assert.ok(relErr(res.snowLoadAtXUlsKpa, bm.expected.evaluatedUlsAtX!) < 1e-6);
  assert.ok(relErr(res.snowLoadAtXSlsKpa, bm.expected.evaluatedSlsAtX!) < 1e-6);
});

test("Benchmark 2: Multi-level roof to canopy verification (Canada Post, BM2)", () => {
  const bm = ROOF_SNOW_DRIFT_BENCHMARKS[1];
  const res = calculateRoofSnowDrifts(bm.input);

  assert.equal(res.mode, "LOWER_LEVEL_CANOPY");
  assert.equal(res.driftApplicable, true);
  assert.ok(relErr(res.characteristicLengthLcM, bm.expected.characteristicLengthLcM) < 1e-6);
  assert.ok(relErr(res.upperRoofCharacteristicLengthLcuM!, bm.expected.upperRoofCharacteristicLengthLcuM!) < 1e-6);
  assert.ok(relErr(res.basicSnowLoadFactorCb, bm.expected.basicSnowLoadFactorCb) < 1e-6);
  assert.ok(relErr(res.peakAccumulationFactorCa0, bm.expected.peakAccumulationFactorCa0) < 1e-6);
  assert.ok(relErr(res.driftLengthXdM, bm.expected.driftLengthXdM) < 1e-6);
  assert.ok(relErr(res.clearanceHeightHPrimeM, bm.expected.clearanceHeightHPrimeM) < 1e-6);
  assert.ok(relErr(res.aerodynamicShadowTenHPrimeM, bm.expected.aerodynamicShadowTenHPrimeM) < 1e-6);

  assert.ok(relErr(res.uniformSnowLoadUlsKpa, bm.expected.uniformSnowLoadUlsKpa) < 1e-6);
  assert.ok(relErr(res.uniformSnowLoadSlsKpa, bm.expected.uniformSnowLoadSlsKpa) < 1e-6);
  assert.ok(relErr(res.peakSnowLoadUlsKpa, bm.expected.peakSnowLoadUlsKpa) < 1e-6);
  assert.ok(relErr(res.peakSnowLoadSlsKpa, bm.expected.peakSnowLoadSlsKpa) < 1e-6);
  assert.ok(relErr(res.additionalSnowLoadAslKpa, bm.expected.additionalSnowLoadAslKpa) < 1e-6);

  assert.ok(relErr(res.accumulationFactorAtX, bm.expected.evaluatedCaAtX!) < 1e-6);
  assert.ok(relErr(res.snowLoadAtXUlsKpa, bm.expected.evaluatedUlsAtX!) < 1e-6);
  assert.ok(relErr(res.snowLoadAtXSlsKpa, bm.expected.evaluatedSlsAtX!) < 1e-6);
});

test("Benchmark 3: Rooftop unit step verification (Canada Post RTU, BM3)", () => {
  const bm = ROOF_SNOW_DRIFT_BENCHMARKS[2];
  const res = calculateRoofSnowDrifts(bm.input);

  assert.equal(res.mode, "LOWER_LEVEL_CANOPY");
  assert.equal(res.driftApplicable, true);
  assert.ok(relErr(res.characteristicLengthLcM, bm.expected.characteristicLengthLcM) < 1e-6);
  assert.ok(relErr(res.upperRoofCharacteristicLengthLcuM!, bm.expected.upperRoofCharacteristicLengthLcuM!) < 1e-6);
  assert.ok(relErr(res.basicSnowLoadFactorCb, bm.expected.basicSnowLoadFactorCb) < 1e-6);
  assert.ok(relErr(res.peakAccumulationFactorCa0, bm.expected.peakAccumulationFactorCa0) < 1e-6);
  assert.ok(relErr(res.driftLengthXdM, bm.expected.driftLengthXdM) < 1e-6);
  assert.ok(relErr(res.clearanceHeightHPrimeM, bm.expected.clearanceHeightHPrimeM) < 1e-6);
  assert.ok(relErr(res.aerodynamicShadowTenHPrimeM, bm.expected.aerodynamicShadowTenHPrimeM) < 1e-6);

  assert.ok(relErr(res.uniformSnowLoadUlsKpa, bm.expected.uniformSnowLoadUlsKpa) < 1e-6);
  assert.ok(relErr(res.uniformSnowLoadSlsKpa, bm.expected.uniformSnowLoadSlsKpa) < 1e-6);
  assert.ok(relErr(res.peakSnowLoadUlsKpa, bm.expected.peakSnowLoadUlsKpa) < 1e-6);
  assert.ok(relErr(res.peakSnowLoadSlsKpa, bm.expected.peakSnowLoadSlsKpa) < 1e-6);
  assert.ok(relErr(res.additionalSnowLoadAslKpa, bm.expected.additionalSnowLoadAslKpa) < 1e-6);

  assert.ok(relErr(res.accumulationFactorAtX, bm.expected.evaluatedCaAtX!) < 1e-6);
  assert.ok(relErr(res.snowLoadAtXUlsKpa, bm.expected.evaluatedUlsAtX!) < 1e-6);
  assert.ok(relErr(res.snowLoadAtXSlsKpa, bm.expected.evaluatedSlsAtX!) < 1e-6);
});

test("Benchmark 4: Condenser equipment unit step verification (Canada Post Condenser, BM4)", () => {
  const bm = ROOF_SNOW_DRIFT_BENCHMARKS[3];
  const res = calculateRoofSnowDrifts(bm.input);

  assert.equal(res.mode, "LOWER_LEVEL_CANOPY");
  assert.equal(res.driftApplicable, true);
  assert.ok(relErr(res.characteristicLengthLcM, bm.expected.characteristicLengthLcM) < 1e-6);
  assert.ok(relErr(res.basicSnowLoadFactorCb, bm.expected.basicSnowLoadFactorCb) < 1e-6);
  assert.ok(relErr(res.peakAccumulationFactorCa0, bm.expected.peakAccumulationFactorCa0) < 1e-6);
  assert.ok(relErr(res.driftLengthXdM, bm.expected.driftLengthXdM) < 1e-6);
  assert.ok(relErr(res.clearanceHeightHPrimeM, bm.expected.clearanceHeightHPrimeM) < 1e-6);
  assert.ok(relErr(res.aerodynamicShadowTenHPrimeM, bm.expected.aerodynamicShadowTenHPrimeM) < 1e-6);

  assert.ok(relErr(res.uniformSnowLoadUlsKpa, bm.expected.uniformSnowLoadUlsKpa) < 1e-6);
  assert.ok(relErr(res.uniformSnowLoadSlsKpa, bm.expected.uniformSnowLoadSlsKpa) < 1e-6);
  assert.ok(relErr(res.peakSnowLoadUlsKpa, bm.expected.peakSnowLoadUlsKpa) < 1e-6);
  assert.ok(relErr(res.peakSnowLoadSlsKpa, bm.expected.peakSnowLoadSlsKpa) < 1e-6);
  assert.ok(relErr(res.additionalSnowLoadAslKpa, bm.expected.additionalSnowLoadAslKpa) < 1e-6);

  assert.ok(relErr(res.accumulationFactorAtX, bm.expected.evaluatedCaAtX!) < 1e-6);
  assert.ok(relErr(res.snowLoadAtXUlsKpa, bm.expected.evaluatedUlsAtX!) < 1e-6);
  assert.ok(relErr(res.snowLoadAtXSlsKpa, bm.expected.evaluatedSlsAtX!) < 1e-6);
});

test("Obstruction drift threshold: b <= 3·Ss/γ correctly exempts narrow obstructions", () => {
  // Ss = 1.0 kPa, gamma = 3.0 kN/m³ -> 3·Ss/γ = 1.0 m
  // b = 0.8 m < 1.0 m -> exempt
  const exemptInput: RoofSnowDriftInput = {
    mode: "OBSTRUCTION",
    groundSnowLoadSsKpa: 1.0,
    associatedRainLoadSrKpa: 0.2,
    snowDensityGammaKnM3: 3.0,
    obstructionHeightHM: 2.0,
    obstructionWidthBM: 0.8,
    roofShorterDimensionWM: 20.0,
    roofLongerDimensionLM: 30.0,
  };

  const res = calculateRoofSnowDrifts(exemptInput);
  assert.equal(res.driftApplicable, false);
  assert.equal(res.peakAccumulationFactorCa0, 1.0);
  assert.equal(res.driftLengthXdM, 0.0);
  assert.equal(res.additionalSnowLoadAslKpa, 0.0);
  assert.equal(res.peakSnowLoadUlsKpa, res.uniformSnowLoadUlsKpa);
});

test("Lower roof step threshold: h <= 0.8·Ss/γ or alpha > 5° exempts shallow steps", () => {
  // Ss = 1.2 kPa, gamma = 3.0 kN/m³ -> 0.8·Ss/γ = 0.32 m
  // Step h = 0.25 m <= 0.32 m -> exempt
  const shallowStepInput: RoofSnowDriftInput = {
    mode: "LOWER_LEVEL_CANOPY",
    groundSnowLoadSsKpa: 1.2,
    associatedRainLoadSrKpa: 0.3,
    snowDensityGammaKnM3: 3.0,
    stepHeightHM: 0.25,
    roofSlopeAlphaDeg: 0.0,
    upperRoofShorterDimensionWM: 10.0,
    upperRoofLongerDimensionLM: 20.0,
    lowerRoofShorterDimensionWM: 5.0,
    lowerRoofLongerDimensionLM: 10.0,
  };
  const resShallow = calculateRoofSnowDrifts(shallowStepInput);
  assert.equal(resShallow.driftApplicable, false);
  assert.equal(resShallow.peakAccumulationFactorCa0, 1.0);
  assert.equal(resShallow.driftLengthXdM, 0.0);

  // Sloped lower roof: alpha = 10° > 5° -> exempt
  const slopedLowerInput: RoofSnowDriftInput = {
    mode: "LOWER_LEVEL_CANOPY",
    groundSnowLoadSsKpa: 1.2,
    associatedRainLoadSrKpa: 0.3,
    stepHeightHM: 2.0,
    roofSlopeAlphaDeg: 10.0,
    upperRoofShorterDimensionWM: 10.0,
    upperRoofLongerDimensionLM: 20.0,
    lowerRoofShorterDimensionWM: 5.0,
    lowerRoofLongerDimensionLM: 10.0,
  };
  const resSloped = calculateRoofSnowDrifts(slopedLowerInput);
  assert.equal(resSloped.driftApplicable, false);
});

test("Slope factor Cs and slippery roof reduction per NBCC 2005", () => {
  // Flat roof
  assert.equal(calculateSlopeFactorCs(0, false), 1.0);
  assert.equal(calculateSlopeFactorCs(30, false), 1.0);

  // Non-slippery intermediate slope: (70 - 50) / 40 = 0.50
  assert.equal(calculateSlopeFactorCs(50, false), 0.50);
  assert.equal(calculateSlopeFactorCs(70, false), 0.0);
  assert.equal(calculateSlopeFactorCs(80, false), 0.0);

  // Slippery roof: alpha <= 15° -> 1.0; 15° to 60°: (60 - 37.5) / 45 = 0.50
  assert.equal(calculateSlopeFactorCs(15, true), 1.0);
  assert.equal(calculateSlopeFactorCs(37.5, true), 0.50);
  assert.equal(calculateSlopeFactorCs(60, true), 0.0);
});

test("Input validation rejects invalid dimensions, negative loads, and non-finite numbers", () => {
  // Non-positive Ss
  assert.throws(() => calculateRoofSnowDrifts({
    mode: "OBSTRUCTION", groundSnowLoadSsKpa: 0, associatedRainLoadSrKpa: 0.4
  }), /ground snow load Ss must be strictly positive/i);

  // Negative Sr
  assert.throws(() => calculateRoofSnowDrifts({
    mode: "OBSTRUCTION", groundSnowLoadSsKpa: 1.0, associatedRainLoadSrKpa: -0.1
  }), /associated rain load Sr must be non-negative/i);

  // Missing height
  assert.throws(() => calculateRoofSnowDrifts({
    mode: "OBSTRUCTION", groundSnowLoadSsKpa: 1.0, associatedRainLoadSrKpa: 0.4, obstructionHeightHM: 0
  }), /obstruction height h must be strictly positive/i);

  // Invalid evaluation distance
  assert.throws(() => calculateRoofSnowDrifts({
    mode: "OBSTRUCTION", groundSnowLoadSsKpa: 1.0, associatedRainLoadSrKpa: 0.4, obstructionHeightHM: 1.0, evaluationDistanceXM: -2
  }), /evaluation distance x must be non-negative/i);
});
