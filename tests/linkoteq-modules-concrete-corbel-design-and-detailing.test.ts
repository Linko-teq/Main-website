import assert from "node:assert/strict";
import test from "node:test";

import {
  calculateConcreteCorbelDesignAndDetailing,
  CORBEL_PRESETS,
  getFrictionCoefficient,
  type ConcreteCorbelInput,
} from "../lib/linkoteq-modules/concrete-corbel-design-and-detailing.ts";

function assertClose(actual: number, expected: number, relTol = 1e-3, label = "") {
  const tol = relTol * Math.max(1, Math.abs(expected));
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `${label}: expected ${expected}, got ${actual} (diff ${Math.abs(actual - expected)} > tol ${tol})`,
  );
}

test("Benchmark 1: Precast Girder Bracket (ACI 318-19 & PCI Handbook typical design)", () => {
  const input = CORBEL_PRESETS["precast-girder-bracket"];
  const out = calculateConcreteCorbelDesignAndDetailing(input);

  // Effective depth d = 500 - 40 - 22/2 = 449 mm
  assert.equal(out.effectiveDepthMm, 449);
  assertClose(out.shearSpanToDepthRatio, 180 / 449, 1e-3, "av/d");
  assert.equal(out.isCorbelGeometryValid, true);
  assert.equal(out.isOuterDepthValid, true); // 300 >= 0.5 * 449 = 224.5

  // Enforced tension: 70 kN >= 0.2 * 350 = 70 kN
  assert.equal(out.effectiveTensionDemandKn, 70);

  // Moment: Mu = (350 * 180 + 70 * (500 - 449)) / 1000 = 66.57 kN*m
  assertClose(out.factoredMomentKnM, 66.57, 1e-2, "Mu");

  // Monolithic ACI friction coefficient mu = 1.4
  assert.equal(out.frictionCoefficientMu, 1.4);

  // Shear friction Avf = Vu / (phi * fy * mu) = (350e3) / (0.75 * 420 * 1.4) = 793.65 mm2
  assertClose(out.requiredShearFrictionAreaMm2, 793.7, 1e-2, "Avf");

  // Direct tension An = Nuc / (phi * fy) = 70e3 / (0.75 * 420) = 222.22 mm2
  assertClose(out.requiredTensionAreaMm2, 222.2, 1e-2, "An");

  // Asc,req >= max(Af + An, 2/3*Avf + An, minAsc)
  assert.ok(out.governingPrimaryReinforcementAreaMm2 > out.requiredTensionAreaMm2);
  // Provided 4 x #22 bars = 4 * 380.13 = 1520.5 mm2
  assert.ok(out.providedPrimaryReinforcementAreaMm2 >= 1500);
  assert.equal(out.primaryReinforcementSatisfied, true);

  // Horizontal ties Ah >= 0.5 * (Asc - An)
  assert.ok(out.requiredHorizontalTieAreaMm2 > 0);
  assert.equal(out.horizontalTieSatisfied, true);
  assert.equal(out.tieDistributionZoneHeightMm, (2 / 3) * 449);

  // Bearing check: plate 250 x 150 mm = 37,500 mm2
  assert.equal(out.bearingAreaMm2, 37500);
  assert.equal(out.bearingSatisfied, true);

  // STM checks: strut angle theta = arctan(jd / av) ~ 65-70 deg
  assert.ok(out.strutAngleDeg > 55 && out.strutAngleDeg < 75);
  assert.ok(out.strutForceDemandKn > input.factoredShearKn);
  assert.equal(out.strutSatisfied, true);
  assert.equal(out.nodeBearingSatisfied, true);

  // Detailing: outer welded cross bar diameter 22 mm >= primary bar diameter 22 mm
  assert.equal(out.outerAnchorageSatisfied, true);
  assert.equal(out.columnEmbedmentSatisfied, true);
  assert.equal(out.overallStatus, "PASS");
});

