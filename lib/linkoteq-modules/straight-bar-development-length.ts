/**
 * Straight Bar Development Length — ACI 318-19 & CSA A23.3:19
 * Pure TypeScript calculation engine (SI units: mm, MPa, kN, mm²).
 *
 * Scope:
 * - Dual-code tension and compression development length:
 *   - ACI 318-19 (Section 25.4: Deformed reinforcement in tension and compression; Section 25.5: Splices).
 *   - CSA A23.3:19 (Clause 12: Development and splices of reinforcement).
 * - Calculation methods:
 *   - Detailed formulation including explicit cover cb / dcs and transverse confinement Ktr.
 *   - Simplified code tables (ACI 318-19 Table 25.4.2.3 and CSA A23.3:19 Clause 12.2.2).
 * - Rebar catalog:
 *   - ASTM / US Customary bar designations (#3 to #18).
 *   - CSA metric bar designations (10M to 55M).
 *   - Custom bar diameter and cross-sectional area.
 * - Modification factors:
 *   - Casting position factor (psi_t / k1): 1.3 for top horizontal bars (> 300 mm fresh concrete cast below), 1.0 otherwise.
 *   - Coating factor (psi_e / k2): 1.5 (cover < 3 db or spacing < 6 db), 1.2 (cover >= 3 db and spacing >= 6 db), 1.0 (uncoated/galvanized).
 *     Enforces code-mandated product ceiling psi_t * psi_e <= 1.7 (k1 * k2 <= 1.7).
 *   - Size factor (psi_s / k4): 0.8 for <= No. 19 (20M) bars, 1.0 for >= No. 22 (25M) bars.
 *   - Reinforcement grade factor (psi_g in ACI 318-19): 1.0 (Grade 40/60), 1.15 (Grade 80), 1.30 (Grade 100).
 *   - Concrete density factor (lambda / k3): 1.0 (normalweight), 0.85 / 1.2 (sand-lightweight / semi-low-density), 0.75 / 1.3 (all-lightweight / structural low-density).
 *   - Maximum concrete strength ceiling: sqrt(f'c) <= 8.3 MPa (ACI 318-19 §25.4.1.4) and sqrt(f'c) <= 8.0 MPa (CSA A23.3:19 Cl. 12.2.1).
 *   - Confinement parameter limit: (cb + Ktr)/db <= 2.5 (ACI) and (dcs + Ktr)/db <= 2.5 (CSA).
 *   - Excess reinforcement reduction factor: As,required / As,provided (where code permits).
 * - Compression development length:
 *   - ACI 318-19 Section 25.4.9: l_dc = max(0.24 * fy / (lambda * sqrt(f'c)) * db, 0.043 * fy * db) * psi_r, min 200 mm.
 *   - CSA A23.3:19 Clause 12.3: l_dc = max(0.24 * fy / sqrt(f'c) * db, 0.043 * fy * db) * (confinement ? 0.75 : 1.0), min 200 mm.
 * - Lap Splices:
 *   - Tension Class A: 1.0 * l_d (min 300 mm).
 *   - Tension Class B: 1.3 * l_d (min 300 mm).
 *   - Compression lap splices: ACI 318-19 §25.5.5 and CSA A23.3:19 Cl. 12.16.
 *
 * References:
 * - ACI 318-19: "Building Code Requirements for Structural Concrete", Chapter 25.
 * - CSA A23.3:19: "Design of Concrete Structures", Clause 12.
 * - Linko-teq Workbook: "Straight Bar Development Length" (Excel private workbook).
 */

export type DevLengthStandard = "ACI_318_19" | "CSA_A23_3_19";

export type DevLengthMode =
  | "tension-development"
  | "compression-development"
  | "tension-lap-splice-a"
  | "tension-lap-splice-b"
  | "compression-lap-splice";

export type DevLengthMethod = "detailed" | "simplified";

export type ConcreteDensityType = "normalweight" | "sand-lightweight" | "all-lightweight";

export type CastingPosition = "bottom-other" | "top-bar";

export type CoatingCondition =
  | "uncoated"
  | "epoxy-small-cover-or-spacing"
  | "epoxy-large-cover-and-spacing"
  | "galvanized";

