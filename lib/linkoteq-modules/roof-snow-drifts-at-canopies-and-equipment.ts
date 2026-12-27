/**
 * CANONICAL ENGINEERING ENGINE — Roof Snow Drifts at Canopies and Equipment
 *
 * Standard: National Building Code of Canada 2005 (NBCC 2005), Part 4.1.6
 * Reference: NBCC 2005 User's Guide — Structural Commentaries (Part 4 of Division B),
 *            Commentary G (Snow Loads):
 *            - Paragraph 38 & Figure H-4: Snow Distributions and Snow Load Factors for
 *              Lower Levels of Adjacent Roofs (Canopies, Multi-Level Roofs, Equipment Steps)
 *            - Paragraph 41: Sliding Snow from Sloped Upper Roofs
 *            - Paragraph 42 & Figure H-6: Snow Distributions and Snow Load Factors for
 *              Areas Adjacent to Roof Obstructions (Parapets, RTUs, Penthouse Screens)
 *
 * Source Baseline: Halcrow Yolles / Yolles Partnership Inc. / Brendan McHale
 *                  `Linkoteq_Excels/Excell Spreadsheets/From Joseph/snow drifting at canopy.xls`
 *                  Sheets: 'Obstructions', 'Lower Levels of Adjacent Roofs', 'RTU', 'CONDENSER', 'Control Log'
 *
 * Units: Metric (m, m², kPa, kN/m³, deg).
 * Classification: BETA (Development Preview)
 */

export type DriftCalculationMode = "OBSTRUCTION" | "LOWER_LEVEL_CANOPY";

export type ImportanceCategory = "Low" | "Normal" | "High" | "Post-Disaster";

export interface RoofSnowDriftInput {
  mode: DriftCalculationMode;
  /** Importance category per Table 4.1.6.2 (defaults to "Normal") */
  importanceCategory?: ImportanceCategory;
  /** Importance factor at ULS (Normal=1.0, Low=0.8, High=1.15, Post-Disaster=1.25) */
  importanceFactorIs?: number;
  /** Ground snow load Ss in kPa (1-in-50 year ground snow load) */
  groundSnowLoadSsKpa: number;
  /** Associated rain load Sr in kPa (1-in-50 year rain load) */
  associatedRainLoadSrKpa: number;
  /** Snow unit weight / density gamma in kN/m³ (default 3.0 kN/m³) */
  snowDensityGammaKnM3?: number;
  /** Wind exposure factor Cw (default 1.0; 0.75 for exposed, 0.5 for windswept) */
  windExposureCw?: number;
  /** Roof slope alpha in degrees (default 0 deg) */
  roofSlopeAlphaDeg?: number;
  /** Whether the lower roof is slippery (reduces Cs cutoff from 30° to 15°) */
  isSlippery?: boolean;

  /**
   * Basic roof snow load factor Cb override.
   * If omitted, calculated automatically from characteristic roof length lc.
   */
  basicSnowLoadFactorCb?: number;

  // Mode: OBSTRUCTION parameters
  /** Height of obstruction above lower roof in m */
  obstructionHeightHM?: number;
  /** Characteristic width of obstruction transverse/parallel to wind in m */
  obstructionWidthBM?: number;
  /** Roof shorter dimension w in m (for characteristic length calculation) */
  roofShorterDimensionWM?: number;
  /** Roof longer dimension l in m (for characteristic length calculation) */
  roofLongerDimensionLM?: number;

  // Mode: LOWER_LEVEL_CANOPY parameters
  /** Elevation difference / step height between upper and lower roof in m */
  stepHeightHM?: number;
  /** Parapet height on upper roof in m (defaults to 0) */
  upperRoofParapetHeightHpM?: number;
  /** Upper roof shorter dimension w in m */
  upperRoofShorterDimensionWM?: number;
  /** Upper roof longer dimension l in m */
  upperRoofLongerDimensionLM?: number;
  /** Lower roof shorter dimension w in m */
  lowerRoofShorterDimensionWM?: number;
  /** Lower roof longer dimension l in m */
  lowerRoofLongerDimensionLM?: number;
  /** Upper roof slope alpha_u in degrees (for sliding snow check) */
  upperRoofSlopeAlphaDeg?: number;

  /** Specific distance x in m from obstruction/step to evaluate local snow load */
  evaluationDistanceXM?: number;

  /** Optional designation or label for calculation tracking */
  designation?: string;
}

