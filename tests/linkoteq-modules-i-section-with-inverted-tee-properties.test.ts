import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateISectionWithInvertedTee,
  getUnitWeldResistance,
  I_SECTION_WITH_INVERTED_TEE_PRESETS,
  type ISectionWithInvertedTeeInput,
} from "../lib/linkoteq-modules/i-section-with-inverted-tee-properties.ts";

function assertWithinRelTol(actual: number, expected: number, relTol = 1e-4, msg = "") {
  const diff = Math.abs(actual - expected);
  const denom = Math.max(Math.abs(expected), 1e-9);
  assert.ok(
    diff / denom <= relTol,
    `${msg} expected ${expected}, got ${actual} (relDiff: ${(diff / denom).toExponential(3)})`,
  );
}

test("Workbook parity: Halcrow Yolles Benchmark 1 (Column C2, W610x125 + WT305x50.5, Vf = 500 kN)", () => {
  const input = I_SECTION_WITH_INVERTED_TEE_PRESETS["workbook-benchmark-1"];
  const out = calculateISectionWithInvertedTee(input);

  // Cross-sectional geometry
  assert.equal(out.totalDepthHMm, 914.0);
  assert.equal(out.totalAreaAMm2, 22380.0);
  assertWithinRelTol(out.nominalWeightKnM, 1.7228124, 1e-5, "Nominal Weight (kN/m)");

  // Centroid (neutral axis) locations
  assertWithinRelTol(out.distToCgFromBotYbMm, 454.425737, 1e-5, "yb from bottom (mm)");
  assertWithinRelTol(out.distToCgFromTopYtMm, 459.574263, 1e-5, "yt from top (mm)");

  // Major axis (X-X) inertia and moduli via parallel axis theorem
  assertWithinRelTol(out.iBeamIxAboutCombinedCg1E6Mm4, 1360.002361, 1e-5, "Ix1 about C.G.");
  assertWithinRelTol(out.teeIxAboutCombinedCg1E6Mm4, 977.344683, 1e-5, "Ix2 about C.G.");
  assertWithinRelTol(out.totalMomentOfInertiaIx1E6Mm4, 2337.347044, 1e-5, "Total Ix");
  assertWithinRelTol(out.sectionModulusTopSxt1E3Mm3, 5085.896304, 1e-5, "Sxt (10^3 mm^3)");
  assertWithinRelTol(out.sectionModulusBotSxb1E3Mm3, 5143.518187, 1e-5, "Sxb (10^3 mm^3)");
  assertWithinRelTol(out.governingSectionModulusSx1E3Mm3, 5085.896304, 1e-5, "Gov Sx");
  assertWithinRelTol(out.radiusOfGyrationRxMm, 323.170388, 1e-5, "rx (mm)");

  // Minor axis (Y-Y) inertia and moduli
  assert.equal(out.totalMomentOfInertiaIy1E6Mm4, 54.0);
  assertWithinRelTol(out.sectionModulusSy1_1E3Mm3, 471.615721, 1e-5, "Sy1 (10^3 mm^3)");
  assertWithinRelTol(out.sectionModulusSy2_1E3Mm3, 473.684211, 1e-5, "Sy2 (10^3 mm^3)");
  assertWithinRelTol(out.radiusOfGyrationRyMm, 49.120959, 1e-5, "ry (mm)");

  // Factored Moment Capacities (CAN/CSA S16)
  assertWithinRelTol(out.factoredMomentCapacityTopMrxKnm, 1602.057336, 1e-5, "Mrxt (kN*m)");
  assertWithinRelTol(out.factoredMomentCapacityBotMrxKnm, 1620.208229, 1e-5, "Mrxb (kN*m)");
  assertWithinRelTol(out.governingFactoredMomentCapacityMrxKnm, 1602.057336, 1e-5, "Gov Mrx");

  // Interface shear flow & weld connection
  assertWithinRelTol(out.yBarToTeeCentroidMm, 376.825737, 1e-5, "y_bar (mm)");
  assertWithinRelTol(out.firstMomentOfAreaQMm3, 2441830.777480, 1e-5, "Q (mm^3)");
  assertWithinRelTol(out.shearFlowQKnMm, 0.522350924, 1e-5, "shear flow q (kN/mm)");
  assert.equal(out.unitWeldResistanceVrKnMm, 0.918);
  assertWithinRelTol(out.endWeldLengthMm, 1111.764706, 1e-5, "End weld length (mm)");
  assert.equal(out.roundedEndWeldLengthMm, 1125.0);
  assertWithinRelTol(out.intermittentWeldLengthAtPitchMm, 85.351458, 1e-5, "Weld length @ 300mm");
  assert.equal(out.roundedWeldLengthAtPitchMm, 100.0);
  assert.equal(out.weldStatus, "PASS");
});

