import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateEqualAngleSectionProperties,
  calculateEqualLegAngleBending,
  classifyAngleSection,
  EQUAL_ANGLE_CATALOG,
  EQUAL_LEG_ANGLE_PRESETS,
  type EqualLegAngleInput,
} from "../lib/linkoteq-modules/equal-leg-angle-bending.ts";

test("workbook benchmark exact analytical parity: L127x127x7.9 under AISC 360 F10", () => {
  const input: EqualLegAngleInput = {
    standard: "AISC_360",
    aiscMethod: "LRFD",
    steelGrade: "CSA_300W",
    yieldStrengthFyMpa: 300,
    elasticModulusEMpa: 200000,
    legWidthBMm: 127,
    thicknessTMm: 7.94,
    unbracedLengthLuMm: 3100,
    momentModificationFactorCb: 1.13636,
    resistanceFactorPhi: 0.90,
    factoredMomentDemandMfKnM: 12.0,
    factoredShearDemandVfKn: 85.0,
    serviceUniformLoadKnM: 1.5,
  };

  const out = calculateEqualLegAngleBending(input);

  // Section properties matching workbook Properties sheet
  assert.equal(out.section.areaAgMm2, 1950);
  assert.equal(out.section.radiusOfGyrationRyMm, 25.2);
  assert.equal(out.section.centroidXoMm, 43.5);
  assert.equal(out.section.sectionModulusSyMm3, 49140);
  assert.ok(Math.abs(out.section.legSlendernessRatio - 15.995) < 0.01);

  // AISC Slenderness: Noncompact leg
  assert.equal(out.classification.aiscClassification, "Noncompact");
  assert.ok(Math.abs(out.classification.aiscCompactLimit - 13.94) < 0.02);
  assert.ok(Math.abs(out.classification.aiscNonCompactLimit - 23.50) < 0.02);

  // Yielding limit state: My = 13.268 kN*m, Mn,yield = 19.902 kN*m
  assert.ok(Math.abs(out.flexure.yieldMomentMyKnM - 13.268) < 0.01);
  assert.ok(Math.abs(out.flexure.nominalYieldMomentMnKnM - 19.902) < 0.01);

  // Lateral-Torsional Buckling: Me = 34.292 kN*m, Mn,ltb = 15.818 kN*m
  assert.ok(Math.abs(out.flexure.elasticLtbMomentMeKnM - 34.292) < 0.01);
  assert.ok(Math.abs(out.flexure.ltbMomentMnKnM - 15.818) < 0.01);

  // Leg Local Buckling: Mn,llb = 20.115 kN*m
  assert.ok(Math.abs(out.flexure.llbMomentMnKnM - 20.115) < 0.01);

  // Governing flexural resistance Mr = 15.818 kN*m (governed by LTB)
  assert.equal(out.flexure.governingFlexuralLimitState, "Lateral-Torsional Buckling");
  assert.ok(Math.abs(out.flexure.designFlexuralResistanceMrKnM - 15.818) < 0.01);

  // Shear resistance: Aw = 1008.38 mm2, Fs = 198 MPa (Regime i), Vr = 179.69 kN
  assert.equal(out.shear.shearBucklingRegime, "Plastic / Yielding");
  assert.equal(out.shear.shearCriticalStressFsMpa, 198);
  assert.ok(Math.abs(out.shear.designShearResistanceVrKn - 179.69) < 0.02);

  // Demands & status
  assert.ok(Math.abs(out.flexure.flexuralUtilizationRatio - 12.0 / 15.818) < 0.01);
  assert.equal(out.status, "PASS");
});

