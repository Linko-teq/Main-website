/**
 * Steel Beam Web Stiffeners (Archive 1) — CSA S16:19 & AISC 360 Provisions
 * Pure TypeScript calculation engine (SI units: mm, MPa, kN, mm⁴).
 *
 * Scope:
 * - Structural steel wide-flange (W-shape) beam web crippling and bearing stiffeners:
 *   - CSA S16:19 Clause 14.3.2 (Web Crippling under concentrated loads or reactions at interior and end).
 *   - CSA S16:19 Clause 14.4 (Bearing Stiffeners: width-to-thickness ratio, effective column section,
 *     Euler buckling, non-dimensional slenderness lambda, and compressive resistance Cr per Clause 13.3.1).
 *   - CSA S16:19 Clause 14.4.1 (Contact bearing of stiffeners on flange).
 *   - Comparative alignment with AISC 360-16/22 Chapter J10 (Flange Local Bending, Web Local Yielding,
 *     Web Local Crippling, and Transverse Stiffener Design).
 *
 * References:
 * - CSA S16:19: "Design of Steel Structures", Clauses 13.1, 13.3.1, 14.3.2, 14.4.
 * - CISC: "Handbook of Steel Construction" (12th Edition), Section 5 (CISC W-Shapes).
 * - AISC 360-22: "Specification for Structural Steel Buildings", Section J10.
 * - Linko-teq Workbook: "Web Stiffener Plates.xlsx" (Sheet: Stiffener, W Section Sizes).
 */

export type StiffenerLocation = "INTERMEDIATE" | "END";

export type StiffenerArrangement = "PAIR" | "SINGLE";

export type StandardBeamSection =
  | "W610x195"
  | "W1000x222"
  | "W1000x249"
  | "W610x125"
  | "W460x106"
  | "W410x85"
  | "W360x79"
  | "W310x107"
  | "W310x79"
  | "W310x38.7"
  | "W250x49.1"
  | "W200x35.9"
  | "CUSTOM";

export interface BeamSectionProperties {
  designation: string;
  depthDMm: number; // overall beam depth d (mm)
  flangeWidthBMm: number; // flange width b (mm)
  flangeThicknessTfMm: number; // flange thickness t or tf (mm)
  webThicknessWMm: number; // web thickness w or tw (mm)
}

export const CISC_BEAM_CATALOG: Record<Exclude<StandardBeamSection, "CUSTOM">, BeamSectionProperties> = {
  W610x195: {
    designation: "W610x195",
    depthDMm: 622.0,
    flangeWidthBMm: 327.0,
    flangeThicknessTfMm: 24.4,
    webThicknessWMm: 15.4,
  },
  W1000x222: {
    designation: "W1000x222",
    depthDMm: 970.0,
    flangeWidthBMm: 300.0,
    flangeThicknessTfMm: 21.1,
    webThicknessWMm: 16.0,
  },
  W1000x249: {
    designation: "W1000x249",
    depthDMm: 980.0,
    flangeWidthBMm: 300.0,
    flangeThicknessTfMm: 26.0,
    webThicknessWMm: 16.5,
  },
  W610x125: {
    designation: "W610x125",
    depthDMm: 612.0,
    flangeWidthBMm: 229.0,
    flangeThicknessTfMm: 19.6,
    webThicknessWMm: 11.9,
  },
  W460x106: {
    designation: "W460x106",
    depthDMm: 469.0,
    flangeWidthBMm: 194.0,
    flangeThicknessTfMm: 20.6,
    webThicknessWMm: 12.6,
  },
  W410x85: {
    designation: "W410x85",
    depthDMm: 417.0,
    flangeWidthBMm: 181.0,
    flangeThicknessTfMm: 18.2,
    webThicknessWMm: 10.9,
  },
  W360x79: {
    designation: "W360x79",
    depthDMm: 359.0,
    flangeWidthBMm: 254.0,
    flangeThicknessTfMm: 14.9,
    webThicknessWMm: 9.4,
  },
  W310x107: {
    designation: "W310x107",
    depthDMm: 311.0,
    flangeWidthBMm: 306.0,
    flangeThicknessTfMm: 17.0,
    webThicknessWMm: 10.9,
  },
  W310x79: {
    designation: "W310x79",
    depthDMm: 306.0,
    flangeWidthBMm: 254.0,
    flangeThicknessTfMm: 14.6,
    webThicknessWMm: 8.8,
  },
  "W310x38.7": {
    designation: "W310x38.7",
    depthDMm: 310.0,
    flangeWidthBMm: 165.0,
    flangeThicknessTfMm: 9.7,
    webThicknessWMm: 5.8,
  },
  "W250x49.1": {
    designation: "W250x49.1",
    depthDMm: 253.0,
    flangeWidthBMm: 158.0,
    flangeThicknessTfMm: 11.0,
    webThicknessWMm: 7.4,
  },
  "W200x35.9": {
    designation: "W200x35.9",
    depthDMm: 201.0,
    flangeWidthBMm: 165.0,
    flangeThicknessTfMm: 10.2,
    webThicknessWMm: 6.2,
  },
};

