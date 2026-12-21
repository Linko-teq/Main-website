/**
 * Retaining Wall Stability Checks Engine
 *
 * Implements classical geotechnical limit equilibrium stability calculations for
 * cantilever / gravity retaining walls on spread footings or pile bents.
 *
 * References & Workbook Parity:
 * - Parity source: Linko-teq/Linkoteq_Excels "Excell Spreadsheets/Andrew/retaining_wall.xls"
 *   Sheet1: Spread footing stability (Overturning, Bearing, Sliding against active & passive pressures)
 *   Sheet1 (2): Pile-supported retaining wall stability (Pile couple bearing and uplift checks)
 * - Geotechnical mechanics: Rankine lateral earth pressure, Coulomb theory, hydrostatic water tables,
 *   coupled soil saturation overburden, elastic base bearing distribution (uniform + moment),
 *   and dead-load-factored base shear friction resistance.
 *
 * All calculations are pure, deterministic, and throw explicit errors for invalid/out-of-scope inputs.
 */

export type FoundationSupportMode = "spread_footing" | "pile_supported";

export type RetainingWallChecksInput = {
  supportMode?: FoundationSupportMode;
  /** Wall total height from base of footing to top of stem H (m) */
  height: number;
  /** Backfill depth on passive / toe side D (m) */
  backfillDepth: number;
  /** Footing base width B (m) */
  baseWidth: number;
  /** Stem thickness tw (m) */
  stemThickness: number;
  /** Base slab thickness tb (m) */
  baseThickness: number;
  /** Front projection / toe width from front edge to stem toe face (m) */
  toeWidth: number;

  /** Allowable bearing pressure qa (kPa) */
  allowableBearingPressure: number;
  /** Active lateral earth pressure coefficient Ka (-) */
  activePressureCoeff: number;
  /** Passive lateral earth pressure coefficient Kp (-) */
  passivePressureCoeff: number;
  /** Base friction coefficient mu (-) */
  frictionCoeff: number;
  /** Dry / base soil unit weight gamma_soil (kN/m³) */
  soilUnitWeight: number;

  /** Hydrostatic head above base of footing on retaining side hw_ret (m) */
  retainingWaterHead: number;
  /** Hydrostatic head above base of footing on backfill side hw_back (m) */
  backfillWaterHead: number;
  /** Retaining side moisture content / saturation fraction w_ret (-) */
  retainingMoisture: number;
  /** Backfill side moisture content / saturation fraction w_back (-) */
  backfillMoisture: number;
  /** Uniform ground surcharge q (kPa) */
  surcharge: number;

  /** Concrete unit weight gamma_c (kN/m³), defaults to 24.0 kN/m³ */
  concreteUnitWeight?: number;
  /** Friction dead load reduction factor, defaults to 0.9 per workbook */
  frictionFactor?: number;

  // Pile-supported parameters (used when supportMode === "pile_supported")
  /** Pile allowable compressive bearing capacity (kN/pile) */
  pileBearingCapacity?: number;
  /** Pile allowable tensile uplift capacity (kN/pile) */
  pileUpliftCapacity?: number;
  /** Lever arm / distance between compression and tension pile centers (m) */
  pileLeverArm?: number;
  /** Longitudinal spacing between pile bents along the wall (m) */
  pileSpacing?: number;
};

