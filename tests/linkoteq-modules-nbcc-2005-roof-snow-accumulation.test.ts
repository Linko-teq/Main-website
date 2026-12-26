import assert from "node:assert/strict";
import test from "node:test";

import {
  calculateNbccRoofSnowAccumulation,
  computeBasicSnowFactor,
  computeCharacteristicLength,
  computeSlopeFactor,
  getNbccImportanceFactor,
  NBCC_ROOF_SNOW_ACCUMULATION_PRESETS,
  type NbccRoofSnowAccumulationInput,
} from "../lib/linkoteq-modules/nbcc-2005-roof-snow-accumulation.ts";

test("NBCC 2005 Table 4.1.6.2.-A Importance Factor Is across ULS and SLS", () => {
  assert.equal(getNbccImportanceFactor("Low", "ULS"), 0.8);
  assert.equal(getNbccImportanceFactor("Normal", "ULS"), 1.0);
  assert.equal(getNbccImportanceFactor("High", "ULS"), 1.15);
  assert.equal(getNbccImportanceFactor("Post-Disaster", "ULS"), 1.25);

  assert.equal(getNbccImportanceFactor("Low", "SLS"), 0.9);
  assert.equal(getNbccImportanceFactor("Normal", "SLS"), 0.9);
  assert.equal(getNbccImportanceFactor("High", "SLS"), 0.9);
  assert.equal(getNbccImportanceFactor("Post-Disaster", "SLS"), 0.9);
});

test("Characteristic length lc and basic snow factor Cb with size scaling", () => {
  // Moderate roof w=20m, l=50m -> lc = 2*20 - 20^2 / 50 = 40 - 8 = 32m <= 70m -> Cb = 0.80
  const lcSmall = computeCharacteristicLength(20.0, 50.0);
  assert.equal(lcSmall, 32.0);
  assert.equal(computeBasicSnowFactor(lcSmall, 1.0), 0.8);

  // Large roof w=69m, l=206m -> lc = 2*69 - 69^2 / 206 = 138 - 23.1117 = 114.8883m > 70m
  const lcLarge = computeCharacteristicLength(69.0, 206.0);
  assert.ok(Math.abs(lcLarge - 114.8883) < 0.001);
  // Cb = 1 - (30 / 114.8883)^2 = 1 - 0.06819 = 0.9318
  const cbLarge = computeBasicSnowFactor(lcLarge, 1.0);
  assert.ok(Math.abs(cbLarge - 0.93181) < 0.001);

  // Wind-exposed large roof: Cb = 1.3 - (140 / lc)^2 bounded by min 0.80
  const cbExposedLow = computeBasicSnowFactor(120.0, 0.75);
  assert.equal(cbExposedLow, 0.8);

  const cbExposedHigh = computeBasicSnowFactor(250.0, 0.75);
  // 1.3 - (140 / 250)^2 = 1.3 - 0.3136 = 0.9864
  assert.ok(Math.abs(cbExposedHigh - 0.9864) < 0.001);
});

test("Slope factor Cs for standard non-slippery and slippery roofs per NBCC 4.1.6.2", () => {
  assert.equal(computeSlopeFactor(0, "Standard"), 1.0);
  assert.equal(computeSlopeFactor(25, "Standard"), 1.0);
  assert.equal(computeSlopeFactor(30, "Standard"), 1.0);
  assert.equal(computeSlopeFactor(50, "Standard"), (70 - 50) / 40); // 0.50
  assert.equal(computeSlopeFactor(70, "Standard"), 0.0);
  assert.equal(computeSlopeFactor(80, "Standard"), 0.0);

  assert.equal(computeSlopeFactor(10, "Slippery"), 1.0);
  assert.equal(computeSlopeFactor(15, "Slippery"), 1.0);
  assert.equal(computeSlopeFactor(30, "Slippery"), (60 - 30) / 45); // 0.6667
  assert.equal(computeSlopeFactor(60, "Slippery"), 0.0);
});

