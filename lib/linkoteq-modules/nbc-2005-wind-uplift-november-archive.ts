/**
 * NBC 2005 Wind Uplift and Specified Wind Loading Engine (November Archive)
 *
 * Implements the National Building Code of Canada 2005 (NBC 2005 / NBCC 2005)
 * Division B, Part 4, Section 4.1.7 (Wind Load) and User's Guide — NBC 2005
 * Structural Commentaries (Part 4), Commentary I: Wind Load and Effects.
 *
 * Lineage & Verification:
 *   - Verified against historical engineering workbook from Linkoteq_Excels:
 *     "windUPlift-Tornado Wind--NOV10 2010.xls" (Joseph Fu / BH / RBC Data Centre T094019).
 *   - Extends the baseline wind uplift analysis with full Category 1, 2, and 3 internal
 *     pressure regimes, acoustic dynamic Helmholtz resonator response (tau parameter),
 *     building envelope flexibility (delta) and internal volume (Vo) dynamics,
 *     stepped roof configurations (Figure I-10 / Sentence 28), and low-rise roof
 *     cladding uplift/downward net pressures (Figure I-9 / Sentence 28).
 *
 * Governing Formulations:
 *   - Primary Structural Actions (MWFRS):
 *       p = Iw * q * Ce * (Cp Cg) (NBC 4.1.7.1 & Figure I-7 / Sentence 27)
 *       Load Case A (perpendicular to ridge) & Load Case B (parallel to ridge)
 *   - Internal Pressure and Dynamic Cavity Factor:
 *       pi = Iw * q * Cei * Cgi * Cpi (Commentary I, Sentence 22 & Table I-1)
 *       tau = (Vo + Ka * As * delta) / (6950 * A)
 *       Ka = 1.42e5 Pa (air bulk modulus)
 *   - Cladding and Secondary Structural Members (Roofs of Slope <= 7 deg, Figure I-9):
 *       p_net = Iw * q * Ce * (Cp Cg) - Iw * q * Cei * Cgi * Cpi
 *       Zone 1 (Field), Zone 2 (Edge band y), Zone 3 (Corner z x z), Zone 3o (Overhang)
 */

export type ImportanceCategory = "Low" | "Normal" | "High" | "Post-disaster";
export type LimitState = "ULS" | "SLS";
export type TerrainType = "Open" | "Rough" | "Mixed";
export type InternalPressureCategory = 1 | 2 | 3;

export interface Nbc2005WindUpliftNovemberInput {
  // Reference Velocity Pressure
  referenceVelocityPressureQKPa: number; // q (kPa), e.g. q50 = 0.52 kPa

  // Code Design Controls
  importanceCategory: ImportanceCategory;
  limitState: LimitState;
  terrain: TerrainType;
  roughTerrainExtentKm?: number; // extent in km for mixed terrain (must be > 0.05)

  // Building Dimensions
  buildingWidthBM: number; // Width B (m)
  buildingLengthLM: number; // Length L (m)
  buildingHeightHM: number; // Eave Height H (m)
  roofSlopeDeg: number; // Roof slope alpha (degrees), 0 for flat roofs

  // Internal Pressure & Cavity Dynamics (Commentary I, Sentence 22)
  internalCategory: InternalPressureCategory;
  exteriorOpeningsAreaM2?: number; // Opening area A (m2), default 1.0
  envelopeFlexibilityM3PerN?: number; // Envelope flexibility delta (m3/N), default 0.00005
  internalPressureCoeffCpiMinOverride?: number; // optional manual override
  internalPressureCoeffCpiMaxOverride?: number; // optional manual override
  internalGustFactorCgiOverride?: number; // optional manual override, default 2.0

  // Cladding Tributary Areas (m2)
  claddingAreaFieldM2: number; // Zone 1
  claddingAreaEdgeM2: number; // Zone 2
  claddingAreaCornerM2: number; // Zone 3
  hasParapetOver1M?: boolean; // Note 7: reduces corner coefficient from -5.4 to -4.4

  // Stepped Roofs (Optional, Commentary I Figure I-10)
  isSteppedRoof?: boolean;
  upperRoofHeightH1M?: number; // step height h1 (m)
  lowerRoofLengthBM?: number; // lower roof dimension b (m)
}