export type RetainingWallChecksResult = {
  supportMode: FoundationSupportMode;
  // Geometric parameters
  heelWidth: number;
  stemHeight: number;
  baseWidth: number;

  // Unit weights used
  gammaWetRetaining: number;
  gammaWetBackfill: number;

  // Discrete force components per linear metre (kN/m)
  // Negative sign indicates downward vertical or leftward resisting horizontal in equilibrium conventions
  Qv: number;
  Q1: number;
  P1: number;
  W1: number;
  W2: number;
  P2a: number;
  P2p: number;
  G1: number;
  G2: number;
  S1: number;
  S2: number;

  // Overturning stability (evaluated about backfill-side toe)
  arm_Qv: number;
  arm_Q1: number;
  arm_P1: number;
  arm_W1: number;
  arm_W2: number;
  arm_P2: number;
  arm_G1: number;
  arm_G2: number;
  arm_S1: number;
  arm_S2: number;

  overturningMoment: number; // M_ot (kN·m/m)
  resistingMoment: number; // Mr (kN·m/m, from passive earth pressure)
  overturningSafetyFactor: number; // SF_ot = |Mr| / max(M_ot, 1)
  overturningPass: boolean;

  // Base bearing pressure stability (Spread Footing)
  totalVerticalReaction: number; // R = -(Qv + G1 + G2 + S1 + S2) (kN/m)
  verticalResultantCg: number; // cg from backfill side toe (m)
  eccentricity: number; // e from base center (m)
  requiredHorizontalP2: number; // P2 required for moment equilibrium (kN/m)
  momentAboutBaseCenter: number; // M_center (kN·m/m)
  baseSectionModulus: number; // S_mod = B^2 / 6 (m²)
  uniformBearingPressure: number; // q_R = R / B (kPa)
  momentBearingPressure: number; // q_M = M_center / S_mod (kPa)
  maxBearingPressure: number; // q_max = q_R + q_M (kPa)
  minBearingPressure: number; // q_min = q_R - q_M (kPa)
  bearingUtilizationRatio: number; // q_max / qa
  bearingSafetyFactor: number; // workbook SF = q_max / qa
  bearingPass: boolean;

  // Sliding stability
  drivingLateralForce: number; // P_drive = Q1 + P1 + W1 + W2 (kN/m)
  frictionResistance: number; // F_fric = frictionFactor * mu * (G1 + G2 + S1 + S2) (kN/m)
  slidingActiveSafetyFactor: number; // -(F_fric + P2a) / P_drive
  slidingPassiveSafetyFactor: number; // -(F_fric + P2p) / P_drive
  passivePressureUtilization: number; // -(P_drive + F_fric) / P2p
  slidingPass: boolean;

  // Pile-supported stability (populated when supportMode === "pile_supported")
  pileCalculations?: {
    pileDrivingMoment: number; // kNm per bent
    pileVerticalReaction: number; // kN per bent
    compressionPileReaction: number; // R1 (kN/pile)
    tensionPileReaction: number; // R2 (kN/pile)
    pileBearingSafetyFactor: number; // pileBearingCapacity / R1
    pileUpliftSafetyFactor: number; // pileUpliftCapacity / |R2|
    governingPileSafetyFactor: number; // min(SF_bearing, SF_uplift)
    pilePass: boolean;
  };

  overallPass: boolean;
};

const WATER_DENSITY = 9.81; // kN/m³

