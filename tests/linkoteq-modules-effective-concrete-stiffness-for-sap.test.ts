import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  calculateEffectiveStiffness,
  EFFECTIVE_STIFFNESS_PRESETS,
  validateEffectiveStiffnessInput,
  type EffectiveStiffnessInput,
} from "../lib/linkoteq-modules/effective-concrete-stiffness-for-sap.ts";

const root = fileURLToPath(new URL("../", import.meta.url));

const near = (actual: number, expected: number, tolerance = 1e-9, msg?: string) => {
  const diff = Math.abs(actual - expected);
  const scale = Math.max(1, Math.abs(expected));
  assert.ok(
    diff <= tolerance * scale,
    `${msg ?? "Value mismatch"}: actual ${actual} != expected ${expected} (diff ${diff}, tol ${tolerance * scale})`,
  );
};

test("Benchmark 1: Typical RC Beam flexural cracking, transformed section and SAP2000 modifiers", () => {
  const p = EFFECTIVE_STIFFNESS_PRESETS["typical-beam"];
  const res = calculateEffectiveStiffness(p);

  // Material & Gross section
  const expectedEc = 4700 * Math.sqrt(30);
  const expectedFr = 0.62 * 1.0 * Math.sqrt(30);
  near(res.Ec, expectedEc, 1e-9, "Concrete Ec");
  near(res.fr, expectedFr, 1e-9, "Modulus of rupture fr");

  const expectedAg = 350 * 600;
  const expectedIg = (350 * Math.pow(600, 3)) / 12;
  const expectedYt = 300;
  near(res.Ag, expectedAg, 1e-9, "Gross area Ag");
  near(res.Ig, expectedIg, 1e-9, "Gross moment of inertia Ig");
  near(res.yt, expectedYt, 1e-9, "Centroid yt");

  // Cracking moment without axial load: Mcr = fr * Ig / (yt * 1e6)
  const expectedMcr = (expectedFr * expectedIg) / (expectedYt * 1e6);
  near(res.Mcr, expectedMcr, 1e-9, "Cracking moment Mcr");
  assert.equal(res.isCracked, true, "Section must be cracked for Ma = 150 > Mcr");

  // Modular ratio
  const n = 200000 / expectedEc;
  const nPrime = n - 1;
  near(res.modularRatio_n, n, 1e-9, "Modular ratio n");

  // Transformed uncracked section properties
  const expectedAut = expectedAg + nPrime * 1500 + nPrime * 400;
  near(res.Aut, expectedAut, 1e-9, "Transformed uncracked area Aut");

  // Elastic cracked section neutral axis c_cr:
  // (b/2)*c^2 + [(n-1)*As' + n*As]*c - [(n-1)*As'*d' + n*As*d] = 0
  const quad_a = 350 / 2;
  const quad_b = nPrime * 400 + n * 1500;
  const quad_c = -(nPrime * 400 * 60 + n * 1500 * 540);
  const expected_c = (-quad_b + Math.sqrt(Math.pow(quad_b, 2) - 4 * quad_a * quad_c)) / (2 * quad_a);
  near(res.crackedNeutralAxis_c, expected_c, 1e-9, "Cracked neutral axis c");

  // Cracked moment of inertia Icr
  const expectedIcr =
    (350 * Math.pow(expected_c, 3)) / 3 +
    nPrime * 400 * Math.pow(expected_c - 60, 2) +
    n * 1500 * Math.pow(540 - expected_c, 2);
  near(res.Icr, expectedIcr, 1e-9, "Cracked moment of inertia Icr");

  // Effective moment of inertia (Bischoff)
  const mRatio = expectedMcr / 150;
  const expectedIe_bischoff = expectedIcr / (1 - (1 - expectedIcr / expectedIg) * Math.pow(mRatio, 2));
  near(res.Ie_bischoff, expectedIe_bischoff, 1e-9, "Bischoff effective moment of inertia");
  near(res.Ie_governing, expectedIe_bischoff, 1e-9, "Governing Ie");

  // Branson formula parity
  const expectedIe_branson = Math.pow(mRatio, 3) * expectedIg + (1 - Math.pow(mRatio, 3)) * expectedIcr;
  near(res.Ie_branson, expectedIe_branson, 1e-9, "Branson effective moment of inertia");

  // SAP2000 modifiers
  assert.equal(res.sapModifiers.f11_axial, 1.0);
  assert.equal(res.sapModifiers.f12_shear2, 1.0);
  assert.equal(res.sapModifiers.f13_shear3, 1.0);
  assert.equal(res.sapModifiers.f22_torsion_J, 0.20);
  near(res.sapModifiers.f33_inertia_I33, expectedIe_bischoff / expectedIg, 1e-4, "f33 modifier");
  assert.equal(res.sapModifiers.massModifier, 1.0);
  assert.equal(res.sapModifiers.weightModifier, 1.0);

  // ACI Table prescriptive factor
  assert.equal(res.codePrescriptiveRatio, 0.35);
  assert.equal(res.overallStatus, "PASS");
  assert.equal(res.checks.length, 7);
});

