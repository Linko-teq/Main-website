import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateRetainingWall,
  RETAINING_WALL_PRESET_STANDARD,
  RETAINING_WALL_PRESET_SLOPED,
  RETAINING_WALL_PRESET_HIGH_SURCHARGE,
  type RetainingWallInput,
} from "../lib/linkoteq-modules/retaining-wall-checks.ts";

const near = (actual: number, expected: number, tolerance = 1e-9, msg?: string) => {
  const diff = Math.abs(actual - expected);
  const scale = Math.max(1, Math.abs(expected));
  assert.ok(
    diff <= tolerance * scale,
    `${msg ?? "Value mismatch"}: actual ${actual} != expected ${expected} (diff ${diff}, tol ${tolerance * scale})`,
  );
};

test("Benchmark 1: Standard Cantilever Wall 3.5 m baseline parity and stability checks", () => {
  const p = RETAINING_WALL_PRESET_STANDARD;
  const res = calculateRetainingWall(p);

  // Exact Rankine earth pressure coefficients for phi = 32°
  const phiRad = (32 * Math.PI) / 180;
  const expectedKa = (1 - Math.sin(phiRad)) / (1 + Math.sin(phiRad));
  const expectedKp = (1 + Math.sin(phiRad)) / (1 - Math.sin(phiRad));
  near(res.Ka, expectedKa, 1e-9, "Rankine Ka");
  near(res.Kp, expectedKp, 1e-9, "Rankine Kp");

  // Base friction coefficient for phiBase = 28°
  const expectedMu = Math.tan((28 * Math.PI) / 180);
  near(res.mu, expectedMu, 1e-9, "Base friction mu");

  // Geometry
  assert.equal(res.H_total, 3900);
  assert.equal(res.B_heel, 1550);

  // Stability factors of safety
  assert.ok(res.FS_OT >= 1.5, `Overturning FS ${res.FS_OT} must meet or exceed 1.5`);
  assert.ok(res.FS_SL >= 1.5, `Sliding FS ${res.FS_SL} must meet or exceed 1.5`);

  // Kern and contact
  assert.ok(res.insideKern, "Resultant must lie inside middle-third kern");
  assert.equal(res.upliftOccurs, false);
  assert.equal(res.contactRatio, 1.0);

  // Soil bearing pressures
  assert.ok(res.q_toe_SLS <= p.qa, "Peak SLS bearing pressure must not exceed qa");
  assert.ok(res.q_heel_SLS >= 0, "Heel bearing pressure must be non-negative in kern");
  assert.ok(res.q_toe_ULS <= p.qrf, "Factored ULS bearing pressure must not exceed qrf");

  // Stem flexure and shear
  assert.ok(res.Mf_stem <= res.Mr_stem, "Stem flexural demand must be within factored capacity");
  assert.ok(res.Vf_stem <= res.Vc_stem, "Stem shear demand must be within concrete shear resistance");
  assert.ok(res.As_prov_stem >= res.As_min_stem, "Provided stem steel must meet minimum reinforcement");

  // Overall satisfaction
  assert.equal(res.overallSatisfied, true);
  assert.equal(res.checks.length, 8);
  assert.ok(res.checks.every((c) => c.satisfied));
});

test("Benchmark 2: Sloped backfill wall 4.0 m generalized Rankine thrust and vertical component", () => {
  const p = RETAINING_WALL_PRESET_SLOPED;
  const res = calculateRetainingWall(p);

  // Generalized Rankine Ka with slope beta = 12°, phi = 34°
  const betaRad = (12 * Math.PI) / 180;
  const phiRad = (34 * Math.PI) / 180;
  const cosB = Math.cos(betaRad);
  const cosP = Math.cos(phiRad);
  const radTerm = Math.sqrt(cosB ** 2 - cosP ** 2);
  const expectedKa = cosB * ((cosB - radTerm) / (cosB + radTerm));
  near(res.Ka, expectedKa, 1e-9, "Sloped Rankine Ka");

  // Geometry
  assert.equal(res.H_total, 4450);
  assert.equal(res.B_heel, 1650);

  // Stability factors of safety
  assert.ok(res.FS_OT >= 1.5, `Sloped overturning FS ${res.FS_OT} >= 1.5`);
  assert.ok(res.FS_SL >= 1.5, `Sloped sliding FS ${res.FS_SL} >= 1.5`);
  assert.equal(res.insideKern, true);
  assert.equal(res.overallSatisfied, true);
});

test("Benchmark 3: High commercial surcharge correctly detects sliding and bearing exceedance", () => {
  const p = RETAINING_WALL_PRESET_HIGH_SURCHARGE;
  const res = calculateRetainingWall(p);

  // Surcharge lateral thrust is active
  assert.ok(res.Fh_total > 50, "Total lateral thrust must reflect heavy 20 kPa surcharge");
  // Due to high surcharge and narrow base B=2.2m, sliding FS < 1.5 and ULS bearing exceeds
  assert.equal(res.overallSatisfied, false);
  const slidingCheck = res.checks.find((c) => c.id === "sliding");
  assert.ok(slidingCheck && !slidingCheck.satisfied, "Sliding check must fail under high surcharge");
  const bearingCheck = res.checks.find((c) => c.id === "bearing_uls");
  assert.ok(bearingCheck && !bearingCheck.satisfied, "ULS bearing check must fail under high surcharge");
});

