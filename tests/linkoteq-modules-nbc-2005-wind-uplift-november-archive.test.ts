import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateNbc2005WindUpliftNovember,
  getImportanceFactor,
  calculateExposureFactors,
  calculatePrimaryCoefficients,
  calculateCladdingCpCgSlopeUnder7,
  NBC_2005_WIND_UPLIFT_NOVEMBER_BENCHMARKS,
  type Nbc2005WindUpliftNovemberInput,
} from "../lib/linkoteq-modules/nbc-2005-wind-uplift-november-archive.ts";

function relDiff(actual: number, expected: number): number {
  return Math.abs(actual - expected) / Math.max(Math.abs(expected), 1e-9);
}

test("Benchmark 1: 100% exact parity with November 10 2010 RBC Building baseline workbook", () => {
  const bm1 = NBC_2005_WIND_UPLIFT_NOVEMBER_BENCHMARKS[0];
  const res = calculateNbc2005WindUpliftNovember(bm1.input);

  // Importance factor & Exposure Ce
  assert.equal(res.importanceFactorIw, bm1.expected.importanceFactorIw);
  assert.ok(
    relDiff(res.governingExposureCe, bm1.expected.governingCe) < 1e-5,
    `Ce actual ${res.governingExposureCe} vs expected ${bm1.expected.governingCe}`,
  );

  // Base velocity pressure Iw * q * Ce
  assert.ok(
    relDiff(res.baseVelocityPressureKPa, bm1.expected.baseVelocityPressureKPa) < 1e-5,
    `Base pressure actual ${res.baseVelocityPressureKPa} vs expected ${bm1.expected.baseVelocityPressureKPa}`,
  );

  // Internal Cavity Dynamics (Helmholtz resonator response tau)
  assert.ok(
    relDiff(res.cavityDynamics.responseParameterTau, bm1.expected.tau) < 1e-4,
    `tau actual ${res.cavityDynamics.responseParameterTau} vs expected ${bm1.expected.tau}`,
  );
  assert.equal(res.internalGustFactorCgi, 2.0);
  assert.ok(relDiff(res.internalPressureKPaMin, bm1.expected.internalPressureKPaMin) < 1e-5);
  assert.ok(relDiff(res.internalPressureKPaMax, bm1.expected.internalPressureKPaMax) < 1e-5);

  // Dimension scale and end zone width
  assert.ok(relDiff(res.primary.dimensionZM, 2.64) < 1e-5);
  assert.equal(res.primary.endZoneWidthYM, bm1.expected.endZoneYM);

  // Cladding Zone 2 Edge (A = 323.9808 m2 -> CpCg = -2.0)
  const z2 = res.cladding.zone2Edge;
  assert.equal(z2.externalCpCgUplift, bm1.expected.zone2Edge.cpCgUplift);
  assert.ok(
    relDiff(z2.netUpliftMaxSuctionKPa, bm1.expected.zone2Edge.netUpliftMaxSuctionKPa) < 1e-5,
    `z2 max suction actual ${z2.netUpliftMaxSuctionKPa} vs ${bm1.expected.zone2Edge.netUpliftMaxSuctionKPa}`,
  );
  assert.ok(
    relDiff(z2.netUpliftMinSuctionKPa, bm1.expected.zone2Edge.netUpliftMinSuctionKPa) < 1e-5,
    `z2 min suction actual ${z2.netUpliftMinSuctionKPa} vs ${bm1.expected.zone2Edge.netUpliftMinSuctionKPa}`,
  );

  // Cladding Zone 3 Corner (A = 6.9696 m2 -> CpCg = -2.533093)
  const z3 = res.cladding.zone3Corner;
  assert.ok(
    relDiff(z3.externalCpCgUplift, bm1.expected.zone3Corner.cpCgUplift) < 1e-5,
    `z3 CpCg actual ${z3.externalCpCgUplift} vs ${bm1.expected.zone3Corner.cpCgUplift}`,
  );
  assert.ok(
    relDiff(z3.netUpliftMaxSuctionKPa, bm1.expected.zone3Corner.netUpliftMaxSuctionKPa) < 1e-5,
    `z3 max suction actual ${z3.netUpliftMaxSuctionKPa} vs ${bm1.expected.zone3Corner.netUpliftMaxSuctionKPa}`,
  );
  assert.ok(
    relDiff(z3.netUpliftMinSuctionKPa, bm1.expected.zone3Corner.netUpliftMinSuctionKPa) < 1e-5,
    `z3 min suction actual ${z3.netUpliftMinSuctionKPa} vs ${bm1.expected.zone3Corner.netUpliftMinSuctionKPa}`,
  );
  assert.ok(
    relDiff(z3.externalCpCgDownward, bm1.expected.zone3Corner.cpCgDownward) < 1e-5,
    `z3 downward CpCg actual ${z3.externalCpCgDownward} vs ${bm1.expected.zone3Corner.cpCgDownward}`,
  );
  assert.ok(
    relDiff(z3.netDownwardMaxPressureKPa, bm1.expected.zone3Corner.netDownwardMaxPressureKPa) < 1e-5,
    `z3 downward max actual ${z3.netDownwardMaxPressureKPa} vs ${bm1.expected.zone3Corner.netDownwardMaxPressureKPa}`,
  );
  assert.ok(
    relDiff(z3.netDownwardMinPressureKPa, bm1.expected.zone3Corner.netDownwardMinPressureKPa) < 1e-5,
    `z3 downward min actual ${z3.netDownwardMinPressureKPa} vs ${bm1.expected.zone3Corner.netDownwardMinPressureKPa}`,
  );

  // Cladding Zone 3o Overhang Corner (A = 6.9696 m2 -> CpCg = -2.111489)
  const z3o = res.cladding.zone3oOverhangCorner;
  assert.ok(
    relDiff(z3o.externalCpCgUplift, bm1.expected.zone3oOverhang.cpCgUplift) < 1e-5,
    `z3o CpCg actual ${z3o.externalCpCgUplift} vs ${bm1.expected.zone3oOverhang.cpCgUplift}`,
  );
  assert.ok(
    relDiff(z3o.netUpliftMaxSuctionKPa, bm1.expected.zone3oOverhang.netUpliftMaxSuctionKPa) < 1e-5,
    `z3o max suction actual ${z3o.netUpliftMaxSuctionKPa} vs ${bm1.expected.zone3oOverhang.netUpliftMaxSuctionKPa}`,
  );
  assert.ok(
    relDiff(z3o.netUpliftMinSuctionKPa, bm1.expected.zone3oOverhang.netUpliftMinSuctionKPa) < 1e-5,
    `z3o min suction actual ${z3o.netUpliftMinSuctionKPa} vs ${bm1.expected.zone3oOverhang.netUpliftMinSuctionKPa}`,
  );

  // Cladding Zone 1 Field (A = 3725.7792 m2 -> CpCg = -1.5)
  const z1 = res.cladding.zone1Field;
  assert.equal(z1.externalCpCgUplift, bm1.expected.zone1Field.cpCgUplift);
  assert.ok(
    relDiff(z1.netUpliftMaxSuctionKPa, bm1.expected.zone1Field.netUpliftMaxSuctionKPa) < 1e-5,
  );
  assert.ok(
    relDiff(z1.netUpliftMinSuctionKPa, bm1.expected.zone1Field.netUpliftMinSuctionKPa) < 1e-5,
  );
  assert.ok(
    relDiff(z1.externalCpCgDownward, bm1.expected.zone1Field.cpCgDownward) < 1e-5,
  );
  assert.ok(
    relDiff(z1.netDownwardMaxPressureKPa, bm1.expected.zone1Field.netDownwardMaxPressureKPa) < 1e-5,
  );
  assert.ok(
    relDiff(z1.netDownwardMinPressureKPa, bm1.expected.zone1Field.netDownwardMinPressureKPa) < 1e-5,
  );

  // Load Case A Primary Pressures
  const a = res.primary.caseA;
  assert.ok(relDiff(a.windwardWallEndZone.cpCg, 1.15) < 1e-5);
  assert.ok(relDiff(a.windwardWallEndZone.pressureKPa, 0.468 * 1.15) < 1e-5);
  assert.ok(relDiff(a.leewardWallEndZone.cpCg, -1.0) < 1e-5);
  assert.ok(relDiff(a.leewardWallEndZone.pressureKPa, 0.468 * -1.0) < 1e-5);
  assert.ok(relDiff(a.roofWindwardEdgeEndZone.cpCg, -2.0) < 1e-5);
  assert.ok(relDiff(a.roofWindwardEdgeEndZone.pressureKPa, 0.468 * -2.0) < 1e-5);
});

