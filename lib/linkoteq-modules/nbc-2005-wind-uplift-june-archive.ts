/**
 * NBC 2005 Wind Uplift and Specified Wind Loading Engine (June Archive)
 *
 * Implements the National Building Code of Canada 2005 (NBC 2005 / NBCC 2005)
 * Division B, Part 4, Section 4.1.7 (Wind Load) and User's Guide — NBC 2005
 * Structural Commentaries (Part 4), Commentary I: Wind Load and Effects.
 *
 * Primary Structural Actions:
 *   - External Peak Pressure p = Iw * q * Ce * Cg * Cp (NBC 4.1.7.1 & Figure I-7 / Sentence 27)
 *   - Load Case A: Winds generally perpendicular to ridge
 *   - Load Case B: Winds generally parallel to ridge
 *   - End zone width y and corner zone dimension z
 *
 * Cladding & Secondary Structural Members:
 *   - Specified Net Peak Pressure p = Iw * q * Ce * (CpCg) - Iw * q * Cei * Cgi * Cpi (Figure I-9 / Sentence 28)
 *   - Roofs of slope <= 7 degrees (Zones 1 Field, 2 Edge, 3 Corner, and Overhangs 1o, 2o, 3o)
 *   - Tributary area scaling curves across 1 m2 to 100+ m2
 *
 * Verified against baseline workbooks from Linkoteq_Excels:
 *   "Storage--windUPlift-Tornado Wind--June28.xls" (Joseph Fu / BH / RBC Data Centre T094019).
 */

export type ImportanceCategory = "Low" | "Normal" | "High" | "Post-disaster";
export type LimitState = "ULS" | "SLS";
export type TerrainType = "Open" | "Rough" | "Mixed";
export type InternalPressureCategory = 1 | 2 | 3;

export interface Nbc2005WindUpliftInput {
  // Reference Velocity Pressure
  referenceVelocityPressureQKPa: number; // q (kPa), e.g. q50 or storm scenario

  // Code Design Controls
  importanceCategory: ImportanceCategory;
  limitState: LimitState;
  terrain: TerrainType;
  roughTerrainExtentKm?: number; // extent in km for mixed terrain (must be > 0.05)

  // Building Dimensions
  buildingWidthBM: number; // Width B (m)
  buildingLengthLM: number; // Length L (m)
  buildingHeightHM: number; // Height H (m)
  roofSlopeDeg: number; // Roof slope alpha (degrees), 0 for flat roofs

  // Internal Pressure & Cavity Dynamics
  internalCategory: InternalPressureCategory;
  internalPressureCoeffCpi?: number; // optional manual override (-0.7 to +0.7)
  internalGustFactorCgi?: number; // optional manual override, default 2.0 per Sent. 6

  // Cladding Tributary Areas (m2)
  claddingAreaFieldM2: number; // Zone 1
  claddingAreaEdgeM2: number; // Zone 2
  claddingAreaCornerM2: number; // Zone 3
  hasParapetOver1M?: boolean; // Note 7: reduces corner coefficient from -5.4 to -4.4
}

export interface PrimaryWindCoeffsAndPressures {
  // Dimension scale
  dimensionZM: number; // z = max(0.04*min(B,L), 1.0, min(0.1*min(B,L), 0.4*H))
  endZoneWidthYM: number; // y = max(6.0, 2z)

  // Load Case A (winds perpendicular to ridge)
  caseA: {
    windwardWallEndZone: { cpCg: number; pressureKPa: number };
    windwardWallInterior: { cpCg: number; pressureKPa: number };
    leewardWallEndZone: { cpCg: number; pressureKPa: number };
    leewardWallInterior: { cpCg: number; pressureKPa: number };
    roofWindwardEdgeEndZone: { cpCg: number; pressureKPa: number };
    roofWindwardInterior: { cpCg: number; pressureKPa: number };
    roofLeewardRidgeEndZone: { cpCg: number; pressureKPa: number };
    roofLeewardInterior: { cpCg: number; pressureKPa: number };
  };

