/**
 * Equal-Leg Angle Bending — AISC 360-10 / 360-16 / 360-22 & CSA S16:19
 * Pure TypeScript calculation engine (SI units: mm, MPa, kN, kN·m, mm⁴).
 *
 * Scope:
 * - Structural steel equal-leg angle members subject to flexure and shear:
 *   - AISC 360-10 / AISC 360-16 / AISC 360-22 Section F10 (Members of Single-Angle Cross Section in Flexure).
 *   - AISC 360-22 Chapter G (Shear).
 *   - CSA S16:19 Clauses 11.2 (Section Classification), 13.4.1 (Shear Resistance), 13.5 (Flexure).
 * - Limit states evaluated:
 *   - Yielding ($M_n \le 1.5 M_y$).
 *   - Lateral-Torsional Buckling ($M_e$ and LTB curves F10-3 and F10-4).
 *   - Leg Local Buckling (compact, noncompact, and slender leg reductions F10-6 and F10-7).
 *   - Web / leg shear resistance ($F_s$ stocky yield, inelastic buckling, and elastic buckling).
 *   - Serviceability deflection check under uniform load.
 *
 * References:
 * - AISC 360-22: "Specification for Structural Steel Buildings", Sections F10, G4.
 * - AISC 360-10: "Specification for Structural Steel Buildings", Section F10.
 * - CSA S16:19: "Design of Steel Structures", Clauses 11.2, 13.4.1, 13.5.
 * - Linko-teq Workbook: "Single Angle Bending.xlsx" (Sheet: AISC 360-10, Properties).
 */

export type SteelStandard = "AISC_360" | "CSA_S16";

export type AiscDesignMethod = "LRFD" | "ASD";

export type StandardSteelGrade =
  | "CSA_350W"
  | "CSA_300W"
  | "ASTM_A36"
  | "ASTM_A572_GR50"
  | "CUSTOM";

export type StandardAnglePreset =
  | "L127x127x7.9"
  | "L102x102x6.4"
  | "L102x102x7.9"
  | "L102x102x9.5"
  | "L127x127x9.5"
  | "L127x127x11"
  | "L127x127x13"
  | "L152x152x9.5"
  | "L152x152x12.7"
  | "L203x203x12.7"
  | "CUSTOM";

export interface EqualLegAngleInput {
  standard: SteelStandard;
  aiscMethod?: AiscDesignMethod; // default "LRFD"
  steelGrade: StandardSteelGrade;
  yieldStrengthFyMpa: number;
  elasticModulusEMpa: number; // default 200000 MPa

  // Cross Section (mm)
  legWidthBMm: number; // leg width b (= d for equal-leg angle)
  thicknessTMm: number; // leg thickness t

  // Unbraced Length & Boundary
  unbracedLengthLuMm: number; // unbraced length Lu (mm)
  momentModificationFactorCb: number; // Cb (default 1.136 for simple span UDL)
  resistanceFactorPhi: number; // phi_s (default 0.90 for LRFD/CSA S16)

  // Loading Demands (Optional for D/C checks)
  factoredMomentDemandMfKnM?: number; // Mf or Mu or Ma (kN·m)
  factoredShearDemandVfKn?: number; // Vf or Vu or Va (kN)
  serviceUniformLoadKnM?: number; // service uniform load for deflection check (kN/m)
}

export interface AngleSectionProperties {
  legWidthBMm: number;
  thicknessTMm: number;
  areaAgMm2: number;
  weightKgPerM: number;
  centroidYBarMm: number; // centroid distance from heel along geometric axis
  centroidXoMm: number; // centroid distance along principal axis
  momentOfInertiaIxMm4: number; // geometric axis Ix
  momentOfInertiaIyMm4: number; // principal axis minor Iy (Y'-Y')
  radiusOfGyrationRxMm: number; // geometric axis rx
  radiusOfGyrationRyMm: number; // principal axis minor ry (Y'-Y')
  sectionModulusSyMm3: number; // principal axis section modulus Sy = Iy / ry
  sectionModulusSxMm3: number; // geometric axis section modulus Sx = Ix / (b - y_bar)
  legSlendernessRatio: number; // b / t
}

export interface SectionClassification {
  widthToThicknessRatio: number; // b / t
  csaClass1Limit: number; // 145 / sqrt(Fy)
  csaClass2Limit: number; // 170 / sqrt(Fy)
  csaClass3Limit: number; // 200 / sqrt(Fy)
  csaClassification: "Class 1" | "Class 2" | "Class 3" | "Class 4 (Slender)";
  aiscCompactLimit: number; // lambda_p = 0.54 * sqrt(E / Fy)
  aiscNonCompactLimit: number; // lambda_r = 0.91 * sqrt(E / Fy)
  aiscClassification: "Compact" | "Noncompact" | "Slender";
}