test("Benchmark 2: Industrial Crane Runway Corbel (CSA A23.3:19 & Roughened Interface)", () => {
  const input = CORBEL_PRESETS["crane-runway-corbel"];
  const out = calculateConcreteCorbelDesignAndDetailing(input);

  // Effective depth d = 650 - 45 - 25/2 = 592.5 mm
  assert.equal(out.effectiveDepthMm, 592.5);
  assertClose(out.shearSpanToDepthRatio, 220 / 592.5, 1e-3, "av/d");
  assert.equal(out.isCorbelGeometryValid, true);

  // CSA material reduction factors
  assert.equal(out.phiShear, 0.85);
  assert.equal(out.phiFlexure, 0.85);

  // Roughened CSA friction coefficient = 1.0 * lambda = 1.0
  assert.equal(out.frictionCoefficientMu, 1.0);

  // Maximum shear resistance Vr,max check per CSA Cl. 11.5.3
  assert.ok(out.factoredMaxShearResistanceKn > input.factoredShearKn);
  assert.ok(out.shearCapacityUtilization < 1.0);

  // Primary reinforcement provided: 5 x #25 = 5 * 490.87 = 2454.4 mm2
  assert.equal(out.primaryReinforcementSatisfied, true);
  assert.equal(out.horizontalTieSatisfied, true);
  assert.equal(out.bearingSatisfied, true);
  assert.equal(out.strutSatisfied, true);
  assert.equal(out.overallStatus, "PASS");
});

test("Benchmark 3: Parking Structure Corbel (ACI 318-19 Compact Geometry)", () => {
  const input = CORBEL_PRESETS["parking-structure-corbel"];
  const out = calculateConcreteCorbelDesignAndDetailing(input);

  assert.equal(out.effectiveDepthMm, 400 - 38 - 19 / 2);
  assert.ok(out.shearSpanToDepthRatio <= 1.0);
  assert.equal(out.isCorbelGeometryValid, true);
  assert.equal(out.isOuterDepthValid, true);

  // Moment: Mu = (180 * 140 + 36 * (400 - 352.5)) / 1000 = 26.91 kN*m
  assertClose(out.factoredMomentKnM, 26.91, 1e-2, "Mu");

  // Provided 3 x #19 bars = 3 * 283.5 = 850.5 mm2
  assert.equal(out.primaryReinforcementSatisfied, true);
  assert.equal(out.horizontalTieSatisfied, true);
  assert.equal(out.outerAnchorageSatisfied, true);
  assert.equal(out.columnEmbedmentSatisfied, true);
  assert.equal(out.overallStatus, "PASS");
});

test("Benchmark 4: Heavy Transfer Corbel (ACI 318-19 High-Capacity STM Verification)", () => {
  const input = CORBEL_PRESETS["heavy-transfer-corbel"];
  const out = calculateConcreteCorbelDesignAndDetailing(input);

  // d = 800 - 50 - 29/2 = 735.5 mm
  assert.equal(out.effectiveDepthMm, 735.5);
  assert.ok(out.shearSpanToDepthRatio < 0.5);

  // High shear demand 800 kN, high tension 160 kN
  assert.ok(out.factoredMaxShearResistanceKn > 800);
  assert.ok(out.shearCapacityUtilization < 1.0);

  // STM strut force C_strut > 800 kN
  assert.ok(out.strutForceDemandKn > 800);
  assert.equal(out.strutSatisfied, true);
  assert.equal(out.nodeBearingSatisfied, true);
  assert.equal(out.overallStatus, "PASS");
});

