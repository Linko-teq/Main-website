import assert from "node:assert/strict";
import test from "node:test";

import {
  ANGLE_PRESETS,
  calculateSectionProperties,
  calculateShelfAngleSupport,
  classifyAngleSection,
  SHELF_ANGLE_PRESETS,
  STEEL_GRADE_PRESETS,
  type ShelfAngleInput,
} from "../lib/linkoteq-modules/shelf-angle-support-checks.ts";

test("geometric cross-section properties: exact area, centroid, moments of inertia, and section moduli", () => {
  // Angle L127 x 89 x 9.5 mm
  // Ag = (127 + 89 - 9.5) * 9.5 = 206.5 * 9.5 = 1961.75 mm2
  const d = 127;
  const b = 89;
  const t = 9.5;
  const sec = calculateSectionProperties(d, b, t);

  assert.equal(sec.verticalLegDepthDMm, 127);
  assert.equal(sec.horizontalLegWidthBMm, 89);
  assert.equal(sec.thicknessTMm, 9.5);
  assert.equal(sec.areaAgMm2, 1961.75);

  // Centroid calculations:
  // horizArea = 89 * 9.5 = 845.5, y = 4.75, x = 44.5
  // vertArea = (127 - 9.5) * 9.5 = 117.5 * 9.5 = 1116.25, y = 9.5 + 58.75 = 68.25, x = 4.75
  // yBar = (845.5 * 4.75 + 1116.25 * 68.25) / 1961.75 = (4016.1125 + 76184.0625) / 1961.75 = 80200.175 / 1961.75 = 40.88195488658086 mm
  assert.ok(Math.abs(sec.centroidYBarMm - 40.882) < 0.05);

  // Moments of inertia must be strictly positive and realistic for L127x89x9.5
  // Standard handbook Ix for L5x3.5x3/8 is ~3.2e6 mm4 (7.68 in4 = 3.197e6 mm4)
  assert.ok(sec.momentOfInertiaIxMm4 > 3.0e6 && sec.momentOfInertiaIxMm4 < 3.5e6);
  assert.ok(sec.momentOfInertiaIyMm4 > 1.2e6 && sec.momentOfInertiaIyMm4 < 1.7e6);

  // Section modulus Sx = min(Sxt, Sxb)
  assert.ok(sec.elasticSectionModulusSxtMm3 > 30000 && sec.elasticSectionModulusSxtMm3 < 45000);
  assert.ok(sec.elasticSectionModulusSxbMm3 > 60000 && sec.elasticSectionModulusSxbMm3 < 95000);
  assert.equal(sec.governingSectionModulusSxMm3, Math.min(sec.elasticSectionModulusSxtMm3, sec.elasticSectionModulusSxbMm3));

  // Plastic section modulus Zx must exceed elastic Sx
  assert.ok(sec.plasticSectionModulusZxMm3 > sec.governingSectionModulusSxMm3);

  // Radius of gyration rx = sqrt(Ix / Ag)
  const expectedRx = Math.sqrt(sec.momentOfInertiaIxMm4 / sec.areaAgMm2);
  assert.ok(Math.abs(sec.radiusOfGyrationRxMm - expectedRx) < 1e-6);
});

test("section classification: CSA S16:19 Table 2 class limits and AISC 360-22 limits", () => {
  const fy = 250; // MPa -> class1Limit = 145 / sqrt(250) = 9.17
  const eMod = 200000; // MPa

  // Case 1: Stocky angle L80x60x10 (d/t = 8, b/t = 6) -> Class 1
  const clsStocky = classifyAngleSection(80, 60, 10, fy, eMod);
  assert.ok(clsStocky.governingRatio < clsStocky.class1Limit);
  assert.equal(clsStocky.csaSectionClass, "Class 1");
  assert.equal(clsStocky.aiscClassification, "Compact");

  // Case 2: Standard angle L152x102x12.7 with Fy=350 (d/t = 11.97, class3Limit = 200/sqrt(350) = 10.69 -> slender Class 4)
  const clsStd = classifyAngleSection(152, 102, 12.7, 350, eMod);
  assert.equal(clsStd.csaSectionClass, "Class 4 (Slender)");

  // Case 3: Very thin angle L200x180x6 (d/t = 33.3, b/t = 30 > 0.91*sqrt(800) = 25.74)
  const clsThin = classifyAngleSection(200, 180, 6, fy, eMod);
  assert.ok(clsThin.governingRatio > clsThin.class3Limit);
  assert.equal(clsThin.csaSectionClass, "Class 4 (Slender)");
  assert.equal(clsThin.aiscClassification, "Slender");
});