test("Workbook parity: Halcrow Yolles Benchmark 2 (Column C3, Vf = 700 kN)", () => {
  const input = I_SECTION_WITH_INVERTED_TEE_PRESETS["workbook-benchmark-2"];
  const out = calculateISectionWithInvertedTee(input);

  assertWithinRelTol(out.shearFlowQKnMm, 0.731291294, 1e-5, "q for Vf = 700 kN");
  assertWithinRelTol(out.intermittentWeldLengthAtPitchMm, 119.492041, 1e-5, "Weld length @ 300mm");
  assert.equal(out.roundedWeldLengthAtPitchMm, 125.0);
  assert.equal(out.weldStatus, "PASS");
});

test("Workbook parity: Halcrow Yolles Benchmark 3 (Column C4, Vf = 800 kN)", () => {
  const base = I_SECTION_WITH_INVERTED_TEE_PRESETS["workbook-benchmark-1"];
  const out = calculateISectionWithInvertedTee({
    ...base,
    factoredShearForceVfKn: 800.0,
  });

  assertWithinRelTol(out.shearFlowQKnMm, 0.835761479, 1e-5, "q for Vf = 800 kN");
  assertWithinRelTol(out.intermittentWeldLengthAtPitchMm, 136.562333, 1e-5, "Weld length @ 300mm");
  assert.equal(out.roundedWeldLengthAtPitchMm, 150.0);
  assert.equal(out.weldStatus, "PASS");
});

test("Workbook parity: Halcrow Yolles Benchmark 4 (Column C5, Vf = 550 kN)", () => {
  const base = I_SECTION_WITH_INVERTED_TEE_PRESETS["workbook-benchmark-1"];
  const out = calculateISectionWithInvertedTee({
    ...base,
    factoredShearForceVfKn: 550.0,
  });

  assertWithinRelTol(out.shearFlowQKnMm, 0.574586017, 1e-5, "q for Vf = 550 kN");
  assertWithinRelTol(out.intermittentWeldLengthAtPitchMm, 93.886604, 1e-5, "Weld length @ 300mm");
  assert.equal(out.roundedWeldLengthAtPitchMm, 100.0);
  assert.equal(out.weldStatus, "PASS");
});

test("Workbook parity: Halcrow Yolles Benchmark 5 (Column C6, Vf = 1000 kN)", () => {
  const input = I_SECTION_WITH_INVERTED_TEE_PRESETS["workbook-benchmark-5"];
  const out = calculateISectionWithInvertedTee(input);

  assertWithinRelTol(out.shearFlowQKnMm, 1.044701848, 1e-5, "q for Vf = 1000 kN");
  assertWithinRelTol(out.intermittentWeldLengthAtPitchMm, 170.702916, 1e-5, "Weld length @ 300mm");
  assert.equal(out.roundedWeldLengthAtPitchMm, 175.0);
  assert.equal(out.weldStatus, "PASS");
});

