import assert from "node:assert/strict";
import test from "node:test";

import {
  calculateConcreteSectionAndMaterialVariables,
  PRESET_CONFIGS,
  validateConcreteSectionInput,
  type ConcreteSectionInput,
} from "../lib/linkoteq-modules/concrete-section-and-material-variables.ts";

test("Benchmark 1: Precast Prestressed Hollowcore Slab gross geometry, precompression and Class U service stress", () => {
  const input = PRESET_CONFIGS["hollowcore-slab"];
  const res = calculateConcreteSectionAndMaterialVariables(input);

  // Gross geometry: 1200 x 250 mm
  assert.equal(res.grossAreaMm2, 300000);
  assert.equal(res.centroidBottomMm, 125);
  assert.equal(res.centroidTopMm, 125);
  // Ig = 1200 * 250^3 / 12 = 1.5625e9 mm4
  assert.equal(res.grossInertiaMm4, 1.5625e9);
  // Sb = St = 1200 * 250^2 / 6 = 1.25e7 mm3
  assert.equal(res.sectionModulusBottomMm3, 1.25e7);
  assert.equal(res.sectionModulusTopMm3, 1.25e7);

  // Concrete material variables (40 MPa, normal-weight, ACI 318-19)
  // Ec = 4700 * sqrt(40) = 29725.4 MPa
  assert.ok(Math.abs(res.concreteModulusEcMpa - 29725.4) < 1.0);
  // fr = 0.62 * 1.0 * sqrt(40) = 3.921 MPa
  assert.ok(Math.abs(res.modulusOfRuptureFrMpa - 3.921) < 0.01);
  assert.equal(res.concreteCrushingStrainEpsCu, 0.003);

  // Prestress: 6 strands (594 mm2) at dp = 205 mm, fse = 1100 MPa
  // Pe = 594 * 1100 / 1000 = 653.4 kN
  assert.equal(res.effectivePrestressForceKn, 653.4);
  // Eccentricity ep = 205 - 125 = 80 mm
  assert.equal(res.prestressEccentricityMm, 80);

  // Precompression stress at bottom fiber: Pe/Ag + Pe*ep/Sb
  // = 653400 / 300000 + (653400 * 80) / 12.5e6 = 2.178 + 4.18176 = 6.36 MPa
  assert.ok(Math.abs(res.precompressionStressBottomMpa - 6.36) < 0.05);

  // Cracking moment Mcr = Sb * (fr + sigma_cp,bot)
  // = 1.25e7 * (3.921 + 6.36) / 1e6 ≈ 128.5 kN·m
  assert.ok(res.crackingMomentMcrKnM > 120 && res.crackingMomentMcrKnM < 135);

  // Service stress under Mserv = 65 kN·m:
  // Under 65 kN·m, bottom fiber remains in compression (no net tension, Class U uncracked)
  assert.ok(res.bottomFiberServiceStressMpa > 0, "Bottom fiber must remain in precompression");
  assert.equal(res.concreteStressClass, "Class U (Uncracked)");
  assert.ok(res.serviceCompressionUtilization < 0.60);
  assert.equal(res.overallStatus, "PASS");
});

test("Benchmark 2: AASHTO / CPCI Bridge I-Girder CSA A23.3:19 material factors and cracked properties", () => {
  const input = PRESET_CONFIGS["bridge-i-girder"];
  const res = calculateConcreteSectionAndMaterialVariables(input);

  // Total depth h = 1000 mm, CSA A23.3:19, f'c = 50 MPa
  assert.equal(res.whitneyAlpha1, Math.max(0.67, 0.85 - 0.0015 * 50)); // 0.775
  assert.equal(res.whitneyBeta1, Math.max(0.67, 0.97 - 0.0025 * 50)); // 0.845
  assert.equal(res.concreteCrushingStrainEpsCu, 0.0035);

  // I-girder gross area: top flange (600x150) + bottom flange (500x200) + web (200x650)
  // = 90000 + 100000 + 130000 = 320000 mm2
  assert.equal(res.grossAreaMm2, 320000);
  assert.ok(res.centroidBottomMm > 400 && res.centroidBottomMm < 600);
  assert.ok(res.grossInertiaMm4 > 3e10);

  // Prestress: 14 strands (1386 mm2) at dp = 900 mm, fse = 1150 MPa => Pe = 1593.9 kN
  assert.equal(res.effectivePrestressForceKn, 1593.9);
  assert.ok(res.prestressEccentricityMm > 300);

  // Factored resistance Mr under CSA A23.3:19 using material factors (phi_c=0.65, phi_s=0.85, phi_p=0.90)
  assert.ok(res.factoredFlexuralResistanceMrKnM > 1200, "Factored resistance Mr should exceed 1200 kN·m");
  assert.ok(res.flexuralDemandCapacityRatio < 1.0, "D/C ratio should be <= 1.0 under 1050 kN·m");
  assert.equal(res.ductilitySatisfied, true);
  assert.equal(res.overallStatus, "PASS");
});

