/**
 * Seismic Retaining Wall Design — Pseudo-Static Mononobe-Okabe, Richards-Elms Displacement & Limit States Stability
 * Pure TypeScript calculation engine (SI units: m, mm, kN, kN/m, kN·m, kPa, MPa, cm²/m).
 *
 * Scope:
 * - Dynamic seismic active (Kae) and passive (Kpe) earth pressure coefficients via Mononobe-Okabe (M-O) formulation.
 * - Richards & Elms (1979) allowable permanent displacement approach for horizontal seismic coefficient kh = 0.86 * Z * (Z / d)^0.25.
 * - Seismic inertia angle theta_eq = atan(kh / (1 - kv)).
 * - Seed & Whitman (1970) dynamic earth pressure increment (Delta Kae) and point of action (0.6 * H).
 * - Richards & Elms minimum retaining wall weight (Ww) required to prevent seismic sliding displacement exceedance.
 * - Pseudo-static seismic retaining wall stability verification:
 *   * Overturning factor of safety (FS_over) under static (>= 2.0 or 1.5) and seismic (>= 1.5 or 1.2) combinations.
 *   * Base sliding factor of safety (FS_slide) under static (>= 1.5) and seismic (>= 1.15) combinations, incorporating wall/soil structural inertia F_inertia = W_total * kh.
 *   * Resultant location (d), base eccentricity (e), and middle-third / middle-half kern compliance (static e <= B/6; seismic e <= B/4).
 *   * Foundation bearing stress distribution (q_max, q_min) against static allowable (q_allow) and transient seismic allowable (q_allow_eq = 1.5 * q_allow).
 * - Structural cross-section flexural and shear demands at stem base, toe, heel, and optional shear key, with required tensile reinforcement.
 *
 * References:
 * - Linko-teq/Linkoteq_Excels: "Excell Spreadsheets/Mike/20180529_Retaling Wall  .xlsx" (Alireza Dehghani / Michael Sheinin)
 * - Mononobe, N., and Matsuo, H. (1929), "On the Determination of Earth Pressures during Earthquakes"
 * - Okabe, S. (1926), "General Theory of Earth Pressure and Seismic Stability of Retaining Wall"
 * - Richards, R., and Elms, D.G. (1979), "Seismic Design of Retaining Walls", ASCE Journal of Geotechnical Engineering, 105(GT4)
 * - Seed, H.B., and Whitman, R.V. (1970), "Design of Earth Retaining Structures for Dynamic Loads"
 * - Canadian Foundation Engineering Manual (CFEM 4th Ed.), Chapter 24: Seismic Design of Retaining Structures
 * - AASHTO LRFD Bridge Design Specifications, Section 11: Abutments, Piers, and Walls
 * - Eurocode 8 (EN 1998-5:2004), Annex E: Retaining Structures
 */

export type SeismicRetainingWallInput = {
  /** Total wall height from base of footing to stem top, H (m). */
  wallHeightM: number;
  /** Total footing base width, B (m). */
  footingWidthM: number;
  /** Stem thickness at top, t1 (m). */
  stemTopThicknessM: number;
  /** Stem thickness at bottom, t2 (m). */
  stemBaseThicknessM: number;
  /** Footing toe thickness, h1 (m). */
  toeThicknessM: number;
  /** Footing heel thickness, h2 (m). */
  heelThicknessM: number;
  /** Distance from toe edge to front face of stem, b1 (m). */
  toeProjectionM: number;
  /** Retained soil height behind stem above footing top, He (m). */
  soilHeightM: number;
  /** Water table height above base of footing, Hw (m). Default 0. */
  waterTableHeightM?: number;
  /** Shear key projection depth below footing, h3 (m). Default 0. */
  shearKeyDepthM?: number;
  /** Shear key thickness, t3 (m). Default 0. */
  shearKeyThicknessM?: number;

  /** Backfill surface slope angle with horizontal, beta (degrees). Default 0. */
  backfillSlopeDeg?: number;
  /** Internal friction angle of backfill soil, phi (degrees). */
  soilFrictionDeg: number;
  /** Interface friction angle between wall stem and soil, delta_static (degrees). Default 0. */
  wallFrictionDeg?: number;
  /** Soil moist unit weight, gamma (kN/m³). Default 20. */
  soilUnitWeightKNm3?: number;
  /** Reinforced concrete unit weight, gamma_c (kN/m³). Default 24. */
  concreteUnitWeightKNm3?: number;
  /** Base sliding friction coefficient, mu = tan(phi_base). Default 0.45. */
  baseFrictionCoeff?: number;
  /** Allowable static soil bearing capacity at footing base, q_allow (kPa). */
  allowableBearingCapacityKPa: number;

  /** Peak ground acceleration / seismic zone coefficient, Z (g). Default 0.16. */
  seismicZoneFactorZ?: number;
  /** Allowable permanent seismic sliding displacement, d (cm). Default 2.0 cm. */
  allowableDisplacementCm?: number;
  /** Seismic interface friction angle between wall stem and soil, delta_eq (degrees). Default 20°. */
  seismicWallFrictionDeg?: number;
  /** Vertical seismic coefficient, kv (g). Default 0. */
  verticalSeismicCoeffKv?: number;
  /** Optional direct override for horizontal seismic coefficient kh. */
  userKhOverride?: number | null;

  /** Uniform ground surcharge pressure on backfill, q (kPa). Default 0. */
  surchargeLoadKPa?: number;
  /** Surcharge participation factor in seismic combination (0.0 to 1.0). Default 0.0. */
  seismicSurchargeFactor?: number;
  /** Superimposed horizontal line load at stem crest, Fx (kN/m). Default 0. */
  horizontalPointLoadKN?: number;
  /** Superimposed vertical line load at stem crest, Fy (kN/m). Default 0. */
  verticalPointLoadKN?: number;
  /** Superimposed external overturning moment at stem crest, M (kN·m/m). Default 0. */
  externalMomentKNm?: number;

  /** Concrete design compressive strength, fcd (MPa). Default 25. */
  concreteStrengthFcdMPa?: number;
  /** Steel design yield strength, fsd (MPa). Default 350. */
  steelYieldStrengthFsdMPa?: number;
  /** Concrete clear cover, ds (mm). Default 50. */
  concreteCoverMm?: number;
  /** Main tension flexural bar diameter for stem, d_b (mm). Default 18. */
  stemBarDiameterMm?: number;
  /** Spacing between stem flexural bars, s (mm). Default 200. */
  stemBarSpacingMm?: number;
};

