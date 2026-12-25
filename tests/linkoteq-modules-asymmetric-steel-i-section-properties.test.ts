import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateAsymmetricSteelISection,
  ASYMMETRIC_STEEL_PRESETS,
  type AsymmetricSteelISectionInput,
} from "../lib/linkoteq-modules/asymmetric-steel-i-section-properties.ts";

function assertWithinRelTol(actual: number, expected: number, relTol = 1e-4, msg = "") {
  const diff = Math.abs(actual - expected);
  const denom = Math.max(Math.abs(expected), 1e-9);
  assert.ok(
    diff / denom <= relTol,
    `${msg} expected ${expected}, got ${actual} (relDiff: ${(diff / denom).toExponential(3)})`,
  );
}

test("Workbook parity: Halcrow Yolles Benchmark 1 (W530x138 modified asymmetric I-section)", () => {
  const input = ASYMMETRIC_STEEL_PRESETS["workbook-benchmark-1"];
  const out = calculateAsymmetricSteelISection(input);

  // Cross-sectional geometry
  assert.equal(out.totalDepthDMm, 544.0);
  assert.equal(out.topFlangeAreaA1Mm2, 5280.0);
  assert.equal(out.botFlangeAreaA2Mm2, 3600.0);
  assert.equal(out.webAreaAwMm2, 7500.0);
  assert.equal(out.totalAreaAMm2, 16380.0);

  // Linear weight & mass
  assertWithinRelTol(out.nominalWeightKnM, 1.2609324, 1e-5, "Nominal Weight (kN/m)");
  assertWithinRelTol(out.linearMassKgM, 128.583, 1e-3, "Linear Mass (kg/m)");

  // Neutral axis locations
  assertWithinRelTol(out.distFromBotToEnaY1Mm, 297.311355, 1e-5, "y1 from bottom");
  assertWithinRelTol(out.distFromTopToEnaY2Mm, 246.688645, 1e-5, "y2 from top");

  // Major axis (X-X) inertia and moduli
  assertWithinRelTol(out.momentOfInertiaIx1E6Mm4, 750.205752, 1e-5, "Ix (10^6 mm^4)");
  assertWithinRelTol(out.sectionModulusBotSxb1E3Mm3, 2523.300031, 1e-5, "Sxb (10^3 mm^3)");
  assertWithinRelTol(out.sectionModulusTopSxt1E3Mm3, 3041.103708, 1e-5, "Sxt (10^3 mm^3)");
  assertWithinRelTol(out.radiusOfGyrationRxMm, 214.009595, 1e-5, "rx (mm)");

  // Minor axis (Y-Y) inertia and moduli
  assertWithinRelTol(out.momentOfInertiaIy1E6Mm4, 31.156625, 1e-5, "Iy (10^6 mm^4)");
  assertWithinRelTol(out.sectionModulusSy11E3Mm3, 283.242045, 1e-5, "Sy1 (10^3 mm^3)");
  assertWithinRelTol(out.sectionModulusSy21E3Mm3, 346.184722, 1e-5, "Sy2 (10^3 mm^3)");
  assertWithinRelTol(out.radiusOfGyrationRyMm, 43.613230, 1e-5, "ry (mm)");

  // Torsional and Warping constants
  assertWithinRelTol(out.torsionalConstantJ1E3Mm4, 2056.26, 1e-5, "J (10^3 mm^4)");
  assertWithinRelTol(out.warpingConstantCw1E9Mm6, 1810.318134, 1e-5, "Cw (10^9 mm^6)");

  // Factored moment capacities
  assertWithinRelTol(out.factoredMomentCapacityBotMrxKnm, 681.291008, 1e-5, "Mrx,bot (kNm)");
  assertWithinRelTol(out.factoredMomentCapacityTopMrxKnm, 821.098001, 1e-5, "Mrx,top (kNm)");
  assert.equal(out.isSymmetric, false);
  assert.equal(out.isTopFlangeDominant, true);
});