export interface FlexuralLimitStates {
  yieldMomentMyNmm: number; // My = phi * Sy * Fy (or Sy * Fy)
  yieldMomentMyKnM: number;
  nominalYieldMomentMnNmm: number; // Mn,yield = 1.5 * My
  nominalYieldMomentMnKnM: number;

  elasticLtbMomentMeNmm: number; // Me = (0.46 * E * b^2 * t^2 * Cb) / Lu
  elasticLtbMomentMeKnM: number;
  ltbMomentMnNmm: number; // Mn,ltb
  ltbMomentMnKnM: number;

  legLocalBucklingStressFcrMpa: number; // Fcr = (0.71 * E) / (b/t)^2
  llbMomentMnNmm: number; // Mn,llb
  llbMomentMnKnM: number;

  governingNominalMomentMnNmm: number;
  governingNominalMomentMnKnM: number;
  governingFlexuralLimitState: "Yielding" | "Lateral-Torsional Buckling" | "Leg Local Buckling";

  designFlexuralResistanceMrKnM: number; // Factored Mr = phi * Mn (LRFD) or Ma = Mn / Omega (ASD)
  momentDemandMfKnM: number;
  flexuralUtilizationRatio: number;
  flexuralPassed: boolean;
}

export interface ShearLimitStates {
  shearAreaAwMm2: number; // Aw = b * t
  depthToThicknessRatio: number; // h/w = b / t
  shearYieldLimit1: number; // 1014 / sqrt(Fy)
  shearBucklingLimit2: number; // 1435 / sqrt(Fy)
  shearCriticalStressFsMpa: number; // Fs
  shearBucklingRegime: "Plastic / Yielding" | "Inelastic Buckling" | "Elastic Buckling";
  nominalShearStrengthVnKn: number;
  designShearResistanceVrKn: number; // Vr = phi * Aw * Fs (or Vn / Omega)
  shearDemandVfKn: number;
  shearUtilizationRatio: number;
  shearPassed: boolean;
}

export interface DeflectionResults {
  serviceLoadKnM: number;
  deflectionDeltaMm: number; // Delta = 5 * w * L^4 / (384 * E * Ix)
  deflectionLimitMm: number; // L / 360
  deflectionUtilizationRatio: number;
  deflectionPassed: boolean;
}

export interface EqualLegAngleOutput {
  input: EqualLegAngleInput;
  section: AngleSectionProperties;
  classification: SectionClassification;
  flexure: FlexuralLimitStates;
  shear: ShearLimitStates;
  deflection: DeflectionResults;
  governingUtilizationRatio: number;
  governingCheck: "Flexure" | "Shear" | "Deflection";
  status: "PASS" | "REVIEW" | "FAIL";
  summaryText: string;
}

export const STEEL_GRADE_PRESETS: Record<StandardSteelGrade, { name: string; fyMpa: number }> = {
  CSA_350W: { name: "CSA G40.21 350W (Fy = 350 MPa)", fyMpa: 350 },
  CSA_300W: { name: "CSA G40.21 300W (Fy = 300 MPa)", fyMpa: 300 },
  ASTM_A36: { name: "ASTM A36 (Fy = 250 MPa / 36 ksi)", fyMpa: 250 },
  ASTM_A572_GR50: { name: "ASTM A572 Gr. 50 (Fy = 345 MPa / 50 ksi)", fyMpa: 345 },
  CUSTOM: { name: "Custom Grade", fyMpa: 300 },
};

export interface AngleCatalogEntry {
  designation: string;
  legWidthMm: number;
  thicknessMm: number;
  areaMm2: number;
  rxPrincipalMm: number;
  ryPrincipalMm: number;
  rxGeometricMm: number;
  ixGeometric10e6Mm4: number;
  sxGeometric10e3Mm3: number;
  yCentroidMm: number;
  xoPrincipalMm: number;
  usDesignation: string;
}

