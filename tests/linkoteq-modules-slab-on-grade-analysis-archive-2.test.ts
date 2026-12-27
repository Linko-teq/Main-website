import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateSlabOnGrade,
  validateSlabOnGradeInput,
  DEFAULT_SLAB_ON_GRADE_INPUT,
  STANDARD_VEHICLE_PRESETS,
  type SlabOnGradeInput,
} from "../lib/linkoteq-modules/slab-on-grade-analysis-archive-2.ts";

function assertWithinRelTol(actual: number, expected: number, tol = 1e-4, msg = "") {
  assert.ok(
    Number.isFinite(actual),
    `${msg}: Expected finite actual value, got ${actual}`
  );
  assert.ok(
    Number.isFinite(expected),
    `${msg}: Expected finite expected value, got ${expected}`
  );
  const diff = Math.abs(actual - expected);
  const scale = Math.max(Math.abs(actual), Math.abs(expected), 1.0);
  assert.ok(
    diff / scale <= tol,
    `${msg}: Actual ${actual} differs from expected ${expected} (rel diff ${diff / scale} > tol ${tol})`
  );
}

test("Benchmark 1: GRDSLAB.xls Base Case (Concentrated post/wheel load P=12,500 lbs, t=8 in., f'c=5,000 psi)", () => {
  const input: SlabOnGradeInput = {
    ...DEFAULT_SLAB_ON_GRADE_INPUT,
    slabThicknessIn: 8.0,
    concreteStrengthPsi: 5000.0,
    concreteUnitWeightPcf: 150.0,
    reinforcingYieldPsi: 60000.0,
    subgradeModulusPci: 100.0,
    factorOfSafetyFlexure: 2.0,
    concentratedLoadLbs: 12500.0,
    contactAreaSqIn: 114.0,
    loadLocation: "interior",
    dowelDiameterIn: 0.75,
    dowelSpacingIn: 12.0,
    jointWidthIn: 0.25,
    jointSpacingFt: 20.0,
    frictionFactor: 1.5,
  };

  const res = calculateSlabOnGrade(input);

  // Geometric & material properties from workbook R28-R34
  assertWithinRelTol(res.effectiveLoadRadiusAIn, 6.0239, 1e-4, "Load radius a (in.)");
  assertWithinRelTol(res.elasticModulusEcPsi, 4286825.75, 1e-4, "Modulus of elasticity Ec (psi)");
  assertWithinRelTol(res.modulusOfRuptureMrPsi, 636.3961, 1e-4, "Modulus of rupture MR (psi)");
  assertWithinRelTol(res.radiusOfStiffnessLrIn, 36.9851, 1e-4, "Radius of relative stiffness Lr (in.)");
  assertWithinRelTol(res.equivalentRadiusBIn, 5.6481, 1e-4, "Equivalent radius b (in.)");

  // Flexural stresses (workbook R35-R37)
  assertWithinRelTol(res.actualFlexuralStressWestergaardPsi, 267.5825, 1e-4, "Westergaard fb1 (psi)");
  assertWithinRelTol(res.actualFlexuralStressYoderPsi, 267.4526, 1e-3, "Yoder fb2 (psi)");
  assertWithinRelTol(res.allowableFlexuralStressPsi, 318.1981, 1e-4, "Fb(allow) (psi)");
  assertWithinRelTol(res.flexuralRatio, 267.5825 / 318.1981, 1e-4, "Flexural ratio");
  assert.equal(res.flexuralVerdict, "PASS");

  // Bearing stress (workbook R40-R41)
  assertWithinRelTol(res.actualBearingStressPsi, 109.6491, 1e-4, "fp(actual) (psi)");
  assertWithinRelTol(res.allowableBearingStressPsi, 2672.8636, 1e-4, "Fp(allow) (psi)");
  assert.equal(res.bearingVerdict, "PASS");

  // Punching shear stress (workbook R44-R46)
  assertWithinRelTol(res.criticalPerimeterBoIn, 42.7083, 1e-4, "bo perimeter (in.)");
  assertWithinRelTol(res.actualPunchingShearPsi, 20.9147, 1e-4, "fv(actual) (psi)");
  assertWithinRelTol(res.allowablePunchingShearPsi, 171.8269, 1e-4, "Fv(allow) (psi)");
  assert.equal(res.punchingShearVerdict, "PASS");

  // Shrinkage & temperature steel (workbook R50-R52)
  assertWithinRelTol(res.slabWeightPsf, 100.0, 1e-4, "Slab weight W (psf)");
  assertWithinRelTol(res.requiredAsSqInPerFt, 0.03333, 1e-3, "Required As (in.^2/ft)");

  // Dowel bar joint load transfer (workbook R76-R85)
  assertWithinRelTol(res.applicableDistanceLeIn, 36.9851, 1e-4, "Applicable distance Le (in.)");
  assertWithinRelTol(res.effectiveDowelsNe, 3.1065, 1e-4, "Effective dowels Ne");
  assertWithinRelTol(res.jointTransferredLoadPtLbs, 6250.0, 1e-4, "Transferred load Pt (lbs)");
  assertWithinRelTol(res.criticalDowelLoadPcLbs, 2011.8836, 1e-4, "Critical dowel load Pc (lbs)");
  assertWithinRelTol(res.dowelInertiaIbIn4, 0.01553156, 1e-4, "Dowel inertia Ib (in.^4)");
  assertWithinRelTol(res.relativeBarStiffnessBetaInInv, 0.888935, 1e-4, "Beta factor (in.^-1)");
  assertWithinRelTol(res.actualDowelBearingPsi, 5299.089, 1e-4, "Actual dowel bearing fd (psi)");
  assertWithinRelTol(res.allowableDowelBearingPsi, 5416.6667, 1e-4, "Allowable dowel bearing Fd (psi)");
  assert.equal(res.dowelBearingVerdict, "PASS");
  assert.equal(res.overallVerdict, "PASS");
});

