import assert from "node:assert/strict";
import test from "node:test";

import {
  calculateNbccSnowLoads,
  computeBasicSnowFactor,
  computeCharacteristicLength,
  computeSlopeFactor,
  getNbccImportanceFactor,
  NBCC_SNOW_PRESETS,
  type NbccSnowInput,
} from "../lib/linkoteq-modules/nbcc-2005-basic-snow-and-drift.ts";

test("NBCC 2005 Importance factor Is per Table 4.1.6.2.-A for ULS and SLS", () => {
  assert.equal(getNbccImportanceFactor("Low", "ULS"), 0.8);
  assert.equal(getNbccImportanceFactor("Normal", "ULS"), 1.0);
  assert.equal(getNbccImportanceFactor("High", "ULS"), 1.15);
  assert.equal(getNbccImportanceFactor("Post-Disaster", "ULS"), 1.25);

  assert.equal(getNbccImportanceFactor("Low", "SLS"), 0.9);
  assert.equal(getNbccImportanceFactor("Normal", "SLS"), 0.9);
  assert.equal(getNbccImportanceFactor("High", "SLS"), 0.9);
  assert.equal(getNbccImportanceFactor("Post-Disaster", "SLS"), 0.9);
});

test("Characteristic length lc and basic snow factor Cb with size transition for lc > 70m", () => {
  // Small roof: w = 9m, L = 2.5m -> lc = 2*(2.5) - 2.5^2 / 9 = 5 - 0.6944 = 4.3056m
  const lcSmall = computeCharacteristicLength(2.5, 9.0);
  assert.ok(Math.abs(lcSmall - 4.305555) < 0.001);
  assert.equal(computeBasicSnowFactor(lcSmall, 1.0), 0.8);

  // Moderate roof: w = 16m, L = 51m -> lc = 2*16 - 16^2 / 51 = 32 - 5.0196 = 26.9804m
  const lcMod = computeCharacteristicLength(16.0, 51.0);
  assert.ok(Math.abs(lcMod - 26.98039) < 0.001);
  assert.equal(computeBasicSnowFactor(lcMod, 1.0), 0.8);

  // Large roof: w = 80m, L = 120m -> lc = 2*80 - 80^2 / 120 = 160 - 53.333 = 106.667m > 70m
  const lcLarge = computeCharacteristicLength(80.0, 120.0);
  assert.ok(Math.abs(lcLarge - 106.6667) < 0.01);
  // Cb = 1 - (30 / 106.6667)^2 = 1 - 0.0791 = 0.9209
  const cbLarge = computeBasicSnowFactor(lcLarge, 1.0);
  assert.ok(Math.abs(cbLarge - 0.920898) < 0.001);

  // Exposed large roof (Cw < 1.0): Cb = 1.3 - (140 / lc)^2
  const cbExposed = computeBasicSnowFactor(150.0, 0.75);
  // 1.3 - (140 / 150)^2 = 1.3 - 0.8711 = 0.4289 -> bounded to min 0.80
  assert.equal(cbExposed, 0.8);

  const cbExposedHigh = computeBasicSnowFactor(250.0, 0.75);
  // 1.3 - (140 / 250)^2 = 1.3 - 0.3136 = 0.9864
  assert.ok(Math.abs(cbExposedHigh - 0.9864) < 0.001);
});

test("Slope factor Cs for standard non-slippery and slippery roofs per NBCC 4.1.6.2", () => {
  // Standard roof: alpha <= 30 -> 1.0; 30 < alpha <= 70 -> (70 - alpha)/40; alpha > 70 -> 0.0
  assert.equal(computeSlopeFactor(0, "Standard"), 1.0);
  assert.equal(computeSlopeFactor(30, "Standard"), 1.0);
  assert.equal(computeSlopeFactor(50, "Standard"), (70 - 50) / 40); // 0.50
  assert.equal(computeSlopeFactor(70, "Standard"), 0.0);
  assert.equal(computeSlopeFactor(75, "Standard"), 0.0);

  // Slippery roof: alpha <= 15 -> 1.0; 15 < alpha <= 60 -> (60 - alpha)/45; alpha > 60 -> 0.0
  assert.equal(computeSlopeFactor(10, "Slippery"), 1.0);
  assert.equal(computeSlopeFactor(15, "Slippery"), 1.0);
  assert.equal(computeSlopeFactor(30, "Slippery"), (60 - 30) / 45); // 0.6667
  assert.equal(computeSlopeFactor(60, "Slippery"), 0.0);
  assert.equal(computeSlopeFactor(65, "Slippery"), 0.0);
});

