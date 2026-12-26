import assert from "node:assert/strict";
import test from "node:test";

import {
  calculateSteelISection,
  calculateShearBucklingCoefficientKv,
  calculateWebShearStressFs,
  classifySteelISection,
  STANDARD_STEEL_I_SECTIONS,
} from "../lib/linkoteq-modules/steel-i-section-properties-and-capacities.ts";

const REL_TOL = 2e-4;

function assertClose(actual: number, expected: number, msg: string, tol = REL_TOL) {
  const diff = Math.abs(actual - expected);
  const denom = Math.max(Math.abs(expected), 1e-6);
  assert.ok(
    diff / denom <= tol,
    `${msg}: actual ${actual} differs from expected ${expected} by relative error ${(diff / denom).toExponential(3)} (tolerance ${tol.toExponential(3)})`,
  );
}

test("Benchmark 1: Standard hot-rolled W310x129 section parity against I-SECTION.xls", () => {
  const result = calculateSteelISection({
    designation: "W310x129",
    flangeWidthBMm: 308.0,
    flangeThicknessTMm: 20.6,
    totalDepthDMm: 318.0,
    webThicknessWMm: 13.1,
    yieldStrengthFyMpa: 300.0,
    sectionType: "R",
    unsupportedLengthLuMm: 5000.0,
    factoredAxialLoadCfKn: 0.0,
    factoredMomentMfKnm: 0.0,
    effectiveLengthFactorK: 1.0,
    compressiveResistanceExponentN: 1.34,
    bendingCoefficientOmega2: 1.0,
    endStiffenerSpacingAEndMm: 500.0,
    internalStiffenerSpacingAIntMm: 5000.0,
  });

  // Cross-sectional geometry & mass
  assertClose(result.crossSectionalAreaAMm2, 16315.68, "Area A");
  assertClose(result.nominalWeightKnM, 1.2560, "Nominal weight Wt");
  assert.equal(result.flangeClass, 1, "Flange Class 1");
  assert.equal(result.webClass, 1, "Web Class 1");
  assert.equal(result.overallSectionClass, 1, "Overall Class 1");

  // Major axis X-X properties
  assertClose(result.momentOfInertiaIx1E6Mm4, 304.1892, "Ix");
  assertClose(result.elasticSectionModulusSx1E3Mm3, 1913.1399, "Sx");
  assertClose(result.radiusOfGyrationRxMm, 136.543, "rx");
  assertClose(result.plasticSectionModulusZx1E3Mm3, 2137.8683, "Zx");

  // Minor axis Y-Y properties
  assertClose(result.momentOfInertiaIy1E6Mm4, 100.3674, "Iy");
  assertClose(result.elasticSectionModulusSy1E3Mm3, 651.7362, "Sy");
  assertClose(result.radiusOfGyrationRyMm, 78.4321, "ry");
  assertClose(result.plasticSectionModulusZy1E3Mm3, 988.9746, "Zy");

  // Torsional and warping properties
  assertClose(result.torsionalConstantJ1E3Mm4, 2002.4101, "J");
  assertClose(result.warpingConstantCw1E9Mm6, 2219.2923, "Cw");

  // Flexural capacities
  assertClose(result.plasticMomentMpKnm, 641.3605, "Mp");
  assertClose(result.yieldMomentMyKnm, 573.9420, "My");
  assertClose(result.elasticLtbMomentMuKnm, 1615.7051, "Mu");
  assertClose(result.factoredMomentResistanceMrxKnm, 577.2244, "Mrx");

  // Compression and shear capacities
  assertClose(result.columnSlendernessLambda, 0.7859, "Lambda", 5e-4);
  assertClose(result.factoredCompressiveResistanceCrKn, 3216.2127, "Cr");
  assertClose(result.factoredShearResistanceEndVrKn, 742.3456, "Vr,end");
  assertClose(result.factoredShearResistanceIntVrKn, 742.3456, "Vr,int");
});