test("Benchmark 3: Monolithic Reinforced Concrete T-Beam Whitney stress block and tension-controlled ductility", () => {
  const input = PRESET_CONFIGS["rc-t-beam"];
  const res = calculateConcreteSectionAndMaterialVariables(input);

  // Non-prestressed: Pe = 0, Aps = 0
  assert.equal(res.effectivePrestressForceKn, 0);
  assert.equal(res.prestressEccentricityMm, 0);
  assert.equal(res.precompressionStressBottomMpa, 0);

  // Mild rebar: 2000 mm2 at ds = 535 mm, fy = 420 MPa
  assert.ok(res.transformedAreaMm2 > res.grossAreaMm2);
  assert.ok(res.crackedNeutralAxisDepthMm > 50 && res.crackedNeutralAxisDepthMm < 200);

  // ACI 318-19 tension-controlled condition: eps_t >= 0.005 => phi = 0.90
  assert.ok(res.netTensileStrainEpsT >= 0.005, `Expected eps_t >= 0.005 (got ${res.netTensileStrainEpsT})`);
  assert.equal(res.strengthReductionFactorPhi, 0.90);

  // Nominal flexural resistance: Mn ≈ As * fy * (d - a/2)
  // For 2000 mm2 * 420 MPa * ~500 mm lever arm ≈ 420 kN·m
  assert.ok(res.nominalFlexuralResistanceMnKnM > 380 && res.nominalFlexuralResistanceMnKnM < 460);
  assert.ok(res.factoredFlexuralResistanceMrKnM > 340 && res.factoredFlexuralResistanceMrKnM < 415);
  assert.ok(res.flexuralDemandCapacityRatio < 0.75, "D/C ratio should be around 0.60 for Mu = 240 kN·m");

  // In non-prestressed RC under 160 kN·m service moment, bottom concrete cracks (Class C)
  assert.equal(res.concreteStressClass, "Class C (Cracked)");
  assert.equal(res.overallStatus, "PASS");
});

test("Benchmark 4: Post-Tensioned Transfer Beam combined flexure and minimum reinforcement verification", () => {
  const input = PRESET_CONFIGS["pt-transfer-beam"];
  const res = calculateConcreteSectionAndMaterialVariables(input);

  // 500 x 1000 mm beam, f'c = 45 MPa, 20 strands (1980 mm2) + 1500 mm2 mild rebar
  assert.equal(res.grossAreaMm2, 500000);
  assert.ok(res.effectivePrestressForceKn > 2000);

  // High flexural capacity Mr > 2000 kN·m
  assert.ok(res.nominalFlexuralResistanceMnKnM > 2500);
  assert.ok(res.factoredFlexuralResistanceMrKnM > 2200);
  assert.ok(res.flexuralDemandCapacityRatio < 0.85);

  // Minimum reinforcement check: Mr >= 1.2 * Mcr
  assert.equal(res.minimumFlexureSatisfied, true);
  assert.ok(res.factoredFlexuralResistanceMrKnM >= res.minFlexuralResistanceThresholdKnM);
  assert.equal(res.overallStatus, "PASS");
});

test("Dual Code Standard Parity & Modulus Equations (ACI 318-19 vs CSA A23.3:19)", () => {
  const base: ConcreteSectionInput = {
    standard: "ACI_318_19",
    shape: "rectangular",
    totalDepthMm: 600,
    widthMm: 300,
    concreteStrengthMpa: 35,
    concreteDensityKgPerM3: 2400,
    concreteLambda: 1.0,
    tensionRebarAreaMm2: 1500,
    tensionRebarDepthMm: 540,
    serviceMomentKnM: 100,
    factoredMomentKnM: 150,
  };

  const aciRes = calculateConcreteSectionAndMaterialVariables(base);
  const csaRes = calculateConcreteSectionAndMaterialVariables({
    ...base,
    standard: "CSA_A23_3_19",
  });

  // ACI Ec = 4700 * sqrt(35) ≈ 27805.6 MPa
  // CSA Ec = (3300 * sqrt(35) + 6900) * (2400/2300)^1.5 ≈ 28068.7 MPa
  assert.notEqual(aciRes.concreteModulusEcMpa, csaRes.concreteModulusEcMpa);

  // ACI fr = 0.62 * sqrt(35) ≈ 3.668 MPa; CSA fr = 0.60 * sqrt(35) ≈ 3.550 MPa
  assert.ok(aciRes.modulusOfRuptureFrMpa > csaRes.modulusOfRuptureFrMpa);

  // ACI eps_cu = 0.0030; CSA eps_cu = 0.0035
  assert.equal(aciRes.concreteCrushingStrainEpsCu, 0.003);
  assert.equal(csaRes.concreteCrushingStrainEpsCu, 0.0035);

  // ACI alpha1 = 0.85; CSA alpha1 = 0.85 - 0.0015 * 35 = 0.7975
  assert.equal(aciRes.whitneyAlpha1, 0.85);
  assert.equal(csaRes.whitneyAlpha1, 0.7975);
});