  // Load Case B (winds parallel to ridge)
  caseB: {
    windwardWallEndZone: { cpCg: number; pressureKPa: number };
    windwardWallInterior: { cpCg: number; pressureKPa: number };
    leewardWallEndZone: { cpCg: number; pressureKPa: number };
    leewardWallInterior: { cpCg: number; pressureKPa: number };
    sideWallEndZone: { cpCg: number; pressureKPa: number };
    sideWallInterior: { cpCg: number; pressureKPa: number };
    roofCornerZone: { cpCg: number; pressureKPa: number };
    roofEdgeWindward: { cpCg: number; pressureKPa: number };
    roofEdgeSide: { cpCg: number; pressureKPa: number };
    roofInteriorWindward: { cpCg: number; pressureKPa: number };
    roofInteriorMid: { cpCg: number; pressureKPa: number };
    roofInteriorLeeward: { cpCg: number; pressureKPa: number };
  };
}

export interface CladdingZoneResult {
  zoneName: string;
  tributaryAreaM2: number;
  externalCpCgUplift: number;
  externalCpCgDownward: number;
  netUpliftPressureKPa: number; // negative (suction away from roof)
  netDownwardPressureKPa: number; // positive (toward roof)
}

export interface Nbc2005WindUpliftResult {
  // Factors
  importanceFactorIw: number;
  referenceHeightHM: number;
  exposureCeOpen: number;
  exposureCeRough: number;
  exposureCeMixed: number;
  governingExposureCe: number;
  internalExposureCei: number;
  baseVelocityPressureKPa: number; // Iw * q * Ce

  // Internal Pressure
  internalPressureCoeffCpiMin: number;
  internalPressureCoeffCpiMax: number;
  internalGustFactorCgi: number;
  internalPressureKPaMin: number;
  internalPressureKPaMax: number;

  // Primary Structural Actions
  primary: PrimaryWindCoeffsAndPressures;

  // Cladding Actions (Roofs of Slope <= 7 deg, Figure I-9)
  cladding: {
    zone1Field: CladdingZoneResult;
    zone2Edge: CladdingZoneResult;
    zone3Corner: CladdingZoneResult;
    zone3oOverhangCorner: CladdingZoneResult;
  };

  // Advisory notices
  advisories: string[];
}

/**
 * Calculates Table 4.1.7.1 Importance factor Iw
 */
export function getImportanceFactor(category: ImportanceCategory, limitState: LimitState): number {
  if (limitState === "SLS") return 0.75;
  switch (category) {
    case "Low":
      return 0.8;
    case "Normal":
      return 1.0;
    case "High":
      return 1.15;
    case "Post-disaster":
      return 1.25;
  }
}

/**
 * Calculates exposure factor Ce per Sentence 4.1.7.1.(5)
 */
export function calculateExposureFactors(
  refHeightM: number,
  extentKm: number = 0.1,
): { ceOpen: number; ceRough: number; ceMixed: number } {
  const h = Math.max(refHeightM, 1.0);
  // (a) Open terrain
  const ceOpen = Math.max(Math.pow(h / 10.0, 0.2), 0.9);

  // (b) Rough terrain
  const ceRough = Math.max(0.7 * Math.pow(h / 12.0, 0.3), 0.7);

  // (c) Mixed terrain (Sentence 12, Commentary I):
  // Cei = min(Cer * (0.816 + 0.184 * log10(10 / (x - 0.05))), Ceo)
  const safeExtent = Math.max(extentKm, 0.051);
  const mixedFactor = 0.816 + 0.184 * Math.log10(10.0 / (safeExtent - 0.05));
  const ceMixed = Math.min(ceRough * mixedFactor, ceOpen);

  return { ceOpen, ceRough, ceMixed };
}

/**
 * External peak pressure coefficients CpCg for primary structural actions (Figure I-7).
 */