test("Benchmark 2: Heavy hot-rolled W840x527 section parity against I-SECTION.xls", () => {
  const result = calculateSteelISection({
    designation: "W840x527",
    flangeWidthBMm: 409.0,
    flangeThicknessTMm: 53.1,
    totalDepthDMm: 903.0,
    webThicknessWMm: 29.5,
    yieldStrengthFyMpa: 300.0,
    sectionType: "R",
    unsupportedLengthLuMm: 8000.0,
    factoredAxialLoadCfKn: 0.0,
    factoredMomentMfKnm: 0.0,
    effectiveLengthFactorK: 1.0,
    compressiveResistanceExponentN: 1.34,
    bendingCoefficientOmega2: 1.0,
    endStiffenerSpacingAEndMm: 800.0,
    internalStiffenerSpacingAIntMm: 1200.0,
  });

  // Cross-sectional geometry & mass
  assertClose(result.crossSectionalAreaAMm2, 66941.4, "Area A");
  assertClose(result.nominalWeightKnM, 5.1531, "Nominal weight Wt");
  assert.equal(result.overallSectionClass, 1, "Overall Class 1");

  // Major axis X-X properties
  assertClose(result.momentOfInertiaIx1E6Mm4, 9097.5745, "Ix");
  assertClose(result.elasticSectionModulusSx1E3Mm3, 20149.6666, "Sx");
  assertClose(result.radiusOfGyrationRxMm, 368.651, "rx");
  assertClose(result.plasticSectionModulusZx1E3Mm3, 23140.3587, "Zx");

  // Minor axis Y-Y properties
  assertClose(result.momentOfInertiaIy1E6Mm4, 607.2033, "Iy");
  assertClose(result.elasticSectionModulusSy1E3Mm3, 2969.2094, "Sy");
  assertClose(result.radiusOfGyrationRyMm, 95.2401, "ry");
  assertClose(result.plasticSectionModulusZy1E3Mm3, 4614.6644, "Zy");

  // Torsional and warping properties
  assertClose(result.torsionalConstantJ1E3Mm4, 47642.5881, "J");
  assertClose(result.warpingConstantCw1E9Mm6, 109650.2946, "Cw");

  // Flexural capacities
  assertClose(result.plasticMomentMpKnm, 6942.1076, "Mp");
  assertClose(result.yieldMomentMyKnm, 6044.9000, "My");
  assertClose(result.elasticLtbMomentMuKnm, 11490.7376, "Mu");
  assertClose(result.factoredMomentResistanceMrxKnm, 5969.6426, "Mrx");

  // Compression and shear capacities
  assertClose(result.columnSlendernessLambda, 1.0355, "Lambda", 5e-4);
  assertClose(result.factoredCompressiveResistanceCrKn, 10396.5326, "Cr");
  assertClose(result.factoredShearResistanceEndVrKn, 4746.9805, "Vr,end");
  assertClose(result.factoredShearResistanceIntVrKn, 4746.9805, "Vr,int");
});

test("Benchmark 3: Lateral-torsional buckling governed beam with Lu = 12000 mm", () => {
  const result = calculateSteelISection({
    designation: "W310x129 (Lu=12m)",
    flangeWidthBMm: 308.0,
    flangeThicknessTMm: 20.6,
    totalDepthDMm: 318.0,
    webThicknessWMm: 13.1,
    yieldStrengthFyMpa: 300.0,
    sectionType: "R",
    unsupportedLengthLuMm: 12000.0,
    endStiffenerSpacingAEndMm: 100.0,
    internalStiffenerSpacingAIntMm: 2000.0,
  });

  assertClose(result.elasticLtbMomentMuKnm, 503.9694, "Mu");
  assertClose(result.columnSlendernessLambda, 1.8862, "Lambda", 5e-4);
  assertClose(result.factoredMomentResistanceMrxKnm, 427.2714, "Mrx");
  assertClose(result.factoredCompressiveResistanceCrKn, 1092.5796, "Cr");
});