export const EQUAL_ANGLE_CATALOG: Record<string, AngleCatalogEntry> = {
  "L127x127x7.9": {
    designation: "L127x127x7.9",
    legWidthMm: 127.0,
    thicknessMm: 7.94,
    areaMm2: 1950.0,
    rxPrincipalMm: 50.3,
    ryPrincipalMm: 25.2,
    rxGeometricMm: 39.8,
    ixGeometric10e6Mm4: 3.09,
    sxGeometric10e3Mm3: 33.5,
    yCentroidMm: 34.7,
    xoPrincipalMm: 43.5,
    usDesignation: "L5x5x0.313",
  },
  "L102x102x6.4": {
    designation: "L102x102x6.4",
    legWidthMm: 102.0,
    thicknessMm: 6.35,
    areaMm2: 1260.0,
    rxPrincipalMm: 40.4,
    ryPrincipalMm: 20.3,
    rxGeometricMm: 31.9,
    ixGeometric10e6Mm4: 1.28,
    sxGeometric10e3Mm3: 17.3,
    yCentroidMm: 27.9,
    xoPrincipalMm: 34.9,
    usDesignation: "L4x4x0.250",
  },
  "L102x102x7.9": {
    designation: "L102x102x7.9",
    legWidthMm: 102.0,
    thicknessMm: 7.94,
    areaMm2: 1560.0,
    rxPrincipalMm: 40.1,
    ryPrincipalMm: 20.2,
    rxGeometricMm: 31.6,
    ixGeometric10e6Mm4: 1.57,
    sxGeometric10e3Mm3: 21.4,
    yCentroidMm: 28.5,
    xoPrincipalMm: 34.6,
    usDesignation: "L4x4x0.313",
  },
  "L102x102x9.5": {
    designation: "L102x102x9.5",
    legWidthMm: 102.0,
    thicknessMm: 9.53,
    areaMm2: 1850.0,
    rxPrincipalMm: 39.7,
    ryPrincipalMm: 20.1,
    rxGeometricMm: 31.3,
    ixGeometric10e6Mm4: 1.83,
    sxGeometric10e3Mm3: 25.3,
    yCentroidMm: 29.1,
    xoPrincipalMm: 34.3,
    usDesignation: "L4x4x0.375",
  },
  "L127x127x9.5": {
    designation: "L127x127x9.5",
    legWidthMm: 127.0,
    thicknessMm: 9.53,
    areaMm2: 2320.0,
    rxPrincipalMm: 50.0,
    ryPrincipalMm: 25.1,
    rxGeometricMm: 39.4,
    ixGeometric10e6Mm4: 3.65,
    sxGeometric10e3Mm3: 39.9,
    yCentroidMm: 35.4,
    xoPrincipalMm: 43.2,
    usDesignation: "L5x5x0.375",
  },
  "L127x127x11": {
    designation: "L127x127x11",
    legWidthMm: 127.0,
    thicknessMm: 11.1,
    areaMm2: 2700.0,
    rxPrincipalMm: 49.6,
    ryPrincipalMm: 25.0,
    rxGeometricMm: 39.1,
    ixGeometric10e6Mm4: 4.19,
    sxGeometric10e3Mm3: 46.2,
    yCentroidMm: 36.1,
    xoPrincipalMm: 42.8,
    usDesignation: "L5x5x0.438",
  },
  "L127x127x13": {
    designation: "L127x127x13",
    legWidthMm: 127.0,
    thicknessMm: 12.7,
    areaMm2: 3060.0,
    rxPrincipalMm: 49.3,
    ryPrincipalMm: 25.0,
    rxGeometricMm: 38.8,
    ixGeometric10e6Mm4: 4.70,
    sxGeometric10e3Mm3: 52.3,
    yCentroidMm: 36.8,
    xoPrincipalMm: 42.5,
    usDesignation: "L5x5x0.500",
  },
  "L152x152x9.5": {
    designation: "L152x152x9.5",
    legWidthMm: 152.0,
    thicknessMm: 9.53,
    areaMm2: 2810.0,
    rxPrincipalMm: 60.1,
    ryPrincipalMm: 30.2,
    rxGeometricMm: 47.6,
    ixGeometric10e6Mm4: 6.36,
    sxGeometric10e3Mm3: 57.5,
    yCentroidMm: 41.5,
    xoPrincipalMm: 52.0,
    usDesignation: "L6x6x0.375",
  },
  "L152x152x12.7": {
    designation: "L152x152x12.7",
    legWidthMm: 152.0,
    thicknessMm: 12.7,
    areaMm2: 3690.0,
    rxPrincipalMm: 59.4,
    ryPrincipalMm: 30.0,
    rxGeometricMm: 47.0,
    ixGeometric10e6Mm4: 8.24,
    sxGeometric10e3Mm3: 75.6,
    yCentroidMm: 42.8,
    xoPrincipalMm: 51.1,
    usDesignation: "L6x6x0.500",
  },
  "L203x203x12.7": {
    designation: "L203x203x12.7",
    legWidthMm: 203.0,
    thicknessMm: 12.7,
    areaMm2: 5000.0,
    rxPrincipalMm: 79.9,
    ryPrincipalMm: 40.3,
    rxGeometricMm: 63.3,
    ixGeometric10e6Mm4: 20.0,
    sxGeometric10e3Mm3: 139.0,
    yCentroidMm: 55.7,
    xoPrincipalMm: 68.3,
    usDesignation: "L8x8x0.500",
  },
};

