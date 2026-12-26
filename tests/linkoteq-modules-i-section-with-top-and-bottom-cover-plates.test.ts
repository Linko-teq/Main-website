import assert from "node:assert/strict";
import test from "node:test";

import {
  calculateISectionWithCoverPlates,
  ceilTo25Mm,
  getFilletWeldResistance,
  I_SECTION_WITH_COVER_PLATES_PRESETS,
} from "../lib/linkoteq-modules/i-section-with-top-and-bottom-cover-plates.ts";

function assertClose(actual: number, expected: number, tolPercent = 0.5, message = "") {
  if (expected === 0) {
    assert.ok(
      Math.abs(actual) <= 1e-3,
      `${message}: expected 0, got ${actual}`
    );
    return;
  }
  const relDiff = Math.abs((actual - expected) / expected) * 100;
  assert.ok(
    relDiff <= tolPercent,
    `${message}: expected ~${expected}, got ${actual} (diff: ${relDiff.toFixed(3)}%)`
  );
}

test("Benchmark 1: Symmetrical Plated W200x27 (Halcrow Yolles Benchmark 1)", () => {
  const p = I_SECTION_WITH_COVER_PLATES_PRESETS["workbook-benchmark-1"];
  const res = calculateISectionWithCoverPlates(p);

  // Geometric properties
  assert.equal(res.crossSection.totalAreaAtotMm2, 6390.0);
  assert.equal(res.crossSection.totalDepthDtotMm, 227.0);
  assertClose(res.crossSection.nominalMassKgPerM, 50.14, 0.2, "Mass");
  assertClose(res.crossSection.neutralAxisY1Mm, 113.5, 0.01, "Y1");
  assertClose(res.crossSection.neutralAxisY2Mm, 113.5, 0.01, "Y2");
  assertClose(res.crossSection.momentOfInertiaIx10e6Mm4, 61.14175, 0.05, "Ix");
  assertClose(res.crossSection.bottomElasticModulusSx110e3Mm3, 538.694, 0.05, "Sx1");
  assertClose(res.crossSection.topElasticModulusSx210e3Mm3, 538.694, 0.05, "Sx2");
  assertClose(res.crossSection.radiusOfGyrationRxMm, 97.818, 0.05, "rx");

  // Plastic properties & PNA
  assertClose(res.crossSection.plasticNeutralAxisYP1Mm, 113.5, 0.01, "YP1");
  assertClose(res.crossSection.plasticNeutralAxisYP2Mm, 113.5, 0.01, "YP2");
  assertClose(res.crossSection.plasticModulusZx10e3Mm3, 617.609, 0.05, "Zx");

  // Minor axis
  assertClose(res.crossSection.momentOfInertiaIy10e6Mm4, 8.925, 0.05, "Iy");
  assertClose(res.crossSection.elasticModulusSy10e3Mm3, 119.0, 0.05, "Sy");
  assertClose(res.crossSection.radiusOfGyrationRyMm, 37.373, 0.05, "ry");
  assertClose(res.crossSection.plasticModulusZy10e3Mm3, 188.6, 0.05, "Zy");
  assertClose(res.crossSection.torsionalConstantJ10e3Mm4, 164.923, 0.05, "J");
  assertClose(res.crossSection.warpingConstantCw10e9Mm6, 88.005, 0.05, "Cw");

  // Capacities
  assert.equal(res.baseBeam.sectionClass, 2);
  assertClose(res.capacities.factoredMomentResistanceMrxKnm, 179.31, 0.05, "Mrx");
  assertClose(res.capacities.factoredShearResistanceEndVrEndKn, 249.60, 0.05, "Vr_end");
  assertClose(res.capacities.factoredShearResistanceInternalVrIntKn, 249.60, 0.05, "Vr_int");

  // Welds & shear flow
  assertClose(res.welds.weldResistanceVrKnPerMm, 0.914, 0.01, "vr");
  assertClose(res.welds.topFirstMomentQtopMm3, 162750.0, 0.01, "Qtop");
  assertClose(res.welds.bottomFirstMomentQbtmMm3, 162750.0, 0.01, "Qbtm");
  assertClose(res.welds.topShearFlowQKnPerMm, 2.662, 0.1, "qtop");
  assertClose(res.welds.bottomShearFlowQKnPerMm, 2.662, 0.1, "qbtm");
  assert.equal(res.welds.topEndWeldLengthLendTopMm, 225.0);
  assert.equal(res.welds.bottomEndWeldLengthLendBtmMm, 225.0);
  assert.equal(res.welds.topStitchWeldLengthL300TopMm, 450.0);
  assert.equal(res.welds.bottomStitchWeldLengthL300BtmMm, 450.0);
});

