import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateSteelTeeProperties,
  STEEL_TEE_BENCHMARKS,
  validateSteelTeeInput,
  type SteelTeeInput,
} from "../lib/linkoteq-modules/steel-tee-section-properties.ts";

function relErr(actual: number, expected: number): number {
  if (expected === 0) return Math.abs(actual);
  return Math.abs((actual - expected) / expected);
}

test("Benchmark 1: 100% exact parity with Halcrow Yolles Column C2 baseline (tall slim tee)", () => {
  const bm = STEEL_TEE_BENCHMARKS[0];
  const res = calculateSteelTeeProperties(bm.input);

  assert.equal(res.dMinusTMm, bm.expected.dMinusTMm);
  assert.equal(res.bMinusWMm, bm.expected.bMinusWMm);
  assert.equal(res.areaMm2, bm.expected.areaMm2);

  assert.ok(relErr(res.linearWeightKnM, bm.expected.linearWeightKnM) < 1e-6);
  assert.ok(relErr(res.elasticNeutralAxisYMm, bm.expected.elasticNeutralAxisYMm) < 1e-6);
  assert.ok(relErr(res.momentOfInertiaIx10e6Mm4, bm.expected.momentOfInertiaIx10e6Mm4) < 1e-6);
  assert.ok(relErr(res.sectionModulusSxt10e3Mm3, bm.expected.sectionModulusSxt10e3Mm3) < 1e-6);
  assert.ok(relErr(res.sectionModulusSxb10e3Mm3, bm.expected.sectionModulusSxb10e3Mm3) < 1e-6);
  assert.ok(relErr(res.radiusOfGyrationRxMm, bm.expected.radiusOfGyrationRxMm) < 1e-6);

  assert.equal(res.pnaLocation, "Web");
  assert.ok(relErr(res.plasticNeutralAxisXPrimeMm, bm.expected.plasticNeutralAxisXPrimeMm) < 1e-6);
  assert.ok(relErr(res.plasticSectionModulusZx10e3Mm3, bm.expected.plasticSectionModulusZx10e3Mm3) < 1e-6);

  assert.ok(relErr(res.momentOfInertiaIy10e6Mm4, bm.expected.momentOfInertiaIy10e6Mm4) < 1e-6);
  assert.ok(relErr(res.sectionModulusSy10e3Mm3, bm.expected.sectionModulusSy10e3Mm3) < 1e-6);
  assert.ok(relErr(res.radiusOfGyrationRyMm, bm.expected.radiusOfGyrationRyMm) < 1e-6);
  assert.ok(relErr(res.plasticSectionModulusZy10e3Mm3, bm.expected.plasticSectionModulusZy10e3Mm3) < 1e-6);

  assert.ok(relErr(res.torsionalConstantJ10e3Mm4, bm.expected.torsionalConstantJ10e3Mm4) < 1e-6);
  assert.ok(relErr(res.warpingConstantCw10e6Mm6, bm.expected.warpingConstantCw10e6Mm6) < 1e-6);
});

