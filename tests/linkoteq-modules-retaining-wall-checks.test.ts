import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateRetainingWallChecks,
  RETAINING_WALL_PRESET_COL6,
  RETAINING_WALL_PRESET_COL7,
  RETAINING_WALL_PRESET_COL9,
  RETAINING_WALL_PRESET_PILE,
  type RetainingWallChecksInput,
} from "../lib/linkoteq-modules/retaining-wall-checks.ts";

const near = (actual: number, expected: number, tolerance = 1e-9, msg = "") => {
  const diff = Math.abs(actual - expected);
  const scale = Math.max(1, Math.abs(expected));
  assert.ok(
    diff <= tolerance * scale,
    `${msg} Expected ${expected}, got ${actual} (diff: ${diff}, tol: ${tolerance * scale})`,
  );
};

test("Workbook Parity — Sheet1 Column 6 Baseline (11m wall, 20 kPa surcharge, dry retaining)", () => {
  const result = calculateRetainingWallChecks(RETAINING_WALL_PRESET_COL6);

  // Geometric derivations
  near(result.heelWidth, 0.0);
  near(result.stemHeight, 10.2);

  // Discrete force breakdown
  near(result.Qv, 0.0);
  near(result.Q1, 110.0);
  near(result.P1, 665.5);
  near(result.W1, 0.0);
  near(result.W2, 0.0);
  near(result.P2a, -665.5);
  near(result.P2p, -2662.0);
  near(result.G1, -391.68);
  near(result.G2, -30.72);
  near(result.S1, 0.0);
  near(result.S2, 0.0);

  // Overturning moments & Safety Factor
  near(result.overturningMoment, 2707.2466666666664);
  near(result.resistingMoment, -887.3333333333333);
  near(result.overturningSafetyFactor, 0.32776227754151205);
  assert.equal(result.overturningPass, false); // FS 0.328 < 1.5

  // Bearing pressure distribution & Parity SF (Row 70 = 2.040896)
  near(result.totalVerticalReaction, 422.4);
  near(result.requiredHorizontalP2, -8121.74);
  near(result.momentAboutBaseCenter, 337.92);
  near(result.baseSectionModulus, 2.34375);
  near(result.uniformBearingPressure, 264.0);
  near(result.momentBearingPressure, 144.1792);
  near(result.maxBearingPressure, 408.1792);
  near(result.bearingSafetyFactor, 2.040896);
  assert.equal(result.bearingPass, false); // 408.2 kPa > 200 kPa

  // Sliding resistance
  near(result.drivingLateralForce, 775.5);
  near(result.frictionResistance, -114.048);
  near(result.slidingActiveSafetyFactor, 1.0052198581560283);
  near(result.passivePressureUtilization, 0.2484793388429752);
  near(result.slidingPassiveSafetyFactor, 3.5796879432624116);
  assert.equal(result.slidingPass, true); // FS 3.58 >= 1.5
});

test("Workbook Parity — Sheet1 Column 7 (11m full hydrostatic head, 4.8 kPa surcharge)", () => {
  const result = calculateRetainingWallChecks(RETAINING_WALL_PRESET_COL7);

  // Hydrostatic & coupled water forces
  near(result.Q1, 26.4);
  near(result.P1, 635.25);
  near(result.W1, 593.505);
  near(result.W2, -4.905);
  near(result.P2a, -635.25);
  near(result.P2p, -2541.0);

  // Overturning
  near(result.overturningMoment, 4311.08);
  near(result.resistingMoment, -847.0);
  near(result.overturningSafetyFactor, 0.19647048999322675);

  // Bearing (dead load unchanged)
  near(result.totalVerticalReaction, 422.4);
  near(result.maxBearingPressure, 408.1792);
  near(result.bearingSafetyFactor, 2.040896);

  // Sliding
  near(result.drivingLateralForce, 1250.25);
  near(result.frictionResistance, -114.048);
  near(result.slidingActiveSafetyFactor, 0.5993185362927415);
  near(result.passivePressureUtilization, 0.44714757969303426);
  near(result.slidingPassiveSafetyFactor, 2.1236136772645473);
});