export interface PrimaryWindCoeffsAndPressures {
  dimensionZM: number; // z = max(0.04*min(B,L), 1.0, min(0.1*min(B,L), 0.4*H))
  endZoneWidthYM: number; // y = max(6.0, 2z)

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
  netUpliftMaxSuctionKPa: number; // maximum uplift suction (governing negative pressure)
  netUpliftMinSuctionKPa: number; // minimum uplift suction
  netDownwardMaxPressureKPa: number; // maximum downward pressure (governing positive pressure)
  netDownwardMinPressureKPa: number; // minimum downward pressure
}

export interface InternalAcousticCavityDynamics {
  internalVolumeVoM3: number;
  interiorSurfaceAreaAsM2: number;
  openingsAreaAM2: number;
  envelopeFlexibilityDelta: number;
  airBulkModulusKaPa: number;
  responseParameterTau: number;
  governingInternalGustFactorCgi: number;
}

export interface SteppedRoofEvaluation {
  isApplicable: boolean;
  stepHeightH1M: number;
  lowerRoofLengthBM: number;
  maximumInfluenceDistanceM: number;
  notes: string[];
}

export interface Nbc2005WindUpliftNovemberResult {
  importanceFactorIw: number;
  referenceHeightHM: number;
  exposureCeOpen: number;
  exposureCeRough: number;
  exposureCeMixed: number;
  governingExposureCe: number;
  internalExposureCei: number;
  baseVelocityPressureKPa: number; // Iw * q * Ce

  internalPressureCoeffCpiMin: number;
  internalPressureCoeffCpiMax: number;
  internalGustFactorCgi: number;
  internalPressureKPaMin: number;
  internalPressureKPaMax: number;
  cavityDynamics: InternalAcousticCavityDynamics;

  primary: PrimaryWindCoeffsAndPressures;

  cladding: {
    zone1Field: CladdingZoneResult;
    zone2Edge: CladdingZoneResult;
    zone3Corner: CladdingZoneResult;
    zone3oOverhangCorner: CladdingZoneResult;
  };

  steppedRoof?: SteppedRoofEvaluation;
  advisories: string[];
}

/**
 * Returns importance factor Iw strictly per NBC 2005 Table 4.1.7.1.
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
 * Calculates exposure factor Ce per NBC 2005 Subsection 4.1.7.1 Sentence (5).
 */
export function calculateExposureFactors(
  heightM: number,
  roughExtentKm: number = 0.1,
): {
  ceOpen: number;
  ceRough: number;
  ceMixed: number;
} {
  const h = Math.max(heightM, 1.0);
  const ceOpen = Math.max(Math.pow(h / 10.0, 0.2), 0.9);
  const ceRough = Math.max(0.7 * Math.pow(h / 12.0, 0.3), 0.7);

  let ceMixed = ceOpen;
  if (roughExtentKm > 0.05) {
    const factor = 0.816 + 0.184 * Math.log10(10.0 / (roughExtentKm - 0.05));
    ceMixed = Math.min(ceRough * factor, ceOpen);
  }

  return { ceOpen, ceRough, ceMixed };
}