test("Exact analytical parity against Accumulated snow load2 9m.xls Sheet Valley Areas", () => {
  const valleyPreset = NBCC_ROOF_SNOW_ACCUMULATION_PRESETS["workbook-benchmark-valley"].input;
  const result = calculateNbccRoofSnowAccumulation(valleyPreset);

  assert.equal(result.status, "PASS");
  assert.equal(result.geometry, "ValleyAreas");
  assert.equal(result.characteristicLengthLcM, 32.0);
  assert.equal(result.basicSnowFactorCb, 0.8);
  assert.equal(result.importanceFactorIsUls, 1.0);
  assert.equal(result.importanceFactorIsSls, 0.9);

  const vd = result.valleyDetails;
  assert.ok(vd !== undefined, "Valley details must be populated");
  assert.equal(vd.leftSlopeDeg, 25.0);
  assert.equal(vd.leftSlopeFactorCs1, 1.0);
  assert.equal(vd.rightSlopeDeg, 50.0);
  assert.equal(vd.rightSlopeFactorCs2, 0.5);

  // Case I: Left ULS = 1.0 * [0.9*(0.8*1*1*1) + 0.4] = 0.72 + 0.4 = 1.12 kPa
  assert.equal(vd.case1LeftUlsKpa, 1.12);
  assert.ok(Math.abs(result.loadRows[0].totalSlsKpa - 1.008) < 0.001);

  // Case I: Right ULS = 1.0 * [0.9*(0.8*1*0.5*1) + 0.4] = 0.36 + 0.4 = 0.76 kPa
  assert.equal(vd.case1RightUlsKpa, 0.76);
  assert.ok(Math.abs(result.loadRows[1].totalSlsKpa - 0.684) < 0.001);

  // Case II: Valley zone (0 < x <= b/4): Ca = 1.0/Cb = 1.25 -> ULS = 1.0 * [0.9*0.8*1.25 + 0.4] = 0.90 + 0.4 = 1.30 kPa
  assert.ok(Math.abs(vd.case2ValleyUlsKpa - 1.30) < 0.001);
  assert.ok(Math.abs(result.loadRows[2].totalSlsKpa - 1.17) < 0.001);

  // Case II: Mid-slope zone (b/4 < x <= b/2): Ca = 0.5/Cb = 0.625 -> ULS = 1.0 * [0.9*0.8*0.625 + 0.4] = 0.45 + 0.4 = 0.85 kPa
  assert.ok(Math.abs(vd.case2OuterUlsKpa - 0.85) < 0.001);
  assert.ok(Math.abs(result.loadRows[3].totalSlsKpa - 0.765) < 0.001);

  // Case III: Valley peak (0 < x <= b/8): Ca = 1.5/Cb = 1.875 -> ULS = 1.0 * [0.9*0.8*1.875 + 0.4] = 1.35 + 0.4 = 1.75 kPa
  assert.equal(vd.case3ValleyPeakUlsKpa, 1.75);
  assert.ok(Math.abs(result.loadRows[4].totalSlsKpa - 1.575) < 0.001);

  // Case III: Mid-slope zone (b/8 < x <= b/2): Ca = 0.5/Cb = 0.625 -> ULS = 0.85 kPa, SLS = 0.765 kPa
  assert.ok(Math.abs(vd.case3OuterUlsKpa - 0.85) < 0.001);
  assert.ok(Math.abs(result.loadRows[5].totalSlsKpa - 0.765) < 0.001);

  // Governing peak load: 1.75 kPa (ULS)
  assert.equal(result.governingPeakUlsKpa, 1.75);
  assert.ok(Math.abs(result.governingPeakSlsKpa - 1.575) < 0.001);
});