export interface RoofSnowDriftOutput {
  mode: DriftCalculationMode;
  designation: string;
  importanceCategory: ImportanceCategory;
  importanceFactorIsUls: number;
  importanceFactorIsSls: number;
  groundSnowLoadSsKpa: number;
  associatedRainLoadSrKpa: number;
  snowDensityGammaKnM3: number;
  windExposureCw: number;
  roofSlopeAlphaDeg: number;
  slopeFactorCs: number;
  isSlippery: boolean;

  // Roof geometry & Cb
  characteristicLengthLcM: number;
  upperRoofCharacteristicLengthLcuM?: number;
  lowerRoofCharacteristicLengthLclM?: number;
  basicSnowLoadFactorCb: number;

  // Obstruction / step parameters
  heightHM: number;
  obstructionWidthBM?: number;
  upperRoofParapetHeightHpM?: number;

  // Drift supply & limits
  driftApplicable: boolean;
  driftApplicabilityReason: string;
  upperRoofSupplyFactorF?: number;
  rawSupplyFactorF?: number;

  // Accumulation factor Ca(0) & drift extent xd
  peakAccumulationFactorCa0: number;
  ca0CapacityLimit?: number;
  ca0SupplyLimit?: number;
  driftLengthXdM: number;
  xdCapacityLimitM?: number;
  xdSupplyLimitM?: number;

  // Clearance and shadow
  clearanceHeightHPrimeM: number;
  aerodynamicShadowTenHPrimeM: number;

  // Basic uniform load
  uniformSnowLoadUlsKpa: number;
  uniformSnowLoadSlsKpa: number;

  // Peak drift load at x = 0
  peakSnowLoadUlsKpa: number;
  peakSnowLoadSlsKpa: number;
  additionalSnowLoadAslKpa: number;

  // Load at specific evaluation distance x
  evaluationDistanceXM: number;
  accumulationFactorAtX: number;
  snowLoadAtXUlsKpa: number;
  snowLoadAtXSlsKpa: number;

  // Sliding snow check
  slidingSnowApplicable: boolean;
  slidingSnowNote: string;

  // Rain load cap note
  rainLoadSatisfiesCap: boolean;
  rainLoadCapKpa: number;

  // Warnings & engineering notes
  warnings: string[];
}

export const NBCC_2005_IMPORTANCE_FACTORS: Record<ImportanceCategory, { uls: number; sls: number }> = {
  Low: { uls: 0.8, sls: 0.9 },
  Normal: { uls: 1.0, sls: 0.9 },
  High: { uls: 1.15, sls: 0.9 },
  "Post-Disaster": { uls: 1.25, sls: 0.9 },
};

/**
 * Calculates characteristic roof length lc = 2w - w²/l
 * where w <= l are shorter and longer roof dimensions.
 */
export function calculateCharacteristicLength(w: number, l: number): number {
  if (w <= 0 || l <= 0 || !Number.isFinite(w) || !Number.isFinite(l)) {
    throw new Error(`Roof dimensions must be finite and strictly positive (received w=${w}, l=${l})`);
  }
  const shorter = Math.min(w, l);
  const longer = Math.max(w, l);
  return 2 * shorter - (shorter * shorter) / longer;
}

/**
 * Calculates basic roof snow load factor Cb per NBCC 2005 Clause 4.1.6.2.(2):
 * - For lc <= 70 m: Cb = 0.8
 * - For lc > 70 m: Cb = 1.0 - (30/lc)²  (or 1.3 - (140/lc)² if exposed Cw < 1.0)
 */
export function calculateBasicSnowLoadFactorCb(lc: number, cw: number = 1.0): number {
  if (lc <= 0 || !Number.isFinite(lc)) {
    throw new Error(`Characteristic length lc must be finite and positive (received lc=${lc})`);
  }
  if (lc <= 70.0) {
    return 0.8;
  }
  if (cw < 1.0) {
    const val = 1.3 - Math.pow(140.0 / lc, 2);
    return Math.max(0.8, val);
  }
  const val = 1.0 - Math.pow(30.0 / lc, 2);
  return Math.max(0.8, val);
}

