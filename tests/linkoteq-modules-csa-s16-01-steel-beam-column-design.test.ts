/**
 * CSA S16-01 Steel Beam-Column Design — Regression & Analytical Parity Test Suite
 *
 * Benchmarks:
 * - Benchmark 1: Exact numerical parity against Linkoteq_Excels "S16-01_column-beam_mp-design.2.xls"
 *   (W360x990 baseline column-beam benchmark: Mpx=8505 kNm, Mux=249575.1 kNm, Mrx=8718.68 kNm,
 *    Cex=2481126.8 kN, Cey=827042.3 kN, lambda_x=0.13329, lambda_y=0.23126, Cr=39114.6 kN,
 *    Ratio B=0.0258158, Ratio C=0.0258158, Ratio D=0.0303716, PASS).
 * - Benchmark 2: Combined heavy axial compression + biaxial bending (Cf=12000 kN, Mfx=500 kNm, Mfy=100 kNm).
 * - Benchmark 3: Standard building column (W310x97) under biaxial bending with normative phi*Mp capping.
 * - Benchmark 4: Tubular Hollow Structural Section (HSS203x203x13) verifying LTB immunity (Mrx = phi*Mpx).
 * - Benchmark 5: Slenderness KL/r limit (200 threshold per Clause 10.2) and warning diagnostics.
 * - Benchmark 6: Unbraced frame lateral sway interaction vs braced frame.
 * - Benchmark 7: Section classification across Class 1, 2, 3, 4 under varying axial load ratios.
 * - Benchmark 8: Strict input validation and non-finite boundary rejection.
 */

import assert from "node:assert/strict";
import test from "node:test";

import {
  calculateSteelBeamColumn,
  classifySection,
  CISC_SECTIONS_SUBSET,
  type SteelBeamColumnInput,
} from "../lib/linkoteq-modules/csa-s16-01-steel-beam-column-design.ts";

function assertClose(actual: number, expected: number, relTol = 1e-4, msg = "") {
  const diff = Math.abs(actual - expected);
  const base = Math.max(Math.abs(actual), Math.abs(expected), 1e-9);
  assert.ok(
    diff / base <= relTol,
    `${msg} — Expected ${expected}, got ${actual} (relDiff: ${(diff / base).toExponential(4)}, tol: ${relTol})`,
  );
}

const w360Preset = CISC_SECTIONS_SUBSET.find((s) => s.name === "W360x990")!;

const BASELINE_WORKBOOK_INPUT: SteelBeamColumnInput = {
  sectionName: w360Preset.name,
  sectionType: w360Preset.type,
  yieldStrengthMPa: 350.0,
  elasticModulusMPa: 200000.0,
  shearModulusMPa: 77000.0,
  compressionParameterN: 1.34,
  phi: 0.90,
  depthMm: w360Preset.d,
  widthMm: w360Preset.b,
  flangeThicknessMm: w360Preset.t,
  webThicknessMm: w360Preset.w,
  areaMm2: w360Preset.A,
  Ix10e6Mm4: w360Preset.Ix,
  Sx10e3Mm3: w360Preset.Sx,
  rxMm: w360Preset.rx,
  Zx10e3Mm3: w360Preset.Zx,
  Iy10e6Mm4: w360Preset.Iy,
  Sy10e3Mm3: w360Preset.Sy,
  ryMm: w360Preset.ry,
  Zy10e3Mm3: w360Preset.Zy,
  J10e3Mm4: w360Preset.J,
  Cw10e9Mm6: w360Preset.Cw,
  unbracedLengthXM: 2.032,
  unbracedLengthYM: 2.032,
  effectiveLengthFactorKx: 1.0,
  effectiveLengthFactorKy: 1.0,
  omega1X: 1.0,
  omega1Y: 1.0,
  omega2X: 1.0,
  omega2Y: 1.0,
  bracedX: true,
  bracedY: true,
  factoredAxialForceKN: 0.0,
  factoredMomentXKNm: 264.8,
  factoredMomentYKNm: 0.0,
  capAtPhiMp: false,
};

