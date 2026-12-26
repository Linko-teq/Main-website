import assert from "node:assert/strict";
import test from "node:test";

import {
  calculateWallPierCracking,
  evaluateWallPierSchedule,
  validateWallPierInput,
  type WallPierInput,
} from "../lib/linkoteq-modules/concrete-wall-pier-cracking-example.ts";

const TOLERANCE = 1e-4;

function assertClose(actual: number, expected: number, msg?: string, tol = TOLERANCE) {
  const diff = Math.abs(actual - expected);
  const relDiff = expected !== 0 ? diff / Math.abs(expected) : diff;
  assert.ok(
    relDiff <= tol || diff <= tol,
    `${msg ?? "Values not close"}: actual ${actual} vs expected ${expected} (diff: ${diff}, relDiff: ${relDiff})`,
  );
}

test("Benchmark 1: 45TH storey Pier 202 LC 1 cracked compression (Row 6 in Example pier cracking.xls)", () => {
  const input: WallPierInput = {
    storey: "45TH",
    pierId: "202",
    loadCase: "1",
    wallLengthLw_mm: 1300,
    wallThicknessH_mm: 400,
    concreteStrengthFc_mpa: 40,
    concreteDensityGammaC_kgM3: 2350,
    axialLoadP_kn: -746.0,
    bendingMomentM_knm: 17930.0,
  };

  const out = calculateWallPierCracking(input);

  assert.equal(out.grossAreaAg_mm2, 520000);
  assertClose(out.grossMomentOfInertiaIg_mm4, 73233333333.33333, "Ig");
  assertClose(out.modulusOfRuptureFcr_mpa, 3.794733, "fcr");
  assertClose(out.modulusOfElasticityEc_mpa, 28681.5136, "Ec");
  assertClose(out.crackingMomentMcr_knm, 427.5399, "Mcr");

  // In-plane eccentricity
  assertClose(out.eccentricity_mm, 24034.8525, "eccentricity e");
  assertClose(out.eccentricityRatio, 18.488348, "e / Lw");

  // Eqn 3.3 parameters
  assertClose(out.term1, 0.270000734, "term1");
  assert.ok(out.term2 < 0, "term2 is negative for large eccentricity");

  // Governing stiffness
  assert.equal(out.crackingClassification, "Cracked in Compression (Eqn 3.3)");
  assertClose(out.effectiveMomentOfInertiaRatio, 0.270000734, "Ie / Ig");
  assertClose(out.effectiveMomentOfInertiaIe_mm4, 0.270000734 * 73233333333.33333, "Ie");
  assert.equal(out.effectiveAreaRatio, 1.0, "Ae / Ag remains 1.0 under compression");
  assert.equal(out.effectiveAreaAe_mm2, 520000, "Ae");
  assertClose(out.stiffnessReductionPercent, 72.9999, "Stiffness reduction %");

  // ETABS modifiers
  assert.equal(out.etabsModifiers.m22, 0.27);
  assert.equal(out.etabsModifiers.f22, 1.0);
  assert.equal(out.etabsModifiers.f12, 1.0);
});

test("Benchmark 2: Pier 202 LC 4 high-moment cracked compression (Row 681 in Example pier cracking.xls)", () => {
  const input: WallPierInput = {
    storey: "17TH",
    pierId: "202",
    loadCase: "4",
    wallLengthLw_mm: 5600,
    wallThicknessH_mm: 500,
    concreteStrengthFc_mpa: 50,
    concreteDensityGammaC_kgM3: 2350,
    axialLoadP_kn: -1.0,
    bendingMomentM_knm: 35380.0,
  };

  const out = calculateWallPierCracking(input);

  assert.equal(out.grossAreaAg_mm2, 2800000);
  assertClose(out.grossMomentOfInertiaIg_mm4, 7317333333333.333, "Ig");
  assertClose(out.modulusOfRuptureFcr_mpa, 4.2426407, "fcr");
  assertClose(out.modulusOfElasticityEc_mpa, 31225.7711, "Ec");

  assertClose(out.eccentricityRatio, 6317.8571, "e / Lw");
  assertClose(out.term1, 0.276078266, "term1");
  assertClose(out.effectiveMomentOfInertiaRatio, 0.276078266, "Ie / Ig");
  assert.equal(out.effectiveAreaRatio, 1.0);
});

test("Benchmark 3: Pier 202 LC 5 high-compression moderate moment (Row 682 in Example pier cracking.xls)", () => {
  const input: WallPierInput = {
    storey: "17TH",
    pierId: "202",
    loadCase: "5",
    wallLengthLw_mm: 5600,
    wallThicknessH_mm: 500,
    concreteStrengthFc_mpa: 50,
    concreteDensityGammaC_kgM3: 2350,
    axialLoadP_kn: -7460.0,
    bendingMomentM_knm: 17930.0,
  };

  const out = calculateWallPierCracking(input);

  assertClose(out.eccentricityRatio, 0.4291938, "e / Lw");
  assertClose(out.term1, 0.917050141, "term1");
  assertClose(out.effectiveMomentOfInertiaRatio, 0.917050141, "Ie / Ig");
  assert.equal(out.effectiveAreaRatio, 1.0);
});