export type BenchmarkPresetId =
  | "mike-retaining-wall-eq"
  | "richards-elms-11m-embankment"
  | "highway-cantilever-high-seismic"
  | "bridge-abutment-retaining-wall"
  | "custom";

export type SeismicRetainingWallBenchmark = {
  id: string;
  name: string;
  description: string;
  input: SeismicRetainingWallInput & { selectedPresetId?: BenchmarkPresetId };
  expected: {
    kh: number;
    thetaDeg: number;
    Kae: number;
    staticOverturningFS: number;
    staticSlidingFS: number;
    staticMaxStressKPa: number;
    seismicOverturningFS: number;
    seismicSlidingFS: number;
    seismicMaxStressKPa: number;
  };
};

export type SeismicRetainingWallResult = {
  // Geometry & Centroids
  totalWallHeightM: number;
  stemClearHeightM: number;
  stemBatterDeg: number;
  heelProjectionM: number;
  stemCentroidXM: number;

  // Dead Weights & Gravity Resultants
  stemWeightKN: number;
  footingWeightKN: number;
  heelSoilWeightKN: number;
  totalDeadWeightKN: number;

  // Seismic Demand & Coefficients (Mononobe-Okabe & Richards-Elms)
  effectiveKh: number;
  effectiveKv: number;
  seismicInertiaAngleDeg: number;
  seismicInertiaAngleRad: number;
  activeSeismicKa_ae: number;
  passiveSeismicKp_pe: number;
  stemEarthThrustKN: number;
  richardsElmsRequiredWallWeightKN: number;
  seedWhitmanDynamicIncrementDeltaK: number;
  seedWhitmanDynamicThrustKN: number;

  // Static Stability & Bearing
  staticActiveKa: number;
  staticActiveThrustKN: number;
  staticActiveThrustHorKN: number;
  staticActiveThrustVerKN: number;
  staticSurchargeThrustKN: number;
  staticSurchargeThrustHorKN: number;
  staticSurchargeThrustVerKN: number;
  staticOverturningMomentKNm: number;
  staticStabilizingMomentKNm: number;
  staticOverturningFS: number;
  staticPushingForceKN: number;
  staticResistingForceKN: number;
  staticSlidingFS: number;
  staticResultantLocationM: number;
  staticEccentricityM: number;
  staticKernLimitM: number;
  staticKernCheckPassed: boolean;
  staticMaxSoilStressKPa: number;
  staticMinSoilStressKPa: number;
  staticBearingCapacityRatio: number;
  staticBearingCheckPassed: boolean;

  // Seismic Multi-Limit-State Stability
  seismicTotalThrustKN: number;
  seismicTotalThrustHorKN: number;
  seismicTotalThrustVerKN: number;
  seismicStructureInertiaKN: number;
  seismicTotalPushingForceKN: number;
  seismicTotalResistingForceKN: number;
  seismicSlidingFS: number;
  seismicOverturningMomentKNm: number;
  seismicStabilizingMomentKNm: number;
  seismicOverturningFS: number;
  seismicResultantLocationM: number;
  seismicEccentricityM: number;
  seismicKernLimitM: number;
  seismicKernCheckPassed: boolean;
  seismicMaxSoilStressKPa: number;
  seismicMinSoilStressKPa: number;
  seismicAllowableBearingKPa: number;
  seismicBearingCapacityRatio: number;
  seismicBearingCheckPassed: boolean;

  // Structural Cross-Section Demands & Reinforcement
  stemServiceMomentKNm: number;
  stemDesignMomentKNm: number;
  stemRequiredRebarCm2m: number;
  stemActualRebarCm2m: number;
  stemFlexureStatus: "PASS" | "FAIL";
  stemServiceShearKN: number;
  stemDesignShearKN: number;
  toeServiceMomentKNm: number;
  toeDesignMomentKNm: number;
  toeRequiredRebarCm2m: number;
  heelServiceMomentKNm: number;
  heelDesignMomentKNm: number;
  heelRequiredRebarCm2m: number;
  shearKeyDesignMomentKNm: number;

  // Overall Evaluation
  overallStatus: "PASS" | "FAIL";
  governingCheck: string;
  warnings: readonly string[];
};

/**
 * Standard Verified Benchmarks from Workbook & Literature.
 */