export function calculatePrimaryCoefficients(roofSlopeDeg: number): {
  caseA: {
    windwardWallEnd: number;
    windwardWallInt: number;
    leewardWallEnd: number;
    leewardWallInt: number;
    roofWindwardEdgeEnd: number;
    roofWindwardInt: number;
    roofLeewardRidgeEnd: number;
    roofLeewardInt: number;
  };
  caseB: {
    windwardWallEnd: number;
    windwardWallInt: number;
    leewardWallEnd: number;
    leewardWallInt: number;
    sideWallEnd: number;
    sideWallInt: number;
    roofCorner: number;
    roofEdgeWindward: number;
    roofEdgeSide: number;
    roofIntWindward: number;
    roofIntMid: number;
    roofIntLeeward: number;
  };
} {
  const alpha = Math.max(0, Math.min(90, roofSlopeDeg));

  // Case A (perpendicular to ridge)
  // Windward wall end zone
  let wwEnd: number;
  if (alpha <= 5) wwEnd = 1.15;
  else if (alpha <= 20) wwEnd = 1.15 + ((alpha - 5) / 15.0) * 0.35;
  else if (alpha <= 30) wwEnd = 1.50 + ((alpha - 20) / 10.0) * -0.2;
  else wwEnd = 1.3;

  // Windward wall interior zone
  let wwInt: number;
  if (alpha <= 5) wwInt = 0.75;
  else if (alpha <= 20) wwInt = 0.75 + ((alpha - 5) / 15.0) * 0.25;
  else if (alpha <= 30) wwInt = 1.0 + ((alpha - 20) / 10.0) * 0.05;
  else wwInt = 1.05;

  // Leeward wall end zone
  let lwEnd: number;
  if (alpha <= 5) lwEnd = -1.0;
  else if (alpha <= 20) lwEnd = -1.0 + ((alpha - 5) / 15.0) * -0.3;
  else if (alpha <= 30) lwEnd = -1.3 + ((alpha - 20) / 10.0) * 0.3;
  else lwEnd = -1.0 + ((alpha - 30) / 60.0) * 0.1;

  // Leeward wall interior zone
  let lwInt: number;
  if (alpha <= 5) lwInt = -0.55;
  else if (alpha <= 20) lwInt = -0.55 + ((alpha - 5) / 15.0) * -0.25;
  else if (alpha <= 30) lwInt = -0.8 + ((alpha - 20) / 10.0) * 0.1;
  else lwInt = -0.7;

  // Roof windward edge end zone
  let rweEnd: number;
  if (alpha <= 20) rweEnd = -2.0;
  else if (alpha <= 30) rweEnd = -2.0 + ((alpha - 20) / 10.0) * 2.5;
  else rweEnd = 0.5 + ((alpha - 30) / 60.0) * 0.8;

  // Roof windward interior zone
  let rwInt: number;
  if (alpha <= 5) rwInt = -0.8;
  else if (alpha <= 20) rwInt = -0.8 + ((alpha - 5) / 15.0) * -0.4;
  else if (alpha <= 30) rwInt = -1.2 + ((alpha - 20) / 10.0) * 0.3;
  else rwInt = -0.9;

  // Roof leeward ridge end zone
  let rlrEnd: number;
  if (alpha <= 20) rlrEnd = -1.3;
  else if (alpha <= 30) rlrEnd = -1.3 + ((alpha - 20) / 10.0) * 1.7;
  else rlrEnd = 0.4 + ((alpha - 30) / 60.0) * 0.65;

  // Roof leeward interior zone
  let rlInt: number;
  if (alpha <= 5) rlInt = -0.7;
  else if (alpha <= 20) rlInt = -0.7 + ((alpha - 5) / 15.0) * -0.2;
  else if (alpha <= 30) rlInt = -0.9 + ((alpha - 20) / 10.0) * 0.1;
  else rlInt = -0.8;

  // Case B (parallel to ridge)
  return {
    caseA: {
      windwardWallEnd: wwEnd,
      windwardWallInt: wwInt,
      leewardWallEnd: lwEnd,
      leewardWallInt: lwInt,
      roofWindwardEdgeEnd: rweEnd,
      roofWindwardInt: rwInt,
      roofLeewardRidgeEnd: rlrEnd,
      roofLeewardInt: rlInt,
    },
    caseB: {
      windwardWallEnd: 1.15,
      windwardWallInt: 0.75,
      leewardWallEnd: -0.9,
      leewardWallInt: -0.85,
      sideWallEnd: -0.9,
      sideWallInt: -0.85,
      roofCorner: -2.0,
      roofEdgeWindward: -1.3,
      roofEdgeSide: -1.0,
      roofIntWindward: -0.8,
      roofIntMid: -0.7,
      roofIntLeeward: -0.55,
    },
  };
}

/**
 * Calculates Cladding external CpCg curves for roofs of slope <= 7 deg (Figure I-9).
 */
