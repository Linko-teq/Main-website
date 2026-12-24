import assert from "node:assert/strict";
import test from "node:test";

import {
  calculateSteelPlateCompression,
  STEEL_GRADE_PRESETS,
  STEEL_PLATE_PRESETS,
  validateSteelPlateCompressionInput,
  type SteelPlateCompressionInput,
} from "../lib/linkoteq-modules/steel-plate-compression.ts";

test("steel plate geometric cross-section properties match analytical mechanics", () => {
  const input: SteelPlateCompressionInput = {
    standard: "CSA_S16",
    steelGrade: "CSA_350W",
    yieldStrengthFyMpa: 350,
    elasticModulusEMpa: 200000,
    widthMm: 300,
    thicknessMm: 16,
    lengthXAxisMm: 600,
    effectiveLengthFactorKx: 0.65,
    lengthYAxisMm: 600,
    effectiveLengthFactorKy: 1.0,
    edgeSupportType: "unstiffened",
    factoredLoadDemandKn: 200,
  };

  const output = calculateSteelPlateCompression(input);

  // Area Ag = b * t = 300 * 16 = 4800 mm2
  assert.equal(output.section.areaMm2, 4800);
  // Strong-axis Ix = (t * b^3) / 12 = 16 * 27e6 / 12 = 36,000,000 mm4
  assert.equal(output.section.momentOfInertiaXMm4, 36000000);
  // Weak-axis Iy = (b * t^3) / 12 = 300 * 4096 / 12 = 102,400 mm4
  assert.equal(output.section.momentOfInertiaYMm4, 102400);
  // Radius of gyration rx = b / sqrt(12) = 300 / 3.4641016 = 86.6025 mm
  assert.ok(Math.abs(output.section.radiusOfGyrationXMm - 300 / Math.sqrt(12)) < 1e-4);
  // Radius of gyration ry = t / sqrt(12) = 16 / 3.4641016 = 4.6188 mm
  assert.ok(Math.abs(output.section.radiusOfGyrationYMm - 16 / Math.sqrt(12)) < 1e-4);
});

test("bi-directional slenderness and Euler buckling stresses follow governing weak axis", () => {
  const input: SteelPlateCompressionInput = {
    standard: "CSA_S16",
    steelGrade: "CSA_350W",
    yieldStrengthFyMpa: 350,
    elasticModulusEMpa: 200000,
    widthMm: 300,
    thicknessMm: 16,
    lengthXAxisMm: 600,
    effectiveLengthFactorKx: 0.65,
    lengthYAxisMm: 600,
    effectiveLengthFactorKy: 1.0,
    edgeSupportType: "unstiffened",
    factoredLoadDemandKn: 200,
  };

  const output = calculateSteelPlateCompression(input);

  const rx = 300 / Math.sqrt(12);
  const ry = 16 / Math.sqrt(12);
  const expectedSlendX = (0.65 * 600) / rx; // ~4.503
  const expectedSlendY = (1.0 * 600) / ry; // ~129.904

  assert.ok(Math.abs(output.slenderness.slendernessX - expectedSlendX) < 1e-3);
  assert.ok(Math.abs(output.slenderness.slendernessY - expectedSlendY) < 1e-3);
  assert.equal(output.slenderness.governingAxis, "weak-y");
  assert.ok(Math.abs(output.slenderness.governingSlenderness - expectedSlendY) < 1e-3);

  // Euler stress Fe = pi^2 * E / (KL/r)^2
  const expectedFe = (Math.PI * Math.PI * 200000) / (expectedSlendY * expectedSlendY);
  assert.ok(Math.abs(output.capacity.eulerBucklingStressFeMpa - expectedFe) < 1e-2);
});