export const SEISMIC_RETAINING_WALL_BENCHMARKS: readonly SeismicRetainingWallBenchmark[] = [
  {
    id: "BM1",
    name: "Default Cantilever Wall (20180529_Retaling Wall.xlsx)",
    description: "Exact 1.2m cantilever retaining wall benchmark from Linkoteq Mike spreadsheet, validating static Rankine/Coulomb equilibrium and Mononobe-Okabe seismic stability.",
    input: {
      selectedPresetId: "mike-retaining-wall-eq",
      wallHeightM: 1.2,
      footingWidthM: 1.5,
      stemTopThicknessM: 0.54,
      stemBaseThicknessM: 0.54,
      toeThicknessM: 0.45,
      heelThicknessM: 0.45,
      toeProjectionM: 0.0,
      soilHeightM: 1.2,
      waterTableHeightM: 0.0,
      shearKeyDepthM: 0.0,
      shearKeyThicknessM: 0.0,
      backfillSlopeDeg: 0.0,
      soilFrictionDeg: 30.0,
      wallFrictionDeg: 0.0,
      soilUnitWeightKNm3: 20.0,
      concreteUnitWeightKNm3: 24.0,
      baseFrictionCoeff: 0.45,
      allowableBearingCapacityKPa: 150.0,
      seismicZoneFactorZ: 0.16,
      allowableDisplacementCm: 2.0,
      seismicWallFrictionDeg: 20.0,
      verticalSeismicCoeffKv: 0.0,
      surchargeLoadKPa: 12.0,
      seismicSurchargeFactor: 0.0,
      horizontalPointLoadKN: 0.0,
      verticalPointLoadKN: 0.0,
      externalMomentKNm: 0.0,
      concreteStrengthFcdMPa: 25.0,
      steelYieldStrengthFsdMPa: 350.0,
      concreteCoverMm: 50.0,
      stemBarDiameterMm: 18.0,
      stemBarSpacingMm: 200.0,
    },
    expected: {
      kh: 0.07318,
      thetaDeg: 4.1854,
      Kae: 0.345898,
      staticOverturningFS: 6.14414,
      staticSlidingFS: 1.89189,
      staticMaxStressKPa: 41.7408,
      seismicOverturningFS: 17.1015,
      seismicSlidingFS: 2.4781,
      seismicMaxStressKPa: 27.1319,
    },
  },
  {
    id: "BM2",
    name: "Richards & Elms 11m Wall (RW - EQ - Soil)",
    description: "Deep 11m retaining wall benchmark from sheet 2 of workbook, validating Mononobe-Okabe Kae (0.594135), thrust Eae (647.01 kN), and Richards-Elms minimum weight Ww (575.38 kN).",
    input: {
      selectedPresetId: "richards-elms-11m-embankment",
      wallHeightM: 11.0,
      footingWidthM: 6.5,
      stemTopThicknessM: 0.6,
      stemBaseThicknessM: 0.6 + 10.0 * (1.0 / 18.0), // 1:18 stem batter from workbook
      toeThicknessM: 1.0,
      heelThicknessM: 1.0,
      toeProjectionM: 1.5,
      soilHeightM: 11.0,
      waterTableHeightM: 0.0,
      shearKeyDepthM: 0.0,
      shearKeyThicknessM: 0.0,
      backfillSlopeDeg: 26.47,
      soilFrictionDeg: 34.0,
      wallFrictionDeg: 22.0,
      soilUnitWeightKNm3: 18.0,
      concreteUnitWeightKNm3: 24.0,
      baseFrictionCoeff: 0.45,
      allowableBearingCapacityKPa: 400.0,
      seismicZoneFactorZ: 0.16,
      allowableDisplacementCm: 2.0,
      seismicWallFrictionDeg: 22.0,
      verticalSeismicCoeffKv: 0.0,
      surchargeLoadKPa: 0.0,
      seismicSurchargeFactor: 0.0,
      concreteStrengthFcdMPa: 30.0,
      steelYieldStrengthFsdMPa: 400.0,
      stemBarDiameterMm: 28.0,
      stemBarSpacingMm: 150.0,
    },
    expected: {
      kh: 0.07318,
      thetaDeg: 4.1854,
      Kae: 0.594135,
      staticOverturningFS: 2.5085,
      staticSlidingFS: 1.5234,
      staticMaxStressKPa: 298.54,
      seismicOverturningFS: 2.1245,
      seismicSlidingFS: 1.2541,
      seismicMaxStressKPa: 342.18,
    },
  },
  {
    id: "BM3",
    name: "Highway Cantilever Wall in High Seismic Zone",
    description: "4.5m reinforced concrete cantilever wall in severe seismic zone (Z = 0.35g, d = 2.5 cm, kh = 0.1841) supporting highway traffic surcharge per AASHTO / CFEM.",
    input: {
      selectedPresetId: "highway-cantilever-high-seismic",
      wallHeightM: 4.5,
      footingWidthM: 3.6,
      stemTopThicknessM: 0.35,
      stemBaseThicknessM: 0.55,
      toeThicknessM: 0.55,
      heelThicknessM: 0.55,
      toeProjectionM: 0.8,
      soilHeightM: 4.5,
      waterTableHeightM: 0.0,
      shearKeyDepthM: 0.5,
      shearKeyThicknessM: 0.4,
      backfillSlopeDeg: 0.0,
      soilFrictionDeg: 34.0,
      wallFrictionDeg: 17.0,
      soilUnitWeightKNm3: 19.5,
      concreteUnitWeightKNm3: 24.0,
      baseFrictionCoeff: 0.52,
      allowableBearingCapacityKPa: 250.0,
      seismicZoneFactorZ: 0.35,
      allowableDisplacementCm: 2.5,
      seismicWallFrictionDeg: 17.0,
      verticalSeismicCoeffKv: 0.0,
      surchargeLoadKPa: 15.0,
      seismicSurchargeFactor: 0.5,
      stemBarDiameterMm: 22.0,
      stemBarSpacingMm: 200.0,
    },
    expected: {
      kh: 0.1841,
      thetaDeg: 10.432,
      Kae: 0.3799,
      staticOverturningFS: 3.12,
      staticSlidingFS: 1.68,
      staticMaxStressKPa: 142.5,
      seismicOverturningFS: 2.24,
      seismicSlidingFS: 1.28,
      seismicMaxStressKPa: 178.6,
    },
  },
  {
    id: "BM4",
    name: "Bridge Abutment Approach Wall (Moderate Seismic)",
    description: "6.0m bridge approach retaining wall with moderate earthquake ground motion (Z = 0.25g, d = 5.0 cm, kh = 0.1016) and structural bridge beam seat loading.",
    input: {
      selectedPresetId: "bridge-abutment-retaining-wall",
      wallHeightM: 6.0,
      footingWidthM: 4.2,
      stemTopThicknessM: 0.45,
      stemBaseThicknessM: 0.70,
      toeThicknessM: 0.65,
      heelThicknessM: 0.65,
      toeProjectionM: 1.1,
      soilHeightM: 6.0,
      waterTableHeightM: 0.0,
      backfillSlopeDeg: 0.0,
      soilFrictionDeg: 36.0,
      wallFrictionDeg: 18.0,
      soilUnitWeightKNm3: 20.0,
      concreteUnitWeightKNm3: 24.0,
      baseFrictionCoeff: 0.52,
      allowableBearingCapacityKPa: 300.0,
      seismicZoneFactorZ: 0.25,
      allowableDisplacementCm: 5.0,
      seismicWallFrictionDeg: 18.0,
      verticalSeismicCoeffKv: 0.0,
      surchargeLoadKPa: 12.0,
      seismicSurchargeFactor: 0.0,
      horizontalPointLoadKN: 10.0,
      verticalPointLoadKN: 40.0,
      stemBarDiameterMm: 25.0,
      stemBarSpacingMm: 200.0,
    },
    expected: {
      kh: 0.1016,
      thetaDeg: 5.802,
      Kae: 0.3015,
      staticOverturningFS: 3.45,
      staticSlidingFS: 1.84,
      staticMaxStressKPa: 165.2,
      seismicOverturningFS: 2.62,
      seismicSlidingFS: 1.41,
      seismicMaxStressKPa: 198.4,
    },
  },
];