test("Exact analytical parity against Accumulated snow load2 9m.xls Sheet Gable, flat, shed Roofs", () => {
  const gablePreset = NBCC_ROOF_SNOW_ACCUMULATION_PRESETS["workbook-benchmark-gable"].input;
  const result = calculateNbccRoofSnowAccumulation(gablePreset);

  assert.equal(result.status, "PASS");
  assert.equal(result.geometry, "GableFlatShed");
  assert.equal(result.importanceFactorIsUls, 1.25);
  assert.equal(result.importanceFactorIsSls, 0.9);

  // lc = 114.888m, Cb = 0.93181
  assert.ok(Math.abs(result.characteristicLengthLcM - 114.89) < 0.01);
  assert.ok(Math.abs(result.basicSnowFactorCb - 0.93181) < 0.001);

  const gd = result.gableDetails;
  assert.ok(gd !== undefined, "Gable details must be populated");
  assert.equal(gd.roofType, "Gable");
  assert.equal(gd.isCase2Applicable, true);

  // Case I: Uniform load = 1.25 * [2.3 * 0.93181 * 1.0 * 1.0 + 0.4] = 1.25 * [2.1432 + 0.4] = 1.25 * 2.5432 = 3.179 kPa
  assert.ok(Math.abs(gd.case1UniformUlsKpa - 3.179) < 0.001);
  assert.ok(Math.abs(gd.case1UniformSlsKpa - 2.289) < 0.001);

  // Case II: For 15° < alpha <= 20° (slope = 18°):
  // Windward: Ca = 0.25 -> qSnow = 2.3 * 0.93181 * 0.25 = 0.5358 kPa -> ULS = 1.25 * (0.5358 + 0.4) = 1.170 kPa
  assert.ok(gd.case2WindwardUlsKpa !== undefined);
  assert.ok(Math.abs(gd.case2WindwardUlsKpa - 1.170) < 0.002);

  // Leeward: Ca = 1.25 -> qSnow = 2.3 * 0.93181 * 1.25 = 2.679 kPa -> ULS = 1.25 * (2.679 + 0.4) = 3.849 kPa
  assert.ok(gd.case2LeewardUlsKpa !== undefined);
  assert.ok(Math.abs(gd.case2LeewardUlsKpa - 3.849) < 0.002);
});

test("Exact analytical parity against Accumulated snow load2 9m.xls Sheet Lower Levels of Adjacent Roofs", () => {
  const lowerRoofPreset = NBCC_ROOF_SNOW_ACCUMULATION_PRESETS["workbook-benchmark-lower-roof"].input;
  const result = calculateNbccRoofSnowAccumulation(lowerRoofPreset);

  assert.equal(result.status, "PASS");
  assert.equal(result.geometry, "LowerRoofDrift");
  assert.equal(result.importanceFactorIsUls, 1.25);
  assert.equal(result.importanceFactorIsSls, 0.9);

  const ld = result.lowerRoofDetails;
  assert.ok(ld !== undefined, "Lower roof details must be populated");

  // Upper roof: wu=65m, lu=207.7m -> lcu = 2*65 - 65^2 / 207.7 = 130 - 20.3418 = 109.658m
  assert.ok(Math.abs(ld.upperCharacteristicLengthM - 109.66) < 0.01);
  // Cbh = 1 - (30/109.658)^2 = 1 - 0.07484 = 0.9252
  assert.ok(Math.abs(ld.upperBasicFactorCbh - 0.9252) < 0.001);

  // Lower roof: wl=3m, ll=207.7m -> lcl = 2*3 - 3^2 / 207.7 = 6 - 0.0433 = 5.957m <= 70m -> Cbl = 0.80
  assert.ok(Math.abs(ld.lowerCharacteristicLengthM - 5.957) < 0.01);
  assert.equal(ld.lowerBasicFactorCbl, 0.8);

  // Step height h = 0.9m, gamma = 3.0 kN/m^3, Ss = 2.3, Sr = 0.4
  // Uniform load UDL = 1.25 * [2.3 * 0.8 * 1.0 + 0.4] = 1.25 * [1.84 + 0.4] = 2.80 kPa
  assert.equal(ld.uniformDistributedLoadUdlKpa, 2.80);

  // Capacity limit Ca(0)full = gamma * h / (Cbl * Ss) = 3.0 * 0.9 / (0.8 * 2.3) = 2.70 / 1.84 = 1.46739
  assert.ok(Math.abs(ld.ca0Full - 1.4674) < 0.001);
  assert.equal(ld.governingCa0, ld.ca0Full);

  // Total peak load ULS = 1.25 * [2.3 * 0.8 * 1.46739 + 0.4] = 1.25 * [2.70 + 0.4] = 3.875 kPa
  assert.equal(ld.totalPeakUlsKpa, 3.875);
  // SLS = 0.90 * [2.70 + 0.4] = 2.79 kPa
  assert.equal(ld.totalPeakSlsKpa, 2.79);

  // Additional Snow Load ASL = 3.875 - 2.80 = 1.075 kPa
  assert.ok(Math.abs(ld.additionalSnowLoadAslKpa - 1.075) < 0.001);

  // Drift length xd = 5 * (h - Cbl*Ss/gamma) = 5 * (0.9 - 0.8*2.3/3.0) = 5 * (0.9 - 0.61333) = 5 * 0.28667 = 1.4333m
  assert.ok(Math.abs(ld.driftLengthXdM - 1.4333) < 0.001);
  // Transition 10*h' = 10 * 0.28667 = 2.8667m
  assert.ok(Math.abs(ld.transitionLength10HpM - 2.8667) < 0.001);
});

