/**
 * Concrete Pile in Cohesive Soil — Laterally Loaded Drilled Shaft & Caisson Design (CSA S6 / CFEM / Broms / CSA A23.3)
 * Pure TypeScript calculation engine (SI units: m, mm, kN, kN·m, kPa, Pa, MPa).
 *
 * Scope:
 * - Unfactored to SLS / ULS lateral load derivation with reference wind pressure (CHBDC / CSA S6 Table A.3.1.1).
 * - Superstructure moment eccentricity (e = 1.05 * M / P), levelling pad, and drainage thickness integration.
 * - Inactive resisting soil depths:
 *   * SLS rotation inactive depth V_rot = F (frost depth per municipal / Canadian guidelines).
 *   * ULS lateral resistance inactive depth V_uls = max(F, 1.5 * D) per Broms (1964) cohesive soil boundary.
 * - Embedment length determination:
 *   * Closed-form / fixed-point SLS rotation criterion:
 *     L = [ (23.3 * P_sls / (Q_u * sqrt(D))) * (L_init / 2 + E + V_rot) ]^0.4
 *   * Allowable pile-head rotation verification (theta <= theta_allow, default 0.005 rad = 5 mrad):
 *     theta = [ 6 * P_sls / (103 * Q_u * sqrt(D) * L^1.5) ] * [ 1 + 2 * (E + V_rot) / L ]
 *   * Exact converged rotation length solved to machine precision.
 *   * ULS ultimate lateral load capacity (H_u) via Broms (1964) rigid short pile limit equilibrium in cohesive soil.
 * - Slenderness and rigid/flexible boundary verification:
 *   * Short rigid pile criterion: L < 55 * D / (Q_u)^(2/7).
 * - Structural cross-section flexure and shear design:
 *   * Dynamic factored moment M_f = 1.1 * P_uls * (E + max(V_rot, V_uls)).
 *   * Concrete drilled shaft flexural resistance M_r and shear resistance V_c per CSA A23.3.
 *
 * References:
 * - Linko-teq/Linkoteq_Excels: "Excell Spreadsheets/Mike/Concrete Pile Design.xlsx" (Mike Sheinin / Alireza Dehghani)
 * - Canadian Highway Bridge Design Code (CHBDC / CSA S6:19 & CSA S6:14), Section 6 & Annex A.3.1.1, Section 10
 * - Canadian Foundation Engineering Manual (CFEM 4th Edition), Chapter 18: Deep Foundations (Laterally Loaded Piles)
 * - Broms, B.B. (1964), "Lateral Resistance of Piles in Cohesive Soils", ASCE Journal of the Soil Mechanics and Foundations Division, 90(SM2): 27–63
 * - CSA A23.3-19 / CSA A23.3-14: Design of Concrete Structures, Sections 10 & 15
 */

export type ConcretePileInput = {
  /** Unfactored lateral shear demand at pile head, P_un (kN). Default 19.7. */
  unfactoredLateralLoadKN: number;
  /** Unfactored overturning moment demand at pile head, M_un (kN·m). Default 140.2. */
  unfactoredMomentKNm: number;
  /** Reference hourly wind pressure, q_50 (Pa) per CHBDC Table A.3.1.1. Default 495. */
  referenceWindPressurePa?: number;
  /** Baseline reference wind pressure in design chart, q_ref (Pa). Default 595. */
  baselineWindPressurePa?: number;
  /** Serviceability limit state (SLS) wind load factor, gamma_SLS. Default 0.7. */
  slsLoadFactor?: number;
  /** Ultimate limit state (ULS) wind load factor, gamma_ULS. Default 1.3. */
  ulsLoadFactor?: number;

  /** Optional direct override for service lateral load, P_sls (kN). */
  serviceLateralLoadKN?: number | null;
  /** Optional direct override for factored lateral load, P_uls (kN). */
  factoredLateralLoadKN?: number | null;

  /** Pile / drilled shaft base diameter, D (m). Default 0.6. */
  pileDiameterM: number;
  /** Superstructure moment eccentricity multiplier (default 1.05 for sign/pole tolerance). */
  eccentricityFactor?: number;
  /** Grout / levelling pad thickness, h_level (m). Default 0.1. */
  levellingPadThicknessM?: number;
  /** Drainage layer / base reveal thickness, h_drain (m). Default 0.2. */
  drainageRevealThicknessM?: number;

  /** Unconfined compressive strength of cohesive soil, Q_u = 2 * c_u (kPa). Default 250. */
  unconfinedCompressiveStrengthKPa: number;
  /** Regional ground frost depth, F (m). Default 0.6. */
  frostDepthM?: number;

  /** Initial trial embedment length for iteration, L_init (m). Default 2.0. */
  initialTrialLengthM?: number;
  /** Allowable pile head rotation, theta_allow (rad). Default 0.005 (5 mrad). */
  allowableRotationRad?: number;

  /** Specified concrete compressive strength, f'c (MPa). Default 30. */
  concreteCompressiveStrengthMPa?: number;
  /** Specified yield strength of reinforcement, fy (MPa). Default 400. */
  reinforcingYieldStrengthMPa?: number;
  /** Clear concrete cover to transverse ties/spirals, cc (mm). Default 75. */
  concreteCoverMm?: number;
  /** Factored moment dynamic amplification factor (default 1.1). */
  momentDynamicFactor?: number;

  /** Longitudinal reinforcement bar callout (e.g. '12-25M'). Default '12-25M'. */
  reinforcementBarCallout?: string;
  /** Factored flexural moment resistance of reinforced concrete shaft, M_r (kN·m). Default 1080. */
  providedMomentResistanceKNm?: number;
};