export interface SteelBeamWebStiffenerInput {
  // Beam Section Geometry
  beamSection: StandardBeamSection;
  depthDMm: number; // overall depth d (mm)
  flangeWidthBMm: number; // flange width b (mm)
  flangeThicknessTfMm: number; // flange thickness tf (mm)
  webThicknessWMm: number; // web thickness w or tw (mm)

  // Loading & Support Location
  location: StiffenerLocation; // INTERMEDIATE (interior) or END
  bearingLengthNMm: number; // bearing length N (mm)
  factoredReactionRfKn: number; // factored concentrated load or reaction Rf (kN)

  // Material Properties (MPa)
  beamYieldStrengthFyMpa: number; // beam yield strength Fy (MPa, default 350)
  stiffenerYieldStrengthFyMpa: number; // stiffener yield strength Fys (MPa, default 350)
  elasticModulusEMpa: number; // modulus of elasticity E (MPa, default 200000)

  // Stiffener Plate Parameters
  stiffenerArrangement: StiffenerArrangement; // PAIR (2 plates) or SINGLE (1 plate)
  stiffenerThicknessTMm: number; // stiffener thickness t (mm)
  stiffenerWidthBMm?: number; // projecting width b_stiff (mm, defaults to (b - w)/2)
  cornerClipMm?: number; // corner clip c to clear fillet weld/k-zone (mm, default 20 mm)

  // Design & Column Parameters
  effectiveLengthFactorK?: number; // column effective length factor k (default 1.0; 0.75 if flange restrained)
  resistanceFactorSteelPhiS?: number; // phi_s (default 0.90 per CSA S16 Cl 13.1)
  resistanceFactorBearingInteriorPhiBi?: number; // phi_bi (default 0.80 per CSA S16 Cl 14.3.2)
  resistanceFactorBearingEndPhiBe?: number; // phi_be (default 0.75 per CSA S16 Cl 14.3.2)
  columnCurveParameterN?: number; // n (default 1.34 per CSA S16 Cl 13.3.1)
}

export interface WebCripplingResults {
  location: StiffenerLocation;
  phiBearing: number;
  yieldResistanceKn: number; // phi_b * w * (N + c * tf) * Fy * 1e-3
  bucklingResistanceKn: number; // phi_b * factor * w^2 * sqrt(Fy * E) * 1e-3
  webCripplingResistanceBrKn: number; // Br = min(yield, buckling)
  factoredReactionRfKn: number;
  cripplingUtilizationRatio: number;
  stiffenerRequired: boolean;
  governingLimitState: "Web Yielding" | "Web Buckling / Crippling";
}

export interface StiffenerGeometryResults {
  clearWebDepthHMm: number; // h = d - 2*tf (mm)
  projectingWidthBStiffMm: number; // b_stiff (mm)
  stiffenerThicknessTMm: number; // t (mm)
  minThicknessForSlendernessTminMm: number; // t_min = b_stiff * sqrt(Fys) / 200 (mm)
  widthToThicknessRatio: number; // b_stiff / t
  slendernessLimit: number; // 200 / sqrt(Fys)
  stiffenerPlateSlender: boolean;
  stiffenerPlatePassed: boolean;
}