test("Benchmark 2: Interior Column axial precompression delays cracking and enhances effective stiffness", () => {
  const p = EFFECTIVE_STIFFNESS_PRESETS["interior-column"];
  const res = calculateEffectiveStiffness(p);

  // Column under P = 1500 kN compression
  const expectedAg = 500 * 500;
  const expectedSigmaP = (1500 * 1e3) / expectedAg; // 6.0 MPa
  near(res.axialStress_sigmaP, 6.0, 1e-9, "Axial precompression stress");

  // Effective rupture stress: fr + sigmaP
  const expectedFr = 0.62 * Math.sqrt(35);
  const expectedFrEff = expectedFr + 6.0;
  near(res.effectiveRuptureStress, expectedFrEff, 1e-9, "Effective rupture stress");

  const expectedIg = (500 * Math.pow(500, 3)) / 12;
  const expectedMcr = (expectedFrEff * expectedIg) / (250 * 1e6);
  near(res.Mcr, expectedMcr, 1e-9, "Cracking moment Mcr");

  // Applied moment Ma = 120 kN·m < Mcr (~201.4 kN·m), so column remains UNCRACKED!
  assert.equal(res.isCracked, false, "Column must remain uncracked under 120 kN·m with 1500 kN precompression");
  assert.equal(res.Ie_governing, expectedIg, "Uncracked column has Ie = Ig");
  assert.equal(res.effectiveStiffnessRatio_Ie_over_Ig, 1.0, "Effective stiffness ratio is 1.0");
  assert.equal(res.sapModifiers.f33_inertia_I33, 1.0, "f33 modifier is 1.0");

  // Code prescriptive factor for column: ACI table gives 0.70
  assert.equal(res.codePrescriptiveRatio, 0.70);
  assert.equal(res.overallStatus, "PASS");
});

test("Benchmark 3: Transfer Girder deep section heavy cracking and service stress checks", () => {
  const p = EFFECTIVE_STIFFNESS_PRESETS["transfer-girder"];
  const res = calculateEffectiveStiffness(p);

  assert.equal(res.isCracked, true);
  assert.ok(res.Ie_governing > res.Icr, "Ie must exceed Icr due to tension stiffening");
  assert.ok(res.Ie_governing < res.Ig, "Ie must be strictly less than Ig");

  // Service stress checks
  assert.ok(res.serviceConcreteStress < res.allowableConcreteStress, "Concrete stress under 0.45 f'c");
  assert.ok(res.serviceSteelStress < res.allowableSteelStress, "Steel stress under 0.60 fy");

  // SAP modifiers
  assert.ok(res.sapModifiers.f33_inertia_I33 >= 0.25 && res.sapModifiers.f33_inertia_I33 <= 0.60);
  assert.equal(res.overallStatus, "PASS");
});

