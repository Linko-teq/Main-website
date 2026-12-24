import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateFootingSoilStressSlidingAndUplift,
  DEFAULT_FOOTING_INPUTS,
  FOOTING_PRESETS,
  validateFootingInput,
  type FootingSoilStressSlidingAndUpliftInput,
} from "../lib/linkoteq-modules/footing-soil-stress-sliding-and-uplift.ts";

const near = (actual: number, expected: number, tolerance = 1e-9, msg?: string) => {
  const diff = Math.abs(actual - expected);
  const scale = Math.max(1, Math.abs(expected));
  assert.ok(
    diff <= tolerance * scale,
    `${msg ?? "Value mismatch"}: actual ${actual} != expected ${expected} (diff ${diff}, tol ${tolerance * scale})`,
  );
};

test("Benchmark 1: Standard Concentric Spread Footing analytical parity and kern check", () => {
  const input = DEFAULT_FOOTING_INPUTS;
  const res = calculateFootingSoilStressSlidingAndUplift(input);

  // Geometric verification
  // L = 2.80, B = 2.40 => Area = 6.72 m²
  near(res.geometry.footingAreaM2, 6.72, 1e-9, "Footing plan area");
  // Pier = 0.50 * 0.50 = 0.25 m²
  near(res.geometry.pierAreaM2, 0.25, 1e-9, "Pier plan area");
  // Overburden depth: Df - H = 1.50 - 0.60 = 0.90 m
  near(res.geometry.soilOverburdenHeightM, 0.90, 1e-9, "Soil overburden height");
  // Total pier height: h_soil + hp_ext = 0.90 + 0.20 = 1.10 m
  near(res.geometry.pierTotalHeightM, 1.10, 1e-9, "Total pier height");
  // Lever arm from pier top to footing bottom: 1.10 + 0.60 = 1.70 m
  near(res.geometry.leverArmFromPierTopM, 1.70, 1e-9, "Lever arm from pier top");
  // Effective depth: 600 - 75 - 20 = 505 mm
  assert.equal(res.geometry.effectiveDepthMm, 505, "Effective depth d");

  // Dead weight components
  // W_ftg = 6.72 * 0.60 * 24.0 = 96.768 kN -> 96.8 kN
  near(res.geometry.footingWeightKn, 96.8, 0.01, "Footing self weight");
  // W_pier = 0.25 * 1.10 * 24.0 = 6.6 kN
  near(res.geometry.pierWeightKn, 6.6, 0.01, "Pier self weight");
  // W_soil = (6.72 - 0.25) * 0.90 * 18.5 = 6.47 * 0.90 * 18.5 = 107.7255 kN -> 107.7 kN
  near(res.geometry.soilOverburdenWeightKn, 107.7, 0.01, "Soil overburden weight");
  // W_surch = (6.72 - 0.25) * 10.0 = 64.7 kN
  near(res.geometry.surchargeWeightKn, 64.7, 0.01, "Surcharge weight");

  // Total dead weight SLS = 96.768 + 6.6 + 107.7255 + 64.7 = 275.7935 kN -> 275.8 kN
  near(res.geometry.totalDeadWeightServKn, 275.8, 0.01, "Total service dead weight");

  // Vertical service reaction: 750 + 275.7935 = 1025.7935 kN -> 1025.8 kN
  near(res.actionsAtBase.rvServiceKn, 1025.8, 0.01, "Service vertical reaction Rv");

  // Moments at base:
  // Mx_base = 50 + 40 * 1.70 = 50 + 68 = 118.0 kN·m
  near(res.actionsAtBase.momentBaseXServKnM, 118.0, 0.01, "Mx at base");
  // My_base = 80 + 60 * 1.70 = 80 + 102 = 182.0 kN·m
  near(res.actionsAtBase.momentBaseYServKnM, 182.0, 0.01, "My at base");

  // Eccentricities:
  // ex = 182 / 1025.79 = 0.1774 m
  // ey = 118 / 1025.79 = 0.1150 m
  near(res.actionsAtBase.eccentricityXServM, 0.177, 0.01, "Eccentricity ex");
  near(res.actionsAtBase.eccentricityYServM, 0.115, 0.01, "Eccentricity ey");

  // Kern limits: L/6 = 2.80/6 = 0.467 m, B/6 = 2.40/6 = 0.400 m
  near(res.actionsAtBase.kernLimitXM, 0.467, 0.01, "Kern limit X");
  near(res.actionsAtBase.kernLimitYM, 0.400, 0.01, "Kern limit Y");
  assert.equal(res.actionsAtBase.insideKern, true, "Must be inside kern");
  assert.equal(res.actionsAtBase.contactStatus, "FULL_CONTACT_IN_KERN");
  assert.equal(res.actionsAtBase.effectiveContactRatio, 1.0, "Full contact ratio = 1.0");

  // Bearing pressure:
  // q_avg = 1025.8 / 6.72 = 152.65 kPa
  // q_max = 152.65 * (1 + 6*0.1774/2.80 + 6*0.1150/2.40) = 152.65 * (1 + 0.380 + 0.2875) = 254.5 kPa
  assert.ok(res.bearing.qMaxServKpa > 0, "qMax must be positive");
  assert.ok(res.bearing.qMinServKpa >= 0, "qMin must be non-negative in kern");

  // Sliding resistance:
  // H_serv = sqrt(60^2 + 40^2) = 72.11 kN
  near(res.actionsAtBase.shearResultantServKn, 72.1, 0.05, "Shear resultant");
  // Friction resistance = 0.45 * 1025.8 = 461.6 kN
  near(res.sliding.frictionResistanceServKn, 461.6, 0.1, "Friction resistance");
  // FS_slide = 461.6 / 72.11 = 6.40
  assert.ok(res.sliding.slidingFSServ >= 1.5, "Sliding FS must meet or exceed 1.5");
  assert.equal(res.sliding.passedSliding, true);

  // Overturning resistance:
  assert.ok(res.overturning.overturningFSServ >= 1.5, "Overturning FS must meet or exceed 1.5");
  assert.equal(res.overturning.passedOverturning, true);

  // Uplift check: compression applied -> passes
  assert.equal(res.uplift.isTensionApplied, false);
  assert.equal(res.uplift.passedUplift, true);

  // Structural checks:
  assert.equal(res.structural.passedStructural, true);
  assert.ok(res.checks.length >= 7, "Must contain all standard checks");
});