/**
 * Calculates slope factor Cs per NBCC 2005 Clause 4.1.6.2.(3) / Commentary G:
 * - Unobstructed/non-slippery:
 *   alpha <= 30°: Cs = 1.0
 *   30° < alpha <= 70°: Cs = (70 - alpha) / 40
 *   alpha > 70°: Cs = 0.0
 * - Slippery:
 *   alpha <= 15°: Cs = 1.0
 *   15° < alpha <= 60°: Cs = (60 - alpha) / 45
 *   alpha > 60°: Cs = 0.0
 */
export function calculateSlopeFactorCs(alphaDeg: number, isSlippery: boolean = false): number {
  if (alphaDeg < 0 || alphaDeg > 90 || !Number.isFinite(alphaDeg)) {
    throw new Error(`Roof slope alpha must be between 0 and 90 degrees (received ${alphaDeg})`);
  }
  if (!isSlippery) {
    if (alphaDeg <= 30.0) return 1.0;
    if (alphaDeg >= 70.0) return 0.0;
    return (70.0 - alphaDeg) / 40.0;
  } else {
    if (alphaDeg <= 15.0) return 1.0;
    if (alphaDeg >= 60.0) return 0.0;
    return (60.0 - alphaDeg) / 45.0;
  }
}

/**
 * Evaluates local accumulation factor Ca(x) at distance x from obstruction/step.
 * Tapers linearly from Ca(0) at x=0 down to 1.0 at x=xd, and remains 1.0 for x >= xd.
 */
export function calculateAccumulationFactorAtDistance(ca0: number, xd: number, x: number): number {
  if (x < 0 || !Number.isFinite(x)) {
    throw new Error(`Evaluation distance x must be non-negative (received ${x})`);
  }
  if (xd <= 0 || x >= xd) {
    return 1.0;
  }
  return ca0 - (ca0 - 1.0) * (x / xd);
}

/**
 * Core calculation engine for Roof Snow Drifts at Canopies and Equipment.
 * Validates inputs, determines governing limits, and returns analytical outputs.
 */