test("Transformed Section Properties & Cracked Neutral Axis Mechanics", () => {
  const input: ConcreteSectionInput = {
    standard: "ACI_318_19",
    shape: "flanged-t",
    totalDepthMm: 700,
    widthMm: 350,
    topFlangeWidthMm: 1000,
    topFlangeThicknessMm: 150,
    concreteStrengthMpa: 35,
    tensionRebarAreaMm2: 2500,
    tensionRebarDepthMm: 630,
    compressionRebarAreaMm2: 600,
    compressionRebarDepthMm: 60,
    prestressStrandAreaMm2: 792,
    prestressStrandDepthMm: 640,
    effectivePrestressMpa: 1100,
    serviceMomentKnM: 200,
    factoredMomentKnM: 300,
  };

  const res = calculateConcreteSectionAndMaterialVariables(input);

  // Transformed area must exceed gross concrete area
  assert.ok(res.transformedAreaMm2 > res.grossAreaMm2);

  // Transformed inertia must exceed gross inertia
  assert.ok(res.transformedInertiaMm4 > res.grossInertiaMm4);

  // Cracked moment of inertia Icr must be significantly less than gross inertia Ig
  assert.ok(res.crackedInertiaMm4 < res.grossInertiaMm4);
  assert.ok(res.crackedInertiaMm4 > 0);

  // Cracked neutral axis depth c_cr must be inside the section
  assert.ok(res.crackedNeutralAxisDepthMm > 0 && res.crackedNeutralAxisDepthMm < 700);
});

test("Service Load Classification Limits (Class U vs Class T vs Class C)", () => {
  // Pure uncracked condition with large prestress
  const slab = calculateConcreteSectionAndMaterialVariables(PRESET_CONFIGS["hollowcore-slab"]);
  assert.equal(slab.concreteStressClass, "Class U (Uncracked)");

  // Moderate tension condition
  const moderateTension: ConcreteSectionInput = {
    ...PRESET_CONFIGS["hollowcore-slab"],
    serviceMomentKnM: 115, // Higher service moment causing bottom fiber tension
  };
  const modRes = calculateConcreteSectionAndMaterialVariables(moderateTension);
  assert.ok(modRes.bottomFiberServiceStressMpa < 0, "Bottom fiber should be in tension");

  // Severe over-moment causing Class C cracked condition
  const highTension: ConcreteSectionInput = {
    ...PRESET_CONFIGS["hollowcore-slab"],
    serviceMomentKnM: 160,
  };
  const highRes = calculateConcreteSectionAndMaterialVariables(highTension);
  assert.equal(highRes.concreteStressClass, "Class C (Cracked)");
});

test("Input validation boundaries and error handling", () => {
  assert.throws(
    () =>
      calculateConcreteSectionAndMaterialVariables({
        ...PRESET_CONFIGS["hollowcore-slab"],
        totalDepthMm: 50, // Below min 100 mm
      }),
    /Total depth h must be between 100 mm and 3500 mm/,
  );

  assert.throws(
    () =>
      calculateConcreteSectionAndMaterialVariables({
        ...PRESET_CONFIGS["hollowcore-slab"],
        concreteStrengthMpa: 10, // Below min 20 MPa
      }),
    /Concrete strength f'c must be between 20 MPa and 100 MPa/,
  );

  assert.throws(
    () =>
      calculateConcreteSectionAndMaterialVariables({
        ...PRESET_CONFIGS["bridge-i-girder"],
        topFlangeWidthMm: 100, // Flange narrower than web (200 mm)
      }),
    /Top flange width/,
  );

  assert.throws(
    () =>
      calculateConcreteSectionAndMaterialVariables({
        ...PRESET_CONFIGS["hollowcore-slab"],
        serviceMomentKnM: -10, // Negative moment rejected
      }),
    /Service moment Mserv must be a non-negative finite number/,
  );
});
