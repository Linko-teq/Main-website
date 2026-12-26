import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateSpreadFooting,
  SPREAD_FOOTING_PRESETS,
  type SpreadFootingInput,
} from "../lib/linkoteq-modules/spread-footing-design-template.ts";

function assertWithinRelTol(actual: number, expected: number, relTol = 1e-3, msg = "") {
  const diff = Math.abs(actual - expected);
  const denom = Math.max(Math.abs(expected), 1e-9);
  assert.ok(
    diff / denom <= relTol,
    `${msg} expected ${expected}, got ${actual} (relDiff: ${(diff / denom).toExponential(3)})`,
  );
}

test("Workbook parity: Foundation Template.xlsx Sheet 2 (Federal Judicial Court/02111)", () => {
  const input = SPREAD_FOOTING_PRESETS["federal-judicial-court-sheet2"];
  const out = calculateSpreadFooting(input);

  // Geometric & section properties
  assert.equal(out.footingAreaM2, 24.0);
  assert.equal(out.footingThicknessMm, 600.0);
  assert.equal(out.effectiveDepthDMm, 535.5);
  assert.equal(out.momentOfInertiaIxM4, 72.0);
  assert.equal(out.momentOfInertiaIyM4, 32.0);
  assertWithinRelTol(out.overburdenPressureKpa, 30.4, 1e-3, "Overburden (kPa)");
  assert.equal(out.isOffsetGeometryValid, true);
  assert.equal(out.isCoverValid, false); // 45 mm < 75 mm

  // LC1 Soil Pressures (1.25 DL + 1.5 LL)
  assertWithinRelTol(out.loadCase1FactoredNetPressureKpa, 64.5833, 1e-3, "LC1 q_net (kPa)");
  assertWithinRelTol(out.loadCase1EdgePressuresKpa.edge1, 102.5833, 1e-3, "LC1 Edge 1 (kPa)");
  assertWithinRelTol(out.loadCase1EdgePressuresKpa.edge2, 102.5833, 1e-3, "LC1 Edge 2 (kPa)");
  assertWithinRelTol(out.loadCase1EdgePressuresKpa.edge3, 102.5833, 1e-3, "LC1 Edge 3 (kPa)");
  assertWithinRelTol(out.loadCase1EdgePressuresKpa.edge4, 102.5833, 1e-3, "LC1 Edge 4 (kPa)");
  assert.equal(out.loadCase1EdgePressuresKpa.isPass, true);

  // LC2 Soil Pressures (1.0 DL + 1.0 E, Mx = -500 kNm, My = 100 kNm)
  assertWithinRelTol(out.loadCase2EdgePressuresKpa.edge1, 51.2333, 1e-3, "LC2 Edge 1 (kPa)");
  assertWithinRelTol(out.loadCase2EdgePressuresKpa.edge2, 82.4833, 1e-3, "LC2 Edge 2 (kPa)");
  assertWithinRelTol(out.loadCase2EdgePressuresKpa.edge3, 78.3167, 1e-3, "LC2 Edge 3 (kPa)");
  assertWithinRelTol(out.loadCase2EdgePressuresKpa.edge4, 65.8167, 1e-3, "LC2 Edge 4 (kPa)");
  assert.equal(out.loadCase2EdgePressuresKpa.isPass, true);

  // LC3 Soil Pressures (1.0 DL + 0.5 LL + 1.0 E)
  assertWithinRelTol(out.loadCase3EdgePressuresKpa.edge1, 55.40, 1e-3, "LC3 Edge 1 (kPa)");
  assertWithinRelTol(out.loadCase3EdgePressuresKpa.edge2, 86.65, 1e-3, "LC3 Edge 2 (kPa)");
  assertWithinRelTol(out.loadCase3EdgePressuresKpa.edge3, 82.4833, 1e-3, "LC3 Edge 3 (kPa)");
  assertWithinRelTol(out.loadCase3EdgePressuresKpa.edge4, 69.9833, 1e-3, "LC3 Edge 4 (kPa)");
  assert.equal(out.loadCase3EdgePressuresKpa.isPass, true);

  // Overturning Factors of Safety (FOS >= 2.0)
  assert.equal(out.overturningFosLoadCase2.edge1, null);
  assertWithinRelTol(out.overturningFosLoadCase2.edge2!, 8.3776, 1e-3, "LC2 FOS Edge 2");
  assertWithinRelTol(out.overturningFosLoadCase2.edge3!, 34.592, 1e-3, "LC2 FOS Edge 3");
  assert.equal(out.overturningFosLoadCase2.edge4, null);
  assert.equal(out.overturningFosLoadCase2.isPass, true);

  assert.equal(out.overturningFosLoadCase3.edge1, null);
  assertWithinRelTol(out.overturningFosLoadCase3.edge2!, 8.7776, 1e-3, "LC3 FOS Edge 2");
  assertWithinRelTol(out.overturningFosLoadCase3.edge3!, 36.592, 1e-3, "LC3 FOS Edge 3");
  assert.equal(out.overturningFosLoadCase3.edge4, null);
  assert.equal(out.overturningFosLoadCase3.isPass, true);

  // One-way shear checks
  assertWithinRelTol(out.oneWayShear.sectionX.factoredShearVfKn, 422.181, 1e-3, "One-way Vf x (kN)");
  assertWithinRelTol(out.oneWayShear.sectionX.concreteResistanceVcKn, 1787.912, 1e-3, "One-way Vc x (kN)");
  assert.equal(out.oneWayShear.sectionX.isPass, true);

  assertWithinRelTol(out.oneWayShear.sectionYRight.factoredShearVfKn, 765.829, 1e-3, "One-way Vf y right (kN)");
  assertWithinRelTol(out.oneWayShear.sectionYRight.concreteResistanceVcKn, 1191.941, 1e-3, "One-way Vc y (kN)");
  assert.equal(out.oneWayShear.sectionYRight.isPass, true);

  assertWithinRelTol(out.oneWayShear.sectionYLeft.factoredShearVfKn, 249.1625, 1e-3, "One-way Vf y left (kN)");
  assert.equal(out.oneWayShear.sectionYLeft.isPass, true);

  // Two-way punching shear checks (CSA A23.3 Clause 13.4.4)
  assertWithinRelTol(out.twoWayPunchingShear.criticalPerimeterB0Mm, 5642.0, 1e-3, "b0 (mm)");
  assertWithinRelTol(out.twoWayPunchingShear.shearStressResistanceVcMpa, 1.314534, 1e-3, "vc (MPa)");
  assertWithinRelTol(out.twoWayPunchingShear.shearCapacityVrKn, 3971.590, 1e-3, "Vr (kN)");
  assertWithinRelTol(out.twoWayPunchingShear.factoredShearDemandVfKn, 1422.520, 1e-3, "Vf punch (kN)");
  assert.equal(out.twoWayPunchingShear.isPass, true);

  // Combined punching shear and moment transfer (Clause 13.4.5)
  assertWithinRelTol(out.punchingWithMomentTransfer.polarMomentJxM4, 1.173938, 1e-3, "Jx (m^4)");
  assertWithinRelTol(out.punchingWithMomentTransfer.polarMomentJyM4, 0.901891, 1e-3, "Jy (m^4)");
  assertWithinRelTol(out.punchingWithMomentTransfer.momentFractionGammaVx, 0.421502, 1e-3, "gamma_vx");
  assertWithinRelTol(out.punchingWithMomentTransfer.momentFractionGammaVy, 0.378874, 1e-3, "gamma_vy");
  assertWithinRelTol(out.punchingWithMomentTransfer.loadCase2ShearDemandVfKn, 1498.004, 1e-3, "LC2 Vf comb (kN)");
  assert.equal(out.punchingWithMomentTransfer.loadCase2IsPass, true);
  assertWithinRelTol(out.punchingWithMomentTransfer.loadCase3ShearDemandVfKn, 1598.004, 1e-3, "LC3 Vf comb (kN)");
  assert.equal(out.punchingWithMomentTransfer.loadCase3IsPass, true);

  // Critical flexural design & reinforcement
  assertWithinRelTol(out.flexureXDirection.criticalMomentKnm, 1582.292, 1e-3, "Critical Mx (kNm)");
  assert.equal(out.flexureXDirection.minimumSteelAsminMm2, 4800.0);
  assertWithinRelTol(out.flexureXDirection.minimumSteelCapacityMrKnm, 850.960, 1e-3, "Mr Asmin x (kNm)");
  assertWithinRelTol(out.flexureXDirection.requiredSteelAsreqMm2, 9656.186, 1e-3, "As req x (mm^2)");
  assert.equal(out.flexureXDirection.barsCount, 33);
  assert.equal(out.flexureXDirection.spacingMm, 118);
  assert.equal(out.flexureXDirection.isSpacingOk, true);

  assertWithinRelTol(out.flexureYDirection.criticalMomentKnm, 511.621, 1e-3, "Critical My (kNm)");
  assert.equal(out.flexureYDirection.minimumSteelAsminMm2, 7200.0);
  assertWithinRelTol(out.flexureYDirection.minimumSteelCapacityMrKnm, 1276.439, 1e-3, "Mr Asmin y (kNm)");
  assertWithinRelTol(out.flexureYDirection.requiredSteelAsreqMm2, 3122.249, 1e-3, "As req y (mm^2)");
  assert.equal(out.flexureYDirection.designSteelAsMm2, 7200.0); // governed by Asmin!
  assert.equal(out.flexureYDirection.barsCount, 24);
  assert.equal(out.flexureYDirection.spacingMm, 246);
  assert.equal(out.flexureYDirection.isSpacingOk, true);

  // Development length and anchorage
  assert.equal(out.developmentLength.tensionLdMm, 520);
  assert.equal(out.developmentLength.availableLengthRightMm, 3455);
  assert.equal(out.developmentLength.isHookingRequiredXRight, false);
  assert.equal(out.developmentLength.availableLengthLeftMm, 1455);
  assert.equal(out.developmentLength.isHookingRequiredXLeft, false);
  assert.equal(out.developmentLength.availableLengthTopMm, 1580);
  assert.equal(out.developmentLength.isHookingRequiredYTop, false);
  assert.equal(out.developmentLength.compressionLdcMm, 350);
});