test("Benchmark 2: High Lateral Wind & Shear Footing with passive soil resistance", () => {
  const p = FOOTING_PRESETS.find((x) => x.id === "high-lateral-wind-footing")!;
  assert.ok(p, "Preset must exist");
  const res = calculateFootingSoilStressSlidingAndUplift(p.inputs);

  // Driving shear = sqrt(140^2 + 60^2) = 152.3 kN
  near(res.actionsAtBase.shearResultantServKn, 152.3, 0.1, "Driving shear resultant");

  // Passive resistance enabled:
  assert.ok(res.sliding.passiveResistanceServKn > 0, "Passive resistance must be positive");
  // Total resistance = friction + passive
  near(
    res.sliding.totalSlidingResistanceServKn,
    res.sliding.frictionResistanceServKn + res.sliding.passiveResistanceServKn,
    0.1,
    "Total sliding resistance sum",
  );
  assert.ok(res.sliding.slidingFSServ >= 1.5, "Sliding factor of safety must satisfy >= 1.5");
  assert.equal(res.sliding.passedSliding, true);
});

test("Benchmark 3: Partial Bearing Large-Moment Footing with tension detachment outside kern", () => {
  const p = FOOTING_PRESETS.find((x) => x.id === "partial-bearing-eccentric-footing")!;
  const res = calculateFootingSoilStressSlidingAndUplift(p.inputs);

  // Should lie outside middle-third kern
  assert.equal(res.actionsAtBase.insideKern, false, "Must be outside kern");
  assert.equal(res.actionsAtBase.contactStatus, "PARTIAL_CONTACT_OUTSIDE_KERN");

  // Contact ratio must be less than 1.0 (loss of contact)
  assert.ok(res.actionsAtBase.effectiveContactRatio < 1.0, "Effective contact ratio must be < 1.0");
  assert.ok(res.actionsAtBase.effectiveContactRatio > 0.0, "Effective contact ratio must be > 0.0");

  // Zero-tension soil cutoff: qMin = 0
  assert.equal(res.bearing.qMinServKpa, 0, "qMin must be 0 for partial contact detachment");
  assert.ok(res.bearing.qMaxServKpa > 0, "qMax must be positive triangular peak");

  // Warning must be issued
  assert.ok(
    res.warnings.some((w) => w.includes("outside middle-third kern")),
    "Must issue warning regarding partial contact / tension detachment",
  );
});

test("Benchmark 4: Tension Uplift Tower Anchor Footing and dead ballast verification", () => {
  const p = FOOTING_PRESETS.find((x) => x.id === "uplift-anchor-tension-footing")!;
  const res = calculateFootingSoilStressSlidingAndUplift(p.inputs);

  // Applied load is negative (tension)
  assert.equal(res.uplift.isTensionApplied, true);
  assert.equal(res.uplift.tensileUpliftServKn, 320, "Applied tensile pull = 320 kN");

  // Resisting dead ballast (footing + pier + soil)
  assert.ok(res.uplift.resistingDeadWeightKn > 320, "Dead ballast must exceed tensile pull");
  assert.ok(res.uplift.upliftFSServ >= 1.5, `Uplift factor of safety must be >= 1.5 (got ${res.uplift.upliftFSServ})`);
  assert.equal(res.uplift.netUpliftServKn, 0, "Net uplift must be 0 when ballast governs");
  assert.equal(res.uplift.passedUplift, true);
});

