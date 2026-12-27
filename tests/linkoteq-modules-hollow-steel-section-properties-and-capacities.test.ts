import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateHollowSteelSection,
  calculateShearBucklingCoefficientKv,
  calculateWebShearStressFs,
  classifyHollowSection,
  HOLLOW_STEEL_SECTION_PRESETS,
  type HollowSteelSectionInput,
} from "../lib/linkoteq-modules/hollow-steel-section-properties-and-capacities.ts";

function assertWithinRelTol(actual: number, expected: number, relTol = 1e-4, msg = "") {
  const diff = Math.abs(actual - expected);
  const denom = Math.max(Math.abs(expected), 1e-9);
  assert.ok(
    diff / denom <= relTol,
    `${msg} expected ${expected}, got ${actual} (relDiff: ${(diff / denom).toExponential(3)})`,
  );
}

test("Workbook parity: Halcrow Yolles Benchmark 1 (Column C, HSS 305x203x12.7 mm, Fy = 350 MPa)", () => {
  const input = HOLLOW_STEEL_SECTION_PRESETS["workbook-benchmark-1"];
  const out = calculateHollowSteelSection(input);

  // Geometry
  assertWithinRelTol(out.internalWebHeightHMm, 279.4, 1e-5, "Internal height h");
  assertWithinRelTol(out.internalClearWidthBIntMm, 177.8, 1e-5, "Internal width b_int");
  assertWithinRelTol(out.crossSectionalAreaAMm2, 12258.04, 1e-5, "Area A (mm²)");
  assertWithinRelTol(out.nominalWeightKnM, 0.943624, 1e-5, "Weight Wt (kN/m)");
  assertWithinRelTol(out.yieldCompressionCyKn, 4290.314, 1e-5, "Yield compression Cy (kN)");

  // Classification (Flange b/t = 16.0 <= 420/sqrt(350)=22.45 -> Class 1; Web h/w = 22.0 <= 1100/sqrt(350)=58.80 -> Class 1)
  assert.equal(out.flangeClass, 1);
  assert.equal(out.webClass, 1);
  assert.equal(out.overallSectionClass, 1);

  // Strong axis X-X
  assertWithinRelTol(out.momentOfInertiaIx1E6Mm4, 156.33, 1e-4, "Ix (10⁶ mm⁴)");
  assertWithinRelTol(out.elasticSectionModulusSx1E3Mm3, 1025.78, 1e-4, "Sx (10³ mm³)");
  assertWithinRelTol(out.radiusOfGyrationRxMm, 112.93, 1e-4, "rx (mm)");
  assertWithinRelTol(out.plasticSectionModulusZx1E3Mm3, 1249.51, 1e-4, "Zx (10³ mm³)");

  // Minor axis Y-Y
  assertWithinRelTol(out.momentOfInertiaIy1E6Mm4, 82.2404, 1e-4, "Iy (10⁶ mm⁴)");
  assertWithinRelTol(out.elasticSectionModulusSy1E3Mm3, 809.453, 1e-4, "Sy (10³ mm³)");
  assertWithinRelTol(out.radiusOfGyrationRyMm, 81.9091, 1e-4, "ry (mm)");
  assertWithinRelTol(out.plasticSectionModulusZy1E3Mm3, 938.159, 1e-4, "Zy (10³ mm³)");

  // Torsional properties
  assertWithinRelTol(out.torsionalConstantJ1E3Mm4, 162967, 1e-4, "J (10³ mm⁴)");
  assert.equal(out.warpingConstantCw1E9Mm6, 0.0);

  // Capacities
  assertWithinRelTol(out.plasticMomentCapacityMpKnm, 437.33, 1e-4, "Mp (kN·m)");
  assertWithinRelTol(out.yieldMomentCapacityMyKnm, 359.025, 1e-4, "My (kN·m)");
  assertWithinRelTol(out.elasticBucklingMomentMuKnm, 18053.5, 1e-4, "Mu (kN·m)");
  assertWithinRelTol(out.slendernessParameterLambda, 0.406422, 1e-4, "lambda");
  assertWithinRelTol(out.factoredMomentCapacityMrxKnm, 393.597, 1e-4, "Mrx (kN·m)");
  assertWithinRelTol(out.eulerBucklingLoadCeKn, 25973.8, 1e-4, "Ce (kN)");
  assertWithinRelTol(out.factoredCompressiveResistanceCrKn, 3621.89, 1e-4, "Cr (kN)");

  // Shear resistances
  assertWithinRelTol(out.factoredShearResistanceEndVrKn, 1475.42, 1e-4, "Vr_end (kN)");
  assertWithinRelTol(out.factoredShearResistanceIntVrKn, 1475.42, 1e-4, "Vr_int (kN)");
});