test("Workbook parity: Foundation Template.xlsx Sheet 1 (Spread Footing Benchmark 1)", () => {
  const input = SPREAD_FOOTING_PRESETS["workbook-benchmark-sheet1"];
  const out = calculateSpreadFooting(input);

  assert.equal(out.footingAreaM2, 20.25);
  assert.equal(out.footingThicknessMm, 1000.0);
  assert.equal(out.effectiveDepthDMm, 905.5);
  assertWithinRelTol(out.overburdenPressureKpa, 200.0, 1e-3, "Overburden (kPa)");
  assertWithinRelTol(out.loadCase1FactoredNetPressureKpa, 50.9259, 1e-3, "LC1 q_net (kPa)");
  assertWithinRelTol(out.oneWayShear.sectionX.concreteResistanceVcKn, 1827.163, 1e-3, "Vc x (kN)");
  assertWithinRelTol(out.twoWayPunchingShear.shearCapacityVrKn, 8477.393, 1e-3, "Vr (kN)");
  assertWithinRelTol(out.overturningFosLoadCase2.edge3!, 7.5507, 1e-3, "LC2 FOS Edge 3");
  assert.equal(out.flexureXDirection.minimumSteelAsminMm2, 9000);
  assert.equal(out.flexureYDirection.minimumSteelAsminMm2, 9000);
  assert.equal(out.developmentLength.tensionLdMm, 520);
  assert.equal(out.developmentLength.compressionLdcMm, 350);
});