export interface StiffenerColumnResults {
  effectiveWebWidthYMm: number; // y = min(N, 25w) for interior, min(N, 12w) for end
  codeMaxWebWidthMm: number; // 25w (interior) or 12w (end)
  numberOfPlates: number;
  totalColumnAreaAMm2: number; // A (mm²)
  momentOfInertiaIxMm4: number; // Ix (mm⁴)
  momentOfInertiaIyMm4: number; // Iy (mm⁴)
  governingMomentOfInertiaMm4: number; // min(Ix, Iy) (mm⁴)
  governingAxis: "x-x (out-of-plane / beam axis)" | "y-y (in-plane / transverse axis)";
  radiusOfGyrationRminMm: number; // r_min = sqrt(min(Ix, Iy) / A) (mm)
  columnLengthLMm: number; // L = d - 2*tf (mm)
  effectiveLengthFactorK: number;
  slendernessRatioKLr: number; // kL / r_min
  eulerBucklingStressFeMpa: number; // Fe = pi² * E / (kL / r_min)² (MPa)
  slendernessParameterLambda: number; // lambda = sqrt(Fys / Fe)
  compressiveResistanceCrKn: number; // Cr per CSA S16 Cl 13.3.1 (kN)
  columnUtilizationRatio: number;
  columnCapacityPassed: boolean;
}

export interface ContactBearingResults {
  contactAreaMm2: number; // (b_stiff - clip) * t * n_plates
  bearingResistanceBrContactKn: number; // phi_bi * A_contact * Fys * 1e-3 (kN)
  contactUtilizationRatio: number;
  contactPassed: boolean;
}

export interface SteelBeamWebStiffenerOutput {
  input: SteelBeamWebStiffenerInput;
  webCrippling: WebCripplingResults;
  stiffenerGeometry: StiffenerGeometryResults;
  column: StiffenerColumnResults;
  contactBearing: ContactBearingResults;
  overallPassed: boolean;
  summaryStatus: "PASS" | "FAIL";
  recommendations: string[];
  designWarnings: string[];
}

/**
 * Validates scalar inputs for geometric sanity and physical boundary constraints.
 */
export function validateStiffenerInputs(input: SteelBeamWebStiffenerInput): string[] {
  const errors: string[] = [];

  if (!Number.isFinite(input.depthDMm) || input.depthDMm <= 0) {
    errors.push("Beam depth d must be a positive number.");
  }
  if (!Number.isFinite(input.flangeWidthBMm) || input.flangeWidthBMm <= 0) {
    errors.push("Beam flange width b must be a positive number.");
  }
  if (!Number.isFinite(input.flangeThicknessTfMm) || input.flangeThicknessTfMm <= 0) {
    errors.push("Beam flange thickness tf must be a positive number.");
  }
  if (!Number.isFinite(input.webThicknessWMm) || input.webThicknessWMm <= 0) {
    errors.push("Beam web thickness w must be a positive number.");
  }

  const clearWebDepth = input.depthDMm - 2 * input.flangeThicknessTfMm;
  if (clearWebDepth <= 0) {
    errors.push(`Clear web depth d - 2*tf (${clearWebDepth.toFixed(1)} mm) must be positive.`);
  }

  if (input.flangeWidthBMm <= input.webThicknessWMm) {
    errors.push(`Flange width b (${input.flangeWidthBMm} mm) must exceed web thickness w (${input.webThicknessWMm} mm).`);
  }

  if (!Number.isFinite(input.bearingLengthNMm) || input.bearingLengthNMm < 0) {
    errors.push("Bearing length N must be non-negative.");
  }
  if (!Number.isFinite(input.factoredReactionRfKn) || input.factoredReactionRfKn < 0) {
    errors.push("Factored reaction Rf must be non-negative.");
  }
  if (!Number.isFinite(input.beamYieldStrengthFyMpa) || input.beamYieldStrengthFyMpa <= 0) {
    errors.push("Beam yield strength Fy must be a positive number.");
  }
  if (!Number.isFinite(input.stiffenerYieldStrengthFyMpa) || input.stiffenerYieldStrengthFyMpa <= 0) {
    errors.push("Stiffener yield strength Fys must be a positive number.");
  }
  if (!Number.isFinite(input.elasticModulusEMpa) || input.elasticModulusEMpa <= 0) {
    errors.push("Elastic modulus E must be a positive number.");
  }
  if (!Number.isFinite(input.stiffenerThicknessTMm) || input.stiffenerThicknessTMm <= 0) {
    errors.push("Stiffener thickness t must be a positive number.");
  }

  const bStiff = input.stiffenerWidthBMm ?? (input.flangeWidthBMm - input.webThicknessWMm) / 2;
  if (!Number.isFinite(bStiff) || bStiff <= 0) {
    errors.push("Stiffener projecting width b_stiff must be a positive number.");
  }

  return errors;
}

