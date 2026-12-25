/**
 * NBCC 2005 Basic Snow and Drift Loads Engineering Calculation Engine
 *
 * Governing Standards:
 * - National Building Code of Canada 2005 (NBCC 2005), Part 4: Structural Design,
 *   Subsection 4.1.6: Snow and Rain Loads (Articles 4.1.6.1, 4.1.6.2).
 * - User's Guide — NBC 2005 Structural Commentaries (Part 4),
 *   Commentary G: Snow Loads (paragraphs 38, 42; Figures G-5, G-8).
 *
 * Source Parity:
 * - Private workbook "Brendan/Snow Loads.xlsx" (Sheets: "Drifting", "Obstructions", "Basic Snow Load").
 *
 * Features & Verification:
 * 1. Basic uniform roof snow load S = Is * [Ss * (Cb * Cw * Cs * Ca) + Sr].
 * 2. Importance factor Is for ULS (Low: 0.8, Normal: 1.0, High: 1.15, Post-Disaster: 1.25)
 *    and SLS (0.90 for all categories).
 * 3. Characteristic roof length lc = 2*min(w, l) - min(w, l)^2 / max(w, l) and basic snow factor Cb
 *    with size transition for lc > 70 m.
 * 4. Multi-level roof drift accumulation (Commentary G.38 & Figure G-5) on lower roof:
 *    drift source factor F, maximum accumulation Ca(0)max, step capacity limit Ca(0)full,
 *    peak load S(0), drift length xd, and transition distance 2*xd.
 * 5. Roof obstruction drift accumulation (Commentary G.42 & Figure G-8) for rooftop units,
 *    canopies and penthouses: Ca(0)min, Ca(0)max, peak S(0), and drift length xd = 2*h.
 * 6. Parapet reduction effects hp on drift formation.
 * 7. Slope reduction factor Cs for standard (non-slippery) and slippery roof surfaces.
 */

export type NbccImportanceCategory = "Low" | "Normal" | "High" | "Post-Disaster";
export type NbccLimitState = "ULS" | "SLS";
export type NbccRoofSurfaceType = "Standard" | "Slippery";
export type NbccAnalysisMode = "MultiLevelDrift" | "ObstructionDrift" | "UniformOnly";

export interface NbccSnowInput {
  analysisMode: NbccAnalysisMode;
  importanceCategory: NbccImportanceCategory;
  limitState?: NbccLimitState; // Default ULS
  groundSnowSsKpa: number; // Ss (kPa)
  associatedRainSrKpa: number; // Sr (kPa)
  snowDensityGammaKnM3?: number; // gamma_s (kN/m^3, default 3.0 or formula)

  // Wind exposure & slope
  windExposureFactorCw?: number; // Cw (default 1.0)
  roofSurface?: NbccRoofSurfaceType; // Default Standard
  roofSlopeAlphaDeg?: number; // alpha (degrees, default 0)

  // Multi-level roof geometry (for MultiLevelDrift mode)
  upperRoofLengthLM: number; // L: length of high roof parallel to wind (m)
  stepWidthWM: number; // w: width of step / lower roof (m)
  stepHeightHM: number; // h: difference in elevation between roofs (m)
  lowerRoofLengthDM: number; // d: dimension of lower roof perpendicular to step (m)
  parapetHeightHpM?: number; // hp: parapet height on lower roof (m, default 0)

  // Obstruction geometry (for ObstructionDrift mode)
  obstructionHeightHM?: number; // h (m)
  obstructionWidthBM?: number; // b (m)
  obstructionRoofWidthWM?: number; // w (m)
  obstructionRoofLengthLM?: number; // L (m)
}

export interface NbccDriftDistributionPoint {
  distanceXM: number; // Distance from step or obstruction (m)
  snowLoadKpa: number; // Specified snow load at distance x (kPa)
  accumulationFactorCa: number; // Shape / accumulation factor Ca at distance x
}

export interface NbccSnowOutput {
  status: "PASS" | "REVIEW" | "FAIL";
  summaryText: string;
  governingPeakLoadKpa: number;
  governingUniformLoadKpa: number;
  importanceFactorIs: number;
  groundSnowSsKpa: number;
  associatedRainSrKpa: number;
  snowDensityGammaKnM3: number;
  windExposureCw: number;
  slopeFactorCs: number;

