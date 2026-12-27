import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateNbc2005WindUplift,
  getImportanceFactor,
  calculateExposureFactors,
  calculatePrimaryCoefficients,
  calculateCladdingCpCgSlopeUnder7,
  NBC_2005_WIND_UPLIFT_BENCHMARKS,
  type Nbc2005WindUpliftInput,
} from "../lib/linkoteq-modules/nbc-2005-wind-uplift-june-archive.ts";

function relDiff(actual: number, expected: number): number {
  return Math.abs(actual - expected) / Math.max(Math.abs(expected), 1e-9);
}

test("Benchmark 1: 100% exact parity with RBC Data Centre baseline workbook (Joseph Fu / BH)", () => {
  const bm1 = NBC_2005_WIND_UPLIFT_BENCHMARKS[0];
  const res = calculateNbc2005WindUplift(bm1.input);

  // Importance factor & Exposure Ce
  assert.equal(res.importanceFactorIw, 1.25);
  assert.ok(
    relDiff(res.governingExposureCe, 0.936410984) < 1e-5,
    `Ce actual ${res.governingExposureCe} vs expected 0.936410984`,
  );

  // Base velocity pressure Iw * q * Ce
  assert.ok(
    relDiff(res.baseVelocityPressureKPa, 0.56184659) < 1e-5,
    `Base pressure actual ${res.baseVelocityPressureKPa} vs expected 0.56184659`,
  );

  // Dimension scale and end zone width
  assert.ok(relDiff(res.primary.dimensionZM, 2.88) < 1e-5);
  assert.equal(res.primary.endZoneWidthYM, 6.0);

  // Load Case A Primary Pressures
  const a = res.primary.caseA;
  assert.ok(relDiff(a.windwardWallEndZone.cpCg, 1.15) < 1e-5);
  assert.ok(relDiff(a.windwardWallEndZone.pressureKPa, 0.646123579) < 1e-5);

  assert.ok(relDiff(a.windwardWallInterior.cpCg, 0.75) < 1e-5);
  assert.ok(relDiff(a.windwardWallInterior.pressureKPa, 0.421384943) < 1e-5);

  assert.ok(relDiff(a.leewardWallEndZone.cpCg, -1.0) < 1e-5);
  assert.ok(relDiff(a.leewardWallEndZone.pressureKPa, -0.56184659) < 1e-5);

  assert.ok(relDiff(a.leewardWallInterior.cpCg, -0.55) < 1e-5);
  assert.ok(relDiff(a.leewardWallInterior.pressureKPa, -0.309015625) < 1e-5);

  assert.ok(relDiff(a.roofWindwardEdgeEndZone.cpCg, -2.0) < 1e-5);
  assert.ok(relDiff(a.roofWindwardEdgeEndZone.pressureKPa, -1.123693181) < 1e-5);

  assert.ok(relDiff(a.roofWindwardInterior.cpCg, -0.8) < 1e-5);
  assert.ok(relDiff(a.roofWindwardInterior.pressureKPa, -0.449477272) < 1e-5);

  assert.ok(relDiff(a.roofLeewardRidgeEndZone.cpCg, -1.3) < 1e-5);
  assert.ok(relDiff(a.roofLeewardRidgeEndZone.pressureKPa, -0.730400568) < 1e-5);

  assert.ok(relDiff(a.roofLeewardInterior.cpCg, -0.7) < 1e-5);
  assert.ok(relDiff(a.roofLeewardInterior.pressureKPa, -0.393292613) < 1e-5);

  // Load Case B Primary Pressures
  const b = res.primary.caseB;
  assert.ok(relDiff(b.roofCornerZone.cpCg, -2.0) < 1e-5);
  assert.ok(relDiff(b.roofCornerZone.pressureKPa, -1.123693181) < 1e-5);

  assert.ok(relDiff(b.roofEdgeWindward.cpCg, -1.3) < 1e-5);
  assert.ok(relDiff(b.roofEdgeWindward.pressureKPa, -0.730400568) < 1e-5);

  assert.ok(relDiff(b.roofEdgeSide.cpCg, -1.0) < 1e-5);
  assert.ok(relDiff(b.roofEdgeSide.pressureKPa, -0.56184659) < 1e-5);

  assert.ok(relDiff(b.roofInteriorWindward.cpCg, -0.8) < 1e-5);
  assert.ok(relDiff(b.roofInteriorMid.cpCg, -0.7) < 1e-5);
  assert.ok(relDiff(b.roofInteriorLeeward.cpCg, -0.55) < 1e-5);
});

