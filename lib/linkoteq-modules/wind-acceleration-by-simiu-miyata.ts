/**
 * Wind Acceleration by Simiu & Miyata Engine
 *
 * Lineage and Context:
 * - Direct clean-room analytical implementation and normative verification against the
 *   structural engineering wind dynamic design aid authored by Joseph Fu / GFG / AH (Mar 2008)
 *   ("Excell Spreadsheets/From Joseph/Simiu Miyata.xls").
 * - Governing Standards & References:
 *   - Simiu & Miyata, "Design of Buildings and Bridges for Wind", John Wiley & Sons, 2006:
 *     - Chapter 5: Along-Wind Dynamic Response, Wind Profiles, Gust Factors, and Resonant Inertial Acceleration.
 *     - Chapter 6: Across-Wind Response, Vortex Shedding, and Torsional Response of Tall Buildings.
 *   - ASCE 7 (Minimum Design Loads and Associated Criteria for Buildings and Other Structures):
 *     - Section 26.11 & Chapter 31: Wind tunnel / dynamic procedures and occupant comfort criteria.
 *   - ISO 6897 / ISO 10137 & NBCC Commentary I: Serviceability occupant comfort acceleration
 *     and rotational velocity criteria for wind-sensitive tall buildings.
 *
 * Engineering Mechanics:
 * - Power-law / logarithmic boundary layer wind speed profile scaled from 10 m reference speed V(10).
 * - Along-wind resonant inertial acceleration a1 derived from turbulence spectrum and modal mass M1.
 * - Across-wind peak dynamic response and acceleration a2 driven by vortex shedding and aerodynamic wake buffeting.
 * - Peak torsional RMS moment Trms, roof torsional acceleration aT, and torsional velocity Vt.
 * - Coincidence combination (factor = 0.80) of translational and corner torsional accelerations a3
 *   for building occupant comfort evaluation against residential (15–18 milli-g) and commercial (20–30 milli-g) limits.
 */

export interface SurfaceRoughnessOption {
  readonly id: string;
  readonly name: string;
  readonly zoM: number;
}

export const SURFACE_ROUGHNESS_PRESETS: readonly SurfaceRoughnessOption[] = [
  { id: "sand", name: "Sand", zoM: 0.0005 },
  { id: "water", name: "Water / Coastal", zoM: 0.005 },
  { id: "open", name: "Open terrain / fields", zoM: 0.02 },
  { id: "suburbs", name: "Suburbs / towns", zoM: 0.15 },
  { id: "forest", name: "Pine forest (avg. 15 m trees)", zoM: 1.0 },
  { id: "dense_urban", name: "Dense urban areas", zoM: 1.0 },
  { id: "large_city", name: "Centres of large cities", zoM: 2.0 },
] as const;

export interface WindAccelerationInput {
  /** Mean hourly reference 10-year wind speed at 10 m height V(10) (m/s). Default: 24.6 m/s. */
  referenceWindSpeedV10Ms: number;
  /** Windward average pressure coefficient Cw. Default: 0.8. */
  windwardPressureCoeffCw: number;
  /** Leeward average pressure coefficient Cl. Default: 0.5. */
  leewardPressureCoeffCl: number;
  /** Surface roughness length zo (m). Default: 0.02 m. */
  surfaceRoughnessZoM: number;
  /** Building plan dimension across Direction 1 B (m). Default: 40.0 m. */
  buildingWidthBM: number;
  /** Building plan dimension across Direction 2 L (m). Default: 60.0 m. */
  buildingLengthLM: number;
  /** Building total height H (m). Default: 240.0 m. */
  buildingHeightHM: number;
  /** Fundamental natural frequency in Direction 1 n1 (Hz). Default: 0.25 Hz. */
  frequencyDir1N1Hz: number;
  /** Fundamental natural frequency in Direction 2 n2 (Hz). Default: 0.20 Hz. */
  frequencyDir2N2Hz: number;
  /** Fundamental natural frequency in Torsion nT (Hz). Default: 0.30 Hz. */
  frequencyTorsionNtHz: number;
  /** Structural damping ratio in Direction 1 xi1 (fraction of critical). Default: 0.02. */
  dampingRatioDir1Xi1: number;
  /** Structural damping ratio in Direction 2 xi2 (fraction of critical). Default: 0.02. */
  dampingRatioDir2Xi2: number;
  /** Structural damping ratio in Torsion xiT (fraction of critical). Default: 0.02. */
  dampingRatioTorsionXiT: number;
  /** Average specific mass / bulk density of building rho_b (kg/m³). Default: 250 kg/m³. */
  buildingDensityRhoBKgM3: number;
  /** Specific mass / density of air rho_a (kg/m³). Default: 1.25 kg/m³. */
  airDensityRhoAKgM3: number;
}

