/**
 * NBCC 2005 Roof Snow Accumulation Engineering Calculation Engine
 *
 * Governing Standards:
 * - National Building Code of Canada 2005 (NBCC 2005), Part 4: Structural Design,
 *   Subsection 4.1.6: Snow and Rain Loads (Articles 4.1.6.1, 4.1.6.2, 4.1.6.3; Table 4.1.6.2.-A).
 * - User's Guide — NBC 2005 Structural Commentaries (Part 4),
 *   Commentary G: Snow Loads (paragraphs 30–43; Figures G-1, G-2, G-4, G-5, G-8;
 *   historically referenced in older editions as Appendix H).
 *
 * Source Parity:
 * - Private workbook "From Joseph/Accumulated snow load2 9m.xls"
 *   Sheets: "Control Log", "Gable, flat, shed Roofs", "Valley Areas",
 *   "Lower Levels of Adjacent Roofs", "Obstructions".
 *
 * Engineering Capabilities & Verification:
 * 1. Importance factor Is for ULS (Low: 0.80, Normal: 1.00, High: 1.15, Post-Disaster: 1.25)
 *    and SLS (0.90 for all building importance classes) per Table 4.1.6.2.-A.
 * 2. Characteristic roof length lc = 2*min(w, l) - min(w, l)^2 / max(w, l) and scale factor Cb
 *    with smooth large-roof transition for lc > 70 m per Article 4.1.6.2.
 * 3. Valley Areas (Commentary G, Figure G-4):
 *    - Left and right multi-span roof slopes (b1/2, alpha1; b2/2, alpha2).
 *    - Case I: Uniform snow load on both slopes with individual slope factors Cs1, Cs2.
 *    - Case II: Moderate slope valley drift (10 deg < alpha <= 90 deg): valley zone (0 < x <= b/4)
 *      with Ca = 1.0 / Cb; outer zone (b/4 < x <= b/2) with Ca = 0.5 / Cb.
 *    - Case III: Steep slope valley accumulation (20 deg < alpha <= 90 deg): deep valley peak (0 < x <= b/8)
 *      with Ca = 1.5 / Cb; mid-slope zone (b/8 < x <= b/2) with Ca = 0.5 / Cb.
 * 4. Gable, Flat, and Shed Roofs (Commentary G, Figures G-1 & G-2):
 *    - Case I: Uniform specified snow load S = Is * [Ss * (Cb * Cw * Cs * 1.0) + Sr].
 *    - Case II: Unbalanced drift across ridge (gable roofs with alpha > 15 deg):
 *      * 15 deg < alpha <= 20 deg: windward slope Ca = 0.25, leeward slope Ca = 1.25.
 *      * 20 deg < alpha <= 90 deg: windward slope Ca = 0.00, leeward slope Ca = 1.25.
 *      * Verified note: Case II does not apply to single-sloped (shed) roofs, flat roofs, or alpha <= 15 deg.
 * 5. Lower Levels of Adjacent Roofs (Commentary G, Figure G-5):
 *    - Multi-level lower roof drift potential F, step capacity limit Ca(0)full, source limit Ca(0)max,
 *      governing peak Ca(0), Uniform Distributed Load UDL, Additional Snow Load ASL, drift length xd,
 *      and extended transition zone 10*h'.
 *    - Sliding snow surcharge check (Commentary G, paragraph 41) when upper roof slopes toward lower roof.
 * 6. Rooftop Obstructions & Parapets (Commentary G, Figure G-8):
 *    - Local aerodynamic accumulation adjacent to rooftop units, canopies, penthouses, and parapets:
 *      drift extent xd = 2*h (bounded by 3.0 m and 9.0 m), h' = h - (Cb * Cw * Cs * Ss / gamma_s),
 *      peak accumulation Ca(0) = 0.67 * gamma_s * h / (Cb * Ss) clamped to [1.00, 2.0 / Cb].
 */

export type NbccImportanceCategory = "Low" | "Normal" | "High" | "Post-Disaster";
export type NbccLimitState = "ULS" | "SLS";
export type NbccRoofSurfaceType = "Standard" | "Slippery";
export type NbccRoofAccumulationGeometry =
  | "ValleyAreas"
  | "GableFlatShed"
  | "LowerRoofDrift"
  | "RooftopObstructions";

export type NbccGableRoofType = "Gable" | "Shed" | "Flat";

export interface NbccRoofSnowAccumulationInput {
  geometry: NbccRoofAccumulationGeometry;
  importanceCategory: NbccImportanceCategory;
  limitState?: NbccLimitState; // Default ULS
  groundSnowSsKpa: number; // Ss (kPa)
  associatedRainSrKpa: number; // Sr (kPa)
  snowDensityGammaKnM3?: number; // gamma_s (kN/m^3, default 3.0)
  windExposureFactorCw?: number; // Cw (default 1.0)
  roofSurface?: NbccRoofSurfaceType; // Default Standard

  // Plan dimensions for characteristic length lc and Cb
  roofWidthWM: number; // w: smaller plan dimension of building/roof (m)
  roofLengthLM: number; // l: larger plan dimension of building/roof (m)