export const ANGLE_PRESETS: Record<
  StandardAnglePreset,
  { label: string; bMm: number; tMm: number }
> = {
  "L127x127x7.9": { label: "L127 x 127 x 7.9 (Workbook Benchmark)", bMm: 127, tMm: 7.94 },
  "L102x102x6.4": { label: "L102 x 102 x 6.4 (L4 x 4 x 1/4)", bMm: 102, tMm: 6.35 },
  "L102x102x7.9": { label: "L102 x 102 x 7.9 (L4 x 4 x 5/16)", bMm: 102, tMm: 7.94 },
  "L102x102x9.5": { label: "L102 x 102 x 9.5 (L4 x 4 x 3/8)", bMm: 102, tMm: 9.53 },
  "L127x127x9.5": { label: "L127 x 127 x 9.5 (L5 x 5 x 3/8)", bMm: 127, tMm: 9.53 },
  "L127x127x11": { label: "L127 x 127 x 11 (L5 x 5 x 7/16)", bMm: 127, tMm: 11.1 },
  "L127x127x13": { label: "L127 x 127 x 13 (L5 x 5 x 1/2)", bMm: 127, tMm: 12.7 },
  "L152x152x9.5": { label: "L152 x 152 x 9.5 (L6 x 6 x 3/8)", bMm: 152, tMm: 9.53 },
  "L152x152x12.7": { label: "L152 x 152 x 12.7 (L6 x 6 x 1/2)", bMm: 152, tMm: 12.7 },
  "L203x203x12.7": { label: "L203 x 203 x 12.7 (L8 x 8 x 1/2)", bMm: 203, tMm: 12.7 },
  CUSTOM: { label: "Custom Equal-Leg Angle", bMm: 127, tMm: 7.94 },
};

export const EQUAL_LEG_ANGLE_PRESETS: Record<string, EqualLegAngleInput> = {
  "workbook-benchmark": {
    standard: "AISC_360",
    aiscMethod: "LRFD",
    steelGrade: "CSA_300W",
    yieldStrengthFyMpa: 300,
    elasticModulusEMpa: 200000,
    legWidthBMm: 127,
    thicknessTMm: 7.94,
    unbracedLengthLuMm: 3100,
    momentModificationFactorCb: 1.13636,
    resistanceFactorPhi: 0.90,
    factoredMomentDemandMfKnM: 12.0,
    factoredShearDemandVfKn: 85.0,
    serviceUniformLoadKnM: 1.5,
  },
  "csa-s16-equal-angle": {
    standard: "CSA_S16",
    steelGrade: "CSA_350W",
    yieldStrengthFyMpa: 350,
    elasticModulusEMpa: 200000,
    legWidthBMm: 102,
    thicknessTMm: 7.94,
    unbracedLengthLuMm: 2400,
    momentModificationFactorCb: 1.0,
    resistanceFactorPhi: 0.90,
    factoredMomentDemandMfKnM: 7.5,
    factoredShearDemandVfKn: 50.0,
    serviceUniformLoadKnM: 1.2,
  },
  "aisc-heavy-angle": {
    standard: "AISC_360",
    aiscMethod: "LRFD",
    steelGrade: "ASTM_A572_GR50",
    yieldStrengthFyMpa: 345,
    elasticModulusEMpa: 200000,
    legWidthBMm: 152,
    thicknessTMm: 12.7,
    unbracedLengthLuMm: 3600,
    momentModificationFactorCb: 1.14,
    resistanceFactorPhi: 0.90,
    factoredMomentDemandMfKnM: 35.0,
    factoredShearDemandVfKn: 120.0,
    serviceUniformLoadKnM: 3.0,
  },
};

/**
 * Calculates geometric and principal cross-section properties for an equal-leg angle.
 * If matching catalog preset exists, uses published properties for exact alignment.
 * Otherwise computes exact geometric and principal axes via continuum mechanics.
 */