export function calculateRetainingWallChecks(
  input: RetainingWallChecksInput,
): RetainingWallChecksResult {
  const {
    height,
    backfillDepth,
    baseWidth,
    stemThickness,
    baseThickness,
    toeWidth,
    allowableBearingPressure,
    activePressureCoeff,
    passivePressureCoeff,
    frictionCoeff,
    soilUnitWeight,
    retainingWaterHead,
    backfillWaterHead,
    retainingMoisture,
    backfillMoisture,
    surcharge,
  } = input;

  const supportMode: FoundationSupportMode = input.supportMode ?? "spread_footing";
  const gamma_c = input.concreteUnitWeight ?? 24.0;
  const frictionFactor = input.frictionFactor ?? 0.9;

  // Validation: positive finite numerical values and geometric bounds
  const numbers = [
    height,
    backfillDepth,
    baseWidth,
    stemThickness,
    baseThickness,
    toeWidth,
    allowableBearingPressure,
    activePressureCoeff,
    passivePressureCoeff,
    frictionCoeff,
    soilUnitWeight,
    retainingWaterHead,
    backfillWaterHead,
    retainingMoisture,
    backfillMoisture,
    surcharge,
    gamma_c,
    frictionFactor,
  ];

  if (!numbers.every((n) => typeof n === "number" && Number.isFinite(n))) {
    throw new Error("Invalid input: all dimensions, soil properties, and load values must be finite numbers.");
  }

  if (height <= 0 || baseWidth <= 0 || stemThickness <= 0 || baseThickness <= 0) {
    throw new Error("Invalid geometry: height, base width, stem thickness, and base thickness must be strictly positive.");
  }

  if (toeWidth < 0 || backfillDepth < 0 || surcharge < 0) {
    throw new Error("Invalid geometry or load: toe width, backfill depth, and surcharge must be non-negative.");
  }

  if (stemThickness + toeWidth > baseWidth) {
    throw new Error(
      `Invalid geometry: stem thickness (${stemThickness} m) + toe width (${toeWidth} m) exceeds base width (${baseWidth} m).`,
    );
  }

  if (baseThickness >= height) {
    throw new Error(
      `Invalid geometry: base slab thickness (${baseThickness} m) must be less than total wall height (${height} m).`,
    );
  }

  if (activePressureCoeff <= 0 || passivePressureCoeff <= 0) {
    throw new Error("Invalid soil parameters: earth pressure coefficients Ka and Kp must be strictly positive.");
  }

  if (frictionCoeff < 0 || frictionCoeff > 1.0) {
    throw new Error("Invalid soil parameters: base friction coefficient mu must be between 0.0 and 1.0.");
  }

  if (soilUnitWeight <= 0 || allowableBearingPressure <= 0) {
    throw new Error("Invalid geotechnical parameters: soil weight and allowable bearing pressure must be positive.");
  }

  if (retainingMoisture < 0 || backfillMoisture < 0) {
    throw new Error("Invalid soil moisture: moisture fractions must be non-negative.");
  }

  // Geometric derived terms
  const heelWidth = (baseWidth - toeWidth) - stemThickness;
  const stemHeight = height - baseThickness;

  // Coupled soil saturation unit weights
  const gammaWetRetaining = soilUnitWeight + WATER_DENSITY * retainingMoisture;
  const gammaWetBackfill = soilUnitWeight + WATER_DENSITY * backfillMoisture;

  // 1. Force Components (per linear metre)
  // Surcharge loads
  const Qv = -(surcharge * heelWidth);
  const Q1 = activePressureCoeff * surcharge * height;

  // Earth pressures
  const P1 = 0.5 * activePressureCoeff * soilUnitWeight * (height ** 2);
  const P2a = -(0.5 * activePressureCoeff * soilUnitWeight * (height ** 2));
  const P2p = -(0.5 * passivePressureCoeff * soilUnitWeight * (height ** 2));

  // Hydrostatic pressures (activated when moisture fraction > 0)
  const W1 = retainingMoisture > 0 ? 0.5 * WATER_DENSITY * (retainingWaterHead ** 2) : 0.0;
  const W2 = backfillMoisture > 0 ? -0.5 * WATER_DENSITY * (backfillWaterHead ** 2) : 0.0;

  // Self-weights
  const G1 = -(stemThickness * stemHeight * gamma_c);
  const G2 = -(baseWidth * baseThickness * gamma_c);

  // Saturated / moist soil overburden weights on heel and toe
  const S1 = -(gammaWetRetaining * heelWidth * stemHeight);
  const S2 = -(gammaWetBackfill * toeWidth * Math.max(0, backfillDepth - baseThickness));

  // 2. Overturning Analysis (about backfill-side toe)
  const arm_Qv = (heelWidth / 2) + stemThickness + toeWidth;
  const arm_Q1 = height / 2;
  const arm_P1 = height / 3;
  const arm_W1 = retainingWaterHead / 3;
  const arm_W2 = backfillWaterHead / 3;
  const arm_P2 = backfillDepth / 3;
  const arm_G1 = (stemThickness / 2) + toeWidth;
  const arm_G2 = baseWidth / 2;
  const arm_S1 = (heelWidth / 2) + stemThickness + toeWidth;
  const arm_S2 = toeWidth / 2;

  const overturningMoment =
    Qv * arm_Qv +
    Q1 * arm_Q1 +
    P1 * arm_P1 +
    W1 * arm_W1 +
    W2 * arm_W2 +
    G1 * arm_G1 +
    G2 * arm_G2 +
    S1 * arm_S1 +
    S2 * arm_S2;

  const resistingMoment = P2p * arm_P2;
  const overturningSafetyFactor = (-resistingMoment) / Math.max(overturningMoment, 1.0);
  const overturningPass = overturningSafetyFactor >= 1.5;

  // 3. Base Bearing Pressure Distribution (Spread Footing)
  const totalVerticalReaction = -(Qv + G1 + G2 + S1 + S2);

  const verticalMomentAboutToe =
    Qv * arm_Qv +
    G1 * arm_G1 +
    G2 * arm_G2 +
    S1 * arm_S1 +
    S2 * arm_S2;
  const verticalResultantCg = totalVerticalReaction !== 0
    ? verticalMomentAboutToe / (-totalVerticalReaction)
    : 0;

  // Required opposing horizontal force P2 for moment equilibrium about toe
  const requiredHorizontalP2 = arm_P2 > 0 ? (-overturningMoment) / arm_P2 : 0;

  // Moments about base center
  const arm_c_Qv = -((heelWidth / 2) + stemThickness + toeWidth) + (baseWidth / 2);
  const arm_c_Q1 = height / 2;
  const arm_c_P1 = height / 3;
  const arm_c_W1 = retainingWaterHead / 3;
  const arm_c_W2 = backfillWaterHead / 3;
  const arm_c_P2 = backfillDepth / 3;
  const arm_c_G1 = ((stemThickness / 2) + toeWidth) - (baseWidth / 2);
  const arm_c_G2 = 0.0;
  const arm_c_S1 = ((heelWidth / 2) + stemThickness + toeWidth) - (baseWidth / 2);
  const arm_c_S2 = (toeWidth / 2) - (baseWidth / 2);

  const momentAboutBaseCenter =
    Qv * arm_c_Qv +
    Q1 * arm_c_Q1 +
    P1 * arm_c_P1 +
    W1 * arm_c_W1 +
    W2 * arm_c_W2 +
    requiredHorizontalP2 * arm_c_P2 +
    G1 * arm_c_G1 +
    G2 * arm_c_G2 +
    S1 * arm_c_S1 +
    S2 * arm_c_S2;

  // Section modulus S = (B/2) / (B^3 / 12) = 6 / B^2
  const baseSectionModulus = (baseWidth / 2) / ((baseWidth ** 3) / 12);
  const uniformBearingPressure = totalVerticalReaction / baseWidth;
  const momentBearingPressure = momentAboutBaseCenter / baseSectionModulus;
  const maxBearingPressure = uniformBearingPressure + momentBearingPressure;
  const minBearingPressure = uniformBearingPressure - momentBearingPressure;
  const eccentricity = totalVerticalReaction !== 0
    ? momentAboutBaseCenter / totalVerticalReaction
    : 0;

  const bearingUtilizationRatio = maxBearingPressure / allowableBearingPressure;
  const bearingSafetyFactor = bearingUtilizationRatio; // Parity: workbook row 70 reports qmax / qa
  const bearingPass = maxBearingPressure <= allowableBearingPressure && minBearingPressure >= 0;

  // 4. Sliding Stability
  const drivingLateralForce = Q1 + P1 + W1 + W2;
  const frictionResistance = frictionFactor * frictionCoeff * (G1 + G2 + S1 + S2);

  const slidingActiveSafetyFactor = drivingLateralForce !== 0
    ? -(frictionResistance + P2a) / drivingLateralForce
    : Infinity;

  const passivePressureUtilization = P2p !== 0
    ? -(drivingLateralForce + frictionResistance) / P2p
    : 0;

  const slidingPassiveSafetyFactor = drivingLateralForce !== 0
    ? -(frictionResistance + P2p) / drivingLateralForce
    : Infinity;

  const slidingPass = slidingPassiveSafetyFactor >= 1.5;

  // 5. Pile-Supported Mode (Optional)
  let pileCalculations: RetainingWallChecksResult["pileCalculations"] = undefined;
  if (supportMode === "pile_supported") {
    const pileSpacing = input.pileSpacing ?? 1.0;
    const pileLeverArm = input.pileLeverArm ?? 1.0;
    const pileBearingCapacity = input.pileBearingCapacity ?? 150.0;
    const pileUpliftCapacity = input.pileUpliftCapacity ?? 100.0;

    if (pileSpacing <= 0 || pileLeverArm <= 0 || pileBearingCapacity <= 0 || pileUpliftCapacity <= 0) {
      throw new Error("Invalid pile parameters: spacing, lever arm, and pile capacities must be strictly positive.");
    }

    // Force and moment per pile bent (scaled by longitudinal spacing)
    const pileDrivingMoment = Math.abs(momentAboutBaseCenter) * pileSpacing;
    const pileVerticalReaction = totalVerticalReaction * pileSpacing;

    // Couple reaction on two pile rows (compression R1, tension/uplift R2)
    const R1 = pileVerticalReaction / 2 + pileDrivingMoment / pileLeverArm;
    const R2 = pileVerticalReaction / 2 - pileDrivingMoment / pileLeverArm;

    const pileBearingSafetyFactor = R1 > 0 ? pileBearingCapacity / R1 : Infinity;
    const pileUpliftSafetyFactor = R2 < 0 ? pileUpliftCapacity / Math.abs(R2) : Infinity;
    const governingPileSafetyFactor = Math.min(pileBearingSafetyFactor, pileUpliftSafetyFactor);
    const pilePass = R1 <= pileBearingCapacity && (R2 >= 0 || Math.abs(R2) <= pileUpliftCapacity);

    pileCalculations = {
      pileDrivingMoment,
      pileVerticalReaction,
      compressionPileReaction: R1,
      tensionPileReaction: R2,
      pileBearingSafetyFactor,
      pileUpliftSafetyFactor,
      governingPileSafetyFactor,
      pilePass,
    };
  }

  const overallPass =
    overturningPass &&
    bearingPass &&
    slidingPass &&
    (supportMode !== "pile_supported" || (pileCalculations?.pilePass ?? false));

  return {
    supportMode,
    heelWidth,
    stemHeight,
    baseWidth,
    gammaWetRetaining,
    gammaWetBackfill,
    Qv,
    Q1,
    P1,
    W1,
    W2,
    P2a,
    P2p,
    G1,
    G2,
    S1,
    S2,
    arm_Qv,
    arm_Q1,
    arm_P1,
    arm_W1,
    arm_W2,
    arm_P2,
    arm_G1,
    arm_G2,
    arm_S1,
    arm_S2,
    overturningMoment,
    resistingMoment,
    overturningSafetyFactor,
    overturningPass,
    totalVerticalReaction,
    verticalResultantCg,
    eccentricity,
    requiredHorizontalP2,
    momentAboutBaseCenter,
    baseSectionModulus,
    uniformBearingPressure,
    momentBearingPressure,
    maxBearingPressure,
    minBearingPressure,
    bearingUtilizationRatio,
    bearingSafetyFactor,
    bearingPass,
    drivingLateralForce,
    frictionResistance,
    slidingActiveSafetyFactor,
    slidingPassiveSafetyFactor,
    passivePressureUtilization,
    slidingPass,
    pileCalculations,
    overallPass,
  };
}