export interface DirectionalAccelerationResult {
  /** Direction label (e.g. "Direction 1 (B = 40 m)" or "Direction 2 (L = 60 m)"). */
  directionLabel: string;
  /** Along-wind acceleration in physical units a1(z) (m/s²). */
  alongWindAccZMs2: number;
  /** Along-wind acceleration at top of building a1 (milli-g). */
  alongWindAccMilliG: number;
  /** Across-wind peak roof displacement y_pk(H) (m). */
  acrossWindPeakDispM: number;
  /** Across-wind peak acceleration in physical units a_pk(z) (m/s²). */
  acrossWindPeakAccZMs2: number;
  /** Across-wind peak acceleration at top of building a2 (milli-g). */
  acrossWindPeakAccMilliG: number;
  /** Translational component of torsional acceleration at building corner a3 (milli-g). */
  cornerTorsionalAccMilliG: number;
  /** Combined across-wind and torsional acceleration with 0.80 coincidence factor (milli-g). */
  combinedAcrossAndTorsionMilliG: number;
  /** Combined along-wind and torsional acceleration with 0.80 coincidence factor (milli-g). */
  combinedAlongAndTorsionMilliG: number;
  /** Occupant comfort status for residential buildings (15-18 milli-g guideline). */
  residentialComfortStatus: "PASS" | "REVIEW" | "EXCEED";
  /** Occupant comfort status for commercial buildings (20-30 milli-g guideline). */
  commercialComfortStatus: "PASS" | "REVIEW" | "EXCEED";
}

export interface TorsionalResponseResult {
  /** Equivalent torsional reference length Ltor (m). */
  torsionalReferenceLengthM: number;
  /** Radius of gyration of floor plan rm (m). */
  radiusOfGyrationM: number;
  /** RMS torsional moment demand Trms (kN·m). */
  rmsTorsionalMomentKnm: number;
  /** Peak torsional acceleration at roof level a_pk(H) (rad/s²). */
  peakTorsionalAccRadS2: number;
  /** Peak torsional acceleration at roof level aT (milli-rad/s²). */
  peakTorsionalAccMilliRadS2: number;
  /** Peak torsional velocity for 10-year return period Vt(10) (milli-rad/s). */
  torsionalVelocity10YrMilliRadS: number;
  /** Peak torsional velocity for 1-year return period Vt(1) (milli-rad/s). */
  torsionalVelocity1YrMilliRadS: number;
  /** 10-year torsional velocity check against 3.0 milli-rad/s residential limit. */
  torsionalVelocity10YrCheck: "PASS" | "EXCEED";
  /** 1-year torsional velocity check against 1.5 milli-rad/s residential limit. */
  torsionalVelocity1YrCheck: "PASS" | "EXCEED";
}

export interface WindAccelerationOutput {
  /** Mean hourly wind speed at building roof height H V(H) (m/s). */
  meanWindSpeedRoofVHMs: number;
  /** Logarithmic velocity profile coefficient Q = 2*ln(H/zo) - 1. */
  profileFactorQ: number;
  /** Mean resonant response factor J = 0.78 * Q². */
  resonantFactorJ: number;
  /** Quasi-static response factor for Direction 1 B1 (kg). */
  quasiStaticResponseB1Kg: number;
  /** Quasi-static response factor for Direction 2 B2 (kg). */
  quasiStaticResponseB2Kg: number;
  /** Fundamental modal mass M1 = B * L * H * rho_b / 3 (kg). */
  modalMassM1Kg: number;
  /** Total building plan area A = B * L (m²). */
  floorPlanAreaM2: number;
  /** Drag coefficient CD = Cw + Cl. */
  dragCoeffCd: number;
  /** Atmospheric friction velocity u_* = (V(H)/2.5) / ln(H/zo) (m/s). */
  frictionVelocityUAstMs: number;
  /** Reduced frequency parameter for Direction 1 N1. */
  reducedFrequencyN1: number;
  /** Reduced frequency parameter for Direction 2 N2. */
  reducedFrequencyN2: number;
  /** Resonant response factor for Direction 1 R1. */
  resonantResponseR1: number;
  /** Resonant response factor for Direction 2 R2. */
  resonantResponseR2: number;