export type DevLengthPresetKey =
  | "beam-bottom-bars-normalweight-aci"
  | "slab-top-reinforcement-csa"
  | "bridge-deck-epoxy-coated-aci"
  | "column-compression-lap-splice-csa";

export type StandardRebarInfo = {
  designation: string;
  diameterMm: number;
  areaMm2: number;
  jurisdiction: "US" | "Canada" | "Both";
};

export const STANDARD_REBAR_CATALOG: readonly StandardRebarInfo[] = [
  // US Customary ASTM A615 / A706
  { designation: "#3", diameterMm: 9.525, areaMm2: 71, jurisdiction: "US" },
  { designation: "#4", diameterMm: 12.7, areaMm2: 129, jurisdiction: "US" },
  { designation: "#5", diameterMm: 15.875, areaMm2: 199, jurisdiction: "US" },
  { designation: "#6", diameterMm: 19.05, areaMm2: 284, jurisdiction: "US" },
  { designation: "#7", diameterMm: 22.225, areaMm2: 387, jurisdiction: "US" },
  { designation: "#8", diameterMm: 25.4, areaMm2: 510, jurisdiction: "US" },
  { designation: "#9", diameterMm: 28.65, areaMm2: 645, jurisdiction: "US" },
  { designation: "#10", diameterMm: 32.26, areaMm2: 819, jurisdiction: "US" },
  { designation: "#11", diameterMm: 35.81, areaMm2: 1006, jurisdiction: "US" },
  { designation: "#14", diameterMm: 43.0, areaMm2: 1452, jurisdiction: "US" },
  { designation: "#18", diameterMm: 57.33, areaMm2: 2581, jurisdiction: "US" },
  // Canadian CSA G30.18 Metric
  { designation: "10M", diameterMm: 11.3, areaMm2: 100, jurisdiction: "Canada" },
  { designation: "15M", diameterMm: 16.0, areaMm2: 200, jurisdiction: "Canada" },
  { designation: "20M", diameterMm: 19.5, areaMm2: 300, jurisdiction: "Canada" },
  { designation: "25M", diameterMm: 25.2, areaMm2: 500, jurisdiction: "Canada" },
  { designation: "30M", diameterMm: 29.9, areaMm2: 700, jurisdiction: "Canada" },
  { designation: "35M", diameterMm: 35.7, areaMm2: 1000, jurisdiction: "Canada" },
  { designation: "45M", diameterMm: 43.7, areaMm2: 1500, jurisdiction: "Canada" },
  { designation: "55M", diameterMm: 56.4, areaMm2: 2500, jurisdiction: "Canada" },
];

export type StraightBarDevelopmentLengthInput = {
  /** Design standard: ACI 318-19 or CSA A23.3:19 */
  standard: DevLengthStandard;
  /** Calculation mode */
  calculationMode: DevLengthMode;
  /** Formulation method: detailed with Ktr or simplified code table */
  method: DevLengthMethod;
  /** Bar designation e.g. "#8", "25M", or "custom" */
  barDesignation: string;
  /** Primary bar diameter, db (mm) */
  barDiameterMm: number;
  /** Primary bar cross-sectional area, Ab (mm²) */
  barAreaMm2: number;
  /** Specified concrete compressive strength, f'c (MPa) */
  concreteStrengthMpa: number;
  /** Reinforcement specified yield strength, fy (MPa) */
  rebarYieldStrengthMpa: number;
  /** Concrete density type */
  concreteDensityType: ConcreteDensityType;
  /** Casting position / bar location */
  castingPosition: CastingPosition;
  /** Rebar coating condition */
  coatingCondition: CoatingCondition;
  /** Clear concrete cover to the bar being developed, cc (mm) */
  clearCoverMm: number;
  /** Clear spacing between adjacent developed bars, s_clear (mm) */
  clearSpacingMm: number;
  /** Whether transverse reinforcement (stirrups/ties) is present across splitting plane */
  hasTransverseReinforcement: boolean;
  /** Transverse bar diameter, db,tr (mm) */
  transverseBarDiameterMm: number;
  /** Transverse stirrup/tie total leg area crossing splitting plane within spacing s, Atr (mm²) */
  transverseAreaAtrMm2: number;
  /** Center-to-center spacing of transverse reinforcement along ld, s (mm) */
  transverseSpacingMm: number;
  /** Number of bars being developed along potential plane of splitting, n */
  numberOfBarsDeveloped: number;
  /** Yield strength of transverse reinforcement, fyt (MPa) */
  transverseYieldStrengthMpa: number;
  /** Enclosure by continuous spiral or heavy ties (reduces compression development / splice length) */
  isEnclosedBySpiralOrTies: boolean;
  /** Ratio of required to provided reinforcement area (As,req / As,prov) for excess steel factor */
  excessReinforcementRatio: number;
  /** Available member embedment or anchorage length for verification, L_avail (mm) */
  availableLengthMm: number;
};