test("Workbook parity: Halcrow Yolles Benchmark 2 (Column D, Box 400x200x15/12 mm, Fy = 300 MPa)", () => {
  const input = HOLLOW_STEEL_SECTION_PRESETS["workbook-benchmark-2"];
  const out = calculateHollowSteelSection(input);

  assert.equal(out.internalWebHeightHMm, 370.0);
  assert.equal(out.internalClearWidthBIntMm, 176.0);
  assert.equal(out.crossSectionalAreaAMm2, 14880.0);
  assertWithinRelTol(out.nominalWeightKnM, 1.14546, 1e-5, "Weight Wt (kN/m)");
  assert.equal(out.yieldCompressionCyKn, 4464.0);

  assert.equal(out.overallSectionClass, 1);

  assertWithinRelTol(out.momentOfInertiaIx1E6Mm4, 323.756, 1e-4, "Ix (10⁶ mm⁴)");
  assertWithinRelTol(out.elasticSectionModulusSx1E3Mm3, 1618.78, 1e-4, "Sx (10³ mm³)");
  assertWithinRelTol(out.radiusOfGyrationRxMm, 147.505, 1e-4, "rx (mm)");
  assertWithinRelTol(out.plasticSectionModulusZx1E3Mm3, 1976.4, 1e-4, "Zx (10³ mm³)");

  assertWithinRelTol(out.momentOfInertiaIy1E6Mm4, 98.5702, 1e-4, "Iy (10⁶ mm⁴)");
  assertWithinRelTol(out.elasticSectionModulusSy1E3Mm3, 985.702, 1e-4, "Sy (10³ mm³)");
  assertWithinRelTol(out.radiusOfGyrationRyMm, 81.3901, 1e-4, "ry (mm)");
  assertWithinRelTol(out.plasticSectionModulusZy1E3Mm3, 1134.72, 1e-4, "Zy (10³ mm³)");

  assertWithinRelTol(out.torsionalConstantJ1E3Mm4, 234839, 1e-4, "J (10³ mm⁴)");
  assertWithinRelTol(out.plasticMomentCapacityMpKnm, 592.92, 1e-4, "Mp (kN·m)");
  assertWithinRelTol(out.yieldMomentCapacityMyKnm, 485.634, 1e-4, "My (kN·m)");
  assertWithinRelTol(out.elasticBucklingMomentMuKnm, 23726.2, 1e-4, "Mu (kN·m)");
  assertWithinRelTol(out.slendernessParameterLambda, 0.378673, 1e-4, "lambda");
  assertWithinRelTol(out.factoredMomentCapacityMrxKnm, 533.628, 1e-4, "Mrx (kN·m)");
  assertWithinRelTol(out.eulerBucklingLoadCeKn, 31131.2, 1e-4, "Ce (kN)");
  assertWithinRelTol(out.factoredCompressiveResistanceCrKn, 3808.93, 1e-4, "Cr (kN)");

  assertWithinRelTol(out.factoredShearResistanceEndVrKn, 1582.42, 1e-4, "Vr_end (kN)");
  assertWithinRelTol(out.factoredShearResistanceIntVrKn, 1582.42, 1e-4, "Vr_int (kN)");
});

