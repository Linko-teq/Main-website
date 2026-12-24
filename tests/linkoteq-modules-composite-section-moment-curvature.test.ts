import assert from "node:assert/strict";
import test from "node:test";

import {
  calculateCompositeSectionMomentCurvature,
  COMPOSITE_SECTION_PRESETS,
  DEFAULT_COMPOSITE_INPUTS,
  evaluateConcreteStress,
  evaluatePrestressStress,
  evaluateRebarStress,
  type CompositeSectionMomentCurvatureInput,
} from "../lib/linkoteq-modules/composite-section-moment-curvature.ts";

test("constitutive material models evaluate stresses accurately per engineering mechanics", () => {
  // Concrete compression
  const ec = 4700 * Math.sqrt(30);
  const stressPeak = evaluateConcreteStress(0.002, 30, "HOGNESTAD", ec);
  assert.ok(stressPeak > 28 && stressPeak <= 30.1, `Expected peak ~30 MPa, got ${stressPeak}`);

  const stressCrush = evaluateConcreteStress(0.0035, 30, "HOGNESTAD", ec);
  assert.ok(stressCrush >= 0.85 * 30 - 0.1 && stressCrush <= 30, `Expected descending stress, got ${stressCrush}`);

  // Rebar bilinear
  const stressElastic = evaluateRebarStress(0.001, 400, 200000, 0.01);
  assert.equal(stressElastic, 200);

  const stressYield = evaluateRebarStress(0.002, 400, 200000, 0.01);
  assert.equal(stressYield, 400);

  const stressPlastic = evaluateRebarStress(0.004, 400, 200000, 0.01);
  assert.ok(stressPlastic > 400 && stressPlastic <= 405, `Expected slight hardening, got ${stressPlastic}`);

  // Prestress strand power formula
  const fpsInitial = evaluatePrestressStress(1100 / 195000, 1860, 195000);
  assert.ok(fpsInitial >= 1050 && fpsInitial <= 1150, `Expected ~1100 MPa, got ${fpsInitial}`);

  const fpsHigh = evaluatePrestressStress(0.03, 1860, 195000);
  assert.ok(fpsHigh >= 1750 && fpsHigh <= 1860, `Expected near fpu 1860 MPa, got ${fpsHigh}`);
});

test("pure rectangular RC benchmark matches closed-form Whitney stress block theory", () => {
  const benchPreset = COMPOSITE_SECTION_PRESETS.find((p) => p.id === "pure-rectangular-rc-benchmark");
  assert.ok(benchPreset, "Missing pure-rectangular-rc-benchmark preset");

  const res = calculateCompositeSectionMomentCurvature(benchPreset.inputs);

  // Theoretical closed-form Whitney block for b=300, h=600, d=540, fc=30, fy=400, As=1500:
  // T = As * fy = 1500 * 400 = 600,000 N = 600 kN
  // a = T / (0.85 * fc * b) = 600,000 / (0.85 * 30 * 300) = 78.43 mm
  // Mn_theoretical = T * (d - a/2) = 600 * (540 - 39.22) * 1e-3 = 300.47 kN*m
  const MnTheoretical = 300.47;
  const MnCalculated = res.milestones.peakNominal.momentKnM;
  const diffPercent = Math.abs(MnCalculated - MnTheoretical) / MnTheoretical * 100;

  assert.ok(
    diffPercent < 3.0,
    `Calculated Mn (${MnCalculated} kN*m) should match Whitney theory (${MnTheoretical} kN*m) within 3%, got ${diffPercent.toFixed(2)}%`,
  );

  // Gross section modulus and cracking moment:
  // Ig = 300 * 600^3 / 12 = 5.4e9 mm^4
  // S = 5.4e9 / 300 = 1.8e7 mm^3
  // fr = 0.62 * sqrt(30) = 3.3958 MPa
  // Mcr_theoretical = fr * S = 61.12 kN*m
  const McrTheoretical = 61.12;
  const McrCalculated = res.properties.crackingMomentKnM;
  assert.ok(
    Math.abs(McrCalculated - McrTheoretical) < 1.0,
    `Calculated Mcr (${McrCalculated}) should match theoretical (${McrTheoretical}) within 1 kN*m`,
  );

  // Ductility check: reinforced concrete section with rho = 0.92% should be ductile (mu_phi > 3.0)
  assert.ok(res.curvatureDuctility >= 3.0, `Expected ductile section, got mu_phi = ${res.curvatureDuctility}`);
  assert.equal(res.isDuctileSection, true);
});

test("precast composite bridge girder with topping evaluates prestress precompression and cracking", () => {
  const bridgePreset = COMPOSITE_SECTION_PRESETS.find((p) => p.id === "precast-composite-bridge-girder");
  assert.ok(bridgePreset);

  const resPrestressed = calculateCompositeSectionMomentCurvature(bridgePreset.inputs);

  // Same section without prestressing:
  const nonPrestressedInputs: CompositeSectionMomentCurvatureInput = {
    ...bridgePreset.inputs,
    tendonAreaMm2: 0,
    tendonEffectivePrestressMpa: 0,
  };
  const resNonPrestressed = calculateCompositeSectionMomentCurvature(nonPrestressedInputs);

  // Prestressing creates bottom fiber precompression that dramatically increases cracking moment
  assert.ok(
    resPrestressed.properties.crackingMomentKnM > 1.8 * resNonPrestressed.properties.crackingMomentKnM,
    `Prestressed Mcr (${resPrestressed.properties.crackingMomentKnM} kN*m) must be > 1.8x non-prestressed (${resNonPrestressed.properties.crackingMomentKnM} kN*m)`,
  );

  // Prestressing tendons also substantially increase nominal flexural strength
  assert.ok(
    resPrestressed.milestones.peakNominal.momentKnM > resNonPrestressed.milestones.peakNominal.momentKnM,
    "Prestressed section must have higher nominal capacity than non-prestressed",
  );
});

