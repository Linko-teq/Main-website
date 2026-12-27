import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateWindAcceleration,
  WIND_ACCELERATION_BENCHMARKS,
  SURFACE_ROUGHNESS_PRESETS,
  type WindAccelerationInput,
} from "../lib/linkoteq-modules/wind-acceleration-by-simiu-miyata.ts";

function relDiff(actual: number, expected: number): number {
  return Math.abs(actual - expected) / Math.max(Math.abs(expected), 1e-9);
}

test("Benchmark 1: 100% exact parity with Simiu Miyata.xls baseline workbook (Halcrow Yolles / Joseph Fu)", () => {
  const bm1 = WIND_ACCELERATION_BENCHMARKS[0];
  const res = calculateWindAcceleration(bm1.input);

  // Mean wind speed at roof height
  assert.ok(
    relDiff(res.meanWindSpeedRoofVHMs, 37.180057) < 1e-4,
    `V(H) actual ${res.meanWindSpeedRoofVHMs} vs expected 37.180057`,
  );

  // Profile factor Q and resonant factor J
  assert.ok(relDiff(res.profileFactorQ, 17.785324) < 1e-4, `Q actual ${res.profileFactorQ}`);
  assert.ok(relDiff(res.resonantFactorJ, 246.727841) < 1e-4, `J actual ${res.resonantFactorJ}`);

  // Quasi-static response factors B1 & B2
  assert.ok(relDiff(res.quasiStaticResponseB1Kg, 2034.337444) < 1e-4, `B1 actual ${res.quasiStaticResponseB1Kg}`);
  assert.ok(relDiff(res.quasiStaticResponseB2Kg, 1992.950298) < 1e-4, `B2 actual ${res.quasiStaticResponseB2Kg}`);

  // Modal mass and drag coefficient
  assert.equal(res.modalMassM1Kg, 48000000.0);
  assert.equal(res.floorPlanAreaM2, 2400.0);
  assert.equal(res.dragCoeffCd, 1.3);

  // Friction velocity u_*
  assert.ok(relDiff(res.frictionVelocityUAstMs, 1.583366) < 1e-4, `u_* actual ${res.frictionVelocityUAstMs}`);

  // Reduced frequencies N1 & N2
  assert.ok(relDiff(res.reducedFrequencyN1, 2.130630) < 1e-4, `N1 actual ${res.reducedFrequencyN1}`);
  assert.ok(relDiff(res.reducedFrequencyN2, 1.704504) < 1e-4, `N2 actual ${res.reducedFrequencyN2}`);

  // Resonant response factors R1 & R2
  assert.ok(relDiff(res.resonantResponseR1, 180.270029) < 1e-4, `R1 actual ${res.resonantResponseR1}`);
  assert.ok(relDiff(res.resonantResponseR2, 237.430133) < 1e-4, `R2 actual ${res.resonantResponseR2}`);

  // Direction 1 along-wind and across-wind accelerations
  assert.ok(
    relDiff(res.direction1.alongWindAccMilliG, 2.230328) < 1e-4,
    `Dir 1 along-wind ${res.direction1.alongWindAccMilliG} vs 2.230328`,
  );
  assert.ok(
    relDiff(res.direction1.acrossWindPeakDispM, 0.04394875) < 1e-4,
    `Dir 1 y_pk(H) ${res.direction1.acrossWindPeakDispM}`,
  );
  assert.ok(
    relDiff(res.direction1.acrossWindPeakAccMilliG, 11.053946) < 1e-4,
    `Dir 1 across-wind ${res.direction1.acrossWindPeakAccMilliG} vs 11.053946`,
  );

  // Direction 2 along-wind and across-wind accelerations
  assert.ok(
    relDiff(res.direction2.alongWindAccMilliG, 3.839425) < 1e-4,
    `Dir 2 along-wind ${res.direction2.alongWindAccMilliG} vs 3.839425`,
  );
  assert.ok(
    relDiff(res.direction2.acrossWindPeakDispM, 0.09178033) < 1e-4,
    `Dir 2 y_pk(H) ${res.direction2.acrossWindPeakDispM}`,
  );
  assert.ok(
    relDiff(res.direction2.acrossWindPeakAccMilliG, 14.774076) < 1e-4,
    `Dir 2 across-wind ${res.direction2.acrossWindPeakAccMilliG} vs 14.774076`,
  );

  // Torsional response: Ltor, rm, Trms, aT, Vt
  assert.ok(relDiff(res.torsion.torsionalReferenceLengthM, 53.072278) < 1e-4);
  assert.ok(relDiff(res.torsion.radiusOfGyrationM, 20.816660) < 1e-4);
  assert.ok(relDiff(res.torsion.rmsTorsionalMomentKnm, 24995.916359) < 1e-4);
  assert.ok(relDiff(res.torsion.peakTorsionalAccMilliRadS2, 3.044374) < 1e-4);
  assert.ok(relDiff(res.torsion.torsionalVelocity10YrMilliRadS, 1.615091) < 1e-4);
  assert.ok(relDiff(res.torsion.torsionalVelocity1YrMilliRadS, 0.969054) < 1e-4);

  // Corner torsional acceleration component a3
  assert.ok(relDiff(res.direction1.cornerTorsionalAccMilliG, 6.460113) < 1e-4);
  assert.ok(relDiff(res.direction2.cornerTorsionalAccMilliG, 6.460113) < 1e-4);

  // Combined accelerations with 0.80 coincidence factor
  assert.ok(
    relDiff(res.direction1.combinedAcrossAndTorsionMilliG, 14.011247) < 1e-4,
    `Dir 1 across+tor ${res.direction1.combinedAcrossAndTorsionMilliG} vs 14.011247`,
  );
  assert.ok(
    relDiff(res.direction1.combinedAlongAndTorsionMilliG, 6.952353) < 1e-4,
    `Dir 1 along+tor ${res.direction1.combinedAlongAndTorsionMilliG} vs 6.952353`,
  );

  assert.ok(
    relDiff(res.direction2.combinedAcrossAndTorsionMilliG, 16.987351) < 1e-4,
    `Dir 2 across+tor ${res.direction2.combinedAcrossAndTorsionMilliG} vs 16.987351`,
  );
  assert.ok(
    relDiff(res.direction2.combinedAlongAndTorsionMilliG, 8.239631) < 1e-4,
    `Dir 2 along+tor ${res.direction2.combinedAlongAndTorsionMilliG} vs 8.239631`,
  );

  // Occupant comfort limits verification
  assert.equal(res.direction1.residentialComfortStatus, "PASS"); // 14.01 <= 15.0 milli-g
  assert.equal(res.direction2.residentialComfortStatus, "REVIEW"); // 16.99 between 15.0 and 18.0 milli-g
  assert.equal(res.direction1.commercialComfortStatus, "PASS"); // 14.01 <= 20.0 milli-g
  assert.equal(res.direction2.commercialComfortStatus, "PASS"); // 16.99 <= 20.0 milli-g
  assert.equal(res.torsion.torsionalVelocity10YrCheck, "PASS"); // 1.615 <= 3.0 milli-rad/s
  assert.equal(res.torsion.torsionalVelocity1YrCheck, "PASS"); // 0.969 <= 1.5 milli-rad/s
});