test("Benchmark 5: Concrete Punching Shear and One-Way Shear Verifications", () => {
  const input = {
    ...DEFAULT_FOOTING_INPUTS,
    footingThicknessMm: 700,
    axialFactoredLoadKn: 1400,
  };
  const res = calculateFootingSoilStressSlidingAndUplift(input);

  const d = 700 - 75 - 20; // 605 mm
  assert.equal(res.geometry.effectiveDepthMm, d);

  // Punching perimeter: 2*(cx + d) + 2*(cy + d) = 2*(500 + 605) + 2*(500 + 605) = 4420 mm
  assert.equal(res.structural.punchingPerimeterMm, 4420, "Punching perimeter b0");
  assert.ok(res.structural.punchingShearDemandMpa > 0, "Punching stress demand must be positive");
  assert.ok(res.structural.punchingShearCapacityMpa > 0, "Punching capacity must be positive");
  assert.ok(res.structural.punchingShearRatio <= 1.0, "Punching demand/capacity ratio must be <= 1.0");

  // One-way shear
  assert.ok(res.structural.oneWayShearDemandXKn > 0, "One-way shear demand must be positive");
  assert.ok(res.structural.oneWayShearCapacityXKn > 0, "One-way shear capacity must be positive");
  assert.ok(res.structural.oneWayShearRatioX <= 1.0, "One-way shear ratio must be <= 1.0");

  // Minimum reinforcement
  assert.ok(res.structural.minimumSteelAreaMm2 > 0, "Minimum steel must be calculated");
  assert.ok(res.structural.governingSteelAreaMm2 >= res.structural.minimumSteelAreaMm2, "Governing steel >= As_min");
});

test("Benchmark 6: Input Validation rejects invalid geometry and unphysical properties", () => {
  // Negative length
  const err1 = validateFootingInput({ ...DEFAULT_FOOTING_INPUTS, footingLengthM: -2.0 });
  assert.ok(err1.some((e) => e.includes("Footing length L")));

  // Embedment depth less than thickness
  const err2 = validateFootingInput({
    ...DEFAULT_FOOTING_INPUTS,
    footingThicknessMm: 1200,
    soilEmbedmentDepthM: 0.8,
  });
  assert.ok(err2.some((e) => e.includes("embedment depth Df cannot be less than footing thickness")));

  // Pier larger than footing
  const err3 = validateFootingInput({
    ...DEFAULT_FOOTING_INPUTS,
    footingLengthM: 1.5,
    pierLengthMm: 1800,
  });
  assert.ok(err3.some((e) => e.includes("Pier length cx")));

  // Cover exceeds thickness
  const err4 = validateFootingInput({
    ...DEFAULT_FOOTING_INPUTS,
    footingThicknessMm: 200,
    concreteCoverMm: 160,
    rebarDiameterMm: 25,
  });
  assert.ok(err4.some((e) => e.includes("Effective depth d must be greater than 50 mm")));

  // Function throws on invalid input
  assert.throws(
    () => calculateFootingSoilStressSlidingAndUplift({ ...DEFAULT_FOOTING_INPUTS, footingLengthM: -1 }),
    /validation failed/,
  );
});

test("Benchmark 7: CSA A23.3:19 Standard Mode Branch Parity", () => {
  const aciRes = calculateFootingSoilStressSlidingAndUplift({
    ...DEFAULT_FOOTING_INPUTS,
    standard: "ACI_318_19",
  });
  const csaRes = calculateFootingSoilStressSlidingAndUplift({
    ...DEFAULT_FOOTING_INPUTS,
    standard: "CSA_A23_3_19",
  });

  assert.equal(csaRes.standard, "CSA_A23_3_19");
  assert.equal(aciRes.standard, "ACI_318_19");

  // Geometry and geotechnical actions identical under same loads
  near(csaRes.geometry.footingAreaM2, aciRes.geometry.footingAreaM2, 1e-9);
  near(csaRes.actionsAtBase.rvServiceKn, aciRes.actionsAtBase.rvServiceKn, 1e-9);

  // Concrete resistance factors differ: CSA phi_c=0.65 vs ACI phi=0.75
  assert.notEqual(
    csaRes.structural.oneWayShearCapacityXKn,
    aciRes.structural.oneWayShearCapacityXKn,
    "CSA and ACI shear resistances should differ due to resistance factors",
  );
});

test("Benchmark 8: Extreme Net Uplift Warning and Safety Factor Check", () => {
  const extremeUplift: FootingSoilStressSlidingAndUpliftInput = {
    ...DEFAULT_FOOTING_INPUTS,
    axialServiceLoadKn: -800, // 800 kN upward tension
    axialFactoredLoadKn: -1200,
  };
  const res = calculateFootingSoilStressSlidingAndUplift(extremeUplift);

  assert.equal(res.uplift.isTensionApplied, true);
  assert.equal(res.uplift.passedUplift, false);
  assert.equal(res.stabilityStatus, "UNSTABLE_UPLIFT");
  assert.ok(res.uplift.netUpliftServKn > 0, "Net uplift force must be positive");
  assert.ok(res.warnings.some((w) => w.includes("Net uplift detected")));
});