test("Workbook parity: Halcrow Yolles Benchmark 6 (Column C7, Vf = 750 kN) & Benchmark 7 (Column C8, Vf = 600 kN)", () => {
  const base = I_SECTION_WITH_INVERTED_TEE_PRESETS["workbook-benchmark-1"];
  const out750 = calculateISectionWithInvertedTee({
    ...base,
    factoredShearForceVfKn: 750.0,
  });
  assertWithinRelTol(out750.shearFlowQKnMm, 0.783526386, 1e-5, "q for Vf = 750 kN");
  assertWithinRelTol(out750.intermittentWeldLengthAtPitchMm, 128.027187, 1e-5, "Weld length @ 300mm");
  assert.equal(out750.roundedWeldLengthAtPitchMm, 150.0);

  const out600 = calculateISectionWithInvertedTee({
    ...base,
    factoredShearForceVfKn: 600.0,
  });
  assertWithinRelTol(out600.shearFlowQKnMm, 0.626821109, 1e-5, "q for Vf = 600 kN");
  assertWithinRelTol(out600.intermittentWeldLengthAtPitchMm, 102.421750, 1e-5, "Weld length @ 300mm");
  assert.equal(out600.roundedWeldLengthAtPitchMm, 125.0);
});

test("CSA weld unit resistance table and formula verification", () => {
  assert.equal(getUnitWeldResistance(5), 0.765);
  assert.equal(getUnitWeldResistance(6), 0.918);
  assert.equal(getUnitWeldResistance(8), 1.224);
  assert.equal(getUnitWeldResistance(10), 1.530);
  assert.equal(getUnitWeldResistance(12), 1.836);
  assert.equal(getUnitWeldResistance(14), 2.142);
  assertWithinRelTol(getUnitWeldResistance(7), 0.153 * 7, 1e-5);
});

test("Zero shear and weld capacity edge cases", () => {
  const base = I_SECTION_WITH_INVERTED_TEE_PRESETS["workbook-benchmark-1"];
  const outZeroVf = calculateISectionWithInvertedTee({
    ...base,
    factoredShearForceVfKn: 0.0,
  });
  assert.equal(outZeroVf.shearFlowQKnMm, 0.0);
  assert.equal(outZeroVf.intermittentWeldLengthAtPitchMm, 0.0);
  assert.equal(outZeroVf.roundedWeldLengthAtPitchMm, 0.0);
  assert.equal(outZeroVf.weldStatus, "PASS");
  // End weld is based on yield development of attached tee and remains non-zero
  assert.equal(outZeroVf.roundedEndWeldLengthMm, 1125.0);

  // Very high shear force exceeding weld pitch
  const outHighVf = calculateISectionWithInvertedTee({
    ...base,
    factoredShearForceVfKn: 2500.0,
  });
  assert.ok(outHighVf.intermittentWeldLengthAtPitchMm > 300);
  assert.equal(outHighVf.weldStatus, "INCREASE SIZE");
});

test("Input boundary guards and validation errors", () => {
  const valid = I_SECTION_WITH_INVERTED_TEE_PRESETS["workbook-benchmark-1"];

  assert.throws(() => calculateISectionWithInvertedTee({ ...valid, iBeamFlangeWidthB1Mm: -10 }), RangeError);
  assert.throws(() => calculateISectionWithInvertedTee({ ...valid, iBeamDepthD1Mm: 0 }), RangeError);
  assert.throws(() => calculateISectionWithInvertedTee({ ...valid, iBeamAreaAs1Mm2: -500 }), RangeError);
  assert.throws(() => calculateISectionWithInvertedTee({ ...valid, iBeamMomentOfInertiaIx1_1E6Mm4: 0 }), RangeError);
  assert.throws(() => calculateISectionWithInvertedTee({ ...valid, teeDepthD2Mm: -200 }), RangeError);
  assert.throws(() => calculateISectionWithInvertedTee({ ...valid, teeCgDistYMm: 350 }), RangeError); // y >= d2
  assert.throws(() => calculateISectionWithInvertedTee({ ...valid, factoredShearForceVfKn: -50 }), RangeError);
  assert.throws(() => calculateISectionWithInvertedTee({ ...valid, filletWeldSizeDMm: 0 }), RangeError);
  assert.throws(() => calculateISectionWithInvertedTee({ ...valid, resistanceFactorPhi: 1.5 }), RangeError);
});
