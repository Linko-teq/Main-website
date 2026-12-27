import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateSeismicRetainingWall,
  calculateMononobeOkabeKae,
  calculateCoulombKa,
  SEISMIC_RETAINING_WALL_BENCHMARKS,
} from "../lib/linkoteq-modules/seismic-retaining-wall-design.ts";

test("calculateMononobeOkabeKae matches exact theoretical M-O formulation and workbook sheet 2", () => {
  // Case from sheet 2: phi = 34 deg, delta = 22 deg, beta_w = 3.17983 deg, i = 26.47 deg, theta = 4.18543 deg
  const phiRad = (34.0 * Math.PI) / 180.0;
  const deltaRad = (22.0 * Math.PI) / 180.0;
  const betaRad = (3.179830119864234 * Math.PI) / 180.0;
  const iRad = (26.47 * Math.PI) / 180.0;
  const thetaRad = (4.1854301710569324 * Math.PI) / 180.0;

  const Kae = calculateMononobeOkabeKae(phiRad, deltaRad, betaRad, iRad, thetaRad);
  assert.ok(Math.abs(Kae - 0.59413477) < 1e-6, `Kae ${Kae} should equal 0.594135`);

  // Zero seismic angle theta = 0 should equal static Coulomb Ka
  const KaStatic = calculateCoulombKa(phiRad, deltaRad, betaRad, iRad);
  const KaeZero = calculateMononobeOkabeKae(phiRad, deltaRad, betaRad, iRad, 0.0);
  assert.equal(KaStatic, KaeZero);
});

test("Benchmark 1 (Workbook 20180529_Retaling Wall.xlsx) satisfies exact static equilibrium", () => {
  const bm1 = SEISMIC_RETAINING_WALL_BENCHMARKS[0];
  const res = calculateSeismicRetainingWall(bm1.input);

  // Ka static: 0.333
  assert.equal(res.staticActiveKa, 0.333);

  // Dead weights: Stem = 9.72 kN, Pad = 16.20 kN, Heel soil = 14.40 kN
  assert.ok(Math.abs(res.stemWeightKN - 9.72) < 1e-4, `stemWeight ${res.stemWeightKN} != 9.72`);
  assert.ok(Math.abs(res.footingWeightKN - 16.20) < 1e-4, `footingWeight ${res.footingWeightKN} != 16.20`);
  assert.ok(Math.abs(res.heelSoilWeightKN - 14.40) < 1e-4, `heelSoilWeight ${res.heelSoilWeightKN} != 14.40`);
  assert.ok(Math.abs(res.totalDeadWeightKN - 40.32) < 1e-4, `totalDeadWeight ${res.totalDeadWeightKN} != 40.32`);

  // Static lateral forces: Fa = 4.7952 kN, Fsur = 4.7952 kN
  assert.ok(Math.abs(res.staticActiveThrustKN - 4.7952) < 1e-4, `Fa ${res.staticActiveThrustKN} != 4.7952`);
  assert.ok(Math.abs(res.staticSurchargeThrustKN - 4.7952) < 1e-4, `Fsur ${res.staticSurchargeThrustKN} != 4.7952`);

  // Static Overturning & Stabilizing Moments: M_over = 4.7952 kN*m, M_stab = 29.4624 kN*m
  assert.ok(Math.abs(res.staticOverturningMomentKNm - 4.7952) < 1e-4, `M_over ${res.staticOverturningMomentKNm} != 4.7952`);
  assert.ok(Math.abs(res.staticStabilizingMomentKNm - 29.4624) < 1e-4, `M_stab ${res.staticStabilizingMomentKNm} != 29.4624`);
  assert.ok(Math.abs(res.staticOverturningFS - 6.144144) < 1e-4, `FS_over ${res.staticOverturningFS} != 6.144144`);

  // Static Sliding: F_push = 9.5904 kN, F_resist = 18.144 kN, FS_slide = 1.89189
  assert.ok(Math.abs(res.staticPushingForceKN - 9.5904) < 1e-4, `F_push ${res.staticPushingForceKN} != 9.5904`);
  assert.ok(Math.abs(res.staticResistingForceKN - 18.144) < 1e-4, `F_resist ${res.staticResistingForceKN} != 18.144`);
  assert.ok(Math.abs(res.staticSlidingFS - 1.891892) < 1e-4, `FS_slide ${res.staticSlidingFS} != 1.891892`);

  // Static Eccentricity & Bearing: e = 0.138214 m, q_max = 41.7408 kPa, q_min = 12.0192 kPa
  assert.ok(Math.abs(res.staticEccentricityM - 0.138214) < 1e-4, `e ${res.staticEccentricityM} != 0.138214`);
  assert.ok(Math.abs(res.staticMaxSoilStressKPa - 41.7408) < 1e-4, `q_max ${res.staticMaxSoilStressKPa} != 41.7408`);
  assert.ok(Math.abs(res.staticMinSoilStressKPa - 12.0192) < 1e-4, `q_min ${res.staticMinSoilStressKPa} != 12.0192`);
  assert.equal(res.staticKernCheckPassed, true);
  assert.equal(res.staticBearingCheckPassed, true);

  // Section service and design moments
  assert.ok(Math.abs(res.stemServiceMomentKNm - 2.390625) < 1e-4, `M1,s ${res.stemServiceMomentKNm} != 2.390625`);
  assert.ok(Math.abs(res.stemDesignMomentKNm - 3.825) < 1e-4, `M1,d ${res.stemDesignMomentKNm} != 3.825`);
  assert.ok(Math.abs(res.stemDesignShearKN - 2.25494) < 1e-3, `Vd ${res.stemDesignShearKN} != 2.25494`);
});