test("Benchmark 2: High Importance Category 3 Open Shed with Parapet >= 1 m & Stepped Roof", () => {
  const bm2 = NBC_2005_WIND_UPLIFT_NOVEMBER_BENCHMARKS[1];
  const res = calculateNbc2005WindUpliftNovember(bm2.input);

  assert.equal(res.importanceFactorIw, 1.15);
  assert.equal(res.governingExposureCe, 0.70); // Rough terrain H=8m -> 0.7*(8/12)^0.3 = 0.619 < 0.70 -> 0.70 min
  assert.ok(relDiff(res.baseVelocityPressureKPa, 1.15 * 0.65 * 0.70) < 1e-5);

  // Parapet reduction in Zone 3 corner at A = 5 m2
  // With parapet >= 1m, base is -4.4 + 2.4 * log10(5.0)
  const expectedCornerCpCg = -4.4 + 2.4 * Math.log10(5.0);
  assert.ok(
    relDiff(res.cladding.zone3Corner.externalCpCgUplift, expectedCornerCpCg) < 1e-4,
    `Parapet corner actual ${res.cladding.zone3Corner.externalCpCgUplift} vs ${expectedCornerCpCg}`,
  );

  // Category 3 internal pressure Cpi = +/- 0.70
  assert.equal(res.internalPressureCoeffCpiMin, -0.7);
  assert.equal(res.internalPressureCoeffCpiMax, 0.7);

  // Stepped roof verification
  assert.ok(res.steppedRoof);
  assert.equal(res.steppedRoof.isApplicable, true);
  assert.equal(res.steppedRoof.stepHeightH1M, 3.5);
  assert.equal(res.steppedRoof.maximumInfluenceDistanceM, 1.5 * 3.5);
});