test("Benchmark 2: Asymmetrical Bottom-Plated W610x101 (Halcrow Yolles Benchmark 2)", () => {
  const p = I_SECTION_WITH_COVER_PLATES_PRESETS["workbook-benchmark-2"];
  const res = calculateISectionWithCoverPlates(p);

  // Geometric properties
  assert.equal(res.crossSection.totalAreaAtotMm2, 16000.0);
  assert.equal(res.crossSection.totalDepthDtotMm, 618.0);
  assertClose(res.crossSection.neutralAxisY1Mm, 258.5625, 0.01, "Y1");
  assertClose(res.crossSection.neutralAxisY2Mm, 359.4375, 0.01, "Y2");
  assertClose(res.crossSection.momentOfInertiaIx10e6Mm4, 996.791, 0.05, "Ix");
  assertClose(res.crossSection.bottomElasticModulusSx110e3Mm3, 3855.127, 0.05, "Sx1");
  assertClose(res.crossSection.topElasticModulusSx210e3Mm3, 2773.198, 0.05, "Sx2");
  assertClose(res.crossSection.radiusOfGyrationRxMm, 249.599, 0.05, "rx");

  // Plastic properties & shifted PNA
  assertClose(res.crossSection.plasticNeutralAxisYP1Mm, 173.643, 0.05, "YP1");
  assertClose(res.crossSection.plasticNeutralAxisYP2Mm, 444.357, 0.05, "YP2");
  assertClose(res.crossSection.plasticModulusZx10e3Mm3, 4458.504, 0.05, "Zx");

  // Minor axis
  assertClose(res.crossSection.momentOfInertiaIy10e6Mm4, 39.5, 0.05, "Iy");
  assertClose(res.crossSection.elasticModulusSy10e3Mm3, 346.491, 0.05, "Sy");
  assertClose(res.crossSection.radiusOfGyrationRyMm, 49.687, 0.05, "ry");

  // Capacities
  assert.equal(res.baseBeam.sectionClass, 1);
  assertClose(res.capacities.plasticMomentMpKnm, 1482.55, 0.1, "Mp");
  assertClose(res.capacities.factoredMomentResistanceMrxKnm, 1334.30, 0.05, "Mrx");
  assertClose(res.capacities.factoredShearResistanceEndVrEndKn, 1308.68, 0.05, "Vr_end");

  // Welds & shear flow (top plate absent, bottom plate reinforced)
  assert.equal(res.welds.topFirstMomentQtopMm3, 0.0);
  assertClose(res.welds.bottomFirstMomentQbtmMm3, 753187.5, 0.01, "Qbtm");
  assert.equal(res.welds.topShearFlowQKnPerMm, 0.0);
  assertClose(res.welds.bottomShearFlowQKnPerMm, 0.718, 0.1, "qbtm");
  assert.equal(res.welds.topEndWeldLengthLendTopMm, 0.0);
  assert.equal(res.welds.bottomEndWeldLengthLendBtmMm, 350.0);
  assert.equal(res.welds.topStitchWeldLengthL300TopMm, 0.0);
  assert.equal(res.welds.bottomStitchWeldLengthL300BtmMm, 100.0);
});