test("Benchmark 4: Pier 202 LC 10 intermediate compression cracking (Row 687 in Example pier cracking.xls)", () => {
  const input: WallPierInput = {
    storey: "17TH",
    pierId: "202",
    loadCase: "10",
    wallLengthLw_mm: 5600,
    wallThicknessH_mm: 500,
    concreteStrengthFc_mpa: 50,
    concreteDensityGammaC_kgM3: 2350,
    axialLoadP_kn: -1645.66,
    bendingMomentM_knm: 18270.0,
  };

  const out = calculateWallPierCracking(input);

  assertClose(out.eccentricityRatio, 1.9824873, "e / Lw");
  assertClose(out.term1, 0.413578525, "term1");
  assertClose(out.effectiveMomentOfInertiaRatio, 0.413578525, "Ie / Ig");
  assert.equal(out.effectiveAreaRatio, 1.0);
});

test("Benchmark 5: Pier 202 LC 2 uncracked compression (Row 7 in Example pier cracking.xls)", () => {
  const input: WallPierInput = {
    storey: "45TH",
    pierId: "202",
    loadCase: "2",
    wallLengthLw_mm: 1300,
    wallThicknessH_mm: 400,
    concreteStrengthFc_mpa: 40,
    concreteDensityGammaC_kgM3: 2350,
    axialLoadP_kn: -51.46,
    bendingMomentM_knm: 35.03,
  };

  const out = calculateWallPierCracking(input);

  assertClose(out.eccentricityRatio, 0.523633, "e / Lw");
  assert.ok(out.term1 > 1.0 || out.term2 > 1.0, "Uncracked condition met");
  assert.equal(out.crackingClassification, "Uncracked (Ie = Ig)");
  assert.equal(out.effectiveMomentOfInertiaRatio, 1.0, "Ie / Ig = 1.0");
  assert.equal(out.effectiveAreaRatio, 1.0, "Ae / Ag = 1.0");
  assert.equal(out.stiffnessReductionPercent, 0.0);
});

test("Benchmark 6: Pier 202 LC 6 net axial tension (Row 11 in Example pier cracking.xls)", () => {
  const input: WallPierInput = {
    storey: "45TH",
    pierId: "202",
    loadCase: "6",
    wallLengthLw_mm: 1300,
    wallThicknessH_mm: 400,
    concreteStrengthFc_mpa: 40,
    concreteDensityGammaC_kgM3: 2350,
    axialLoadP_kn: 23.0, // net tension
    bendingMomentM_knm: 8.26,
    curvaturePhi_microRadMm: 0.025,
  };

  const out = calculateWallPierCracking(input);

  assert.equal(out.isNetTension, true);
  assert.equal(out.crackingClassification, "Net Tension (Curvature Governing)");

  // Tension flexure: (M * 1e12) / (Ec * phi * Ig)
  assertClose(out.effectiveMomentOfInertiaRatio, 0.157300162, "Ie / Ig");

  // Tensile millistrain: (P * 1e6) / (Lw * h * Ec)
  assertClose(out.tensileStrainEcc_millistrain, 0.001542135, "ecc millistrain");

  // Tension area softening: 1 / (1 + sqrt(500 * ecc))
  assertClose(out.effectiveAreaRatio, 0.532451728, "Ae / Ag");
  assertClose(out.effectiveAreaAe_mm2, 276874.8987, "Ae");

  // ETABS modifiers
  assert.equal(out.etabsModifiers.m22, 0.1573);
  assert.equal(out.etabsModifiers.f22, 0.5325);
  assert.equal(out.etabsModifiers.f12, 0.5325);
});

test("Benchmark 7: Pier 202 LC 8 and LC 18 tension softening comparisons (Rows 589 and 599)", () => {
  // Row 589
  const row589 = calculateWallPierCracking({
    storey: "20TH",
    pierId: "202",
    loadCase: "8",
    wallLengthLw_mm: 1300,
    wallThicknessH_mm: 500,
    concreteStrengthFc_mpa: 50,
    axialLoadP_kn: 314.77,
    bendingMomentM_knm: -34.50,
    curvaturePhi_microRadMm: 0.02,
  });
  assertClose(row589.effectiveMomentOfInertiaRatio, 0.603471983, "Row 589 Ie / Ig");
  assertClose(row589.tensileStrainEcc_millistrain, 0.015508393, "Row 589 ecc");
  assertClose(row589.effectiveAreaRatio, 0.264226216, "Row 589 Ae / Ag");

  // Row 599
  const row599 = calculateWallPierCracking({
    storey: "20TH",
    pierId: "202",
    loadCase: "18",
    wallLengthLw_mm: 1300,
    wallThicknessH_mm: 500,
    concreteStrengthFc_mpa: 50,
    axialLoadP_kn: 1469.0,
    bendingMomentM_knm: 5.0,
    curvaturePhi_microRadMm: 0.01,
  });
  assertClose(row599.effectiveMomentOfInertiaRatio, 0.174919415, "Row 599 Ie / Ig");
  assertClose(row599.tensileStrainEcc_millistrain, 0.072376115, "Row 599 ecc");
  assertClose(row599.effectiveAreaRatio, 0.142538446, "Row 599 Ae / Ag");
});