test("Benchmark 2: Dense urban high-rise tower (300 m, z0 = 1.0 m)", () => {
  const bm2 = WIND_ACCELERATION_BENCHMARKS[1];
  const res = calculateWindAcceleration(bm2.input);

  assert.ok(relDiff(res.meanWindSpeedRoofVHMs, bm2.expected.meanWindSpeedRoofVHMs) < 1e-3);
  assert.ok(relDiff(res.direction1.alongWindAccMilliG, bm2.expected.dir1AlongWindMilliG) < 1e-3);
  assert.ok(relDiff(res.direction1.acrossWindPeakAccMilliG, bm2.expected.dir1AcrossWindMilliG) < 1e-3);
  assert.ok(relDiff(res.direction1.combinedAcrossAndTorsionMilliG, bm2.expected.dir1CombinedAcrossTorMilliG) < 1e-3);
  assert.ok(relDiff(res.direction2.alongWindAccMilliG, bm2.expected.dir2AlongWindMilliG) < 1e-3);
  assert.ok(relDiff(res.direction2.acrossWindPeakAccMilliG, bm2.expected.dir2AcrossWindMilliG) < 1e-3);
  assert.ok(relDiff(res.direction2.combinedAcrossAndTorsionMilliG, bm2.expected.dir2CombinedAcrossTorMilliG) < 1e-3);
  assert.ok(relDiff(res.torsion.peakTorsionalAccMilliRadS2, bm2.expected.torsionalAccMilliRadS2) < 1e-3);
  assert.ok(relDiff(res.torsion.torsionalVelocity10YrMilliRadS, bm2.expected.torsionalVel10YrMilliRadS) < 1e-3);
  assert.ok(relDiff(res.torsion.torsionalVelocity1YrMilliRadS, bm2.expected.torsionalVel1YrMilliRadS) < 1e-3);
});