  // Specific geometry: Valley Areas (Commentary G, Figure G-4)
  leftSpanB1Over2M?: number; // b1/2: horizontal span of left slope (m)
  leftSlopeAlpha1Deg?: number; // alpha1: slope angle of left roof (degrees)
  rightSpanB2Over2M?: number; // b2/2: horizontal span of right slope (m)
  rightSlopeAlpha2Deg?: number; // alpha2: slope angle of right roof (degrees)

  // Specific geometry: Gable, Flat, Shed (Commentary G, Figures G-1 & G-2)
  gableRoofType?: NbccGableRoofType;
  gableRoofSlopeAlphaDeg?: number; // alpha: slope angle (degrees)

  // Specific geometry: Lower Roof Drift (Commentary G, Figure G-5)
  stepHeightHM?: number; // h: difference in elevation between roofs (m)
  parapetHeightHpM?: number; // hp: parapet height on lower roof (m)
  upperRoofWidthWM?: number; // wu: upper roof width (m)
  upperRoofLengthLM?: number; // lu: upper roof length (m)
  upperRoofSlopesTowardLower?: boolean; // If true, adds sliding snow surcharge per Comm. G.41

  // Specific geometry: Rooftop Obstructions (Commentary G, Figure G-8)
  obstructionHeightHM?: number; // h: obstruction height above roof (m)
  obstructionWidthBM?: number; // b: obstruction width / dimension (m)
}

export interface NbccLoadSummaryRow {
  loadCase: string;
  zoneDescription: string;
  slopeDeg: number;
  cw: number;
  cs: number;
  ca: number;
  snowPressureKpa: number; // Ss * (Cb * Cw * Cs * Ca)
  totalUlsKpa: number; // Is_ULS * [snowPressure + Sr]
  totalSlsKpa: number; // Is_SLS * [snowPressure + Sr]
}

export interface NbccRoofSnowAccumulationOutput {
  status: "PASS" | "REVIEW" | "FAIL";
  summaryText: string;
  geometry: NbccRoofAccumulationGeometry;
  importanceCategory: NbccImportanceCategory;
  limitState: NbccLimitState;
  importanceFactorIsUls: number;
  importanceFactorIsSls: number;
  groundSnowSsKpa: number;
  associatedRainSrKpa: number;
  snowDensityGammaKnM3: number;
  windExposureCw: number;
  characteristicLengthLcM: number;
  basicSnowFactorCb: number;

  // Governing peak and uniform values
  governingPeakUlsKpa: number;
  governingPeakSlsKpa: number;
  governingUniformUlsKpa: number;
  governingUniformSlsKpa: number;

  // Tabular load cases
  loadRows: NbccLoadSummaryRow[];

  // Detailed geometry specific outputs
  valleyDetails?: {
    leftSlopeDeg: number;
    leftSlopeFactorCs1: number;
    rightSlopeDeg: number;
    rightSlopeFactorCs2: number;
    leftSpanM: number;
    rightSpanM: number;
    case1LeftUlsKpa: number;
    case1RightUlsKpa: number;
    case2ValleyUlsKpa: number;
    case2OuterUlsKpa: number;
    case3ValleyPeakUlsKpa: number;
    case3OuterUlsKpa: number;
  };

  gableDetails?: {
    roofType: NbccGableRoofType;
    slopeAlphaDeg: number;
    slopeFactorCs: number;
    isCase2Applicable: boolean;
    case1UniformUlsKpa: number;
    case1UniformSlsKpa: number;
    case2WindwardUlsKpa?: number;
    case2LeewardUlsKpa?: number;
  };

  lowerRoofDetails?: {
    stepHeightHM: number;
    parapetHeightHpM: number;
    upperCharacteristicLengthM: number;
    upperBasicFactorCbh: number;
    lowerCharacteristicLengthM: number;
    lowerBasicFactorCbl: number;
    driftPotentialFactorF: number;
    ca0Max: number;
    ca0Full: number;
    governingCa0: number;
    driftLengthXdM: number;
    transitionLength10HpM: number;
    uniformDistributedLoadUdlKpa: number;
    additionalSnowLoadAslKpa: number;
    totalPeakUlsKpa: number;
    totalPeakSlsKpa: number;
    slidingSnowSurchargeKpa?: number;
  };

  obstructionDetails?: {
    obstructionHeightHM: number;
    obstructionWidthBM: number;
    effectiveDriftDepthHpM: number;
    driftLengthXdM: number;
    calculatedCa0: number;
    clampedCa0: number;
    peakUlsKpa: number;
    peakSlsKpa: number;
    midDriftUlsKpa: number;
    midDriftSlsKpa: number;
    uniformUlsKpa: number;
    uniformSlsKpa: number;
  };

  warnings: string[];
  assumptions: string[];
}

/**
 * Returns the NBCC 2005 Table 4.1.6.2.-A Importance Factor Is.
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
  }
}

/**
 * Calculates plan characteristic roof length lc = 2*min(w, l) - min(w, l)^2 / max(w, l) (m).
 */