test("Benchmark 2: 100% exact parity with Halcrow Yolles Column C3 baseline (heavy flange/web tee)", () => {
  const bm = STEEL_TEE_BENCHMARKS[1];
  const res = calculateSteelTeeProperties(bm.input);

  assert.equal(res.dMinusTMm, bm.expected.dMinusTMm);
  assert.equal(res.bMinusWMm, bm.expected.bMinusWMm);
  assert.equal(res.areaMm2, bm.expected.areaMm2);

  assert.ok(relErr(res.linearWeightKnM, bm.expected.linearWeightKnM) < 1e-6);
  assert.ok(relErr(res.elasticNeutralAxisYMm, bm.expected.elasticNeutralAxisYMm) < 1e-6);
  assert.ok(relErr(res.momentOfInertiaIx10e6Mm4, bm.expected.momentOfInertiaIx10e6Mm4) < 1e-6);
  assert.ok(relErr(res.sectionModulusSxt10e3Mm3, bm.expected.sectionModulusSxt10e3Mm3) < 1e-6);
  assert.ok(relErr(res.sectionModulusSxb10e3Mm3, bm.expected.sectionModulusSxb10e3Mm3) < 1e-6);
  assert.ok(relErr(res.radiusOfGyrationRxMm, bm.expected.radiusOfGyrationRxMm) < 1e-6);

  assert.equal(res.pnaLocation, "Web");
  assert.ok(relErr(res.plasticNeutralAxisXPrimeMm, bm.expected.plasticNeutralAxisXPrimeMm) < 1e-6);
  assert.ok(relErr(res.plasticSectionModulusZx10e3Mm3, bm.expected.plasticSectionModulusZx10e3Mm3) < 1e-6);

  assert.ok(relErr(res.momentOfInertiaIy10e6Mm4, bm.expected.momentOfInertiaIy10e6Mm4) < 1e-6);
  assert.ok(relErr(res.sectionModulusSy10e3Mm3, bm.expected.sectionModulusSy10e3Mm3) < 1e-6);
  assert.ok(relErr(res.radiusOfGyrationRyMm, bm.expected.radiusOfGyrationRyMm) < 1e-6);
  assert.ok(relErr(res.plasticSectionModulusZy10e3Mm3, bm.expected.plasticSectionModulusZy10e3Mm3) < 1e-6);

  assert.ok(relErr(res.torsionalConstantJ10e3Mm4, bm.expected.torsionalConstantJ10e3Mm4) < 1e-6);
  assert.ok(relErr(res.warpingConstantCw10e6Mm6, bm.expected.warpingConstantCw10e6Mm6) < 1e-6);
});

test("Benchmark 3: 100% exact parity with Halcrow Yolles Column C4 baseline (wide flange shallow tee)", () => {
  const bm = STEEL_TEE_BENCHMARKS[2];
  const res = calculateSteelTeeProperties(bm.input);

  assert.equal(res.dMinusTMm, bm.expected.dMinusTMm);
  assert.equal(res.bMinusWMm, bm.expected.bMinusWMm);
  assert.equal(res.areaMm2, bm.expected.areaMm2);

  assert.ok(relErr(res.linearWeightKnM, bm.expected.linearWeightKnM) < 1e-6);
  assert.ok(relErr(res.elasticNeutralAxisYMm, bm.expected.elasticNeutralAxisYMm) < 1e-6);
  assert.ok(relErr(res.momentOfInertiaIx10e6Mm4, bm.expected.momentOfInertiaIx10e6Mm4) < 1e-6);
  assert.ok(relErr(res.sectionModulusSxt10e3Mm3, bm.expected.sectionModulusSxt10e3Mm3) < 1e-6);
  assert.ok(relErr(res.sectionModulusSxb10e3Mm3, bm.expected.sectionModulusSxb10e3Mm3) < 1e-6);
  assert.ok(relErr(res.radiusOfGyrationRxMm, bm.expected.radiusOfGyrationRxMm) < 1e-6);

  assert.equal(res.pnaLocation, "Web");
  assert.ok(relErr(res.plasticNeutralAxisXPrimeMm, bm.expected.plasticNeutralAxisXPrimeMm) < 1e-6);
  assert.ok(relErr(res.plasticSectionModulusZx10e3Mm3, bm.expected.plasticSectionModulusZx10e3Mm3) < 1e-6);

  assert.ok(relErr(res.momentOfInertiaIy10e6Mm4, bm.expected.momentOfInertiaIy10e6Mm4) < 1e-6);
  assert.ok(relErr(res.sectionModulusSy10e3Mm3, bm.expected.sectionModulusSy10e3Mm3) < 1e-6);
  assert.ok(relErr(res.radiusOfGyrationRyMm, bm.expected.radiusOfGyrationRyMm) < 1e-6);
  assert.ok(relErr(res.plasticSectionModulusZy10e3Mm3, bm.expected.plasticSectionModulusZy10e3Mm3) < 1e-6);

  assert.ok(relErr(res.torsionalConstantJ10e3Mm4, bm.expected.torsionalConstantJ10e3Mm4) < 1e-6);
  assert.ok(relErr(res.warpingConstantCw10e6Mm6, bm.expected.warpingConstantCw10e6Mm6) < 1e-6);
});