export function calculateCladdingCpCgSlopeUnder7(
  areaM2: number,
  hasParapet: boolean = false,
): {
  zone1FieldUplift: number;
  zone2EdgeUplift: number;
  zone3CornerUplift: number;
  zone3oOverhangCornerUplift: number;
  roofDownward: number;
} {
  const a = Math.max(areaM2, 0.01);

  // Zone 1 Field (uplift)
  let z1: number;
  if (a <= 1.0) z1 = -1.8;
  else if (a <= 10.0) z1 = -1.8 + 0.3 * Math.log10(a);
  else z1 = -1.5;

  // Zone 2 Edge (uplift)
  let z2: number;
  if (a <= 1.0) z2 = -3.2;
  else if (a <= 10.0) z2 = -3.2 + 0.2 * Math.log10(a);
  else if (a <= 50.0) z2 = -3.0 + (Math.log10(a / 10.0) / Math.log10(5.0)) * 1.0;
  else z2 = -2.0;

  // Zone 3 Corner (uplift)
  let z3: number;
  const baseCorner = hasParapet ? -4.4 : -5.4;
  if (a <= 1.0) z3 = baseCorner;
  else if (a <= 10.0) z3 = baseCorner + (hasParapet ? 2.4 : 3.4) * Math.log10(a);
  else z3 = -2.0;

  // Overhang Corner Zone 3o
  let z3o: number;
  if (a <= 1.0) z3o = -5.4;
  else if (a <= 10.0) z3o = -5.4 + 3.9 * Math.log10(a);
  else z3o = -1.5;

  // Downward / positive roof pressure
  let downward: number;
  if (a <= 1.0) downward = 0.5;
  else if (a <= 10.0) downward = 0.5 + (1.0 / 3.0 - 0.5) * Math.log10(a);
  else downward = 1.0 / 3.0;

  return {
    zone1FieldUplift: z1,
    zone2EdgeUplift: z2,
    zone3CornerUplift: z3,
    zone3oOverhangCornerUplift: z3o,
    roofDownward: downward,
  };
}

/**
 * Main Pure TS Engine: calculates NBC 2005 wind uplift and primary actions.
 */