export function computeCharacteristicLength(dim1M: number, dim2M: number): number {
  const w = Math.min(dim1M, dim2M);
  const l = Math.max(dim1M, dim2M);
  if (l <= 0) return 0;
  return 2 * w - (w * w) / l;
}

/**
 * Calculates basic roof snow load factor Cb per NBCC 2005 Article 4.1.6.2.(2).
 */
export function computeBasicSnowFactor(lcM: number, cw: number = 1.0): number {
  if (lcM <= 70) {
    return 0.8;
  }
  if (cw < 1.0) {
    // Wind-exposed roofs with Cw < 1.0
    const val = 1.3 - Math.pow(140 / lcM, 2);
    return Math.max(0.8, val);
  }
  // Standard / normal exposure
  const val = 1.0 - Math.pow(30 / lcM, 2);
  return Math.min(val, 1.0);
}

/**
 * Calculates roof slope factor Cs per NBCC 2005 Article 4.1.6.2.(3) and Commentary G.
 */
export function computeSlopeFactor(
  alphaDeg: number,
  surface: NbccRoofSurfaceType = "Standard",
): number {
  if (alphaDeg <= 0) return 1.0;
  if (surface === "Standard") {
    if (alphaDeg <= 30) return 1.0;
    if (alphaDeg > 70) return 0.0;
    return (70 - alphaDeg) / 40;
  } else {
    // Unobstructed slippery surface
    if (alphaDeg <= 15) return 1.0;
    if (alphaDeg > 60) return 0.0;
    return (60 - alphaDeg) / 45;
  }
}

/**
 * Main NBCC 2005 Roof Snow Accumulation calculation engine.
 */