test("Benchmark 2: GRDSLAB.xls Wall Load Base Case (t=8 in., f'c=4,000 psi, k=100 pci, P_wall=800 lb/ft)", () => {
  const input: SlabOnGradeInput = {
    ...DEFAULT_SLAB_ON_GRADE_INPUT,
    slabThicknessIn: 8.0,
    concreteStrengthPsi: 4000.0,
    subgradeModulusPci: 100.0,
    wallLoadPlf: 800.0,
  };

  const res = calculateSlabOnGrade(input);

  // Section properties & elastic factors (workbook Wall Load R31-R36)
  assertWithinRelTol(res.wallSectionModulusSIn3PerFt, 128.0, 1e-4, "Wall Section modulus S (in.^3/ft)");
  assertWithinRelTol(res.wallMomentOfInertiaIIn4PerFt, 512.0, 1e-4, "Wall Moment of inertia I (in.^4/ft)");
  assertWithinRelTol(res.wallStiffnessFactorLambdaInInv, 0.0200787, 1e-4, "Stiffness factor lambda (in.^-1)");
  assertWithinRelTol(res.hetenyiCoefficientBlx, 0.3224, 1e-4, "Hetenyi coefficient Blx");

  // Allowable wall capacities (workbook Wall Load R40, R44)
  assertWithinRelTol(res.allowableWallLoadCenterPlf, 1040.2951, 1e-4, "Allowable center wall load Pc (lb/ft)");
  assertWithinRelTol(res.allowableWallLoadEdgePlf, 806.6804, 1e-4, "Allowable edge wall load Pe (lb/ft)");

  // Ratios for 800 lb/ft applied load
  assertWithinRelTol(res.wallLoadRatioCenter, 800.0 / 1040.2951, 1e-4, "Center wall ratio");
  assertWithinRelTol(res.wallLoadRatioEdge, 800.0 / 806.6804, 1e-4, "Edge wall ratio");
  assert.equal(res.wallLoadVerdict, "PASS");
});