/**
 * Evaluates web crippling resistance for an unstiffened web per CSA S16:19 Clause 14.3.2.
 */
export function calculateWebCrippling(input: SteelBeamWebStiffenerInput): WebCripplingResults {
  const isInterior = input.location === "INTERMEDIATE";
  const phiBi = input.resistanceFactorBearingInteriorPhiBi ?? 0.80;
  const phiBe = input.resistanceFactorBearingEndPhiBe ?? 0.75;
  const phiB = isInterior ? phiBi : phiBe;

  const w = input.webThicknessWMm;
  const tf = input.flangeThicknessTfMm;
  const N = input.bearingLengthNMm;
  const Fy = input.beamYieldStrengthFyMpa;
  const E = input.elasticModulusEMpa;

  let yieldResistanceKn = 0;
  let bucklingResistanceKn = 0;

  if (isInterior) {
    // CSA S16:19 Cl 14.3.2 Interior bearing / crippling
    // Yielding: Br1 = phi_bi * w * (N + 10*tf) * Fy
    yieldResistanceKn = phiBi * w * (N + 10 * tf) * Fy * 0.001;
    // Buckling: Br2 = 1.45 * phi_bi * w² * sqrt(Fy * E)
    bucklingResistanceKn = 1.45 * phiBi * Math.pow(w, 2) * Math.sqrt(Fy * E) * 0.001;
  } else {
    // CSA S16:19 Cl 14.3.2 End bearing / crippling
    // Yielding: Br1 = phi_be * w * (N + 4*tf) * Fy
    yieldResistanceKn = phiBe * w * (N + 4 * tf) * Fy * 0.001;
    // Buckling: Br2 = 0.60 * phi_be * w² * sqrt(Fy * E)
    bucklingResistanceKn = 0.60 * phiBe * Math.pow(w, 2) * Math.sqrt(Fy * E) * 0.001;
  }

  const webCripplingResistanceBrKn = Math.min(yieldResistanceKn, bucklingResistanceKn);
  const Rf = input.factoredReactionRfKn;
  const cripplingUtilizationRatio = webCripplingResistanceBrKn > 0 ? Rf / webCripplingResistanceBrKn : Infinity;
  const stiffenerRequired = Rf > webCripplingResistanceBrKn;
  const governingLimitState: "Web Yielding" | "Web Buckling / Crippling" =
    yieldResistanceKn <= bucklingResistanceKn ? "Web Yielding" : "Web Buckling / Crippling";

  return {
    location: input.location,
    phiBearing: phiB,
    yieldResistanceKn,
    bucklingResistanceKn,
    webCripplingResistanceBrKn,
    factoredReactionRfKn: Rf,
    cripplingUtilizationRatio,
    stiffenerRequired,
    governingLimitState,
  };
}

/**
 * Calculates stiffener plate geometry and width-to-thickness ratio limits per CSA S16:19 Cl 14.4.2.
 */
export function calculateStiffenerGeometry(input: SteelBeamWebStiffenerInput): StiffenerGeometryResults {
  const clearWebDepthHMm = input.depthDMm - 2 * input.flangeThicknessTfMm;
  const projectingWidthBStiffMm =
    input.stiffenerWidthBMm ?? (input.flangeWidthBMm - input.webThicknessWMm) / 2;
  const t = input.stiffenerThicknessTMm;
  const Fys = input.stiffenerYieldStrengthFyMpa;

  // CSA S16:19 Cl 14.4.2: b_stiff / t <= 200 / sqrt(Fys)
  const slendernessLimit = 200 / Math.sqrt(Fys);
  const minThicknessForSlendernessTminMm = (projectingWidthBStiffMm * Math.sqrt(Fys)) / 200;
  const widthToThicknessRatio = t > 0 ? projectingWidthBStiffMm / t : Infinity;
  const stiffenerPlateSlender = widthToThicknessRatio > slendernessLimit;
  const stiffenerPlatePassed = !stiffenerPlateSlender;

  return {
    clearWebDepthHMm,
    projectingWidthBStiffMm,
    stiffenerThicknessTMm: t,
    minThicknessForSlendernessTminMm,
    widthToThicknessRatio,
    slendernessLimit,
    stiffenerPlateSlender,
    stiffenerPlatePassed,
  };
}