test("Benchmark 2: 100% exact parity with Storage Tornado Uplift workbook Sheet 3", () => {
  const bm2 = NBC_2005_WIND_UPLIFT_BENCHMARKS[1];
  const res = calculateNbc2005WindUplift(bm2.input);

  // Base parameters
  assert.equal(res.importanceFactorIw, 1.0);
  assert.equal(res.governingExposureCe, 0.9);
  assert.equal(res.baseVelocityPressureKPa, 3.015);

  // Cladding Zone 2 Edge at A = 33.28 m2 (exact formula from Excel row 98)
  const z2 = res.cladding.zone2Edge;
  assert.ok(
    relDiff(z2.externalCpCgUplift, -2.25292457) < 1e-5,
    `z2 CpCg actual ${z2.externalCpCgUplift} vs -2.252925`,
  );
  assert.ok(
    relDiff(z2.netUpliftPressureKPa, -6.79256757) < 1e-5,
    `z2 net uplift actual ${z2.netUpliftPressureKPa} vs -6.792568`,
  );

  // Cladding Zone 3 Corner at A = 2.56 m2 (exact formula from Excel row 108)
  const z3 = res.cladding.zone3Corner;
  assert.ok(
    relDiff(z3.externalCpCgUplift, -4.01198412) < 1e-5,
    `z3 CpCg actual ${z3.externalCpCgUplift} vs -4.011984`,
  );
  assert.ok(
    relDiff(z3.netUpliftPressureKPa, -12.09613212) < 1e-5,
    `z3 net uplift actual ${z3.netUpliftPressureKPa} vs -12.096132`,
  );

  // Cladding Zone 3o Overhang Corner at A = 2.56 m2 (exact formula from Excel row 106)
  const z3o = res.cladding.zone3oOverhangCorner;
  assert.ok(
    relDiff(z3o.externalCpCgUplift, -3.80786414) < 1e-5,
    `z3o CpCg actual ${z3o.externalCpCgUplift} vs -3.807864`,
  );
  assert.ok(
    relDiff(z3o.netUpliftPressureKPa, -11.48071037) < 1e-5,
    `z3o net uplift actual ${z3o.netUpliftPressureKPa} vs -11.480710`,
  );

  // Cladding Zone 1 Field at A = 185.12 m2 (A > 10 m2 -> -1.5)
  const z1 = res.cladding.zone1Field;
  assert.equal(z1.externalCpCgUplift, -1.5);
  assert.ok(relDiff(z1.netUpliftPressureKPa, -4.5225) < 1e-5);

  // Downward roof pressure at A = 185.12 m2 (1/3 -> 1.005 kPa)
  assert.ok(relDiff(z1.externalCpCgDownward, 1.0 / 3.0) < 1e-5);
  assert.ok(relDiff(z1.netDownwardPressureKPa, 1.005) < 1e-5);
});

test("Benchmark 3: Mixed terrain interpolation & SLS factor verification", () => {
  const bm3 = NBC_2005_WIND_UPLIFT_BENCHMARKS[2];
  const res = calculateNbc2005WindUplift(bm3.input);

  assert.equal(res.importanceFactorIw, 0.75);
  assert.ok(relDiff(res.governingExposureCe, 0.744666) < 1e-4);
  assert.ok(relDiff(res.baseVelocityPressureKPa, 0.234570) < 1e-4);

  // Parapet reduction in Zone 3 corner at A = 5 m2
  // With parapet >= 1m, base is -4.4 instead of -5.4
  const expectedCornerCpCg = -4.4 + 2.4 * Math.log10(5.0);
  assert.ok(
    relDiff(res.cladding.zone3Corner.externalCpCgUplift, expectedCornerCpCg) < 1e-4,
    `Parapet corner actual ${res.cladding.zone3Corner.externalCpCgUplift} vs ${expectedCornerCpCg}`,
  );
});

