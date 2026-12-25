import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateStraightBarDevelopmentLength,
  DEV_LENGTH_PRESETS,
  lookupStandardRebar,
  STANDARD_REBAR_CATALOG,
  type StraightBarDevelopmentLengthInput,
} from "../lib/linkoteq-modules/straight-bar-development-length.ts";

test("standard rebar catalog contains expected US and Canadian bars", () => {
  assert.ok(STANDARD_REBAR_CATALOG.length >= 19);
  const bar8 = lookupStandardRebar("#8");
  assert.ok(bar8);
  assert.equal(bar8?.diameterMm, 25.4);
  assert.equal(bar8?.areaMm2, 510);

  const bar20M = lookupStandardRebar("20M");
  assert.ok(bar20M);
  assert.equal(bar20M?.diameterMm, 19.5);
  assert.equal(bar20M?.areaMm2, 300);

  const bar25M = lookupStandardRebar("25M");
  assert.ok(bar25M);
  assert.equal(bar25M?.diameterMm, 25.2);
});

test("ACI 318-19 detailed tension development length matches analytical benchmark", () => {
  const input = DEV_LENGTH_PRESETS["beam-bottom-bars-normalweight-aci"];
  const res = calculateStraightBarDevelopmentLength(input);
  assert.ok(res);
  assert.equal(res?.standard, "ACI_318_19");
  assert.equal(res?.calculationMode, "tension-development");
  assert.equal(res?.castingPositionFactor, 1.0);
  assert.equal(res?.coatingFactor, 1.0);
  assert.equal(res?.sizeFactor, 1.0);
  assert.equal(res?.gradeFactor, 1.0);
  assert.equal(res?.densityFactor, 1.0);

  // cb = min(cc + db/2, (s_clear + db)/2) = min(40 + 12.7, (50 + 25.4)/2) = min(52.7, 37.7) = 37.7 mm
  assert.equal(res?.coverOrSpacingParameterMm, 37.7);

  // Ktr = (40 * Atr) / (s * n) = (40 * 142) / (150 * 2) = 5680 / 300 = 18.933 mm
  assert.ok(Math.abs(res!.transverseReinforcementIndexKtrMm - 18.933) < 0.01);

  // Confinement term = (37.7 + 18.933) / 25.4 = 56.633 / 25.4 = 2.2297 <= 2.5
  assert.ok(Math.abs(res!.confinementTerm - 2.2297) < 0.01);

  // ld = [420 / (1.1 * 1.0 * sqrt(30) * 2.2297)] * 25.4 = [420 / (1.1 * 5.4772 * 2.2297)] * 25.4 = [420 / 13.434] * 25.4 = 31.263 * 25.4 = 794.1 mm
  assert.ok(res!.requiredLengthMm >= 790 && res!.requiredLengthMm <= 800);
  assert.equal(res?.overallStatus, "PASS");
  assert.equal(res?.anchorageSatisfied, true);
});

test("top bar effect and epoxy coating factor enforce code ceiling of 1.7", () => {
  const input: StraightBarDevelopmentLengthInput = {
    ...DEV_LENGTH_PRESETS["bridge-deck-epoxy-coated-aci"],
    calculationMode: "tension-development",
    coatingCondition: "epoxy-small-cover-or-spacing", // psi_e = 1.5
    castingPosition: "top-bar", // psi_t = 1.3
  };
  const res = calculateStraightBarDevelopmentLength(input);
  assert.ok(res);
  // 1.3 * 1.5 = 1.95 > 1.7, must cap at 1.7
  assert.equal(res?.castingPositionFactor, 1.3);
  assert.equal(res?.coatingFactor, 1.5);
  assert.equal(res?.combinedCastingCoatingFactor, 1.7);
  assert.ok(res!.narrative.some((n) => n.includes("capped at maximum allowable 1.7")));
});

test("CSA A23.3:19 detailed tension development length matches Clause 12.2.3", () => {
  const input = DEV_LENGTH_PRESETS["slab-top-reinforcement-csa"];
  const res = calculateStraightBarDevelopmentLength(input);
  assert.ok(res);
  assert.equal(res?.standard, "CSA_A23_3_19");
  assert.equal(res?.castingPositionFactor, 1.3);
  assert.equal(res?.sizeFactor, 0.8); // 20M <= 20 mm
  assert.equal(res?.densityFactor, 1.0); // normal-density k3 = 1.0

  // dcs = min(cc + db/2, 2/3 * sClear) = min(30 + 9.75, 2/3 * 150) = min(39.75, 100) = 39.75 mm
  assert.equal(res?.coverOrSpacingParameterMm, 39.75);

  // Ktr = 0 (no stirrups in slab)
  assert.equal(res?.transverseReinforcementIndexKtrMm, 0);

  // Confinement term = 39.75 / 19.5 = 2.0385 <= 2.5
  assert.ok(Math.abs(res!.confinementTerm - 2.0385) < 0.01);

  // ld = 1.15 * [(1.3 * 1.0 * 1.0 * 0.8) / 2.0385] * (400 / sqrt(35)) * 19.5
  // factors = (1.04 / 2.0385) = 0.51018
  // ld = 1.15 * 0.51018 * 67.612 * 19.5 = 773.3 mm -> round to 774 mm
  assert.ok(res!.requiredLengthMm >= 770 && res!.requiredLengthMm <= 780);
});

