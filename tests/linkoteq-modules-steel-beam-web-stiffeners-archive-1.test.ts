import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateContactBearing,
  calculateSteelBeamWebStiffeners,
  calculateStiffenerColumn,
  calculateStiffenerGeometry,
  calculateWebCrippling,
  CISC_BEAM_CATALOG,
  STIFFENER_BENCHMARK_PRESETS,
  validateStiffenerInputs,
  type SteelBeamWebStiffenerInput,
} from "../lib/linkoteq-modules/steel-beam-web-stiffeners-archive-1.ts";

test("workbook benchmark exact analytical parity: W610x195 Intermediate Stiffener", () => {
  const input = STIFFENER_BENCHMARK_PRESETS["workbook-benchmark-intermediate"];
  const out = calculateSteelBeamWebStiffeners(input);

  // Unstiffened web crippling capacity: Bri = 1483.328 kN
  assert.ok(
    Math.abs(out.webCrippling.yieldResistanceKn - 1483.328) < 1e-3,
    `Bri yield mismatch: ${out.webCrippling.yieldResistanceKn} vs 1483.328`,
  );
  assert.ok(
    Math.abs(out.webCrippling.bucklingResistanceKn - 2301.6986) < 1e-2,
    `Bri buckling mismatch: ${out.webCrippling.bucklingResistanceKn} vs 2301.6986`,
  );
  assert.ok(
    Math.abs(out.webCrippling.webCripplingResistanceBrKn - 1483.328) < 1e-3,
    `Bri governing mismatch: ${out.webCrippling.webCripplingResistanceBrKn} vs 1483.328`,
  );
  assert.equal(out.webCrippling.governingLimitState, "Web Yielding");

  // Geometry: b_stiff = 155.8 mm, t_min = 14.5738 mm
  assert.ok(
    Math.abs(out.stiffenerGeometry.projectingWidthBStiffMm - 155.8) < 1e-3,
    `b_stiff mismatch: ${out.stiffenerGeometry.projectingWidthBStiffMm} vs 155.8`,
  );
  assert.ok(
    Math.abs(out.stiffenerGeometry.minThicknessForSlendernessTminMm - 14.5737555) < 1e-4,
    `t_min mismatch: ${out.stiffenerGeometry.minThicknessForSlendernessTminMm} vs 14.5737555`,
  );
  assert.equal(out.stiffenerGeometry.stiffenerPlateSlender, true); // 10 mm < 14.57 mm

  // Column section: y = 100 mm, A = 4656 mm²
  assert.equal(out.column.effectiveWebWidthYMm, 100.0);
  assert.equal(out.column.totalColumnAreaAMm2, 4656.0);

  // Moments of inertia: Ix = 29165544.48 mm⁴, Iy = 1309300 mm⁴
  assert.ok(
    Math.abs(out.column.momentOfInertiaIxMm4 - 29165544.48) < 1.0,
    `Ix mismatch: ${out.column.momentOfInertiaIxMm4} vs 29165544.48`,
  );
  assert.ok(
    Math.abs(out.column.momentOfInertiaIyMm4 - 1309300.0) < 1.0,
    `Iy mismatch: ${out.column.momentOfInertiaIyMm4} vs 1309300`,
  );
  assert.equal(out.column.governingAxis, "y-y (in-plane / transverse axis)");

  // Radius of gyration: r_min = 16.769229 mm
  assert.ok(
    Math.abs(out.column.radiusOfGyrationRminMm - 16.769229) < 1e-4,
    `r_min mismatch: ${out.column.radiusOfGyrationRminMm} vs 16.769229`,
  );

  // Euler stress: Fe = 1689.4431 MPa
  assert.ok(
    Math.abs(out.column.eulerBucklingStressFeMpa - 1689.4431) < 1e-2,
    `Fe mismatch: ${out.column.eulerBucklingStressFeMpa} vs 1689.4431`,
  );

  // Non-dimensional slenderness: lambda = 0.455158
  assert.ok(
    Math.abs(out.column.slendernessParameterLambda - 0.455158) < 1e-4,
    `lambda mismatch: ${out.column.slendernessParameterLambda} vs 0.455158`,
  );

  // Compressive resistance: Cr = 1346.5316 kN
  assert.ok(
    Math.abs(out.column.compressiveResistanceCrKn - 1346.5316) < 1e-2,
    `Cr mismatch: ${out.column.compressiveResistanceCrKn} vs 1346.5316`,
  );

  // Demand: Rf = 1200 kN <= Cr = 1346.5 kN
  assert.equal(out.column.columnCapacityPassed, true);
  assert.ok(Math.abs(out.column.columnUtilizationRatio - 1200.0 / 1346.5316) < 1e-3);
});