test("Exact analytical parity against Accumulated snow load2 9m.xls Sheet Obstructions", () => {
  const obstructionPreset = NBCC_ROOF_SNOW_ACCUMULATION_PRESETS["workbook-benchmark-obstruction"].input;
  const result = calculateNbccRoofSnowAccumulation(obstructionPreset);

  assert.equal(result.status, "PASS");
  assert.equal(result.geometry, "RooftopObstructions");
  assert.equal(result.importanceFactorIsUls, 1.25);
  assert.equal(result.importanceFactorIsSls, 0.9);

  // Roof w=33m, l=146m -> lc = 2*33 - 33^2 / 146 = 66 - 7.4589 = 58.541m <= 70m -> Cb = 0.80
  assert.ok(Math.abs(result.characteristicLengthLcM - 58.541) < 0.01);
  assert.equal(result.basicSnowFactorCb, 0.8);

  const od = result.obstructionDetails;
  assert.ok(od !== undefined, "Obstruction details must be populated");
  assert.equal(od.obstructionHeightHM, 2.9);

  // xd = 2h = 5.8m (bounded in [3.0, 9.0]m)
  assert.equal(od.driftLengthXdM, 5.8);

  // h' = h - (Cb * Cw * Cs * Ss / gamma) = 2.9 - (0.8 * 1 * 1 * 2.3 / 3.0) = 2.9 - 0.6133 = 2.2867m
  assert.ok(Math.abs(od.effectiveDriftDepthHpM - 2.2867) < 0.001);

  // Ca(0)calc = 0.67 * 3.0 * 2.9 / (0.8 * 2.3) = 5.829 / 1.84 = 3.1679
  assert.ok(Math.abs(od.calculatedCa0 - 3.1679) < 0.001);
  // Clamped to 2.0 / Cb = 2.0 / 0.80 = 2.50
  assert.equal(od.clampedCa0, 2.5);

  // Peak ULS = 1.25 * [2.3 * 0.8 * 2.5 + 0.4] = 1.25 * [4.60 + 0.40] = 6.25 kPa
  assert.equal(od.peakUlsKpa, 6.25);
  // SLS = 0.90 * [4.60 + 0.40] = 4.50 kPa
  assert.equal(od.peakSlsKpa, 4.50);

  // Uniform ULS = 1.25 * [2.3 * 0.8 * 1.0 + 0.4] = 1.25 * [1.84 + 0.40] = 2.80 kPa
  assert.equal(od.uniformUlsKpa, 2.80);
  assert.equal(od.uniformSlsKpa, 2.016);
});

test("Upper roof sloping toward lower roof adds sliding snow surcharge per Commentary G.41", () => {
  const baseInput = { ...NBCC_ROOF_SNOW_ACCUMULATION_PRESETS["workbook-benchmark-lower-roof"].input };
  const withoutSliding = calculateNbccRoofSnowAccumulation({ ...baseInput, upperRoofSlopesTowardLower: false });
  const withSliding = calculateNbccRoofSnowAccumulation({ ...baseInput, upperRoofSlopesTowardLower: true });

  assert.ok(withSliding.lowerRoofDetails?.slidingSnowSurchargeKpa !== undefined);
  assert.ok(withSliding.governingPeakUlsKpa > withoutSliding.governingPeakUlsKpa);
  assert.ok(withSliding.assumptions.some((a) => a.includes("sliding snow surcharge")));
});

test("Input validation guards reject non-physical geometry and negative parameters", () => {
  const valid = NBCC_ROOF_SNOW_ACCUMULATION_PRESETS["workbook-benchmark-valley"].input;

  assert.throws(
    () => calculateNbccRoofSnowAccumulation({ ...valid, groundSnowSsKpa: -1.0 }),
    /non-negative/,
  );

  assert.throws(
    () => calculateNbccRoofSnowAccumulation({ ...valid, associatedRainSrKpa: -0.5 }),
    /non-negative/,
  );

  assert.throws(
    () => calculateNbccRoofSnowAccumulation({ ...valid, roofWidthWM: 0 }),
    /strictly positive/,
  );

  assert.throws(
    () => calculateNbccRoofSnowAccumulation({ ...valid, roofLengthLM: -10 }),
    /strictly positive/,
  );
});