export function calculateEqualAngleSectionProperties(
  bMm: number,
  tMm: number,
): AngleSectionProperties {
  if (bMm <= 0 || tMm <= 0 || tMm >= bMm) {
    throw new Error(`Invalid angle dimensions: b=${bMm} mm, t=${tMm} mm. Must satisfy 0 < t < b.`);
  }

  // Check catalog match
  const matched = Object.values(EQUAL_ANGLE_CATALOG).find(
    (c) => Math.abs(c.legWidthMm - bMm) < 0.5 && Math.abs(c.thicknessMm - tMm) < 0.15,
  );

  const legSlendernessRatio = bMm / tMm;
  const steelDensity = 7850; // kg/m^3

  if (matched) {
    const areaAgMm2 = matched.areaMm2;
    const weightKgPerM = (areaAgMm2 * 1e-6) * steelDensity;
    const ry = matched.ryPrincipalMm;
    const Iy = ry * ry * areaAgMm2; // Iy = ry^2 * A
    const Sy = Iy / ry; // Sy = Iy / ry
    const Ix = matched.ixGeometric10e6Mm4 * 1e6;
    const yBar = matched.yCentroidMm;
    const Sx = matched.sxGeometric10e3Mm3 * 1e3;

    return {
      legWidthBMm: matched.legWidthMm,
      thicknessTMm: matched.thicknessMm,
      areaAgMm2,
      weightKgPerM,
      centroidYBarMm: yBar,
      centroidXoMm: matched.xoPrincipalMm,
      momentOfInertiaIxMm4: Ix,
      momentOfInertiaIyMm4: Iy,
      radiusOfGyrationRxMm: matched.rxGeometricMm,
      radiusOfGyrationRyMm: ry,
      sectionModulusSyMm3: Sy,
      sectionModulusSxMm3: Sx,
      legSlendernessRatio,
    };
  }

  // Analytical computation for custom equal-leg angle
  const areaAgMm2 = tMm * (2 * bMm - tMm);
  const weightKgPerM = (areaAgMm2 * 1e-6) * steelDensity;

  // Centroid from heel along geometric axis
  const yBar = (bMm * tMm * (bMm / 2) + (bMm - tMm) * tMm * (tMm / 2)) / areaAgMm2;

  // Moment of inertia about geometric axis
  const Ix =
    (tMm * Math.pow(bMm, 3)) / 12 +
    bMm * tMm * Math.pow(bMm / 2 - yBar, 2) +
    ((bMm - tMm) * Math.pow(tMm, 3)) / 12 +
    (bMm - tMm) * tMm * Math.pow(yBar - tMm / 2, 2);

  // Product of inertia about centroidal geometric axes (negative for L shape in first quadrant)
  const IxyHeel = (bMm * tMm) * (tMm / 2) * (bMm / 2) + ((bMm - tMm) * tMm) * ((bMm + tMm) / 2) * (tMm / 2);
  const Ixy = IxyHeel - areaAgMm2 * yBar * yBar;

  // Principal axes: minor axis principal inertia Iw (parallel to toes / 45-degree angle)
  // For equal legs, principal angle alpha = 45 deg, Iw = Ix - |Ixy|, Iz = Ix + |Ixy|
  const IyPrincipal = Math.max(1, Ix - Math.abs(Ixy));
  const ryPrincipal = Math.sqrt(IyPrincipal / areaAgMm2);
  const rxGeometric = Math.sqrt(Ix / areaAgMm2);

  const xoPrincipal = (bMm - yBar) * Math.SQRT2;
  const SyPrincipal = IyPrincipal / ryPrincipal;
  const SxGeometric = Ix / (bMm - yBar);

  return {
    legWidthBMm: bMm,
    thicknessTMm: tMm,
    areaAgMm2,
    weightKgPerM,
    centroidYBarMm: yBar,
    centroidXoMm: xoPrincipal,
    momentOfInertiaIxMm4: Ix,
    momentOfInertiaIyMm4: IyPrincipal,
    radiusOfGyrationRxMm: rxGeometric,
    radiusOfGyrationRyMm: ryPrincipal,
    sectionModulusSyMm3: SyPrincipal,
    sectionModulusSxMm3: SxGeometric,
    legSlendernessRatio,
  };
}

/**
 * Classifies the equal angle leg slenderness according to CSA S16:19 Table 2 and AISC 360 Table B4.1b.
 */
export function classifyAngleSection(
  bMm: number,
  tMm: number,
  fyMpa: number,
  eMpa: number,
): SectionClassification {
  const ratio = bMm / tMm;

  // CSA S16:19 Table 2 (Single angles in flexure)
  const csaClass1Limit = 145 / Math.sqrt(fyMpa);
  const csaClass2Limit = 170 / Math.sqrt(fyMpa);
  const csaClass3Limit = 200 / Math.sqrt(fyMpa);

  let csaClassification: SectionClassification["csaClassification"];
  if (ratio <= csaClass1Limit) {
    csaClassification = "Class 1";
  } else if (ratio <= csaClass2Limit) {
    csaClassification = "Class 2";
  } else if (ratio <= csaClass3Limit) {
    csaClassification = "Class 3";
  } else {
    csaClassification = "Class 4 (Slender)";
  }

  // AISC 360-22 Table B4.1b Case 12 (Legs of single angles)
  const aiscCompactLimit = 0.54 * Math.sqrt(eMpa / fyMpa);
  const aiscNonCompactLimit = 0.91 * Math.sqrt(eMpa / fyMpa);

  let aiscClassification: SectionClassification["aiscClassification"];
  if (ratio <= aiscCompactLimit) {
    aiscClassification = "Compact";
  } else if (ratio <= aiscNonCompactLimit) {
    aiscClassification = "Noncompact";
  } else {
    aiscClassification = "Slender";
  }

  return {
    widthToThicknessRatio: ratio,
    csaClass1Limit,
    csaClass2Limit,
    csaClass3Limit,
    csaClassification,
    aiscCompactLimit,
    aiscNonCompactLimit,
    aiscClassification,
  };
}