test("workbook benchmark exact analytical parity: W610x195 End Stiffener", () => {
  const input = STIFFENER_BENCHMARK_PRESETS["workbook-benchmark-end"];
  const out = calculateSteelBeamWebStiffeners(input);

  // Unstiffened web crippling capacity: Bre = 798.798 kN
  assert.ok(
    Math.abs(out.webCrippling.yieldResistanceKn - 798.798) < 1e-3,
    `Bre yield mismatch: ${out.webCrippling.yieldResistanceKn} vs 798.798`,
  );
  assert.ok(
    Math.abs(out.webCrippling.bucklingResistanceKn - 892.9003) < 1e-2,
    `Bre buckling mismatch: ${out.webCrippling.bucklingResistanceKn} vs 892.9003`,
  );
  assert.ok(
    Math.abs(out.webCrippling.webCripplingResistanceBrKn - 798.798) < 1e-3,
    `Bre governing mismatch: ${out.webCrippling.webCripplingResistanceBrKn} vs 798.798`,
  );
  assert.equal(out.webCrippling.stiffenerRequired, true); // Rf = 1800 > 798.8

  // Geometry: b_stiff = 155.8 mm, t = 20 mm >= t_min = 14.57 mm (compact)
  assert.equal(out.stiffenerGeometry.stiffenerPlateSlender, false);
  assert.equal(out.stiffenerGeometry.stiffenerPlatePassed, true);

  // Column section: y = 100 mm, A = 7772 mm²
  assert.equal(out.column.effectiveWebWidthYMm, 100.0);
  assert.equal(out.column.totalColumnAreaAMm2, 7772.0);

  // Moments of inertia: Ix = 3466831.978 mm⁴, Iy = 58300653.43 mm⁴
  assert.ok(
    Math.abs(out.column.momentOfInertiaIxMm4 - 3466831.978) < 1.0,
    `Ix mismatch: ${out.column.momentOfInertiaIxMm4} vs 3466831.978`,
  );
  assert.ok(
    Math.abs(out.column.momentOfInertiaIyMm4 - 58300653.43) < 1.0,
    `Iy mismatch: ${out.column.momentOfInertiaIyMm4} vs 58300653.43`,
  );
  assert.equal(out.column.governingAxis, "x-x (out-of-plane / beam axis)");

  // Radius of gyration: r_min = 21.120296 mm
  assert.ok(
    Math.abs(out.column.radiusOfGyrationRminMm - 21.120296) < 1e-4,
    `r_min mismatch: ${out.column.radiusOfGyrationRminMm} vs 21.120296`,
  );

  // Euler stress: Fe = 2679.8925 MPa
  assert.ok(
    Math.abs(out.column.eulerBucklingStressFeMpa - 2679.8925) < 1e-2,
    `Fe mismatch: ${out.column.eulerBucklingStressFeMpa} vs 2679.8925`,
  );

  // Non-dimensional slenderness: lambda = 0.361389
  assert.ok(
    Math.abs(out.column.slendernessParameterLambda - 0.361389) < 1e-4,
    `lambda mismatch: ${out.column.slendernessParameterLambda} vs 0.361389`,
  );

  // Compressive resistance: Cr = 2335.1825 kN
  assert.ok(
    Math.abs(out.column.compressiveResistanceCrKn - 2335.1825) < 1e-2,
    `Cr mismatch: ${out.column.compressiveResistanceCrKn} vs 2335.1825`,
  );

  // Demand: Rf = 1800 kN <= Cr = 2335.2 kN
  assert.equal(out.column.columnCapacityPassed, true);
  assert.equal(out.overallPassed, true);
});

test("stiffener width-to-thickness ratio limits per CSA S16:19 Cl 14.4.2", () => {
  const base = STIFFENER_BENCHMARK_PRESETS["workbook-benchmark-intermediate"];

  // Slender plate: t = 10 mm < t_min = 14.57 mm
  const slenderRes = calculateStiffenerGeometry({ ...base, stiffenerThicknessTMm: 10.0 });
  assert.equal(slenderRes.stiffenerPlateSlender, true);
  assert.equal(slenderRes.stiffenerPlatePassed, false);

  // Compact plate: t = 16 mm > t_min = 14.57 mm
  const compactRes = calculateStiffenerGeometry({ ...base, stiffenerThicknessTMm: 16.0 });
  assert.equal(compactRes.stiffenerPlateSlender, false);
  assert.equal(compactRes.stiffenerPlatePassed, true);

  // Boundary condition: t = t_min
  const exactRes = calculateStiffenerGeometry({
    ...base,
    stiffenerThicknessTMm: slenderRes.minThicknessForSlendernessTminMm,
  });
  assert.equal(exactRes.stiffenerPlateSlender, false);
  assert.equal(exactRes.stiffenerPlatePassed, true);
});