test("Benchmark 3: GRDSLAB.xls Uniform Load Base Case (t=6 in., f'c=4,000 psi, k=100 pci, w_LL=850 psf)", () => {
  const input: SlabOnGradeInput = {
    ...DEFAULT_SLAB_ON_GRADE_INPUT,
    slabThicknessIn: 6.0,
    concreteStrengthPsi: 4000.0,
    subgradeModulusPci: 100.0,
    factorOfSafetyFlexure: 2.0,
    uniformLiveLoadPsf: 850.0,
  };

  const res = calculateSlabOnGrade(input);

  // Critical aisle width (workbook Unif. Load R8, R9)
  assertWithinRelTol(res.criticalAisleWidthWcrFt, 5.2545, 1e-3, "Critical aisle width Wcr (ft)");

  // Allowable uniform live loads (workbook Unif. Load R10, R11)
  assertWithinRelTol(res.allowableUniformLoadRef1Psf, 946.8401, 1e-4, "Ref 1 allowable wLL (psf)");
  assertWithinRelTol(res.allowableUniformLoadRef2Psf, 857.4785, 1e-4, "Ref 2 allowable wLL (psf)");

  // Required min thicknesses for 850 psf applied load (workbook Unif. Load R22, R26)
  assertWithinRelTol(res.minSlabThicknessRef1In, 4.8354, 1e-3, "Ref 1 min slab thickness t(min) (in.)");
  assertWithinRelTol(res.minSlabThicknessRef2In, 5.8958, 1e-3, "Ref 2 min slab thickness t(min) (in.)");

  assertWithinRelTol(res.uniformLoadRatioRef1, 850.0 / 946.8401, 1e-4, "Ref 1 uniform load ratio");
  assertWithinRelTol(res.uniformLoadRatioRef2, 850.0 / 857.4785, 1e-4, "Ref 2 uniform load ratio");
  assert.equal(res.uniformLoadVerdict, "PASS");
});

test("Benchmark 4: AASHTO H-20 Heavy Highway Truck Presets (16,000 lb wheel, 160 sq. in. contact)", () => {
  const h20Preset = STANDARD_VEHICLE_PRESETS.find((p) => p.id === "H-20")!;
  assert.ok(h20Preset);

  const input: SlabOnGradeInput = {
    ...DEFAULT_SLAB_ON_GRADE_INPUT,
    slabThicknessIn: 9.0,
    concreteStrengthPsi: 4500.0,
    subgradeModulusPci: 150.0,
    concentratedLoadLbs: h20Preset.wheelLoadLbs,
    contactAreaSqIn: h20Preset.contactAreaSqIn,
    loadLocation: "interior",
  };

  const res = calculateSlabOnGrade(input);
  assert.ok(res.actualFlexuralStressPsi > 0);
  assert.ok(res.flexuralRatio < 1.0, "9-inch slab should support H-20 wheel load at interior");
  assert.equal(res.bearingVerdict, "PASS");
  assert.equal(res.punchingShearVerdict, "PASS");
});

test("Benchmark 5: Corner and Free Edge Load Conditions", () => {
  const cornerInput: SlabOnGradeInput = {
    ...DEFAULT_SLAB_ON_GRADE_INPUT,
    loadLocation: "corner",
    concentratedLoadLbs: 10000.0,
    contactAreaSqIn: 100.0,
  };
  const cornerRes = calculateSlabOnGrade(cornerInput);
  assert.ok(cornerRes.actualFlexuralStressPsi > 0);
  // Allowable bearing is 2.1 * MR for corner (half of interior 4.2 * MR)
  assertWithinRelTol(cornerRes.allowableBearingStressPsi, 2.1 * cornerRes.modulusOfRuptureMrPsi, 1e-6);

  const edgeCircInput: SlabOnGradeInput = {
    ...DEFAULT_SLAB_ON_GRADE_INPUT,
    loadLocation: "edge_circular",
    concentratedLoadLbs: 10000.0,
    contactAreaSqIn: 100.0,
  };
  const edgeCircRes = calculateSlabOnGrade(edgeCircInput);
  assert.ok(edgeCircRes.actualFlexuralStressPsi > cornerRes.actualFlexuralStressPsi);

  const edgeSemiInput: SlabOnGradeInput = {
    ...DEFAULT_SLAB_ON_GRADE_INPUT,
    loadLocation: "edge_semicircular",
    concentratedLoadLbs: 10000.0,
    contactAreaSqIn: 100.0,
  };
  const edgeSemiRes = calculateSlabOnGrade(edgeSemiInput);
  assert.ok(edgeSemiRes.actualFlexuralStressPsi > 0);
});