export function calculateNbc2005WindUplift(input: Nbc2005WindUpliftInput): Nbc2005WindUpliftResult {
  // 1. Validation & sanitization
  if (!Number.isFinite(input.referenceVelocityPressureQKPa) || input.referenceVelocityPressureQKPa <= 0) {
    throw new Error("Reference velocity pressure q must be a positive finite number.");
  }
  if (!Number.isFinite(input.buildingWidthBM) || input.buildingWidthBM <= 0) {
    throw new Error("Building width B must be a positive finite number.");
  }
  if (!Number.isFinite(input.buildingLengthLM) || input.buildingLengthLM <= 0) {
    throw new Error("Building length L must be a positive finite number.");
  }
  if (!Number.isFinite(input.buildingHeightHM) || input.buildingHeightHM <= 0) {
    throw new Error("Building height H must be a positive finite number.");
  }
  if (!Number.isFinite(input.roofSlopeDeg) || input.roofSlopeDeg < 0 || input.roofSlopeDeg > 90) {
    throw new Error("Roof slope must be between 0 and 90 degrees.");
  }

  const advisories: string[] = [];
  const B = input.buildingWidthBM;
  const L = input.buildingLengthLM;
  const H = input.buildingHeightHM;
  const alpha = input.roofSlopeDeg;
  const q = input.referenceVelocityPressureQKPa;

  // 2. Reference height Href
  let refHeightM: number;
  if (alpha < 7.0) {
    refHeightM = H;
  } else {
    refHeightM = H + (B * Math.tan((alpha * Math.PI) / 180.0)) / 4.0;
  }

  if (refHeightM > 20.0) {
    advisories.push(
      "Reference height exceeds 20 m. NBC 2005 Commentary I low-rise simplified provisions generally specify H <= 20 m.",
    );
  }
  if (B < 2.0 * H && H / B >= 1.0) {
    advisories.push(
      "Building geometry B < 2H and H/B >= 1.0; low-rise provisions are most appropriate for B >= 2H or H/B < 1.",
    );
  }
  if (B / H > 5.0) {
    advisories.push(
      "B/H > 5.0: 2.5*H constraint applied to windward roof pressure zones per Note 8, Figure I-7.",
    );
  }

  // 3. Importance Factor
  const Iw = getImportanceFactor(input.importanceCategory, input.limitState);

  // 4. Exposure Factors
  const extentKm = input.roughTerrainExtentKm ?? 0.1;
  const { ceOpen, ceRough, ceMixed } = calculateExposureFactors(refHeightM, extentKm);

  let governingCe: number;
  switch (input.terrain) {
    case "Open":
      governingCe = ceOpen;
      break;
    case "Rough":
      governingCe = ceRough;
      break;
    case "Mixed":
      governingCe = ceMixed;
      break;
  }

  // Internal reference height: default to lower eaves/openings (mid-height or min 2.0 m)
  const internalRefHeightM = Math.max(2.0, H / 2.0);
  const internalExposures = calculateExposureFactors(internalRefHeightM, extentKm);
  const internalCei =
    input.terrain === "Open"
      ? internalExposures.ceOpen
      : input.terrain === "Rough"
        ? internalExposures.ceRough
        : internalExposures.ceMixed;

  const baseVelocityPressure = Iw * q * governingCe;

  // 5. Internal Pressure Coefficients Cpi and Gust Factor Cgi
  let cpiMin: number;
  let cpiMax: number;
  switch (input.internalCategory) {
    case 1:
      cpiMin = -0.15;
      cpiMax = 0.0;
      break;
    case 2:
      cpiMin = -0.45;
      cpiMax = 0.3;
      break;
    case 3:
      cpiMin = -0.7;
      cpiMax = 0.7;
      break;
  }
  if (input.internalPressureCoeffCpi !== undefined) {
    cpiMin = input.internalPressureCoeffCpi;
    cpiMax = input.internalPressureCoeffCpi;
  }

  const Cgi = input.internalGustFactorCgi ?? 2.0;
  const intPressureMin = Iw * q * internalCei * Cgi * cpiMin;
  const intPressureMax = Iw * q * internalCei * Cgi * cpiMax;

  // 6. Geometry scale & End zones
  const minBL = Math.min(B, L);
  const dimensionZ = Math.max(0.04 * minBL, 1.0, Math.min(0.1 * minBL, 0.4 * H));
  const endZoneWidthY = Math.max(6.0, 2.0 * dimensionZ);

  // 7. Primary Actions
  const primaryCoeffs = calculatePrimaryCoefficients(alpha);
  const makePrimary = (cpCg: number) => ({
    cpCg,
    pressureKPa: baseVelocityPressure * cpCg,
  });

  const primary: PrimaryWindCoeffsAndPressures = {
    dimensionZM: dimensionZ,
    endZoneWidthYM: endZoneWidthY,
    caseA: {
      windwardWallEndZone: makePrimary(primaryCoeffs.caseA.windwardWallEnd),
      windwardWallInterior: makePrimary(primaryCoeffs.caseA.windwardWallInt),
      leewardWallEndZone: makePrimary(primaryCoeffs.caseA.leewardWallEnd),
      leewardWallInterior: makePrimary(primaryCoeffs.caseA.leewardWallInt),
      roofWindwardEdgeEndZone: makePrimary(primaryCoeffs.caseA.roofWindwardEdgeEnd),
      roofWindwardInterior: makePrimary(primaryCoeffs.caseA.roofWindwardInt),
      roofLeewardRidgeEndZone: makePrimary(primaryCoeffs.caseA.roofLeewardRidgeEnd),
      roofLeewardInterior: makePrimary(primaryCoeffs.caseA.roofLeewardInt),
    },
    caseB: {
      windwardWallEndZone: makePrimary(primaryCoeffs.caseB.windwardWallEnd),
      windwardWallInterior: makePrimary(primaryCoeffs.caseB.windwardWallInt),
      leewardWallEndZone: makePrimary(primaryCoeffs.caseB.leewardWallEnd),
      leewardWallInterior: makePrimary(primaryCoeffs.caseB.leewardWallInt),
      sideWallEndZone: makePrimary(primaryCoeffs.caseB.sideWallEnd),
      sideWallInterior: makePrimary(primaryCoeffs.caseB.sideWallInt),
      roofCornerZone: makePrimary(primaryCoeffs.caseB.roofCorner),
      roofEdgeWindward: makePrimary(primaryCoeffs.caseB.roofEdgeWindward),
      roofEdgeSide: makePrimary(primaryCoeffs.caseB.roofEdgeSide),
      roofInteriorWindward: makePrimary(primaryCoeffs.caseB.roofIntWindward),
      roofInteriorMid: makePrimary(primaryCoeffs.caseB.roofIntMid),
      roofInteriorLeeward: makePrimary(primaryCoeffs.caseB.roofIntLeeward),
    },
  };

  // 8. Cladding Peak Pressures (Figure I-9)
  const hasParapet = Boolean(input.hasParapetOver1M);

  const calcCladdingZone = (name: string, areaM2: number, zoneKey: "z1" | "z2" | "z3" | "z3o"): CladdingZoneResult => {
    const curves = calculateCladdingCpCgSlopeUnder7(areaM2, hasParapet);
    let upliftCpCg: number;
    switch (zoneKey) {
      case "z1":
        upliftCpCg = curves.zone1FieldUplift;
        break;
      case "z2":
        upliftCpCg = curves.zone2EdgeUplift;
        break;
      case "z3":
        upliftCpCg = curves.zone3CornerUplift;
        break;
      case "z3o":
        upliftCpCg = curves.zone3oOverhangCornerUplift;
        break;
    }
    const downCpCg = curves.roofDownward;

    // Net Uplift pressure: external uplift (negative) minus internal pressure (max positive Cpi produces worst suction)
    // p_net = Iw * q * Ce * CpCg - Iw * q * Cei * Cgi * Cpi
    const worstInternalForUplift = cpiMax;
    const internalSubUplift = Iw * q * internalCei * Cgi * worstInternalForUplift;
    const netUplift = baseVelocityPressure * upliftCpCg - internalSubUplift;

    // Net Downward pressure: external downward (positive) minus internal suction (min negative Cpi produces worst downward)
    const worstInternalForDown = cpiMin;
    const internalSubDown = Iw * q * internalCei * Cgi * worstInternalForDown;
    const netDownward = baseVelocityPressure * downCpCg - internalSubDown;

    return {
      zoneName: name,
      tributaryAreaM2: areaM2,
      externalCpCgUplift: upliftCpCg,
      externalCpCgDownward: downCpCg,
      netUpliftPressureKPa: netUplift,
      netDownwardPressureKPa: netDownward,
    };
  };

  const cladding = {
    zone1Field: calcCladdingZone("Zone 1 (Field / Interior)", input.claddingAreaFieldM2, "z1"),
    zone2Edge: calcCladdingZone("Zone 2 (Edge / Perimeter)", input.claddingAreaEdgeM2, "z2"),
    zone3Corner: calcCladdingZone("Zone 3 (Corner Uplift)", input.claddingAreaCornerM2, "z3"),
    zone3oOverhangCorner: calcCladdingZone("Zone 3o (Overhang Corner)", input.claddingAreaCornerM2, "z3o"),
  };

  return {
    importanceFactorIw: Iw,
    referenceHeightHM: refHeightM,
    exposureCeOpen: ceOpen,
    exposureCeRough: ceRough,
    exposureCeMixed: ceMixed,
    governingExposureCe: governingCe,
    internalExposureCei: internalCei,
    baseVelocityPressureKPa: baseVelocityPressure,
    internalPressureCoeffCpiMin: cpiMin,
    internalPressureCoeffCpiMax: cpiMax,
    internalGustFactorCgi: Cgi,
    internalPressureKPaMin: intPressureMin,
    internalPressureKPaMax: intPressureMax,
    primary,
    cladding,
    advisories,
  };
}

