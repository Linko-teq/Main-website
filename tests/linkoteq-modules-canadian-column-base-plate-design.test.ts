import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateCanadianColumnBasePlateDesign,
  getCanadianYieldStrength,
  interpolateHssBoxCa,
  roundUpToPreferredThickness,
  CANADIAN_BASE_PLATE_PRESETS,
  type CanadianColumnBasePlateInput,
} from "../lib/linkoteq-modules/canadian-column-base-plate-design.ts";

test("Workbook parity: On Cap - CF3 benchmark (W310x129 on 800x800x600 cap)", () => {
  const input = CANADIAN_BASE_PLATE_PRESETS["workbook-benchmark-cap"];
  const res = calculateCanadianColumnBasePlateDesign(input);

  // Eccentricity & fit
  assert.equal(res.eccentricityMm.toFixed(2), "66.67");
  assert.equal(res.eccentricityLimitMm.toFixed(2), "66.67");
  assert.equal(res.isSmallEccentricity, true);
  assert.equal(res.fitsOnPlate, true);
  assert.equal(res.fitsOnSupport, true);

  // Effective dimensions & Cantilever overhangs
  assert.equal(res.deffMm.toFixed(1), "302.1");
  assert.equal(res.beffMm.toFixed(1), "246.4");
  assert.equal(res.cantileverOverhangMMm.toFixed(2), "48.95");
  assert.equal(res.cantileverOverhangNMm.toFixed(2), "76.80");
  assert.equal(res.maxCantileverMm.toFixed(2), "76.80");

  // Areas & Confinement
  assert.equal(res.basePlateAreaA1Mm2, 160000);
  assert.equal(res.effectiveBearingAreaAe1Mm2.toFixed(1), "106666.7");
  assert.equal(res.supportingConcreteAreaA2Mm2, 640000);
  assert.equal(res.confinementFactorK, 2.0);

  // Bearing stress & resistance
  assert.equal(res.concreteBearingResistanceBrMpa.toFixed(1), "30.6");
  assert.equal(res.appliedBearingStressSigmaMpa.toFixed(3), "28.125");
  assert.equal(res.bearingUtilization.toFixed(3), "0.919");
  assert.equal(res.isBearingAdequate, true);

  // Thickness criteria
  assert.equal(res.thicknessCantileverMm.toFixed(2), "35.05");
  assert.equal(res.thicknessFlingMm.toFixed(2), "37.26");
  assert.equal(res.thicknessThorntonMm.toFixed(2), "35.71");
  assert.equal(res.thicknessDeflectionRecommendationMm.toFixed(2), "15.36");
  assert.equal(res.governingFlexureCriterion, "Fling");
  assert.equal(res.governingRequiredThicknessMm.toFixed(2), "37.26");
  assert.equal(res.proposedPlateThicknessMm, 40);
  assert.equal(res.isProposedPlateAdequate, true);
  assert.equal(res.isYieldStrengthReduced, false);
  assert.equal(res.overallStatus, "PASS");
});