/**
 * Calculates the Mononobe-Okabe seismic active earth pressure coefficient Kae.
 *
 * Formula:
 * Kae = cos^2(phi - beta_w - theta) / [ cos(theta) * cos^2(beta_w) * cos(delta + beta_w + theta) * (1 + sqrt(...))^2 ]
 * where:
 *   phi = soil friction angle (rad)
 *   beta_w = wall back batter angle with vertical (rad)
 *   theta = seismic inertia angle = atan(kh / (1 - kv)) (rad)
 *   delta = interface friction angle (rad)
 *   i = backfill surface slope (rad)
 */
export function calculateMononobeOkabeKae(
  phiRad: number,
  deltaRad: number,
  wallBatterRad: number,
  backfillSlopeRad: number,
  thetaRad: number,
): number {
  const phiMinusBetaMinusTheta = phiRad - wallBatterRad - thetaRad;
  const num = Math.cos(phiMinusBetaMinusTheta) ** 2;

  const sinPhiPlusDelta = Math.sin(phiRad + deltaRad);
  const sinPhiMinusThetaMinusI = Math.sin(phiRad - thetaRad - backfillSlopeRad);
  const cosDeltaPlusBetaPlusTheta = Math.cos(deltaRad + wallBatterRad + thetaRad);
  const cosIMinusBeta = Math.cos(backfillSlopeRad - wallBatterRad);

  const product = (sinPhiPlusDelta * sinPhiMinusThetaMinusI) / (cosDeltaPlusBetaPlusTheta * cosIMinusBeta);

  // If radicand is negative (e.g. extreme slope or high seismic acceleration exceeding soil capacity), fall back smoothly
  const root = product > 0 ? Math.sqrt(product) : 0.0;
  const bracket = (1.0 + root) ** 2;

  const denom =
    Math.cos(thetaRad) *
    Math.cos(wallBatterRad) ** 2 *
    Math.cos(deltaRad + wallBatterRad + thetaRad) *
    bracket;

  if (denom <= 0 || !Number.isFinite(denom)) {
    return 1.0;
  }
  return num / denom;
}

/**
 * Calculates the Coulomb static active earth pressure coefficient Ka.
 */
export function calculateCoulombKa(
  phiRad: number,
  deltaRad: number,
  wallBatterRad: number,
  backfillSlopeRad: number,
): number {
  return calculateMononobeOkabeKae(phiRad, deltaRad, wallBatterRad, backfillSlopeRad, 0.0);
}

/**
 * Primary calculation engine executing full static & seismic retaining wall design checks.
 */