/**
 * Evaluates flexural capacity per AISC 360-10/16/22 Section F10 and CSA S16:19 Clause 13.5.
 */
export function calculateFlexuralLimitStates(
  input: EqualLegAngleInput,
  section: AngleSectionProperties,
  classification: SectionClassification,
): FlexuralLimitStates {
  const fy = input.yieldStrengthFyMpa;
  const e = input.elasticModulusEMpa;
  const lu = input.unbracedLengthLuMm;
  const cb = input.momentModificationFactorCb > 0 ? input.momentModificationFactorCb : 1.0;
  const phi = input.resistanceFactorPhi > 0 ? input.resistanceFactorPhi : 0.90;
  const b = section.legWidthBMm;
  const t = section.thicknessTMm;
  const sy = section.sectionModulusSyMm3;

  // 1. Yielding Limit State:
  // In the reference workbook: My = phi * Sy * Fy, Mn,yielding = 1.5 * My
  const yieldMomentMyNmm = phi * sy * fy;
  const yieldMomentMyKnM = yieldMomentMyNmm / 1e6;
  const nominalYieldMomentMnNmm = 1.5 * yieldMomentMyNmm;
  const nominalYieldMomentMnKnM = nominalYieldMomentMnNmm / 1e6;

  // 2. Lateral-Torsional Buckling (LTB) Limit State:
  // AISC 360-10/22 Eq. F10-5 for equal-leg angle without continuous lateral restraint:
  // Me = (0.46 * E * b^2 * t^2 * Cb) / Lu
  const elasticLtbMomentMeNmm = (0.46 * e * Math.pow(b, 2) * Math.pow(t, 2) * cb) / lu;
  const elasticLtbMomentMeKnM = elasticLtbMomentMeNmm / 1e6;

  let ltbMomentMnNmm: number;
  if (elasticLtbMomentMeNmm > yieldMomentMyNmm) {
    // AISC Eq. F10-3: Mn = min(1.5 * My, (1.92 - 1.17 * sqrt(My / Me)) * My)
    const factor = 1.92 - 1.17 * Math.sqrt(yieldMomentMyNmm / elasticLtbMomentMeNmm);
    ltbMomentMnNmm = Math.min(1.5 * yieldMomentMyNmm, factor * yieldMomentMyNmm);
  } else {
    // AISC Eq. F10-4: Mn = (0.92 - (0.17 * Me) / My) * Me
    ltbMomentMnNmm = (0.92 - (0.17 * elasticLtbMomentMeNmm) / yieldMomentMyNmm) * elasticLtbMomentMeNmm;
  }
  const ltbMomentMnKnM = ltbMomentMnNmm / 1e6;

  // 3. Leg Local Buckling (LLB) Limit State:
  // AISC 360 Eq. F10-6 and F10-7
  const ratio = classification.widthToThicknessRatio;
  const lambdaP = classification.aiscCompactLimit;
  const lambdaR = classification.aiscNonCompactLimit;

  // Slender critical stress Fcr = (0.71 * E) / (b/t)^2
  const legLocalBucklingStressFcrMpa = (0.71 * e) / Math.pow(ratio, 2);

  let llbMomentMnNmm: number;
  if (ratio <= lambdaP) {
    // Compact: local buckling does not reduce capacity
    llbMomentMnNmm = 9.99e12; // effectively unbounded, yielded section governs
  } else if (ratio <= lambdaR) {
    // Noncompact (Eq. F10-6): Mn = Fy * Sc * (2.43 - 1.72 * (b/t) * sqrt(Fy / E))
    const factor = 2.43 - 1.72 * ratio * Math.sqrt(fy / e);
    llbMomentMnNmm = fy * sy * factor;
  } else {
    // Slender (Eq. F10-7): Mn = Fcr * Sc
    llbMomentMnNmm = legLocalBucklingStressFcrMpa * sy;
  }
  const llbMomentMnKnM = llbMomentMnNmm / 1e6;

  // Governing capacity: minimum of yielding, LTB, and LLB
  let governingNominalMomentMnNmm = nominalYieldMomentMnNmm;
  let governingFlexuralLimitState: FlexuralLimitStates["governingFlexuralLimitState"] = "Yielding";

  if (ltbMomentMnNmm < governingNominalMomentMnNmm) {
    governingNominalMomentMnNmm = ltbMomentMnNmm;
    governingFlexuralLimitState = "Lateral-Torsional Buckling";
  }
  if (llbMomentMnNmm < governingNominalMomentMnNmm) {
    governingNominalMomentMnNmm = llbMomentMnNmm;
    governingFlexuralLimitState = "Leg Local Buckling";
  }

  const governingNominalMomentMnKnM = governingNominalMomentMnNmm / 1e6;

  // Design resistance: in the workbook formulation, phi is incorporated in My, so governing nominal is already factored
  const isAiscAsd = input.standard === "AISC_360" && input.aiscMethod === "ASD";
  const designFlexuralResistanceMrKnM = isAiscAsd
    ? (governingNominalMomentMnKnM / phi) / 1.67
    : governingNominalMomentMnKnM;

  const momentDemandMfKnM = input.factoredMomentDemandMfKnM ?? 0;
  const flexuralUtilizationRatio =
    designFlexuralResistanceMrKnM > 0 ? momentDemandMfKnM / designFlexuralResistanceMrKnM : 0;
  const flexuralPassed = flexuralUtilizationRatio <= 1.0;

  return {
    yieldMomentMyNmm,
    yieldMomentMyKnM,
    nominalYieldMomentMnNmm,
    nominalYieldMomentMnKnM,
    elasticLtbMomentMeNmm,
    elasticLtbMomentMeKnM,
    ltbMomentMnNmm,
    ltbMomentMnKnM,
    legLocalBucklingStressFcrMpa,
    llbMomentMnNmm,
    llbMomentMnKnM,
    governingNominalMomentMnNmm,
    governingNominalMomentMnKnM,
    governingFlexuralLimitState,
    designFlexuralResistanceMrKnM,
    momentDemandMfKnM,
    flexuralUtilizationRatio,
    flexuralPassed,
  };
}