test("Benchmark 1 satisfies Richards-Elms seismic coefficients and dynamic stability", () => {
  const bm1 = SEISMIC_RETAINING_WALL_BENCHMARKS[0];
  const res = calculateSeismicRetainingWall(bm1.input);

  // kh = 0.16 * 0.86 * (0.16 / 2.0)^0.25 = 0.07317975
  assert.ok(Math.abs(res.effectiveKh - 0.07318) < 1e-4, `kh ${res.effectiveKh} != 0.07318`);
  assert.ok(Math.abs(res.seismicInertiaAngleDeg - 4.1854) < 1e-3, `theta ${res.seismicInertiaAngleDeg} != 4.1854`);

  // Kae with phi=30, delta=20, theta=4.1854 deg
  assert.ok(Math.abs(res.activeSeismicKa_ae - 0.345898) < 1e-4, `Kae ${res.activeSeismicKa_ae} != 0.345898`);

  // Seismic sliding and overturning factors of safety
  assert.ok(res.seismicSlidingFS >= 1.15, `Seismic sliding FS ${res.seismicSlidingFS} must be >= 1.15`);
  assert.ok(res.seismicOverturningFS >= 1.5, `Seismic overturning FS ${res.seismicOverturningFS} must be >= 1.5`);

  // Structural inertia demand: F_inertia = W_total * kh = 40.32 * 0.07317975 = 2.9506 kN
  assert.ok(Math.abs(res.seismicStructureInertiaKN - 2.9506) < 1e-3, `F_inertia ${res.seismicStructureInertiaKN} != 2.9506`);

  // Transient seismic bearing capacity: q_allow_eq = 1.5 * 150 = 225 kPa
  assert.equal(res.seismicAllowableBearingKPa, 225.0);
  assert.equal(res.seismicBearingCheckPassed, true);
  assert.equal(res.overallStatus, "PASS");
});