test("CSA S16:19 Clause 13.3.1 axial compressive resistance Cr benchmark parity", () => {
  const input: SteelPlateCompressionInput = {
    standard: "CSA_S16",
    steelGrade: "CSA_350W",
    yieldStrengthFyMpa: 350,
    elasticModulusEMpa: 200000,
    widthMm: 300,
    thicknessMm: 16,
    lengthXAxisMm: 600,
    effectiveLengthFactorKx: 0.65,
    lengthYAxisMm: 600,
    effectiveLengthFactorKy: 1.0,
    edgeSupportType: "stiffened",
    factoredLoadDemandKn: 400,
  };

  const output = calculateSteelPlateCompression(input);

  // Manual analytical calculation:
  // lambda = (KL/r) * sqrt(Fy / (pi^2 * E)) = 129.9038 * sqrt(350 / (pi^2 * 200000)) = 1.72978
  // n = 1.34
  // chi = (1 + lambda^(2 * 1.34))^(-1 / 1.34) = (1 + 1.72978^2.68)^(-0.746268) = 0.286326
  // Fcr = Fy * chi = 350 * 0.286326 = 100.214 MPa
  // Cr = phi * Ag * Fcr = 0.90 * 4800 * 100.214 / 1000 = 432.92 kN
  assert.ok(Math.abs(output.capacity.criticalBucklingStressFcrMpa - 100.214) < 0.1);
  assert.ok(Math.abs(output.capacity.factoredResistanceCrKn - 432.92) < 0.2);
  assert.equal(output.status, "PASS");
  assert.ok(output.utilizationRatio < 1.0);
});

test("AISC 360-22 Section E3 LRFD design compressive strength phi*Pn benchmark parity", () => {
  const input: SteelPlateCompressionInput = {
    standard: "AISC_360",
    aiscMethod: "LRFD",
    steelGrade: "ASTM_A36",
    yieldStrengthFyMpa: 250,
    elasticModulusEMpa: 200000,
    widthMm: 200,
    thicknessMm: 20,
    lengthXAxisMm: 400,
    effectiveLengthFactorKx: 0.8,
    lengthYAxisMm: 400,
    effectiveLengthFactorKy: 0.8,
    edgeSupportType: "stiffened",
    factoredLoadDemandKn: 600,
  };

  const output = calculateSteelPlateCompression(input);

  // ry = 20 / sqrt(12) = 5.7735 mm
  // KL/ry = (0.8 * 400) / 5.7735 = 55.4256
  // 4.71 * sqrt(E / Fy) = 4.71 * sqrt(200000 / 250) = 133.22 > 55.43 -> Inelastic buckling
  // Fe = pi^2 * 200000 / (55.4256)^2 = 642.60 MPa
  // Fcr = [0.658^(250 / 642.60)] * 250 = [0.658^0.38904] * 250 = 0.84999 * 250 = 212.50 MPa
  // Ag = 200 * 20 = 4000 mm2
  // Pn = 4000 * 212.50 / 1000 = 849.99 kN
  // phi*Pn = 0.90 * 849.99 = 764.99 kN
  assert.equal(output.capacity.governingFailureMode, "inelastic-buckling");
  assert.ok(Math.abs(output.capacity.criticalBucklingStressFcrMpa - 212.5) < 0.5);
  assert.ok(Math.abs(output.capacity.factoredResistanceCrKn - 765.0) < 1.0);
  assert.equal(output.status, "PASS");
});

test("AISC 360-22 ASD allowable compressive strength Pn / Omega incorporates Omega = 1.67", () => {
  const input: SteelPlateCompressionInput = {
    standard: "AISC_360",
    aiscMethod: "ASD",
    steelGrade: "ASTM_A36",
    yieldStrengthFyMpa: 250,
    elasticModulusEMpa: 200000,
    widthMm: 200,
    thicknessMm: 20,
    lengthXAxisMm: 400,
    effectiveLengthFactorKx: 0.8,
    lengthYAxisMm: 400,
    effectiveLengthFactorKy: 0.8,
    edgeSupportType: "stiffened",
    factoredLoadDemandKn: 400,
  };

  const output = calculateSteelPlateCompression(input);

  assert.equal(output.capacity.aiscMethod, "ASD");
  assert.equal(output.capacity.safetyFactorOmega, 1.67);
  // Pn = 850 kN -> Pn / 1.67 = 508.98 kN
  assert.ok(Math.abs(output.capacity.factoredResistanceCrKn - 849.99 / 1.67) < 1.0);
  assert.ok(output.capacity.factoredResistanceCrKn < 515);
});

