import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  calculateSlabOnGrade,
  SLAB_ON_GRADE_PRESETS,
  validateSlabOnGradeInput,
  type SlabOnGradeInput,
} from "../lib/linkoteq-modules/slab-on-grade.ts";

const root = fileURLToPath(new URL("../", import.meta.url));

const near = (actual: number, expected: number, tolerance = 1e-9, msg?: string) => {
  const diff = Math.abs(actual - expected);
  const scale = Math.max(1, Math.abs(expected));
  assert.ok(
    diff <= tolerance * scale,
    `${msg ?? "Value mismatch"}: actual ${actual} != expected ${expected} (diff ${diff}, tol ${tolerance * scale})`,
  );
};

test("Benchmark 1: Heavy Industrial Warehouse baseline parity and Westergaard analytical verification", () => {
  const p = SLAB_ON_GRADE_PRESETS["heavy-industrial"];
  const res = calculateSlabOnGrade(p);

  // Exact concrete material properties
  const expectedEc = 4700 * Math.sqrt(32);
  const expectedFr = 0.62 * Math.sqrt(32);
  near(res.Ec, expectedEc, 1e-9, "Concrete modulus of elasticity Ec");
  near(res.fr, expectedFr, 1e-9, "Modulus of rupture fr");

  // Rigidity D = Ec * h^3 / [12 * (1 - nu^2)]
  const expectedD = (expectedEc * Math.pow(220, 3)) / (12 * (1 - Math.pow(0.15, 2)));
  near(res.rigidity_D, expectedD, 1e-9, "Slab flexural rigidity D");

  // Radius of relative stiffness ell = (D / k)^(1/4)
  const k_Nmm3 = 45 * 1e-3;
  const expectedEll = Math.pow(expectedD / k_Nmm3, 0.25);
  near(res.radiusRelativeStiffness_ell, expectedEll, 1e-9, "Radius of relative stiffness ell");

  // Characteristic foundation parameter lambda = 1 / (sqrt(2) * ell)
  const expectedLambda = 1 / (Math.SQRT2 * expectedEll);
  near(res.foundationModulus_lambda, expectedLambda, 1e-9, "Foundation modulus lambda");

  // Wheel contact equivalent radius
  const wheelArea = 200 * 250;
  const expected_a = Math.sqrt(wheelArea / Math.PI);
  near(res.wheelContactRadius_a, expected_a, 1e-9, "Contact radius a");

  // Westergaard b0
  assert.ok(expected_a < 1.724 * 220);
  const expected_b0 = Math.sqrt(1.6 * Math.pow(expected_a, 2) + Math.pow(220, 2)) - 0.675 * 220;
  near(res.wheelWestergaardRadius_b0, expected_b0, 1e-9, "Westergaard equivalent radius b0");

  // Westergaard interior stress formula exact parity
  const P_N = 38 * 1e3;
  const expectedSigmaI =
    ((3 * (1 + 0.15) * P_N) / (2 * Math.PI * Math.pow(220, 2))) *
    (Math.log((2 * expectedEll) / expected_b0) + 0.6159);
  near(res.wheelStressInterior, expectedSigmaI, 1e-9, "Interior wheel stress sigma_i");

  // Subgrade deflection and soil pressure
  const expectedDefl = P_N / (8 * k_Nmm3 * Math.pow(expectedEll, 2));
  const expectedSoilQ = (P_N / (8 * Math.pow(expectedEll, 2))) * 1e3; // kPa
  near(res.wheelMaxSubgradeDeflection, expectedDefl, 1e-9, "Subgrade deflection");
  near(res.wheelSubgradeSoilPressure, expectedSoilQ, 1e-9, "Subgrade soil pressure");

  // Overall status check
  assert.equal(res.overallStatus, "PASS");
  assert.ok(res.maxUtilizationRatio <= 1.0);
  assert.equal(res.checks.length, 10);
});

test("Benchmark 2: Light Commercial Slab crack control rebar and doweled load transfer", () => {
  const p = SLAB_ON_GRADE_PRESETS["light-commercial"];
  const res = calculateSlabOnGrade(p);

  // Subgrade drag equation: As = (mu * w * L) / (2 * fs)
  // w = 24.0 * (150 / 1000) = 3.60 kPa
  // L = 3.5 m, mu = 1.0, fs = 0.67 * 400 = 268 MPa
  const w = 24.0 * (150 / 1000);
  const fs = 0.67 * 400;
  const expectedAs = (1.0 * w * 3.5 * 1000) / (2 * fs);
  near(res.requiredRebarArea_As, expectedAs, 1e-9, "Subgrade drag As requirement");

  // Doweled edge stress with 25% load transfer: sigma_doweled = sigma_free * (1 - 0.25)
  near(res.wheelStressEdgeDoweled, res.wheelStressEdgeFree * 0.75, 1e-9, "25% joint load transfer");

  // Recommended joint spacing: 30 * h = 30 * 150 mm = 4.5 m
  near(res.maxRecommendedJointSpacing, (30 * 150) / 1000, 1e-9, "Joint spacing recommendation");
  assert.equal(res.overallStatus, "PASS");
});