test("Benchmark 2 (Richards & Elms 11m Wall) reproduces deep wall M-O thrust and minimum weight", () => {
  const bm2 = SEISMIC_RETAINING_WALL_BENCHMARKS[1];
  const res = calculateSeismicRetainingWall(bm2.input);

  // Kae = 0.594135
  assert.ok(Math.abs(res.activeSeismicKa_ae - 0.594135) < 1e-4, `Kae ${res.activeSeismicKa_ae} != 0.594135`);

  // Dynamic thrust on stem: Eae = 0.5 * 18 * 11^2 * 0.594135 = 647.01 kN/m
  assert.ok(Math.abs(res.stemEarthThrustKN - 647.01) < 0.5, `Eae ${res.stemEarthThrustKN} != 647.01`);

  // Richards-Elms minimum wall weight Ww ~ 575.38 kN/m
  assert.ok(Math.abs(res.richardsElmsRequiredWallWeightKN - 575.38) < 1.0, `Ww ${res.richardsElmsRequiredWallWeightKN} != 575.38`);

  // Unkeyed 11m wall under steep 26.47 deg sloping surcharge is sliding-governed
  assert.ok(res.seismicSlidingFS < 1.15, `Seismic sliding governs (${res.seismicSlidingFS.toFixed(2)} < 1.15)`);
  assert.ok(res.seismicOverturningFS >= 1.5, `Seismic overturning FS ${res.seismicOverturningFS}`);
});

test("Benchmark 3 (Highway Cantilever Wall) checks high seismic zone response", () => {
  const bm3 = SEISMIC_RETAINING_WALL_BENCHMARKS[2];
  const res = calculateSeismicRetainingWall(bm3.input);

  // kh for Z = 0.35, d = 2.5: 0.35 * 0.86 * (0.35 / 2.5)^0.25 = 0.1843
  assert.ok(Math.abs(res.effectiveKh - 0.1843) < 1e-3, `kh ${res.effectiveKh} != 0.1843`);
  assert.ok(res.seismicSlidingFS >= 1.15);
  assert.ok(res.seismicOverturningFS >= 1.5);
  assert.ok(res.seismicMaxSoilStressKPa <= res.seismicAllowableBearingKPa);
});

test("Benchmark 4 (Bridge Abutment Approach Wall) evaluates combined vertical and lateral load", () => {
  const bm4 = SEISMIC_RETAINING_WALL_BENCHMARKS[3];
  const res = calculateSeismicRetainingWall(bm4.input);

  assert.ok(res.staticSlidingFS >= 1.5);
  assert.ok(res.staticOverturningFS >= 2.0);
  assert.ok(res.seismicSlidingFS >= 1.15);
  assert.ok(res.seismicOverturningFS >= 1.5);
  assert.equal(res.overallStatus, "PASS");
});

test("Monotonicity and safety safeguards: increasing seismic acceleration reduces sliding FS", () => {
  const baseInput = SEISMIC_RETAINING_WALL_BENCHMARKS[0].input;

  const resLow = calculateSeismicRetainingWall({ ...baseInput, seismicZoneFactorZ: 0.10 });
  const resMed = calculateSeismicRetainingWall({ ...baseInput, seismicZoneFactorZ: 0.25 });
  const resHigh = calculateSeismicRetainingWall({ ...baseInput, seismicZoneFactorZ: 0.40 });

  assert.ok(resLow.effectiveKh < resMed.effectiveKh);
  assert.ok(resMed.effectiveKh < resHigh.effectiveKh);
  assert.ok(resLow.activeSeismicKa_ae < resMed.activeSeismicKa_ae);
  assert.ok(resMed.activeSeismicKa_ae < resHigh.activeSeismicKa_ae);
  assert.ok(resLow.seismicSlidingFS > resMed.seismicSlidingFS);
  assert.ok(resMed.seismicSlidingFS > resHigh.seismicSlidingFS);
});

test("User direct kh override takes precedence over Richards-Elms displacement formula", () => {
  const baseInput = SEISMIC_RETAINING_WALL_BENCHMARKS[0].input;
  const res = calculateSeismicRetainingWall({
    ...baseInput,
    userKhOverride: 0.15,
  });

  assert.equal(res.effectiveKh, 0.15);
  assert.ok(Math.abs(res.seismicInertiaAngleDeg - 8.5308) < 1e-3);
});
