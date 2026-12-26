import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateConcreteColumnElement,
  BS8110_COLUMN_PRESETS,
  type ConcreteColumnElementInput,
} from "../lib/linkoteq-modules/concrete-column-and-element-design-workbook.ts";

function assertWithinRelTol(actual: number, expected: number, relTol = 1e-3, msg = "") {
  const diff = Math.abs(actual - expected);
  const denom = Math.max(Math.abs(expected), 1e-9);
  assert.ok(
    diff / denom <= relTol,
    `${msg} expected ${expected}, got ${actual} (relDiff: ${(diff / denom).toExponential(3)})`,
  );
}

test("Workbook parity: BCA / RCC Benchmark 1 (D&D External Column 300x300 from Column Design.xls)", () => {
  const input = BS8110_COLUMN_PRESETS["workbook-benchmark-1"];
  const out = calculateConcreteColumnElement(input);

  // Cross-sectional geometry
  assert.equal(out.grossAreaAcMm2, 90000.0);
  assert.equal(out.depthToCompressionSteelDPrimeMm, 54.0);
  assert.equal(out.effectiveDepthDMm, 246.0);
  assert.equal(out.leverArmBetweenSteelMm, 192.0);

  // Material design strengths (gamma_mc = 1.5, gamma_ms = 1.05)
  assertWithinRelTol(out.designConcreteCompressiveStressFcdMpa, 17.866667, 1e-4, "fcd (MPa)");
  assertWithinRelTol(out.designSteelYieldStressFydMpa, 438.095238, 1e-4, "fyd (MPa)");
  assertWithinRelTol(out.steelYieldStrain, 0.0021905, 1e-3, "Steel yield strain");

  // Neutral axis and concrete stress block
  // Workbook iterative result: x = 225.82 mm, dc = 203.24 mm
  assertWithinRelTol(out.neutralAxisDepthXMm, 225.8218, 5e-3, "Neutral axis x (mm)");
  assertWithinRelTol(out.concreteStressBlockDepthDcMm, 203.2396, 5e-3, "dc (mm)");
  assertWithinRelTol(out.concreteCompressiveForceFcKn, 1089.364, 5e-3, "Fc (kN)");
  assertWithinRelTol(out.concreteMomentAboutCentroidMcKnm, 52.698, 5e-3, "Mc (kN*m)");

  // Steel strains & stresses
  // Workbook: eps_sc = 0.002663, eps_st = 0.000313, fsc = 438.10 MPa, fst = 62.65 MPa
  assertWithinRelTol(out.steelCompressionStrainEpsSc, 0.002663, 5e-3, "eps_sc");
  assertWithinRelTol(out.steelTensionStrainEpsSt, 0.000313, 5e-3, "eps_st");
  assertWithinRelTol(out.steelCompressionStressFscMpa, 438.0952, 1e-4, "fsc (MPa)");
  assertWithinRelTol(out.steelTensionStressFstMpa, 62.6482, 5e-3, "fst (MPa)");
  assert.equal(out.isCompressionSteelYielded, true);
  assert.equal(out.isTensionSteelYielded, false);

  // Reinforcement areas from M and N
  // Workbook: As_M = 1503.94 mm^2, As_N = 1503.90 mm^2, total Astot = 3007.84 mm^2
  assertWithinRelTol(out.requiredAreaFromMomentAsMMm2, 1503.94, 2e-3, "As from M (mm^2)");
  assertWithinRelTol(out.requiredAreaFromAxialAsNMm2, 1503.90, 2e-3, "As from N (mm^2)");
  assertWithinRelTol(out.requiredAreaPerFaceAsMm2, 1503.92, 2e-3, "As req per face (mm^2)");
  assertWithinRelTol(out.totalRequiredSteelAstotMm2, 3007.84, 2e-3, "Total Astot req (mm^2)");
  assertWithinRelTol(out.requiredSteelPercentage, 3.342, 2e-3, "Required steel percentage (%)");

  // Provided reinforcement (4 bars phi 32, 2 per face)
  assert.equal(out.totalBarsProvided, 4);
  assertWithinRelTol(out.totalProvidedSteelAstotMm2, 3217.408, 1e-3, "Total Astot prov (mm^2)");
  assertWithinRelTol(out.providedSteelPercentage, 3.5749, 1e-3, "Provided steel percentage (%)");
  assert.equal(out.isSteelAreaAdequate, true);

  // Detailing limits (BS 8110 Cl 3.12.5.3: 0.4% to 6.0%)
  assert.equal(out.isMinSteelSatisfied, true);
  assert.equal(out.isMaxSteelSatisfied, true);
  assertWithinRelTol(out.barCenterSpacingMm, 192.0, 1e-3, "Bar center spacing (mm)");
  assert.equal(out.isBarSpacingAdequate, true);

  // Shear check per Table 3.8 & Formula 6b
  // Workbook: vc = 1.08229 N/mm^2, vc' = 4.58928 N/mm^2, Vmax = 338.69 kN
  assertWithinRelTol(out.baseConcreteShearResistanceVcMpa, 1.08229, 2e-3, "vc (N/mm^2)");
  assertWithinRelTol(out.enhancedConcreteShearResistanceVcPrimeMpa, 4.58928, 2e-3, "vc' (N/mm^2)");
  assertWithinRelTol(out.maxShearCapacityWithoutLinksVcMaxKn, 338.689, 2e-3, "Vc_max (kN)");
  assertWithinRelTol(out.appliedShearStressVMpa, 0.1355, 1e-3, "v (N/mm^2)");
  assert.equal(out.isShearCritical, false);
  assert.equal(out.isShearPass, true);
  assert.equal(out.nominalLinkSpacingMm, 300);
  assert.equal(out.isDesignSatisfied, true);
});