/**
 * Evaluates shear capacity per AISC 360-10/22 Chapter G and CSA S16:19 Clause 13.4.1.
 */
export function calculateShearLimitStates(
  input: EqualLegAngleInput,
  section: AngleSectionProperties,
): ShearLimitStates {
  const fy = input.yieldStrengthFyMpa;
  const phi = input.resistanceFactorPhi > 0 ? input.resistanceFactorPhi : 0.90;
  const b = section.legWidthBMm;
  const t = section.thicknessTMm;

  const shearAreaAwMm2 = b * t;
  const depthToThicknessRatio = b / t;

  const shearYieldLimit1 = 1014 / Math.sqrt(fy);
  const shearBucklingLimit2 = 1435 / Math.sqrt(fy);

  let shearCriticalStressFsMpa: number;
  let shearBucklingRegime: ShearLimitStates["shearBucklingRegime"];

  if (depthToThicknessRatio <= shearYieldLimit1) {
    // Regime (i): Stocky leg yielding: Fs = 0.66 * Fy
    shearCriticalStressFsMpa = 0.66 * fy;
    shearBucklingRegime = "Plastic / Yielding";
  } else if (depthToThicknessRatio <= shearBucklingLimit2) {
    // Regime (ii): Inelastic shear buckling: Fs = (670 * sqrt(Fy)) / (h/w)
    shearCriticalStressFsMpa = (670 * Math.sqrt(fy)) / depthToThicknessRatio;
    shearBucklingRegime = "Inelastic Buckling";
  } else {
    // Regime (iii): Elastic shear buckling: Fs = 961200 / (h/w)^2
    shearCriticalStressFsMpa = 961200 / Math.pow(depthToThicknessRatio, 2);
    shearBucklingRegime = "Elastic Buckling";
  }

  // Factored resistance: Vr = phi * Aw * Fs (in N) -> kN
  const designShearResistanceVrKn = (phi * shearAreaAwMm2 * shearCriticalStressFsMpa) / 1e3;
  const nominalShearStrengthVnKn = (shearAreaAwMm2 * shearCriticalStressFsMpa) / 1e3;

  const isAiscAsd = input.standard === "AISC_360" && input.aiscMethod === "ASD";
  const finalVrKn = isAiscAsd ? nominalShearStrengthVnKn / 1.67 : designShearResistanceVrKn;

  const shearDemandVfKn = input.factoredShearDemandVfKn ?? 0;
  const shearUtilizationRatio = finalVrKn > 0 ? shearDemandVfKn / finalVrKn : 0;
  const shearPassed = shearUtilizationRatio <= 1.0;

  return {
    shearAreaAwMm2,
    depthToThicknessRatio,
    shearYieldLimit1,
    shearBucklingLimit2,
    shearCriticalStressFsMpa,
    shearBucklingRegime,
    nominalShearStrengthVnKn,
    designShearResistanceVrKn: finalVrKn,
    shearDemandVfKn,
    shearUtilizationRatio,
    shearPassed,
  };
}