test("Tension detachment / uplift equilibrium verification", () => {
  // Force eccentricity outside kern by reducing heel length
  const p: RetainingWallInput = {
    ...RETAINING_WALL_PRESET_STANDARD,
    B: 1800,
    B_toe: 400,
    t_base: 400,
    // B_heel = 1800 - 400 - 400 = 1000 mm
    q_surcharge: 15.0,
  };
  const res = calculateRetainingWall(p);

  assert.equal(res.insideKern, false, "Resultant must lie outside middle third");
  assert.equal(res.upliftOccurs, true, "Uplift must occur on heel");
  assert.equal(res.q_heel_SLS, 0, "Heel pressure must be zero in detachment regime");
  assert.ok(res.contactRatio < 1.0, "Contact ratio must be less than 1.0");

  // Vertical equilibrium check: area of triangular soil pressure must equal total vertical load N
  const integratedSoilReaction = 0.5 * res.q_toe_SLS * res.effectiveContact;
  near(integratedSoilReaction, res.N, 1e-9, "Integrated triangular bearing reaction must equal vertical load N");

  // Centroid of triangular bearing pressure acts at x_res = effectiveContact / 3
  near(res.x_res, res.effectiveContact / 3, 1e-9, "Resultant position must equal effectiveContact / 3");
});

test("Passive resistance toe inclusion toggle check", () => {
  const baseInput = RETAINING_WALL_PRESET_STANDARD;
  const withoutPassive = calculateRetainingWall({ ...baseInput, includePassive: false });
  const withPassive = calculateRetainingWall({ ...baseInput, includePassive: true });

  assert.ok(withPassive.R_sliding > withoutPassive.R_sliding, "Passive resistance must increase sliding resistance");
  assert.ok(withPassive.FS_SL > withoutPassive.FS_SL, "Passive resistance must increase FS_sl");
  // Overturning Mo and vertical load N remain unchanged
  near(withPassive.Mo, withoutPassive.Mo, 1e-9);
  near(withPassive.N, withoutPassive.N, 1e-9);
});

test("Zero base friction boundary condition", () => {
  const p: RetainingWallInput = {
    ...RETAINING_WALL_PRESET_STANDARD,
    phiBase: 0,
    cohesionBase: 0,
    includePassive: false,
  };
  const res = calculateRetainingWall(p);
  near(res.mu, 0, 1e-9);
  near(res.R_sliding, 0, 1e-9);
  near(res.FS_SL, 0, 1e-9);
  assert.equal(res.checks.find((c) => c.id === "sliding")?.satisfied, false);
});

test("Strict input validation and boundary condition errors", () => {
  const valid = RETAINING_WALL_PRESET_STANDARD;

  // Non-finite values
  assert.throws(() => calculateRetainingWall({ ...valid, H_stem: NaN }), /finite numeric/);
  assert.throws(() => calculateRetainingWall({ ...valid, B: Infinity }), /finite numeric/);

  // Negative or zero geometry
  assert.throws(() => calculateRetainingWall({ ...valid, H_stem: 0 }), /strictly positive/);
  assert.throws(() => calculateRetainingWall({ ...valid, t_top: -100 }), /strictly positive/);
  assert.throws(() => calculateRetainingWall({ ...valid, t_base: 200 }), /base thickness.*greater than or equal/);
  assert.throws(() => calculateRetainingWall({ ...valid, B_toe: -50 }), /cannot be negative/);
  assert.throws(() => calculateRetainingWall({ ...valid, B: 800, B_toe: 600, t_base: 400 }), /heel projection.*must be positive/);

  // Invalid soil friction angles
  assert.throws(() => calculateRetainingWall({ ...valid, phiSoil: 0 }), /between 0° and 60°/);
  assert.throws(() => calculateRetainingWall({ ...valid, phiSoil: 65 }), /between 0° and 60°/);
  assert.throws(() => calculateRetainingWall({ ...valid, betaBackfill: 35, phiSoil: 30 }), /less than soil friction angle/);

  // Invalid concrete & reinforcement
  assert.throws(() => calculateRetainingWall({ ...valid, fc: 0 }), /strictly positive/);
  assert.throws(() => calculateRetainingWall({ ...valid, fy: -400 }), /strictly positive/);
  assert.throws(() => calculateRetainingWall({ ...valid, barSpacingStem: 0 }), /strictly positive/);
  assert.throws(
    () => calculateRetainingWall({ ...valid, barSizeStem: "55M" as any }),
    /Invalid Canadian bar size/,
  );
});