test("Workbook Parity — Columns 8 through 12 Multi-Scenario Validation", () => {
  // Column 8: dry retaining side (hw_ret = 0, w_ret = 0), 4.8 kPa surcharge
  const col8Input: RetainingWallChecksInput = {
    ...RETAINING_WALL_PRESET_COL7,
    retainingWaterHead: 0.0,
    retainingMoisture: 0.0,
  };
  const res8 = calculateRetainingWallChecks(col8Input);
  near(res8.overturningMoment, 2134.895);
  near(res8.overturningSafetyFactor, 0.3967408233191797);
  near(res8.slidingActiveSafetyFactor, 1.1409268437521412);
  near(res8.slidingPassiveSafetyFactor, 4.042738049014458);

  // Column 9: zero surcharge, full hydrostatic head
  const res9 = calculateRetainingWallChecks(RETAINING_WALL_PRESET_COL9);
  near(res9.overturningMoment, 4165.88);
  near(res9.overturningSafetyFactor, 0.20331838651137338);
  near(res9.slidingActiveSafetyFactor, 0.612246598847898);
  near(res9.slidingPassiveSafetyFactor, 2.1694227233729624);

  // Column 10: zero surcharge, dry retaining side
  const col10Input: RetainingWallChecksInput = {
    ...RETAINING_WALL_PRESET_COL9,
    retainingWaterHead: 0.0,
    retainingMoisture: 0.0,
  };
  const res10 = calculateRetainingWallChecks(col10Input);
  near(res10.overturningMoment, 1989.695);
  near(res10.overturningSafetyFactor, 0.4256933851670734);
  near(res10.slidingActiveSafetyFactor, 1.1887109440068533);
  near(res10.slidingPassiveSafetyFactor, 4.212055303048331);

  // Column 11: partial retaining moisture w_ret = 0.15, dry backfill
  const col11Input: RetainingWallChecksInput = {
    ...RETAINING_WALL_PRESET_COL9,
    retainingMoisture: 0.15,
    backfillMoisture: 0.0,
  };
  const res11 = calculateRetainingWallChecks(col11Input);
  near(res11.overturningMoment, 4167.515);
  near(res11.overturningSafetyFactor, 0.20323862061684245);
  near(res11.slidingActiveSafetyFactor, 0.6098026050758695);
  near(res11.slidingPassiveSafetyFactor, 2.160762723244259);

  // Column 12: dry retaining side & dry backfill, zero surcharge
  const col12Input: RetainingWallChecksInput = {
    ...RETAINING_WALL_PRESET_COL9,
    retainingMoisture: 0.0,
    backfillMoisture: 0.0,
  };
  const res12 = calculateRetainingWallChecks(col12Input);
  near(res12.overturningMoment, 1991.33);
  near(res12.overturningSafetyFactor, 0.42534386565762583);
  near(res12.slidingActiveSafetyFactor, 1.1795324675324674);
  near(res12.slidingPassiveSafetyFactor, 4.179532467532468);
});

test("Equilibrium Invariants — Vertical forces, moment arms, and soil overburden", () => {
  // Test a retaining wall with realistic heel and toe projections
  const wallWithProjections: RetainingWallChecksInput = {
    height: 4.5,
    backfillDepth: 1.2,
    baseWidth: 2.8,
    stemThickness: 0.4,
    baseThickness: 0.5,
    toeWidth: 0.8,
    allowableBearingPressure: 220.0,
    activePressureCoeff: 0.33,
    passivePressureCoeff: 3.0,
    frictionCoeff: 0.45,
    soilUnitWeight: 19.0,
    retainingWaterHead: 1.5,
    backfillWaterHead: 0.6,
    retainingMoisture: 0.2,
    backfillMoisture: 0.1,
    surcharge: 10.0,
  };

  const res = calculateRetainingWallChecks(wallWithProjections);

  // Heel width = B - toe - stem = 2.8 - 0.8 - 0.4 = 1.6 m
  near(res.heelWidth, 1.6);
  near(res.stemHeight, 4.0);

  // Soil weight on heel S1: (gamma_s + 9.81 * w_ret) * heel * stemHeight
  const expectedS1 = -(19.0 + 9.81 * 0.2) * 1.6 * 4.0;
  near(res.S1, expectedS1);

  // Vertical equilibrium: total vertical load R must match sum of all vertical downward loads
  const expectedR = -(res.Qv + res.G1 + res.G2 + res.S1 + res.S2);
  near(res.totalVerticalReaction, expectedR);

  // Base bearing pressure: uniform + moment must yield positive compression
  assert.ok(res.totalVerticalReaction > 0);
  near(res.uniformBearingPressure, res.totalVerticalReaction / 2.8);
  near(res.maxBearingPressure, res.uniformBearingPressure + res.momentBearingPressure);
  near(res.minBearingPressure, res.uniformBearingPressure - res.momentBearingPressure);
});