test("local plate slenderness checks and reduction factor Q for slender elements", () => {
  // A thin, wide unstiffened plate with b = 400 mm and t = 10 mm (b/t = 40)
  // For CSA 350W: limit = 200 / sqrt(350) = 10.69
  // 40 > 10.69 -> Plate is slender
  const input: SteelPlateCompressionInput = {
    standard: "CSA_S16",
    steelGrade: "CSA_350W",
    yieldStrengthFyMpa: 350,
    elasticModulusEMpa: 200000,
    widthMm: 400,
    thicknessMm: 10,
    lengthXAxisMm: 300,
    effectiveLengthFactorKx: 1.0,
    lengthYAxisMm: 300,
    effectiveLengthFactorKy: 1.0,
    edgeSupportType: "unstiffened",
    factoredLoadDemandKn: 50,
  };

  const output = calculateSteelPlateCompression(input);

  assert.equal(output.localBuckling.widthToThicknessRatio, 40);
  assert.equal(output.localBuckling.isSlender, true);
  assert.ok(output.localBuckling.reductionFactorQ < 1.0);
  assert.ok(output.localBuckling.effectiveAreaMm2 < output.section.areaMm2);
  assert.ok(output.warnings.some((w) => w.includes("b/t = 40.0 exceeds non-slender limit")));
});

test("slenderness limit KL/r <= 200 warning trigger for very long plates", () => {
  const input: SteelPlateCompressionInput = {
    standard: "CSA_S16",
    steelGrade: "CSA_350W",
    yieldStrengthFyMpa: 350,
    elasticModulusEMpa: 200000,
    widthMm: 100,
    thicknessMm: 8,
    lengthXAxisMm: 1200,
    effectiveLengthFactorKx: 1.0,
    lengthYAxisMm: 1200,
    effectiveLengthFactorKy: 1.0,
    edgeSupportType: "solid-bar-unsupported",
    factoredLoadDemandKn: 20,
  };

  const output = calculateSteelPlateCompression(input);

  // ry = 8 / sqrt(12) = 2.3094 mm
  // KL/ry = 1200 / 2.3094 = 519.6 > 200
  assert.equal(output.slenderness.slendernessPassed, false);
  assert.ok(output.slenderness.governingSlenderness > 200);
  assert.equal(output.status, "FAIL"); // Fails due to slenderness limit violation
  assert.ok(output.warnings.some((w) => w.includes("exceeds preferred maximum limit 200")));
});

test("all standard steel plate presets execute cleanly with valid outputs", () => {
  for (const [key, preset] of Object.entries(STEEL_PLATE_PRESETS)) {
    const output = calculateSteelPlateCompression(preset);
    assert.ok(output.capacity.factoredResistanceCrKn > 0, `Preset ${key} must yield positive capacity`);
    assert.ok(output.section.areaMm2 > 0, `Preset ${key} must yield positive area`);
    assert.ok(output.narrative.length >= 3, `Preset ${key} must include full narrative`);
  }
});

test("input boundary validation rejects invalid geometric and material values", () => {
  const invalidCases: Partial<SteelPlateCompressionInput>[] = [
    { widthMm: -100 },
    { thicknessMm: 0 },
    { yieldStrengthFyMpa: 0 },
    { elasticModulusEMpa: -200000 },
    { lengthXAxisMm: 0 },
    { effectiveLengthFactorKy: -1.0 },
    { factoredLoadDemandKn: -50 },
  ];

  for (const bad of invalidCases) {
    const candidate: SteelPlateCompressionInput = {
      standard: "CSA_S16",
      steelGrade: "CSA_350W",
      yieldStrengthFyMpa: 350,
      elasticModulusEMpa: 200000,
      widthMm: 200,
      thicknessMm: 16,
      lengthXAxisMm: 500,
      effectiveLengthFactorKx: 1.0,
      lengthYAxisMm: 500,
      effectiveLengthFactorKy: 1.0,
      edgeSupportType: "unstiffened",
      factoredLoadDemandKn: 100,
      ...bad,
    };

    const res = validateSteelPlateCompressionInput(candidate);
    assert.equal(res.valid, false, `Expected validation failure for ${JSON.stringify(bad)}`);
    assert.throws(
      () => calculateSteelPlateCompression(candidate),
      /Invalid steel plate compression input/,
    );
  }
});