test("Workbook parity: On Footing or Slab benchmark (WWF350x212 with two-way punching shear)", () => {
  const input = CANADIAN_BASE_PLATE_PRESETS["workbook-benchmark-footing"];
  const res = calculateCanadianColumnBasePlateDesign(input);

  // Eccentricity
  assert.equal(res.eccentricityMm.toFixed(2), "50.00");
  assert.equal(res.eccentricityLimitMm.toFixed(2), "75.00");
  assert.equal(res.isSmallEccentricity, true);

  // Effective dimensions & Overhangs
  assert.equal(res.deffMm.toFixed(1), "332.5");
  assert.equal(res.beffMm.toFixed(1), "280.0");
  assert.equal(res.cantileverOverhangMMm.toFixed(2), "58.75");
  assert.equal(res.cantileverOverhangNMm.toFixed(2), "85.00");

  // Areas & Confinement
  assert.equal(res.basePlateAreaA1Mm2, 202500);
  assert.equal(res.effectiveBearingAreaAe1Mm2.toFixed(1), "157500.0");
  assert.equal(res.supportingConcreteAreaA2Mm2, 4000000);
  assert.equal(res.confinementFactorK, 2.0);

  // Bearing stress & resistance
  assert.equal(res.concreteBearingResistanceBrMpa.toFixed(1), "30.6");
  assert.equal(res.appliedBearingStressSigmaMpa.toFixed(3), "22.222");
  assert.equal(res.bearingUtilization.toFixed(3), "0.726");
  assert.equal(res.isBearingAdequate, true);

  // Thickness criteria
  assert.equal(res.thicknessCantileverMm.toFixed(2), "31.93");
  assert.equal(res.thicknessFlingMm.toFixed(2), "34.32");
  assert.equal(res.thicknessThorntonMm.toFixed(2), "32.87");
  assert.equal(res.thicknessDeflectionRecommendationMm.toFixed(2), "17.00");
  assert.equal(res.governingFlexureCriterion, "Fling");
  assert.equal(res.governingRequiredThicknessMm.toFixed(2), "34.32");
  assert.equal(res.proposedPlateThicknessMm, 35);
  assert.equal(res.isProposedPlateAdequate, true);

  // Punching shear checks
  assert.ok(res.punchingShear);
  const ps = res.punchingShear;
  assert.equal(ps.effectiveColWidthEMm.toFixed(1), "400.0");
  assert.equal(ps.effectiveColDepthFMm.toFixed(1), "400.0");
  assert.equal(ps.effectiveFootingDepthDcMm.toFixed(1), "700.0");
  assert.equal(ps.critSectionWidthEMm.toFixed(1), "1100.0");
  assert.equal(ps.critSectionDepthFMm.toFixed(1), "1100.0");
  assert.equal(ps.criticalPerimeterBoMm.toFixed(1), "4400.0");
  assert.equal(ps.ratioLongToShortBetaC.toFixed(1), "1.0");

  // Concrete shear resistance vc = min(1.972, 2.749, 1.315) = 1.315 MPa
  assert.equal(ps.concreteShearResistanceVc1Mpa.toFixed(3), "1.972");
  assert.equal(ps.concreteShearResistanceVc2Mpa.toFixed(3), "2.749");
  assert.equal(ps.concreteShearResistanceVc3Mpa.toFixed(3), "1.315");
  assert.equal(ps.concreteShearResistanceVcMpa.toFixed(3), "1.315");

  // Applied shear stresses: v_Cf = 1.136, v_Mf = 0.056, total v = 1.193 MPa
  assert.equal(ps.shearStressFromAxialLoadMpa.toFixed(3), "1.136");
  assert.equal(ps.momentShearFractionGammaV.toFixed(3), "0.400");
  assert.equal(ps.shearStressFromMomentMpa.toFixed(3), "0.056");
  assert.equal(ps.totalAppliedShearStressVMpa.toFixed(3), "1.193");
  assert.equal(ps.punchingUtilization.toFixed(3), "0.907");
  assert.equal(ps.isPunchingAdequate, true);
  assert.equal(ps.isCriticalPerimeterContained, true);
  assert.equal(res.overallStatus, "PASS");
});

test("HSS box section 2-way plate bending inside walls", () => {
  const input = CANADIAN_BASE_PLATE_PRESETS["square-hss-cap"];
  const res = calculateCanadianColumnBasePlateDesign(input);

  // deff & beff for HSS = d - 3*t = 200 - 39 = 161 mm
  assert.equal(res.deffMm.toFixed(1), "161.0");
  assert.equal(res.beffMm.toFixed(1), "161.0");

  // Overhangs m = n = (350 - 161)/2 = 94.5 mm
  assert.equal(res.cantileverOverhangMMm.toFixed(1), "94.5");
  assert.equal(res.cantileverOverhangNMm.toFixed(1), "94.5");

  // Box section thickness computed
  assert.ok(res.thicknessBoxSectionMm !== null);
  assert.ok(res.thicknessBoxSectionMm > 0);
  assert.ok(res.governingRequiredThicknessMm > 0);
  assert.ok(res.proposedPlateThicknessMm >= res.governingRequiredThicknessMm);
});

test("Navier / Timoshenko Ca table interpolation for HSS plates", () => {
  assert.equal(interpolateHssBoxCa(0.0), 0.1);
  assert.equal(interpolateHssBoxCa(1.0), 0.036);
  assert.equal(interpolateHssBoxCa(0.5), 0.095);
  // Midpoint between 0.8 (0.055) and 0.85 (0.050) at 0.825 = 0.0525
  assert.equal(interpolateHssBoxCa(0.825).toFixed(4), "0.0525");
});

test("CSA S16 Table 6-7 yield strength reduction for tp > 65 mm", () => {
  // 300W
  assert.equal(getCanadianYieldStrength("300W", 40), 300.0);
  assert.equal(getCanadianYieldStrength("300W", 65), 300.0);
  assert.equal(getCanadianYieldStrength("300W", 70), 280.0);
  assert.equal(getCanadianYieldStrength("300W", 100), 280.0);

  // 350W
  assert.equal(getCanadianYieldStrength("350W", 50), 350.0);
  assert.equal(getCanadianYieldStrength("350W", 65), 350.0);
  assert.equal(getCanadianYieldStrength("350W", 75), 320.0);

  // High load requiring tp > 65 mm triggers reduction and warning
  const highLoadInput: CanadianColumnBasePlateInput = {
    ...CANADIAN_BASE_PLATE_PRESETS["workbook-benchmark-cap"],
    axialLoadCfKn: 9000,
    appliedMomentMfKnm: 600,
    plateWidthBMm: 600,
    plateLengthDMm: 600,
    capWidthCbMm: 1200,
    capLengthCdMm: 1200,
    capThicknessMm: 900,
    userSpecifiedThicknessTpMm: undefined,
  };
  const res = calculateCanadianColumnBasePlateDesign(highLoadInput);
  assert.ok(res.proposedPlateThicknessMm > 65.0);
  assert.equal(res.isYieldStrengthReduced, true);
  assert.equal(res.yieldStrengthReducedMpa, 280.0);
  assert.ok(res.warnings.some((w) => w.includes("Plate thickness is greater than 65 mm")));
});