test("Engineering check: Interior Column with Heavy Axial Compression", () => {
  const input = BS8110_COLUMN_PRESETS["interior-column-heavy-axial"];
  const out = calculateConcreteColumnElement(input);

  assert.equal(out.grossAreaAcMm2, 160000.0);
  assert.ok(out.neutralAxisDepthXMm > 0, "Neutral axis depth must be positive");
  assert.ok(out.concreteCompressiveForceFcKn > 1500, "Fc should carry large portion of axial load");
  assert.ok(out.totalRequiredSteelAstotMm2 > 0, "Required steel must be positive");
  assert.equal(out.isMinSteelSatisfied, true);
  assert.equal(out.isMaxSteelSatisfied, true);
  assert.equal(out.isShearPass, true);
  assert.equal(out.isDesignSatisfied, true);
});

test("Engineering check: Corner Column with High Bending Moment", () => {
  const input = BS8110_COLUMN_PRESETS["corner-column-high-moment"];
  const out = calculateConcreteColumnElement(input);

  assert.equal(out.grossAreaAcMm2, 122500.0);
  // High bending moment leads to tension steel yielding or near yield
  assert.ok(out.steelTensionStressFstMpa > 200, "Tension steel stress must be high under large moment");
  assert.ok(out.isMinSteelSatisfied, "Steel ratio should satisfy 0.4% minimum");
  assert.ok(out.isMaxSteelSatisfied, "Steel ratio should satisfy 6.0% maximum");
  assert.equal(out.isShearPass, true);
});

test("Engineering check: Rectangular Column with Asymmetric Aspect Ratio", () => {
  const input = BS8110_COLUMN_PRESETS["rectangular-column-asymmetric-aspect"];
  const out = calculateConcreteColumnElement(input);

  assert.equal(out.grossAreaAcMm2, 135000.0);
  assert.equal(out.depthToCompressionSteelDPrimeMm, 50.5);
  assert.equal(out.effectiveDepthDMm, 399.5);
  assert.ok(out.isDesignSatisfied, "Design criteria must be satisfied");
});

test("Code boundary verification: Minimum and Maximum Reinforcement Limits (BS 8110 Cl 3.12.5.3)", () => {
  // Test low demand triggering minimum reinforcement check
  const lowDemandInput: ConcreteColumnElementInput = {
    ...BS8110_COLUMN_PRESETS["workbook-benchmark-1"],
    designAxialLoadNKn: 200,
    designMomentMKnm: 10,
    barsPerFace: 2,
    mainBarDiameterMm: 12, // small bars to test min steel
  };
  const lowOut = calculateConcreteColumnElement(lowDemandInput);
  assert.equal(lowOut.minAllowedSteelPercentage, 0.40);
  assert.equal(lowOut.maxAllowedSteelPercentage, 6.00);

  // 4 bars of 12 mm = 452.39 mm^2 / 90000 = 0.50% >= 0.40%
  assert.equal(lowOut.isMinSteelSatisfied, true);
});

test("Shear Enhancement Verification: Formula 6b under Varying Axial Load", () => {
  const baseInput = BS8110_COLUMN_PRESETS["workbook-benchmark-1"];
  const out1 = calculateConcreteColumnElement(baseInput);

  // Increase axial load -> enhanced shear resistance vc' must increase
  const higherAxialInput: ConcreteColumnElementInput = {
    ...baseInput,
    designAxialLoadNKn: 2500,
  };
  const out2 = calculateConcreteColumnElement(higherAxialInput);

  assert.ok(
    out2.enhancedConcreteShearResistanceVcPrimeMpa > out1.enhancedConcreteShearResistanceVcPrimeMpa,
    "Higher axial compression must increase enhanced concrete shear resistance vc'",
  );
  assertWithinRelTol(
    out1.enhancedConcreteShearResistanceVcPrimeMpa,
    out1.baseConcreteShearResistanceVcMpa *
      Math.sqrt(1 + (1654 * 1000) / (90000 * out1.baseConcreteShearResistanceVcMpa)),
    1e-4,
    "Formula 6b exact formulation verification",
  );
});

test("Robustness and input boundary sanitization", () => {
  const invalidInput: ConcreteColumnElementInput = {
    breadthBMm: -200, // should clamp to 100
    heightHMm: 0, // should clamp to 100
    concreteCubeStrengthFcuMpa: -10, // should clamp to 15
    steelYieldStrengthFyMpa: 100, // should clamp to 200
    linksYieldStrengthFyvMpa: 0, // should clamp to 200
    gammaConcrete: 0.5, // should clamp to 1.0
    gammaSteel: 0.5, // should clamp to 1.0
    nominalCoverMm: -5, // should clamp to 15
    mainBarDiameterMm: 2, // should clamp to 10
    linksDiameterMm: 1, // should clamp to 6
    barsPerFace: 1, // should clamp to 2
    designAxialLoadNKn: -500, // should clamp to 0.1
    designMomentMKnm: -100, // should clamp to 0.1
    designShearVKn: -50, // should clamp to 0.0
  };

  const out = calculateConcreteColumnElement(invalidInput);
  assert.ok(Number.isFinite(out.neutralAxisDepthXMm), "Neutral axis must be finite");
  assert.ok(Number.isFinite(out.totalRequiredSteelAstotMm2), "Required steel must be finite");
  assert.ok(out.inputs.breadthBMm >= 100, "Breadth should be clamped");
  assert.ok(out.inputs.heightHMm >= 100, "Height should be clamped");
});