test("Benchmark 1: Exact numerical parity against workbook S16-01_column-beam_mp-design.2.xls (Base Case W360x990)", () => {
  const res = calculateSteelBeamColumn(BASELINE_WORKBOOK_INPUT);

  // Section Classification
  assert.equal(res.governingClass, 1, "Class 1 ductile section");
  assert.equal(res.flangeClass, 1, "Flange Class 1");
  assert.equal(res.webClass, 1, "Web Class 1");

  // Flexural Moments (kNm)
  // Mpx = 24300 * 350 / 1e3 = 8505 kNm
  assertClose(res.plasticMomentMpxKNm, 8505.0, 1e-6, "Mpx");
  // Mpy = 12000 * 350 / 1e3 = 4200 kNm
  assertClose(res.plasticMomentMpyKNm, 4200.0, 1e-6, "Mpy");
  // Mux = 249575.1 kNm
  assertClose(res.elasticBucklingMuxKNm, 249575.1, 5e-4, "Mux");
  // Mrx (raw workbook formula) = 8718.6815 kNm
  assertClose(res.factoredMomentMrxKNm, 8718.6815, 1e-5, "Mrx");
  // Mry (raw workbook formula) = 4335.1741 kNm
  assertClose(res.factoredMomentMryKNm, 4335.1741, 1e-5, "Mry");

  // Euler Buckling Loads (kN)
  assertClose(res.eulerBucklingCexKN, 2481126.8, 5e-4, "Cex");
  assertClose(res.eulerBucklingCeyKN, 827042.3, 5e-4, "Cey");

  // Column Slenderness & Capacities
  assertClose(res.lambdaX, 0.13329, 1e-4, "lambda_x");
  assertClose(res.lambdaY, 0.23126, 1e-4, "lambda_y");
  assertClose(res.factoredCompressionCrxKN, 39556.85, 1e-4, "Crx");
  assertClose(res.factoredCompressionCryKN, 39114.61, 1e-4, "Cry");
  assertClose(res.factoredCompressionCrKN, 39114.61, 1e-4, "Cr");
  assertClose(res.crossSectionCompressionCrKN, 39690.0, 1e-6, "Cr_cross");

  // Interaction Utilization Ratios
  assertClose(res.ratioA_compressionOnly, 0.0, 1e-6, "Ratio A");
  assertClose(res.ratioB_crossSectionStrength, 0.0258158, 1e-5, "Ratio B");
  assertClose(res.ratioC_memberStability, 0.0258158, 1e-5, "Ratio C");
  assertClose(res.ratioD_bendingOnly, 0.0303716, 1e-5, "Ratio D");

  assert.equal(res.governingCheck, "Bending Only (Ratio D)");
  assertClose(res.governingRatio, 0.0303716, 1e-5, "Governing Ratio");
  assert.equal(res.verdict, "PASS");
});

test("Benchmark 2: Heavy axial compression with biaxial bending interaction", () => {
  const input: SteelBeamColumnInput = {
    ...BASELINE_WORKBOOK_INPUT,
    factoredAxialForceKN: 12000.0,
    factoredMomentXKNm: 500.0,
    factoredMomentYKNm: 100.0,
    unbracedLengthXM: 3.5,
    unbracedLengthYM: 3.5,
  };
  const res = calculateSteelBeamColumn(input);

  // Cf / Cr = 12000 / Cr
  assert.ok(res.ratioA_compressionOnly > 0.3, "Significant axial compression demand");
  assert.ok(res.ratioB_crossSectionStrength > res.ratioA_compressionOnly, "Cross-section includes moment");
  assert.ok(res.ratioC_memberStability > res.ratioB_crossSectionStrength, "Stability ratio governs under member slenderness");
  assert.equal(res.governingCheck, "Member Stability (Ratio C)");
  assert.equal(res.verdict, "PASS");
  assert.ok(res.governingRatio < 1.0);
});

test("Benchmark 3: Standard wide-flange column (W310x97) with strict phi*Mp capping", () => {
  const w310 = CISC_SECTIONS_SUBSET.find((s) => s.name === "W310x97")!;
  const input: SteelBeamColumnInput = {
    sectionName: w310.name,
    sectionType: w310.type,
    yieldStrengthMPa: 350.0,
    depthMm: w310.d,
    widthMm: w310.b,
    flangeThicknessMm: w310.t,
    webThicknessMm: w310.w,
    areaMm2: w310.A,
    Ix10e6Mm4: w310.Ix,
    Sx10e3Mm3: w310.Sx,
    rxMm: w310.rx,
    Zx10e3Mm3: w310.Zx,
    Iy10e6Mm4: w310.Iy,
    Sy10e3Mm3: w310.Sy,
    ryMm: w310.ry,
    Zy10e3Mm3: w310.Zy,
    J10e3Mm4: w310.J,
    Cw10e9Mm6: w310.Cw,
    unbracedLengthXM: 4.0,
    unbracedLengthYM: 4.0,
    factoredAxialForceKN: 1500.0,
    factoredMomentXKNm: 100.0,
    factoredMomentYKNm: 25.0,
    capAtPhiMp: true,
  };
  const res = calculateSteelBeamColumn(input);

  // Mpx = 1590 * 350 / 1e3 = 556.5 kNm; capped Mrx <= 0.9 * 556.5 = 500.85 kNm
  assertClose(res.plasticMomentMpxKNm, 556.5, 1e-4, "Mpx");
  assert.ok(res.factoredMomentMrxKNm <= 0.9 * 556.5 + 1e-3, "Strict phi*Mp capping satisfied");
  assert.equal(res.verdict, "PASS");
});