test("CSA S16:19 longitudinal flexural resistance Mr benchmark parity", () => {
  // Case A: Class 1 angle L80x60x10 with Fy = 250 MPa (governingRatio = 8 <= 145/sqrt(250) = 9.17)
  const inputClass1: ShelfAngleInput = {
    standard: "CSA_S16",
    steelGrade: "ASTM_A36",
    yieldStrengthFyMpa: 250,
    elasticModulusEMpa: 200000,
    verticalLegDepthDMm: 80,
    horizontalLegWidthBMm: 60,
    thicknessTMm: 10,
    spanLengthLMm: 1200,
    supportCondition: "simple-span",
    wallHeightM: 2.4,
    brickThicknessMm: 90,
    brickDensityKnM3: 19.0,
    superimposedDeadLoadKnM: 0.1,
    liveLoadKnM: 0.0,
    brickBearingWidthMm: 50,
    cavityStandoffMm: 40,
    bracketBoltSpacingMm: 80,
    numberOfBoltsPerBracket: 2,
  };

  const resClass1 = calculateShelfAngleSupport(inputClass1);
  assert.equal(resClass1.classification.csaSectionClass, "Class 1");
  const sec1 = resClass1.section;
  const zEff1 = Math.min(sec1.plasticSectionModulusZxMm3, 1.5 * sec1.governingSectionModulusSxMm3);
  const expectedMr1 = 0.90 * zEff1 * 250 * 1e-6;
  assert.ok(Math.abs(resClass1.capacity.factoredMomentResistanceMrKnM - expectedMr1) < 0.01);

  // Case B: Standard shelf angle L127x89x9.5 (Class 4 slender reduction)
  const inputStd = SHELF_ANGLE_PRESETS["csa-standard-shelf"];
  const resStd = calculateShelfAngleSupport(inputStd);
  assert.equal(resStd.classification.csaSectionClass, "Class 4 (Slender)");
  const secStd = resStd.section;
  const seff = secStd.governingSectionModulusSxMm3 * (resStd.classification.class3Limit / resStd.classification.governingRatio);
  const expectedMrStd = 0.90 * seff * 300 * 1e-6;
  assert.ok(Math.abs(resStd.capacity.factoredMomentResistanceMrKnM - expectedMrStd) < 0.01);

  // Demand Mf = wf * L^2 / 8
  const expectedMf = (resStd.loading.factoredLoadWfKnM * Math.pow(1.8, 2)) / 8;
  assert.ok(Math.abs(resStd.loading.factoredMomentDemandMfKnM - expectedMf) < 1e-4);
  assert.ok(resStd.capacity.flexuralPassed);
});

test("AISC 360-22 Section F10 flexural strength: LRFD phi*Mn and ASD Mn/Omega parity", () => {
  const baseInput: ShelfAngleInput = {
    standard: "AISC_360",
    aiscMethod: "LRFD",
    steelGrade: "ASTM_A36",
    yieldStrengthFyMpa: 250,
    elasticModulusEMpa: 200000,
    verticalLegDepthDMm: 152,
    horizontalLegWidthBMm: 102,
    thicknessTMm: 9.5,
    spanLengthLMm: 1829,
    supportCondition: "simple-span",
    wallHeightM: 3.05,
    brickThicknessMm: 92,
    brickDensityKnM3: 19.0,
    superimposedDeadLoadKnM: 0.15,
    liveLoadKnM: 0.0,
    brickBearingWidthMm: 65,
    cavityStandoffMm: 50,
    bracketBoltSpacingMm: 100,
    numberOfBoltsPerBracket: 2,
  };

  const lrfdRes = calculateShelfAngleSupport(baseInput);
  const asdRes = calculateShelfAngleSupport({ ...baseInput, aiscMethod: "ASD" });

  assert.ok(lrfdRes.capacity.factoredMomentResistanceMrKnM > 0);
  assert.ok(asdRes.capacity.factoredMomentResistanceMrKnM > 0);

  // ASD allowable moment is nominal / 1.67, LRFD design moment is 0.90 * nominal
  // Ratio LRFD / ASD = 0.90 * 1.67 = 1.503
  const ratio = lrfdRes.capacity.factoredMomentResistanceMrKnM / asdRes.capacity.factoredMomentResistanceMrKnM;
  assert.ok(Math.abs(ratio - 0.90 * 1.67) < 0.05);
});

test("vertical leg shear resistance Vr: CSA S16 and AISC 360 benchmarks", () => {
  const d = 152;
  const t = 9.5;
  const fy = 350;

  const inputCsa: ShelfAngleInput = {
    standard: "CSA_S16",
    steelGrade: "CSA_350W",
    yieldStrengthFyMpa: fy,
    elasticModulusEMpa: 200000,
    verticalLegDepthDMm: d,
    horizontalLegWidthBMm: 102,
    thicknessTMm: t,
    spanLengthLMm: 2100,
    supportCondition: "simple-span",
    wallHeightM: 3.6,
    brickThicknessMm: 90,
    brickDensityKnM3: 19.0,
    superimposedDeadLoadKnM: 0.2,
    liveLoadKnM: 0.0,
    brickBearingWidthMm: 70,
    cavityStandoffMm: 50,
    bracketBoltSpacingMm: 120,
    numberOfBoltsPerBracket: 2,
  };

  const resCsa = calculateShelfAngleSupport(inputCsa);
  const aw = d * t; // 152 * 9.5 = 1444 mm2
  assert.equal(resCsa.capacity.shearAreaAwMm2, 1444);

  // CSA Vr = 0.66 * 0.90 * Aw * Fy * 1e-3 = 0.594 * 1444 * 350 * 1e-3 = 300.2076 kN
  const expectedVrCsa = 0.66 * 0.90 * 1444 * 350 * 1e-3;
  assert.ok(Math.abs(resCsa.capacity.factoredShearResistanceVrKn - expectedVrCsa) < 0.01);
  assert.ok(resCsa.capacity.shearPassed);
});