test("AISC 360 slenderness classification boundaries for equal-leg angles", () => {
  // Compact leg: b/t <= 0.54 * sqrt(E / Fy)
  // For E=200000, Fy=300: limit is 13.94. Try b=80, t=8 -> b/t = 10.0 (Compact)
  const compact = calculateEqualLegAngleBending({
    ...EQUAL_LEG_ANGLE_PRESETS["workbook-benchmark"],
    legWidthBMm: 80,
    thicknessTMm: 8.0,
  });
  assert.equal(compact.classification.aiscClassification, "Compact");
  assert.ok(compact.flexure.llbMomentMnKnM > 1e6); // LLB does not reduce capacity

  // Slender leg: b/t > 0.91 * sqrt(E / Fy)
  // For E=200000, Fy=300: limit is 23.50. Try b=150, t=5 -> b/t = 30.0 (Slender)
  const slender = calculateEqualLegAngleBending({
    ...EQUAL_LEG_ANGLE_PRESETS["workbook-benchmark"],
    legWidthBMm: 150,
    thicknessTMm: 5.0,
  });
  assert.equal(slender.classification.aiscClassification, "Slender");
  // Fcr = 0.71 * 200000 / 30^2 = 157.78 MPa
  assert.ok(Math.abs(slender.flexure.legLocalBucklingStressFcrMpa - 157.78) < 0.1);
  assert.ok(slender.flexure.llbMomentMnNmm > 0);
});

test("CSA S16:19 Table 2 slenderness classification", () => {
  const csa = classifyAngleSection(102, 7.94, 350, 200000);
  // b/t = 12.85. Limits for 350 MPa: Class 1 = 145/sqrt(350)=7.75, Class 2 = 170/sqrt(350)=9.09, Class 3 = 200/sqrt(350)=10.69
  // 12.85 > 10.69 -> Class 4 Slender
  assert.equal(csa.csaClassification, "Class 4 (Slender)");

  const stocky = classifyAngleSection(50, 10, 300, 200000);
  // b/t = 5.0 <= 145/sqrt(300) = 8.37 -> Class 1
  assert.equal(stocky.csaClassification, "Class 1");
});

test("LTB Regime 2 when Me <= My (AISC 360 Eq. F10-4)", () => {
  // Increase unbraced length to Lu = 10000 mm so Me becomes small
  const longSpan = calculateEqualLegAngleBending({
    ...EQUAL_LEG_ANGLE_PRESETS["workbook-benchmark"],
    unbracedLengthLuMm: 10000,
  });
  assert.ok(longSpan.flexure.elasticLtbMomentMeNmm <= longSpan.flexure.yieldMomentMyNmm);
  // Eq F10-4: Mn = (0.92 - 0.17 * Me / My) * Me
  const expectedFactor =
    0.92 - (0.17 * longSpan.flexure.elasticLtbMomentMeNmm) / longSpan.flexure.yieldMomentMyNmm;
  const expectedMnNmm = expectedFactor * longSpan.flexure.elasticLtbMomentMeNmm;
  assert.ok(Math.abs(longSpan.flexure.ltbMomentMnNmm - expectedMnNmm) < 1.0);
  assert.equal(longSpan.flexure.governingFlexuralLimitState, "Lateral-Torsional Buckling");
});

test("shear buckling regimes (inelastic and elastic buckling)", () => {
  // Regime (ii): 1014 / sqrt(Fy) < h/w <= 1435 / sqrt(Fy)
  // For Fy=300: 58.54 < h/w <= 82.85. Try b=200, t=3 -> h/w = 66.67
  const inelasticShear = calculateEqualLegAngleBending({
    ...EQUAL_LEG_ANGLE_PRESETS["workbook-benchmark"],
    legWidthBMm: 200,
    thicknessTMm: 3.0,
  });
  assert.equal(inelasticShear.shear.shearBucklingRegime, "Inelastic Buckling");
  const expectedFsInelastic = (670 * Math.sqrt(300)) / (200 / 3.0);
  assert.ok(Math.abs(inelasticShear.shear.shearCriticalStressFsMpa - expectedFsInelastic) < 0.1);

  // Regime (iii): h/w > 1435 / sqrt(Fy) = 82.85. Try b=200, t=2 -> h/w = 100.0
  const elasticShear = calculateEqualLegAngleBending({
    ...EQUAL_LEG_ANGLE_PRESETS["workbook-benchmark"],
    legWidthBMm: 200,
    thicknessTMm: 2.0,
  });
  assert.equal(elasticShear.shear.shearBucklingRegime, "Elastic Buckling");
  const expectedFsElastic = 961200 / Math.pow(100.0, 2);
  assert.ok(Math.abs(elasticShear.shear.shearCriticalStressFsMpa - expectedFsElastic) < 0.1);
});