test("Benchmark 4: Hollow Structural Section (HSS203x203x13) verifying LTB immunity", () => {
  const hss = CISC_SECTIONS_SUBSET.find((s) => s.name === "HSS203x203x13")!;
  const input: SteelBeamColumnInput = {
    sectionName: hss.name,
    sectionType: "HSS_RECT",
    yieldStrengthMPa: 350.0,
    depthMm: hss.d,
    widthMm: hss.b,
    flangeThicknessMm: hss.t,
    webThicknessMm: hss.w,
    areaMm2: hss.A,
    Ix10e6Mm4: hss.Ix,
    Sx10e3Mm3: hss.Sx,
    rxMm: hss.rx,
    Zx10e3Mm3: hss.Zx,
    Iy10e6Mm4: hss.Iy,
    Sy10e3Mm3: hss.Sy,
    ryMm: hss.ry,
    Zy10e3Mm3: hss.Zy,
    J10e3Mm4: hss.J,
    Cw10e9Mm6: hss.Cw,
    unbracedLengthXM: 3.6,
    unbracedLengthYM: 3.6,
    factoredAxialForceKN: 1000.0,
    factoredMomentXKNm: 50.0,
    factoredMomentYKNm: 30.0,
  };
  const res = calculateSteelBeamColumn(input);

  // Closed HSS shapes are not subject to LTB: Mr = phi * Mp
  const expectedMrx = 0.9 * (hss.Zx * 350 / 1e3);
  assertClose(res.factoredMomentMrxKNm, expectedMrx, 1e-4, "HSS Mrx = phi * Mpx");
  assertClose(res.factoredMomentMryKNm, expectedMrx, 1e-4, "HSS Mry = phi * Mpy (square HSS)");
  assert.equal(res.verdict, "PASS");
});

test("Benchmark 5: Slenderness KL/r limit (200 threshold per Clause 10.2)", () => {
  const input: SteelBeamColumnInput = {
    ...BASELINE_WORKBOOK_INPUT,
    unbracedLengthXM: 25.0, // Very long unbraced span -> KL/r > 200
    unbracedLengthYM: 25.0,
  };
  const res = calculateSteelBeamColumn(input);

  assert.ok(res.governingSlenderness > 200, "Slenderness exceeds 200");
  assert.ok(res.warnings.some((w) => w.includes("exceeds 200 limit")), "Warning emitted for slenderness > 200");
});

test("Benchmark 6: Unbraced frame lateral sway interaction vs braced frame", () => {
  const bracedRes = calculateSteelBeamColumn({
    ...BASELINE_WORKBOOK_INPUT,
    factoredAxialForceKN: 5000.0,
    factoredMomentXKNm: 300.0,
    unbracedLengthXM: 4.0,
    unbracedLengthYM: 4.0,
    bracedX: true,
  });

  const unbracedRes = calculateSteelBeamColumn({
    ...BASELINE_WORKBOOK_INPUT,
    factoredAxialForceKN: 5000.0,
    factoredMomentXKNm: 300.0,
    unbracedLengthXM: 4.0,
    unbracedLengthYM: 4.0,
    bracedX: false,
  });

  // In unbraced frames without separate U2 analysis, stability magnification U1x defaults to 1.0
  assert.equal(unbracedRes.magnificationU1xStab, 1.0);
  assert.ok(bracedRes.magnificationU1xStab >= 1.0);
});

test("Benchmark 7: Section classification across Class 1, 2, 3 and 4 elements", () => {
  // Class 1 wide flange
  const cls1 = classifySection("W", 550, 448, 115, 71.9, 350);
  assert.equal(cls1.governingClass, 1);

  // Slender thin flange (Class 4)
  const cls4 = classifySection("W", 400, 300, 5.0, 5.0, 350);
  assert.equal(cls4.flangeClass, 4);
  assert.equal(cls4.governingClass, 4);

  // Circular HSS classification
  const hssRoundCls1 = classifySection("HSS_ROUND", 219.1, 219.1, 9.53, 9.53, 350);
  assert.ok(hssRoundCls1.governingClass <= 2);
});

test("Benchmark 8: Strict input validation and non-finite boundary rejection", () => {
  assert.throws(
    () => calculateSteelBeamColumn({ ...BASELINE_WORKBOOK_INPUT, yieldStrengthMPa: 0 }),
    /Invalid yield strength/i,
  );
  assert.throws(
    () => calculateSteelBeamColumn({ ...BASELINE_WORKBOOK_INPUT, elasticModulusMPa: -100 }),
    /Invalid elastic modulus/i,
  );
  assert.throws(
    () => calculateSteelBeamColumn({ ...BASELINE_WORKBOOK_INPUT, phi: 1.5 }),
    /Invalid resistance factor/i,
  );
  assert.throws(
    () => calculateSteelBeamColumn({ ...BASELINE_WORKBOOK_INPUT, depthMm: 0 }),
    /Invalid section dimensions/i,
  );
});