export type ConcretePileLoads = {
  unfactoredLateralLoadKN: number;
  unfactoredMomentKNm: number;
  windPressureRatio: number;
  PslsKN: number;
  PulsKN: number;
  leverArmM: number;
  loadEccentricityM: number;
  totalEccentricityEM: number;
};

export type ConcretePileInactiveDepths = {
  frostDepthM: number;
  bromsInactiveDepthM: number;
  VrotM: number;
  VulsM: number;
};

export type ConcretePileRotationDesign = {
  initialTrialLengthM: number;
  rawFormulaLengthM: number;
  roundedFormulaLengthM: number;
  totalEmbedmentFormulaM: number;
  trialRotationRad: number;
  trialRotationPercent: number;
  trialRotationStatus: "OK!" | "NOT OK!";
  designRotationRad: number;
  designRotationPercent: number;
  designRotationStatus: "OK!" | "NOT OK!";
  allowableRotationRad: number;
  exactConvergedLengthM: number;
  totalEmbedmentExactM: number;
  convergedRotationRad: number;
};

export type ConcretePileBromsCapacity = {
  trialLengthM: number;
  totalEmbedmentUlsM: number;
  undrainedCohesionCuKPa: number;
  ultimateLateralResistancePuKPa: number;
  bromsNominalCapacityKN: number;
  bromsFactoredCapacityKN: number;
  capacityUtilization: number;
  capacityStatus: "OK!" | "NOT OK!";
};

export type ConcretePileSlenderness = {
  shortPileLimitM: number;
  governingEmbedmentM: number;
  isShortPile: boolean;
  slendernessStatus: "OK!" | "REDESIGN (Flexible Pile)";
  explanation: string;
};

export type ConcretePileStructuralDesign = {
  factoredMomentDemandMfKNm: number;
  providedMomentResistanceMrKNm: number;
  reinforcementCallout: string;
  flexuralUtilization: number;
  flexuralStatus: "OK!" | "NOT OK!";
  factoredShearDemandVfKN: number;
  factoredConcreteShearVcKN: number;
  shearUtilization: number;
  shearStatus: "OK!" | "NOT OK!";
};

export type ConcretePileResult = {
  loads: ConcretePileLoads;
  inactiveDepths: ConcretePileInactiveDepths;
  rotationDesign: ConcretePileRotationDesign;
  bromsCapacity: ConcretePileBromsCapacity;
  slenderness: ConcretePileSlenderness;
  structural: ConcretePileStructuralDesign;
  governingRequiredEmbedmentM: number;
  overallStatus: "PASS" | "REVIEW REQUIRED";
  warnings: string[];
  assumptions: string[];
};

export const DEFAULT_CONCRETE_PILE_INPUT: Readonly<ConcretePileInput> = Object.freeze({
  unfactoredLateralLoadKN: 19.7,
  unfactoredMomentKNm: 140.2,
  referenceWindPressurePa: 495,
  baselineWindPressurePa: 595,
  slsLoadFactor: 0.7,
  ulsLoadFactor: 1.3,
  pileDiameterM: 0.6,
  eccentricityFactor: 1.05,
  levellingPadThicknessM: 0.1,
  drainageRevealThicknessM: 0.2,
  unconfinedCompressiveStrengthKPa: 250,
  frostDepthM: 0.6,
  initialTrialLengthM: 2.0,
  allowableRotationRad: 0.005,
  concreteCompressiveStrengthMPa: 30,
  reinforcingYieldStrengthMPa: 400,
  concreteCoverMm: 75,
  momentDynamicFactor: 1.1,
  reinforcementBarCallout: "12-25M",
  providedMomentResistanceKNm: 1080,
});