test("moment-curvature response curve exhibits proper physical progression (cracking -> yield -> peak -> ultimate)", () => {
  const res = calculateCompositeSectionMomentCurvature(DEFAULT_COMPOSITE_INPUTS);

  assert.ok(res.curve.length >= 20, "Expected at least 20 curve points");

  const Mcr = res.milestones.cracking.momentKnM;
  const phiCr = res.milestones.cracking.curvatureRadM;
  const Mn = res.milestones.peakNominal.momentKnM;
  const phiN = res.milestones.peakNominal.curvatureRadM;
  const Mu = res.milestones.ultimate.momentKnM;
  const phiU = res.milestones.ultimate.curvatureRadM;

  assert.ok(Mcr > 0, "Cracking moment must be positive");
  assert.ok(Mn > Mcr, `Peak moment (${Mn}) must exceed cracking moment (${Mcr})`);
  assert.ok(phiN > phiCr, `Peak curvature (${phiN}) must exceed cracking curvature (${phiCr})`);
  assert.ok(phiU >= phiN, `Ultimate curvature (${phiU}) must be >= peak curvature (${phiN})`);

  // Secant flexural rigidity EI must degrade after cracking
  const uncrackedEI = res.curve[0].secantEIKnM2;
  const crackedEI = res.milestones.peakNominal.secantEIKnM2;
  assert.ok(
    uncrackedEI > crackedEI,
    `Uncracked EI (${uncrackedEI}) must be substantially greater than post-yield cracked EI (${crackedEI})`,
  );
});

test("concrete constitutive models (Hognestad vs Popovics) produce consistent peak nominal capacity", () => {
  const tBeamPreset = COMPOSITE_SECTION_PRESETS.find((p) => p.id === "monolithic-composite-t-beam");
  assert.ok(tBeamPreset);

  const resHognestad = calculateCompositeSectionMomentCurvature({
    ...tBeamPreset.inputs,
    concreteModel: "HOGNESTAD",
  });
  const resPopovics = calculateCompositeSectionMomentCurvature({
    ...tBeamPreset.inputs,
    concreteModel: "POPOVICS",
  });

  const mHognestad = resHognestad.milestones.peakNominal.momentKnM;
  const mPopovics = resPopovics.milestones.peakNominal.momentKnM;
  const diffPercent = Math.abs(mHognestad - mPopovics) / mHognestad * 100;

  assert.ok(
    diffPercent < 4.0,
    `Hognestad (${mHognestad}) and Popovics (${mPopovics}) peak nominal moments should agree within 4%, got ${diffPercent.toFixed(2)}%`,
  );
});

test("axial compressive load increases cracking moment and flexural capacity", () => {
  const baseRes = calculateCompositeSectionMomentCurvature({
    ...DEFAULT_COMPOSITE_INPUTS,
    axialLoadKn: 0,
  });

  const axialRes = calculateCompositeSectionMomentCurvature({
    ...DEFAULT_COMPOSITE_INPUTS,
    axialLoadKn: 500, // 500 kN compression
  });

  assert.ok(
    axialRes.properties.crackingMomentKnM > baseRes.properties.crackingMomentKnM,
    "Axial compression must enhance cracking moment",
  );
  assert.ok(
    axialRes.milestones.peakNominal.momentKnM > baseRes.milestones.peakNominal.momentKnM,
    "Axial compression in tension-controlled section increases nominal flexural capacity",
  );
});

test("CSA A23.3:19 standard switches to Canadian rupture modulus and concrete strain limits", () => {
  const aciRes = calculateCompositeSectionMomentCurvature({
    ...DEFAULT_COMPOSITE_INPUTS,
    standard: "ACI_318_19",
  });
  const csaRes = calculateCompositeSectionMomentCurvature({
    ...DEFAULT_COMPOSITE_INPUTS,
    standard: "CSA_A23_3_19",
  });

  assert.equal(aciRes.standard, "ACI_318_19");
  assert.equal(csaRes.standard, "CSA_A23_3_19");

  // ACI fr = 0.62 * sqrt(fc), CSA fr = 0.60 * sqrt(fc)
  assert.ok(
    aciRes.properties.girderRuptureModulusMpa > csaRes.properties.girderRuptureModulusMpa,
    "ACI rupture modulus (0.62) should be slightly higher than CSA (0.60)",
  );
});

test("input validation enforces strict engineering and physical safeguards", () => {
  // Invalid zero/negative dimensions
  assert.throws(
    () =>
      calculateCompositeSectionMomentCurvature({
        ...DEFAULT_COMPOSITE_INPUTS,
        totalDepthMm: -100,
      }),
    /geometric dimensions/,
  );

  // Flange thickness greater than total depth
  assert.throws(
    () =>
      calculateCompositeSectionMomentCurvature({
        ...DEFAULT_COMPOSITE_INPUTS,
        flangeThicknessMm: 900,
        totalDepthMm: 800,
      }),
    /Flange thickness hf cannot exceed total composite depth h/,
  );

  // Web wider than flange
  assert.throws(
    () =>
      calculateCompositeSectionMomentCurvature({
        ...DEFAULT_COMPOSITE_INPUTS,
        flangeWidthMm: 300,
        webWidthMm: 500,
      }),
    /Web width bw cannot exceed top flange width bf/,
  );

  // No reinforcement at all
  assert.throws(
    () =>
      calculateCompositeSectionMomentCurvature({
        ...DEFAULT_COMPOSITE_INPUTS,
        tensionRebarAreaMm2: 0,
        tendonAreaMm2: 0,
      }),
    /Section must contain either mild tension reinforcement/,
  );
});