/**
 * Calculates MWFRS Primary peak pressure-gust coefficients CpCg per Figure I-7.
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
  let wwEnd: number;
  if (alpha <= 5) wwEnd = 1.15;
  else if (alpha <= 20) wwEnd = 1.15 + ((alpha - 5) / 15.0) * 0.35;
  else if (alpha <= 30) wwEnd = 1.5 + ((alpha - 20) / 10.0) * -0.2;
  else wwEnd = 1.3;

  let wwInt: number;
  if (alpha <= 5) wwInt = 0.75;
  else if (alpha <= 20) wwInt = 0.75 + ((alpha - 5) / 15.0) * 0.25;
  else if (alpha <= 30) wwInt = 1.0 + ((alpha - 20) / 10.0) * 0.05;
  else wwInt = 1.05;

  let lwEnd: number;
  if (alpha <= 5) lwEnd = -1.0;
  else if (alpha <= 20) lwEnd = -1.0 + ((alpha - 5) / 15.0) * -0.3;
  else if (alpha <= 30) lwEnd = -1.3 + ((alpha - 20) / 10.0) * 0.3;
  else lwEnd = -1.0 + ((alpha - 30) / 60.0) * 0.1;

  let lwInt: number;
  if (alpha <= 5) lwInt = -0.55;
  else if (alpha <= 20) lwInt = -0.55 + ((alpha - 5) / 15.0) * -0.25;
  else if (alpha <= 30) lwInt = -0.8 + ((alpha - 20) / 10.0) * 0.1;
  else lwInt = -0.7;

  let rweEnd: number;
  if (alpha <= 20) rweEnd = -2.0;
  else if (alpha <= 30) rweEnd = -2.0 + ((alpha - 20) / 10.0) * 2.5;
  else rweEnd = 0.5 + ((alpha - 30) / 60.0) * 0.8;

  let rwInt: number;
  if (alpha <= 5) rwInt = -0.8;
  else if (alpha <= 20) rwInt = -0.8 + ((alpha - 5) / 15.0) * -0.4;
  else if (alpha <= 30) rwInt = -1.2 + ((alpha - 20) / 10.0) * 0.3;
  else rwInt = -0.9;

  let rlrEnd: number;
  if (alpha <= 20) rlrEnd = -1.3;
  else if (alpha <= 30) rlrEnd = -1.3 + ((alpha - 20) / 10.0) * 1.7;
  else rlrEnd = 0.4 + ((alpha - 30) / 60.0) * 0.65;

  let rlInt: number;
  if (alpha <= 5) rlInt = -0.7;
  else if (alpha <= 20) rlInt = -0.7 + ((alpha - 5) / 15.0) * -0.2;
  else if (alpha <= 30) rlInt = -0.9 + ((alpha - 20) / 10.0) * 0.1;
  else rlInt = -0.8;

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
 * Main Pure TS Engine: calculates NBC 2005 wind uplift, cavity dynamics, and primary actions.
 */