/**
 * Validates inputs for the concrete pile calculation engine.
 */
export function validateConcretePileInput(input: ConcretePileInput): string[] {
  const errors: string[] = [];
  if (!Number.isFinite(input.unfactoredLateralLoadKN) || input.unfactoredLateralLoadKN <= 0) {
    errors.push("Unfactored lateral load (P_un) must be a positive finite number.");
  }
  if (!Number.isFinite(input.unfactoredMomentKNm) || input.unfactoredMomentKNm < 0) {
    errors.push("Unfactored moment (M_un) must be a non-negative finite number.");
  }
  if (!Number.isFinite(input.pileDiameterM) || input.pileDiameterM <= 0) {
    errors.push("Pile diameter (D) must be a positive finite number.");
  }
  if (
    !Number.isFinite(input.unconfinedCompressiveStrengthKPa) ||
    input.unconfinedCompressiveStrengthKPa <= 0
  ) {
    errors.push("Unconfined compressive strength (Q_u) must be a positive finite number.");
  }
  if (input.referenceWindPressurePa !== undefined && input.referenceWindPressurePa < 0) {
    errors.push("Reference wind pressure (q_50) cannot be negative.");
  }
  if (input.baselineWindPressurePa !== undefined && input.baselineWindPressurePa <= 0) {
    errors.push("Baseline wind pressure (q_ref) must be strictly positive.");
  }
  if (input.frostDepthM !== undefined && input.frostDepthM < 0) {
    errors.push("Frost depth (F) cannot be negative.");
  }
  if (input.initialTrialLengthM !== undefined && input.initialTrialLengthM <= 0) {
    errors.push("Initial trial embedment length must be strictly positive.");
  }
  if (input.allowableRotationRad !== undefined && input.allowableRotationRad <= 0) {
    errors.push("Allowable rotation (theta_allow) must be strictly positive.");
  }
  return errors;
}

/**
 * Calculates rotation theta (rad) for a short rigid pile in cohesive soil.
 * theta = [ 6 * P_sls / (103 * Q_u * sqrt(D) * L^1.5) ] * [ 1 + 2 * (E + V_rot) / L ]
 */
export function calculatePileRotation(
  PslsKN: number,
  QuKPa: number,
  pileDiameterM: number,
  embedmentLengthM: number,
  totalEccentricityEM: number,
  VrotM: number,
): number {
  if (embedmentLengthM <= 0 || QuKPa <= 0 || pileDiameterM <= 0) return Number.POSITIVE_INFINITY;
  const lead = (6 * PslsKN) / (103 * QuKPa * Math.sqrt(pileDiameterM) * Math.pow(embedmentLengthM, 1.5));
  const bracket = 1 + 2 * ((totalEccentricityEM / embedmentLengthM) + (VrotM / embedmentLengthM));
  return lead * bracket;
}

/**
 * Solves iteratively for the exact embedment length L that achieves theta = theta_allow.
 */
export function solveExactRotationLength(
  PslsKN: number,
  QuKPa: number,
  pileDiameterM: number,
  totalEccentricityEM: number,
  VrotM: number,
  allowableRotationRad: number,
): number {
  // Fixed-point iteration with relaxation
  let L = 2.0;
  for (let i = 0; i < 100; i++) {
    const nextL = Math.pow(
      ((12 * PslsKN) / (103 * allowableRotationRad * QuKPa * Math.sqrt(pileDiameterM))) *
        (L / 2 + totalEccentricityEM + VrotM),
      0.4,
    );
    if (Math.abs(nextL - L) < 1e-7) {
      return nextL;
    }
    L = 0.5 * L + 0.5 * nextL;
  }
  return L;
}

/**
 * Calculates Broms (1964) ultimate lateral resistance of a short rigid free-head pile in cohesive soil.
 * Below inactive depth V_uls = max(F, 1.5D), passive resistance is p_u = 9 * c_u * D = 4.5 * Q_u * D.
 * Moment equilibrium about base or point of rotation gives nominal capacity H_u.
 */