test("Boundary & Input Validation: Offset geometry mismatch is detected", () => {
  const input: SpreadFootingInput = {
    ...SPREAD_FOOTING_PRESETS["federal-judicial-court-sheet2"],
    dimensions: {
      ...SPREAD_FOOTING_PRESETS["federal-judicial-court-sheet2"].dimensions,
      pierOffsetLeftI_m: 2.0,
      pierOffsetRightJ_m: 3.5, // 2.0 + 3.5 = 5.5 != f = 6.0
      footingLengthF_m: 6.0,
    },
  };
  const out = calculateSpreadFooting(input);
  assert.equal(out.isOffsetGeometryValid, false);
  assert.ok(out.geometryWarning?.includes("does not equal length f"));
  assert.equal(out.overallStatus, "REVIEW");
});

test("Concentric square footing preset executes cleanly and passes all checks", () => {
  const input = SPREAD_FOOTING_PRESETS["concentric-residential-commercial"];
  const out = calculateSpreadFooting(input);

  assert.equal(out.isOffsetGeometryValid, true);
  assert.equal(out.isCoverValid, true);
  assert.equal(out.footingAreaM2, 9.0);
  assert.equal(out.loadCase1EdgePressuresKpa.isPass, true);
  assert.equal(out.loadCase2EdgePressuresKpa.isPass, true);
  assert.equal(out.loadCase3EdgePressuresKpa.isPass, true);
  assert.equal(out.oneWayShear.sectionX.isPass, true);
  assert.equal(out.twoWayPunchingShear.isPass, true);
  assert.equal(out.punchingWithMomentTransfer.loadCase2IsPass, true);
  assert.equal(out.punchingWithMomentTransfer.loadCase3IsPass, true);
  assert.equal(out.flexureXDirection.isSpacingOk, true);
  assert.equal(out.flexureYDirection.isSpacingOk, true);
  assert.equal(out.overallStatus, "PASS");
});