test("Benchmark 4: Standard Canadian WT section verification (WT150x22.5)", () => {
  const bm = STEEL_TEE_BENCHMARKS[3];
  const res = calculateSteelTeeProperties(bm.input);

  assert.equal(res.dMinusTMm, bm.expected.dMinusTMm);
  assert.equal(res.bMinusWMm, bm.expected.bMinusWMm);
  assert.equal(res.areaMm2, bm.expected.areaMm2);

  assert.ok(relErr(res.linearWeightKnM, bm.expected.linearWeightKnM) < 1e-6);
  assert.ok(relErr(res.elasticNeutralAxisYMm, bm.expected.elasticNeutralAxisYMm) < 1e-6);
  assert.ok(relErr(res.momentOfInertiaIx10e6Mm4, bm.expected.momentOfInertiaIx10e6Mm4) < 1e-6);
  assert.ok(relErr(res.sectionModulusSxt10e3Mm3, bm.expected.sectionModulusSxt10e3Mm3) < 1e-6);
  assert.ok(relErr(res.sectionModulusSxb10e3Mm3, bm.expected.sectionModulusSxb10e3Mm3) < 1e-6);
  assert.ok(relErr(res.radiusOfGyrationRxMm, bm.expected.radiusOfGyrationRxMm) < 1e-6);

  assert.equal(res.pnaLocation, "Flange");
  assert.ok(relErr(res.plasticNeutralAxisXPrimeMm, bm.expected.plasticNeutralAxisXPrimeMm) < 1e-6);
  assert.ok(relErr(res.plasticSectionModulusZx10e3Mm3, bm.expected.plasticSectionModulusZx10e3Mm3) < 1e-6);

  assert.ok(relErr(res.momentOfInertiaIy10e6Mm4, bm.expected.momentOfInertiaIy10e6Mm4) < 1e-6);
  assert.ok(relErr(res.sectionModulusSy10e3Mm3, bm.expected.sectionModulusSy10e3Mm3) < 1e-6);
  assert.ok(relErr(res.radiusOfGyrationRyMm, bm.expected.radiusOfGyrationRyMm) < 1e-6);
  assert.ok(relErr(res.plasticSectionModulusZy10e3Mm3, bm.expected.plasticSectionModulusZy10e3Mm3) < 1e-6);

  assert.ok(relErr(res.torsionalConstantJ10e3Mm4, bm.expected.torsionalConstantJ10e3Mm4) < 1e-6);
  assert.ok(relErr(res.warpingConstantCw10e6Mm6, bm.expected.warpingConstantCw10e6Mm6) < 1e-6);
});

test("Plastic neutral axis: correct branch when PNA lies in the flange", () => {
  // Tee with massive flange and thin short stem so flange area > half area
  // b = 400, t = 30 -> Flange area = 12000 mm²
  // d = 80, w = 10 -> Stem depth d-t = 50 mm, Stem area = 50 * 10 = 500 mm²
  // Total area = 12500 mm², Half area = 6250 mm²
  // Stem area (500) < half area (6250), so PNA lies in the FLANGE!
  const flangeInput: SteelTeeInput = {
    flangeWidthBMm: 400.0,
    flangeThicknessTMm: 30.0,
    totalDepthDMm: 80.0,
    webThicknessWMm: 10.0,
    yieldStrengthFyMpa: 350.0,
  };

  const res = calculateSteelTeeProperties(flangeInput);
  assert.equal(res.pnaLocation, "Flange");

  // Half area = 6250 mm²
  // From top of flange: y_pna_top = 6250 / 400 = 15.625 mm
  // x' from bottom of stem = d - y_pna_top = 80 - 15.625 = 64.375 mm
  assert.ok(relErr(res.plasticNeutralAxisXPrimeMm, 64.375) < 1e-6);

  // Zx calculation check:
  // Top flange above PNA: 400 * 15.625² / 2 = 48828.125
  // Lower flange below PNA: 400 * (30 - 15.625)² / 2 = 400 * 14.375² / 2 = 41328.125
  // Stem: 500 mm² * (64.375 - 25) = 500 * 39.375 = 19687.5
  // Total Zx = 48828.125 + 41328.125 + 19687.5 = 109843.75 mm³ = 109.84375 10³ mm³
  assert.ok(relErr(res.plasticSectionModulusZx10e3Mm3, 109.84375) < 1e-6);
});

