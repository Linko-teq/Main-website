/**
 * Concrete Pile in Cohesive Soil — Regression & Analytical Parity Test Suite
 *
 * Benchmarks:
 * - Benchmark 1: Exact numerical parity against Linkoteq_Excels "Concrete Pile Design.xlsx" (Mike Sheinin / Alireza Dehghani)
 * - Benchmark 2: Rotational convergence and sensitivity with soil strength Qu
 * - Benchmark 3: Shaft diameter D sensitivity and slenderness boundary
 * - Benchmark 4: Direct service and factored lateral load overrides
 * - Benchmark 5: Broms ultimate lateral capacity and CSA A23.3 structural shear capacity
 * - Benchmark 6: Slender / flexible pile transition boundary (55*D/Qu^(2/7))
 * - Benchmark 7: Strict input validation and non-finite boundary rejection
 */

import assert from "node:assert/strict";
import test from "node:test";

import {
  calculateConcretePileInCohesiveSoil,
  calculatePileRotation,
  solveExactRotationLength,
  calculateBromsUltimateCapacity,
  validateConcretePileInput,
  DEFAULT_CONCRETE_PILE_INPUT,
  type ConcretePileInput,
} from "../lib/linkoteq-modules/concrete-pile-in-cohesive-soil.ts";

function assertClose(actual: number, expected: number, relTol = 1e-5, msg = "") {
  const diff = Math.abs(actual - expected);
  const base = Math.max(Math.abs(actual), Math.abs(expected), 1e-9);
  assert.ok(
    diff / base <= relTol,
    `${msg} — Expected ${expected}, got ${actual} (relDiff: ${(diff / base).toExponential(4)}, tol: ${relTol})`,
  );
}

test("Benchmark 1: Exact numerical parity against workbook Concrete Pile Design.xlsx (Base Case)", () => {
  const res = calculateConcretePileInCohesiveSoil(DEFAULT_CONCRETE_PILE_INPUT);

  // 1. Service and Factored Loads
  // Psls = 0.7 * 19.7 * (495 / 595) = 11.472352941176471 kN
  assertClose(res.loads.PslsKN, 11.472352941176471, 1e-7, "Psls");
  // Puls = 1.3 * 19.7 * (495 / 595) = 21.305798319327732 kN
  assertClose(res.loads.PulsKN, 21.305798319327732, 1e-7, "Puls");

  // 2. Load Eccentricities
  // e = 1.05 * (140.2 / 19.7) = 7.4725888324873093 m
  assertClose(res.loads.loadEccentricityM, 7.4725888324873093, 1e-7, "loadEccentricity e");
  // E = e + 0.1 + 0.2 = 7.7725888324873091 m
  assertClose(res.loads.totalEccentricityEM, 7.7725888324873091, 1e-7, "totalEccentricity E");

  // 3. Inactive Depths
  // Vrot = F = 0.6 m
  assertClose(res.inactiveDepths.VrotM, 0.6, 1e-7, "Vrot");
  // Vuls = max(0.6, 1.5 * 0.6) = 0.9 m
  assertClose(res.inactiveDepths.VulsM, 0.9, 1e-7, "Vuls");

  // 4. Closed-form Rotation Length Formula
  // L = (((23.3 * Psls) / (Qu * sqrt(D))) * (L_init / 2 + E + Vrot))^0.4 = 2.7844597262606139 m
  assertClose(res.rotationDesign.rawFormulaLengthM, 2.7844597262606139, 1e-7, "rawFormulaLength");
  assert.equal(res.rotationDesign.roundedFormulaLengthM, 2.79, "roundedFormulaLength");
  // Total embedment = 2.79 + 0.6 = 3.39 m
  assert.equal(res.rotationDesign.totalEmbedmentFormulaM, 3.39, "totalEmbedmentFormula");

  // 5. Allowable Rotation Check at L_init = 2.0 m
  // theta = ((6 * Psls) / (103 * Qu * sqrt(D) * 2^1.5)) * (1 + 2 * (E/2 + Vrot/2)) = 0.0114357713406712 rad
  assertClose(res.rotationDesign.trialRotationRad, 0.0114357713406712, 1e-7, "trialRotation");
  assert.equal(res.rotationDesign.trialRotationStatus, "NOT OK!", "trialRotationStatus");

  // 6. Short Pile Slenderness Boundary
  // L_limit = 55 * D / (Qu)^(2/7) = 55 * 0.6 / (250)^(2/7) = 6.8137818190860138 m
  assertClose(res.slenderness.shortPileLimitM, 6.8137818190860138, 1e-7, "shortPileLimit");
  assert.equal(res.slenderness.isShortPile, true);
  assert.equal(res.slenderness.slendernessStatus, "OK!");

  // 7. Factored Moment Mf
  // Mf = 1.1 * Puls * (E + max(Vrot, Vuls)) = 1.1 * 21.3057983 * (7.7725888 + 0.9) = 203.25407142857142 kN·m
  assertClose(res.structural.factoredMomentDemandMfKNm, 203.25407142857142, 1e-7, "factoredMomentDemand Mf");
  assert.equal(res.structural.providedMomentResistanceMrKNm, 1080);
  assert.equal(res.structural.flexuralStatus, "OK!");
});