test("web crippling demand threshold governs stiffener requirement", () => {
  const base = STIFFENER_BENCHMARK_PRESETS["workbook-benchmark-intermediate"];

  // Reaction below Br (Rf = 800 kN < Bri = 1483.3 kN)
  const lowDemand = calculateWebCrippling({ ...base, factoredReactionRfKn: 800.0 });
  assert.equal(lowDemand.stiffenerRequired, false);
  assert.ok(lowDemand.cripplingUtilizationRatio < 1.0);

  // Reaction above Br (Rf = 1600 kN > Bri = 1483.3 kN)
  const highDemand = calculateWebCrippling({ ...base, factoredReactionRfKn: 1600.0 });
  assert.equal(highDemand.stiffenerRequired, true);
  assert.ok(highDemand.cripplingUtilizationRatio > 1.0);
});

test("flange rotation restraint factor k = 0.75 increases column capacity", () => {
  const base = STIFFENER_BENCHMARK_PRESETS["workbook-benchmark-intermediate"];
  const outStandard = calculateSteelBeamWebStiffeners({ ...base, effectiveLengthFactorK: 1.0 });
  const outRestrained = calculateSteelBeamWebStiffeners({ ...base, effectiveLengthFactorK: 0.75 });

  assert.ok(
    outRestrained.column.eulerBucklingStressFeMpa > outStandard.column.eulerBucklingStressFeMpa,
    "Restrained k=0.75 must increase Euler stress",
  );
  assert.ok(
    outRestrained.column.compressiveResistanceCrKn > outStandard.column.compressiveResistanceCrKn,
    "Restrained k=0.75 must increase compressive resistance Cr",
  );
});

test("contact bearing resistance on flange evaluated per CSA S16 Cl 14.4.1", () => {
  const base = STIFFENER_BENCHMARK_PRESETS["workbook-benchmark-intermediate"];
  const geom = calculateStiffenerGeometry(base);
  const contact = calculateContactBearing(base, geom);

  // 2 plates * (155.8 - 20) * 10 = 2716 mm²
  assert.equal(contact.contactAreaMm2, 2716.0);
  // Br_contact = 0.80 * 2716 * 350 * 0.001 = 760.48 kN
  assert.ok(Math.abs(contact.bearingResistanceBrContactKn - 760.48) < 1e-2);
  // Rf = 1200 kN > 760.48 kN -> weld sizing required to transmit surplus load
  assert.equal(contact.contactPassed, false);
});

test("deep girder preset W1000x222 maintains physical stability and monotonic scaling", () => {
  const input = STIFFENER_BENCHMARK_PRESETS["deep-girder-w1000x222"];
  const out = calculateSteelBeamWebStiffeners(input);

  assert.equal(out.webCrippling.location, "INTERMEDIATE");
  assert.ok(out.stiffenerGeometry.clearWebDepthHMm > 900);
  assert.ok(out.column.compressiveResistanceCrKn > 1000);
  assert.equal(out.overallPassed, true);
});

test("CISC beam catalog contains standard W-shapes with valid dimensions", () => {
  const keys = Object.keys(CISC_BEAM_CATALOG) as (keyof typeof CISC_BEAM_CATALOG)[];
  assert.ok(keys.length >= 12, "Catalog should contain at least 12 standard CISC sections");

  for (const key of keys) {
    const sec = CISC_BEAM_CATALOG[key];
    assert.equal(sec.designation, key);
    assert.ok(sec.depthDMm > 0);
    assert.ok(sec.flangeWidthBMm > 0);
    assert.ok(sec.flangeThicknessTfMm > 0);
    assert.ok(sec.webThicknessWMm > 0);
    assert.ok(sec.depthDMm > 2 * sec.flangeThicknessTfMm, `Clear depth must be positive for ${key}`);
    assert.ok(sec.flangeWidthBMm > sec.webThicknessWMm, `Flange must exceed web for ${key}`);
  }
});

test("invalid inputs and non-physical geometry trigger boundary validation guards", () => {
  const base = STIFFENER_BENCHMARK_PRESETS["workbook-benchmark-intermediate"];

  // Negative beam depth
  assert.throws(
    () => calculateSteelBeamWebStiffeners({ ...base, depthDMm: -500 }),
    /Invalid stiffener calculation inputs/,
  );

  // Depth less than 2*tf
  assert.throws(
    () => calculateSteelBeamWebStiffeners({ ...base, depthDMm: 40, flangeThicknessTfMm: 25 }),
    /Clear web depth/,
  );

  // Flange width less than web thickness
  assert.throws(
    () => calculateSteelBeamWebStiffeners({ ...base, flangeWidthBMm: 10, webThicknessWMm: 15 }),
    /Flange width b/,
  );

  // Non-positive stiffener thickness
  assert.throws(
    () => calculateSteelBeamWebStiffeners({ ...base, stiffenerThicknessTMm: 0 }),
    /Stiffener thickness t/,
  );
});