export function calculateRoofSnowDrifts(input: RoofSnowDriftInput): RoofSnowDriftOutput {
  const warnings: string[] = [];

  // 1. Validate fundamental loads and material parameters
  const { groundSnowLoadSsKpa: ss, associatedRainLoadSrKpa: sr } = input;
  if (!Number.isFinite(ss) || ss <= 0) {
    throw new Error(`Ground snow load Ss must be strictly positive and finite (received ${ss} kPa)`);
  }
  if (!Number.isFinite(sr) || sr < 0) {
    throw new Error(`Associated rain load Sr must be non-negative and finite (received ${sr} kPa)`);
  }

  const gamma = input.snowDensityGammaKnM3 ?? 3.0;
  if (!Number.isFinite(gamma) || gamma <= 0) {
    throw new Error(`Snow density gamma must be strictly positive and finite (received ${gamma} kN/m³)`);
  }

  const cw = input.windExposureCw ?? 1.0;
  if (!Number.isFinite(cw) || cw <= 0) {
    throw new Error(`Wind exposure factor Cw must be strictly positive (received ${cw})`);
  }

  const alpha = input.roofSlopeAlphaDeg ?? 0.0;
  const isSlippery = Boolean(input.isSlippery);
  const cs = calculateSlopeFactorCs(alpha, isSlippery);

  const importanceCategory = input.importanceCategory ?? "Normal";
  const factors = NBCC_2005_IMPORTANCE_FACTORS[importanceCategory];
  const isUls = input.importanceFactorIs ?? factors.uls;
  const isSls = factors.sls;

  if (cw < 1.0 && (importanceCategory === "High" || importanceCategory === "Post-Disaster")) {
    warnings.push("Cw cannot be less than 1.0 for High or Post-Disaster importance buildings per NBCC 2005.");
  }

  const evalX = input.evaluationDistanceXM ?? 0.0;
  if (evalX < 0 || !Number.isFinite(evalX)) {
    throw new Error(`Evaluation distance x must be non-negative (received ${evalX} m)`);
  }

  const designation = input.designation ?? (input.mode === "OBSTRUCTION" ? "Roof Obstruction" : "Canopy / Lower Roof");

  // MODE A: OBSTRUCTION (Parapets, RTU screens, equipment)
  if (input.mode === "OBSTRUCTION") {
    const h = input.obstructionHeightHM;
    if (h === undefined || !Number.isFinite(h) || h <= 0) {
      throw new Error(`Obstruction height h must be strictly positive (received ${h} m)`);
    }

    const b = input.obstructionWidthBM ?? 1.0;
    if (!Number.isFinite(b) || b <= 0) {
      throw new Error(`Obstruction width b must be strictly positive (received ${b} m)`);
    }

    const w = input.roofShorterDimensionWM ?? 42.0;
    const l = input.roofLongerDimensionLM ?? 146.0;
    const lc = calculateCharacteristicLength(w, l);

    const cb = input.basicSnowLoadFactorCb ?? calculateBasicSnowLoadFactorCb(lc, cw);

    // Obstruction width threshold: b <= 3 Ss / gamma
    const thresholdWidth = (3.0 * ss) / gamma;
    const driftApplicable = b > thresholdWidth;
    let driftApplicabilityReason = "";

    let ca0 = 1.0;
    let xd = 0.0;
    let ca0CapacityLimit = 1.0;
    let ca0SupplyLimit = 1.0;

    if (!driftApplicable) {
      driftApplicabilityReason = `b = ${b.toFixed(2)} m <= 3.0·Ss/γ = ${thresholdWidth.toFixed(2)} m; obstruction is small and drift accumulation need not be considered per Commentary G Para 42.`;
      ca0 = 1.0;
      xd = 0.0;
    } else {
      driftApplicabilityReason = `b = ${b.toFixed(2)} m > 3.0·Ss/γ = ${thresholdWidth.toFixed(2)} m; drift accumulation must be considered.`;

      // Ca(0) = 0.67 * gamma * h / (Cb * Ss)
      const rawCa0 = (0.67 * gamma * h) / (cb * ss);
      const lowerLimit = 1.0;
      const upperLimit = 2.0 / cb;
      ca0 = Math.min(upperLimit, Math.max(lowerLimit, rawCa0));
      ca0CapacityLimit = rawCa0;
      ca0SupplyLimit = upperLimit;

      // xd = 2h bounded between 3 m and 9 m
      const rawXd = 2.0 * h;
      xd = Math.min(9.0, Math.max(3.0, rawXd));
    }

    // Upper clearance h' = h - Cb * Cw * Ss / gamma
    const hPrime = Math.max(0, h - (cb * cw * ss) / gamma);
    const tenHPrime = 10.0 * hPrime;

    // Uniform load
    const uniformSnowLoadUlsKpa = isUls * (ss * (cb * cw * cs * 1.0) + sr);
    const uniformSnowLoadSlsKpa = isSls * (ss * (cb * cw * cs * 1.0) + sr);

    // Peak load at x = 0
    const peakSnowLoadUlsKpa = isUls * (ss * (cb * cw * cs * ca0) + sr);
    const peakSnowLoadSlsKpa = isSls * (ss * (cb * cw * cs * ca0) + sr);
    const additionalSnowLoadAslKpa = peakSnowLoadUlsKpa - uniformSnowLoadUlsKpa;

    // Evaluated at x
    const caAtX = calculateAccumulationFactorAtDistance(ca0, xd, evalX);
    const snowLoadAtXUlsKpa = isUls * (ss * (cb * cw * cs * caAtX) + sr);
    const snowLoadAtXSlsKpa = isSls * (ss * (cb * cw * cs * caAtX) + sr);

    // Rain load cap check: Sr <= Ss(Cb Cw Cs Ca)
    const rainLoadCapKpa = ss * (cb * cw * cs * caAtX);
    const rainLoadSatisfiesCap = sr <= rainLoadCapKpa + 1e-6;
    if (!rainLoadSatisfiesCap) {
      warnings.push(`Specified rain load Sr (${sr} kPa) exceeds basic snow load Ss(Cb·Cw·Cs·Ca) = ${rainLoadCapKpa.toFixed(3)} kPa.`);
    }

    return {
      mode: "OBSTRUCTION",
      designation,
      importanceCategory,
      importanceFactorIsUls: isUls,
      importanceFactorIsSls: isSls,
      groundSnowLoadSsKpa: ss,
      associatedRainLoadSrKpa: sr,
      snowDensityGammaKnM3: gamma,
      windExposureCw: cw,
      roofSlopeAlphaDeg: alpha,
      slopeFactorCs: cs,
      isSlippery,
      characteristicLengthLcM: lc,
      basicSnowLoadFactorCb: cb,
      heightHM: h,
      obstructionWidthBM: b,
      driftApplicable,
      driftApplicabilityReason,
      peakAccumulationFactorCa0: ca0,
      ca0CapacityLimit,
      ca0SupplyLimit,
      driftLengthXdM: xd,
      clearanceHeightHPrimeM: hPrime,
      aerodynamicShadowTenHPrimeM: tenHPrime,
      uniformSnowLoadUlsKpa,
      uniformSnowLoadSlsKpa,
      peakSnowLoadUlsKpa,
      peakSnowLoadSlsKpa,
      additionalSnowLoadAslKpa,
      evaluationDistanceXM: evalX,
      accumulationFactorAtX: caAtX,
      snowLoadAtXUlsKpa,
      snowLoadAtXSlsKpa,
      slidingSnowApplicable: false,
      slidingSnowNote: "Sliding snow not applicable to isolated roof obstructions.",
      rainLoadSatisfiesCap,
      rainLoadCapKpa,
      warnings,
    };
  }

  // MODE B: LOWER_LEVEL_CANOPY (Lower adjacent roofs, canopies, RTU/condenser steps)
  const h = input.stepHeightHM;
  if (h === undefined || !Number.isFinite(h) || h <= 0) {
    throw new Error(`Step height h must be strictly positive (received ${h} m)`);
  }

  const hp = input.upperRoofParapetHeightHpM ?? 0.0;
  if (!Number.isFinite(hp) || hp < 0) {
    throw new Error(`Upper roof parapet height hp must be non-negative (received ${hp} m)`);
  }

  const wu = input.upperRoofShorterDimensionWM ?? 40.0;
  const lu = input.upperRoofLongerDimensionLM ?? 128.0;
  const lcu = calculateCharacteristicLength(wu, lu);

  const wl = input.lowerRoofShorterDimensionWM ?? 2.4;
  const ll = input.lowerRoofLongerDimensionLM ?? 5.0;
  const lcl = calculateCharacteristicLength(wl, ll);

  const cb = input.basicSnowLoadFactorCb ?? calculateBasicSnowLoadFactorCb(lcl, cw);

  // Applicability check: if alpha > 5° or h <= 0.8 Ss / gamma
  const stepThreshold = (0.8 * ss) / gamma;
  const driftApplicable = !(alpha > 5.0 || h <= stepThreshold);
  let driftApplicabilityReason = "";

  if (!driftApplicable) {
    if (alpha > 5.0) {
      driftApplicabilityReason = `Lower roof slope alpha = ${alpha}° > 5°; drift accumulation need not be considered per Commentary G Para 38.`;
    } else {
      driftApplicabilityReason = `Step height h = ${h.toFixed(2)} m <= 0.8·Ss/γ = ${stepThreshold.toFixed(2)} m; step is shallow and drift accumulation need not be considered per Commentary G Para 38.`;
    }
  } else {
    driftApplicabilityReason = `Step height h = ${h.toFixed(2)} m > 0.8·Ss/γ = ${stepThreshold.toFixed(2)} m and slope alpha <= 5°; multi-level drift analysis applies.`;
  }

  // Supply factor F from upper roof:
  // F = 0.35 * sqrt( gamma * lcu / Ss - 6 * (gamma * hp / Ss)^2 ) + Cb
  const parapetTerm = 6.0 * Math.pow((gamma * hp) / ss, 2);
  const lengthTerm = (gamma * lcu) / ss;
  const radicand = lengthTerm - parapetTerm;

  let rawF = cb;
  if (radicand > 0) {
    rawF = 0.35 * Math.sqrt(radicand) + cb;
  }
  const f = Math.min(5.0, Math.max(2.0, rawF));

  if (lcu > 70.0) {
    warnings.push("Upper roof is large (lcu > 70 m); Commentary G recommends wind tunnel model testing to confirm limiting drift length.");
  }
  if (rawF > 5.0) {
    warnings.push(`Calculated upper roof accumulation factor F (${rawF.toFixed(2)}) capped at 5.0 per NBCC 2005 Commentary G.`);
  }

  // Peak accumulation Ca(0) is lesser of capacity limit (gamma*h / Cb*Ss) and supply limit (F / Cb)
  const caCap = (gamma * h) / (cb * ss);
  const caSup = f / cb;
  const ca0 = driftApplicable ? Math.min(caCap, caSup) : 1.0;

  // Drift length xd is lesser of:
  // xd1 = 5 * (h - Cb * Ss / gamma)
  // xd2 = 5 * (Ss / gamma) * (F - Cb)
  const xd1 = 5.0 * (h - (cb * ss) / gamma);
  const xd2 = 5.0 * (ss / gamma) * (f - cb);
  const xd = driftApplicable ? Math.max(0, Math.min(xd1, xd2)) : 0.0;

  // Clearance height h' = h - (Cb * Cw * Ss / gamma)
  const hPrime = Math.max(0, h - (cb * cw * ss) / gamma);
  const tenHPrime = 10.0 * hPrime;

  // Uniform basic load
  const uniformSnowLoadUlsKpa = isUls * (ss * (cb * cw * cs * 1.0) + sr);
  const uniformSnowLoadSlsKpa = isSls * (ss * (cb * cw * cs * 1.0) + sr);

  // Peak drift load at x = 0
  const peakSnowLoadUlsKpa = isUls * (ss * (cb * cw * cs * ca0) + sr);
  const peakSnowLoadSlsKpa = isSls * (ss * (cb * cw * cs * ca0) + sr);
  const additionalSnowLoadAslKpa = peakSnowLoadUlsKpa - uniformSnowLoadUlsKpa;

  // Evaluated at distance x
  const caAtX = calculateAccumulationFactorAtDistance(ca0, xd, evalX);
  const snowLoadAtXUlsKpa = isUls * (ss * (cb * cw * cs * caAtX) + sr);
  const snowLoadAtXSlsKpa = isSls * (ss * (cb * cw * cs * caAtX) + sr);

  // Sliding snow check per Commentary G Paragraph 41
  const upperSlope = input.upperRoofSlopeAlphaDeg ?? 0.0;
  const slidingSnowApplicable = upperSlope > 0;
  let slidingSnowNote = "Upper roof is flat (slope = 0°); no sliding snow surcharge.";
  if (slidingSnowApplicable) {
    slidingSnowNote = `Upper roof slopes toward lower roof (${upperSlope}°); add 50% of the Case 1 snow load from the sloped upper roof portion per Commentary G Paragraph 41.`;
  }

  // Rain load cap check
  const rainLoadCapKpa = ss * (cb * cw * cs * caAtX);
  const rainLoadSatisfiesCap = sr <= rainLoadCapKpa + 1e-6;
  if (!rainLoadSatisfiesCap) {
    warnings.push(`Specified rain load Sr (${sr} kPa) exceeds basic snow load Ss(Cb·Cw·Cs·Ca) = ${rainLoadCapKpa.toFixed(3)} kPa.`);
  }

  return {
    mode: "LOWER_LEVEL_CANOPY",
    designation,
    importanceCategory,
    importanceFactorIsUls: isUls,
    importanceFactorIsSls: isSls,
    groundSnowLoadSsKpa: ss,
    associatedRainLoadSrKpa: sr,
    snowDensityGammaKnM3: gamma,
    windExposureCw: cw,
    roofSlopeAlphaDeg: alpha,
    slopeFactorCs: cs,
    isSlippery,
    characteristicLengthLcM: lcl,
    upperRoofCharacteristicLengthLcuM: lcu,
    lowerRoofCharacteristicLengthLclM: lcl,
    basicSnowLoadFactorCb: cb,
    heightHM: h,
    upperRoofParapetHeightHpM: hp,
    driftApplicable,
    driftApplicabilityReason,
    upperRoofSupplyFactorF: f,
    rawSupplyFactorF: rawF,
    peakAccumulationFactorCa0: ca0,
    ca0CapacityLimit: caCap,
    ca0SupplyLimit: caSup,
    driftLengthXdM: xd,
    xdCapacityLimitM: xd1,
    xdSupplyLimitM: xd2,
    clearanceHeightHPrimeM: hPrime,
    aerodynamicShadowTenHPrimeM: tenHPrime,
    uniformSnowLoadUlsKpa,
    uniformSnowLoadSlsKpa,
    peakSnowLoadUlsKpa,
    peakSnowLoadSlsKpa,
    additionalSnowLoadAslKpa,
    evaluationDistanceXM: evalX,
    accumulationFactorAtX: caAtX,
    snowLoadAtXUlsKpa,
    snowLoadAtXSlsKpa,
    slidingSnowApplicable,
    slidingSnowNote,
    rainLoadSatisfiesCap,
    rainLoadCapKpa,
    warnings,
  };
}