test("Benchmark 4: Welded wide-flange girder WWF1200x263 parity against I-SECTION.xls", () => {
  const result = calculateSteelISection({
    designation: "WWF1200x263",
    flangeWidthBMm: 300.0,
    flangeThicknessTMm: 25.0,
    totalDepthDMm: 1200.0,
    webThicknessWMm: 16.0,
    yieldStrengthFyMpa: 350.0,
    sectionType: "G",
    unsupportedLengthLuMm: 10000.0,
    effectiveLengthFactorK: 1.0,
    compressiveResistanceExponentN: 2.24,
    bendingCoefficientOmega2: 1.0,
    endStiffenerSpacingAEndMm: 2000.0,
    internalStiffenerSpacingAIntMm: 2000.0,
  });

  // Cross-sectional geometry & mass
  assertClose(result.crossSectionalAreaAMm2, 33400.0, "Area A");
  assertClose(result.nominalWeightKnM, 2.5711, "Nominal weight Wt");
  assert.equal(result.flangeClass, 1, "Flange Class 1");
  assert.equal(result.webClass, 2, "Web Class 2");
  assert.equal(result.overallSectionClass, 2, "Overall Class 2");

  // Major axis X-X properties
  assertClose(result.momentOfInertiaIx1E6Mm4, 7205.9583, "Ix");
  assertClose(result.elasticSectionModulusSx1E3Mm3, 12009.9306, "Sx");
  assertClose(result.radiusOfGyrationRxMm, 464.486, "rx");
  assertClose(result.plasticSectionModulusZx1E3Mm3, 14102.5, "Zx");

  // Minor axis Y-Y properties
  assertClose(result.momentOfInertiaIy1E6Mm4, 112.8925, "Iy");
  assertClose(result.elasticSectionModulusSy1E3Mm3, 752.6169, "Sy");
  assertClose(result.radiusOfGyrationRyMm, 58.1379, "ry");
  assertClose(result.plasticSectionModulusZy1E3Mm3, 1198.6, "Zy");

  // Torsional and warping properties
  assertClose(result.torsionalConstantJ1E3Mm4, 4695.1333, "J");
  assertClose(result.warpingConstantCw1E9Mm6, 38965.5635, "Cw");

  // Flexural capacities
  assertClose(result.plasticMomentMpKnm, 4935.875, "Mp");
  assertClose(result.yieldMomentMyKnm, 4203.4757, "My");
  assertClose(result.elasticLtbMomentMuKnm, 1587.3267, "Mu");
  assertClose(result.factoredMomentResistanceMrxKnm, 1428.5940, "Mrx");

  // Compression and shear capacities
  assertClose(result.columnSlendernessLambda, 2.2904, "Lambda", 5e-4);
  assertClose(result.factoredCompressiveResistanceCrKn, 1984.0896, "Cr");
  assertClose(result.factoredShearResistanceEndVrKn, 3226.5107, "Vr,end");
  assertClose(result.factoredShearResistanceIntVrKn, 3278.2727, "Vr,int");
});

test("Benchmark 5: Fabricated plate girder Airport Plate Girder parity against I-SECTION.xls", () => {
  const result = calculateSteelISection({
    designation: "Airport Plate Girder",
    flangeWidthBMm: 500.0,
    flangeThicknessTMm: 35.0,
    totalDepthDMm: 1400.0,
    webThicknessWMm: 16.0,
    yieldStrengthFyMpa: 350.0,
    sectionType: "G",
    unsupportedLengthLuMm: 10000.0,
    effectiveLengthFactorK: 1.0,
    compressiveResistanceExponentN: 2.24,
    bendingCoefficientOmega2: 1.0,
    endStiffenerSpacingAEndMm: 2000.0,
    internalStiffenerSpacingAIntMm: 2000.0,
  });

  // Cross-sectional geometry & mass
  assertClose(result.crossSectionalAreaAMm2, 56280.0, "Area A");
  assertClose(result.nominalWeightKnM, 4.3324, "Nominal weight Wt");
  assert.equal(result.flangeClass, 1, "Flange Class 1");
  assert.equal(result.webClass, 2, "Web Class 2");
  assert.equal(result.overallSectionClass, 2, "Overall Class 2");

  // Major axis X-X properties
  assertClose(result.momentOfInertiaIx1E6Mm4, 19443.6410, "Ix");
  assertClose(result.elasticSectionModulusSx1E3Mm3, 27776.63, "Sx");
  assertClose(result.radiusOfGyrationRxMm, 587.7759, "rx");
  assertClose(result.plasticSectionModulusZx1E3Mm3, 30963.1, "Zx");

  // Minor axis Y-Y properties
  assertClose(result.momentOfInertiaIy1E6Mm4, 729.6206, "Iy");
  assertClose(result.elasticSectionModulusSy1E3Mm3, 2918.4826, "Sy");
  assertClose(result.radiusOfGyrationRyMm, 113.8601, "ry");
  assertClose(result.plasticSectionModulusZy1E3Mm3, 4460.12, "Zy");

  // Torsional and warping properties
  assertClose(result.torsionalConstantJ1E3Mm4, 16107.56, "J");
  assertClose(result.warpingConstantCw1E9Mm6, 339861.8542, "Cw");

  // Flexural capacities
  assertClose(result.plasticMomentMpKnm, 10837.085, "Mp");
  assertClose(result.yieldMomentMyKnm, 9721.8205, "My");
  assertClose(result.elasticLtbMomentMuKnm, 10699.5760, "Mu");
  assertClose(result.factoredMomentResistanceMrxKnm, 8035.4336, "Mrx");

  // Compression and shear capacities
  assertClose(result.columnSlendernessLambda, 1.1695, "Lambda", 5e-4);
  assertClose(result.factoredCompressiveResistanceCrKn, 10829.0746, "Cr");
  assertClose(result.factoredShearResistanceEndVrKn, 3332.8494, "Vr,end");
  assertClose(result.factoredShearResistanceIntVrKn, 3590.5332, "Vr,int");
});