test("Pile-Supported Retaining Wall Mode — Sheet1 (2) Equilibrium & Safety Factors", () => {
  const result = calculateRetainingWallChecks(RETAINING_WALL_PRESET_PILE);

  assert.ok(result.pileCalculations, "Expected pileCalculations to be defined");
  const p = result.pileCalculations;

  // Verify couple equilibrium: R1 - R2 = 2 * M_pile / pileLeverArm
  const expectedDiff = (2 * p.pileDrivingMoment) / (RETAINING_WALL_PRESET_PILE.pileLeverArm ?? 1.0166);
  near(p.compressionPileReaction - p.tensionPileReaction, expectedDiff);

  // Verify vertical sum equilibrium: (R1 + R2) = R_pile
  near(p.compressionPileReaction + p.tensionPileReaction, p.pileVerticalReaction);

  // Verify safety factor calculations
  near(p.pileBearingSafetyFactor, (RETAINING_WALL_PRESET_PILE.pileBearingCapacity ?? 150) / p.compressionPileReaction);
  assert.ok(p.governingPileSafetyFactor > 0);
});

test("Boundary Protection & Input Validation — Reject invalid and nonfinite inputs", () => {
  const base = RETAINING_WALL_PRESET_COL6;

  // Nonfinite / NaN values
  assert.throws(() => calculateRetainingWallChecks({ ...base, height: NaN }));
  assert.throws(() => calculateRetainingWallChecks({ ...base, baseWidth: Infinity }));

  // Non-positive dimensions
  assert.throws(() => calculateRetainingWallChecks({ ...base, height: 0 }));
  assert.throws(() => calculateRetainingWallChecks({ ...base, height: -5 }));
  assert.throws(() => calculateRetainingWallChecks({ ...base, baseWidth: -1 }));
  assert.throws(() => calculateRetainingWallChecks({ ...base, stemThickness: 0 }));

  // Geometry conflicts
  assert.throws(() => calculateRetainingWallChecks({ ...base, baseThickness: 12.0 })); // baseThickness > height
  assert.throws(() => calculateRetainingWallChecks({ ...base, stemThickness: 1.2, toeWidth: 0.8, baseWidth: 1.5 })); // stem + toe > base

  // Invalid soil parameters
  assert.throws(() => calculateRetainingWallChecks({ ...base, activePressureCoeff: 0 }));
  assert.throws(() => calculateRetainingWallChecks({ ...base, passivePressureCoeff: -1 }));
  assert.throws(() => calculateRetainingWallChecks({ ...base, frictionCoeff: 1.5 })); // mu > 1.0
  assert.throws(() => calculateRetainingWallChecks({ ...base, frictionCoeff: -0.1 }));
  assert.throws(() => calculateRetainingWallChecks({ ...base, soilUnitWeight: 0 }));
  assert.throws(() => calculateRetainingWallChecks({ ...base, allowableBearingPressure: 0 }));
  assert.throws(() => calculateRetainingWallChecks({ ...base, retainingMoisture: -0.5 }));

  // Invalid pile parameters
  assert.throws(() =>
    calculateRetainingWallChecks({
      ...base,
      supportMode: "pile_supported",
      pileSpacing: 0,
    }),
  );
  assert.throws(() =>
    calculateRetainingWallChecks({
      ...base,
      supportMode: "pile_supported",
      pileLeverArm: -1,
    }),
  );
});