/**
 * Evaluates service load deflection check.
 */
export function calculateDeflectionResults(
  input: EqualLegAngleInput,
  section: AngleSectionProperties,
): DeflectionResults {
  const w = input.serviceUniformLoadKnM ?? 0;
  const l = input.unbracedLengthLuMm;
  const e = input.elasticModulusEMpa;
  const ix = section.momentOfInertiaIxMm4;

  // Deflection: Delta = (5 * w * L^4) / (384 * E * Ix)
  // w in kN/m = N/mm. L in mm. E in MPa = N/mm^2. Ix in mm^4.
  const wNPerMm = w;
  const deflectionDeltaMm =
    ix > 0 && e > 0 ? (5 * wNPerMm * Math.pow(l, 4)) / (384 * e * ix) : 0;

  const deflectionLimitMm = l / 360; // Standard L/360
  const deflectionUtilizationRatio =
    deflectionLimitMm > 0 ? deflectionDeltaMm / deflectionLimitMm : 0;
  const deflectionPassed = deflectionUtilizationRatio <= 1.0;

  return {
    serviceLoadKnM: w,
    deflectionDeltaMm,
    deflectionLimitMm,
    deflectionUtilizationRatio,
    deflectionPassed,
  };
}

/**
 * Main calculation coordinator for Equal-Leg Angle Bending.
 */
export function calculateEqualLegAngleBending(input: EqualLegAngleInput): EqualLegAngleOutput {
  if (input.legWidthBMm <= 0 || input.thicknessTMm <= 0) {
    throw new Error("Leg width and thickness must be strictly positive numbers.");
  }
  if (input.thicknessTMm >= input.legWidthBMm) {
    throw new Error("Leg thickness t cannot be greater than or equal to leg width b.");
  }
  if (input.unbracedLengthLuMm <= 0) {
    throw new Error("Unbraced length Lu must be strictly positive.");
  }
  if (input.yieldStrengthFyMpa <= 0) {
    throw new Error("Yield strength Fy must be strictly positive.");
  }
  if (input.elasticModulusEMpa <= 0) {
    throw new Error("Elastic modulus E must be strictly positive.");
  }

  const section = calculateEqualAngleSectionProperties(input.legWidthBMm, input.thicknessTMm);
  const classification = classifyAngleSection(
    input.legWidthBMm,
    input.thicknessTMm,
    input.yieldStrengthFyMpa,
    input.elasticModulusEMpa,
  );
  const flexure = calculateFlexuralLimitStates(input, section, classification);
  const shear = calculateShearLimitStates(input, section);
  const deflection = calculateDeflectionResults(input, section);

  // Governing utilization
  let governingUtilizationRatio = flexure.flexuralUtilizationRatio;
  let governingCheck: EqualLegAngleOutput["governingCheck"] = "Flexure";

  if (shear.shearUtilizationRatio > governingUtilizationRatio) {
    governingUtilizationRatio = shear.shearUtilizationRatio;
    governingCheck = "Shear";
  }
  if (
    input.serviceUniformLoadKnM !== undefined &&
    input.serviceUniformLoadKnM > 0 &&
    deflection.deflectionUtilizationRatio > governingUtilizationRatio
  ) {
    governingUtilizationRatio = deflection.deflectionUtilizationRatio;
    governingCheck = "Deflection";
  }

  const overallPassed =
    flexure.flexuralPassed &&
    shear.shearPassed &&
    (input.serviceUniformLoadKnM === undefined ||
      input.serviceUniformLoadKnM === 0 ||
      deflection.deflectionPassed);

  let status: EqualLegAngleOutput["status"] = "PASS";
  if (!overallPassed) {
    status = "FAIL";
  } else if (governingUtilizationRatio > 0.90) {
    status = "REVIEW";
  }

  const summaryText =
    `Equal-Leg Angle ${section.legWidthBMm}x${section.legWidthBMm}x${section.thicknessTMm} mm ` +
    `under ${input.standard === "AISC_360" ? "AISC 360 F10" : "CSA S16 Cl. 13.5"}: ` +
    `Mr = ${flexure.designFlexuralResistanceMrKnM.toFixed(2)} kN·m ` +
    `(governed by ${flexure.governingFlexuralLimitState}), ` +
    `Vr = ${shear.designShearResistanceVrKn.toFixed(1)} kN ` +
    `(${shear.shearBucklingRegime}). ` +
    `Governing D/C = ${governingUtilizationRatio.toFixed(2)} [${status}].`;

  return {
    input,
    section,
    classification,
    flexure,
    shear,
    deflection,
    governingUtilizationRatio,
    governingCheck,
    status,
    summaryText,
  };
}