test("Confinement factor k strictly bounded between 1.0 and 2.0", () => {
  // Equal size cap: A2 = A1 -> k = 1.0
  const equalSizeInput: CanadianColumnBasePlateInput = {
    ...CANADIAN_BASE_PLATE_PRESETS["workbook-benchmark-cap"],
    capWidthCbMm: 400,
    capLengthCdMm: 400,
  };
  const resEqual = calculateCanadianColumnBasePlateDesign(equalSizeInput);
  assert.equal(resEqual.confinementFactorK, 1.0);

  // Massive footing: A2 >> 4*A1 -> k capped at 2.0
  const largeFootingInput: CanadianColumnBasePlateInput = {
    ...CANADIAN_BASE_PLATE_PRESETS["workbook-benchmark-footing"],
    footingWidthFbMm: 5000,
    footingLengthFdMm: 5000,
  };
  const resLarge = calculateCanadianColumnBasePlateDesign(largeFootingInput);
  assert.equal(resLarge.confinementFactorK, 2.0);
});

test("Eccentricity limit e > D/6 flags required warning", () => {
  const largeMomentInput: CanadianColumnBasePlateInput = {
    ...CANADIAN_BASE_PLATE_PRESETS["workbook-benchmark-cap"],
    axialLoadCfKn: 1000,
    appliedMomentMfKnm: 150, // e = 150 mm > 400/6 = 66.67 mm
  };
  const res = calculateCanadianColumnBasePlateDesign(largeMomentInput);
  assert.equal(res.isSmallEccentricity, false);
  assert.ok(res.warnings.some((w) => w.includes("Eccentricity is too large (e > D/6)")));
  assert.equal(res.overallStatus, "WARNING");
});

test("Geometric boundary checks: section fit on plate and plate fit on support", () => {
  // Section larger than plate
  const sectionTooBig: CanadianColumnBasePlateInput = {
    ...CANADIAN_BASE_PLATE_PRESETS["workbook-benchmark-cap"],
    depthDMm: 450,
    plateLengthDMm: 400,
  };
  const resSection = calculateCanadianColumnBasePlateDesign(sectionTooBig);
  assert.equal(resSection.fitsOnPlate, false);
  assert.ok(resSection.warnings.some((w) => w.includes("Section will not fit on base plate")));

  // Plate larger than cap
  const plateTooBig: CanadianColumnBasePlateInput = {
    ...CANADIAN_BASE_PLATE_PRESETS["workbook-benchmark-cap"],
    plateWidthBMm: 900,
    capWidthCbMm: 800,
  };
  const resPlate = calculateCanadianColumnBasePlateDesign(plateTooBig);
  assert.equal(resPlate.fitsOnSupport, false);
  assert.ok(resPlate.warnings.some((w) => w.includes("Base plate is larger than cap")));
});

test("Input validation rejects invalid geometry or non-finite inputs", () => {
  assert.throws(
    () =>
      calculateCanadianColumnBasePlateDesign({
        ...CANADIAN_BASE_PLATE_PRESETS["workbook-benchmark-cap"],
        depthDMm: -300,
      }),
    /Invalid column section geometry/,
  );

  assert.throws(
    () =>
      calculateCanadianColumnBasePlateDesign({
        ...CANADIAN_BASE_PLATE_PRESETS["workbook-benchmark-cap"],
        plateWidthBMm: 0,
      }),
    /Invalid base plate geometry/,
  );

  assert.throws(
    () =>
      calculateCanadianColumnBasePlateDesign({
        ...CANADIAN_BASE_PLATE_PRESETS["workbook-benchmark-cap"],
        axialLoadCfKn: 0,
      }),
    /Invalid axial load Cf/,
  );

  assert.throws(
    () =>
      calculateCanadianColumnBasePlateDesign({
        ...CANADIAN_BASE_PLATE_PRESETS["workbook-benchmark-cap"],
        appliedMomentMfKnm: -10,
      }),
    /Invalid applied moment Mf/,
  );

  assert.throws(
    () =>
      calculateCanadianColumnBasePlateDesign({
        ...CANADIAN_BASE_PLATE_PRESETS["workbook-benchmark-cap"],
        concreteStrengthFcMpa: NaN,
      }),
    /Invalid concrete strength/,
  );
});