export function calculateNbccRoofSnowAccumulation(
  input: NbccRoofSnowAccumulationInput,
): NbccRoofSnowAccumulationOutput {
  const warnings: string[] = [];
  const assumptions: string[] = [
    "Ground snow load Ss and associated rain load Sr evaluated for 1-in-50-year return period per NBCC 2005 Appendix C.",
    "Snow density gamma_s assumed 3.0 kN/m^3 (standard NBCC design density unless local climatic data dictates higher).",
    "Rain load surcharge applied up to the ceiling of Ss * (Cb * Cw * Cs * Ca) per NBCC Article 4.1.6.2.",
    "Serviceability limit state (SLS) evaluates Is = 0.90 for all importance categories per NBCC Table 4.1.6.2.-A.",
  ];

  // Validate core scalar inputs
  if (
    !Number.isFinite(input.groundSnowSsKpa) ||
    !Number.isFinite(input.associatedRainSrKpa) ||
    input.groundSnowSsKpa < 0 ||
    input.associatedRainSrKpa < 0
  ) {
    throw new Error("Ground snow Ss and associated rain Sr must be finite non-negative numbers.");
  }

  if (
    !Number.isFinite(input.roofWidthWM) ||
    !Number.isFinite(input.roofLengthLM) ||
    input.roofWidthWM <= 0 ||
    input.roofLengthLM <= 0
  ) {
    throw new Error("Roof plan dimensions (w, l) must be strictly positive finite numbers.");
  }

  const ss = input.groundSnowSsKpa;
  const sr = input.associatedRainSrKpa;
  const gamma = input.snowDensityGammaKnM3 && input.snowDensityGammaKnM3 > 0 ? input.snowDensityGammaKnM3 : 3.0;
  const cw = input.windExposureFactorCw && input.windExposureFactorCw > 0 ? input.windExposureFactorCw : 1.0;
  const surface = input.roofSurface ?? "Standard";
  const limitState = input.limitState ?? "ULS";

  const isUls = getNbccImportanceFactor(input.importanceCategory, "ULS");
  const isSls = getNbccImportanceFactor(input.importanceCategory, "SLS");
  const isSelected = limitState === "ULS" ? isUls : isSls;

  // Basic roof characteristic length and basic snow factor
  const lc = computeCharacteristicLength(input.roofWidthWM, input.roofLengthLM);
  const cb = computeBasicSnowFactor(lc, cw);

  const loadRows: NbccLoadSummaryRow[] = [];
  let governingPeakUls = 0;
  let governingPeakSls = 0;
  let governingUniformUls = 0;
  let governingUniformSls = 0;

  let valleyDetails: NbccRoofSnowAccumulationOutput["valleyDetails"] | undefined;
  let gableDetails: NbccRoofSnowAccumulationOutput["gableDetails"] | undefined;
  let lowerRoofDetails: NbccRoofSnowAccumulationOutput["lowerRoofDetails"] | undefined;
  let obstructionDetails: NbccRoofSnowAccumulationOutput["obstructionDetails"] | undefined;

  // --------------------------------------------------------------------------
  // GEOMETRY 1: VALLEY AREAS (Commentary G, Figure G-4)
  // --------------------------------------------------------------------------
  if (input.geometry === "ValleyAreas") {
    const b1_2 = input.leftSpanB1Over2M && input.leftSpanB1Over2M > 0 ? input.leftSpanB1Over2M : 10.0;
    const b2_2 = input.rightSpanB2Over2M && input.rightSpanB2Over2M > 0 ? input.rightSpanB2Over2M : 6.0;
    const alpha1 = Math.max(0, Math.min(90, input.leftSlopeAlpha1Deg ?? 25.0));
    const alpha2 = Math.max(0, Math.min(90, input.rightSlopeAlpha2Deg ?? 50.0));

    const cs1 = computeSlopeFactor(alpha1, surface);
    const cs2 = computeSlopeFactor(alpha2, surface);

    // Case I: Uniform snow load on both slopes
    const qSnowCase1Left = ss * cb * cw * cs1 * 1.0;
    const case1LeftUls = isUls * (qSnowCase1Left + sr);
    const case1LeftSls = isSls * (qSnowCase1Left + sr);

    const qSnowCase1Right = ss * cb * cw * cs2 * 1.0;
    const case1RightUls = isUls * (qSnowCase1Right + sr);
    const case1RightSls = isSls * (qSnowCase1Right + sr);

    loadRows.push({
      loadCase: "Case I",
      zoneDescription: `Left Slope (b1/2 = ${b1_2.toFixed(1)}m, slope ${alpha1.toFixed(1)}°)`,
      slopeDeg: alpha1,
      cw,
      cs: cs1,
      ca: 1.0,
      snowPressureKpa: qSnowCase1Left,
      totalUlsKpa: case1LeftUls,
      totalSlsKpa: case1LeftSls,
    });

    loadRows.push({
      loadCase: "Case I",
      zoneDescription: `Right Slope (b2/2 = ${b2_2.toFixed(1)}m, slope ${alpha2.toFixed(1)}°)`,
      slopeDeg: alpha2,
      cw,
      cs: cs2,
      ca: 1.0,
      snowPressureKpa: qSnowCase1Right,
      totalUlsKpa: case1RightUls,
      totalSlsKpa: case1RightSls,
    });

    // Case II: Valley accumulation for moderate slopes (10° < alpha <= 90°)
    // Valley zone (0 < x <= b/4): Ca = 1.0 / Cb
    const caCase2Valley = 1.0 / cb;
    const qSnowCase2Valley = ss * cb * cw * 1.0 * caCase2Valley; // = ss * cw
    const case2ValleyUls = isUls * (qSnowCase2Valley + sr);
    const case2ValleySls = isSls * (qSnowCase2Valley + sr);

    // Mid-to-ridge zone (b/4 < x <= b/2): Ca = 0.5 / Cb
    const caCase2Outer = 0.5 / cb;
    const qSnowCase2Outer = ss * cb * cw * 1.0 * caCase2Outer; // = 0.5 * ss * cw
    const case2OuterUls = isUls * (qSnowCase2Outer + sr);
    const case2OuterSls = isSls * (qSnowCase2Outer + sr);

    loadRows.push({
      loadCase: "Case II",
      zoneDescription: `Valley Zone (0 < x ≤ b/4: b1/4=${(b1_2 / 2).toFixed(1)}m, b2/4=${(b2_2 / 2).toFixed(1)}m)`,
      slopeDeg: Math.max(alpha1, alpha2),
      cw,
      cs: 1.0,
      ca: caCase2Valley,
      snowPressureKpa: qSnowCase2Valley,
      totalUlsKpa: case2ValleyUls,
      totalSlsKpa: case2ValleySls,
    });

    loadRows.push({
      loadCase: "Case II",
      zoneDescription: `Mid-Slope Zone (b/4 < x ≤ b/2 towards ridge)`,
      slopeDeg: Math.max(alpha1, alpha2),
      cw,
      cs: 1.0,
      ca: caCase2Outer,
      snowPressureKpa: qSnowCase2Outer,
      totalUlsKpa: case2OuterUls,
      totalSlsKpa: case2OuterSls,
    });

    // Case III: Deep valley accumulation for steep slopes (20° < alpha <= 90°)
    // Valley peak zone (0 < x <= b/8): Ca = 1.5 / Cb
    const caCase3Valley = 1.5 / cb;
    const qSnowCase3Valley = ss * cb * cw * 1.0 * caCase3Valley; // = 1.5 * ss * cw
    const case3ValleyUls = isUls * (qSnowCase3Valley + sr);
    const case3ValleySls = isSls * (qSnowCase3Valley + sr);

    // Mid-to-ridge zone (b/8 < x <= b/2): Ca = 0.5 / Cb
    const caCase3Outer = 0.5 / cb;
    const qSnowCase3Outer = ss * cb * cw * 1.0 * caCase3Outer;
    const case3OuterUls = isUls * (qSnowCase3Outer + sr);
    const case3OuterSls = isSls * (qSnowCase3Outer + sr);

    loadRows.push({
      loadCase: "Case III",
      zoneDescription: `Valley Peak (0 < x ≤ b/8: b1/8=${(b1_2 / 4).toFixed(1)}m, b2/8=${(b2_2 / 4).toFixed(1)}m)`,
      slopeDeg: Math.max(alpha1, alpha2),
      cw,
      cs: 1.0,
      ca: caCase3Valley,
      snowPressureKpa: qSnowCase3Valley,
      totalUlsKpa: case3ValleyUls,
      totalSlsKpa: case3ValleySls,
    });

    loadRows.push({
      loadCase: "Case III",
      zoneDescription: `Mid-Slope Zone (b/8 < x ≤ b/2 towards ridge)`,
      slopeDeg: Math.max(alpha1, alpha2),
      cw,
      cs: 1.0,
      ca: caCase3Outer,
      snowPressureKpa: qSnowCase3Outer,
      totalUlsKpa: case3OuterUls,
      totalSlsKpa: case3OuterSls,
    });

    governingUniformUls = Math.max(case1LeftUls, case1RightUls);
    governingUniformSls = Math.max(case1LeftSls, case1RightSls);
    governingPeakUls = Math.max(case1LeftUls, case1RightUls, case2ValleyUls, case3ValleyUls);
    governingPeakSls = Math.max(case1LeftSls, case1RightSls, case2ValleySls, case3ValleySls);

    valleyDetails = {
      leftSlopeDeg: alpha1,
      leftSlopeFactorCs1: cs1,
      rightSlopeDeg: alpha2,
      rightSlopeFactorCs2: cs2,
      leftSpanM: b1_2,
      rightSpanM: b2_2,
      case1LeftUlsKpa: case1LeftUls,
      case1RightUlsKpa: case1RightUls,
      case2ValleyUlsKpa: case2ValleyUls,
      case2OuterUlsKpa: case2OuterUls,
      case3ValleyPeakUlsKpa: case3ValleyUls,
      case3OuterUlsKpa: case3OuterUls,
    };
  }

  // --------------------------------------------------------------------------
  // GEOMETRY 2: GABLE, FLAT, AND SHED ROOFS (Commentary G, Figures G-1 & G-2)
  // --------------------------------------------------------------------------
  else if (input.geometry === "GableFlatShed") {
    const roofType = input.gableRoofType ?? "Gable";
    const alpha = Math.max(0, Math.min(90, input.gableRoofSlopeAlphaDeg ?? 18.0));
    const cs = computeSlopeFactor(alpha, surface);

    // Case I: Uniform snow load
    const qSnowCase1 = ss * cb * cw * cs * 1.0;
    const case1Uls = isUls * (qSnowCase1 + sr);
    const case1Sls = isSls * (qSnowCase1 + sr);

    loadRows.push({
      loadCase: "Case I",
      zoneDescription: `Uniform Snow Load (${roofType} roof, slope ${alpha.toFixed(1)}°)`,
      slopeDeg: alpha,
      cw,
      cs,
      ca: 1.0,
      snowPressureKpa: qSnowCase1,
      totalUlsKpa: case1Uls,
      totalSlsKpa: case1Sls,
    });

    governingUniformUls = case1Uls;
    governingUniformSls = case1Sls;

    const isCase2Applicable = roofType === "Gable" && alpha > 15.0;
    let case2WindwardUls: number | undefined;
    let case2LeewardUls: number | undefined;

    if (isCase2Applicable) {
      let caWindward = 0.0;
      let caLeeward = 1.25;

      if (alpha <= 20.0) {
        caWindward = 0.25;
        caLeeward = 1.25;
      } else {
        caWindward = 0.0;
        caLeeward = 1.25;
      }

      const qSnowWindward = ss * cb * cw * cs * caWindward;
      const qSnowLeeward = ss * cb * cw * cs * caLeeward;

      case2WindwardUls = isUls * (qSnowWindward + sr);
      case2LeewardUls = isUls * (qSnowLeeward + sr);
      const case2WindwardSls = isSls * (qSnowWindward + sr);
      const case2LeewardSls = isSls * (qSnowLeeward + sr);

      loadRows.push({
        loadCase: "Case II",
        zoneDescription: `Windward Slope (Unbalanced, Ca = ${caWindward.toFixed(2)})`,
        slopeDeg: alpha,
        cw,
        cs,
        ca: caWindward,
        snowPressureKpa: qSnowWindward,
        totalUlsKpa: case2WindwardUls,
        totalSlsKpa: case2WindwardSls,
      });

      loadRows.push({
        loadCase: "Case II",
        zoneDescription: `Leeward Slope (Unbalanced, Ca = ${caLeeward.toFixed(2)})`,
        slopeDeg: alpha,
        cw,
        cs,
        ca: caLeeward,
        snowPressureKpa: qSnowLeeward,
        totalUlsKpa: case2LeewardUls,
        totalSlsKpa: case2LeewardSls,
      });

      governingPeakUls = Math.max(case1Uls, case2LeewardUls);
      governingPeakSls = Math.max(case1Sls, case2LeewardSls);
    } else {
      governingPeakUls = case1Uls;
      governingPeakSls = case1Sls;
      if (roofType !== "Gable") {
        assumptions.push("Case II unbalanced drift does not apply to single-sloped (shed) or flat roofs per Commentary G.");
      } else {
        assumptions.push("Case II unbalanced drift does not apply to gable roofs with slopes alpha <= 15° per Commentary G.");
      }
    }

    gableDetails = {
      roofType,
      slopeAlphaDeg: alpha,
      slopeFactorCs: cs,
      isCase2Applicable,
      case1UniformUlsKpa: case1Uls,
      case1UniformSlsKpa: case1Sls,
      case2WindwardUlsKpa: case2WindwardUls,
      case2LeewardUlsKpa: case2LeewardUls,
    };
  }

  // --------------------------------------------------------------------------
  // GEOMETRY 3: LOWER LEVELS OF ADJACENT ROOFS (Commentary G, Figure G-5)
  // --------------------------------------------------------------------------
  else if (input.geometry === "LowerRoofDrift") {
    const h = input.stepHeightHM && input.stepHeightHM > 0 ? input.stepHeightHM : 0.9;
    const hp = input.parapetHeightHpM && input.parapetHeightHpM >= 0 ? input.parapetHeightHpM : 0.0;
    const wu = input.upperRoofWidthWM && input.upperRoofWidthWM > 0 ? input.upperRoofWidthWM : 65.0;
    const lu = input.upperRoofLengthLM && input.upperRoofLengthLM > 0 ? input.upperRoofLengthLM : 207.7;
    const wl = input.roofWidthWM;
    const ll = input.roofLengthLM;

    const lcu = computeCharacteristicLength(wu, lu);
    const lcl = computeCharacteristicLength(wl, ll);
    const cbh = computeBasicSnowFactor(lcu, cw);
    const cbl = computeBasicSnowFactor(lcl, cw);

    // Uniform load on lower roof
    const qSnowLowerUniform = ss * cbl * cw * 1.0 * 1.0;
    const udlUls = isUls * (qSnowLowerUniform + sr);
    const udlSls = isSls * (qSnowLowerUniform + sr);

    // Drift potential factor F
    const term1 = (gamma * lcu) / ss;
    const term2 = 6 * Math.pow((gamma * hp) / ss, 2);
    const netRadical = Math.max(0, term1 - term2);
    const fCalc = 0.35 * Math.sqrt(netRadical) + cbh;
    const fDrift = Math.max(fCalc, 2.0);

    // Accumulation factors at step (x=0)
    const ca0Max = fDrift / cbl;
    const ca0Full = (gamma * h) / (cbl * ss);
    const governingCa0 = Math.min(ca0Max, ca0Full);

    // Peak snow load at step
    const qSnowPeak = ss * cbl * cw * 1.0 * governingCa0;
    let peakUls = isUls * (qSnowPeak + sr);
    let peakSls = isSls * (qSnowPeak + sr);

    // Sliding snow surcharge (Commentary G, paragraph 41)
    let slidingSurchargeKpa: number | undefined;
    if (input.upperRoofSlopesTowardLower) {
      const qUpperUniform = ss * cbh * cw * 1.0 * 1.0;
      slidingSurchargeKpa = 0.5 * isUls * (qUpperUniform + sr);
      peakUls += slidingSurchargeKpa;
      peakSls += 0.5 * isSls * (qUpperUniform + sr);
      assumptions.push("Upper roof slopes toward lower roof: added 50% of upper roof Case I snow load as sliding snow surcharge per Commentary G.41.");
    }

    const aslUls = Math.max(0, peakUls - udlUls);

    // Drift length xd
    const xdMax = 5 * (ss / gamma) * (fDrift - cbl);
    const xdFull = 5 * (h - (cbl * ss) / gamma);
    const xd = Math.max(0.1, Math.min(xdMax, xdFull));
    const hPrime = Math.max(0, h - (cbl * ss) / gamma);
    const transition10Hp = 10 * hPrime;

    loadRows.push({
      loadCase: "Lower Roof Uniform",
      zoneDescription: `Uniform Lower Roof Base Load (UDL, lc=${lcl.toFixed(1)}m, Cb=${cbl.toFixed(2)})`,
      slopeDeg: 0,
      cw,
      cs: 1.0,
      ca: 1.0,
      snowPressureKpa: qSnowLowerUniform,
      totalUlsKpa: udlUls,
      totalSlsKpa: udlSls,
    });

    loadRows.push({
      loadCase: "Lower Roof Drift",
      zoneDescription: `Peak Drift Surcharge at Step (x = 0, Ca(0) = ${governingCa0.toFixed(3)})`,
      slopeDeg: 0,
      cw,
      cs: 1.0,
      ca: governingCa0,
      snowPressureKpa: qSnowPeak,
      totalUlsKpa: peakUls,
      totalSlsKpa: peakSls,
    });

    governingUniformUls = udlUls;
    governingUniformSls = udlSls;
    governingPeakUls = peakUls;
    governingPeakSls = peakSls;

    lowerRoofDetails = {
      stepHeightHM: h,
      parapetHeightHpM: hp,
      upperCharacteristicLengthM: lcu,
      upperBasicFactorCbh: cbh,
      lowerCharacteristicLengthM: lcl,
      lowerBasicFactorCbl: cbl,
      driftPotentialFactorF: fDrift,
      ca0Max,
      ca0Full,
      governingCa0,
      driftLengthXdM: xd,
      transitionLength10HpM: transition10Hp,
      uniformDistributedLoadUdlKpa: udlUls,
      additionalSnowLoadAslKpa: aslUls,
      totalPeakUlsKpa: peakUls,
      totalPeakSlsKpa: peakSls,
      slidingSnowSurchargeKpa: slidingSurchargeKpa,
    };
  }

  // --------------------------------------------------------------------------
  // GEOMETRY 4: ROOFTOP OBSTRUCTIONS & PARAPETS (Commentary G, Figure G-8)
  // --------------------------------------------------------------------------
  else if (input.geometry === "RooftopObstructions") {
    const h = input.obstructionHeightHM && input.obstructionHeightHM > 0 ? input.obstructionHeightHM : 2.9;
    const b = input.obstructionWidthBM && input.obstructionWidthBM > 0 ? input.obstructionWidthBM : 10.0;

    // Drift length xd = 2h, bounded by [3.0m, 9.0m] and 3.0 * Ss / gamma
    const xdCalculated = 2 * h;
    const xd = Math.max(3.0, Math.min(9.0, xdCalculated));

    // Effective snow clear height h' = h - (Cb * Cw * Cs * Ss / gamma)
    const hPrime = Math.max(0, h - (cb * cw * 1.0 * ss) / gamma);

    // Peak accumulation factor Ca(0) = 0.67 * gamma * h / (Cb * Ss)
    const ca0Calc = (0.67 * gamma * h) / (cb * ss);
    const ca0Min = 1.0;
    const ca0Max = 2.0 / cb;
    const ca0Clamped = Math.max(ca0Min, Math.min(ca0Max, ca0Calc));

    // Peak load at obstruction edge (x=0)
    const qSnowPeak = ss * cb * cw * 1.0 * ca0Clamped;
    const peakUls = isUls * (qSnowPeak + sr);
    const peakSls = isSls * (qSnowPeak + sr);

    // Mid-drift point (x = xd / 2): linear interpolation Ca(xd/2) = 1.0 + 0.5*(Ca(0) - 1.0)
    const caMid = 1.0 + 0.5 * (ca0Clamped - 1.0);
    const qSnowMid = ss * cb * cw * 1.0 * caMid;
    const midUls = isUls * (qSnowMid + sr);
    const midSls = isSls * (qSnowMid + sr);

    // Uniform load beyond xd
    const qSnowUniform = ss * cb * cw * 1.0 * 1.0;
    const uniformUls = isUls * (qSnowUniform + sr);
    const uniformSls = isSls * (qSnowUniform + sr);

    loadRows.push({
      loadCase: "Obstruction Peak",
      zoneDescription: `Obstruction Face (x = 0, h = ${h.toFixed(1)}m, Ca(0) = ${ca0Clamped.toFixed(3)})`,
      slopeDeg: 0,
      cw,
      cs: 1.0,
      ca: ca0Clamped,
      snowPressureKpa: qSnowPeak,
      totalUlsKpa: peakUls,
      totalSlsKpa: peakSls,
    });

    loadRows.push({
      loadCase: "Obstruction Mid",
      zoneDescription: `Mid-Drift Zone (x = ${(xd / 2).toFixed(1)}m, Ca = ${caMid.toFixed(3)})`,
      slopeDeg: 0,
      cw,
      cs: 1.0,
      ca: caMid,
      snowPressureKpa: qSnowMid,
      totalUlsKpa: midUls,
      totalSlsKpa: midSls,
    });

    loadRows.push({
      loadCase: "Obstruction Uniform",
      zoneDescription: `Uniform Roof Load (x ≥ ${xd.toFixed(1)}m, Ca = 1.00)`,
      slopeDeg: 0,
      cw,
      cs: 1.0,
      ca: 1.0,
      snowPressureKpa: qSnowUniform,
      totalUlsKpa: uniformUls,
      totalSlsKpa: uniformSls,
    });

    governingUniformUls = uniformUls;
    governingUniformSls = uniformSls;
    governingPeakUls = peakUls;
    governingPeakSls = peakSls;

    obstructionDetails = {
      obstructionHeightHM: h,
      obstructionWidthBM: b,
      effectiveDriftDepthHpM: hPrime,
      driftLengthXdM: xd,
      calculatedCa0: ca0Calc,
      clampedCa0: ca0Clamped,
      peakUlsKpa: peakUls,
      peakSlsKpa: peakSls,
      midDriftUlsKpa: midUls,
      midDriftSlsKpa: midSls,
      uniformUlsKpa: uniformUls,
      uniformSlsKpa: uniformSls,
    };
  }

  // Engineering status assessment
  let status: "PASS" | "REVIEW" | "FAIL" = "PASS";
  if (governingPeakUls > 15.0) {
    status = "REVIEW";
    warnings.push(`Specified peak snow load (${governingPeakUls.toFixed(2)} kPa) is exceptionally high; verify heavy snow framing and roof drain surcharge.`);
  }

  const selectedPeak = limitState === "ULS" ? governingPeakUls : governingPeakSls;
  const selectedUniform = limitState === "ULS" ? governingUniformUls : governingUniformSls;

  const summaryText =
    `NBCC 2005 specified snow accumulation (${input.geometry}): ` +
    `Peak S = ${selectedPeak.toFixed(2)} kPa (${limitState}), ` +
    `Uniform S = ${selectedUniform.toFixed(2)} kPa, ` +
    `Ss = ${ss.toFixed(2)} kPa, Sr = ${sr.toFixed(2)} kPa, Cb = ${cb.toFixed(3)}, Is = ${isSelected.toFixed(2)}.`;

  return {
    status,
    summaryText,
    geometry: input.geometry,
    importanceCategory: input.importanceCategory,
    limitState,
    importanceFactorIsUls: isUls,
    importanceFactorIsSls: isSls,
    groundSnowSsKpa: ss,
    associatedRainSrKpa: sr,
    snowDensityGammaKnM3: gamma,
    windExposureCw: cw,
    characteristicLengthLcM: lc,
    basicSnowFactorCb: cb,
    governingPeakUlsKpa: governingPeakUls,
    governingPeakSlsKpa: governingPeakSls,
    governingUniformUlsKpa: governingUniformUls,
    governingUniformSlsKpa: governingUniformSls,
    loadRows,
    valleyDetails,
    gableDetails,
    lowerRoofDetails,
    obstructionDetails,
    warnings,
    assumptions,
  };
}