/**
 * Calculates equivalent stiffener column properties and axial compressive resistance Cr
 * per CSA S16:19 Clauses 14.4.2 and 13.3.1.
 */
export function calculateStiffenerColumn(
  input: SteelBeamWebStiffenerInput,
  geom: StiffenerGeometryResults,
): StiffenerColumnResults {
  const isInterior = input.location === "INTERMEDIATE";
  const isPair = input.stiffenerArrangement === "PAIR";
  const numberOfPlates = isPair ? 2 : 1;

  const w = input.webThicknessWMm;
  const N = input.bearingLengthNMm;
  const t = input.stiffenerThicknessTMm;
  const bStiff = geom.projectingWidthBStiffMm;
  const bTotal = isPair ? 2 * bStiff + w : bStiff + w;

  // Effective web width y acting with stiffeners (CSA S16 Cl 14.4.2 & Brendan workbook)
  const codeMaxWebWidthMm = isInterior ? 25 * w : 12 * w;
  const effectiveWebWidthYMm = Math.min(N, codeMaxWebWidthMm);

  // Total column cross-sectional area A (mm²)
  const totalColumnAreaAMm2 = w * effectiveWebWidthYMm + numberOfPlates * bStiff * t;

  let momentOfInertiaIxMm4 = 0;
  let momentOfInertiaIyMm4 = 0;

  if (isPair) {
    if (isInterior) {
      // Intermediate Stiffener (symmetric cruciform cross section):
      // Ix = (t * bTotal³) / 12 + ((y - t) * w³) / 12 (about web centerline / beam longitudinal axis)
      momentOfInertiaIxMm4 =
        (t * Math.pow(bTotal, 3)) / 12 + ((effectiveWebWidthYMm - t) * Math.pow(w, 3)) / 12;

      // Iy = (w * y³) / 12 + ((bTotal - w) * t³) / 12 (about transverse stiffener axis)
      momentOfInertiaIyMm4 =
        (w * Math.pow(effectiveWebWidthYMm, 3)) / 12 + ((bTotal - w) * Math.pow(t, 3)) / 12;
    } else {
      // End Stiffener (asymmetric cruciform/T cross section):
      // Stiffener plate located at the end of the web strip of length y.
      // Parallel axis theorem formula matching Brendan workbook row 8 J8:
      // Ix = (1/12) * [ bTotal * t³ + w * (y - t)³ + 3 * bTotal * w * t * y² * (y - t) / A ]
      const diffY = effectiveWebWidthYMm - t;
      const term1 = bTotal * Math.pow(t, 3);
      const term2 = w * Math.pow(diffY, 3);
      const term3 =
        (3 * bTotal * w * t * Math.pow(effectiveWebWidthYMm, 2) * diffY) / totalColumnAreaAMm2;
      momentOfInertiaIxMm4 = (1 / 12) * (term1 + term2 + term3);

      // Iy = ((y - t) * w³) / 12 + (t * bTotal³) / 12 (matching Brendan workbook row 9 J9)
      momentOfInertiaIyMm4 =
        (diffY * Math.pow(w, 3)) / 12 + (t * Math.pow(bTotal, 3)) / 12;
    }
  } else {
    // Single stiffener plate (one side of web)
    const plateArea = bStiff * t;
    const webArea = w * effectiveWebWidthYMm;
    // Centroid along transverse axis from web centerline:
    const xCentroid = (plateArea * (w / 2 + bStiff / 2)) / totalColumnAreaAMm2;
    const iWebX = (effectiveWebWidthYMm * Math.pow(w, 3)) / 12 + webArea * Math.pow(xCentroid, 2);
    const iPlateX =
      (t * Math.pow(bStiff, 3)) / 12 + plateArea * Math.pow(w / 2 + bStiff / 2 - xCentroid, 2);
    momentOfInertiaIxMm4 = iWebX + iPlateX;

    const iWebY = (w * Math.pow(effectiveWebWidthYMm, 3)) / 12;
    const iPlateY = (bStiff * Math.pow(t, 3)) / 12;
    momentOfInertiaIyMm4 = iWebY + iPlateY;
  }

  const governingMomentOfInertiaMm4 = Math.min(momentOfInertiaIxMm4, momentOfInertiaIyMm4);
  const governingAxis: "x-x (out-of-plane / beam axis)" | "y-y (in-plane / transverse axis)" =
    momentOfInertiaIxMm4 <= momentOfInertiaIyMm4
      ? "x-x (out-of-plane / beam axis)"
      : "y-y (in-plane / transverse axis)";

  // Radius of gyration r_min = sqrt(min(Ix, Iy) / A)
  const radiusOfGyrationRminMm =
    totalColumnAreaAMm2 > 0 ? Math.sqrt(governingMomentOfInertiaMm4 / totalColumnAreaAMm2) : 0;

  // Column effective length kL
  const columnLengthLMm = geom.clearWebDepthHMm;
  const k = input.effectiveLengthFactorK ?? 1.0;
  const slendernessRatioKLr = radiusOfGyrationRminMm > 0 ? (k * columnLengthLMm) / radiusOfGyrationRminMm : Infinity;

  // Euler buckling stress Fe = pi² * E / (kL / r_min)²
  const E = input.elasticModulusEMpa;
  const Fys = input.stiffenerYieldStrengthFyMpa;
  const eulerBucklingStressFeMpa =
    slendernessRatioKLr > 0 ? (Math.PI * Math.PI * E) / Math.pow(slendernessRatioKLr, 2) : 0;

  // Non-dimensional slenderness parameter lambda = sqrt(Fys / Fe)
  const slendernessParameterLambda =
    eulerBucklingStressFeMpa > 0 ? Math.sqrt(Fys / eulerBucklingStressFeMpa) : 0;

  // Factored compressive resistance Cr (CSA S16:19 Cl 13.3.1)
  // Cr = phi_s * A * Fys * (1 + lambda^(2n))^(-1/n) * 1e-3
  const phiS = input.resistanceFactorSteelPhiS ?? 0.90;
  const n = input.columnCurveParameterN ?? 1.34;
  const bucklingFactor = Math.pow(1 + Math.pow(slendernessParameterLambda, 2 * n), -1 / n);
  const compressiveResistanceCrKn = phiS * totalColumnAreaAMm2 * Fys * bucklingFactor * 0.001;

  const Rf = input.factoredReactionRfKn;
  const columnUtilizationRatio = compressiveResistanceCrKn > 0 ? Rf / compressiveResistanceCrKn : Infinity;
  const columnCapacityPassed = Rf <= compressiveResistanceCrKn;

  return {
    effectiveWebWidthYMm,
    codeMaxWebWidthMm,
    numberOfPlates,
    totalColumnAreaAMm2,
    momentOfInertiaIxMm4,
    momentOfInertiaIyMm4,
    governingMomentOfInertiaMm4,
    governingAxis,
    radiusOfGyrationRminMm,
    columnLengthLMm,
    effectiveLengthFactorK: k,
    slendernessRatioKLr,
    eulerBucklingStressFeMpa,
    slendernessParameterLambda,
    compressiveResistanceCrKn,
    columnUtilizationRatio,
    columnCapacityPassed,
  };
}