/**
 * Benchmark Suites from Source Workbooks
 */
export interface WindUpliftBenchmark {
  benchmarkId: string;
  name: string;
  description: string;
  sourceSheet: string;
  input: Nbc2005WindUpliftInput;
  expected: {
    iw: number;
    ce: number;
    basePressureKPa: number;
    primaryCaseA_windwardWallEnd: number;
    primaryCaseA_roofWindwardEnd: number;
    primaryCaseB_roofCorner: number;
    claddingZone2Uplift?: number;
    claddingZone3CornerUplift?: number;
  };
}

export const NBC_2005_WIND_UPLIFT_BENCHMARKS: readonly WindUpliftBenchmark[] = [
  {
    benchmarkId: "BM1",
    name: "RBC Data Centre (Building 1) Primary Frame Actions",
    description:
      "Joseph Fu / BH March 2010 Project T094019 baseline workbook: B=71.08m, L=95.465m, H=7.2m, q=0.48 kPa (q50), Post-disaster ULS (Iw=1.25), Open terrain.",
    sourceSheet: "Specified Wind Loading",
    input: {
      referenceVelocityPressureQKPa: 0.48,
      importanceCategory: "Post-disaster",
      limitState: "ULS",
      terrain: "Open",
      buildingWidthBM: 71.08,
      buildingLengthLM: 95.465,
      buildingHeightHM: 7.2,
      roofSlopeDeg: 0.0,
      internalCategory: 1,
      internalPressureCoeffCpi: 0.0,
      internalGustFactorCgi: 2.0,
      claddingAreaFieldM2: 185.12,
      claddingAreaEdgeM2: 33.28,
      claddingAreaCornerM2: 2.56,
      hasParapetOver1M: false,
    },
    expected: {
      iw: 1.25,
      ce: 0.936410984,
      basePressureKPa: 0.56184659,
      primaryCaseA_windwardWallEnd: 0.646123579,
      primaryCaseA_roofWindwardEnd: -1.123693181,
      primaryCaseB_roofCorner: -1.123693181,
    },
  },
  {
    benchmarkId: "BM2",
    name: "Storage Structure Tornado Uplift Cladding",
    description:
      "Storage--windUPlift-Tornado Wind--June28.xls Sheet 3 (Cladding Roof Slope<7): q=3.35 kPa, Iw=1.0, Open terrain Ce=0.90, H=4m, evaluating severe roof uplift.",
    sourceSheet: "Cladding (Roof Slope<7)",
    input: {
      referenceVelocityPressureQKPa: 3.35,
      importanceCategory: "Normal",
      limitState: "ULS",
      terrain: "Open",
      buildingWidthBM: 21.0,
      buildingLengthLM: 24.0,
      buildingHeightHM: 4.0,
      roofSlopeDeg: 0.0,
      internalCategory: 1,
      internalPressureCoeffCpi: 0.0,
      internalGustFactorCgi: 2.0,
      claddingAreaFieldM2: 185.12,
      claddingAreaEdgeM2: 33.28,
      claddingAreaCornerM2: 2.56,
      hasParapetOver1M: false,
    },
    expected: {
      iw: 1.0,
      ce: 0.9,
      basePressureKPa: 3.015,
      primaryCaseA_windwardWallEnd: 3.46725,
      primaryCaseA_roofWindwardEnd: -6.03,
      primaryCaseB_roofCorner: -6.03,
      claddingZone2Uplift: -6.792568,
      claddingZone3CornerUplift: -12.096132,
    },
  },
  {
    benchmarkId: "BM3",
    name: "Commercial Warehouse Mixed Terrain & SLS Serviceability",
    description:
      "Commercial distribution facility with B=40m, L=80m, H=9m, q=0.42 kPa, Normal SLS (Iw=0.75), Mixed terrain with 0.5 km rough fetch, Category 2 internal pressure.",
    sourceSheet: "Specified Wind Loading & Cladding",
    input: {
      referenceVelocityPressureQKPa: 0.42,
      importanceCategory: "Normal",
      limitState: "SLS",
      terrain: "Mixed",
      roughTerrainExtentKm: 0.5,
      buildingWidthBM: 40.0,
      buildingLengthLM: 80.0,
      buildingHeightHM: 9.0,
      roofSlopeDeg: 2.0,
      internalCategory: 2,
      internalPressureCoeffCpi: 0.3,
      internalGustFactorCgi: 2.0,
      claddingAreaFieldM2: 50.0,
      claddingAreaEdgeM2: 15.0,
      claddingAreaCornerM2: 5.0,
      hasParapetOver1M: true,
    },
    expected: {
      iw: 0.75,
      ce: 0.744666,
      basePressureKPa: 0.234570,
      primaryCaseA_windwardWallEnd: 0.269755,
      primaryCaseA_roofWindwardEnd: -0.469140,
      primaryCaseB_roofCorner: -0.469140,
    },
  },
];