test("Benchmark 3: Square floor plan symmetry and coastal exposure (B = L = 45 m)", () => {
  const bm3 = WIND_ACCELERATION_BENCHMARKS[2];
  const res = calculateWindAcceleration(bm3.input);

  // Exact symmetry check between Direction 1 and Direction 2
  assert.equal(res.direction1.alongWindAccMilliG, res.direction2.alongWindAccMilliG);
  assert.equal(res.direction1.acrossWindPeakAccMilliG, res.direction2.acrossWindPeakAccMilliG);
  assert.equal(res.direction1.combinedAcrossAndTorsionMilliG, res.direction2.combinedAcrossAndTorsionMilliG);
  assert.equal(res.direction1.combinedAlongAndTorsionMilliG, res.direction2.combinedAlongAndTorsionMilliG);

  // Numerical parity with expected benchmark values
  assert.ok(relDiff(res.meanWindSpeedRoofVHMs, bm3.expected.meanWindSpeedRoofVHMs) < 1e-3);
  assert.ok(relDiff(res.direction1.alongWindAccMilliG, bm3.expected.dir1AlongWindMilliG) < 1e-3);
  assert.ok(relDiff(res.direction1.acrossWindPeakAccMilliG, bm3.expected.dir1AcrossWindMilliG) < 1e-3);
  assert.ok(relDiff(res.torsion.peakTorsionalAccMilliRadS2, bm3.expected.torsionalAccMilliRadS2) < 1e-3);
});

test("Surface roughness presets table completeness and numerical integrity", () => {
  assert.equal(SURFACE_ROUGHNESS_PRESETS.length, 7);
  const ids = SURFACE_ROUGHNESS_PRESETS.map((p) => p.id);
  assert.equal(new Set(ids).size, 7);

  const sand = SURFACE_ROUGHNESS_PRESETS.find((p) => p.id === "sand");
  const water = SURFACE_ROUGHNESS_PRESETS.find((p) => p.id === "water");
  const open = SURFACE_ROUGHNESS_PRESETS.find((p) => p.id === "open");
  const city = SURFACE_ROUGHNESS_PRESETS.find((p) => p.id === "large_city");

  assert.equal(sand?.zoM, 0.0005);
  assert.equal(water?.zoM, 0.005);
  assert.equal(open?.zoM, 0.02);
  assert.equal(city?.zoM, 2.0);
});

test("Physical sensitivity: wind speed, damping ratio, and mass density scaling", () => {
  const baseInput = WIND_ACCELERATION_BENCHMARKS[0].input;
  const baseRes = calculateWindAcceleration(baseInput);

  // 1. Increasing wind speed increases along-wind, across-wind, and torsional accelerations
  const highWindRes = calculateWindAcceleration({
    ...baseInput,
    referenceWindSpeedV10Ms: baseInput.referenceWindSpeedV10Ms * 1.2,
  });
  assert.ok(highWindRes.direction1.alongWindAccMilliG > baseRes.direction1.alongWindAccMilliG);
  assert.ok(highWindRes.direction1.acrossWindPeakAccMilliG > baseRes.direction1.acrossWindPeakAccMilliG);
  assert.ok(highWindRes.torsion.peakTorsionalAccMilliRadS2 > baseRes.torsion.peakTorsionalAccMilliRadS2);

  // 2. Increasing damping ratio xi reduces resonant and across-wind accelerations
  const highDampingRes = calculateWindAcceleration({
    ...baseInput,
    dampingRatioDir1Xi1: 0.04,
    dampingRatioDir2Xi2: 0.04,
    dampingRatioTorsionXiT: 0.04,
  });
  assert.ok(highDampingRes.direction1.alongWindAccMilliG < baseRes.direction1.alongWindAccMilliG);
  assert.ok(highDampingRes.direction1.acrossWindPeakAccMilliG < baseRes.direction1.acrossWindPeakAccMilliG);
  assert.ok(highDampingRes.torsion.peakTorsionalAccMilliRadS2 < baseRes.torsion.peakTorsionalAccMilliRadS2);

  // 3. Increasing building mass density rho_b decreases accelerations (larger inertia)
  const heavyBuildingRes = calculateWindAcceleration({
    ...baseInput,
    buildingDensityRhoBKgM3: baseInput.buildingDensityRhoBKgM3 * 1.5,
  });
  assert.ok(heavyBuildingRes.direction1.alongWindAccMilliG < baseRes.direction1.alongWindAccMilliG);
  assert.ok(heavyBuildingRes.direction1.acrossWindPeakAccMilliG < baseRes.direction1.acrossWindPeakAccMilliG);
  assert.ok(heavyBuildingRes.torsion.peakTorsionalAccMilliRadS2 < baseRes.torsion.peakTorsionalAccMilliRadS2);
});