test("Importance factors Iw strictly match NBC 2005 Table 4.1.7.1", () => {
  assert.equal(getImportanceFactor("Low", "ULS"), 0.8);
  assert.equal(getImportanceFactor("Normal", "ULS"), 1.0);
  assert.equal(getImportanceFactor("High", "ULS"), 1.15);
  assert.equal(getImportanceFactor("Post-disaster", "ULS"), 1.25);

  assert.equal(getImportanceFactor("Low", "SLS"), 0.75);
  assert.equal(getImportanceFactor("Normal", "SLS"), 0.75);
  assert.equal(getImportanceFactor("High", "SLS"), 0.75);
  assert.equal(getImportanceFactor("Post-disaster", "SLS"), 0.75);
});

test("Exposure factors Ce enforce NBC 2005 lower bounds and scaling", () => {
  // Height 5m (below 10m threshold for Open terrain): Ceo must clamp to 0.9
  const expLow = calculateExposureFactors(5.0);
  assert.equal(expLow.ceOpen, 0.9);
  assert.equal(expLow.ceRough, 0.7);

  // Height 20m: Ceo = (20/10)^0.2 = 1.148698, Cer = 0.7*(20/12)^0.3 = 0.815930
  const expHigh = calculateExposureFactors(20.0);
  assert.ok(relDiff(expHigh.ceOpen, 1.148698) < 1e-4);
  assert.ok(relDiff(expHigh.ceRough, 0.815930) < 1e-4);
});

test("Cladding CpCg curves handle plateau and logarithmic segments", () => {
  // A = 0.5 m2 (<= 1.0 plateau)
  const cSmall = calculateCladdingCpCgSlopeUnder7(0.5);
  assert.equal(cSmall.zone1FieldUplift, -1.8);
  assert.equal(cSmall.zone2EdgeUplift, -3.2);
  assert.equal(cSmall.zone3CornerUplift, -5.4);
  assert.equal(cSmall.zone3oOverhangCornerUplift, -5.4);
  assert.equal(cSmall.roofDownward, 0.5);

  // A = 100 m2 (>= 50 m2 plateau)
  const cLarge = calculateCladdingCpCgSlopeUnder7(100.0);
  assert.equal(cLarge.zone1FieldUplift, -1.5);
  assert.equal(cLarge.zone2EdgeUplift, -2.0);
  assert.equal(cLarge.zone3CornerUplift, -2.0);
  assert.equal(cLarge.zone3oOverhangCornerUplift, -1.5);
  assert.equal(cLarge.roofDownward, 1.0 / 3.0);
});

test("Primary structural coefficients interpolate across roof slopes", () => {
  const pFlat = calculatePrimaryCoefficients(0);
  assert.equal(pFlat.caseA.roofWindwardEdgeEnd, -2.0);
  assert.equal(pFlat.caseA.roofWindwardInt, -0.8);

  const pSlope10 = calculatePrimaryCoefficients(10);
  // slope 10 deg: between 5 and 20: roof windward int = -0.8 + (5/15)*(-0.4) = -0.933333
  assert.ok(relDiff(pSlope10.caseA.roofWindwardInt, -0.933333) < 1e-4);

  const pSteep = calculatePrimaryCoefficients(45);
  assert.equal(pSteep.caseA.roofWindwardInt, -0.9);
});

test("Input validation rejects non-positive or invalid geometry and pressures", () => {
  const base = NBC_2005_WIND_UPLIFT_BENCHMARKS[0].input;

  assert.throws(
    () => calculateNbc2005WindUplift({ ...base, referenceVelocityPressureQKPa: 0 }),
    /Reference velocity pressure q must be a positive finite number/,
  );
  assert.throws(
    () => calculateNbc2005WindUplift({ ...base, buildingWidthBM: -5 }),
    /Building width B must be a positive finite number/,
  );
  assert.throws(
    () => calculateNbc2005WindUplift({ ...base, buildingHeightHM: 0 }),
    /Building height H must be a positive finite number/,
  );
  assert.throws(
    () => calculateNbc2005WindUplift({ ...base, roofSlopeDeg: 95 }),
    /Roof slope must be between 0 and 90 degrees/,
  );
});