export type StraightBarDevelopmentLengthOutput = {
  standard: DevLengthStandard;
  calculationMode: DevLengthMode;
  method: DevLengthMethod;
  overallStatus: "PASS" | "WARN";
  /** Required development or splice length rounded to nearest whole mm */
  requiredLengthMm: number;
  /** Unrounded calculated length (mm) */
  rawCalculatedLengthMm: number;
  /** Basic development length before modification factors (mm) */
  basicDevelopmentLengthMm: number;
  /** Code-mandated minimum length limit (mm) */
  minimumLengthLimitMm: number;
  /** Governing tension development length ld (mm) */
  tensionDevelopmentLengthLdMm: number;
  /** Governing compression development length ldc (mm) */
  compressionDevelopmentLengthLdcMm: number;
  /** Splice multiplier applied to ld (1.0 for Class A, 1.3 for Class B, etc.) */
  spliceMultiplier: number;
  /** Effective sqrt(f'c) used in calculation (MPa, after applying code ceiling) */
  effectiveSqrtFcMpa: number;
  /** Casting position factor psi_t (ACI) or k1 (CSA) */
  castingPositionFactor: number;
  /** Coating factor psi_e (ACI) or k2 (CSA) */
  coatingFactor: number;
  /** Combined coating and casting factor (capped at 1.7) */
  combinedCastingCoatingFactor: number;
  /** Bar size factor psi_s (ACI) or k4 (CSA) */
  sizeFactor: number;
  /** Reinforcement grade factor psi_g (ACI 318-19) */
  gradeFactor: number;
  /** Concrete density / lightweight factor lambda (ACI) or k3 (CSA) */
  densityFactor: number;
  /** Excess reinforcement reduction factor applied */
  excessReinforcementFactorApplied: number;
  /** Distance cb (ACI) or dcs (CSA) to concrete edge or half bar spacing (mm) */
  coverOrSpacingParameterMm: number;
  /** Transverse reinforcement index Ktr (mm) */
  transverseReinforcementIndexKtrMm: number;
  /** Combined confinement term (cb + Ktr)/db or (dcs + Ktr)/db (capped at 2.5) */
  confinementTerm: number;
  /** Compression confinement reduction factor psi_r */
  compressionConfinementFactor: number;
  /** Available length check ratio: requiredLength / availableLength */
  lengthDemandCapacityRatio: number;
  /** Whether the available anchorage length satisfies the required length */
  anchorageSatisfied: boolean;
  /** Narrative notes explaining calculation steps */
  narrative: string[];
  /** Code alerts, limitations, and warnings */
  warnings: string[];
};