/**
 * Calculates contact bearing of stiffener plates on the beam flange per CSA S16:19 Cl 14.4.1.
 */
export function calculateContactBearing(
  input: SteelBeamWebStiffenerInput,
  geom: StiffenerGeometryResults,
): ContactBearingResults {
  const phiBi = input.resistanceFactorBearingInteriorPhiBi ?? 0.80;
  const clip = input.cornerClipMm ?? 20;
  const isPair = input.stiffenerArrangement === "PAIR";
  const numPlates = isPair ? 2 : 1;
  const netWidth = Math.max(0, geom.projectingWidthBStiffMm - clip);
  const contactAreaMm2 = numPlates * netWidth * geom.stiffenerThicknessTMm;
  const Fys = input.stiffenerYieldStrengthFyMpa;
  const bearingResistanceBrContactKn = phiBi * contactAreaMm2 * Fys * 0.001;
  const Rf = input.factoredReactionRfKn;
  const contactUtilizationRatio =
    bearingResistanceBrContactKn > 0 ? Rf / bearingResistanceBrContactKn : Infinity;
  const contactPassed = Rf <= bearingResistanceBrContactKn;

  return {
    contactAreaMm2,
    bearingResistanceBrContactKn,
    contactUtilizationRatio,
    contactPassed,
  };
}