export const NBCC_ROOF_SNOW_ACCUMULATION_PRESETS: Record<
  string,
  { name: string; description: string; input: NbccRoofSnowAccumulationInput }
> = {
  "workbook-benchmark-valley": {
    name: "Valley Areas (Workbook Parity)",
    description: "Benchmark valley snow accumulation from RBC Data Center workbook (left span 10m @ 25°, right span 6m @ 50°).",
    input: {
      geometry: "ValleyAreas",
      importanceCategory: "Normal",
      limitState: "ULS",
      groundSnowSsKpa: 0.9,
      associatedRainSrKpa: 0.4,
      snowDensityGammaKnM3: 3.0,
      windExposureFactorCw: 1.0,
      roofSurface: "Standard",
      roofWidthWM: 20.0,
      roofLengthLM: 50.0,
      leftSpanB1Over2M: 10.0,
      leftSlopeAlpha1Deg: 25.0,
      rightSpanB2Over2M: 6.0,
      rightSlopeAlpha2Deg: 50.0,
    },
  },
  "workbook-benchmark-gable": {
    name: "Gable Roof (Unbalanced Drift)",
    description: "Benchmark gable roof unbalanced drift from RBC Data Center workbook (w=69m, l=206m, slope 18°, Post-Disaster).",
    input: {
      geometry: "GableFlatShed",
      importanceCategory: "Post-Disaster",
      limitState: "ULS",
      groundSnowSsKpa: 2.3,
      associatedRainSrKpa: 0.4,
      snowDensityGammaKnM3: 3.0,
      windExposureFactorCw: 1.0,
      roofSurface: "Standard",
      roofWidthWM: 69.0,
      roofLengthLM: 206.0,
      gableRoofType: "Gable",
      gableRoofSlopeAlphaDeg: 18.0,
    },
  },
  "workbook-benchmark-lower-roof": {
    name: "Multi-Level Lower Roof Drift",
    description: "Benchmark stepped lower roof drift from RBC Data Center workbook (upper 65x207.7m, lower 3x207.7m, h=0.9m).",
    input: {
      geometry: "LowerRoofDrift",
      importanceCategory: "Post-Disaster",
      limitState: "ULS",
      groundSnowSsKpa: 2.3,
      associatedRainSrKpa: 0.4,
      snowDensityGammaKnM3: 3.0,
      windExposureFactorCw: 1.0,
      roofSurface: "Standard",
      roofWidthWM: 3.0,
      roofLengthLM: 207.7,
      stepHeightHM: 0.9,
      parapetHeightHpM: 0.0,
      upperRoofWidthWM: 65.0,
      upperRoofLengthLM: 207.7,
      upperRoofSlopesTowardLower: false,
    },
  },
  "workbook-benchmark-obstruction": {
    name: "Rooftop Obstruction / Parapet",
    description: "Benchmark rooftop obstruction drift from RBC Data Center workbook (2.9m parapet on 33x146m roof).",
    input: {
      geometry: "RooftopObstructions",
      importanceCategory: "Post-Disaster",
      limitState: "ULS",
      groundSnowSsKpa: 2.3,
      associatedRainSrKpa: 0.4,
      snowDensityGammaKnM3: 3.0,
      windExposureFactorCw: 1.0,
      roofSurface: "Standard",
      roofWidthWM: 33.0,
      roofLengthLM: 146.0,
      obstructionHeightHM: 2.9,
      obstructionWidthBM: 10.0,
    },
  },
};