test("Combination logic with 0.80 coincidence factor bounds", () => {
  const input = WIND_ACCELERATION_BENCHMARKS[0].input;
  const res = calculateWindAcceleration(input);

  // Combined across+torsion must never be less than standalone across-wind or torsional component
  const a2_1 = res.direction1.acrossWindPeakAccMilliG;
  const a3_1 = res.direction1.cornerTorsionalAccMilliG;
  const comb1 = res.direction1.combinedAcrossAndTorsionMilliG;
  assert.ok(comb1 >= a2_1, "comb1 >= a2");
  assert.ok(comb1 >= a3_1, "comb1 >= a3");
  assert.ok(comb1 <= a2_1 + a3_1, "comb1 <= a2 + a3");

  const a2_2 = res.direction2.acrossWindPeakAccMilliG;
  const a3_2 = res.direction2.cornerTorsionalAccMilliG;
  const comb2 = res.direction2.combinedAcrossAndTorsionMilliG;
  assert.ok(comb2 >= a2_2, "comb2 >= a2");
  assert.ok(comb2 >= a3_2, "comb2 >= a3");
  assert.ok(comb2 <= a2_2 + a3_2, "comb2 <= a2 + a3");
});

test("Occupant comfort criteria categorization thresholds", () => {
  const input = WIND_ACCELERATION_BENCHMARKS[0].input;

  // Residential: <= 15 PASS, 15..18 REVIEW, > 18 EXCEED
  // Commercial: <= 20 PASS, 20..30 REVIEW, > 30 EXCEED
  const mildRes = calculateWindAcceleration({
    ...input,
    referenceWindSpeedV10Ms: 18.0,
  });
  assert.equal(mildRes.direction1.residentialComfortStatus, "PASS");
  assert.equal(mildRes.direction1.commercialComfortStatus, "PASS");

  const severeRes = calculateWindAcceleration({
    ...input,
    referenceWindSpeedV10Ms: 35.0,
  });
  assert.equal(severeRes.direction2.residentialComfortStatus, "EXCEED");
  assert.equal(severeRes.direction2.commercialComfortStatus, "EXCEED");
});

test("Input validation and non-positive boundary guard rails", () => {
  const valid = WIND_ACCELERATION_BENCHMARKS[0].input;

  assert.throws(() => calculateWindAcceleration({ ...valid, referenceWindSpeedV10Ms: 0 }));
  assert.throws(() => calculateWindAcceleration({ ...valid, referenceWindSpeedV10Ms: -10 }));
  assert.throws(() => calculateWindAcceleration({ ...valid, surfaceRoughnessZoM: 0 }));
  assert.throws(() => calculateWindAcceleration({ ...valid, buildingWidthBM: -5 }));
  assert.throws(() => calculateWindAcceleration({ ...valid, buildingLengthLM: 0 }));
  assert.throws(() => calculateWindAcceleration({ ...valid, buildingHeightHM: 0.01, surfaceRoughnessZoM: 0.02 }));
  assert.throws(() => calculateWindAcceleration({ ...valid, frequencyDir1N1Hz: 0 }));
  assert.throws(() => calculateWindAcceleration({ ...valid, dampingRatioDir1Xi1: -0.01 }));
  assert.throws(() => calculateWindAcceleration({ ...valid, buildingDensityRhoBKgM3: 0 }));
  assert.throws(() => calculateWindAcceleration({ ...valid, airDensityRhoAKgM3: NaN }));
});