  // Basic uniform load parameters
  basicRoof: {
    characteristicLengthM: number;
    basicSnowFactorCb: number;
    uniformSnowLoadKpa: number;
  };

  // Multi-level drift results (when mode === "MultiLevelDrift")
  multiLevel?: {
    upperRoofCharacteristicLengthM: number;
    lowerRoofCharacteristicLengthM: number;
    upperBasicFactorCbh: number;
    lowerBasicFactorCbl: number;
    driftPotentialFactorF: number;
    ca0Max: number;
    ca0Full: number;
    governingCa0: number;
    peakDriftLoadKpa: number;
    xdMaxM: number;
    xdFullM: number;
    driftLengthXdM: number;
    transitionLength2XdM: number;
    driftForceKnPerM: number; // Area under drift triangle (kN/m)
    profilePoints: NbccDriftDistributionPoint[];
  };

  // Obstruction drift results (when mode === "ObstructionDrift")
  obstruction?: {
    characteristicLengthM: number;
    basicSnowFactorCb: number;
    ca0Min: number;
    ca0Calc: number;
    ca0Max: number;
    governingCa0: number;
    peakDriftLoadKpa: number;
    driftLengthXdM: number;
    transitionLength4HM: number;
    driftForceKnPerM: number;
    profilePoints: NbccDriftDistributionPoint[];
  };

  warnings: string[];
}

/**
 * Computes the NBCC 2005 Table 4.1.6.2.-A importance factor Is.
 */
export function getNbccImportanceFactor(
  category: NbccImportanceCategory,
  limitState: NbccLimitState = "ULS",
): number {
  if (limitState === "SLS") {
    return 0.9;
  }
  switch (category) {
    case "Low":
      return 0.8;
    case "Normal":
      return 1.0;
    case "High":
      return 1.15;
    case "Post-Disaster":
      return 1.25;
    default:
      return 1.0;
  }
}

/**
 * Computes characteristic length lc = 2*min(w, l) - min(w, l)^2 / max(w, l) per NBCC 2005.
 */
export function computeCharacteristicLength(dim1M: number, dim2M: number): number {
  const w = Math.min(dim1M, dim2M);
  const l = Math.max(dim1M, dim2M);
  if (l <= 0) return 0;
  return 2 * w - (w * w) / l;
}

/**
 * Computes basic snow load factor Cb per NBCC 2005 Article 4.1.6.2.(2).
 * For lc <= 70 m, Cb = 0.8.
 * For 70 m < lc <= 200 m:
 *   Cb = 1 - (30/lc)^2 (for Cw = 1.0)
 *   Cb = 1.3 - (140/lc)^2 (for Cw < 1.0, exposed)
 */
export function computeBasicSnowFactor(lcM: number, cw: number = 1.0): number {
  if (lcM <= 70) {
    return 0.8;
  }
  if (cw < 1.0) {
    const val = 1.3 - Math.pow(140 / lcM, 2);
    return Math.max(0.8, Math.min(1.3, val));
  }
  const val = 1.0 - Math.pow(30 / lcM, 2);
  return Math.max(0.8, Math.min(1.0, val));
}

/**
 * Computes slope factor Cs per NBCC 2005 Article 4.1.6.2.(4) & (5).
 */
export function computeSlopeFactor(alphaDeg: number, surface: NbccRoofSurfaceType = "Standard"): number {
  const alpha = Math.max(0, alphaDeg);
  if (surface === "Slippery") {
    if (alpha <= 15) return 1.0;
    if (alpha >= 60) return 0.0;
    return (60 - alpha) / 45;
  }
  // Standard roof
  if (alpha <= 30) return 1.0;
  if (alpha >= 70) return 0.0;
  return (70 - alpha) / 40;
}

/**
 * Computes specific weight of snow gamma_s (kN/m^3) per Commentary G.
 * Default is 3.0, or gamma_s = 0.43 * Ss + 2.2 <= 4.0 kN/m^3.
 */
export function computeSnowSpecificWeight(ssKpa: number, customGamma?: number): number {
  if (customGamma !== undefined && customGamma > 0) {
    return customGamma;
  }
  // Commentary G default formulation
  const calculated = 0.43 * ssKpa + 2.2;
  return Math.min(4.0, Math.max(2.0, calculated));
}

/**
 * Pure TypeScript engineering engine for NBCC 2005 Snow and Drift loads.
 */