test("Benchmark 2: Exact iterative rotation convergence and monotonic sensitivity", () => {
  const Psls = 11.47235;
  const Qu = 250;
  const D = 0.6;
  const E = 7.77259;
  const Vrot = 0.6;
  const thetaAllow = 0.005;

  // Verify exact convergence
  const exactL = solveExactRotationLength(Psls, Qu, D, E, Vrot, thetaAllow);
  const thetaAtExact = calculatePileRotation(Psls, Qu, D, exactL, E, Vrot);
  assertClose(thetaAtExact, thetaAllow, 1e-5, "theta at converged exact length");

  // Verify monotonic reduction in theta as L increases
  const theta2m = calculatePileRotation(Psls, Qu, D, 2.0, E, Vrot);
  const theta2_5m = calculatePileRotation(Psls, Qu, D, 2.5, E, Vrot);
  const theta3m = calculatePileRotation(Psls, Qu, D, 3.0, E, Vrot);
  assert.ok(theta2m > theta2_5m, "theta must decrease from 2.0 to 2.5 m");
  assert.ok(theta2_5m > theta3m, "theta must decrease from 2.5 to 3.0 m");

  // Verify monotonic reduction in theta as Qu increases
  const thetaQu150 = calculatePileRotation(Psls, 150, D, 2.8, E, Vrot);
  const thetaQu250 = calculatePileRotation(Psls, 250, D, 2.8, E, Vrot);
  const thetaQu400 = calculatePileRotation(Psls, 400, D, 2.8, E, Vrot);
  assert.ok(thetaQu150 > thetaQu250, "theta must decrease with higher Qu");
  assert.ok(thetaQu250 > thetaQu400, "theta must decrease with higher Qu");
});

test("Benchmark 3: Shaft diameter sensitivity and stiffness scaling", () => {
  const baseRes = calculateConcretePileInCohesiveSoil({
    ...DEFAULT_CONCRETE_PILE_INPUT,
    pileDiameterM: 0.6,
  });

  const largeRes = calculateConcretePileInCohesiveSoil({
    ...DEFAULT_CONCRETE_PILE_INPUT,
    pileDiameterM: 0.9,
  });

  // Larger diameter must reduce raw required formula length
  assert.ok(
    largeRes.rotationDesign.rawFormulaLengthM < baseRes.rotationDesign.rawFormulaLengthM,
    "Larger diameter shaft must require shorter formula length",
  );

  // Larger diameter must increase rigid pile limit boundary
  assert.ok(
    largeRes.slenderness.shortPileLimitM > baseRes.slenderness.shortPileLimitM,
    "Larger diameter shaft must have larger short pile limit",
  );

  // Broms nominal lateral capacity must increase with diameter
  assert.ok(
    largeRes.bromsCapacity.bromsNominalCapacityKN > baseRes.bromsCapacity.bromsNominalCapacityKN,
    "Broms capacity must increase with diameter",
  );
});