test("Continuous lateral support (Lu = 0) yields full plastic or yield moment resistance", () => {
  const resultCl1 = calculateSteelISection({
    flangeWidthBMm: 308.0,
    flangeThicknessTMm: 20.6,
    totalDepthDMm: 318.0,
    webThicknessWMm: 13.1,
    yieldStrengthFyMpa: 300.0,
    unsupportedLengthLuMm: 0,
  });

  assert.equal(resultCl1.overallSectionClass, 1);
  assertClose(resultCl1.factoredMomentResistanceMrxKnm, 0.9 * resultCl1.plasticMomentMpKnm, "Mrx Lu=0 Cl1");

  // Thin-web Class 3 section under Lu = 0 (h/w = 758.8 / 8.0 = 94.85, Class 3 range 90.87..101.56)
  const resultCl3 = calculateSteelISection({
    flangeWidthBMm: 308.0,
    flangeThicknessTMm: 20.6,
    totalDepthDMm: 800.0,
    webThicknessWMm: 8.0,
    yieldStrengthFyMpa: 350.0,
    unsupportedLengthLuMm: 0,
  });
  assert.equal(resultCl3.overallSectionClass, 3);
  assertClose(resultCl3.factoredMomentResistanceMrxKnm, 0.9 * resultCl3.yieldMomentMyKnm, "Mrx Lu=0 Cl3");
});

test("Section classification properly handles axial compression reduction and slender Class 4", () => {
  // Without axial load: h/w = 700 / 7 = 100 <= 1900 / sqrt(350) = 101.55 (Class 3)
  const noAxial = classifySteelISection(200, 15, 700, 7, 350, 0, 1000);
  assert.equal(noAxial.webClass, 3);

  // With high axial load Cf / Cy = 0.5: limit becomes 1900/sqrt(350) * (1 - 0.65*0.5) = 68.55 < 100 -> Class 4
  const highAxial = classifySteelISection(200, 15, 700, 7, 350, 500, 1000);
  assert.equal(highAxial.webClass, 4);
  assert.equal(highAxial.overallClass, 4);

  // Flange Class 4: b / (2*t) = 300 / (2*10) = 15 > 200 / sqrt(350) = 10.69
  const slenderFlange = classifySteelISection(300, 10, 300, 10, 350, 0, 1000);
  assert.equal(slenderFlange.flangeClass, 4);
});

test("Validation throws on non-physical geometry or zero yield strength", () => {
  assert.throws(() => calculateSteelISection({ flangeWidthBMm: -10, flangeThicknessTMm: 10, totalDepthDMm: 200, webThicknessWMm: 8 }));
  assert.throws(() => calculateSteelISection({ flangeWidthBMm: 100, flangeThicknessTMm: 60, totalDepthDMm: 100, webThicknessWMm: 8 }));
  assert.throws(() => calculateSteelISection({ flangeWidthBMm: 100, flangeThicknessTMm: 10, totalDepthDMm: 200, webThicknessWMm: 120 }));
  assert.throws(() => calculateSteelISection({ flangeWidthBMm: 100, flangeThicknessTMm: 10, totalDepthDMm: 200, webThicknessWMm: 8, yieldStrengthFyMpa: 0 }));
});

test("Standard catalog presets verify all 6 catalog configurations execute cleanly", () => {
  assert.equal(STANDARD_STEEL_I_SECTIONS.length, 6);
  for (const preset of STANDARD_STEEL_I_SECTIONS) {
    const out = calculateSteelISection(preset);
    assert.ok(out.crossSectionalAreaAMm2 > 0);
    assert.ok(out.momentOfInertiaIx1E6Mm4 > 0);
    assert.ok(out.factoredMomentResistanceMrxKnm > 0);
    assert.ok(out.factoredCompressiveResistanceCrKn > 0);
    assert.ok(out.factoredShearResistanceEndVrKn > 0);
  }
});