test("Workbook parity: Halcrow Yolles Benchmark 4 (Column F, Heavy Box 500x500x50/20 mm, Cf = 200 kN, K = 0.8, n = 2.1)", () => {
  const input = HOLLOW_STEEL_SECTION_PRESETS["workbook-benchmark-4"];
  const out = calculateHollowSteelSection(input);

  assert.equal(out.internalWebHeightHMm, 400.0);
  assert.equal(out.internalClearWidthBIntMm, 460.0);
  assert.equal(out.crossSectionalAreaAMm2, 66000.0);
  assertWithinRelTol(out.nominalWeightKnM, 5.08068, 1e-5, "Weight Wt (kN/m)");
  assert.equal(out.yieldCompressionCyKn, 23100.0);

  assert.equal(out.overallSectionClass, 1);

  assertWithinRelTol(out.momentOfInertiaIx1E6Mm4, 2755.0, 1e-4, "Ix (10⁶ mm⁴)");
  assertWithinRelTol(out.elasticSectionModulusSx1E3Mm3, 11020.0, 1e-4, "Sx (10³ mm³)");
  assertWithinRelTol(out.radiusOfGyrationRxMm, 204.31, 1e-4, "rx (mm)");
  assertWithinRelTol(out.plasticSectionModulusZx1E3Mm3, 12850.0, 1e-4, "Zx (10³ mm³)");

  assertWithinRelTol(out.momentOfInertiaIy1E6Mm4, 1963.8, 1e-4, "Iy (10⁶ mm⁴)");
  assertWithinRelTol(out.elasticSectionModulusSy1E3Mm3, 7855.2, 1e-4, "Sy (10³ mm³)");
  assertWithinRelTol(out.radiusOfGyrationRyMm, 172.495, 1e-4, "ry (mm)");
  assertWithinRelTol(out.plasticSectionModulusZy1E3Mm3, 10090.0, 1e-4, "Zy (10³ mm³)");

  assertWithinRelTol(out.torsionalConstantJ1E3Mm4, 2906920, 1e-4, "J (10³ mm⁴)");
  assertWithinRelTol(out.plasticMomentCapacityMpKnm, 4497.5, 1e-4, "Mp (kN·m)");
  assertWithinRelTol(out.yieldMomentCapacityMyKnm, 3857.0, 1e-4, "My (kN·m)");
  assertWithinRelTol(out.elasticBucklingMomentMuKnm, 931483, 1e-4, "Mu (kN·m)");
  assertWithinRelTol(out.slendernessParameterLambda, 0.0926347, 1e-4, "lambda");
  assertWithinRelTol(out.factoredMomentCapacityMrxKnm, 4047.75, 1e-4, "Mrx (kN·m)");
  assertWithinRelTol(out.eulerBucklingLoadCeKn, 1722840, 1e-4, "Ce (kN)");
  assertWithinRelTol(out.factoredCompressiveResistanceCrKn, 20789.5, 1e-4, "Cr (kN)");

  assertWithinRelTol(out.factoredShearResistanceEndVrKn, 3326.4, 1e-4, "Vr_end (kN)");
  assertWithinRelTol(out.factoredShearResistanceIntVrKn, 3326.4, 1e-4, "Vr_int (kN)");
});