test("Exact analytical parity against Brendan/Snow Loads.xlsx Sheet 2 (Multi-Level Lower Roof Drift)", () => {
  const benchmarkInput = NBCC_SNOW_PRESETS["workbook-benchmark"].input;
  const result = calculateNbccSnowLoads(benchmarkInput);

  assert.equal(result.status, "PASS");
  assert.equal(result.importanceFactorIs, 1.0);
  assert.equal(result.groundSnowSsKpa, 1.2);
  assert.equal(result.associatedRainSrKpa, 0.4);
  assert.equal(result.snowDensityGammaKnM3, 3.0);

  // Basic uniform load S = 1.0 * [1.2 * (0.8 * 1 * 1 * 1) + 0.4] = 0.96 + 0.4 = 1.36 kPa
  assert.equal(result.governingUniformLoadKpa, 1.36);
  assert.equal(result.basicRoof.basicSnowFactorCb, 0.8);

  const ml = result.multiLevel;
  assert.ok(ml !== undefined, "Multi-level drift result must be populated");

  // Upper roof lc: L=2.5, w=9.0 -> lc = 4.306 m
  assert.equal(ml.upperRoofCharacteristicLengthM, 4.306);
  // Lower roof lc: w=9.0, d=24.0 -> lc = 2*9 - 9^2 / 24 = 18 - 3.375 = 14.625 m
  assert.equal(ml.lowerRoofCharacteristicLengthM, 14.625);
  assert.equal(ml.upperBasicFactorCbh, 0.8);
  assert.equal(ml.lowerBasicFactorCbl, 0.8);

  // Drift potential factor F = max( 0.35 * sqrt(3.0 * 4.3056 / 1.2) + 0.8, 2.0 )
  // 3 * 4.30556 / 1.2 = 10.7639; sqrt(10.7639) = 3.2808; 0.35 * 3.2808 + 0.8 = 1.148 + 0.8 = 1.948 < 2.0 -> F = 2.0
  assert.equal(ml.driftPotentialFactorF, 2.0);

  // Ca(0)max = F / Cbh = 2.0 / 0.8 = 2.50
  assert.equal(ml.ca0Max, 2.5);

  // Ca(0)full = gamma_s * h / (Cbh * Ss) = (3.0 * 2.6) / (0.8 * 1.2) = 7.8 / 0.96 = 8.125
  assert.equal(ml.ca0Full, 8.125);

  // Governing Ca(0) = min(2.5, 8.125) = 2.50
  assert.equal(ml.governingCa0, 2.5);

  // Peak drift load S(0) = 1.0 * [1.2 * 0.8 * 1 * 1 * 2.5 + 0.4] = 1.2 * 2.0 + 0.4 = 2.80 kPa
  assert.equal(ml.peakDriftLoadKpa, 2.8);
  assert.equal(result.governingPeakLoadKpa, 2.8);

  // Drift extents:
  // xdMax = 5 * (1.2 / 3.0) * (2.0 - 0.8) = 5 * 0.4 * 1.2 = 2.40 m
  assert.equal(ml.xdMaxM, 2.4);
  // xdFull = 5 * (2.6 - 0.8 * 1.2 / 3.0) = 5 * (2.6 - 0.32) = 5 * 2.28 = 11.40 m
  assert.equal(ml.xdFullM, 11.4);
  // Governing xd = min(2.4, 11.4) = 2.40 m
  assert.equal(ml.driftLengthXdM, 2.4);
  assert.equal(ml.transitionLength2XdM, 4.8);

  // Drift triangular surcharge: 0.5 * (2.80 - 1.36) * 2.4 = 0.5 * 1.44 * 2.4 = 1.728 kN/m
  assert.equal(ml.driftForceKnPerM, 1.73);
});

test("Exact analytical parity against Brendan/Snow Loads.xlsx Sheet 1 (Rooftop Obstruction Drift)", () => {
  const obstructionInput = NBCC_SNOW_PRESETS["obstruction-benchmark"].input;
  const result = calculateNbccSnowLoads(obstructionInput);

  assert.equal(result.status, "PASS");
  assert.equal(result.governingUniformLoadKpa, 1.36);

  const obs = result.obstruction;
  assert.ok(obs !== undefined, "Obstruction drift result must be populated");

  // lc: w=16m, L=51m -> 26.980m -> Cb = 0.8
  assert.equal(obs.characteristicLengthM, 26.98);
  assert.equal(obs.basicSnowFactorCb, 0.8);

  // Ca(0)min = 0.8 / 0.8 = 1.0
  assert.equal(obs.ca0Min, 1.0);
  // Ca(0)calc = 0.67 * 3.0 * 3.5 / (0.8 * 1.2) = 7.035 / 0.96 = 7.328
  assert.equal(obs.ca0Calc, 7.328);
  // Ca(0)max = 2.0 / 0.8 = 2.50
  assert.equal(obs.ca0Max, 2.5);
  // Governing Ca(0) = min(7.328, 2.5) = 2.50
  assert.equal(obs.governingCa0, 2.5);

  // S(0) = 1.0 * [1.2 * 0.8 * 1 * 1 * 2.5 + 0.4] = 2.80 kPa
  assert.equal(obs.peakDriftLoadKpa, 2.8);
  // Drift length xd = 2 * h = 2 * 3.5 = 7.0 m
  assert.equal(obs.driftLengthXdM, 7.0);
  assert.equal(obs.transitionLength4HM, 14.0);
});