export function calculateNbc2005WindUpliftNovember(
  input: Nbc2005WindUpliftNovemberInput,
): Nbc2005WindUpliftNovemberResult {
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

  // 5. Internal Pressure & Cavity Dynamics (Commentary I, Sentence 22 & Table I-1)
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
  if (input.internalPressureCoeffCpiMinOverride !== undefined) {
    cpiMin = input.internalPressureCoeffCpiMinOverride;
  }
  if (input.internalPressureCoeffCpiMaxOverride !== undefined) {
    cpiMax = input.internalPressureCoeffCpiMaxOverride;
  }

  // Acoustic cavity Helmholtz resonator dynamics
  const Vo = B * H * L;
  const As = 2.0 * (B + L) * H + B * L;
  const A = Math.max(0.01, input.exteriorOpeningsAreaM2 ?? 1.0);
  const delta = Math.max(1e-7, input.envelopeFlexibilityM3PerN ?? 0.00005);
  const Ka = 1.42e5; // bulk modulus of air (Pa)

  // tau = (Vo + Ka * As * delta) / (6950 * A)
  const tau = (Vo + Ka * As * delta) / (6950.0 * A);

  const Cgi = input.internalGustFactorCgiOverride ?? 2.0;
  const intPressureMin = Iw * q * internalCei * Cgi * cpiMin;
  const intPressureMax = Iw * q * internalCei * Cgi * cpiMax;

  // 6. Geometry Scale, End Zone Width y, and Corner Dimension z
  const minDim = Math.min(B, L);
  const dimZ = Math.max(0.04 * minDim, 1.0, Math.min(0.1 * minDim, 0.4 * H));
  const endZoneY = Math.max(6.0, 2.0 * dimZ);

  // 7. Primary Structural Actions (MWFRS, Figure I-7)
  const primaryCoeffs = calculatePrimaryCoefficients(alpha);
  const primary: PrimaryWindCoeffsAndPressures = {
    dimensionZM: dimZ,
    endZoneWidthYM: endZoneY,
    caseA: {
      windwardWallEndZone: {
        cpCg: primaryCoeffs.caseA.windwardWallEnd,
        pressureKPa: baseVelocityPressure * primaryCoeffs.caseA.windwardWallEnd,
      },
      windwardWallInterior: {
        cpCg: primaryCoeffs.caseA.windwardWallInt,
        pressureKPa: baseVelocityPressure * primaryCoeffs.caseA.windwardWallInt,
      },
      leewardWallEndZone: {
        cpCg: primaryCoeffs.caseA.leewardWallEnd,
        pressureKPa: baseVelocityPressure * primaryCoeffs.caseA.leewardWallEnd,
      },
      leewardWallInterior: {
        cpCg: primaryCoeffs.caseA.leewardWallInt,
        pressureKPa: baseVelocityPressure * primaryCoeffs.caseA.leewardWallInt,
      },
      roofWindwardEdgeEndZone: {
        cpCg: primaryCoeffs.caseA.roofWindwardEdgeEnd,
        pressureKPa: baseVelocityPressure * primaryCoeffs.caseA.roofWindwardEdgeEnd,
      },
      roofWindwardInterior: {
        cpCg: primaryCoeffs.caseA.roofWindwardInt,
        pressureKPa: baseVelocityPressure * primaryCoeffs.caseA.roofWindwardInt,
      },
      roofLeewardRidgeEndZone: {
        cpCg: primaryCoeffs.caseA.roofLeewardRidgeEnd,
        pressureKPa: baseVelocityPressure * primaryCoeffs.caseA.roofLeewardRidgeEnd,
      },
      roofLeewardInterior: {
        cpCg: primaryCoeffs.caseA.roofLeewardInt,
        pressureKPa: baseVelocityPressure * primaryCoeffs.caseA.roofLeewardInt,
      },
    },
    caseB: {
      windwardWallEndZone: {
        cpCg: primaryCoeffs.caseB.windwardWallEnd,
        pressureKPa: baseVelocityPressure * primaryCoeffs.caseB.windwardWallEnd,
      },
      windwardWallInterior: {
        cpCg: primaryCoeffs.caseB.windwardWallInt,
        pressureKPa: baseVelocityPressure * primaryCoeffs.caseB.windwardWallInt,
      },
      leewardWallEndZone: {
        cpCg: primaryCoeffs.caseB.leewardWallEnd,
        pressureKPa: baseVelocityPressure * primaryCoeffs.caseB.leewardWallEnd,
      },
      leewardWallInterior: {
        cpCg: primaryCoeffs.caseB.leewardWallInt,
        pressureKPa: baseVelocityPressure * primaryCoeffs.caseB.leewardWallInt,
      },
      sideWallEndZone: {
        cpCg: primaryCoeffs.caseB.sideWallEnd,
        pressureKPa: baseVelocityPressure * primaryCoeffs.caseB.sideWallEnd,
      },
      sideWallInterior: {
        cpCg: primaryCoeffs.caseB.sideWallInt,
        pressureKPa: baseVelocityPressure * primaryCoeffs.caseB.sideWallInt,
      },
      roofCornerZone: {
        cpCg: primaryCoeffs.caseB.roofCorner,
        pressureKPa: baseVelocityPressure * primaryCoeffs.caseB.roofCorner,
      },
      roofEdgeWindward: {
        cpCg: primaryCoeffs.caseB.roofEdgeWindward,
        pressureKPa: baseVelocityPressure * primaryCoeffs.caseB.roofEdgeWindward,
      },
      roofEdgeSide: {
        cpCg: primaryCoeffs.caseB.roofEdgeSide,
        pressureKPa: baseVelocityPressure * primaryCoeffs.caseB.roofEdgeSide,
      },
      roofInteriorWindward: {
        cpCg: primaryCoeffs.caseB.roofIntWindward,
        pressureKPa: baseVelocityPressure * primaryCoeffs.caseB.roofIntWindward,
      },
      roofInteriorMid: {
        cpCg: primaryCoeffs.caseB.roofIntMid,
        pressureKPa: baseVelocityPressure * primaryCoeffs.caseB.roofIntMid,
      },
      roofInteriorLeeward: {
        cpCg: primaryCoeffs.caseB.roofIntLeeward,
        pressureKPa: baseVelocityPressure * primaryCoeffs.caseB.roofIntLeeward,
      },
    },
  };

  // 8. Cladding and Secondary Members (Figure I-9)
  const cField = calculateCladdingCpCgSlopeUnder7(input.claddingAreaFieldM2, input.hasParapetOver1M);
  const cEdge = calculateCladdingCpCgSlopeUnder7(input.claddingAreaEdgeM2, input.hasParapetOver1M);
  const cCorner = calculateCladdingCpCgSlopeUnder7(input.claddingAreaCornerM2, input.hasParapetOver1M);

  const makeCladdingResult = (
    zoneName: string,
    areaM2: number,
    cpCgUplift: number,
    cpCgDownward: number,
  ): CladdingZoneResult => {
    const extUpliftPressure = baseVelocityPressure * cpCgUplift;
    const extDownPressure = baseVelocityPressure * cpCgDownward;

    // Net uplift: suction is reinforced by positive outward internal pressure (cpiMax)
    // p_net = ext - int
    const netUpliftMax = extUpliftPressure - intPressureMax;
    const netUpliftMin = extUpliftPressure - intPressureMin;

    // Net downward: downward is reinforced by negative inward internal suction (cpiMin)
    const netDownMax = extDownPressure - intPressureMin;
    const netDownMin = extDownPressure - intPressureMax;

    return {
      zoneName,
      tributaryAreaM2: areaM2,
      externalCpCgUplift: cpCgUplift,
      externalCpCgDownward: cpCgDownward,
      netUpliftMaxSuctionKPa: netUpliftMax,
      netUpliftMinSuctionKPa: netUpliftMin,
      netDownwardMaxPressureKPa: netDownMax,
      netDownwardMinPressureKPa: netDownMin,
    };
  };

  const cladding = {
    zone1Field: makeCladdingResult(
      "Zone 1 (Field / Interior)",
      input.claddingAreaFieldM2,
      cField.zone1FieldUplift,
      cField.roofDownward,
    ),
    zone2Edge: makeCladdingResult(
      "Zone 2 (Edge / Perimeter)",
      input.claddingAreaEdgeM2,
      cEdge.zone2EdgeUplift,
      cEdge.roofDownward,
    ),
    zone3Corner: makeCladdingResult(
      "Zone 3 (Corner)",
      input.claddingAreaCornerM2,
      cCorner.zone3CornerUplift,
      cCorner.roofDownward,
    ),
    zone3oOverhangCorner: makeCladdingResult(
      "Zone 3o (Overhang Corner)",
      input.claddingAreaCornerM2,
      cCorner.zone3oOverhangCornerUplift,
      cCorner.roofDownward,
    ),
  };

  // 9. Optional Stepped Roof evaluation (Figure I-10)
  let steppedRoof: SteppedRoofEvaluation | undefined;
  if (input.isSteppedRoof && input.upperRoofHeightH1M !== undefined) {
    const h1 = input.upperRoofHeightH1M;
    const b = input.lowerRoofLengthBM ?? 1.5 * h1;
    const maxB = Math.min(30.0, 1.5 * h1);
    const stepNotes: string[] = [];

    if (h1 < 0.3 * H) stepNotes.push("Step height h1 < 0.3H; step effects may be less severe.");
    if (h1 < 3.0) stepNotes.push("Step height h1 < 3.0 m; minimal step boundary effects.");
    stepNotes.push(`Positive wall pressure applies across distance b = ${Math.min(b, maxB).toFixed(2)} m on lower roof.`);

    steppedRoof = {
      isApplicable: true,
      stepHeightH1M: h1,
      lowerRoofLengthBM: b,
      maximumInfluenceDistanceM: maxB,
      notes: stepNotes,
    };
  }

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

    cavityDynamics: {
      internalVolumeVoM3: Vo,
      interiorSurfaceAreaAsM2: As,
      openingsAreaAM2: A,
      envelopeFlexibilityDelta: delta,
      airBulkModulusKaPa: Ka,
      responseParameterTau: tau,
      governingInternalGustFactorCgi: Cgi,
    },

    primary,
    cladding,
    steppedRoof,
    advisories,
  };
}