test("Benchmark 6: Dowel Bearing Stress Exceedance with Wide Joint Gap", () => {
  const input: SlabOnGradeInput = {
    ...DEFAULT_SLAB_ON_GRADE_INPUT,
    concentratedLoadLbs: 25000.0,
    dowelDiameterIn: 0.5, // thin 1/2" dowels
    dowelSpacingIn: 24.0, // wide 24" spacing
    jointWidthIn: 1.0,    // 1-inch joint gap
  };

  const res = calculateSlabOnGrade(input);
  assert.equal(res.dowelBearingVerdict, "FAIL");
  assert.ok(res.dowelBearingRatio > 1.0);
  assert.ok(res.warnings.some((w) => w.includes("Dowel bar bearing stress on concrete")));
});

test("Benchmark 7: Slender 4-inch Slab Triggers Minimum Thickness Warning", () => {
  const input: SlabOnGradeInput = {
    ...DEFAULT_SLAB_ON_GRADE_INPUT,
    slabThicknessIn: 4.0,
    concentratedLoadLbs: 3000.0,
    contactAreaSqIn: 50.0,
  };

  const res = calculateSlabOnGrade(input);
  assert.ok(res.warnings.some((w) => w.includes("Slab thickness is under 5.0 inches")));
});

test("Benchmark 8: Strict Input Validation and Boundary Rejection", () => {
  assert.throws(
    () => calculateSlabOnGrade({ ...DEFAULT_SLAB_ON_GRADE_INPUT, slabThicknessIn: 2.0 }),
    /Slab thickness t must be between 3.0 in. and 36.0 in./
  );
  assert.throws(
    () => calculateSlabOnGrade({ ...DEFAULT_SLAB_ON_GRADE_INPUT, concreteStrengthPsi: 1500 }),
    /Concrete compressive strength f'c must be between 2,000 psi and 12,000 psi./
  );
  assert.throws(
    () => calculateSlabOnGrade({ ...DEFAULT_SLAB_ON_GRADE_INPUT, subgradeModulusPci: 10 }),
    /Westergaard subgrade modulus k must be between 20 pci and 1,000 pci./
  );
  assert.throws(
    () => calculateSlabOnGrade({ ...DEFAULT_SLAB_ON_GRADE_INPUT, concentratedLoadLbs: -500 }),
    /Concentrated load P must be non-negative/
  );
  assert.throws(
    () => calculateSlabOnGrade({ ...DEFAULT_SLAB_ON_GRADE_INPUT, contactAreaSqIn: 0 }),
    /Contact area Ac must be between 1.0 in.\^2 and 5,000 in.\^2./
  );
  assert.throws(
    () => calculateSlabOnGrade({ ...DEFAULT_SLAB_ON_GRADE_INPUT, dowelDiameterIn: 0.1 }),
    /Dowel bar diameter db must be between 0.375 in./
  );
  assert.throws(
    () => calculateSlabOnGrade({ ...DEFAULT_SLAB_ON_GRADE_INPUT, jointSpacingFt: 150 }),
    /Joint spacing L must be between 3.0 ft and 100.0 ft./
  );

  const errors = validateSlabOnGradeInput({
    ...DEFAULT_SLAB_ON_GRADE_INPUT,
    factorOfSafetyFlexure: 0.5,
    wallLoadPlf: -100,
    uniformLiveLoadPsf: -200,
  });
  assert.ok(errors.length >= 3);
});