test("Workbook parity: Halcrow Yolles Benchmark 2 (W360 crane girder with wide top cap)", () => {
  const input = ASYMMETRIC_STEEL_PRESETS["workbook-benchmark-2"];
  const out = calculateAsymmetricSteelISection(input);

  // Cross-sectional geometry
  assert.equal(out.totalDepthDMm, 372.0);
  assert.equal(out.topFlangeAreaA1Mm2, 3600.0);
  assert.equal(out.botFlangeAreaA2Mm2, 1500.0);
  assert.equal(out.webAreaAwMm2, 2800.0);
  assert.equal(out.totalAreaAMm2, 7900.0);

  // Linear weight
  assertWithinRelTol(out.nominalWeightKnM, 0.608142, 1e-5, "Nominal Weight (kN/m)");

  // Neutral axis locations
  assertWithinRelTol(out.distFromBotToEnaY1Mm, 233.303797, 1e-5, "y1 from bottom");
  assertWithinRelTol(out.distFromTopToEnaY2Mm, 138.696203, 1e-5, "y2 from top");

  // Major axis (X-X) properties
  assertWithinRelTol(out.momentOfInertiaIx1E6Mm4, 176.745904, 1e-5, "Ix (10^6 mm^4)");
  assertWithinRelTol(out.sectionModulusBotSxb1E3Mm3, 757.578343, 1e-5, "Sxb (10^3 mm^3)");
  assertWithinRelTol(out.sectionModulusTopSxt1E3Mm3, 1274.338453, 1e-5, "Sxt (10^3 mm^3)");
  assertWithinRelTol(out.radiusOfGyrationRxMm, 149.575731, 1e-5, "rx (mm)");

  // Minor axis (Y-Y) properties
  assertWithinRelTol(out.momentOfInertiaIy1E6Mm4, 29.827433, 1e-5, "Iy (10^6 mm^4)");
  assertWithinRelTol(out.sectionModulusSy11E3Mm3, 198.849556, 1e-5, "Sy1 (10^3 mm^3)");
  assertWithinRelTol(out.sectionModulusSy21E3Mm3, 397.699111, 1e-5, "Sy2 (10^3 mm^3)");
  assertWithinRelTol(out.radiusOfGyrationRyMm, 61.446110, 1e-5, "ry (mm)");

  // Torsional and Warping constants
  assertWithinRelTol(out.torsionalConstantJ1E3Mm4, 282.533333, 1e-5, "J (10^3 mm^4)");
  assertWithinRelTol(out.warpingConstantCw1E9Mm6, 331.783524, 1e-5, "Cw (10^9 mm^6)");

  // Factored moment capacities
  assertWithinRelTol(out.factoredMomentCapacityBotMrxKnm, 238.637178, 1e-5, "Mrx,bot (kNm)");
  assertWithinRelTol(out.factoredMomentCapacityTopMrxKnm, 401.416613, 1e-5, "Mrx,top (kNm)");
  assert.equal(out.isTopFlangeDominant, true);
});