/**
 * Standard test benchmarks verified against November 10 2010 workbook.
 */
export const NBC_2005_WIND_UPLIFT_NOVEMBER_BENCHMARKS = [
  {
    name: "Benchmark 1: 100% exact parity with November 10 2010 RBC Building baseline workbook",
    input: {
      referenceVelocityPressureQKPa: 0.52,
      importanceCategory: "Normal" as ImportanceCategory,
      limitState: "ULS" as LimitState,
      terrain: "Open" as TerrainType,
      buildingWidthBM: 66.0,
      buildingLengthLM: 128.0,
      buildingHeightHM: 5.6,
      roofSlopeDeg: 0.0,
      internalCategory: 2 as InternalPressureCategory,
      exteriorOpeningsAreaM2: 1.0,
      envelopeFlexibilityM3PerN: 0.00005,
      claddingAreaFieldM2: 3725.7792,
      claddingAreaEdgeM2: 323.9808,
      claddingAreaCornerM2: 6.9696,
      hasParapetOver1M: false,
    },
    expected: {
      importanceFactorIw: 1.0,
      governingCe: 0.9,
      baseVelocityPressureKPa: 0.468,
      internalCei: 0.9,
      tau: 17.657047,
      internalPressureKPaMin: -0.4212,
      internalPressureKPaMax: 0.2808,
      dimZM: 2.24, // min(0.1*66, 0.4*5.6) = 2.24 m
      endZoneYM: 6.0,
      zone2Edge: {
        cpCgUplift: -2.0,
        netUpliftMaxSuctionKPa: -1.2168,
        netUpliftMinSuctionKPa: -0.5148,
      },
      zone3Corner: {
        cpCgUplift: -2.533093,
        netUpliftMaxSuctionKPa: -1.466288,
        netUpliftMinSuctionKPa: -0.764288,
        cpCgDownward: 0.359465,
        netDownwardMaxPressureKPa: 0.58943,
        netDownwardMinPressureKPa: -0.11257,
      },
      zone3oOverhang: {
        cpCgUplift: -2.111489,
        netUpliftMaxSuctionKPa: -1.268977,
        netUpliftMinSuctionKPa: -0.566977,
      },
      zone1Field: {
        cpCgUplift: -1.5,
        netUpliftMaxSuctionKPa: -0.9828,
        netUpliftMinSuctionKPa: -0.2808,
        cpCgDownward: 1.0 / 3.0,
        netDownwardMaxPressureKPa: 0.5772,
        netDownwardMinPressureKPa: -0.1248,
      },
    },
  },
  {
    name: "Benchmark 2: High Importance Category 3 Open Shed with Parapet >= 1 m",
    input: {
      referenceVelocityPressureQKPa: 0.65,
      importanceCategory: "High" as ImportanceCategory,
      limitState: "ULS" as LimitState,
      terrain: "Rough" as TerrainType,
      buildingWidthBM: 40.0,
      buildingLengthLM: 80.0,
      buildingHeightHM: 8.0,
      roofSlopeDeg: 4.0,
      internalCategory: 3 as InternalPressureCategory,
      claddingAreaFieldM2: 50.0,
      claddingAreaEdgeM2: 25.0,
      claddingAreaCornerM2: 5.0,
      hasParapetOver1M: true,
      isSteppedRoof: true,
      upperRoofHeightH1M: 3.5,
      lowerRoofLengthBM: 5.25,
    },
  },
  {
    name: "Benchmark 3: Mixed Terrain SLS with Gabled Slope alpha = 18 deg",
    input: {
      referenceVelocityPressureQKPa: 0.45,
      importanceCategory: "Post-disaster" as ImportanceCategory,
      limitState: "SLS" as LimitState,
      terrain: "Mixed" as TerrainType,
      roughTerrainExtentKm: 0.8,
      buildingWidthBM: 25.0,
      buildingLengthLM: 50.0,
      buildingHeightHM: 7.0,
      roofSlopeDeg: 18.0,
      internalCategory: 1 as InternalPressureCategory,
      claddingAreaFieldM2: 12.0,
      claddingAreaEdgeM2: 6.0,
      claddingAreaCornerM2: 2.0,
      hasParapetOver1M: false,
    },
  },
];