export const DEV_LENGTH_PRESETS: Record<DevLengthPresetKey, StraightBarDevelopmentLengthInput> = {
  "beam-bottom-bars-normalweight-aci": {
    standard: "ACI_318_19",
    calculationMode: "tension-development",
    method: "detailed",
    barDesignation: "#8",
    barDiameterMm: 25.4,
    barAreaMm2: 510,
    concreteStrengthMpa: 30,
    rebarYieldStrengthMpa: 420,
    concreteDensityType: "normalweight",
    castingPosition: "bottom-other",
    coatingCondition: "uncoated",
    clearCoverMm: 40,
    clearSpacingMm: 50,
    hasTransverseReinforcement: true,
    transverseBarDiameterMm: 9.525, // #3 ties
    transverseAreaAtrMm2: 142, // 2 legs of #3
    transverseSpacingMm: 150,
    numberOfBarsDeveloped: 2,
    transverseYieldStrengthMpa: 420,
    isEnclosedBySpiralOrTies: false,
    excessReinforcementRatio: 1.0,
    availableLengthMm: 1000,
  },
  "slab-top-reinforcement-csa": {
    standard: "CSA_A23_3_19",
    calculationMode: "tension-development",
    method: "detailed",
    barDesignation: "20M",
    barDiameterMm: 19.5,
    barAreaMm2: 300,
    concreteStrengthMpa: 35,
    rebarYieldStrengthMpa: 400,
    concreteDensityType: "normalweight",
    castingPosition: "top-bar",
    coatingCondition: "uncoated",
    clearCoverMm: 30,
    clearSpacingMm: 150,
    hasTransverseReinforcement: false,
    transverseBarDiameterMm: 0,
    transverseAreaAtrMm2: 0,
    transverseSpacingMm: 0,
    numberOfBarsDeveloped: 1,
    transverseYieldStrengthMpa: 400,
    isEnclosedBySpiralOrTies: false,
    excessReinforcementRatio: 1.0,
    availableLengthMm: 900,
  },
  "bridge-deck-epoxy-coated-aci": {
    standard: "ACI_318_19",
    calculationMode: "tension-lap-splice-b",
    method: "detailed",
    barDesignation: "#6",
    barDiameterMm: 19.05,
    barAreaMm2: 284,
    concreteStrengthMpa: 35,
    rebarYieldStrengthMpa: 420,
    concreteDensityType: "normalweight",
    castingPosition: "top-bar",
    coatingCondition: "epoxy-small-cover-or-spacing",
    clearCoverMm: 50,
    clearSpacingMm: 75,
    hasTransverseReinforcement: true,
    transverseBarDiameterMm: 12.7, // #4
    transverseAreaAtrMm2: 258,
    transverseSpacingMm: 200,
    numberOfBarsDeveloped: 2,
    transverseYieldStrengthMpa: 420,
    isEnclosedBySpiralOrTies: false,
    excessReinforcementRatio: 1.0,
    availableLengthMm: 1200,
  },
  "column-compression-lap-splice-csa": {
    standard: "CSA_A23_3_19",
    calculationMode: "compression-lap-splice",
    method: "detailed",
    barDesignation: "25M",
    barDiameterMm: 25.2,
    barAreaMm2: 500,
    concreteStrengthMpa: 30,
    rebarYieldStrengthMpa: 400,
    concreteDensityType: "normalweight",
    castingPosition: "bottom-other",
    coatingCondition: "uncoated",
    clearCoverMm: 40,
    clearSpacingMm: 60,
    hasTransverseReinforcement: true,
    transverseBarDiameterMm: 11.3,
    transverseAreaAtrMm2: 200,
    transverseSpacingMm: 150,
    numberOfBarsDeveloped: 4,
    transverseYieldStrengthMpa: 400,
    isEnclosedBySpiralOrTies: true,
    excessReinforcementRatio: 1.0,
    availableLengthMm: 800,
  },
};

export function lookupStandardRebar(designation: string): StandardRebarInfo | undefined {
  return STANDARD_REBAR_CATALOG.find(
    (b) => b.designation.toLowerCase() === designation.trim().toLowerCase(),
  );
}

/**
 * Calculates straight bar development and splice lengths according to ACI 318-19 or CSA A23.3:19.
 */