test("Benchmark 3: Unequal Plates on S510x143 (Halcrow Yolles Benchmark 3)", () => {
  const p = I_SECTION_WITH_COVER_PLATES_PRESETS["workbook-benchmark-3"];
  const res = calculateISectionWithCoverPlates(p);

  assert.equal(res.crossSection.totalAreaAtotMm2, 22600.0);
  assert.equal(res.crossSection.totalDepthDtotMm, 566.0);
  assertClose(res.crossSection.neutralAxisY1Mm, 282.726, 0.02, "Y1");
  assertClose(res.crossSection.neutralAxisY2Mm, 283.274, 0.02, "Y2");
  assertClose(res.crossSection.momentOfInertiaIx10e6Mm4, 1022.136, 0.05, "Ix");
  assertClose(res.crossSection.bottomElasticModulusSx110e3Mm3, 3615.291, 0.05, "Sx1");
  assertClose(res.crossSection.topElasticModulusSx210e3Mm3, 3608.289, 0.05, "Sx2");
  assertClose(res.crossSection.plasticModulusZx10e3Mm3, 4589.521, 0.05, "Zx");
  assertClose(res.capacities.factoredMomentResistanceMrxKnm, 1385.42, 0.05, "Mrx");
  assertClose(res.capacities.factoredShearResistanceEndVrEndKn, 2177.71, 0.05, "Vr_end");

  assert.equal(res.welds.topEndWeldLengthLendTopMm, 200.0);
  assert.equal(res.welds.bottomEndWeldLengthLendBtmMm, 225.0);
  assert.equal(res.welds.topStitchWeldLengthL300TopMm, 75.0);
  assert.equal(res.welds.bottomStitchWeldLengthL300BtmMm, 75.0);
});

test("Benchmark 4: Lateral-Torsional Buckling Governed M310x17.6 (Halcrow Yolles Benchmark 4)", () => {
  const p = I_SECTION_WITH_COVER_PLATES_PRESETS["workbook-benchmark-4"];
  const res = calculateISectionWithCoverPlates(p);

  assert.equal(res.capacities.isBracedBeam, false);
  assert.ok(res.capacities.lateralTorsionalMomentMuKnm !== null);
  // Lu = 6000 mm reduces Mrx significantly below braced Mp
  assertClose(res.capacities.factoredMomentResistanceMrxKnm, 73.23, 0.1, "Mrx");
  assertClose(res.crossSection.warpingConstantCw10e9Mm6, 63.705, 0.1, "Cw");
  assertClose(res.crossSection.torsionalConstantJ10e3Mm4, 498.487, 0.05, "J");

  assert.equal(res.welds.topEndWeldLengthLendTopMm, 175.0);
  assert.equal(res.welds.bottomEndWeldLengthLendBtmMm, 175.0);
  assert.equal(res.welds.topStitchWeldLengthL300TopMm, 175.0);
  assert.equal(res.welds.bottomStitchWeldLengthL300BtmMm, 175.0);
});

test("Benchmark 5: Stiffened Web Panel on W610x101 (Halcrow Yolles Benchmark 5)", () => {
  const p = I_SECTION_WITH_COVER_PLATES_PRESETS["workbook-benchmark-5"];
  const res = calculateISectionWithCoverPlates(p);

  assert.equal(res.inputs.webStiffening, "Stiffened");
  assert.equal(res.inputs.stiffenerSpacingAMm, 250.0);
  assert.ok(res.capacities.webShearCoefficientKv > 5.34);
  assertClose(res.capacities.factoredShearResistanceEndVrEndKn, 1316.32, 0.05, "Vr_end");
  assertClose(res.capacities.factoredShearResistanceInternalVrIntKn, 1316.32, 0.05, "Vr_int");

  assert.equal(res.welds.topEndWeldLengthLendTopMm, 350.0);
  assert.equal(res.welds.bottomEndWeldLengthLendBtmMm, 350.0);
  assert.equal(res.welds.topStitchWeldLengthL300TopMm, 25.0);
  assert.equal(res.welds.bottomStitchWeldLengthL300BtmMm, 25.0);
});

test("Benchmark 6: Heavy Wide Plates on W310x21 (Halcrow Yolles Benchmark 6)", () => {
  const p = I_SECTION_WITH_COVER_PLATES_PRESETS["workbook-benchmark-6"];
  const res = calculateISectionWithCoverPlates(p);

  assert.equal(res.crossSection.totalAreaAtotMm2, 18940.0);
  assert.equal(res.crossSection.totalDepthDtotMm, 353.0);
  assertClose(res.crossSection.momentOfInertiaIx10e6Mm4, 474.906, 0.05, "Ix");
  assertClose(res.crossSection.momentOfInertiaIy10e6Mm4, 144.017, 0.05, "Iy");
  assertClose(res.capacities.factoredMomentResistanceMrxKnm, 837.76, 0.05, "Mrx");
  assertClose(res.capacities.factoredShearResistanceEndVrEndKn, 304.96, 0.05, "Vr_end");

  // Heavy weld demands
  assertClose(res.welds.topShearFlowQKnPerMm, 2.189, 0.1, "qtop");
  assert.equal(res.welds.topEndWeldLengthLendTopMm, 725.0);
  assert.equal(res.welds.bottomEndWeldLengthLendBtmMm, 725.0);
  assert.equal(res.welds.topStitchWeldLengthL300TopMm, 225.0);
  assert.equal(res.welds.bottomStitchWeldLengthL300BtmMm, 225.0);
});