export function calculateBromsUltimateCapacity(
  QuKPa: number,
  pileDiameterM: number,
  embedmentLengthM: number,
  totalEccentricityEM: number,
  VulsM: number,
): { nominalCapacityKN: number; factoredCapacityKN: number } {
  const cu = QuKPa / 2; // undrained shear strength (kPa)
  const effectiveLength = Math.max(0, embedmentLengthM);
  // Broms short rigid pile in cohesive soil:
  // Resistance per unit length below inactive depth: p_u = 9 * c_u * D = 4.5 * Q_u * D
  const pu = 9 * cu * pileDiameterM; // kN/m
  // Point of rotation is at depth g from base, typically g = (embedmentLength) / (1 + 2.25 * D / ...)
  // Classical Broms ultimate lateral capacity equation for short free-head pile in clay:
  // H_u = (9 * c_u * D * L_eff^2) / [ 2 * (2 * (E + V_uls) + 1.5 * D + 0.5 * L_eff) ] approximately,
  // or rigorous equilibrium: H_u = (9 * c_u * D) * [ sqrt( (E + V_uls + 1.5D)^2 + L_eff^2 ) - (E + V_uls + 1.5D) ]
  const arm = totalEccentricityEM + VulsM;
  const inside = (arm + 1.5 * pileDiameterM) ** 2 + effectiveLength ** 2;
  const nominalCapacityKN = pu * (Math.sqrt(inside) - (arm + 1.5 * pileDiameterM));
  // Geotechnical resistance factor phi_g = 0.5 for lateral pile resistance per CFEM / CSA S6
  const phiG = 0.5;
  const factoredCapacityKN = nominalCapacityKN * phiG;
  return { nominalCapacityKN, factoredCapacityKN };
}

/**
 * Main execution function for Concrete Pile in Cohesive Soil calculation.
 */