test("Benchmark 3: Post-disaster SLS with Mixed Terrain and Gabled Roof Slope alpha = 18 deg", () => {
  const bm3 = NBC_2005_WIND_UPLIFT_NOVEMBER_BENCHMARKS[2];
  const res = calculateNbc2005WindUpliftNovember(bm3.input);

  // SLS factor is always 0.75
  assert.equal(res.importanceFactorIw, 0.75);

  // Reference height with slope alpha = 18 deg:
  // Href = H + (B * tan(18)) / 4 = 7.0 + (25 * tan(18 * PI / 180)) / 4 = 7.0 + 2.0305 = 9.0305 m
  assert.ok(relDiff(res.referenceHeightHM, 9.030526) < 1e-4);

  // Mixed terrain exposure check
  assert.ok(res.governingExposureCe > res.exposureCeRough);
  assert.ok(res.governingExposureCe <= res.exposureCeOpen);

  // Category 1 internal pressure Cpi = -0.15 to 0.0
  assert.equal(res.internalPressureCoeffCpiMin, -0.15);
  assert.equal(res.internalPressureCoeffCpiMax, 0.0);
});

test("Importance factors strictly comply with NBC 2005 Table 4.1.7.1", () => {
  assert.equal(getImportanceFactor("Low", "ULS"), 0.8);
  assert.equal(getImportanceFactor("Normal", "ULS"), 1.0);
  assert.equal(getImportanceFactor("High", "ULS"), 1.15);
  assert.equal(getImportanceFactor("Post-disaster", "ULS"), 1.25);

  assert.equal(getImportanceFactor("Low", "SLS"), 0.75);
  assert.equal(getImportanceFactor("Normal", "SLS"), 0.75);
  assert.equal(getImportanceFactor("High", "SLS"), 0.75);
  assert.equal(getImportanceFactor("Post-disaster", "SLS"), 0.75);
});

test("Wind exposure factors Ce obey Open, Rough and Mixed terrain bounds", () => {
  // Height 10 m in Open terrain -> (10/10)^0.2 = 1.0
  const exp10 = calculateExposureFactors(10.0, 1.0);
  assert.ok(relDiff(exp10.ceOpen, 1.0) < 1e-5);

  // Height 5 m in Open terrain -> (5/10)^0.2 = 0.87 -> clamped to 0.90 minimum
  const exp5 = calculateExposureFactors(5.0, 1.0);
  assert.equal(exp5.ceOpen, 0.90);

  // Height 12 m in Rough terrain -> 0.7 * (12/12)^0.3 = 0.70
  const exp12 = calculateExposureFactors(12.0, 1.0);
  assert.equal(exp12.ceRough, 0.70);

  // Mixed terrain must never exceed Open terrain
  assert.ok(exp10.ceMixed <= exp10.ceOpen);
});