export function calculateNbccSnowLoads(input: NbccSnowInput): NbccSnowOutput {
  const warnings: string[] = [];

  // Input validation guards
  if (input.groundSnowSsKpa < 0 || !Number.isFinite(input.groundSnowSsKpa)) {
    throw new Error("Ground snow load Ss must be a non-negative finite number.");
  }
  if (input.associatedRainSrKpa < 0 || !Number.isFinite(input.associatedRainSrKpa)) {
    throw new Error("Associated rain load Sr must be a non-negative finite number.");
  }

  const limitState: NbccLimitState = input.limitState ?? "ULS";
  const importanceIs = getNbccImportanceFactor(input.importanceCategory, limitState);
  const cw = Math.max(0.5, Math.min(1.0, input.windExposureFactorCw ?? 1.0));
  const roofSurface: NbccRoofSurfaceType = input.roofSurface ?? "Standard";
  const alphaDeg = Math.max(0, input.roofSlopeAlphaDeg ?? 0);
  const cs = computeSlopeFactor(alphaDeg, roofSurface);
  const gammaS = input.snowDensityGammaKnM3 !== undefined && input.snowDensityGammaKnM3 > 0
    ? input.snowDensityGammaKnM3
    : 3.0; // Default Brendan workbook value 3.0 kN/m^3

  const mode = input.analysisMode;

  // 1. Basic Roof Calculations
  let refDim1 = input.upperRoofLengthLM;
  let refDim2 = input.stepWidthWM;
  if (mode === "ObstructionDrift") {
    refDim1 = input.obstructionRoofLengthLM ?? 50;
    refDim2 = input.obstructionRoofWidthWM ?? 20;
  }
  const lcBasic = computeCharacteristicLength(refDim1, refDim2);
  const cbBasic = computeBasicSnowFactor(lcBasic, cw);
  const uniformLoadS = importanceIs * (input.groundSnowSsKpa * (cbBasic * cw * cs * 1.0) + input.associatedRainSrKpa);

  let multiLevelResult: NbccSnowOutput["multiLevel"] | undefined = undefined;
  let obstructionResult: NbccSnowOutput["obstruction"] | undefined = undefined;
  let governingPeakLoad = uniformLoadS;

  if (mode === "MultiLevelDrift") {
    const L = input.upperRoofLengthLM;
    const w = input.stepWidthWM;
    const h = input.stepHeightHM;
    const d = input.lowerRoofLengthDM;
    const hp = Math.max(0, input.parapetHeightHpM ?? 0);

    if (L <= 0 || w <= 0 || h <= 0 || d <= 0) {
      throw new Error("Multi-level roof dimensions (L, w, h, d) must be positive non-zero numbers.");
    }

    const lch = computeCharacteristicLength(L, w);
    const lcl = computeCharacteristicLength(w, d);
    const cbh = computeBasicSnowFactor(lch, cw);
    const cbl = computeBasicSnowFactor(lcl, cw);

    // Drift potential factor F per Commentary G.38
    // F = max( 0.35 * sqrt( max(0, gamma_s * lch / Ss - 6 * (gamma_s * hp / Ss)^2 ) ) + Cbh, 2.0 )
    let innerTerm = 0;
    if (input.groundSnowSsKpa > 0) {
      const sourceTerm = (gammaS * lch) / input.groundSnowSsKpa;
      const parapetTerm = 6 * Math.pow((gammaS * hp) / input.groundSnowSsKpa, 2);
      innerTerm = Math.max(0, sourceTerm - parapetTerm);
    }
    const F = Math.max(0.35 * Math.sqrt(innerTerm) + cbh, 2.0);

    // Maximum Ca(0) based on source snow: Ca(0)max = F / Cbh
    const ca0Max = F / cbh;

    // Capacity limit Ca(0)full based on step height h: Ca(0)full = (gamma_s * h) / (Cbh * Ss)
    const ssSafe = Math.max(0.01, input.groundSnowSsKpa);
    const ca0Full = (gammaS * h) / (cbh * ssSafe);

    // Governing peak Ca(0)
    const governingCa0 = Math.min(ca0Max, ca0Full);

    // Peak drift load S(0)
    const peakDriftLoad = importanceIs * (input.groundSnowSsKpa * (cbh * cw * cs * governingCa0) + input.associatedRainSrKpa);

    // Drift extent:
    // xdMax = 5 * (Ss / gamma_s) * (F - Cbh)
    // xdFull = 5 * (h - Cbh * Ss / gamma_s)
    const xdMax = 5 * (input.groundSnowSsKpa / gammaS) * (F - cbh);
    const xdFull = 5 * (h - (cbh * input.groundSnowSsKpa) / gammaS);
    const driftLengthXd = Math.max(0.1, Math.min(xdMax, xdFull));
    const transitionLength2Xd = 2 * driftLengthXd;

    // Drift triangular surcharge force W_drift = 0.5 * (S(0) - S) * xd
    const driftForce = 0.5 * Math.max(0, peakDriftLoad - uniformLoadS) * driftLengthXd;

    // Discretized profile points along lower roof
    const profilePoints: NbccDriftDistributionPoint[] = [];
    const numPoints = 11;
    const maxDist = Math.max(transitionLength2Xd, Math.min(d, driftLengthXd * 2.5));
    for (let i = 0; i <= numPoints; i++) {
      const x = (i / numPoints) * maxDist;
      let load = uniformLoadS;
      let caVal = 1.0;
      if (x <= driftLengthXd) {
        const factor = 1 - x / driftLengthXd;
        load = uniformLoadS + (peakDriftLoad - uniformLoadS) * factor;
        caVal = 1.0 + (governingCa0 - 1.0) * factor;
      }
      profilePoints.push({
        distanceXM: Number(x.toFixed(2)),
        snowLoadKpa: Number(load.toFixed(3)),
        accumulationFactorCa: Number(caVal.toFixed(2)),
      });
    }

    multiLevelResult = {
      upperRoofCharacteristicLengthM: Number(lch.toFixed(3)),
      lowerRoofCharacteristicLengthM: Number(lcl.toFixed(3)),
      upperBasicFactorCbh: Number(cbh.toFixed(3)),
      lowerBasicFactorCbl: Number(cbl.toFixed(3)),
      driftPotentialFactorF: Number(F.toFixed(3)),
      ca0Max: Number(ca0Max.toFixed(3)),
      ca0Full: Number(ca0Full.toFixed(3)),
      governingCa0: Number(governingCa0.toFixed(3)),
      peakDriftLoadKpa: Number(peakDriftLoad.toFixed(3)),
      xdMaxM: Number(xdMax.toFixed(3)),
      xdFullM: Number(xdFull.toFixed(3)),
      driftLengthXdM: Number(driftLengthXd.toFixed(3)),
      transitionLength2XdM: Number(transitionLength2Xd.toFixed(3)),
      driftForceKnPerM: Number(driftForce.toFixed(2)),
      profilePoints,
    };

    governingPeakLoad = peakDriftLoad;

    if (h < 0.5) {
      warnings.push("Step height h is very shallow (< 0.5 m); verify if step constitutes an effective snow catch.");
    }
    if (driftLengthXd > d) {
      warnings.push(
        `Calculated drift length (${driftLengthXd.toFixed(1)} m) exceeds lower roof dimension d (${d.toFixed(1)} m); drift extends beyond lower roof boundary.`,
      );
    }
    if (hp > 0) {
      warnings.push(`Parapet height hp = ${hp.toFixed(2)} m reduces drift mobilization from lower roof.`);
    }
  } else if (mode === "ObstructionDrift") {
    const h = input.obstructionHeightHM ?? 3.5;
    const b = input.obstructionWidthBM ?? 6.0;
    const w = input.obstructionRoofWidthWM ?? 16.0;
    const L = input.obstructionRoofLengthLM ?? 51.0;

    if (h <= 0 || b <= 0 || w <= 0 || L <= 0) {
      throw new Error("Obstruction dimensions (h, b, w, L) must be positive non-zero numbers.");
    }

    const lc = computeCharacteristicLength(w, L);
    const cb = computeBasicSnowFactor(lc, cw);

    // Commentary G.42 formulation:
    // Ca(0)min = 0.8 / Cb
    // Ca(0)calc = 0.67 * gamma_s * h / (Cb * Ss)
    // Ca(0)max = 2.0 / Cb
    const ca0Min = 0.8 / cb;
    const ssSafe = Math.max(0.01, input.groundSnowSsKpa);
    const ca0Calc = (0.67 * gammaS * h) / (cb * ssSafe);
    const ca0Max = 2.0 / cb;

    const governingCa0 = Math.max(ca0Min, Math.min(ca0Calc, ca0Max));
    const peakDriftLoad = importanceIs * (input.groundSnowSsKpa * (cb * cw * cs * governingCa0) + input.associatedRainSrKpa);

    // Drift length xd = 2 * h
    const driftLengthXd = 2 * h;
    const transitionLength4H = 4 * h;
    const driftForce = 0.5 * Math.max(0, peakDriftLoad - uniformLoadS) * driftLengthXd;

    const profilePoints: NbccDriftDistributionPoint[] = [];
    const numPoints = 10;
    for (let i = 0; i <= numPoints; i++) {
      const x = (i / numPoints) * transitionLength4H;
      let load = uniformLoadS;
      let caVal = 1.0;
      if (x <= driftLengthXd) {
        const factor = 1 - x / driftLengthXd;
        load = uniformLoadS + (peakDriftLoad - uniformLoadS) * factor;
        caVal = 1.0 + (governingCa0 - 1.0) * factor;
      }
      profilePoints.push({
        distanceXM: Number(x.toFixed(2)),
        snowLoadKpa: Number(load.toFixed(3)),
        accumulationFactorCa: Number(caVal.toFixed(2)),
      });
    }

    obstructionResult = {
      characteristicLengthM: Number(lc.toFixed(3)),
      basicSnowFactorCb: Number(cb.toFixed(3)),
      ca0Min: Number(ca0Min.toFixed(3)),
      ca0Calc: Number(ca0Calc.toFixed(3)),
      ca0Max: Number(ca0Max.toFixed(3)),
      governingCa0: Number(governingCa0.toFixed(3)),
      peakDriftLoadKpa: Number(peakDriftLoad.toFixed(3)),
      driftLengthXdM: Number(driftLengthXd.toFixed(3)),
      transitionLength4HM: Number(transitionLength4H.toFixed(3)),
      driftForceKnPerM: Number(driftForce.toFixed(2)),
      profilePoints,
    };

    governingPeakLoad = peakDriftLoad;
  }

  // Engineering summary
  let status: "PASS" | "REVIEW" | "FAIL" = "PASS";
  if (governingPeakLoad > 10.0) {
    status = "REVIEW";
    warnings.push("Extremely high peak snow load (> 10.0 kPa); ensure joist and purlin webs, deck, and shear walls can accommodate concentrated surcharge.");
  }

  const summaryText =
    mode === "MultiLevelDrift"
      ? `NBCC 2005 Multi-Level Drift: Peak S(0) = ${governingPeakLoad.toFixed(2)} kPa (Ca(0) = ${multiLevelResult?.governingCa0.toFixed(2)}), drift extent xd = ${multiLevelResult?.driftLengthXdM.toFixed(2)} m, basic uniform S = ${uniformLoadS.toFixed(2)} kPa.`
      : mode === "ObstructionDrift"
      ? `NBCC 2005 Obstruction Drift: Peak S(0) = ${governingPeakLoad.toFixed(2)} kPa (Ca(0) = ${obstructionResult?.governingCa0.toFixed(2)}), drift extent xd = ${obstructionResult?.driftLengthXdM.toFixed(2)} m (2h), basic uniform S = ${uniformLoadS.toFixed(2)} kPa.`
      : `NBCC 2005 Basic Snow Load: Uniform S = ${uniformLoadS.toFixed(2)} kPa (Cb = ${cbBasic.toFixed(2)}, Cw = ${cw.toFixed(2)}, Cs = ${cs.toFixed(2)}).`;

  return {
    status,
    summaryText,
    governingPeakLoadKpa: Number(governingPeakLoad.toFixed(3)),
    governingUniformLoadKpa: Number(uniformLoadS.toFixed(3)),
    importanceFactorIs: Number(importanceIs.toFixed(2)),
    groundSnowSsKpa: Number(input.groundSnowSsKpa.toFixed(2)),
    associatedRainSrKpa: Number(input.associatedRainSrKpa.toFixed(2)),
    snowDensityGammaKnM3: Number(gammaS.toFixed(2)),
    windExposureCw: Number(cw.toFixed(2)),
    slopeFactorCs: Number(cs.toFixed(2)),
    basicRoof: {
      characteristicLengthM: Number(lcBasic.toFixed(3)),
      basicSnowFactorCb: Number(cbBasic.toFixed(3)),
      uniformSnowLoadKpa: Number(uniformLoadS.toFixed(3)),
    },
    multiLevel: multiLevelResult,
    obstruction: obstructionResult,
    warnings,
  };
}