  /** Acceleration response for Wind in Direction 1. */
  direction1: DirectionalAccelerationResult;
  /** Acceleration response for Wind in Direction 2. */
  direction2: DirectionalAccelerationResult;
  /** Torsional response characteristics and rotational velocity checks. */
  torsion: TorsionalResponseResult;

  /** Verification summary text. */
  summary: string;
}

export interface WindAccelerationBenchmark {
  benchmarkId: string;
  name: string;
  description: string;
  input: WindAccelerationInput;
  expected: {
    meanWindSpeedRoofVHMs: number;
    dir1AlongWindMilliG: number;
    dir1AcrossWindMilliG: number;
    dir1CombinedAcrossTorMilliG: number;
    dir1CombinedAlongTorMilliG: number;
    dir2AlongWindMilliG: number;
    dir2AcrossWindMilliG: number;
    dir2CombinedAcrossTorMilliG: number;
    dir2CombinedAlongTorMilliG: number;
    torsionalAccMilliRadS2: number;
    torsionalVel10YrMilliRadS: number;
    torsionalVel1YrMilliRadS: number;
  };
}

export const WIND_ACCELERATION_BENCHMARKS: readonly WindAccelerationBenchmark[] = [
  {
    benchmarkId: "BM1",
    name: "Halcrow Yolles / Joseph Fu Baseline (Simiu Miyata.xls)",
    description: "240 m high-rise tower (40 m × 60 m, open terrain z0 = 0.02 m, V10 = 24.6 m/s, rho_b = 250 kg/m³).",
    input: {
      referenceWindSpeedV10Ms: 24.6,
      windwardPressureCoeffCw: 0.8,
      leewardPressureCoeffCl: 0.5,
      surfaceRoughnessZoM: 0.02,
      buildingWidthBM: 40.0,
      buildingLengthLM: 60.0,
      buildingHeightHM: 240.0,
      frequencyDir1N1Hz: 0.25,
      frequencyDir2N2Hz: 0.20,
      frequencyTorsionNtHz: 0.30,
      dampingRatioDir1Xi1: 0.02,
      dampingRatioDir2Xi2: 0.02,
      dampingRatioTorsionXiT: 0.02,
      buildingDensityRhoBKgM3: 250.0,
      airDensityRhoAKgM3: 1.25,
    },
    expected: {
      meanWindSpeedRoofVHMs: 37.180057,
      dir1AlongWindMilliG: 2.230328,
      dir1AcrossWindMilliG: 11.053946,
      dir1CombinedAcrossTorMilliG: 14.011247,
      dir1CombinedAlongTorMilliG: 6.952353,
      dir2AlongWindMilliG: 3.839425,
      dir2AcrossWindMilliG: 14.774076,
      dir2CombinedAcrossTorMilliG: 16.987351,
      dir2CombinedAlongTorMilliG: 8.239631,
      torsionalAccMilliRadS2: 3.044374,
      torsionalVel10YrMilliRadS: 1.615091,
      torsionalVel1YrMilliRadS: 0.969054,
    },
  },
  {
    benchmarkId: "BM2",
    name: "Dense Urban High-Rise Tower (z0 = 1.0 m)",
    description: "300 m skyscraper in dense urban city core (35 m × 50 m, z0 = 1.0 m, V10 = 26.0 m/s, n1 = 0.18 Hz).",
    input: {
      referenceWindSpeedV10Ms: 26.0,
      windwardPressureCoeffCw: 0.8,
      leewardPressureCoeffCl: 0.5,
      surfaceRoughnessZoM: 1.0,
      buildingWidthBM: 35.0,
      buildingLengthLM: 50.0,
      buildingHeightHM: 300.0,
      frequencyDir1N1Hz: 0.18,
      frequencyDir2N2Hz: 0.16,
      frequencyTorsionNtHz: 0.24,
      dampingRatioDir1Xi1: 0.015,
      dampingRatioDir2Xi2: 0.015,
      dampingRatioTorsionXiT: 0.015,
      buildingDensityRhoBKgM3: 220.0,
      airDensityRhoAKgM3: 1.25,
    },
    expected: {
      meanWindSpeedRoofVHMs: 31.379821,
      dir1AlongWindMilliG: 4.001065,
      dir1AcrossWindMilliG: 18.266035,
      dir1CombinedAcrossTorMilliG: 21.050312,
      dir1CombinedAlongTorMilliG: 9.638336,
      dir2AlongWindMilliG: 5.935120,
      dir2AcrossWindMilliG: 21.288377,
      dir2CombinedAcrossTorMilliG: 23.468186,
      dir2CombinedAlongTorMilliG: 11.185581,
      torsionalAccMilliRadS2: 4.480461,
      torsionalVel10YrMilliRadS: 2.971198,
      torsionalVel1YrMilliRadS: 1.782719,
    },
  },
  {
    benchmarkId: "BM3",
    name: "Coastal / Water Open Exposure (z0 = 0.005 m)",
    description: "150 m waterfront commercial building (45 m × 45 m square plan, coastal water exposure, V10 = 28.0 m/s).",
    input: {
      referenceWindSpeedV10Ms: 28.0,
      windwardPressureCoeffCw: 0.8,
      leewardPressureCoeffCl: 0.5,
      surfaceRoughnessZoM: 0.005,
      buildingWidthBM: 45.0,
      buildingLengthLM: 45.0,
      buildingHeightHM: 150.0,
      frequencyDir1N1Hz: 0.32,
      frequencyDir2N2Hz: 0.32,
      frequencyTorsionNtHz: 0.40,
      dampingRatioDir1Xi1: 0.02,
      dampingRatioDir2Xi2: 0.02,
      dampingRatioTorsionXiT: 0.02,
      buildingDensityRhoBKgM3: 260.0,
      airDensityRhoAKgM3: 1.25,
    },
    expected: {
      meanWindSpeedRoofVHMs: 42.151655,
      dir1AlongWindMilliG: 4.082416,
      dir1AcrossWindMilliG: 14.185031,
      dir1CombinedAcrossTorMilliG: 17.526569,
      dir1CombinedAlongTorMilliG: 9.444477,
      dir2AlongWindMilliG: 4.082416,
      dir2AcrossWindMilliG: 14.185031,
      dir2CombinedAcrossTorMilliG: 17.526569,
      dir2CombinedAlongTorMilliG: 9.444477,
      torsionalAccMilliRadS2: 4.124092,
      torsionalVel10YrMilliRadS: 1.640924,
      torsionalVel1YrMilliRadS: 0.984554,
    },
  },
];