test("Cladding curves scale correctly across area thresholds (Figure I-9)", () => {
  // Area <= 1 m2
  const small = calculateCladdingCpCgSlopeUnder7(0.5, false);
  assert.equal(small.zone1FieldUplift, -1.8);
  assert.equal(small.zone2EdgeUplift, -3.2);
  assert.equal(small.zone3CornerUplift, -5.4);
  assert.equal(small.zone3oOverhangCornerUplift, -5.4);
  assert.equal(small.roofDownward, 0.5);

  // Area = 10 m2
  const mid = calculateCladdingCpCgSlopeUnder7(10.0, false);
  assert.ok(relDiff(mid.zone1FieldUplift, -1.5) < 1e-9);
  assert.ok(relDiff(mid.zone2EdgeUplift, -3.0) < 1e-9);
  assert.ok(relDiff(mid.zone3CornerUplift, -2.0) < 1e-9);
  assert.ok(relDiff(mid.zone3oOverhangCornerUplift, -1.5) < 1e-9);
  assert.ok(relDiff(mid.roofDownward, 1.0 / 3.0) < 1e-5);

  // Area >= 50 m2
  const large = calculateCladdingCpCgSlopeUnder7(60.0, false);
  assert.equal(large.zone1FieldUplift, -1.5);
  assert.equal(large.zone2EdgeUplift, -2.0);
  assert.equal(large.zone3CornerUplift, -2.0);
  assert.equal(large.zone3oOverhangCornerUplift, -1.5);
  assert.ok(relDiff(large.roofDownward, 1.0 / 3.0) < 1e-5);
});

test("Internal cavity dynamic response tau scales with volume and envelope flexibility", () => {
  const base = calculateNbc2005WindUpliftNovember({
    referenceVelocityPressureQKPa: 0.5,
    importanceCategory: "Normal",
    limitState: "ULS",
    terrain: "Open",
    buildingWidthBM: 20.0,
    buildingLengthLM: 40.0,
    buildingHeightHM: 5.0,
    roofSlopeDeg: 0.0,
    internalCategory: 2,
    exteriorOpeningsAreaM2: 2.0,
    envelopeFlexibilityM3PerN: 0.0001,
    claddingAreaFieldM2: 50.0,
    claddingAreaEdgeM2: 20.0,
    claddingAreaCornerM2: 5.0,
  });

  const doubledArea = calculateNbc2005WindUpliftNovember({
    referenceVelocityPressureQKPa: 0.5,
    importanceCategory: "Normal",
    limitState: "ULS",
    terrain: "Open",
    buildingWidthBM: 20.0,
    buildingLengthLM: 40.0,
    buildingHeightHM: 5.0,
    roofSlopeDeg: 0.0,
    internalCategory: 2,
    exteriorOpeningsAreaM2: 4.0, // doubled openings area -> tau halved
    envelopeFlexibilityM3PerN: 0.0001,
    claddingAreaFieldM2: 50.0,
    claddingAreaEdgeM2: 20.0,
    claddingAreaCornerM2: 5.0,
  });

  assert.ok(
    relDiff(doubledArea.cavityDynamics.responseParameterTau, base.cavityDynamics.responseParameterTau / 2.0) < 1e-5,
  );
});

test("Invalid inputs throw meaningful engineering validation errors", () => {
  const valid = NBC_2005_WIND_UPLIFT_NOVEMBER_BENCHMARKS[0].input;

  assert.throws(() => {
    calculateNbc2005WindUpliftNovember({ ...valid, referenceVelocityPressureQKPa: -0.1 });
  }, /velocity pressure q must be a positive/);

  assert.throws(() => {
    calculateNbc2005WindUpliftNovember({ ...valid, buildingWidthBM: 0 });
  }, /width B must be a positive/);

  assert.throws(() => {
    calculateNbc2005WindUpliftNovember({ ...valid, roofSlopeDeg: -5 });
  }, /Roof slope must be between 0 and 90/);
});