test("Workbook parity: Halcrow Yolles Benchmark 5 (Column G, Box Girder 500x300x20/15 mm, Lu = 5000 mm)", () => {
  const input = HOLLOW_STEEL_SECTION_PRESETS["workbook-benchmark-5"];
  const out = calculateHollowSteelSection(input);

  assert.equal(out.internalWebHeightHMm, 460.0);
  assert.equal(out.internalClearWidthBIntMm, 270.0);
  assert.equal(out.crossSectionalAreaAMm2, 25800.0);
  assertWithinRelTol(out.nominalWeightKnM, 1.98608, 1e-5, "Weight Wt (kN/m)");
  assert.equal(out.yieldCompressionCyKn, 9030.0);

  assert.equal(out.overallSectionClass, 1);

  assertWithinRelTol(out.momentOfInertiaIx1E6Mm4, 934.94, 1e-4, "Ix (10⁶ mm⁴)");
  assertWithinRelTol(out.elasticSectionModulusSx1E3Mm3, 3739.76, 1e-4, "Sx (10³ mm³)");
  assertWithinRelTol(out.radiusOfGyrationRxMm, 190.363, 1e-4, "rx (mm)");
  assertWithinRelTol(out.plasticSectionModulusZx1E3Mm3, 4467.0, 1e-4, "Zx (10³ mm³)");

  assertWithinRelTol(out.momentOfInertiaIy1E6Mm4, 370.485, 1e-4, "Iy (10⁶ mm⁴)");
  assertWithinRelTol(out.elasticSectionModulusSy1E3Mm3, 2469.9, 1e-4, "Sy (10³ mm³)");
  assertWithinRelTol(out.radiusOfGyrationRyMm, 119.833, 1e-4, "ry (mm)");
  assertWithinRelTol(out.plasticSectionModulusZy1E3Mm3, 2866.5, 1e-4, "Zy (10³ mm³)");

  assertWithinRelTol(out.torsionalConstantJ1E3Mm4, 809264, 1e-4, "J (10³ mm⁴)");
  assertWithinRelTol(out.plasticMomentCapacityMpKnm, 1563.45, 1e-4, "Mp (kN·m)");
  assertWithinRelTol(out.yieldMomentCapacityMyKnm, 1308.92, 1e-4, "My (kN·m)");
  assertWithinRelTol(out.elasticBucklingMomentMuKnm, 42694.4, 1e-4, "Mu (kN·m)");
  assertWithinRelTol(out.slendernessParameterLambda, 0.555602, 1e-4, "lambda");
  assertWithinRelTol(out.factoredMomentCapacityMrxKnm, 1407.1, 1e-4, "Mrx (kN·m)");
  assertWithinRelTol(out.eulerBucklingLoadCeKn, 29252.3, 1e-4, "Ce (kN)");
  assertWithinRelTol(out.factoredCompressiveResistanceCrKn, 7062.45, 1e-4, "Cr (kN)");

  assertWithinRelTol(out.factoredShearResistanceEndVrKn, 2869.02, 1e-4, "Vr_end (kN)");
  assertWithinRelTol(out.factoredShearResistanceIntVrKn, 2869.02, 1e-4, "Vr_int (kN)");
});

test("Section classification boundaries: Class 1, 2, 3, and 4 transitions", () => {
  const Fy = 350; // sqrt(350) = 18.7083
  // Flange limits: Class 1 <= 420/18.7083 = 22.45; Class 2 <= 525/18.7083 = 28.06; Class 3 <= 670/18.7083 = 35.81
  const b = 300;
  // t = 15 -> b/t = 20 -> Class 1
  assert.equal(classifyHollowSection(b, 15, 300, 10, Fy, 0, 1000).flangeClass, 1);
  // t = 12 -> b/t = 25 -> Class 2
  assert.equal(classifyHollowSection(b, 12, 300, 10, Fy, 0, 1000).flangeClass, 2);
  // t = 10 -> b/t = 30 -> Class 3
  assert.equal(classifyHollowSection(b, 10, 300, 10, Fy, 0, 1000).flangeClass, 3);
  // t = 6 -> b/t = 50 -> Class 4
  assert.equal(classifyHollowSection(b, 6, 300, 10, Fy, 0, 1000).flangeClass, 4);

  // Web limits with axial compression:
  const h = 400;
  // w = 8 -> h/w = 50 <= 1100/18.708 = 58.80 -> Class 1 (Cf=0)
  assert.equal(classifyHollowSection(200, 20, h, 8, Fy, 0, 1000).webClass, 1);
  // With heavy axial load Cf = 500, Cy = 1000 (ratio = 0.5):
  // Class 1 limit: 58.80 * (1 - 0.39*0.5) = 47.33 -> h/w = 50 > 47.33 -> becomes Class 2!
  assert.equal(classifyHollowSection(200, 20, h, 8, Fy, 500, 1000).webClass, 2);
});