test("Equilibrium & Monotonicity: physical trends of cracking, axial load, and tension stiffening", () => {
  const base = EFFECTIVE_STIFFNESS_PRESETS["typical-beam"];

  // 1. Increasing applied moment Ma above Mcr monotonically decreases Ie toward Icr
  const m1 = calculateEffectiveStiffness({ ...base, Ma: 90 });
  const m2 = calculateEffectiveStiffness({ ...base, Ma: 150 });
  const m3 = calculateEffectiveStiffness({ ...base, Ma: 220 });
  assert.ok(m1.Ie_governing > m2.Ie_governing, "Higher moment must reduce Ie");
  assert.ok(m2.Ie_governing > m3.Ie_governing, "Higher moment must reduce Ie further");
  assert.ok(m3.Ie_governing >= m3.Icr, "Ie must not fall below Icr");

  // 2. Increasing tension steel As increases cracked stiffness Icr and effective Ie
  const s1 = calculateEffectiveStiffness({ ...base, As: 1000 });
  const s2 = calculateEffectiveStiffness({ ...base, As: 2500 });
  assert.ok(s2.Icr > s1.Icr, "More tension steel must increase Icr");
  assert.ok(s2.Ie_governing > s1.Ie_governing, "More tension steel must increase Ie");

  // 3. Compression axial load increases Mcr and increases effective stiffness
  const pureFlex = calculateEffectiveStiffness({ ...base, P: 0 });
  const withAxial = calculateEffectiveStiffness({ ...base, P: 400 });
  assert.ok(withAxial.Mcr > pureFlex.Mcr, "Axial compression must increase Mcr");
  assert.ok(withAxial.Ie_governing >= pureFlex.Ie_governing, "Axial compression must enhance effective stiffness");

  // 4. Bischoff vs Branson: for lightly reinforced beams, Branson predicts slightly higher Ie (ACI 318-19 §24.2.3.5 basis)
  assert.ok(m2.Ie_branson >= m2.Ie_bischoff, "Branson formula gives higher stiffness than Bischoff for moderate cracking");
});

test("CSA A23.3:19 standard mode calculates alpha_c and Canadian modulus Ec", () => {
  const p = EFFECTIVE_STIFFNESS_PRESETS["interior-column"];
  const resCSA = calculateEffectiveStiffness({ ...p, standard: "CSA-A23.3-19" });

  // Ec = 4500 * sqrt(fc)
  near(resCSA.Ec, 4500 * Math.sqrt(35), 1e-9, "CSA Ec = 4500 sqrt(fc)");
  // fr = 0.60 * lambda * sqrt(fc)
  near(resCSA.fr, 0.60 * Math.sqrt(35), 1e-9, "CSA fr = 0.60 sqrt(fc)");

  // alpha_c = 0.5 + 0.6 * (Pf / (f'c * Ag))
  const axialRatio = (1500 * 1e3) / (35 * 250000);
  const expectedAlphaC = 0.50 + 0.60 * axialRatio;
  near(resCSA.codePrescriptiveRatio, expectedAlphaC, 1e-3, "CSA column alpha_c");
});

test("Validation rejects non-physical, out-of-range, and negative inputs", () => {
  const valid = EFFECTIVE_STIFFNESS_PRESETS["typical-beam"];

  assert.throws(() => calculateEffectiveStiffness({ ...valid, b: 50 }), /width b/i);
  assert.throws(() => calculateEffectiveStiffness({ ...valid, b: 4000 }), /width b/i);
  assert.throws(() => calculateEffectiveStiffness({ ...valid, h: 50 }), /depth h/i);
  assert.throws(() => calculateEffectiveStiffness({ ...valid, fc: 10 }), /strength f'c/i);
  assert.throws(() => calculateEffectiveStiffness({ ...valid, fc: 120 }), /strength f'c/i);
  assert.throws(() => calculateEffectiveStiffness({ ...valid, As: 10 }), /reinforcement As/i);
  assert.throws(() => calculateEffectiveStiffness({ ...valid, d: 200 }), /Effective depth d/i);
  assert.throws(() => calculateEffectiveStiffness({ ...valid, Ma: -10 }), /service moment Ma/i);
  assert.throws(() => calculateEffectiveStiffness({ ...valid, P: 60000 }), /axial load P/i);
});

test("Required static artifacts and route files exist on disk", () => {
  const svgPath = join(root, "public/images/linkoteq-modules/effective-concrete-stiffness-for-sap-application.svg");
  assert.ok(existsSync(svgPath), "Missing public application SVG");

  const pagePath = join(root, "app/knowledge/linkoteq-modules/effective-concrete-stiffness-for-sap/page.tsx");
  assert.ok(existsSync(pagePath), "Missing route page.tsx");

  const clientPath = join(
    root,
    "app/knowledge/linkoteq-modules/effective-concrete-stiffness-for-sap/effective-concrete-stiffness-for-sap.tsx",
  );
  assert.ok(existsSync(clientPath), "Missing client component");

  const enginePath = join(root, "lib/linkoteq-modules/effective-concrete-stiffness-for-sap.ts");
  assert.ok(existsSync(enginePath), "Missing engine file");

  const docPath = join(root, "docs/learning/linkoteq-modules/effective-concrete-stiffness-for-sap.md");
  assert.ok(existsSync(docPath), "Missing documentation markdown");
});