test("AISC 360 ASD design method applies Omega = 1.67", () => {
  const lrfd = calculateEqualLegAngleBending({
    ...EQUAL_LEG_ANGLE_PRESETS["workbook-benchmark"],
    standard: "AISC_360",
    aiscMethod: "LRFD",
    resistanceFactorPhi: 0.90,
  });
  const asd = calculateEqualLegAngleBending({
    ...EQUAL_LEG_ANGLE_PRESETS["workbook-benchmark"],
    standard: "AISC_360",
    aiscMethod: "ASD",
    resistanceFactorPhi: 0.90,
  });

  // ASD allowable moment Ma = (Mn / phi) / 1.67
  const nominalMnKnM = lrfd.flexure.designFlexuralResistanceMrKnM / 0.90;
  const expectedAsdMa = nominalMnKnM / 1.67;
  assert.ok(Math.abs(asd.flexure.designFlexuralResistanceMrKnM - expectedAsdMa) < 0.05);
});

test("deflection calculation under uniform service load", () => {
  const withLoad = calculateEqualLegAngleBending({
    ...EQUAL_LEG_ANGLE_PRESETS["workbook-benchmark"],
    serviceUniformLoadKnM: 2.0,
  });
  assert.ok(withLoad.deflection.deflectionDeltaMm > 0);
  assert.ok(withLoad.deflection.deflectionLimitMm > 0);
  assert.ok(withLoad.deflection.deflectionUtilizationRatio > 0);
});

test("catalog angle lookup vs analytical calculation consistency", () => {
  const catalogProps = calculateEqualAngleSectionProperties(127, 7.94);
  assert.equal(catalogProps.areaAgMm2, 1950);
  assert.equal(catalogProps.radiusOfGyrationRyMm, 25.2);

  // Custom angle not in catalog: e.g. 110 x 110 x 8
  const customProps = calculateEqualAngleSectionProperties(110, 8.0);
  assert.ok(customProps.areaAgMm2 > 0);
  assert.ok(customProps.momentOfInertiaIxMm4 > 0);
  assert.ok(customProps.momentOfInertiaIyMm4 > 0);
  assert.ok(customProps.radiusOfGyrationRyMm > 0);
  assert.ok(customProps.centroidYBarMm > 0);
});

test("input boundary validation rejects non-positive or impossible dimensions", () => {
  assert.throws(
    () =>
      calculateEqualLegAngleBending({
        ...EQUAL_LEG_ANGLE_PRESETS["workbook-benchmark"],
        legWidthBMm: 0,
      }),
    /strictly positive/,
  );
  assert.throws(
    () =>
      calculateEqualLegAngleBending({
        ...EQUAL_LEG_ANGLE_PRESETS["workbook-benchmark"],
        thicknessTMm: -5,
      }),
    /strictly positive/,
  );
  assert.throws(
    () =>
      calculateEqualLegAngleBending({
        ...EQUAL_LEG_ANGLE_PRESETS["workbook-benchmark"],
        thicknessTMm: 130, // t >= b
      }),
    /cannot be greater than or equal to leg width/,
  );
  assert.throws(
    () =>
      calculateEqualLegAngleBending({
        ...EQUAL_LEG_ANGLE_PRESETS["workbook-benchmark"],
        unbracedLengthLuMm: 0,
      }),
    /strictly positive/,
  );
});