/**
 * Complete engineering calculation orchestrator for Steel Beam Web Stiffeners (Archive 1).
 */
export function calculateSteelBeamWebStiffeners(
  input: SteelBeamWebStiffenerInput,
): SteelBeamWebStiffenerOutput {
  const validationErrors = validateStiffenerInputs(input);
  if (validationErrors.length > 0) {
    throw new Error(`Invalid stiffener calculation inputs: ${validationErrors.join("; ")}`);
  }

  const webCrippling = calculateWebCrippling(input);
  const stiffenerGeometry = calculateStiffenerGeometry(input);
  const column = calculateStiffenerColumn(input, stiffenerGeometry);
  const contactBearing = calculateContactBearing(input, stiffenerGeometry);

  const recommendations: string[] = [];
  const designWarnings: string[] = [];

  // Web crippling diagnosis
  if (webCrippling.stiffenerRequired) {
    recommendations.push(
      `Factored reaction Rf (${input.factoredReactionRfKn.toFixed(1)} kN) exceeds unstiffened web crippling capacity Br (${webCrippling.webCripplingResistanceBrKn.toFixed(1)} kN, utilization ${(webCrippling.cripplingUtilizationRatio * 100).toFixed(1)}%). Transverse bearing stiffeners are REQUIRED per CSA S16 Cl 14.3.2.`,
    );
  } else {
    recommendations.push(
      `Unstiffened web is ADEQUATE against web crippling (Br = ${webCrippling.webCripplingResistanceBrKn.toFixed(1)} kN vs Rf = ${input.factoredReactionRfKn.toFixed(1)} kN, utilization ${(webCrippling.cripplingUtilizationRatio * 100).toFixed(1)}%). Stiffeners provide additional reserve capacity and load distribution.`,
    );
  }

  // Slenderness diagnosis
  if (stiffenerGeometry.stiffenerPlateSlender) {
    designWarnings.push(
      `Stiffener plate width-to-thickness ratio b/t = ${stiffenerGeometry.widthToThicknessRatio.toFixed(1)} exceeds CSA S16 Cl 14.4.2 limit (${stiffenerGeometry.slendernessLimit.toFixed(1)}). Increase thickness t from ${stiffenerGeometry.stiffenerThicknessTMm} mm to at least ${stiffenerGeometry.minThicknessForSlendernessTminMm.toFixed(1)} mm.`,
    );
  }

  // Column capacity diagnosis
  if (!column.columnCapacityPassed) {
    designWarnings.push(
      `Stiffener column compressive capacity Cr (${column.compressiveResistanceCrKn.toFixed(1)} kN) is INSUFFICIENT for factored reaction Rf (${input.factoredReactionRfKn.toFixed(1)} kN, utilization ${(column.columnUtilizationRatio * 100).toFixed(1)}%). Increase stiffener thickness, width, or grade.`,
    );
  } else {
    recommendations.push(
      `Stiffener column compressive capacity Cr (${column.compressiveResistanceCrKn.toFixed(1)} kN) is ADEQUATE for factored reaction Rf (${input.factoredReactionRfKn.toFixed(1)} kN, utilization ${(column.columnUtilizationRatio * 100).toFixed(1)}%).`,
    );
  }

  // Contact bearing diagnosis
  if (!contactBearing.contactPassed) {
    designWarnings.push(
      `Stiffener-to-flange contact bearing resistance (${contactBearing.bearingResistanceBrContactKn.toFixed(1)} kN) is LESS than Rf (${input.factoredReactionRfKn.toFixed(1)} kN). Full-penetration or sized fillet weld required to transfer load into stiffeners.`,
    );
  }

  const overallPassed =
    (!webCrippling.stiffenerRequired || (column.columnCapacityPassed && stiffenerGeometry.stiffenerPlatePassed));

  const summaryStatus: "PASS" | "FAIL" = overallPassed ? "PASS" : "FAIL";

  return {
    input,
    webCrippling,
    stiffenerGeometry,
    column,
    contactBearing,
    overallPassed,
    summaryStatus,
    recommendations,
    designWarnings,
  };
}