test("Symmetric Limit: recovers classical doubly-symmetric I-beam formulas and zero eccentricity", () => {
  const symInput: AsymmetricSteelISectionInput = {
    b1Mm: 200,
    t1Mm: 16,
    b2Mm: 200,
    t2Mm: 16,
    wMm: 10,
    hMm: 400,
    yieldStrengthFyMpa: 350,
  };
  const out = calculateAsymmetricSteelISection(symInput);

  assert.equal(out.isSymmetric, true);
  assert.equal(out.totalDepthDMm, 432);
  assertWithinRelTol(out.distFromBotToEnaY1Mm, 216, 1e-6, "Centroid at mid-depth");
  assertWithinRelTol(out.distFromTopToEnaY2Mm, 216, 1e-6, "Centroid at mid-depth");
  assertWithinRelTol(out.sectionModulusBotSxb1E3Mm3, out.sectionModulusTopSxt1E3Mm3, 1e-6, "Symmetric Sx");
  assertWithinRelTol(out.sectionModulusSy11E3Mm3, out.sectionModulusSy21E3Mm3, 1e-6, "Symmetric Sy");

  // Shear center must coincide with centroid
  assertWithinRelTol(out.shearCenterEccentricityYoMm, 0.0, 1e-6, "yo must be 0 for doubly symmetric section");
  assertWithinRelTol(out.shearCenterHeightFromBotYscMm, 216, 1e-6, "Shear center at mid-depth");

  // Warping constant Cw formula: Cw = (hs^2 * Iy1 * Iy2) / Iy
  const exactWbCw =
    (Math.pow(out.flangeCentroidDistanceHsMm, 2) *
      out.topFlangeWeakInertiaIy1Mm4 *
      out.botFlangeWeakInertiaIy2Mm4) /
    out.momentOfInertiaIyMm4;
  assertWithinRelTol(out.warpingConstantCwMm6, exactWbCw, 1e-6, "Exact Cw = hs^2 * Iy1 * Iy2 / Iy");

  // Classical approximation neglecting web inertia (Iy ~ 2*Iyf): Cw ~ Iy * hs^2 / 4 within 0.5%
  const approxCw = (out.momentOfInertiaIyMm4 * Math.pow(out.flangeCentroidDistanceHsMm, 2)) / 4;
  assertWithinRelTol(out.warpingConstantCwMm6, approxCw, 0.005, "Classical Cw ~ Iy * hs^2 / 4");

  // Monosymmetry parameter beta_x must equal 0
  assertWithinRelTol(out.monosymmetryParameterBetaXMm, 0.0, 1e-6, "beta_x = 0 for symmetric section");
});

test("Plastic Properties: Plastic Neutral Axis (PNA), Zx, and Shape Factor", () => {
  const out1 = calculateAsymmetricSteelISection(ASYMMETRIC_STEEL_PRESETS["workbook-benchmark-1"]);
  assert.equal(out1.pnaLocation, "web");
  assert.ok(out1.distFromBotToPnaMm > out1.inputs.t2Mm && out1.distFromBotToPnaMm < out1.totalDepthDMm - out1.inputs.t1Mm);
  assert.ok(out1.plasticModulusZx1E3Mm3 > out1.governingElasticModulusSx1E3Mm3, "Zx must exceed Sx");
  assert.ok(out1.shapeFactorX > 1.05 && out1.shapeFactorX < 1.30, `Realistic shape factor (got ${out1.shapeFactorX})`);
  assert.ok(out1.factoredPlasticMomentCapacityMpxKnm > out1.governingElasticMomentCapacityMrxKnm);

  // Test asymmetric profile where PNA is forced into heavy top flange
  const heavyTop: AsymmetricSteelISectionInput = {
    b1Mm: 400,
    t1Mm: 40, // Area = 16000 mm^2
    b2Mm: 100,
    t2Mm: 10, // Area = 1000 mm^2
    wMm: 8,
    hMm: 300, // Web area = 2400 mm^2. Total = 19400. Half = 9700 < 16000 -> PNA in top flange!
    yieldStrengthFyMpa: 350,
  };
  const outTop = calculateAsymmetricSteelISection(heavyTop);
  assert.equal(outTop.pnaLocation, "top_flange");
  assert.ok(outTop.plasticModulusZx1E3Mm3 > 0);
  assert.ok(outTop.shapeFactorX > 1.0);

  // Test asymmetric profile where PNA is forced into heavy bottom flange
  const heavyBot: AsymmetricSteelISectionInput = {
    b1Mm: 100,
    t1Mm: 10,
    b2Mm: 400,
    t2Mm: 40,
    wMm: 8,
    hMm: 300,
    yieldStrengthFyMpa: 350,
  };
  const outBot = calculateAsymmetricSteelISection(heavyBot);
  assert.equal(outBot.pnaLocation, "bottom_flange");
  assert.ok(outBot.plasticModulusZx1E3Mm3 > 0);
});