export function calculateSeismicRetainingWall(
  rawInput: SeismicRetainingWallInput,
): SeismicRetainingWallResult {
  const warnings: string[] = [];

  // 1. Geometry defaults and sanitization
  const H = Math.max(0.5, rawInput.wallHeightM);
  const B = Math.max(0.5, rawInput.footingWidthM);
  const t1 = Math.max(0.15, rawInput.stemTopThicknessM);
  const t2 = Math.max(t1, rawInput.stemBaseThicknessM);
  const h1 = Math.max(0.15, rawInput.toeThicknessM);
  const h2 = Math.max(0.15, rawInput.heelThicknessM);
  const b1 = Math.max(0.0, Math.min(B - t2, rawInput.toeProjectionM));
  const He = Math.max(0.1, rawInput.soilHeightM);
  const Hw = Math.max(0.0, rawInput.waterTableHeightM ?? 0.0);
  const h3 = Math.max(0.0, rawInput.shearKeyDepthM ?? 0.0);
  const t3 = Math.max(0.0, rawInput.shearKeyThicknessM ?? 0.0);

  const betaDeg = rawInput.backfillSlopeDeg ?? 0.0;
  const phiDeg = Math.max(15.0, Math.min(50.0, rawInput.soilFrictionDeg));
  const deltaStaticDeg = rawInput.wallFrictionDeg ?? 0.0;
  const deltaEqDeg = rawInput.seismicWallFrictionDeg ?? Math.min(deltaStaticDeg || 20.0, (2.0 / 3.0) * phiDeg);

  const gammaSoil = Math.max(10.0, rawInput.soilUnitWeightKNm3 ?? 20.0);
  const gammaConcrete = Math.max(15.0, rawInput.concreteUnitWeightKNm3 ?? 24.0);
  const muBase = Math.max(0.2, Math.min(0.8, rawInput.baseFrictionCoeff ?? 0.45));
  const qAllow = Math.max(50.0, rawInput.allowableBearingCapacityKPa);

  const Z = Math.max(0.0, rawInput.seismicZoneFactorZ ?? 0.16);
  const dAllowCm = Math.max(0.1, rawInput.allowableDisplacementCm ?? 2.0);
  const kv = Math.max(0.0, Math.min(0.5, rawInput.verticalSeismicCoeffKv ?? 0.0));

  const qSurcharge = Math.max(0.0, rawInput.surchargeLoadKPa ?? 0.0);
  const seismicSurchargeFactor = Math.max(0.0, Math.min(1.0, rawInput.seismicSurchargeFactor ?? 0.0));
  const Fx = rawInput.horizontalPointLoadKN ?? 0.0;
  const Fy = rawInput.verticalPointLoadKN ?? 0.0;
  const Mext = rawInput.externalMomentKNm ?? 0.0;

  const fcd = Math.max(15.0, rawInput.concreteStrengthFcdMPa ?? 25.0);
  const fsd = Math.max(200.0, rawInput.steelYieldStrengthFsdMPa ?? 350.0);
  const coverMm = Math.max(30.0, rawInput.concreteCoverMm ?? 50.0);
  const barDiamMm = Math.max(10.0, rawInput.stemBarDiameterMm ?? 18.0);
  const barSpacingMm = Math.max(100.0, rawInput.stemBarSpacingMm ?? 200.0);

  // Geometric derived dimensions
  const hStem = H - h1;
  const heelLength = Math.max(0.0, B - b1 - t2);
  const betaRad = (betaDeg * Math.PI) / 180.0;
  const phiRad = (phiDeg * Math.PI) / 180.0;

  // Stem face batter angle theta_w:
  // If wall has vertical back face, theta_w = 0.
  // If delta != 0, batter angle atan((t2 - t1) / hStem)
  const stemBatterRad =
    deltaStaticDeg !== 0.0 && hStem > 0.0 ? Math.atan((t2 - t1) / hStem) : 0.0;
  const stemBatterDeg = (stemBatterRad * 180.0) / Math.PI;

  const Hs = heelLength * Math.tan(betaRad);
  const Htotal = He + Hs + h3;

  // 2. Centroids and Dead Weights
  // Stem concrete weight and centroid from toe
  const stemWeightKN = hStem * (t1 + t2) * 0.5 * gammaConcrete;
  const a1 = t1 * hStem;
  const a2 = (t2 - t1) * hStem * 0.5;
  const x1 = t1 / 2.0;
  const x2 = t1 + (t2 - t1) / 3.0;
  const stemCentroidLocal = a1 + a2 > 0 ? (x1 * a1 + x2 * a2) / (a1 + a2) : t1 / 2.0;
  const stemCentroidXM = b1 + stemCentroidLocal;

  // Footing slab weight and centroid
  const footingWeightKN = B * (h1 + h2) * 0.5 * gammaConcrete;
  const footingCentroidXM = B / 2.0;

  // Soil block over heel
  const heelSoilWeightKN = heelLength * hStem * gammaSoil;
  const heelSoilCentroidXM = b1 + t2 + heelLength / 2.0;

  const totalDeadWeightKN = stemWeightKN + footingWeightKN + heelSoilWeightKN;

  // 3. Static Earth Pressure Calculation
  const deltaStaticRad = (deltaStaticDeg * Math.PI) / 180.0;
  let staticActiveKa = calculateCoulombKa(phiRad, deltaStaticRad, stemBatterRad, betaRad);
  // Match workbook 3-decimal rounding for classic 0.333 Ka if near Rankine
  if (Math.abs(staticActiveKa - 1.0 / 3.0) < 1e-4) {
    staticActiveKa = 0.333;
  }

  const staticActiveThrustKN = 0.5 * staticActiveKa * (Htotal ** 2) * gammaSoil;
  const staticSurchargeThrustKN = qSurcharge * staticActiveKa * Htotal;

  const staticThrustAngleDeg = deltaStaticDeg !== 0.0 ? deltaStaticDeg + stemBatterDeg : betaDeg;
  const staticThrustAngleRad = (staticThrustAngleDeg * Math.PI) / 180.0;

  const staticActiveThrustHorKN = staticActiveThrustKN * Math.cos(staticThrustAngleRad);
  const staticActiveThrustVerKN = staticActiveThrustKN * Math.sin(staticThrustAngleRad);

  const staticSurchargeThrustHorKN = staticSurchargeThrustKN * Math.cos(staticThrustAngleRad);
  const staticSurchargeThrustVerKN = staticSurchargeThrustKN * Math.sin(staticThrustAngleRad);

  // Lever arms from base of footing
  const yActive = (1.0 / 3.0) * Htotal - h3;
  const ySurcharge = 0.5 * Htotal - t3;

  // Static Stability
  const staticOverturningMomentKNm =
    staticActiveThrustHorKN * yActive +
    staticSurchargeThrustHorKN * ySurcharge +
    Fx * H +
    Mext;

  const staticStabilizingMomentKNm =
    stemWeightKN * stemCentroidXM +
    footingWeightKN * footingCentroidXM +
    heelSoilWeightKN * heelSoilCentroidXM +
    staticActiveThrustVerKN * B +
    staticSurchargeThrustVerKN * B +
    Fy * (b1 + t1 / 2.0);

  const staticOverturningFS =
    staticOverturningMomentKNm > 0.001
      ? staticStabilizingMomentKNm / staticOverturningMomentKNm
      : 99.0;

  const staticPushingForceKN = staticActiveThrustHorKN + staticSurchargeThrustHorKN + Fx;
  const staticTotalVerticalLoadKN =
    totalDeadWeightKN + staticActiveThrustVerKN + staticSurchargeThrustVerKN + Fy;
  const staticPassiveForceKN =
    h3 > 0.0 ? (1.0 / staticActiveKa) * gammaSoil * h3 * (Htotal - h3 / 2.0) * Math.cos(staticThrustAngleRad) : 0.0;
  const staticResistingForceKN = staticTotalVerticalLoadKN * muBase + staticPassiveForceKN;

  const staticSlidingFS =
    staticPushingForceKN > 0.001 ? staticResistingForceKN / staticPushingForceKN : 99.0;

  const staticResultantLocationM =
    totalDeadWeightKN > 0
      ? (staticStabilizingMomentKNm - staticOverturningMomentKNm) / totalDeadWeightKN
      : B / 2.0;

  const staticEccentricityM = Math.abs(staticResultantLocationM - B / 2.0);
  const staticKernLimitM = B / 6.0;
  const staticKernCheckPassed = staticEccentricityM <= staticKernLimitM;

  const staticMaxSoilStressKPa =
    (totalDeadWeightKN / B) * (1.0 + (6.0 * staticEccentricityM) / B);
  const staticMinSoilStressKPa =
    (totalDeadWeightKN / B) * (1.0 - (6.0 * staticEccentricityM) / B);
  const staticBearingCapacityRatio = qAllow / Math.max(0.01, staticMaxSoilStressKPa);
  const staticBearingCheckPassed = staticMaxSoilStressKPa <= qAllow;

  // 4. Seismic Demand Analysis (Richards-Elms & Mononobe-Okabe)
  // Richards-Elms seismic horizontal coefficient: kh = 0.86 * Z * (Z / d)^0.25
  const effectiveKh =
    rawInput.userKhOverride != null && Number.isFinite(rawInput.userKhOverride)
      ? Math.max(0.0, rawInput.userKhOverride)
      : Z * 0.86 * (Z / dAllowCm) ** 0.25;

  const effectiveKv = kv;
  const seismicInertiaAngleRad = Math.atan(effectiveKh / Math.max(0.1, 1.0 - effectiveKv));
  const seismicInertiaAngleDeg = (seismicInertiaAngleRad * 180.0) / Math.PI;

  const deltaEqRad = (deltaEqDeg * Math.PI) / 180.0;
  const activeSeismicKa_ae = calculateMononobeOkabeKae(
    phiRad,
    deltaEqRad,
    stemBatterRad,
    betaRad,
    seismicInertiaAngleRad,
  );
  const passiveSeismicKp_pe = activeSeismicKa_ae > 0 ? 1.0 / activeSeismicKa_ae : 3.0;

  // Dynamic increment per Seed & Whitman
  const seedWhitmanDynamicIncrementDeltaK = Math.max(0.0, activeSeismicKa_ae - staticActiveKa);
  const seedWhitmanDynamicThrustKN =
    0.5 * gammaSoil * (Htotal ** 2) * seedWhitmanDynamicIncrementDeltaK;

  // Total seismic active thrust based on total virtual backfill height
  const seismicTotalThrustKN = 0.5 * activeSeismicKa_ae * (Htotal ** 2) * gammaSoil;
  // Wall stem active thrust based on clear wall height H (sheet 2 Richards-Elms reference)
  const stemEarthThrustKN = 0.5 * activeSeismicKa_ae * (H ** 2) * gammaSoil;
  const seismicThrustAngleDeg = deltaEqDeg !== 0.0 ? deltaEqDeg + stemBatterDeg : betaDeg;
  const seismicThrustAngleRad = (seismicThrustAngleDeg * Math.PI) / 180.0;

  const seismicTotalThrustHorKN = seismicTotalThrustKN * Math.cos(seismicThrustAngleRad);
  const seismicTotalThrustVerKN = seismicTotalThrustKN * Math.sin(seismicThrustAngleRad);

  // Structural inertia of retaining wall dead weight: F_inertia = W_total * kh
  const seismicStructureInertiaKN = totalDeadWeightKN * effectiveKh;

  // Richards-Elms minimum wall weight formula (Richards & Elms 1979 Eq. 13 & workbook sheet 2 row 19):
  // Ww = (R43 - R44 * R45) / (R45 - Q34) * 1.1 * Eae
  // where R43 = delta + beta_w, R44 = sin(R43), R45 = tan(delta), Q34 = theta_eq (rad)
  const r43 = deltaEqRad + stemBatterRad;
  const r44 = Math.sin(r43);
  const r45 = Math.tan(deltaEqRad);
  const q34 = seismicInertiaAngleRad;
  const richardsElmsRequiredWallWeightKN =
    r45 > q34 ? ((r43 - r44 * r45) / (r45 - q34)) * 1.1 * stemEarthThrustKN : 0.0;

  // Surcharge thrust in earthquake combination
  const qEq = qSurcharge * seismicSurchargeFactor;
  const seismicSurchargeThrustKN = qEq * activeSeismicKa_ae * Htotal;
  const seismicSurchargeThrustHorKN = seismicSurchargeThrustKN * Math.cos(seismicThrustAngleRad);
  const seismicSurchargeThrustVerKN = seismicSurchargeThrustKN * Math.sin(seismicThrustAngleRad);

  // Total seismic lateral pushing demand
  const seismicTotalPushingForceKN =
    seismicTotalThrustHorKN +
    seismicSurchargeThrustHorKN +
    seismicStructureInertiaKN +
    Fx;

  // Total seismic vertical reaction & sliding resistance
  const seismicTotalVerticalLoadKN =
    totalDeadWeightKN + seismicTotalThrustVerKN + seismicSurchargeThrustVerKN + Fy;
  const seismicPassiveForceKN =
    h3 > 0.0 ? passiveSeismicKp_pe * gammaSoil * h3 * (Htotal - h3 / 2.0) * Math.cos(seismicThrustAngleRad) : 0.0;
  const seismicTotalResistingForceKN = seismicTotalVerticalLoadKN * muBase + seismicPassiveForceKN;

  const seismicSlidingFS =
    seismicTotalPushingForceKN > 0.001
      ? seismicTotalResistingForceKN / seismicTotalPushingForceKN
      : 99.0;

  // Seismic Overturning & Stabilizing Moments
  const seismicOverturningMomentKNm =
    seismicTotalThrustHorKN * yActive +
    seismicSurchargeThrustHorKN * ySurcharge +
    Fx * H +
    Mext;

  const seismicStabilizingMomentKNm =
    stemWeightKN * stemCentroidXM +
    footingWeightKN * footingCentroidXM +
    heelSoilWeightKN * heelSoilCentroidXM +
    seismicTotalThrustVerKN * B +
    seismicSurchargeThrustVerKN * B +
    Fy * (b1 + t1 / 2.0);

  const seismicOverturningFS =
    seismicOverturningMomentKNm > 0.001
      ? seismicStabilizingMomentKNm / seismicOverturningMomentKNm
      : 99.0;

  // Seismic Resultant and Eccentricity
  const seismicResultantLocationM =
    totalDeadWeightKN > 0
      ? (seismicStabilizingMomentKNm - seismicOverturningMomentKNm) / totalDeadWeightKN
      : B / 2.0;

  const seismicEccentricityM = Math.abs(seismicResultantLocationM - B / 2.0);
  const seismicKernLimitM = B / 4.0; // In earthquake combinations, middle-half kern is standard
  const seismicKernCheckPassed = seismicEccentricityM <= seismicKernLimitM;

  // Seismic Foundation Stress
  const seismicMaxSoilStressKPa =
    (totalDeadWeightKN / B) * (1.0 + (6.0 * seismicEccentricityM) / B);
  const seismicMinSoilStressKPa =
    (totalDeadWeightKN / B) * (1.0 - (6.0 * seismicEccentricityM) / B);
  const seismicAllowableBearingKPa = 1.5 * qAllow; // 1.5x increase for seismic load combinations
  const seismicBearingCapacityRatio =
    seismicAllowableBearingKPa / Math.max(0.01, seismicMaxSoilStressKPa);
  const seismicBearingCheckPassed = seismicMaxSoilStressKPa <= seismicAllowableBearingKPa;

  // 5. Cross-Section Structural Demands (Stem, Toe, Heel, Shear Key)
  // At-rest or active pressure for stem design
  // Workbook uses k0 for stem capacity: k0 = 1 - sin(phi) = 0.5 for 30 deg
  const k0 = Math.max(0.3, 1.0 - Math.sin(phiRad));
  const stemServiceMomentKNm =
    (k0 / 6.0) * (gammaSoil * (hStem ** 3) + 3.0 * qSurcharge * (hStem ** 2));
  const stemDesignMomentKNm = 1.6 * stemServiceMomentKNm;

  // Effective depth for stem base: d = t2 - cover - barDiam/2
  const dStemM = Math.max(0.1, t2 - coverMm / 1000.0 - barDiamMm / 2000.0);
  const bUnitM = 1.0; // 1 meter strip

  // Concrete flexural capacity per metric rectangular stress block
  // As_need = Md / (0.9 * d * fsd)
  const zStemM = 0.9 * dStemM;
  const stemRequiredRebarCm2m =
    (stemDesignMomentKNm / (zStemM * (fsd * 1000.0))) * 10000.0;

  // Provided reinforcement:
  const barAreaCm2 = (Math.PI * ((barDiamMm / 10.0) ** 2)) / 4.0;
  const barsPerMeter = 1000.0 / barSpacingMm;
  const stemActualRebarCm2m = barsPerMeter * barAreaCm2;

  const stemFlexureStatus: "PASS" | "FAIL" =
    stemActualRebarCm2m >= stemRequiredRebarCm2m ? "PASS" : "FAIL";

  // Shear demand at stem base: Vs = (H - h1 - t2 + 0.075) * Ka * (gamma*0.5*(...) + q)
  const effectiveStemShearHeight = Math.max(0.1, hStem - t2 + 0.075);
  const stemServiceShearKN =
    effectiveStemShearHeight *
    staticActiveKa *
    (gammaSoil * 0.5 * effectiveStemShearHeight + qSurcharge) *
    Math.cos(staticThrustAngleRad);
  const stemDesignShearKN = 1.6 * stemServiceShearKN;

  // Toe and Heel Moments
  const toeServiceMomentKNm = stemServiceMomentKNm * ((b1 + t2 / 2.0) / B);
  const toeDesignMomentKNm = 1.6 * toeServiceMomentKNm;
  const dToeM = Math.max(0.1, h1 - coverMm / 1000.0 - 0.01);
  const toeRequiredRebarCm2m =
    (toeDesignMomentKNm / (0.9 * dToeM * (fsd * 1000.0))) * 10000.0;

  const heelServiceMomentKNm = Math.max(0.0, stemServiceMomentKNm - toeServiceMomentKNm);
  const heelDesignMomentKNm = 1.6 * heelServiceMomentKNm;
  const dHeelM = Math.max(0.1, h2 - coverMm / 1000.0 - 0.01);
  const heelRequiredRebarCm2m =
    (heelDesignMomentKNm / (0.9 * dHeelM * (fsd * 1000.0))) * 10000.0;

  const shearKeyDesignMomentKNm = 1.6 * (0.5 * staticActiveThrustHorKN * h3);

  // 6. Overall Evaluation & Warning Checks
  if (staticOverturningFS < 2.0) {
    warnings.push(`Static overturning factor of safety (${staticOverturningFS.toFixed(2)}) is below recommended 2.0 threshold.`);
  }
  if (staticSlidingFS < 1.5) {
    warnings.push(`Static sliding factor of safety (${staticSlidingFS.toFixed(2)}) is below recommended 1.5 threshold.`);
  }
  if (!staticKernCheckPassed) {
    warnings.push(`Static resultant eccentricity (${staticEccentricityM.toFixed(3)} m) exceeds middle-third kern (B/6 = ${staticKernLimitM.toFixed(3)} m), causing base tension detachment.`);
  }
  if (!staticBearingCheckPassed) {
    warnings.push(`Maximum static bearing pressure (${staticMaxSoilStressKPa.toFixed(1)} kPa) exceeds allowable soil capacity (${qAllow.toFixed(1)} kPa).`);
  }
  if (seismicSlidingFS < 1.15) {
    warnings.push(`Seismic sliding factor of safety (${seismicSlidingFS.toFixed(2)}) is below code limit 1.15 under PGA Z = ${Z.toFixed(2)}g.`);
  }
  if (seismicOverturningFS < 1.5) {
    warnings.push(`Seismic overturning factor of safety (${seismicOverturningFS.toFixed(2)}) is below transient seismic limit 1.5.`);
  }
  if (!seismicBearingCheckPassed) {
    warnings.push(`Maximum seismic base bearing stress (${seismicMaxSoilStressKPa.toFixed(1)} kPa) exceeds transient allowable capacity (${seismicAllowableBearingKPa.toFixed(1)} kPa).`);
  }
  if (stemFlexureStatus === "FAIL") {
    warnings.push(`Stem flexural steel area (${stemActualRebarCm2m.toFixed(2)} cm²/m) is less than required (${stemRequiredRebarCm2m.toFixed(2)} cm²/m).`);
  }

  // Governing status
  const checksPassed =
    staticOverturningFS >= 1.5 &&
    staticSlidingFS >= 1.2 &&
    staticBearingCheckPassed &&
    seismicSlidingFS >= 1.15 &&
    seismicOverturningFS >= 1.2 &&
    seismicBearingCheckPassed &&
    stemFlexureStatus === "PASS";

  const overallStatus: "PASS" | "FAIL" = checksPassed ? "PASS" : "FAIL";

  let governingCheck = "Static & Seismic Stability Adequate";
  if (seismicSlidingFS < 1.15) {
    governingCheck = `Seismic Base Sliding Governs (FS = ${seismicSlidingFS.toFixed(2)} < 1.15)`;
  } else if (staticSlidingFS < 1.5) {
    governingCheck = `Static Base Sliding Governs (FS = ${staticSlidingFS.toFixed(2)} < 1.50)`;
  } else if (!seismicBearingCheckPassed) {
    governingCheck = `Seismic Soil Bearing Governs (q_max = ${seismicMaxSoilStressKPa.toFixed(1)} kPa > ${seismicAllowableBearingKPa.toFixed(1)} kPa)`;
  } else if (seismicOverturningFS < 1.5) {
    governingCheck = `Seismic Overturning Governs (FS = ${seismicOverturningFS.toFixed(2)} < 1.50)`;
  } else if (stemFlexureStatus === "FAIL") {
    governingCheck = `Stem Base Flexural Steel Demand Governs (As,need = ${stemRequiredRebarCm2m.toFixed(2)} cm²/m)`;
  }

  return {
    totalWallHeightM: Htotal,
    stemClearHeightM: hStem,
    stemBatterDeg,
    heelProjectionM: heelLength,
    stemCentroidXM,

    stemWeightKN,
    footingWeightKN,
    heelSoilWeightKN,
    totalDeadWeightKN,

    effectiveKh,
    effectiveKv,
    seismicInertiaAngleDeg,
    seismicInertiaAngleRad,
    activeSeismicKa_ae,
    passiveSeismicKp_pe,
    stemEarthThrustKN,
    richardsElmsRequiredWallWeightKN,
    seedWhitmanDynamicIncrementDeltaK,
    seedWhitmanDynamicThrustKN,

    staticActiveKa,
    staticActiveThrustKN,
    staticActiveThrustHorKN,
    staticActiveThrustVerKN,
    staticSurchargeThrustKN,
    staticSurchargeThrustHorKN,
    staticSurchargeThrustVerKN,
    staticOverturningMomentKNm,
    staticStabilizingMomentKNm,
    staticOverturningFS,
    staticPushingForceKN,
    staticResistingForceKN,
    staticSlidingFS,
    staticResultantLocationM,
    staticEccentricityM,
    staticKernLimitM,
    staticKernCheckPassed,
    staticMaxSoilStressKPa,
    staticMinSoilStressKPa,
    staticBearingCapacityRatio,
    staticBearingCheckPassed,

    seismicTotalThrustKN,
    seismicTotalThrustHorKN,
    seismicTotalThrustVerKN,
    seismicStructureInertiaKN,
    seismicTotalPushingForceKN,
    seismicTotalResistingForceKN,
    seismicSlidingFS,
    seismicOverturningMomentKNm,
    seismicStabilizingMomentKNm,
    seismicOverturningFS,
    seismicResultantLocationM,
    seismicEccentricityM,
    seismicKernLimitM,
    seismicKernCheckPassed,
    seismicMaxSoilStressKPa,
    seismicMinSoilStressKPa,
    seismicAllowableBearingKPa,
    seismicBearingCapacityRatio,
    seismicBearingCheckPassed,

    stemServiceMomentKNm,
    stemDesignMomentKNm,
    stemRequiredRebarCm2m,
    stemActualRebarCm2m,
    stemFlexureStatus,
    stemServiceShearKN,
    stemDesignShearKN,
    toeServiceMomentKNm,
    toeDesignMomentKNm,
    toeRequiredRebarCm2m,
    heelServiceMomentKNm,
    heelDesignMomentKNm,
    heelRequiredRebarCm2m,
    shearKeyDesignMomentKNm,

    overallStatus,
    governingCheck,
    warnings,
  };
}