test("Benchmark 4: Direct service and factored lateral load overrides", () => {
  const overrideRes = calculateConcretePileInCohesiveSoil({
    ...DEFAULT_CONCRETE_PILE_INPUT,
    serviceLateralLoadKN: 15.0,
    factoredLateralLoadKN: 30.0,
  });

  assert.equal(overrideRes.loads.PslsKN, 15.0);
  assert.equal(overrideRes.loads.PulsKN, 30.0);
  // Mf = 1.1 * 30 * (7.772589 + 0.9) = 286.195 kN·m
  assertClose(overrideRes.structural.factoredMomentDemandMfKNm, 1.1 * 30 * (7.7725888 + 0.9), 1e-5);
});

test("Benchmark 5: Broms ultimate lateral capacity and CSA A23.3 shear resistance", () => {
  const res = calculateConcretePileInCohesiveSoil(DEFAULT_CONCRETE_PILE_INPUT);

  // Nominal Broms capacity is positive and factored capacity exceeds Puls
  assert.ok(res.bromsCapacity.bromsNominalCapacityKN > 0);
  assert.ok(res.bromsCapacity.bromsFactoredCapacityKN > res.loads.PulsKN);
  assert.equal(res.bromsCapacity.capacityStatus, "OK!");

  // CSA A23.3 concrete shear capacity Vc exceeds factored shear demand Vf = 1.1 * Puls
  assert.ok(res.structural.factoredConcreteShearVcKN > res.structural.factoredShearDemandVfKN);
  assert.equal(res.structural.shearStatus, "OK!");
});

test("Benchmark 6: Flexible pile boundary detection (L > 55*D/Qu^(2/7))", () => {
  // Low diameter and low soil strength leads to small short pile limit
  const resSlender = calculateConcretePileInCohesiveSoil({
    ...DEFAULT_CONCRETE_PILE_INPUT,
    pileDiameterM: 0.3,
    unconfinedCompressiveStrengthKPa: 50,
    frostDepthM: 2.5, // large frost depth pushes total embedment high
  });

  // Total embedment exceeds short pile boundary
  assert.equal(resSlender.slenderness.isShortPile, false);
  assert.equal(resSlender.slenderness.slendernessStatus, "REDESIGN (Flexible Pile)");
  assert.ok(resSlender.warnings.some((w) => w.includes("flexible pile")));
});

test("Benchmark 7: Input validation and rejection of invalid / non-finite inputs", () => {
  assert.throws(
    () =>
      calculateConcretePileInCohesiveSoil({
        ...DEFAULT_CONCRETE_PILE_INPUT,
        unfactoredLateralLoadKN: -10,
      }),
    /validation failed.*P_un/i,
  );

  assert.throws(
    () =>
      calculateConcretePileInCohesiveSoil({
        ...DEFAULT_CONCRETE_PILE_INPUT,
        pileDiameterM: 0,
      }),
    /validation failed.*pile diameter/i,
  );

  assert.throws(
    () =>
      calculateConcretePileInCohesiveSoil({
        ...DEFAULT_CONCRETE_PILE_INPUT,
        unconfinedCompressiveStrengthKPa: -50,
      }),
    /validation failed.*unconfined compressive strength/i,
  );

  const errors = validateConcretePileInput({
    ...DEFAULT_CONCRETE_PILE_INPUT,
    unfactoredLateralLoadKN: Number.NaN,
    pileDiameterM: Number.POSITIVE_INFINITY,
  });
  assert.ok(errors.length >= 2);
});