// Canonical Presets for Verification & UI
export const RETAINING_WALL_PRESET_COL6: RetainingWallChecksInput = {
  supportMode: "spread_footing",
  height: 11.0,
  backfillDepth: 1.0,
  baseWidth: 1.6,
  stemThickness: 1.6,
  baseThickness: 0.8,
  toeWidth: 0.0,
  allowableBearingPressure: 200.0,
  activePressureCoeff: 0.5,
  passivePressureCoeff: 2.0,
  frictionCoeff: 0.3,
  soilUnitWeight: 22.0,
  retainingWaterHead: 0.0,
  backfillWaterHead: 1.0,
  retainingMoisture: 0.3,
  backfillMoisture: 0.0,
  surcharge: 20.0,
  concreteUnitWeight: 24.0,
  frictionFactor: 0.9,
};

export const RETAINING_WALL_PRESET_COL7: RetainingWallChecksInput = {
  ...RETAINING_WALL_PRESET_COL6,
  soilUnitWeight: 21.0,
  retainingWaterHead: 11.0,
  backfillWaterHead: 1.0,
  retainingMoisture: 0.3,
  backfillMoisture: 0.3,
  surcharge: 4.8,
};

export const RETAINING_WALL_PRESET_COL9: RetainingWallChecksInput = {
  ...RETAINING_WALL_PRESET_COL7,
  surcharge: 0.0,
};

export const RETAINING_WALL_PRESET_PILE: RetainingWallChecksInput = {
  supportMode: "pile_supported",
  height: 3.8866908080340226,
  backfillDepth: 1.2,
  baseWidth: 1.2,
  stemThickness: 0.4066,
  baseThickness: 0.4066,
  toeWidth: 0.2,
  allowableBearingPressure: 200.0,
  activePressureCoeff: 0.5,
  passivePressureCoeff: 2.0,
  frictionCoeff: 0.3,
  soilUnitWeight: 21.0,
  retainingWaterHead: 3.88669,
  backfillWaterHead: 1.2,
  retainingMoisture: 0.3,
  backfillMoisture: 0.3,
  surcharge: 0.0,
  pileBearingCapacity: 150.0,
  pileUpliftCapacity: 100.0,
  pileLeverArm: 1.0166,
  pileSpacing: 0.6096,
};