/**
 * Standard Presets matching the Brendan Web Stiffener Plates workbook benchmarks.
 */
export const STIFFENER_BENCHMARK_PRESETS: Record<string, SteelBeamWebStiffenerInput> = {
  "workbook-benchmark-intermediate": {
    beamSection: "W610x195",
    depthDMm: 622.0,
    flangeWidthBMm: 327.0,
    flangeThicknessTfMm: 24.4,
    webThicknessWMm: 15.4,
    location: "INTERMEDIATE",
    bearingLengthNMm: 100.0,
    factoredReactionRfKn: 1200.0,
    beamYieldStrengthFyMpa: 350.0,
    stiffenerYieldStrengthFyMpa: 350.0,
    elasticModulusEMpa: 200000.0,
    stiffenerArrangement: "PAIR",
    stiffenerThicknessTMm: 10.0,
    stiffenerWidthBMm: 155.8,
    cornerClipMm: 20.0,
    effectiveLengthFactorK: 1.0,
    resistanceFactorSteelPhiS: 0.90,
    resistanceFactorBearingInteriorPhiBi: 0.80,
    resistanceFactorBearingEndPhiBe: 0.75,
    columnCurveParameterN: 1.34,
  },
  "workbook-benchmark-end": {
    beamSection: "W610x195",
    depthDMm: 622.0,
    flangeWidthBMm: 327.0,
    flangeThicknessTfMm: 24.4,
    webThicknessWMm: 15.4,
    location: "END",
    bearingLengthNMm: 100.0,
    factoredReactionRfKn: 1800.0,
    beamYieldStrengthFyMpa: 350.0,
    stiffenerYieldStrengthFyMpa: 350.0,
    elasticModulusEMpa: 200000.0,
    stiffenerArrangement: "PAIR",
    stiffenerThicknessTMm: 20.0,
    stiffenerWidthBMm: 155.8,
    cornerClipMm: 20.0,
    effectiveLengthFactorK: 1.0,
    resistanceFactorSteelPhiS: 0.90,
    resistanceFactorBearingInteriorPhiBi: 0.80,
    resistanceFactorBearingEndPhiBe: 0.75,
    columnCurveParameterN: 1.34,
  },
  "deep-girder-w1000x222": {
    beamSection: "W1000x222",
    depthDMm: 970.0,
    flangeWidthBMm: 300.0,
    flangeThicknessTfMm: 21.1,
    webThicknessWMm: 16.0,
    location: "INTERMEDIATE",
    bearingLengthNMm: 150.0,
    factoredReactionRfKn: 1500.0,
    beamYieldStrengthFyMpa: 350.0,
    stiffenerYieldStrengthFyMpa: 350.0,
    elasticModulusEMpa: 200000.0,
    stiffenerArrangement: "PAIR",
    stiffenerThicknessTMm: 16.0,
    stiffenerWidthBMm: 142.0,
    cornerClipMm: 25.0,
    effectiveLengthFactorK: 1.0,
    resistanceFactorSteelPhiS: 0.90,
    resistanceFactorBearingInteriorPhiBi: 0.80,
    resistanceFactorBearingEndPhiBe: 0.75,
    columnCurveParameterN: 1.34,
  },
  "compact-floor-beam-w310x38.7": {
    beamSection: "W310x38.7",
    depthDMm: 310.0,
    flangeWidthBMm: 165.0,
    flangeThicknessTfMm: 9.7,
    webThicknessWMm: 5.8,
    location: "END",
    bearingLengthNMm: 90.0,
    factoredReactionRfKn: 250.0,
    beamYieldStrengthFyMpa: 350.0,
    stiffenerYieldStrengthFyMpa: 350.0,
    elasticModulusEMpa: 200000.0,
    stiffenerArrangement: "PAIR",
    stiffenerThicknessTMm: 8.0,
    stiffenerWidthBMm: 79.6,
    cornerClipMm: 15.0,
    effectiveLengthFactorK: 1.0,
    resistanceFactorSteelPhiS: 0.90,
    resistanceFactorBearingInteriorPhiBi: 0.80,
    resistanceFactorBearingEndPhiBe: 0.75,
    columnCurveParameterN: 1.34,
  },
};