test("Shallow step height h truncates drift peak Ca(0) via Ca(0)full", () => {
  // Low step h = 0.6m
  const shallowStepInput: NbccSnowInput = {
    analysisMode: "MultiLevelDrift",
    importanceCategory: "Normal",
    groundSnowSsKpa: 1.2,
    associatedRainSrKpa: 0.4,
    snowDensityGammaKnM3: 3.0,
    upperRoofLengthLM: 25.0,
    stepWidthWM: 15.0,
    stepHeightHM: 0.6, // Low step
    lowerRoofLengthDM: 20.0,
  };
  const result = calculateNbccSnowLoads(shallowStepInput);
  const ml = result.multiLevel!;

  // Ca(0)full = 3.0 * 0.6 / (0.8 * 1.2) = 1.8 / 0.96 = 1.875
  assert.equal(ml.ca0Full, 1.875);
  // Because Ca(0)max >= 2.0 / 0.8 = 2.5, Ca(0) is governed by step height Ca(0)full = 1.875
  assert.equal(ml.governingCa0, 1.875);
  // S(0) = 1.2 * 0.8 * 1.875 + 0.4 = 1.80 + 0.40 = 2.20 kPa
  assert.equal(ml.peakDriftLoadKpa, 2.2);

  // xdFull = 5 * (0.6 - 0.8 * 1.2 / 3.0) = 5 * (0.6 - 0.32) = 5 * 0.28 = 1.40 m
  assert.equal(ml.xdFullM, 1.4);
  assert.equal(ml.driftLengthXdM, 1.4);
});

test("Parapet relief hp subtracts from available drift potential F", () => {
  const withoutParapet = calculateNbccSnowLoads({
    analysisMode: "MultiLevelDrift",
    importanceCategory: "Normal",
    groundSnowSsKpa: 2.0,
    associatedRainSrKpa: 0.4,
    snowDensityGammaKnM3: 3.0,
    upperRoofLengthLM: 50.0,
    stepWidthWM: 30.0,
    stepHeightHM: 4.0,
    lowerRoofLengthDM: 30.0,
    parapetHeightHpM: 0.0,
  });

  const withParapet = calculateNbccSnowLoads({
    analysisMode: "MultiLevelDrift",
    importanceCategory: "Normal",
    groundSnowSsKpa: 2.0,
    associatedRainSrKpa: 0.4,
    snowDensityGammaKnM3: 3.0,
    upperRoofLengthLM: 50.0,
    stepWidthWM: 30.0,
    stepHeightHM: 4.0,
    lowerRoofLengthDM: 30.0,
    parapetHeightHpM: 0.8, // 0.8m parapet
  });

  assert.ok(withParapet.multiLevel!.driftPotentialFactorF < withoutParapet.multiLevel!.driftPotentialFactorF);
  assert.ok(withParapet.multiLevel!.xdMaxM < withoutParapet.multiLevel!.xdMaxM);
});

test("Input validation guards reject non-physical dimensions and negative loads", () => {
  assert.throws(
    () =>
      calculateNbccSnowLoads({
        analysisMode: "MultiLevelDrift",
        importanceCategory: "Normal",
        groundSnowSsKpa: -1.0, // Negative snow
        associatedRainSrKpa: 0.4,
        upperRoofLengthLM: 10,
        stepWidthWM: 10,
        stepHeightHM: 2,
        lowerRoofLengthDM: 10,
      }),
    /Ground snow load Ss must be a non-negative finite number/,
  );

  assert.throws(
    () =>
      calculateNbccSnowLoads({
        analysisMode: "MultiLevelDrift",
        importanceCategory: "Normal",
        groundSnowSsKpa: 1.5,
        associatedRainSrKpa: 0.4,
        upperRoofLengthLM: -5, // Negative length
        stepWidthWM: 10,
        stepHeightHM: 2,
        lowerRoofLengthDM: 10,
      }),
    /Multi-level roof dimensions/,
  );
});

test("Profile points generation maintains monotonic decrease from peak S(0) to uniform S", () => {
  const result = calculateNbccSnowLoads(NBCC_SNOW_PRESETS["workbook-benchmark"].input);
  const points = result.multiLevel!.profilePoints;

  assert.ok(points.length >= 10);
  assert.equal(points[0].distanceXM, 0);
  assert.equal(points[0].snowLoadKpa, result.multiLevel!.peakDriftLoadKpa);

  for (let i = 1; i < points.length; i++) {
    assert.ok(
      points[i].snowLoadKpa <= points[i - 1].snowLoadKpa + 1e-6,
      `Profile point ${i} should be <= point ${i - 1}`,
    );
    assert.ok(
      points[i].snowLoadKpa >= result.governingUniformLoadKpa - 1e-6,
      `Profile point ${i} should be >= uniform load`,
    );
  }
});