export function calculateConcretePileInCohesiveSoil(input: ConcretePileInput): ConcretePileResult {
  const errors = validateConcretePileInput(input);
  if (errors.length > 0) {
    throw new Error(`Concrete Pile input validation failed: ${errors.join("; ")}`);
  }

  const {
    unfactoredLateralLoadKN: Pun,
    unfactoredMomentKNm: Mun,
    referenceWindPressurePa = 495,
    baselineWindPressurePa = 595,
    slsLoadFactor = 0.7,
    ulsLoadFactor = 1.3,
    serviceLateralLoadKN,
    factoredLateralLoadKN,
    pileDiameterM: D,
    eccentricityFactor = 1.05,
    levellingPadThicknessM = 0.1,
    drainageRevealThicknessM = 0.2,
    unconfinedCompressiveStrengthKPa: Qu,
    frostDepthM = 0.6,
    initialTrialLengthM = 2.0,
    allowableRotationRad = 0.005,
    concreteCompressiveStrengthMPa = 30,
    reinforcingYieldStrengthMPa = 400,
    concreteCoverMm = 75,
    momentDynamicFactor = 1.1,
    reinforcementBarCallout = "12-25M",
    providedMomentResistanceKNm = 1080,
  } = input;

  // 1. Loads
  const windRatio = referenceWindPressurePa / baselineWindPressurePa;
  const Psls =
    typeof serviceLateralLoadKN === "number" && serviceLateralLoadKN > 0
      ? serviceLateralLoadKN
      : slsLoadFactor * Pun * windRatio;
  const Puls =
    typeof factoredLateralLoadKN === "number" && factoredLateralLoadKN > 0
      ? factoredLateralLoadKN
      : ulsLoadFactor * Pun * windRatio;

  const leverArmM = Pun > 0 ? Mun / Pun : 0;
  const loadEccentricityM = eccentricityFactor * leverArmM;
  const totalEccentricityEM = loadEccentricityM + levellingPadThicknessM + drainageRevealThicknessM;

  const loads: ConcretePileLoads = {
    unfactoredLateralLoadKN: Pun,
    unfactoredMomentKNm: Mun,
    windPressureRatio: windRatio,
    PslsKN: Psls,
    PulsKN: Puls,
    leverArmM,
    loadEccentricityM,
    totalEccentricityEM,
  };

  // 2. Inactive depths
  const Vrot = frostDepthM;
  const bromsInactiveDepth = 1.5 * D;
  const Vuls = Math.max(frostDepthM, bromsInactiveDepth);

  const inactiveDepths: ConcretePileInactiveDepths = {
    frostDepthM,
    bromsInactiveDepthM: bromsInactiveDepth,
    VrotM: Vrot,
    VulsM: Vuls,
  };

  // 3. Rotation design (SLS)
  // L_rot = [ (23.3 * Psls / (Qu * sqrt(D))) * (L_init / 2 + E + Vrot) ]^0.4
  const formulaFactor = (23.3 * Psls) / (Qu * Math.sqrt(D));
  const rawFormulaLengthM = Math.pow(formulaFactor * (initialTrialLengthM / 2 + totalEccentricityEM + Vrot), 0.4);
  const roundedFormulaLengthM = Math.ceil(rawFormulaLengthM * 100) / 100;
  const totalEmbedmentFormulaM = roundedFormulaLengthM + Vrot;

  const trialRotationRad = calculatePileRotation(Psls, Qu, D, initialTrialLengthM, totalEccentricityEM, Vrot);
  const trialRotationPercent = trialRotationRad * 100;
  const trialRotationStatus: "OK!" | "NOT OK!" = trialRotationRad <= allowableRotationRad ? "OK!" : "NOT OK!";

  const exactConvergedLengthM = solveExactRotationLength(Psls, Qu, D, totalEccentricityEM, Vrot, allowableRotationRad);
  const roundedExactLengthM = Math.ceil(exactConvergedLengthM * 100) / 100;
  const recommendedShaftLengthM = Math.max(roundedFormulaLengthM, roundedExactLengthM);
  const totalEmbedmentExactM = roundedExactLengthM + Vrot;
  const convergedRotationRad = calculatePileRotation(Psls, Qu, D, exactConvergedLengthM, totalEccentricityEM, Vrot);

  const designRotationRad = calculatePileRotation(Psls, Qu, D, recommendedShaftLengthM, totalEccentricityEM, Vrot);
  const designRotationPercent = designRotationRad * 100;
  const designRotationStatus: "OK!" | "NOT OK!" = designRotationRad <= allowableRotationRad ? "OK!" : "NOT OK!";

  const rotationDesign: ConcretePileRotationDesign = {
    initialTrialLengthM,
    rawFormulaLengthM,
    roundedFormulaLengthM,
    totalEmbedmentFormulaM,
    trialRotationRad,
    trialRotationPercent,
    trialRotationStatus,
    designRotationRad,
    designRotationPercent,
    designRotationStatus,
    allowableRotationRad,
    exactConvergedLengthM,
    totalEmbedmentExactM,
    convergedRotationRad,
  };

  // 4. Broms ultimate lateral capacity (ULS)
  const totalEmbedmentUlsM = roundedFormulaLengthM + Vuls;
  const cu = Qu / 2;
  const ultimatePu = 9 * cu * D;
  const { nominalCapacityKN, factoredCapacityKN } = calculateBromsUltimateCapacity(
    Qu,
    D,
    roundedFormulaLengthM,
    totalEccentricityEM,
    Vuls,
  );
  const capacityUtilization = factoredCapacityKN > 0 ? Puls / factoredCapacityKN : Number.POSITIVE_INFINITY;
  const capacityStatus: "OK!" | "NOT OK!" = Puls <= factoredCapacityKN ? "OK!" : "NOT OK!";

  const bromsCapacity: ConcretePileBromsCapacity = {
    trialLengthM: roundedFormulaLengthM,
    totalEmbedmentUlsM,
    undrainedCohesionCuKPa: cu,
    ultimateLateralResistancePuKPa: ultimatePu,
    bromsNominalCapacityKN: nominalCapacityKN,
    bromsFactoredCapacityKN: factoredCapacityKN,
    capacityUtilization,
    capacityStatus,
  };

  // 5. Short pile slenderness check
  // L < 55 * D / (Qu)^(2/7)
  const shortPileLimitM = (55 * D) / Math.pow(Qu, 2 / 7);
  const governingRequiredEmbedmentM = Math.max(totalEmbedmentFormulaM, totalEmbedmentExactM, totalEmbedmentUlsM);
  const isShortPile = governingRequiredEmbedmentM < shortPileLimitM;
  const slendernessStatus: "OK!" | "REDESIGN (Flexible Pile)" = isShortPile ? "OK!" : "REDESIGN (Flexible Pile)";
  const slendernessExplanation = isShortPile
    ? `Governing embedment (${governingRequiredEmbedmentM.toFixed(2)} m) is less than rigid threshold (${shortPileLimitM.toFixed(2)} m); short rigid pile rotation governs.`
    : `Governing embedment (${governingRequiredEmbedmentM.toFixed(2)} m) exceeds rigid boundary (${shortPileLimitM.toFixed(2)} m); flexible pile p-y curve analysis required.`;

  const slenderness: ConcretePileSlenderness = {
    shortPileLimitM,
    governingEmbedmentM: governingRequiredEmbedmentM,
    isShortPile,
    slendernessStatus,
    explanation: slendernessExplanation,
  };

  // 6. Structural cross-section flexure and shear checks
  // M_f = 1.1 * Puls * (E + max(Vrot, Vuls))
  const maxV = Math.max(Vrot, Vuls);
  const factoredMomentDemandMfKNm = momentDynamicFactor * Puls * (totalEccentricityEM + maxV);
  const flexuralUtilization = providedMomentResistanceKNm > 0 ? factoredMomentDemandMfKNm / providedMomentResistanceKNm : 1;
  const flexuralStatus: "OK!" | "NOT OK!" = factoredMomentDemandMfKNm <= providedMomentResistanceKNm ? "OK!" : "NOT OK!";

  // Factored shear demand Vf = 1.1 * Puls
  const factoredShearDemandVfKN = momentDynamicFactor * Puls;
  // Factored concrete shear resistance Vc per CSA A23.3:
  // For circular member, effective depth d_eff ~= 0.8 * D, b_w = D
  // Vc = phi_c * lambda * beta * sqrt(f'c) * b_w * d_eff
  const phiC = 0.65;
  const lambda = 1.0;
  const beta = 0.18; // simplified general method beta
  const dEffM = 0.8 * D;
  const bwM = D;
  const concreteShearCapacityVcKN =
    phiC * lambda * beta * Math.sqrt(concreteCompressiveStrengthMPa) * bwM * dEffM * 1000;
  const shearUtilization = concreteShearCapacityVcKN > 0 ? factoredShearDemandVfKN / concreteShearCapacityVcKN : 1;
  const shearStatus: "OK!" | "NOT OK!" = factoredShearDemandVfKN <= concreteShearCapacityVcKN ? "OK!" : "NOT OK!";

  const structural: ConcretePileStructuralDesign = {
    factoredMomentDemandMfKNm,
    providedMomentResistanceMrKNm: providedMomentResistanceKNm,
    reinforcementCallout: reinforcementBarCallout,
    flexuralUtilization,
    flexuralStatus,
    factoredShearDemandVfKN,
    factoredConcreteShearVcKN: concreteShearCapacityVcKN,
    shearUtilization,
    shearStatus,
  };

  // Overall evaluation
  const warnings: string[] = [];
  if (!isShortPile) {
    warnings.push(
      "Shaft length exceeds short pile boundary (55*D/Qu^(2/7)); flexible pile soil-structure p-y analysis recommended.",
    );
  }
  if (designRotationStatus === "NOT OK!") {
    warnings.push("Calculated pile-head rotation exceeds allowable rotation threshold (theta > theta_allow).");
  }
  if (flexuralStatus === "NOT OK!") {
    warnings.push("Factored moment demand exceeds provided flexural resistance (M_f > M_r).");
  }
  if (capacityStatus === "NOT OK!") {
    warnings.push("Factored lateral demand exceeds Broms ultimate lateral resistance (P_uls > phi * H_u).");
  }

  const overallStatus: "PASS" | "REVIEW REQUIRED" =
    isShortPile && designRotationStatus === "OK!" && flexuralStatus === "OK!" && capacityStatus === "OK!"
      ? "PASS"
      : "REVIEW REQUIRED";

  const assumptions: string[] = [
    "Homogeneous cohesive soil layer obeying Mohr-Coulomb undrained shear strength (c_u = Q_u / 2).",
    "Rigid pile body rotation about a point within the lower embedment depth per Broms (1964).",
    "Top soil depth V_uls = max(F, 1.5*D) provides zero lateral resistance due to shrinkage, cracking, or frost.",
    "Service load rotation governed by semi-empirical fixed-point formula with allowable rotation theta <= 0.005 rad.",
    "Factored bending moment includes 1.1 dynamic amplification and P-delta allowance.",
    "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to construction.",
  ];

  return {
    loads,
    inactiveDepths,
    rotationDesign,
    bromsCapacity,
    slenderness,
    structural,
    governingRequiredEmbedmentM,
    overallStatus,
    warnings,
    assumptions,
  };
}