test("Pure concentric axial load and boundary checks", () => {
  // Pure compression with zero moment
  const pureComp = calculateWallPierCracking({
    wallLengthLw_mm: 2000,
    wallThicknessH_mm: 300,
    concreteStrengthFc_mpa: 35,
    axialLoadP_kn: -1500,
    bendingMomentM_knm: 0,
  });
  assert.equal(pureComp.crackingClassification, "Pure Axial (Zero Moment)");
  assert.equal(pureComp.effectiveMomentOfInertiaRatio, 1.0);
  assert.equal(pureComp.effectiveAreaRatio, 1.0);

  // Pure tension with small curvature resulting in uncracked flexure
  const smallCurvature = calculateWallPierCracking({
    wallLengthLw_mm: 1300,
    wallThicknessH_mm: 400,
    concreteStrengthFc_mpa: 40,
    axialLoadP_kn: 10,
    bendingMomentM_knm: 100,
    curvaturePhi_microRadMm: 0.0001, // extremely small curvature
  });
  assert.equal(smallCurvature.effectiveMomentOfInertiaRatio, 1.0);
  assert.ok(smallCurvature.effectiveAreaRatio < 1.0);
});

test("Validation rejects invalid geometry and loads", () => {
  const invalidLength = validateWallPierInput({
    wallLengthLw_mm: -100,
    wallThicknessH_mm: 400,
    concreteStrengthFc_mpa: 30,
    axialLoadP_kn: -500,
    bendingMomentM_knm: 100,
  });
  assert.equal(invalidLength.valid, false);
  assert.ok(invalidLength.errors.some((e) => e.field === "wallLengthLw_mm"));

  const invalidThickness = validateWallPierInput({
    wallLengthLw_mm: 1000,
    wallThicknessH_mm: 0,
    concreteStrengthFc_mpa: 30,
    axialLoadP_kn: -500,
    bendingMomentM_knm: 100,
  });
  assert.equal(invalidThickness.valid, false);
  assert.ok(invalidThickness.errors.some((e) => e.field === "wallThicknessH_mm"));

  const invalidFc = validateWallPierInput({
    wallLengthLw_mm: 1000,
    wallThicknessH_mm: 300,
    concreteStrengthFc_mpa: -25,
    axialLoadP_kn: -500,
    bendingMomentM_knm: 100,
  });
  assert.equal(invalidFc.valid, false);
  assert.ok(invalidFc.errors.some((e) => e.field === "concreteStrengthFc_mpa"));
});

test("Batch schedule evaluation identifies governing envelope modifiers", () => {
  const schedule: WallPierInput[] = [
    {
      storey: "45TH",
      pierId: "202",
      loadCase: "LC1",
      wallLengthLw_mm: 1300,
      wallThicknessH_mm: 400,
      concreteStrengthFc_mpa: 40,
      axialLoadP_kn: -746.0,
      bendingMomentM_knm: 17930.0,
    },
    {
      storey: "45TH",
      pierId: "202",
      loadCase: "LC2",
      wallLengthLw_mm: 1300,
      wallThicknessH_mm: 400,
      concreteStrengthFc_mpa: 40,
      axialLoadP_kn: -51.46,
      bendingMomentM_knm: 35.03,
    },
    {
      storey: "45TH",
      pierId: "202",
      loadCase: "LC6",
      wallLengthLw_mm: 1300,
      wallThicknessH_mm: 400,
      concreteStrengthFc_mpa: 40,
      axialLoadP_kn: 23.0,
      bendingMomentM_knm: 8.26,
      curvaturePhi_microRadMm: 0.025,
    },
  ];

  const batch = evaluateWallPierSchedule(schedule);
  assert.equal(batch.results.length, 3);

  // LC6 net tension has Ie/Ig = 0.1573 and Ae/Ag = 0.5325, governing both flexural and axial stiffness
  assertClose(batch.governingIeOverIg, 0.157300162);
  assertClose(batch.governingAeOverAg, 0.532451728);
  assert.equal(batch.governingCaseIe?.loadCase, "LC6");
  assert.equal(batch.governingCaseAe?.loadCase, "LC6");
});