/**
 * Standard Presets for NBCC 2005 Basic Snow and Drift.
 */
export const NBCC_SNOW_PRESETS: Record<string, { name: string; description: string; input: NbccSnowInput }> = {
  "workbook-benchmark": {
    name: "Workbook Benchmark (Brendan Sheet 2 - Lower Roof Drift)",
    description: "Exact benchmark from Brendan/Snow Loads.xlsx Sheet 2: L=2.5m, w=9m, h=2.6m, d=24m, Ss=1.2 kPa, Sr=0.4 kPa.",
    input: {
      analysisMode: "MultiLevelDrift",
      importanceCategory: "Normal",
      limitState: "ULS",
      groundSnowSsKpa: 1.2,
      associatedRainSrKpa: 0.4,
      snowDensityGammaKnM3: 3.0,
      windExposureFactorCw: 1.0,
      roofSurface: "Standard",
      roofSlopeAlphaDeg: 0,
      upperRoofLengthLM: 2.5,
      stepWidthWM: 9.0,
      stepHeightHM: 2.6,
      lowerRoofLengthDM: 24.0,
      parapetHeightHpM: 0.0,
    },
  },
  "obstruction-benchmark": {
    name: "Obstruction Drift Benchmark (Brendan Sheet 1 - Rooftop Obstruction)",
    description: "Exact benchmark from Brendan/Snow Loads.xlsx Sheet 1: h=3.5m, b=6m, w=16m, L=51m, Ss=1.2 kPa, Sr=0.4 kPa.",
    input: {
      analysisMode: "ObstructionDrift",
      importanceCategory: "Normal",
      limitState: "ULS",
      groundSnowSsKpa: 1.2,
      associatedRainSrKpa: 0.4,
      snowDensityGammaKnM3: 3.0,
      windExposureFactorCw: 1.0,
      roofSurface: "Standard",
      roofSlopeAlphaDeg: 0,
      upperRoofLengthLM: 2.5,
      stepWidthWM: 9.0,
      stepHeightHM: 2.6,
      lowerRoofLengthDM: 24.0,
      obstructionHeightHM: 3.5,
      obstructionWidthBM: 6.0,
      obstructionRoofWidthWM: 16.0,
      obstructionRoofLengthLM: 51.0,
    },
  },
  "canadian-high-snow": {
    name: "Canadian Heavy Snow & Parapet (Calgary / Ottawa)",
    description: "Severe ground snow Ss=2.4 kPa, Sr=0.4 kPa, High Importance (Is=1.15), with 0.6 m parapet relief.",
    input: {
      analysisMode: "MultiLevelDrift",
      importanceCategory: "High",
      limitState: "ULS",
      groundSnowSsKpa: 2.4,
      associatedRainSrKpa: 0.4,
      snowDensityGammaKnM3: 3.0,
      windExposureFactorCw: 1.0,
      roofSurface: "Standard",
      roofSlopeAlphaDeg: 0,
      upperRoofLengthLM: 35.0,
      stepWidthWM: 20.0,
      stepHeightHM: 3.5,
      lowerRoofLengthDM: 30.0,
      parapetHeightHpM: 0.6,
    },
  },
  "large-flat-roof": {
    name: "Large Commercial Roof (Length Factor lc > 70m)",
    description: "Large footprint distribution with lc = 106.7 m causing Cb to increase above 0.8 per NBCC Article 4.1.6.2.(2).",
    input: {
      analysisMode: "UniformOnly",
      importanceCategory: "Normal",
      limitState: "ULS",
      groundSnowSsKpa: 1.8,
      associatedRainSrKpa: 0.3,
      snowDensityGammaKnM3: 3.0,
      windExposureFactorCw: 1.0,
      roofSurface: "Standard",
      roofSlopeAlphaDeg: 0,
      upperRoofLengthLM: 120.0,
      stepWidthWM: 80.0,
      stepHeightHM: 0.0,
      lowerRoofLengthDM: 0.0,
    },
  },
};