test("Boundary: Zero Cover Plates Reverts Exactly to Base I-Beam Properties", () => {
  const res = calculateISectionWithCoverPlates({
    flangeWidthBMm: 228.0,
    flangeThicknessTMm: 14.9,
    totalDepthDMm: 603.0,
    webThicknessWMm: 10.5,
    topPlateWidthB1Mm: 0,
    topPlateThicknessT1Mm: 0,
    bottomPlateWidthB2Mm: 0,
    bottomPlateThicknessT2Mm: 0,
    beamYieldStrengthFyMpa: 350.0,
    plateYieldStrengthFyMpa: 300.0,
  });

  assert.equal(res.plates.hasTopPlate, false);
  assert.equal(res.plates.hasBottomPlate, false);
  assert.equal(res.crossSection.totalAreaAtotMm2, res.baseBeam.areaAsMm2);
  assert.equal(res.crossSection.totalDepthDtotMm, 603.0);
  assertClose(res.crossSection.neutralAxisY1Mm, 301.5, 0.01, "Centroid");
  assertClose(res.crossSection.momentOfInertiaIx10e6Mm4, res.baseBeam.momentOfInertiaIxb10e6Mm4, 0.01, "Ix");
  assertClose(res.crossSection.plasticModulusZx10e3Mm3, res.baseBeam.plasticModulusZxb10e3Mm3, 0.01, "Zx");
  assert.equal(res.welds.topEndWeldLengthLendTopMm, 0);
  assert.equal(res.welds.bottomEndWeldLengthLendBtmMm, 0);
  assert.equal(res.welds.topStitchWeldLengthL300TopMm, 0);
  assert.equal(res.welds.bottomStitchWeldLengthL300BtmMm, 0);
});

test("Section Classification: Flange and Web Slenderness Transitions", () => {
  // Class 1 shape (W310x129: b=308, t=20.6, d=318, w=13.1, Fy=350)
  const cl1 = calculateISectionWithCoverPlates({
    flangeWidthBMm: 308.0,
    flangeThicknessTMm: 20.6,
    totalDepthDMm: 318.0,
    webThicknessWMm: 13.1,
    beamYieldStrengthFyMpa: 350.0,
  });
  assert.equal(cl1.baseBeam.flangeClass, 1);
  assert.equal(cl1.baseBeam.webClass, 1);
  assert.equal(cl1.baseBeam.sectionClass, 1);

  // Slender Class 4 flange (b=400, t=8, Fy=350 -> b/(2t) = 25 > 200/sqrt(350)=10.69)
  const cl4 = calculateISectionWithCoverPlates({
    flangeWidthBMm: 400.0,
    flangeThicknessTMm: 8.0,
    totalDepthDMm: 600.0,
    webThicknessWMm: 12.0,
    beamYieldStrengthFyMpa: 350.0,
  });
  assert.equal(cl4.baseBeam.flangeClass, 4);
  assert.equal(cl4.baseBeam.sectionClass, 4);
});

test("Input Validation: Rejects Invalid Geometries and Negative Dimensions", () => {
  assert.throws(
    () =>
      calculateISectionWithCoverPlates({
        flangeWidthBMm: 0,
        flangeThicknessTMm: 10,
        totalDepthDMm: 300,
        webThicknessWMm: 6,
      }),
    /Invalid base I-beam geometry/
  );

  assert.throws(
    () =>
      calculateISectionWithCoverPlates({
        flangeWidthBMm: 150,
        flangeThicknessTMm: 100,
        totalDepthDMm: 150, // d < 2*t
        webThicknessWMm: 6,
      }),
    /Total depth d/
  );

  assert.throws(
    () =>
      calculateISectionWithCoverPlates({
        flangeWidthBMm: 150,
        flangeThicknessTMm: 10,
        totalDepthDMm: 300,
        webThicknessWMm: 6,
        beamYieldStrengthFyMpa: -350,
      }),
    /Yield strengths Fyb and Fyp must be positive/
  );
});