test("Benchmark 3: Logistics Terminal heavy rack post two-way punching shear and aisle moment", () => {
  const p = SLAB_ON_GRADE_PRESETS["logistics-terminal"];
  const res = calculateSlabOnGrade(p);

  // Rack post punching shear
  // eff_d = 0.80 * 280 = 224 mm
  // perimeter b0 = 2*(200 + 224) + 2*(200 + 224) = 1696 mm
  const eff_d = 0.80 * 280;
  const expected_b0 = 2 * (200 + eff_d) + 2 * (200 + eff_d);
  near(res.postPunchingPerimeter_b0, expected_b0, 1e-9, "Punching perimeter b0");

  const expectedVp = (85 * 1e3) / (expected_b0 * eff_d);
  near(res.postPunchingShearStress, expectedVp, 1e-9, "Punching shear stress vp");

  // Allowable shear capacity: 0.17 * sqrt(fc)
  near(res.postPunchingShearCapacity, 0.17 * Math.sqrt(35), 1e-9, "Punching shear capacity vc");
  assert.ok(res.postPunchingShearStress < res.postPunchingShearCapacity, "Punching shear must pass");

  // Critical aisle width: W_crit = pi / (2 * lambda)
  const expectedWcrit = Math.PI / (2 * res.foundationModulus_lambda);
  near(res.criticalAisleWidth, expectedWcrit, 1e-9, "Critical aisle width");
});

test("Equilibrium & Monotonicity: slab thickness and subgrade reaction physical trends", () => {
  const base = SLAB_ON_GRADE_PRESETS["heavy-industrial"];

  // 1. Increasing slab thickness reduces interior flexural stress
  const thin = calculateSlabOnGrade({ ...base, slabThickness: 160 });
  const thick = calculateSlabOnGrade({ ...base, slabThickness: 240 });
  assert.ok(thick.rigidity_D > thin.rigidity_D, "Thicker slab must have greater rigidity");
  assert.ok(thick.radiusRelativeStiffness_ell > thin.radiusRelativeStiffness_ell, "Thicker slab must have greater ell");
  assert.ok(thick.wheelStressInterior < thin.wheelStressInterior, "Thicker slab must have lower wheel stress");

  // 2. Increasing subgrade modulus k reduces slab deflection
  const soft = calculateSlabOnGrade({ ...base, subgradeModulus_k: 25 });
  const stiff = calculateSlabOnGrade({ ...base, subgradeModulus_k: 100 });
  assert.ok(stiff.wheelMaxSubgradeDeflection < soft.wheelMaxSubgradeDeflection, "Stiffer subgrade must deflect less");
  assert.ok(stiff.radiusRelativeStiffness_ell < soft.radiusRelativeStiffness_ell, "Stiffer subgrade must have smaller ell");

  // 3. Dowels reduce edge stress strictly proportionally
  const freeEdge = calculateSlabOnGrade({ ...base, jointLoadTransfer: 0.0 });
  const doweledEdge = calculateSlabOnGrade({ ...base, jointLoadTransfer: 0.35 });
  near(doweledEdge.wheelStressEdgeDoweled, freeEdge.wheelStressEdgeFree * 0.65, 1e-9, "Doweled load transfer proportionality");
});

test("Validation rejects invalid, non-physical, or out-of-range inputs", () => {
  const valid = SLAB_ON_GRADE_PRESETS["heavy-industrial"];

  assert.throws(() => calculateSlabOnGrade({ ...valid, slabThickness: 50 }), /slabThickness/);
  assert.throws(() => calculateSlabOnGrade({ ...valid, slabThickness: 800 }), /slabThickness/);
  assert.throws(() => calculateSlabOnGrade({ ...valid, fc: 10 }), /strength fc/);
  assert.throws(() => calculateSlabOnGrade({ ...valid, subgradeModulus_k: 2 }), /subgrade modulus/);
  assert.throws(() => calculateSlabOnGrade({ ...valid, wheelLoad: -5 }), /wheelLoad/);
  assert.throws(() => calculateSlabOnGrade({ ...valid, wheelContactWidth: 0 }), /wheelContactWidth/);
  assert.throws(() => calculateSlabOnGrade({ ...valid, postLoad: -10 }), /postLoad/);
  assert.throws(() => calculateSlabOnGrade({ ...valid, jointSpacing: 0 }), /jointSpacing/);
});

test("Required static artifacts and route files exist on disk", () => {
  const svgPath = join(root, "public/images/linkoteq-modules/slab-on-grade-application.svg");
  assert.ok(existsSync(svgPath), "Missing public application SVG");

  const pagePath = join(root, "app/knowledge/linkoteq-modules/slab-on-grade/page.tsx");
  assert.ok(existsSync(pagePath), "Missing route page.tsx");

  const clientPath = join(root, "app/knowledge/linkoteq-modules/slab-on-grade/slab-on-grade.tsx");
  assert.ok(existsSync(clientPath), "Missing client component slab-on-grade.tsx");

  const enginePath = join(root, "lib/linkoteq-modules/slab-on-grade.ts");
  assert.ok(existsSync(enginePath), "Missing engine slab-on-grade.ts");
});