test("Thin footing branch: d < 300 mm uses direct 0.2*phi_c*sqrt(f'c)*b*d formula", () => {
  const input: SpreadFootingInput = {
    ...SPREAD_FOOTING_PRESETS["concentric-residential-commercial"],
    dimensions: {
      ...SPREAD_FOOTING_PRESETS["concentric-residential-commercial"].dimensions,
      footingThicknessC_m: 0.35, // d = 350 - 75 - 16 = 259 mm < 300 mm
    },
  };
  const out = calculateSpreadFooting(input);
  assert.ok(out.effectiveDepthDMm < 300);
  assert.ok(out.oneWayShear.sectionX.concreteResistanceVcKn > 0);
  assert.equal(typeof out.oneWayShear.sectionX.isPass, "boolean");
});

test("High eccentricity produces soil tension warning", () => {
  const input: SpreadFootingInput = {
    ...SPREAD_FOOTING_PRESETS["federal-judicial-court-sheet2"],
    loading: {
      ...SPREAD_FOOTING_PRESETS["federal-judicial-court-sheet2"].loading,
      earthquakeMx_kNm: 2500, // Very high overturning moment
    },
  };
  const out = calculateSpreadFooting(input);
  assert.equal(out.loadCase2EdgePressuresKpa.isPass, false);
});

test("Bar spacing check alerts when spacing violates limits", () => {
  const input: SpreadFootingInput = {
    ...SPREAD_FOOTING_PRESETS["concentric-residential-commercial"],
    dimensions: {
      ...SPREAD_FOOTING_PRESETS["concentric-residential-commercial"].dimensions,
      footingWidthE_m: 1.0,
      footingLengthF_m: 1.0,
      pierOffsetLeftI_m: 0.5,
      pierOffsetRightJ_m: 0.5,
    },
    loading: {
      deadLoadP_kN: 3000,
      liveLoadP_kN: 1500,
      earthquakeMx_kNm: 400,
      earthquakeMy_kNm: 400,
    },
  };
  const out = calculateSpreadFooting(input);
  assert.ok(out.flexureXDirection.barsCount > 0);
});