test("CAN/CSA S16 section classification limits and governing class determination", () => {
  // Test compact Class 1 section: b=120, t=16, d=200, w=15, Fy=300
  // sqrt(Fy) = 17.3205
  // Flange b_el / t = (120/2) / 16 = 3.75 <= 145 / 17.3205 = 8.37 (Class 1)
  // Stem (d-t)/w = (200-16)/15 = 184/15 = 12.27 <= 340 / 17.3205 = 19.63 (Class 1)
  const compactInput: SteelTeeInput = {
    flangeWidthBMm: 120.0,
    flangeThicknessTMm: 16.0,
    totalDepthDMm: 200.0,
    webThicknessWMm: 15.0,
    yieldStrengthFyMpa: 300.0,
  };
  const resCompact = calculateSteelTeeProperties(compactInput);
  assert.equal(resCompact.flangeClass, 1);
  assert.equal(resCompact.stemClass, 1);
  assert.equal(resCompact.governingClass, 1);

  // Test slender stem section: d=500, t=10, w=4, Fy=300
  // Stem (500-10)/4 = 490/4 = 122.5 > 420 / 17.3205 = 24.25 (Class 4 slender stem)
  const slenderInput: SteelTeeInput = {
    flangeWidthBMm: 120.0,
    flangeThicknessTMm: 10.0,
    totalDepthDMm: 500.0,
    webThicknessWMm: 4.0,
    yieldStrengthFyMpa: 300.0,
  };
  const resSlender = calculateSteelTeeProperties(slenderInput);
  assert.equal(resSlender.stemClass, 4);
  assert.equal(resSlender.governingClass, 4);
});

test("Factored flexural resistance Mrx evaluates per CSA S16 with phi = 0.90", () => {
  const bm1 = STEEL_TEE_BENCHMARKS[0];
  const res = calculateSteelTeeProperties(bm1.input);

  // BM1 has stem (440-8)/5 = 86.4 (Class 4 stem)
  // Check that Mrx is strictly positive and finite
  assert.ok(res.factoredFlexuralResistanceMrxKnm > 0);
  assert.ok(Number.isFinite(res.factoredFlexuralResistanceMrxKnm));

  // For a Class 1 section: Mrx = phi * Zx * Fy
  const class1Input: SteelTeeInput = {
    flangeWidthBMm: 120.0,
    flangeThicknessTMm: 16.0,
    totalDepthDMm: 200.0,
    webThicknessWMm: 15.0,
    yieldStrengthFyMpa: 350.0,
  };
  const resC1 = calculateSteelTeeProperties(class1Input);
  assert.equal(resC1.governingClass, 1);
  const expectedMrx = 0.90 * (resC1.plasticSectionModulusZx10e3Mm3 * 1e3) * 350.0 * 1e-6;
  assert.ok(relErr(resC1.factoredFlexuralResistanceMrxKnm, expectedMrx) < 1e-6);
});

test("Input validation rejects non-positive, non-finite, and incompatible dimensions", () => {
  // Non-positive flange width
  assert.throws(() => calculateSteelTeeProperties({
    flangeWidthBMm: 0, flangeThicknessTMm: 10, totalDepthDMm: 200, webThicknessWMm: 10
  }), /flange width b must be strictly positive/i);

  // Non-positive thickness
  assert.throws(() => calculateSteelTeeProperties({
    flangeWidthBMm: 150, flangeThicknessTMm: -5, totalDepthDMm: 200, webThicknessWMm: 10
  }), /flange thickness t must be strictly positive/i);

  // Flange thickness >= depth
  assert.throws(() => calculateSteelTeeProperties({
    flangeWidthBMm: 150, flangeThicknessTMm: 200, totalDepthDMm: 200, webThicknessWMm: 10
  }), /flange thickness t .* must be strictly less than total depth d/i);

  // Web thickness >= flange width
  assert.throws(() => calculateSteelTeeProperties({
    flangeWidthBMm: 100, flangeThicknessTMm: 10, totalDepthDMm: 200, webThicknessWMm: 100
  }), /web thickness w .* must be strictly less than flange width b/i);

  // Non-finite
  assert.throws(() => calculateSteelTeeProperties({
    flangeWidthBMm: NaN, flangeThicknessTMm: 10, totalDepthDMm: 200, webThicknessWMm: 10
  }), /all dimensions and material parameters must be finite/i);
});