/**
 * Standard verification benchmarks from Halcrow Yolles workbook
 * `snow drifting at canopy.xls`.
 */
export interface RoofSnowDriftBenchmark {
  benchmarkId: string;
  sheetName: string;
  project: string;
  description: string;
  input: RoofSnowDriftInput;
  expected: {
    characteristicLengthLcM: number;
    upperRoofCharacteristicLengthLcuM?: number;
    basicSnowLoadFactorCb: number;
    peakAccumulationFactorCa0: number;
    driftLengthXdM: number;
    clearanceHeightHPrimeM: number;
    aerodynamicShadowTenHPrimeM: number;
    uniformSnowLoadUlsKpa: number;
    uniformSnowLoadSlsKpa: number;
    peakSnowLoadUlsKpa: number;
    peakSnowLoadSlsKpa: number;
    additionalSnowLoadAslKpa: number;
    evaluatedCaAtX?: number;
    evaluatedUlsAtX?: number;
    evaluatedSlsAtX?: number;
  };
}

export const ROOF_SNOW_DRIFT_BENCHMARKS: readonly RoofSnowDriftBenchmark[] = [
  {
    benchmarkId: "BM1",
    sheetName: "Obstructions",
    project: "RBC Data Center Office",
    description: "2.9m Parapet obstruction on large roof (w=42m, l=146m, h=0.86m, b=1.65m)",
    input: {
      mode: "OBSTRUCTION",
      designation: "BM1 — RBC Data Center Parapet",
      importanceCategory: "Normal",
      groundSnowLoadSsKpa: 0.9,
      associatedRainLoadSrKpa: 0.4,
      snowDensityGammaKnM3: 3.0,
      windExposureCw: 1.0,
      roofSlopeAlphaDeg: 0.0,
      obstructionHeightHM: 0.86,
      obstructionWidthBM: 1.65,
      roofShorterDimensionWM: 42.0,
      roofLongerDimensionLM: 146.0,
      evaluationDistanceXM: 1.2,
    },
    expected: {
      characteristicLengthLcM: 71.91780821917808,
      basicSnowLoadFactorCb: 0.8259918367346939,
      peakAccumulationFactorCa0: 2.3252852888467217,
      driftLengthXdM: 3.0,
      clearanceHeightHPrimeM: 0.6122024489795919,
      aerodynamicShadowTenHPrimeM: 6.122024489795919,
      uniformSnowLoadUlsKpa: 1.1433926530612246,
      uniformSnowLoadSlsKpa: 1.0290533877551022,
      peakSnowLoadUlsKpa: 2.1286,
      peakSnowLoadSlsKpa: 1.91574,
      additionalSnowLoadAslKpa: 0.9852073469387754,
      evaluatedCaAtX: 1.795171173308033,
      evaluatedUlsAtX: 1.7345170612244898,
      evaluatedSlsAtX: 1.5610653551020408,
    },
  },
  {
    benchmarkId: "BM2",
    sheetName: "Lower Levels of Adjacent Roofs",
    project: "CANADA POST",
    description: "Multi-level roof step from upper roof to canopy (h=2.9m, Cb=0.86, upper 40x128m, canopy 2.4x5m)",
    input: {
      mode: "LOWER_LEVEL_CANOPY",
      designation: "BM2 — Canada Post Upper Roof to Canopy",
      importanceCategory: "Normal",
      groundSnowLoadSsKpa: 0.9,
      associatedRainLoadSrKpa: 0.4,
      snowDensityGammaKnM3: 3.0,
      windExposureCw: 1.0,
      roofSlopeAlphaDeg: 0.0,
      stepHeightHM: 2.9,
      upperRoofParapetHeightHpM: 0.0,
      upperRoofShorterDimensionWM: 40.0,
      upperRoofLongerDimensionLM: 128.0,
      lowerRoofShorterDimensionWM: 2.4,
      lowerRoofLongerDimensionLM: 5.0,
      basicSnowLoadFactorCb: 0.86,
      evaluationDistanceXM: 0.5,
    },
    expected: {
      characteristicLengthLcM: 3.6479999999999997,
      upperRoofCharacteristicLengthLcuM: 67.5,
      basicSnowLoadFactorCb: 0.86,
      peakAccumulationFactorCa0: 5.813953488372093,
      driftLengthXdM: 6.209999999999999,
      clearanceHeightHPrimeM: 2.642,
      aerodynamicShadowTenHPrimeM: 26.419999999999998,
      uniformSnowLoadUlsKpa: 1.174,
      uniformSnowLoadSlsKpa: 1.0566,
      peakSnowLoadUlsKpa: 4.9,
      peakSnowLoadSlsKpa: 4.41,
      additionalSnowLoadAslKpa: 3.7260000000000004,
      evaluatedCaAtX: 5.426356589147287,
      evaluatedUlsAtX: 4.6000000000000005,
      evaluatedSlsAtX: 4.140000000000001,
    },
  },
  {
    benchmarkId: "BM3",
    sheetName: "RTU",
    project: "CANADA POST",
    description: "Rooftop Unit step on lower roof (h=1.9m, Cb=0.86, RTU 2.4x3.4m, lower roof 42x128m)",
    input: {
      mode: "LOWER_LEVEL_CANOPY",
      designation: "BM3 — Canada Post Rooftop Unit (RTU)",
      importanceCategory: "Normal",
      groundSnowLoadSsKpa: 0.9,
      associatedRainLoadSrKpa: 0.4,
      snowDensityGammaKnM3: 3.0,
      windExposureCw: 1.0,
      roofSlopeAlphaDeg: 0.0,
      stepHeightHM: 1.9,
      upperRoofParapetHeightHpM: 0.0,
      upperRoofShorterDimensionWM: 2.4,
      upperRoofLongerDimensionLM: 3.4,
      lowerRoofShorterDimensionWM: 42.0,
      lowerRoofLongerDimensionLM: 128.0,
      basicSnowLoadFactorCb: 0.86,
      evaluationDistanceXM: 0.5,
    },
    expected: {
      characteristicLengthLcM: 70.21875,
      upperRoofCharacteristicLengthLcuM: 3.105882352941176,
      basicSnowLoadFactorCb: 0.86,
      peakAccumulationFactorCa0: 2.3255813953488373,
      driftLengthXdM: 1.7100000000000002,
      clearanceHeightHPrimeM: 1.642,
      aerodynamicShadowTenHPrimeM: 16.419999999999998,
      uniformSnowLoadUlsKpa: 1.174,
      uniformSnowLoadSlsKpa: 1.0566,
      peakSnowLoadUlsKpa: 2.2,
      peakSnowLoadSlsKpa: 1.9800000000000002,
      additionalSnowLoadAslKpa: 1.0260000000000002,
      evaluatedCaAtX: 1.9379844961240311,
      evaluatedUlsAtX: 1.9000000000000004,
      evaluatedSlsAtX: 1.7100000000000004,
    },
  },
  {
    benchmarkId: "BM4",
    sheetName: "CONDENSER",
    project: "CANADA POST",
    description: "Condenser unit step on lower roof (h=0.86m, Cb=0.86, unit 1.7x1.25m, lower roof 42x128m)",
    input: {
      mode: "LOWER_LEVEL_CANOPY",
      designation: "BM4 — Canada Post Condenser Unit",
      importanceCategory: "Normal",
      groundSnowLoadSsKpa: 0.9,
      associatedRainLoadSrKpa: 0.4,
      snowDensityGammaKnM3: 3.0,
      windExposureCw: 1.0,
      roofSlopeAlphaDeg: 0.0,
      stepHeightHM: 0.86,
      upperRoofParapetHeightHpM: 0.0,
      upperRoofShorterDimensionWM: 1.7,
      upperRoofLongerDimensionLM: 1.25,
      lowerRoofShorterDimensionWM: 42.0,
      lowerRoofLongerDimensionLM: 128.0,
      basicSnowLoadFactorCb: 0.86,
      evaluationDistanceXM: 0.5,
    },
    expected: {
      characteristicLengthLcM: 70.21875,
      upperRoofCharacteristicLengthLcuM: 1.088,
      basicSnowLoadFactorCb: 0.86,
      peakAccumulationFactorCa0: 2.3255813953488373,
      driftLengthXdM: 1.7100000000000002,
      clearanceHeightHPrimeM: 0.602,
      aerodynamicShadowTenHPrimeM: 6.02,
      uniformSnowLoadUlsKpa: 1.174,
      uniformSnowLoadSlsKpa: 1.0566,
      peakSnowLoadUlsKpa: 2.2,
      peakSnowLoadSlsKpa: 1.9800000000000002,
      additionalSnowLoadAslKpa: 1.0260000000000002,
      evaluatedCaAtX: 1.9379844961240311,
      evaluatedUlsAtX: 1.9000000000000004,
      evaluatedSlsAtX: 1.7100000000000004,
    },
  },
];