export function calculateStraightBarDevelopmentLength(
  input: StraightBarDevelopmentLengthInput,
): StraightBarDevelopmentLengthOutput | null {
  const {
    standard,
    calculationMode,
    method,
    barDiameterMm: db,
    concreteStrengthMpa: fc,
    rebarYieldStrengthMpa: fy,
    concreteDensityType,
    castingPosition,
    coatingCondition,
    clearCoverMm: cc,
    clearSpacingMm: sClear,
    hasTransverseReinforcement,
    transverseAreaAtrMm2: Atr,
    transverseSpacingMm: sTransverse,
    numberOfBarsDeveloped: nBars,
    transverseYieldStrengthMpa: fyt,
    isEnclosedBySpiralOrTies,
    excessReinforcementRatio,
    availableLengthMm,
  } = input;

  // Validation: positive dimensions and strengths
  if (
    !Number.isFinite(db) ||
    db <= 0 ||
    !Number.isFinite(fc) ||
    fc <= 0 ||
    !Number.isFinite(fy) ||
    fy <= 0 ||
    !Number.isFinite(cc) ||
    cc < 0 ||
    !Number.isFinite(sClear) ||
    sClear < 0
  ) {
    return null;
  }

  const warnings: string[] = [];
  const narrative: string[] = [];

  // Concrete strength limit checks
  const maxSqrtFc = standard === "ACI_318_19" ? 8.3 : 8.0;
  const actualSqrtFc = Math.sqrt(fc);
  let effectiveSqrtFc = actualSqrtFc;
  if (actualSqrtFc > maxSqrtFc) {
    effectiveSqrtFc = maxSqrtFc;
    warnings.push(
      `Concrete √f'c = ${actualSqrtFc.toFixed(2)} MPa exceeds the code limit of ${maxSqrtFc.toFixed(1)} MPa (${standard === "ACI_318_19" ? "ACI 318-19 §25.4.1.4" : "CSA A23.3:19 Cl. 12.2.1"}). Effective √f'c capped at ${maxSqrtFc.toFixed(1)} MPa.`,
    );
  }

  // Casting position factor (psi_t or k1)
  const castingFactor = castingPosition === "top-bar" ? 1.3 : 1.0;

  // Coating factor (psi_e or k2)
  let coatingFactor = 1.0;
  if (coatingCondition === "epoxy-small-cover-or-spacing") {
    coatingFactor = 1.5;
  } else if (coatingCondition === "epoxy-large-cover-and-spacing") {
    coatingFactor = 1.2;
  } else {
    coatingFactor = 1.0;
  }

  // Combined product psi_t * psi_e <= 1.7 (or k1 * k2 <= 1.7)
  let combinedCastingCoating = castingFactor * coatingFactor;
  if (combinedCastingCoating > 1.7) {
    combinedCastingCoating = 1.7;
    narrative.push(
      `Combined casting position and epoxy coating factor product (ψt·ψe or k1·k2) capped at maximum allowable 1.7.`,
    );
  }

  // Size factor (psi_s or k4)
  // ACI: No. 19 (db <= 19.05 mm or ~20 mm) is 0.8; No. 22 and larger is 1.0.
  // CSA: 20M and smaller (db <= 19.5 mm) is 0.8; 25M and larger is 1.0.
  const sizeFactorThreshold = standard === "ACI_318_19" ? 20.0 : 20.0;
  const sizeFactor = db <= sizeFactorThreshold ? 0.8 : 1.0;

  // Grade factor psi_g (ACI 318-19 Section 25.4.2.5)
  let gradeFactor = 1.0;
  if (standard === "ACI_318_19") {
    if (fy <= 420) {
      gradeFactor = 1.0;
    } else if (fy <= 550) {
      gradeFactor = 1.15;
    } else {
      gradeFactor = 1.3;
    }
  }

  // Concrete density factor
  // ACI: lambda: 1.0 (normal), 0.85 (sand-lightweight), 0.75 (all-lightweight)
  // CSA: k3: 1.0 (normal-density), 1.2 (semi-low-density), 1.3 (structural low-density)
  let densityFactor = 1.0;
  if (standard === "ACI_318_19") {
    densityFactor =
      concreteDensityType === "normalweight"
        ? 1.0
        : concreteDensityType === "sand-lightweight"
          ? 0.85
          : 0.75;
  } else {
    densityFactor =
      concreteDensityType === "normalweight"
        ? 1.0
        : concreteDensityType === "sand-lightweight"
          ? 1.2
          : 1.3;
  }

  // Confinement parameters (cb / dcs and Ktr)
  // cb (ACI): distance from center of bar to nearest concrete surface, or half center-to-center spacing
  // dcs (CSA): smaller of clear cover + db/2, or 2/3 of clear distance between adjacent bars
  const centerToCenterSpacing = sClear + db;
  const coverToCenter = cc + db / 2;
  const halfSpacing = centerToCenterSpacing / 2;

  let coverOrSpacingMm = 0;
  if (standard === "ACI_318_19") {
    coverOrSpacingMm = Math.min(coverToCenter, halfSpacing);
  } else {
    // CSA Cl. 12.0: dcs is smallest of (cc + db/2) or (2/3 * sClear)
    coverOrSpacingMm = Math.min(coverToCenter, (2 / 3) * sClear);
  }

  // Transverse reinforcement index Ktr
  let Ktr = 0;
  if (hasTransverseReinforcement && Atr > 0 && sTransverse > 0 && nBars > 0) {
    if (standard === "ACI_318_19") {
      // ACI 318M-19 Eq. 25.4.2.4b: Ktr = (40 * Atr) / (s * n)
      // Note: in metric ACI 318M-19, Ktr = (40 * Atr) / (s * n) or (Atr * fyt) / (10 * s * n)
      // Using standard form Ktr = (40 * Atr) / (s * n)
      Ktr = (40 * Atr) / (sTransverse * nBars);
    } else {
      // CSA A23.3:19 Cl. 12.2.3: Ktr = (Atr * fyt) / (10.5 * s * n)
      const transverseFy = fyt > 0 ? fyt : fy;
      Ktr = (Atr * transverseFy) / (10.5 * sTransverse * nBars);
    }
  }

  let confinementTerm = (coverOrSpacingMm + Ktr) / db;
  if (confinementTerm > 2.5) {
    confinementTerm = 2.5;
    narrative.push(`Confinement parameter (cb + Ktr)/db capped at code maximum of 2.5.`);
  }

  // Tension Development Length (detailed & simplified)
  let tensionLdRaw = 0;
  let basicDevelopmentLengthMm = 0;

  if (standard === "ACI_318_19") {
    if (method === "detailed") {
      // ACI 318M-19 Eq. 25.4.2.4a:
      // ld = [ fy / (1.1 * lambda * sqrt(f'c)) * (psi_t * psi_e * psi_s * psi_g) / ((cb + Ktr) / db) ] * db
      const numerator = fy * combinedCastingCoating * sizeFactor * gradeFactor;
      const denominator = 1.1 * densityFactor * effectiveSqrtFc * confinementTerm;
      tensionLdRaw = (numerator / denominator) * db;
      basicDevelopmentLengthMm = (fy / (1.1 * densityFactor * effectiveSqrtFc * 2.5)) * db;
      narrative.push(
        `ACI 318-19 detailed formulation Eq. 25.4.2.4a evaluated with confinement term = ${confinementTerm.toFixed(2)}, grade factor = ${gradeFactor}, density λ = ${densityFactor}.`,
      );
    } else {
      // Simplified ACI 318M-19 Table 25.4.2.3
      const isWideClearance =
        (sClear >= db && cc >= db && hasTransverseReinforcement) || (sClear >= 2 * db && cc >= db);
      let denomConstant = 1.1;
      if (db <= 20.0) {
        denomConstant = isWideClearance ? 2.1 : 1.4;
      } else {
        denomConstant = isWideClearance ? 1.7 : 1.1;
      }
      tensionLdRaw =
        ((fy * combinedCastingCoating * gradeFactor) /
          (denomConstant * densityFactor * effectiveSqrtFc)) *
        db;
      basicDevelopmentLengthMm = ((fy * gradeFactor) / (denomConstant * densityFactor * effectiveSqrtFc)) * db;
      narrative.push(
        `ACI 318-19 simplified Table 25.4.2.3 applied with denominator constant = ${denomConstant} (spacing ${isWideClearance ? "meets wide" : "other"} criteria).`,
      );
    }
  } else {
    // CSA A23.3:19
    if (method === "detailed") {
      // CSA A23.3:19 Cl. 12.2.3:
      // ld = 1.15 * [ (k1 * k2 * k3 * k4) / ((dcs + Ktr) / db) ] * (fy / sqrt(f'c)) * db
      const factors = (combinedCastingCoating * densityFactor * sizeFactor) / confinementTerm;
      tensionLdRaw = 1.15 * factors * (fy / effectiveSqrtFc) * db;
      basicDevelopmentLengthMm = 1.15 * (1.0 / 2.5) * (fy / effectiveSqrtFc) * db;
      narrative.push(
        `CSA A23.3:19 detailed formulation Cl. 12.2.3 evaluated with confinement term = ${confinementTerm.toFixed(2)}, density factor k3 = ${densityFactor}.`,
      );
    } else {
      // CSA A23.3:19 Cl. 12.2.2 Simplified
      const isWideClearance =
        (cc >= db && sClear >= 1.4 * db && hasTransverseReinforcement) ||
        (cc >= db && sClear >= 2 * db);
      let multiplier = 0.85;
      if (db <= 20.0) {
        multiplier = isWideClearance ? 0.45 : 0.7;
      } else {
        multiplier = isWideClearance ? 0.55 : 0.85;
      }
      tensionLdRaw = multiplier * combinedCastingCoating * densityFactor * sizeFactor * (fy / effectiveSqrtFc) * db;
      basicDevelopmentLengthMm = multiplier * (fy / effectiveSqrtFc) * db;
      narrative.push(
        `CSA A23.3:19 simplified Cl. 12.2.2 applied with base multiplier = ${multiplier} (${isWideClearance ? "normal/wide" : "confined/other"} condition).`,
      );
    }
  }

  // Excess reinforcement reduction factor (if enabled and applicable)
  let excessFactorApplied = 1.0;
  if (
    Number.isFinite(excessReinforcementRatio) &&
    excessReinforcementRatio > 0 &&
    excessReinforcementRatio < 1.0
  ) {
    // Note: Excess reinforcement factor is permitted for development length, but prohibited for lap splices or seismic hooks
    if (calculationMode === "tension-development" || calculationMode === "compression-development") {
      excessFactorApplied = Math.max(0.2, excessReinforcementRatio);
      narrative.push(
        `Excess reinforcement factor As,req / As,prov = ${excessFactorApplied.toFixed(3)} applied.`,
      );
    } else {
      narrative.push(
        `Excess reinforcement factor omitted for lap splice calculation per code requirements.`,
      );
    }
  }

  // Minimum tension length: 300 mm
  const minTensionLength = 300;
  const tensionLdGoverning = Math.max(tensionLdRaw * excessFactorApplied, minTensionLength);

  // Compression Development Length
  // ACI 318-19 §25.4.9:
  // ldc = max( (0.24 * fy) / (lambda * sqrt(f'c)) * db, 0.043 * fy * db ) * psi_r, min 200 mm
  // CSA A23.3:19 Cl. 12.3:
  // ldc = max( (0.24 * fy) / sqrt(f'c) * db, 0.043 * fy * db ) * (enclosed ? 0.75 : 1.0), min 200 mm
  const compressionConfinementFactor = isEnclosedBySpiralOrTies ? 0.75 : 1.0;
  let compressionLdcRaw = 0;
  if (standard === "ACI_318_19") {
    const term1 = (0.24 * fy) / (densityFactor * effectiveSqrtFc) * db;
    const term2 = 0.043 * fy * db;
    compressionLdcRaw = Math.max(term1, term2) * compressionConfinementFactor;
  } else {
    const term1 = (0.24 * fy) / effectiveSqrtFc * db;
    const term2 = 0.043 * fy * db;
    compressionLdcRaw = Math.max(term1, term2) * compressionConfinementFactor;
  }

  const minCompressionLength = 200;
  const compressionLdcGoverning = Math.max(
    compressionLdcRaw * excessFactorApplied,
    minCompressionLength,
  );

  // Governing result depending on calculation mode
  let finalRawLength = tensionLdGoverning;
  let spliceMultiplier = 1.0;
  let minimumLengthLimit = 300;

  if (calculationMode === "tension-development") {
    finalRawLength = tensionLdGoverning;
    spliceMultiplier = 1.0;
    minimumLengthLimit = minTensionLength;
  } else if (calculationMode === "compression-development") {
    finalRawLength = compressionLdcGoverning;
    spliceMultiplier = 1.0;
    minimumLengthLimit = minCompressionLength;
  } else if (calculationMode === "tension-lap-splice-a") {
    // Class A splice: 1.0 * ld (without excess steel factor)
    spliceMultiplier = 1.0;
    minimumLengthLimit = 300;
    finalRawLength = Math.max(tensionLdRaw * 1.0, 300);
  } else if (calculationMode === "tension-lap-splice-b") {
    // Class B splice: 1.3 * ld (without excess steel factor)
    spliceMultiplier = 1.3;
    minimumLengthLimit = 300;
    finalRawLength = Math.max(tensionLdRaw * 1.3, 300);
  } else if (calculationMode === "compression-lap-splice") {
    minimumLengthLimit = 300;
    spliceMultiplier = 1.0;
    if (standard === "ACI_318_19") {
      // ACI 318-19 §25.5.5.1:
      // For fy <= 420: 0.071 * fy * db
      // For fy > 420: (0.13 * fy - 24) * db
      // Min 300 mm. For f'c < 21 MPa, length increased by 1/3.
      let baseSplice = fy <= 420 ? 0.071 * fy * db : (0.13 * fy - 24) * db;
      if (fc < 21) {
        baseSplice *= 4 / 3;
        warnings.push(`Low compressive strength f'c < 21 MPa: compression lap splice length increased by 1/3 per ACI 318-19 §25.5.5.2.`);
      }
      if (isEnclosedBySpiralOrTies) {
        baseSplice *= 0.83; // Tied column enclosure factor §25.5.5.3
      }
      finalRawLength = Math.max(baseSplice, 300);
    } else {
      // CSA A23.3:19 Cl. 12.16.2:
      // fy <= 400: 0.073 * fy * db
      // fy > 400: (0.13 * fy - 24) * db
      // Min 300 mm. If f'c < 20 MPa, increased by 1/3.
      let baseSplice = fy <= 400 ? 0.073 * fy * db : (0.13 * fy - 24) * db;
      if (fc < 20) {
        baseSplice *= 4 / 3;
        warnings.push(`Low compressive strength f'c < 20 MPa: compression lap splice length increased by 1/3 per CSA A23.3:19 Cl. 12.16.2.2.`);
      }
      if (isEnclosedBySpiralOrTies) {
        baseSplice *= 0.83;
      }
      finalRawLength = Math.max(baseSplice, 300);
    }
  }

  const requiredLengthMm = Math.ceil(finalRawLength);

  // Available anchorage verification
  let anchorageSatisfied = true;
  let demandCapacityRatio = 0;
  if (Number.isFinite(availableLengthMm) && availableLengthMm > 0) {
    demandCapacityRatio = requiredLengthMm / availableLengthMm;
    if (availableLengthMm < requiredLengthMm) {
      anchorageSatisfied = false;
      warnings.push(
        `Available anchorage length (${availableLengthMm} mm) is less than required development/splice length (${requiredLengthMm} mm). D/C = ${(demandCapacityRatio * 100).toFixed(0)}%. Standard hooks, mechanical anchors, or larger cover/confinement required.`,
      );
    }
  }

  // Cover and spacing code warnings
  if (cc < db) {
    warnings.push(
      `Clear cover (${cc} mm) is less than bar diameter db (${db} mm). Ensure placement and splitting resistance comply with detailing rules.`,
    );
  }
  if (sClear < db) {
    warnings.push(
      `Clear bar spacing (${sClear} mm) is less than bar diameter db (${db} mm). Risk of concrete consolidation voiding and splitting failure.`,
    );
  }

  const overallStatus = warnings.length === 0 ? "PASS" : "WARN";

  return {
    standard,
    calculationMode,
    method,
    overallStatus,
    requiredLengthMm,
    rawCalculatedLengthMm: finalRawLength,
    basicDevelopmentLengthMm,
    minimumLengthLimitMm: minimumLengthLimit,
    tensionDevelopmentLengthLdMm: Math.ceil(tensionLdGoverning),
    compressionDevelopmentLengthLdcMm: Math.ceil(compressionLdcGoverning),
    spliceMultiplier,
    effectiveSqrtFcMpa: effectiveSqrtFc,
    castingPositionFactor: castingFactor,
    coatingFactor,
    combinedCastingCoatingFactor: combinedCastingCoating,
    sizeFactor,
    gradeFactor,
    densityFactor,
    excessReinforcementFactorApplied: excessFactorApplied,
    coverOrSpacingParameterMm: coverOrSpacingMm,
    transverseReinforcementIndexKtrMm: Ktr,
    confinementTerm,
    compressionConfinementFactor,
    lengthDemandCapacityRatio: demandCapacityRatio,
    anchorageSatisfied,
    narrative,
    warnings,
  };
}