test("simplified code expressions evaluate consistently against detailed methods", () => {
  const detailedInput = DEV_LENGTH_PRESETS["beam-bottom-bars-normalweight-aci"];
  const simplifiedInput: StraightBarDevelopmentLengthInput = {
    ...detailedInput,
    method: "simplified",
  };
  const resDetailed = calculateStraightBarDevelopmentLength(detailedInput);
  const resSimplified = calculateStraightBarDevelopmentLength(simplifiedInput);

  assert.ok(resDetailed);
  assert.ok(resSimplified);
  assert.equal(resSimplified?.method, "simplified");
  // For #8 bar with wide clearance, simplified denom is 1.7.
  // ld = (420 / (1.7 * 1.0 * sqrt(30))) * 25.4 = (420 / 9.311) * 25.4 = 45.107 * 25.4 = 1146 mm
  assert.ok(resSimplified!.requiredLengthMm > resDetailed!.requiredLengthMm);
});

test("high-strength concrete ceiling limits effective sqrt(f'c)", () => {
  const highStrengthAci: StraightBarDevelopmentLengthInput = {
    ...DEV_LENGTH_PRESETS["beam-bottom-bars-normalweight-aci"],
    concreteStrengthMpa: 85, // sqrt(85) = 9.22 > 8.3 MPa limit
  };
  const resAci = calculateStraightBarDevelopmentLength(highStrengthAci);
  assert.ok(resAci);
  assert.equal(resAci?.effectiveSqrtFcMpa, 8.3);
  assert.ok(resAci!.warnings.some((w) => w.includes("exceeds the code limit of 8.3 MPa")));

  const highStrengthCsa: StraightBarDevelopmentLengthInput = {
    ...DEV_LENGTH_PRESETS["slab-top-reinforcement-csa"],
    concreteStrengthMpa: 85, // sqrt(85) = 9.22 > 8.0 MPa limit
  };
  const resCsa = calculateStraightBarDevelopmentLength(highStrengthCsa);
  assert.ok(resCsa);
  assert.equal(resCsa?.effectiveSqrtFcMpa, 8.0);
  assert.ok(resCsa!.warnings.some((w) => w.includes("exceeds the code limit of 8.0 MPa")));
});

test("compression development length incorporates confinement and 200 mm floor", () => {
  const compInput: StraightBarDevelopmentLengthInput = {
    ...DEV_LENGTH_PRESETS["column-compression-lap-splice-csa"],
    calculationMode: "compression-development",
    barDiameterMm: 11.3, // 10M small bar
    isEnclosedBySpiralOrTies: true,
  };
  const res = calculateStraightBarDevelopmentLength(compInput);
  assert.ok(res);
  assert.equal(res?.calculationMode, "compression-development");
  assert.equal(res?.compressionConfinementFactor, 0.75);
  // Small bar basic length < 200 mm, code floor 200 mm governs
  assert.ok(res!.requiredLengthMm >= 200);
});

test("lap splice calculations verify Class A, Class B, and compression splices", () => {
  const baseInput = DEV_LENGTH_PRESETS["bridge-deck-epoxy-coated-aci"];
  const resA = calculateStraightBarDevelopmentLength({
    ...baseInput,
    calculationMode: "tension-lap-splice-a",
  });
  const resB = calculateStraightBarDevelopmentLength({
    ...baseInput,
    calculationMode: "tension-lap-splice-b",
  });

  assert.ok(resA);
  assert.ok(resB);
  assert.equal(resA?.spliceMultiplier, 1.0);
  assert.equal(resB?.spliceMultiplier, 1.3);
  assert.ok(resB!.requiredLengthMm > resA!.requiredLengthMm);
  assert.ok(Math.abs(resB!.rawCalculatedLengthMm / resA!.rawCalculatedLengthMm - 1.3) < 0.01);

  // Compression lap splice in CSA
  const csaCompSplice = calculateStraightBarDevelopmentLength(
    DEV_LENGTH_PRESETS["column-compression-lap-splice-csa"],
  );
  assert.ok(csaCompSplice);
  assert.equal(csaCompSplice?.calculationMode, "compression-lap-splice");
  assert.ok(csaCompSplice!.requiredLengthMm >= 300);
});

test("boundary condition handling: invalid inputs return null, short embedment warns", () => {
  assert.equal(
    calculateStraightBarDevelopmentLength({
      ...DEV_LENGTH_PRESETS["beam-bottom-bars-normalweight-aci"],
      barDiameterMm: 0,
    }),
    null,
  );
  assert.equal(
    calculateStraightBarDevelopmentLength({
      ...DEV_LENGTH_PRESETS["beam-bottom-bars-normalweight-aci"],
      concreteStrengthMpa: -10,
    }),
    null,
  );

  // Available anchorage length shorter than required
  const shortInput: StraightBarDevelopmentLengthInput = {
    ...DEV_LENGTH_PRESETS["beam-bottom-bars-normalweight-aci"],
    availableLengthMm: 400, // required is ~795 mm
  };
  const shortRes = calculateStraightBarDevelopmentLength(shortInput);
  assert.ok(shortRes);
  assert.equal(shortRes?.anchorageSatisfied, false);
  assert.equal(shortRes?.overallStatus, "WARN");
  assert.ok(shortRes!.warnings.some((w) => w.includes("Available anchorage length")));
});