test("Geometry boundary conditions and out-of-scope corbel triggers", () => {
  const base = CORBEL_PRESETS["precast-girder-bracket"];

  // 1. av / d > 1.0 violates corbel action
  const longSpanInput: ConcreteCorbelInput = {
    ...base,
    shearSpanMm: 500, // 500 / 449 = 1.11 > 1.0
  };
  const longSpanOut = calculateConcreteCorbelDesignAndDetailing(longSpanInput);
  assert.equal(longSpanOut.isCorbelGeometryValid, false);
  assert.equal(longSpanOut.overallStatus, "REVIEW");
  assert.ok(longSpanOut.warnings.some((w) => w.includes("av/d")));

  // 2. Outer depth h1 < 0.5*d violates ACI 318-19 §16.5.1.1(c)
  const shallowOuterInput: ConcreteCorbelInput = {
    ...base,
    outerDepthMm: 150, // 150 < 0.5 * 449 = 224.5 mm
  };
  const shallowOuterOut = calculateConcreteCorbelDesignAndDetailing(shallowOuterInput);
  assert.equal(shallowOuterOut.isOuterDepthValid, false);
  assert.equal(shallowOuterOut.overallStatus, "REVIEW");
  assert.ok(shallowOuterOut.warnings.some((w) => w.includes("h1")));
});

test("Automatic enforcement of code minimum horizontal tension Nuc >= 0.2*Vu", () => {
  const base = CORBEL_PRESETS["precast-girder-bracket"];

  // User enters 0 kN tension with enforceMinTension = true
  const zeroTensionInput: ConcreteCorbelInput = {
    ...base,
    factoredTensionKn: 0,
    enforceMinTension: true,
  };
  const out1 = calculateConcreteCorbelDesignAndDetailing(zeroTensionInput);
  assert.equal(out1.effectiveTensionDemandKn, 0.2 * 350); // 70 kN
  assert.ok(out1.requiredTensionAreaMm2 > 0);
  assert.ok(out1.narrative.some((n) => n.includes("Enforced code minimum tensile demand")));

  // User turns off enforceMinTension (e.g. low-friction Teflon pad)
  const unconstrainedTensionInput: ConcreteCorbelInput = {
    ...base,
    factoredTensionKn: 0,
    enforceMinTension: false,
  };
  const out2 = calculateConcreteCorbelDesignAndDetailing(unconstrainedTensionInput);
  assert.equal(out2.effectiveTensionDemandKn, 0);
  assert.equal(out2.requiredTensionAreaMm2, 0);
});

test("Bearing plate sizing and outer cross-bar detailing limits", () => {
  const base = CORBEL_PRESETS["precast-girder-bracket"];

  // Undersized bearing plate (50x50 mm)
  const tinyPlateInput: ConcreteCorbelInput = {
    ...base,
    bearingPlateWidthMm: 50,
    bearingPlateLengthMm: 50,
  };
  const tinyPlateOut = calculateConcreteCorbelDesignAndDetailing(tinyPlateInput);
  assert.equal(tinyPlateOut.bearingSatisfied, false);
  assert.equal(tinyPlateOut.overallStatus, "REVIEW");
  assert.ok(tinyPlateOut.warnings.some((w) => w.includes("bearing")));

  // Outer cross bar diameter smaller than primary bar (12 mm < 22 mm)
  const smallCrossBarInput: ConcreteCorbelInput = {
    ...base,
    weldedCrossBarDiameterMm: 12,
  };
  const smallCrossBarOut = calculateConcreteCorbelDesignAndDetailing(smallCrossBarInput);
  assert.equal(smallCrossBarOut.outerAnchorageSatisfied, false);
  assert.equal(smallCrossBarOut.overallStatus, "REVIEW");
  assert.ok(smallCrossBarOut.warnings.some((w) => w.includes("cross bar")));
});

test("Column embedment development length check", () => {
  const base = CORBEL_PRESETS["precast-girder-bracket"];

  // Embedment length shallower than required development length (150 mm < ld ~ 450 mm)
  const shallowEmbedInput: ConcreteCorbelInput = {
    ...base,
    columnEmbedmentDepthMm: 150,
  };
  const shallowEmbedOut = calculateConcreteCorbelDesignAndDetailing(shallowEmbedInput);
  assert.equal(shallowEmbedOut.columnEmbedmentSatisfied, false);
  assert.equal(shallowEmbedOut.overallStatus, "REVIEW");
  assert.ok(shallowEmbedOut.warnings.some((w) => w.includes("embedment depth")));
});