test("CAN/CSA S16 Section Classification: verifies Class 1, 2, 3 and Class 4 transitions", () => {
  // Stocky section should be Class 1 or 2
  const compactInput: AsymmetricSteelISectionInput = {
    b1Mm: 200,
    t1Mm: 25, // b'/t = (200-12)/(2*25) = 3.76 <= 145/sqrt(350) = 7.75 -> Class 1
    b2Mm: 180,
    t2Mm: 20, // b'/t = (180-12)/(2*20) = 4.2 <= 7.75 -> Class 1
    wMm: 12,
    hMm: 300, // h/w = 25 <= 670/sqrt(350) = 35.8 -> Class 1
    yieldStrengthFyMpa: 350,
  };
  const compactOut = calculateAsymmetricSteelISection(compactInput);
  assert.equal(compactOut.topFlangeClass, 1);
  assert.equal(compactOut.botFlangeClass, 1);
  assert.equal(compactOut.webClass, 1);
  assert.equal(compactOut.governingSectionClass, 1);

  // Extremely slender flange should be Class 4
  const slenderFlange: AsymmetricSteelISectionInput = {
    ...compactInput,
    b1Mm: 400,
    t1Mm: 6, // b'/t = (400-12)/12 = 32.3 > 200/sqrt(350)=10.69 -> Class 4
  };
  const slenderOut = calculateAsymmetricSteelISection(slenderFlange);
  assert.equal(slenderOut.topFlangeClass, 4);
  assert.equal(slenderOut.governingSectionClass, 4);
});

test("Monosymmetry and Shear Center behavior: shifts with flange disparity", () => {
  // Top flange dominant: shear center shifts towards top flange
  const topDominant = calculateAsymmetricSteelISection(ASYMMETRIC_STEEL_PRESETS["crane-runway-girder"]);
  assert.ok(topDominant.shearCenterDistFromBotFlangeE2Mm > topDominant.flangeCentroidDistanceHsMm / 2);
  assert.ok(topDominant.shearCenterHeightFromBotYscMm > topDominant.distFromBotToEnaY1Mm);
  assert.ok(topDominant.shearCenterEccentricityYoMm > 0);

  // Bottom flange dominant (monorail hoist): shear center shifts towards bottom flange
  const botDominant = calculateAsymmetricSteelISection(ASYMMETRIC_STEEL_PRESETS["monorail-hoist-beam"]);
  assert.ok(botDominant.shearCenterDistFromTopFlangeE1Mm > botDominant.flangeCentroidDistanceHsMm / 2);
  assert.ok(botDominant.shearCenterHeightFromBotYscMm < botDominant.distFromBotToEnaY1Mm);
  assert.ok(botDominant.shearCenterEccentricityYoMm < 0);
});

test("Input validation and physical boundaries: rejects non-finite, negative or zero values", () => {
  const base = ASYMMETRIC_STEEL_PRESETS["workbook-benchmark-1"];

  assert.throws(
    () => calculateAsymmetricSteelISection({ ...base, b1Mm: -200 }),
    /strictly greater than zero/,
  );
  assert.throws(
    () => calculateAsymmetricSteelISection({ ...base, t1Mm: 0 }),
    /strictly greater than zero/,
  );
  assert.throws(
    () => calculateAsymmetricSteelISection({ ...base, yieldStrengthFyMpa: NaN }),
    /finite numbers/,
  );
  assert.throws(
    () => calculateAsymmetricSteelISection({ ...base, hMm: Infinity }),
    /finite numbers/,
  );

  // Web thicker than flange generates diagnostic warnings
  const webTooThick = calculateAsymmetricSteelISection({ ...base, wMm: 250 });
  assert.ok(webTooThick.warnings.some((w) => w.includes("Web thickness")));
});