const G_ACC = 9.81; // m/s²
const ACROSS_WIND_C = 0.00065;
const ACROSS_WIND_P = 3.3;

function evaluateComfort(accMilliG: number, isCommercial: boolean): "PASS" | "REVIEW" | "EXCEED" {
  if (isCommercial) {
    if (accMilliG <= 20.0) return "PASS";
    if (accMilliG <= 30.0) return "REVIEW";
    return "EXCEED";
  } else {
    if (accMilliG <= 15.0) return "PASS";
    if (accMilliG <= 18.0) return "REVIEW";
    return "EXCEED";
  }
}

/**
 * Frequency response integral C(nu) = 1/nu - (1 - exp(-2*nu)) / (2*nu^2).
 */
function computeCIntegral(nu: number): number {
  if (nu <= 1e-6) return 1.0;
  return 1.0 / nu - (1.0 - Math.exp(-2.0 * nu)) / (2.0 * (nu * nu));
}

/**
 * Calculates building wind acceleration and torsional velocity per Simiu & Miyata (2006).
 */
export function calculateWindAcceleration(input: WindAccelerationInput): WindAccelerationOutput {
  // Validate inputs
  const V10 = input.referenceWindSpeedV10Ms;
  const Cw = input.windwardPressureCoeffCw;
  const Cl = input.leewardPressureCoeffCl;
  const zo = input.surfaceRoughnessZoM;
  const B = input.buildingWidthBM;
  const L = input.buildingLengthLM;
  const H = input.buildingHeightHM;
  const n1 = input.frequencyDir1N1Hz;
  const n2 = input.frequencyDir2N2Hz;
  const nT = input.frequencyTorsionNtHz;
  const xi1 = input.dampingRatioDir1Xi1;
  const xi2 = input.dampingRatioDir2Xi2;
  const xiT = input.dampingRatioTorsionXiT;
  const rho_b = input.buildingDensityRhoBKgM3;
  const rho_a = input.airDensityRhoAKgM3;

  if (V10 <= 0 || !Number.isFinite(V10)) throw new Error("Reference wind speed V(10) must be positive.");
  if (zo <= 0 || !Number.isFinite(zo)) throw new Error("Surface roughness length zo must be positive.");
  if (B <= 0 || L <= 0 || H <= 0 || !Number.isFinite(B) || !Number.isFinite(L) || !Number.isFinite(H)) {
    throw new Error("Building dimensions B, L, H must be positive numbers.");
  }
  if (H <= zo) throw new Error("Building height H must exceed surface roughness length zo.");
  if (n1 <= 0 || n2 <= 0 || nT <= 0 || !Number.isFinite(n1) || !Number.isFinite(n2) || !Number.isFinite(nT)) {
    throw new Error("Natural frequencies n1, n2, nT must be positive numbers.");
  }
  if (xi1 <= 0 || xi2 <= 0 || xiT <= 0 || !Number.isFinite(xi1) || !Number.isFinite(xi2) || !Number.isFinite(xiT)) {
    throw new Error("Damping ratios xi1, xi2, xiT must be positive numbers.");
  }
  if (rho_b <= 0 || rho_a <= 0 || !Number.isFinite(rho_b) || !Number.isFinite(rho_a)) {
    throw new Error("Building and air densities must be positive numbers.");
  }

  // 1. Mean hourly wind speed at elevation H
  const lnTerm = Math.log(H / zo);
  const refLn = Math.log(10.0 / 0.02);
  const VH = V10 * Math.pow(zo / 0.02, 0.07) * lnTerm / refLn;

  // 2. Profile factor Q & Mean resonant factor J
  const Q = 2.0 * lnTerm - 1.0;
  const J = 0.78 * Math.pow(Q, 2);

  // 3. Quasi-static response factors B1 & B2
  const B1 = (6.71 * Math.pow(Q, 2)) / (1.0 + (0.26 * B) / H);
  const B2 = (6.71 * Math.pow(Q, 2)) / (1.0 + (0.26 * L) / H);

  // 4. Modal mass M1 and Floor plan area
  const modalMassM1Kg = (B * L * H * rho_b) / 3.0;
  const floorPlanAreaM2 = B * L;
  const CD = Cw + Cl;

  // 5. Atmospheric friction velocity u_*
  const u_ast = (VH / 2.5) / lnTerm;

  // 6. Reduced frequency parameters N1 and N2
  const N1 = ((n1 * H) / u_ast) / Q;
  const N2 = ((n2 * H) / u_ast) / Q;

  // 7. Spatial correlation coefficients nu1, nu2
  const new1_1 = 3.55 * N1;
  const new1_2 = 3.55 * N2;
  const minDim = Math.min(B, L);
  const new2_1 = (12.32 * N1 * minDim) / H;
  const new2_2 = (12.32 * N2 * minDim) / H;

  // 8. Integrals C1 and C2
  const C1_1 = computeCIntegral(new1_1);
  const C1_2 = computeCIntegral(new1_2);
  const C2_1 = computeCIntegral(new2_1);
  const C2_2 = computeCIntegral(new2_2);

  // 9. Coherence pressure factors
  const C2Df_1 = Math.pow(Cw, 2) + Math.pow(Cl, 2) + 2.0 * Cw * Cl * C2_1;
  const C2Df_2 = Math.pow(Cw, 2) + Math.pow(Cl, 2) + 2.0 * Cw * Cl * C2_2;

  // 10. Resonant response factors R1 and R2
  const R1 =
    ((0.59 * Math.pow(Q, 2) * Math.pow(N1, -2.0 / 3.0) / xi1) *
      (C2Df_1 / Math.pow(CD, 2)) *
      C1_1) /
    (1.0 + (3.95 * N1 * B) / H);

  const R2 =
    ((0.59 * Math.pow(Q, 2) * Math.pow(N2, -2.0 / 3.0) / xi2) *
      (C2Df_2 / Math.pow(CD, 2)) *
      C1_2) /
    (1.0 + (3.95 * N2 * L) / H);

  // 11. Along-wind accelerations
  // Dir 1 (Wind on width B)
  const a1_z_dir1 = (4.0 * 0.5 * rho_a * Math.pow(u_ast, 2) * CD * B * H * Math.sqrt(R1)) / modalMassM1Kg;
  const a1_g_dir1 = (a1_z_dir1 * 1000.0) / G_ACC;

  // Dir 2 (Wind on length L)
  const a2_z_dir2 = (4.0 * 0.5 * rho_a * Math.pow(u_ast, 2) * CD * L * H * Math.sqrt(R2)) / modalMassM1Kg;
  const a2_g_dir2 = (a2_z_dir2 * 1000.0) / G_ACC;

  // 12. Across-wind peak response
  const sqrtArea = Math.sqrt(floorPlanAreaM2);
  const y_pk_H1 =
    ACROSS_WIND_C *
    Math.pow((VH / n1) / sqrtArea, ACROSS_WIND_P) *
    (sqrtArea / Math.sqrt(xi1)) *
    (rho_a / rho_b);

  const y_pk_H2 =
    ACROSS_WIND_C *
    Math.pow((VH / n2) / sqrtArea, ACROSS_WIND_P) *
    (sqrtArea / Math.sqrt(xi2)) *
    (rho_a / rho_b);

  const a_pk_z1 = Math.pow(2.0 * Math.PI * n1, 2) * y_pk_H1;
  const a_pk_g1 = (a_pk_z1 / G_ACC) * 1000.0;

  const a_pk_z2 = Math.pow(2.0 * Math.PI * n2, 2) * y_pk_H2;
  const a_pk_g2 = (a_pk_z2 / G_ACC) * 1000.0;

  // 13. Torsional response
  // Equivalent torsional reference length Ltor
  const Ltor = (Math.pow(B, 2) + Math.pow(L, 2)) / (2.0 * sqrtArea);
  // Radius of gyration rm
  const rm = Math.sqrt((Math.pow(B, 2) + Math.pow(L, 2)) / 12.0);

  // Trms (kN·m)
  const Trms =
    (0.0017 / Math.sqrt(xiT)) *
    rho_a *
    Math.pow(Ltor, 4) *
    H *
    Math.pow(nT, 2) *
    Math.pow((VH / nT) / Ltor, 2.68) /
    1000.0;

  // Peak roof torsional acceleration a_pk(H) (rad/s²) & (milli-rad/s²)
  const a_pk_H = ((7.6 * Trms * 1000.0) / rho_b / floorPlanAreaM2 / H) / Math.pow(rm, 2);
  const a_g_tor = a_pk_H * 1000.0; // milli-rad/s²

  // Torsional velocity Vt (milli-rad/s)
  const Vt_10yr = (a_g_tor / nT) / (2.0 * Math.PI);
  const Vt_1yr = Vt_10yr * 0.6;

  // 14. Corner translational torsional acceleration component
  const a3_corner = (a_g_tor * rm) / G_ACC;

  // 15. Combinations (coincidence factor 0.80)
  const comb_across_tor_dir1 = Math.max(0.8 * (a_pk_g1 + a3_corner), a_pk_g1, a3_corner);
  const comb_along_tor_dir1 = Math.max(0.8 * (a1_g_dir1 + a3_corner), a1_g_dir1, a3_corner);

  const comb_across_tor_dir2 = Math.max(0.8 * (a_pk_g2 + a3_corner), a_pk_g2, a3_corner);
  const comb_along_tor_dir2 = Math.max(0.8 * (a2_g_dir2 + a3_corner), a2_g_dir2, a3_corner);

  const torsionResult: TorsionalResponseResult = {
    torsionalReferenceLengthM: Ltor,
    radiusOfGyrationM: rm,
    rmsTorsionalMomentKnm: Trms,
    peakTorsionalAccRadS2: a_pk_H,
    peakTorsionalAccMilliRadS2: a_g_tor,
    torsionalVelocity10YrMilliRadS: Vt_10yr,
    torsionalVelocity1YrMilliRadS: Vt_1yr,
    torsionalVelocity10YrCheck: Vt_10yr <= 3.0 ? "PASS" : "EXCEED",
    torsionalVelocity1YrCheck: Vt_1yr <= 1.5 ? "PASS" : "EXCEED",
  };

  const direction1Result: DirectionalAccelerationResult = {
    directionLabel: `Direction 1 (B = ${B.toFixed(1)} m)`,
    alongWindAccZMs2: a1_z_dir1,
    alongWindAccMilliG: a1_g_dir1,
    acrossWindPeakDispM: y_pk_H1,
    acrossWindPeakAccZMs2: a_pk_z1,
    acrossWindPeakAccMilliG: a_pk_g1,
    cornerTorsionalAccMilliG: a3_corner,
    combinedAcrossAndTorsionMilliG: comb_across_tor_dir1,
    combinedAlongAndTorsionMilliG: comb_along_tor_dir1,
    residentialComfortStatus: evaluateComfort(comb_across_tor_dir1, false),
    commercialComfortStatus: evaluateComfort(comb_across_tor_dir1, true),
  };

  const direction2Result: DirectionalAccelerationResult = {
    directionLabel: `Direction 2 (L = ${L.toFixed(1)} m)`,
    alongWindAccZMs2: a2_z_dir2,
    alongWindAccMilliG: a2_g_dir2,
    acrossWindPeakDispM: y_pk_H2,
    acrossWindPeakAccZMs2: a_pk_z2,
    acrossWindPeakAccMilliG: a_pk_g2,
    cornerTorsionalAccMilliG: a3_corner,
    combinedAcrossAndTorsionMilliG: comb_across_tor_dir2,
    combinedAlongAndTorsionMilliG: comb_along_tor_dir2,
    residentialComfortStatus: evaluateComfort(comb_across_tor_dir2, false),
    commercialComfortStatus: evaluateComfort(comb_across_tor_dir2, true),
  };

  return {
    meanWindSpeedRoofVHMs: VH,
    profileFactorQ: Q,
    resonantFactorJ: J,
    quasiStaticResponseB1Kg: B1,
    quasiStaticResponseB2Kg: B2,
    modalMassM1Kg: modalMassM1Kg,
    floorPlanAreaM2: floorPlanAreaM2,
    dragCoeffCd: CD,
    frictionVelocityUAstMs: u_ast,
    reducedFrequencyN1: N1,
    reducedFrequencyN2: N2,
    resonantResponseR1: R1,
    resonantResponseR2: R2,
    direction1: direction1Result,
    direction2: direction2Result,
    torsion: torsionResult,
    summary: `H=${H.toFixed(1)}m, V(H)=${VH.toFixed(2)}m/s | Dir 1: a1=${a1_g_dir1.toFixed(2)} milli-g, a2=${a_pk_g1.toFixed(2)} milli-g, comb=${comb_across_tor_dir1.toFixed(2)} milli-g | Dir 2: a1=${a2_g_dir2.toFixed(2)} milli-g, a2=${a_pk_g2.toFixed(2)} milli-g, comb=${comb_across_tor_dir2.toFixed(2)} milli-g | Torsion: aT=${a_g_tor.toFixed(2)} milli-rad/s², Vt(10)=${Vt_10yr.toFixed(2)} milli-rad/s`,
  };
}