test("Lateral torsional buckling behavior across unsupported lengths", () => {
  const base = HOLLOW_STEEL_SECTION_PRESETS["workbook-benchmark-1"];
  // Lu = 0 -> fully laterally supported
  const zeroLu = calculateHollowSteelSection({ ...base, unsupportedLengthLuMm: 0 });
  assert.equal(zeroLu.elasticBucklingMomentMuKnm, 1e99);
  assert.equal(zeroLu.factoredMomentCapacityMrxKnm, 0.9 * zeroLu.plasticMomentCapacityMpKnm);

  // Large Lu -> reduced Mu
  const longLu = calculateHollowSteelSection({ ...base, unsupportedLengthLuMm: 20000 });
  assert.ok(longLu.elasticBucklingMomentMuKnm < zeroLu.elasticBucklingMomentMuKnm);
});

test("Shear buckling coefficient and stress formulation", () => {
  // Aspect ratio a/h < 1
  const kvLow = calculateShearBucklingCoefficientKv(0.5);
  assert.equal(kvLow, 4.0 + 5.34 / (0.25)); // 4 + 21.36 = 25.36
  assert.equal(kvLow, 25.36);

  // Aspect ratio a/h >= 1
  const kvHigh = calculateShearBucklingCoefficientKv(2.0);
  assert.equal(kvHigh, 5.34 + 4.0 / 4.0); // 5.34 + 1.0 = 6.34
  assert.equal(kvHigh, 6.34);

  // Slender web check (h/w > 83000 / Fy)
  const slender = calculateWebShearStressFs(1000, 3, 500, 350, true);
  // hw = 333.3 > 83000/350 = 237.14 -> slender!
  assert.equal(slender.isSlender, true);
  assert.equal(slender.Fs, 0);
});

test("Input boundary guards and invalid geometry rejection", () => {
  const base = HOLLOW_STEEL_SECTION_PRESETS["workbook-benchmark-1"];

  // Negative/zero dimensions
  assert.throws(() => calculateHollowSteelSection({ ...base, widthBMm: -10 }), /strictly positive/);
  assert.throws(() => calculateHollowSteelSection({ ...base, depthDMm: 0 }), /strictly positive/);
  assert.throws(() => calculateHollowSteelSection({ ...base, flangeThicknessTMm: -5 }), /strictly positive/);
  assert.throws(() => calculateHollowSteelSection({ ...base, webThicknessWMm: 0 }), /strictly positive/);
  assert.throws(() => calculateHollowSteelSection({ ...base, yieldStrengthFyMpa: -350 }), /strictly positive/);

  // d <= 2*t
  assert.throws(() => calculateHollowSteelSection({ ...base, depthDMm: 20, flangeThicknessTMm: 10 }), /exceed twice flange/);

  // b <= 2*w
  assert.throws(() => calculateHollowSteelSection({ ...base, widthBMm: 30, webThicknessWMm: 15 }), /exceed twice web/);
});

test("Combined axial compression and bending utilization and warning checks", () => {
  const base = HOLLOW_STEEL_SECTION_PRESETS["workbook-benchmark-1"];
  // Zero demand
  const zeroDemand = calculateHollowSteelSection(base);
  assert.equal(zeroDemand.axialUtilizationRatio, 0);
  assert.equal(zeroDemand.momentUtilizationRatio, 0);
  assert.equal(zeroDemand.warnings.length, 0);

  // Overload demand
  const overDemand = calculateHollowSteelSection({
    ...base,
    factoredAxialLoadCfKn: 4000,
    factoredMomentMfKnm: 500,
  });
  assert.ok(overDemand.axialUtilizationRatio > 1.0);
  assert.ok(overDemand.momentUtilizationRatio > 1.0);
  assert.ok(overDemand.warnings.some((w) => w.includes("exceeds resistance Cr")));
  assert.ok(overDemand.warnings.some((w) => w.includes("exceeds moment resistance Mrx")));
});