test("outstanding leg transverse cantilever bending (toe bending) evaluation", () => {
  const input: ShelfAngleInput = {
    ...SHELF_ANGLE_PRESETS["csa-standard-shelf"],
    wallHeightM: 4.5, // taller wall to generate higher cantilever demand
  };

  const res = calculateShelfAngleSupport(input);
  assert.ok(res.capacity.transverseMomentResistanceMrToeKnMPerM > 0);
  assert.ok(res.loading.transverseFactoredMomentMfToeKnMPerM > 0);
  assert.ok(res.capacity.transverseUtilizationRatio > 0);

  // Capacity per meter: phi * Ztoe * Fy with Ztoe = 1000 * t^2 / 4
  const t = input.thicknessTMm;
  const zToe = (1000 * Math.pow(t, 2)) / 4;
  const expectedMrToe = 0.90 * zToe * input.yieldStrengthFyMpa * 1e-6;
  assert.ok(Math.abs(res.capacity.transverseMomentResistanceMrToeKnMPerM - expectedMrToe) < 0.01);
});

test("serviceability vertical deflection checks: CSA S304:14 L/600 and 3.2 mm limits", () => {
  const input: ShelfAngleInput = {
    ...SHELF_ANGLE_PRESETS["csa-standard-shelf"],
    spanLengthLMm: 1800,
  };

  const res = calculateShelfAngleSupport(input);
  const l = 1800;
  const spanLimit = l / 600; // 3.0 mm
  const absLimit = 3.2; // 3.2 mm
  assert.equal(res.capacity.spanRatioDeflectionLimitMm, 3.0);
  assert.equal(res.capacity.absoluteDeflectionLimitMm, 3.2);
  assert.equal(res.capacity.governingDeflectionLimitMm, 3.0); // min(3.0, 3.2) = 3.0 mm

  // Verify deflection delta is within reasonable masonry range (< 3.0 mm for L127x89x9.5 over 1.8m)
  assert.ok(res.capacity.serviceDeflectionDeltaSMm > 0);
  assert.ok(res.capacity.serviceDeflectionDeltaSMm < 3.0);
  assert.ok(res.capacity.deflectionPassed);

  // Now test an excessively long span (3600 mm) which should fail deflection
  const longSpanRes = calculateShelfAngleSupport({
    ...input,
    spanLengthLMm: 3600,
  });
  assert.ok(longSpanRes.capacity.serviceDeflectionDeltaSMm > longSpanRes.capacity.governingDeflectionLimitMm);
  assert.equal(longSpanRes.capacity.deflectionPassed, false);
  assert.equal(longSpanRes.status, "FAIL");
});

test("support bracket reaction and bolt tension/shear demands", () => {
  const input = SHELF_ANGLE_PRESETS["csa-heavy-shelf"];
  const res = calculateShelfAngleSupport(input);

  assert.ok(res.capacity.factoredSupportReactionRfKn > 0);
  assert.ok(res.capacity.bracketOverturningMomentMfKnM > 0);
  assert.ok(res.capacity.bracketBoltTensionDemandKn > 0);
  assert.ok(res.capacity.bracketBoltShearDemandKn > 0);

  // 2 bolts per bracket: bolt shear = Rf / 2
  const expectedBoltShear = res.capacity.factoredSupportReactionRfKn / 2;
  assert.ok(Math.abs(res.capacity.bracketBoltShearDemandKn - expectedBoltShear) < 1e-4);
});

test("standard presets execution and boundary validation", () => {
  for (const [key, preset] of Object.entries(SHELF_ANGLE_PRESETS)) {
    const res = calculateShelfAngleSupport(preset);
    assert.ok(res.capacity.governingUtilizationRatio > 0, `Preset ${key} failed execution`);
    assert.ok(["PASS", "REVIEW", "FAIL"].includes(res.status));
  }

  // Boundary checks: negative or zero dimensions must throw
  assert.throws(() => {
    calculateShelfAngleSupport({
      ...SHELF_ANGLE_PRESETS["csa-standard-shelf"],
      verticalLegDepthDMm: 0,
    });
  }, /strictly positive/i);

  assert.throws(() => {
    calculateShelfAngleSupport({
      ...SHELF_ANGLE_PRESETS["csa-standard-shelf"],
      thicknessTMm: 150, // t > d
    });
  }, /less than leg dimensions/i);

  assert.throws(() => {
    calculateShelfAngleSupport({
      ...SHELF_ANGLE_PRESETS["csa-standard-shelf"],
      spanLengthLMm: -100,
    });
  }, /strictly positive/i);
});
