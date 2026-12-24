/**
 * STEEL AND ALUMINUM MEMBER CAPACITY ENGINE (ARCHIVE 1)
 *
 * Governing Standards:
 * - CSA S16:19 (Design of Steel Structures, SI)
 * - AISC 360-22 (Specification for Structural Steel Buildings, SI)
 * - CSA S157:17 (Strength Design in Aluminum, SI) & AA ADM 2020
 *
 * Scope:
 * - Comprehensive cross-section classification (Class 1 plastic, Class 2 compact,
 *   Class 3 non-compact, Class 4 slender).
 * - Factored major-axis flexural resistance Mrx accounting for lateral-torsional
 *   buckling (LTB), unbraced length Lb, and moment gradient coefficient omega2 / Cb.
 * - Factored minor-axis flexural resistance Mry (yielding and plastic reserve limits).
 * - Factored axial compressive resistance Cr (Pr) accounting for Euler buckling,
 *   slenderness limits, and non-dimensional column curves.
 * - Factored shear resistance Vrx and Vry for webs and flanges.
 * - Combined axial compression, biaxial bending, and shear interaction ratios.
 * - Elastic serviceability deflections under service loading.
 * - Dedicated material properties for Structural Steel (350W, 300W, A992, A36, A500)
 *   and Structural Aluminum (6061-T6, welded HAZ 6061-T6, 6063-T6, 6005A-T61).
 *
 * Zero external runtime dependencies. Pure TypeScript.
 */

export type StructuralMaterialType = "steel" | "aluminum";

export type GoverningStandard = "CSA_S16" | "AISC_360" | "CSA_S157";

export type SectionGeometryType = "W_SHAPE" | "HSS_RECT" | "CHANNEL" | "ROUND_HSS";

export type SectionClass = "Class 1 (Plastic)" | "Class 2 (Compact)" | "Class 3 (Non-compact)" | "Class 4 (Slender)";

export interface SteelAluminumMemberInput {
  standard: GoverningStandard;
  materialType: StructuralMaterialType;
  materialGrade: string;
  sectionShape: SectionGeometryType;
  sectionName: string;

  // Geometry dimensions (mm)
  depthMm: number;
  flangeWidthMm: number;
  flangeThicknessMm: number;
  webThicknessMm: number;

  // Material properties (MPa / GPa)
  yieldStrengthMpa: number;
  ultimateStrengthMpa: number;
  elasticModulusGpa: number;
  shearModulusGpa: number;
  isWeldedHaz: boolean; // For aluminum: applies Heat-Affected Zone (HAZ) strength reductions

  // Unbraced lengths & boundary conditions (m)
  unbracedLengthFlexureM: number; // Lb for LTB
  effectiveLengthXAxisM: number;  // Kx * Lx for column buckling
  effectiveLengthYAxisM: number;  // Ky * Ly for column buckling
  momentGradientOmega2: number;   // omega2 (CSA S16) or Cb (AISC 360), default 1.0

  // Factored design actions (Ultimate Limit States - ULS)
  factoredAxialCompressionKn: number; // Cf / Pu
  factoredMomentMajorKnM: number;      // Mfx / Mux
  factoredMomentMinorKnM: number;      // Mfy / Muy
  factoredShearMajorKn: number;        // Vfx / Vux
  factoredShearMinorKn: number;        // Vfy / Vuy

  // Service design actions (Serviceability Limit States - SLS)
  serviceMomentMajorKnM: number;
  serviceMomentMinorKnM: number;
  serviceDeflectionSpanLimit: number; // e.g. 360 for L/360, 240 for L/240
}

export interface SectionGeometricProperties {
  areaMm2: number;
  weightKgPerM: number;
  momentOfInertiaXMm4: number;
  momentOfInertiaYMm4: number;
  elasticSectionModulusXMm3: number;
  elasticSectionModulusYMm3: number;
  plasticSectionModulusXMm3: number;
  plasticSectionModulusYMm3: number;
  radiusOfGyrationXMm: number;
  radiusOfGyrationYMm: number;
  torsionalConstantJ10e3Mm4: number; // J in 10^3 mm^4
  warpingConstantCw10e9Mm6: number;  // Cw in 10^9 mm^6
  flangeSlendernessRatio: number;    // b / t
  webSlendernessRatio: number;       // h / w
}

export interface SectionClassificationResult {
  flangeClass: SectionClass;
  webClass: SectionClass;
  overallClass: SectionClass;
  flangeLimitClass1: number;
  flangeLimitClass2: number;
  flangeLimitClass3: number;
  webLimitClass1: number;
  webLimitClass2: number;
  webLimitClass3: number;
}

export interface MemberCapacityOutput {
  standard: GoverningStandard;
  materialType: StructuralMaterialType;
  materialGrade: string;
  sectionShape: SectionGeometryType;
  sectionName: string;
  properties: SectionGeometricProperties;
  classification: SectionClassificationResult;

  // Resistance factors applied
  resistanceFactorFlexure: number;     // phi (CSA S16) or phi_b (AISC 360)
  resistanceFactorCompression: number; // phi or phi_c
  resistanceFactorShear: number;       // phi or phi_v

  // Flexural resistances (kN·m)
  plasticMomentMajorKnM: number;       // Mpx
  yieldMomentMajorKnM: number;         // Myx
  elasticBucklingMomentMuKnM: number;  // Mu (LTB elastic critical moment)
  factoredMomentResistanceMajorKnM: number; // Mrx (accounting for LTB & section class)
  plasticMomentMinorKnM: number;       // Mpy
  yieldMomentMinorKnM: number;         // Myy
  factoredMomentResistanceMinorKnM: number; // Mry

  // Axial compressive resistance (kN)
  eulerBucklingStressFeMpa: number;    // Fe
  columnSlendernessParameter: number;  // lambda or lambda_c
  governingSlendernessRatio: number;   // KL/r
  factoredAxialResistanceKn: number;   // Cr / Pr

  // Shear resistances (kN)
  factoredShearResistanceMajorKn: number; // Vrx / Vux
  factoredShearResistanceMinorKn: number; // Vry / Vuy

  // Interaction demand / capacity ratios
  ratioFlexureMajor: number;           // Mfx / Mrx
  ratioFlexureMinor: number;           // Mfy / Mry
  ratioAxial: number;                  // Cf / Cr
  ratioAxialCompression: number;       // Cf / Cr
  ratioShearMajor: number;              // Vfx / Vrx
  ratioShearMinor: number;              // Vfy / Vry
  ratioCrossSectionStrength: number;   // Cf/Cr + 0.85 Mfx/Mrx + 0.60 Mfy/Mry
  ratioOverallStability: number;       // Cf/Cr + U1x Mfx/Mrx,ltb + U1y Mfy/Mry
  ratioBiaxialFlexure: number;         // Mfx/Mrx + Mfy/Mry
  governingDemandCapacityRatio: number;
  isAcceptable: boolean;

  // Serviceability deflection
  serviceDeflectionMajorMm: number;
  allowableDeflectionMm: number;
  isDeflectionAcceptable: boolean;

  // Engineering narrative, notes & warnings
  notes: string[];
  warnings: string[];
}

export interface SectionPreset {
  id: string;
  name: string;
  shape: SectionGeometryType;
  materialType: StructuralMaterialType;
  depthMm: number;
  flangeWidthMm: number;
  flangeThicknessMm: number;
  webThicknessMm: number;
  defaultGrade: string;
  description: string;
}

export const PRESET_SECTIONS: readonly SectionPreset[] = [
  {
    id: "w310-38-7",
    name: "W310×38.7 (W12×26)",
    shape: "W_SHAPE",
    materialType: "steel",
    depthMm: 310,
    flangeWidthMm: 165,
    flangeThicknessMm: 9.7,
    webThicknessMm: 5.8,
    defaultGrade: "350W",
    description: "Standard Canadian wide-flange section (CSA G40.21 / ASTM A992)",
  },
  {
    id: "w360-44-6",
    name: "W360×44.6 (W14×30)",
    shape: "W_SHAPE",
    materialType: "steel",
    depthMm: 352,
    flangeWidthMm: 171,
    flangeThicknessMm: 9.8,
    webThicknessMm: 6.9,
    defaultGrade: "350W",
    description: "Medium-span wide-flange beam (CSA G40.21 350W)",
  },
  {
    id: "w200-26-6",
    name: "W200×26.6 (W8×18)",
    shape: "W_SHAPE",
    materialType: "steel",
    depthMm: 207,
    flangeWidthMm: 133,
    flangeThicknessMm: 8.4,
    webThicknessMm: 5.8,
    defaultGrade: "350W",
    description: "Compact column / beam section (CSA G40.21 350W)",
  },
  {
    id: "hss152-152-6-4",
    name: "HSS 152×152×6.4 (HSS 6×6×1/4)",
    shape: "HSS_RECT",
    materialType: "steel",
    depthMm: 152,
    flangeWidthMm: 152,
    flangeThicknessMm: 6.35,
    webThicknessMm: 6.35,
    defaultGrade: "350W",
    description: "Square hollow structural section (CSA G40.21 Class C / ASTM A500 Gr C)",
  },
  {
    id: "hss203-102-6-4",
    name: "HSS 203×102×6.4 (HSS 8×4×1/4)",
    shape: "HSS_RECT",
    materialType: "steel",
    depthMm: 203,
    flangeWidthMm: 102,
    flangeThicknessMm: 6.35,
    webThicknessMm: 6.35,
    defaultGrade: "350W",
    description: "Rectangular hollow structural section (CSA G40.21 / ASTM A500)",
  },
  {
    id: "c200-17-1",
    name: "C200×17.1 (C8×11.5)",
    shape: "CHANNEL",
    materialType: "steel",
    depthMm: 203,
    flangeWidthMm: 57,
    flangeThicknessMm: 9.9,
    webThicknessMm: 5.6,
    defaultGrade: "300W",
    description: "Standard structural channel section (CSA G40.21 300W)",
  },
  {
    id: "alum-tube-150-75-5",
    name: "Alum Tube 150×75×5.0",
    shape: "HSS_RECT",
    materialType: "aluminum",
    depthMm: 150,
    flangeWidthMm: 75,
    flangeThicknessMm: 5.0,
    webThicknessMm: 5.0,
    defaultGrade: "6061-T6 Extruded",
    description: "Extruded structural aluminum rectangular tube (CSA S157 / AA ADM)",
  },
  {
    id: "alum-i-150-100-6-8",
    name: "Alum I-Beam 150×100×8/6",
    shape: "W_SHAPE",
    materialType: "aluminum",
    depthMm: 150,
    flangeWidthMm: 100,
    flangeThicknessMm: 8.0,
    webThicknessMm: 6.0,
    defaultGrade: "6061-T6 Extruded",
    description: "Extruded structural aluminum I-beam (CSA S157 / AA ADM)",
  },
  {
    id: "alum-tube-100-50-4",
    name: "Alum Tube 100×50×4.0",
    shape: "HSS_RECT",
    materialType: "aluminum",
    depthMm: 100,
    flangeWidthMm: 50,
    flangeThicknessMm: 4.0,
    webThicknessMm: 4.0,
    defaultGrade: "6063-T6 Extruded",
    description: "Extruded architectural/structural aluminum tube (CSA S157)",
  },
];

export interface MaterialGradePreset {
  grade: string;
  materialType: StructuralMaterialType;
  yieldStrengthMpa: number;
  ultimateStrengthMpa: number;
  elasticModulusGpa: number;
  shearModulusGpa: number;
  description: string;
}

export const MATERIAL_GRADES: readonly MaterialGradePreset[] = [
  {
    grade: "350W",
    materialType: "steel",
    yieldStrengthMpa: 350,
    ultimateStrengthMpa: 450,
    elasticModulusGpa: 200,
    shearModulusGpa: 77,
    description: "CSA G40.21 350W structural steel (Standard Canadian building grade)",
  },
  {
    grade: "300W",
    materialType: "steel",
    yieldStrengthMpa: 300,
    ultimateStrengthMpa: 450,
    elasticModulusGpa: 200,
    shearModulusGpa: 77,
    description: "CSA G40.21 300W structural steel (Common channel & plate grade)",
  },
  {
    grade: "ASTM A992 / Gr 50",
    materialType: "steel",
    yieldStrengthMpa: 345,
    ultimateStrengthMpa: 450,
    elasticModulusGpa: 200,
    shearModulusGpa: 77,
    description: "ASTM A992 / AISC 360-22 Grade 50 wide-flange steel",
  },
  {
    grade: "ASTM A36",
    materialType: "steel",
    yieldStrengthMpa: 250,
    ultimateStrengthMpa: 400,
    elasticModulusGpa: 200,
    shearModulusGpa: 77,
    description: "ASTM A36 carbon structural steel",
  },
  {
    grade: "6061-T6 Extruded",
    materialType: "aluminum",
    yieldStrengthMpa: 240,
    ultimateStrengthMpa: 260,
    elasticModulusGpa: 70,
    shearModulusGpa: 26,
    description: "Extruded 6061-T6 aluminum alloy (CSA S157:17 / AA ADM 2020)",
  },
  {
    grade: "6061-T6 Welded HAZ",
    materialType: "aluminum",
    yieldStrengthMpa: 110,
    ultimateStrengthMpa: 165,
    elasticModulusGpa: 70,
    shearModulusGpa: 26,
    description: "Welded heat-affected zone (HAZ) 6061-T6 aluminum (CSA S157:17 Table 3)",
  },
  {
    grade: "6063-T6 Extruded",
    materialType: "aluminum",
    yieldStrengthMpa: 170,
    ultimateStrengthMpa: 205,
    elasticModulusGpa: 70,
    shearModulusGpa: 26,
    description: "Extruded 6063-T6 architectural/structural aluminum alloy",
  },
  {
    grade: "6005A-T61",
    materialType: "aluminum",
    yieldStrengthMpa: 215,
    ultimateStrengthMpa: 260,
    elasticModulusGpa: 70,
    shearModulusGpa: 26,
    description: "High-strength structural extrusion alloy 6005A-T61",
  },
];

export const DEFAULT_STEEL_ALUMINUM_INPUT: SteelAluminumMemberInput = {
  standard: "CSA_S16",
  materialType: "steel",
  materialGrade: "350W",
  sectionShape: "W_SHAPE",
  sectionName: "W310×38.7 (W12×26)",

  depthMm: 310,
  flangeWidthMm: 165,
  flangeThicknessMm: 9.7,
  webThicknessMm: 5.8,

  yieldStrengthMpa: 350,
  ultimateStrengthMpa: 450,
  elasticModulusGpa: 200,
  shearModulusGpa: 77,
  isWeldedHaz: false,

  unbracedLengthFlexureM: 3.0,
  effectiveLengthXAxisM: 3.5,
  effectiveLengthYAxisM: 3.0,
  momentGradientOmega2: 1.0,

  factoredAxialCompressionKn: 120,
  factoredMomentMajorKnM: 85,
  factoredMomentMinorKnM: 12,
  factoredShearMajorKn: 65,
  factoredShearMinorKn: 15,

  serviceMomentMajorKnM: 55,
  serviceMomentMinorKnM: 8,
  serviceDeflectionSpanLimit: 360,
};

/**
 * Computes exact analytical cross-section properties.
 */
export function calculateSectionGeometricProperties(
  shape: SectionGeometryType,
  d: number,
  bf: number,
  tf: number,
  tw: number,
  materialType: StructuralMaterialType,
): SectionGeometricProperties {
  let A = 0;
  let Ix = 0;
  let Iy = 0;
  let Zx = 0;
  let Zy = 0;
  let J = 0;
  let Cw = 0;
  let bOverT = 0;
  let hOverW = 0;

  if (shape === "W_SHAPE") {
    // I-Beam / Wide Flange
    const hw = Math.max(1, d - 2 * tf);
    A = 2 * bf * tf + hw * tw;
    Ix = (bf * Math.pow(d, 3) - (bf - tw) * Math.pow(hw, 3)) / 12;
    Iy = (2 * tf * Math.pow(bf, 3) + hw * Math.pow(tw, 3)) / 12;
    Zx = bf * tf * (d - tf) + 0.25 * tw * Math.pow(hw, 2);
    Zy = 0.5 * tf * Math.pow(bf, 2) + 0.25 * hw * Math.pow(tw, 2);
    // St. Venant torsion constant J
    J = (2 * bf * Math.pow(tf, 3) + hw * Math.pow(tw, 3)) / 3;
    // Warping constant Cw = Iy * (d - tf)^2 / 4
    Cw = (Iy * Math.pow(d - tf, 2)) / 4;
    bOverT = (bf / 2) / tf;
    hOverW = hw / tw;
  } else if (shape === "HSS_RECT") {
    // Rectangular / Square Tube
    const H = d;
    const B = bf;
    const t = (tf + tw) / 2; // uniform thickness
    const hi = Math.max(1, H - 2 * t);
    const bi = Math.max(1, B - 2 * t);
    A = H * B - hi * bi;
    Ix = (B * Math.pow(H, 3) - bi * Math.pow(hi, 3)) / 12;
    Iy = (H * Math.pow(B, 3) - hi * Math.pow(bi, 3)) / 12;
    Zx = (B * Math.pow(H, 2) - bi * Math.pow(hi, 2)) / 4;
    Zy = (H * Math.pow(B, 2) - hi * Math.pow(bi, 2)) / 4;
    // Closed tube torsion J = 4 * Amean^2 * t / Pmean
    const Amean = (H - t) * (B - t);
    const Pmean = 2 * ((H - t) + (B - t));
    J = (4 * Math.pow(Amean, 2) * t) / Math.max(1, Pmean);
    Cw = 0; // negligible for closed tubes
    bOverT = (B - 3 * t) / t;
    hOverW = (H - 3 * t) / t;
  } else if (shape === "CHANNEL") {
    // Channel Section (C-Shape)
    const hw = Math.max(1, d - 2 * tf);
    A = 2 * bf * tf + hw * tw;
    Ix = (bf * Math.pow(d, 3) - (bf - tw) * Math.pow(hw, 3)) / 12;
    // Centroid along minor axis
    const xCentroid = (2 * (bf * tf) * (bf / 2) + (hw * tw) * (tw / 2)) / A;
    Iy = (2 * (tf * Math.pow(bf, 3) / 12 + bf * tf * Math.pow(bf / 2 - xCentroid, 2)) +
          (hw * Math.pow(tw, 3) / 12 + hw * tw * Math.pow(xCentroid - tw / 2, 2)));
    Zx = bf * tf * (d - tf) + 0.25 * tw * Math.pow(hw, 2);
    Zy = tf * Math.pow(bf, 2) * 0.5 + 0.25 * hw * Math.pow(tw, 2);
    J = (2 * bf * Math.pow(tf, 3) + hw * Math.pow(tw, 3)) / 3;
    Cw = (Iy * Math.pow(d - tf, 2)) / 4;
    bOverT = bf / tf;
    hOverW = hw / tw;
  } else {
    // ROUND_HSS / Pipe
    const D = d;
    const t = tf;
    const Di = Math.max(1, D - 2 * t);
    A = Math.PI * (Math.pow(D, 2) - Math.pow(Di, 2)) / 4;
    Ix = Math.PI * (Math.pow(D, 4) - Math.pow(Di, 4)) / 64;
    Iy = Ix;
    Zx = (Math.pow(D, 3) - Math.pow(Di, 3)) / 6;
    Zy = Zx;
    J = 2 * Ix;
    Cw = 0;
    bOverT = D / t;
    hOverW = D / t;
  }

  const Sx = (2 * Ix) / Math.max(1, d);
  const Sy = (2 * Iy) / Math.max(1, bf);
  const rx = Math.sqrt(Math.max(1, Ix / Math.max(1, A)));
  const ry = Math.sqrt(Math.max(1, Iy / Math.max(1, A)));

  // Material density: steel ~ 7850 kg/m3, aluminum ~ 2700 kg/m3
  const density = materialType === "steel" ? 7850 : 2700;
  const weightKgPerM = (A / 1e6) * density;

  return {
    areaMm2: A,
    weightKgPerM,
    momentOfInertiaXMm4: Ix,
    momentOfInertiaYMm4: Iy,
    elasticSectionModulusXMm3: Sx,
    elasticSectionModulusYMm3: Sy,
    plasticSectionModulusXMm3: Zx,
    plasticSectionModulusYMm3: Zy,
    radiusOfGyrationXMm: rx,
    radiusOfGyrationYMm: ry,
    torsionalConstantJ10e3Mm4: J / 1e3,
    warpingConstantCw10e9Mm6: Cw / 1e9,
    flangeSlendernessRatio: bOverT,
    webSlendernessRatio: hOverW,
  };
}

/**
 * Classifies the cross-section under CSA S16, AISC 360, or CSA S157.
 */
export function classifySection(
  standard: GoverningStandard,
  materialType: StructuralMaterialType,
  shape: SectionGeometryType,
  bOverT: number,
  hOverW: number,
  Fy: number,
  E_Gpa: number,
): SectionClassificationResult {
  const E_Mpa = E_Gpa * 1e3;
  let fLim1 = 0;
  let fLim2 = 0;
  let fLim3 = 0;
  let wLim1 = 0;
  let wLim2 = 0;
  let wLim3 = 0;

  if (materialType === "steel") {
    if (standard === "AISC_360") {
      // AISC 360-22 Table B4.1b (flexure)
      const sqrtEFy = Math.sqrt(E_Mpa / Fy);
      fLim1 = 0.38 * sqrtEFy; // compact limit lambda_p
      fLim2 = 0.38 * sqrtEFy;
      fLim3 = 1.00 * sqrtEFy; // non-compact limit lambda_r
      wLim1 = 3.76 * sqrtEFy;
      wLim2 = 3.76 * sqrtEFy;
      wLim3 = 5.70 * sqrtEFy;
    } else {
      // CSA S16:19 Clause 11 (flexural classification)
      const sqrtFy = Math.sqrt(Fy);
      if (shape === "W_SHAPE" || shape === "CHANNEL") {
        fLim1 = 145 / sqrtFy;
        fLim2 = 170 / sqrtFy;
        fLim3 = 200 / sqrtFy;
        wLim1 = 1100 / sqrtFy;
        wLim2 = 1700 / sqrtFy;
        wLim3 = 1900 / sqrtFy;
      } else {
        // HSS / Box tubes
        fLim1 = 420 / sqrtFy;
        fLim2 = 525 / sqrtFy;
        fLim3 = 670 / sqrtFy;
        wLim1 = 1100 / sqrtFy;
        wLim2 = 1700 / sqrtFy;
        wLim3 = 1900 / sqrtFy;
      }
    }
  } else {
    // CSA S157:17 & AA ADM 2020 Aluminum Section Classification
    const sqrtRatio = Math.sqrt(Fy / 100);
    fLim1 = 55 / sqrtRatio;
    fLim2 = 68 / sqrtRatio;
    fLim3 = 85 / sqrtRatio;
    wLim1 = 150 / sqrtRatio;
    wLim2 = 180 / sqrtRatio;
    wLim3 = 220 / sqrtRatio;
  }

  const getElementClass = (ratio: number, lim1: number, lim2: number, lim3: number): SectionClass => {
    if (ratio <= lim1) return "Class 1 (Plastic)";
    if (ratio <= lim2) return "Class 2 (Compact)";
    if (ratio <= lim3) return "Class 3 (Non-compact)";
    return "Class 4 (Slender)";
  };

  const flangeClass = getElementClass(bOverT, fLim1, fLim2, fLim3);
  const webClass = getElementClass(hOverW, wLim1, wLim2, wLim3);

  const classRank: Record<SectionClass, number> = {
    "Class 1 (Plastic)": 1,
    "Class 2 (Compact)": 2,
    "Class 3 (Non-compact)": 3,
    "Class 4 (Slender)": 4,
  };

  const maxRank = Math.max(classRank[flangeClass], classRank[webClass]);
  const overallClass: SectionClass =
    maxRank === 1
      ? "Class 1 (Plastic)"
      : maxRank === 2
      ? "Class 2 (Compact)"
      : maxRank === 3
      ? "Class 3 (Non-compact)"
      : "Class 4 (Slender)";

  return {
    flangeClass,
    webClass,
    overallClass,
    flangeLimitClass1: fLim1,
    flangeLimitClass2: fLim2,
    flangeLimitClass3: fLim3,
    webLimitClass1: wLim1,
    webLimitClass2: wLim2,
    webLimitClass3: wLim3,
  };
}

/**
 * Main calculation engine for Steel and Aluminum Member Capacity.
 */
export function calculateSteelAluminumMemberCapacity(
  input: SteelAluminumMemberInput,
): MemberCapacityOutput {
  const notes: string[] = [];
  const warnings: string[] = [];

  // 1. Validate inputs
  const d = Math.max(10, input.depthMm);
  const bf = Math.max(10, input.flangeWidthMm);
  const tf = Math.max(1, input.flangeThicknessMm);
  const tw = Math.max(1, input.webThicknessMm);
  const FyRaw = Math.max(10, input.yieldStrengthMpa);
  const FuRaw = Math.max(10, input.ultimateStrengthMpa);
  const E_Gpa = Math.max(10, input.elasticModulusGpa);
  const G_Gpa = Math.max(5, input.shearModulusGpa);
  const E_Mpa = E_Gpa * 1e3;
  const G_Mpa = G_Gpa * 1e3;

  // Apply HAZ reduction for welded aluminum if selected
  let Fy = FyRaw;
  let Fu = FuRaw;
  if (input.materialType === "aluminum" && input.isWeldedHaz) {
    // If not already in HAZ grade, apply CSA S157 reduction factor ~0.45-0.50
    if (Fy > 120) {
      Fy = 110;
      Fu = 165;
      notes.push("Welded Aluminum HAZ active: yield strength reduced to 110 MPa (Fu = 165 MPa) per CSA S157:17 Table 3.");
    }
  }

  // 2. Geometric Properties
  const props = calculateSectionGeometricProperties(
    input.sectionShape,
    d,
    bf,
    tf,
    tw,
    input.materialType,
  );

  // 3. Section Classification
  const classification = classifySection(
    input.standard,
    input.materialType,
    input.sectionShape,
    props.flangeSlendernessRatio,
    props.webSlendernessRatio,
    Fy,
    E_Gpa,
  );

  // 4. Resistance Factors
  let phiB = 0.90;
  let phiC = 0.90;
  let phiV = 0.90;

  if (input.materialType === "aluminum") {
    // CSA S157:17 resistance factors: phi = 0.90 (yield), phi_u = 0.75 (rupture)
    phiB = 0.90;
    phiC = 0.85;
    phiV = 0.85;
  } else if (input.standard === "AISC_360") {
    phiB = 0.90;
    phiC = 0.90;
    phiV = 0.90;
  } else {
    // CSA S16:19
    phiB = 0.90;
    phiC = 0.90;
    phiV = 0.90;
  }

  // 5. Major-Axis Flexural Resistance Mrx (accounting for LTB)
  const Mpx = (props.plasticSectionModulusXMm3 * Fy) / 1e6; // kN·m
  const Myx = (props.elasticSectionModulusXMm3 * Fy) / 1e6; // kN·m

  // Lateral-Torsional Buckling (LTB) critical moment Mu
  const Lb_mm = Math.max(10, input.unbracedLengthFlexureM * 1e3);
  const omega2 = Math.max(1.0, input.momentGradientOmega2);

  let Mu_kNm = 0;
  let Mrx_ltb = 0;

  if (input.sectionShape === "HSS_RECT" || input.sectionShape === "ROUND_HSS") {
    // Closed tube: LTB does not govern
    Mu_kNm = 999999;
    if (classification.overallClass === "Class 1 (Plastic)" || classification.overallClass === "Class 2 (Compact)") {
      Mrx_ltb = phiB * Mpx;
    } else if (classification.overallClass === "Class 3 (Non-compact)") {
      Mrx_ltb = phiB * Myx;
    } else {
      // Slender effective modulus
      Mrx_ltb = phiB * Myx * 0.85;
    }
  } else {
    // I-Shape or Channel subject to LTB
    const J_mm4 = props.torsionalConstantJ10e3Mm4 * 1e3;
    const Cw_mm6 = props.warpingConstantCw10e9Mm6 * 1e9;
    const term1 = E_Mpa * props.momentOfInertiaYMm4 * G_Mpa * J_mm4;
    const term2 = Math.pow((Math.PI * E_Mpa) / Lb_mm, 2) * props.momentOfInertiaYMm4 * Cw_mm6;
    const Mu_Nmm = (omega2 * Math.PI / Lb_mm) * Math.sqrt(Math.max(0, term1 + term2));
    Mu_kNm = Mu_Nmm / 1e6;

    // CSA S16:19 Cl. 13.6 inelastic LTB transition:
    // When Mu > 0.67 Mp: Mr = 1.15 * phi * Mp * (1 - 0.28 * Mp / Mu) <= phi * Mp
    // When Mu <= 0.67 Mp: Mr = phi * Mu
    let Mp_base = classification.overallClass === "Class 1 (Plastic)" || classification.overallClass === "Class 2 (Compact)"
      ? Mpx
      : Myx;

    if (Mu_kNm > 0.67 * Mp_base) {
      Mrx_ltb = 1.15 * phiB * Mp_base * (1 - (0.28 * Mp_base) / Mu_kNm);
      Mrx_ltb = Math.min(phiB * Mp_base, Mrx_ltb);
    } else {
      Mrx_ltb = phiB * Mu_kNm;
    }

    if (classification.overallClass === "Class 4 (Slender)") {
      Mrx_ltb *= 0.85;
    }
  }

  // 6. Minor-Axis Flexural Resistance Mry
  const Mpy = (props.plasticSectionModulusYMm3 * Fy) / 1e6;
  const Myy = (props.elasticSectionModulusYMm3 * Fy) / 1e6;
  let Mry = 0;
  if (classification.overallClass === "Class 1 (Plastic)" || classification.overallClass === "Class 2 (Compact)") {
    // CSA S16 Cl. 13.5: Mry = phi * Zy * Fy <= 1.5 * phi * Sy * Fy
    Mry = Math.min(phiB * Mpy, 1.5 * phiB * Myy);
  } else if (classification.overallClass === "Class 3 (Non-compact)") {
    Mry = phiB * Myy;
  } else {
    Mry = phiB * Myy * 0.85;
  }

  // 7. Axial Compressive Resistance Cr (Pr)
  const Lx_mm = Math.max(10, input.effectiveLengthXAxisM * 1e3);
  const Ly_mm = Math.max(10, input.effectiveLengthYAxisM * 1e3);
  const slendernessX = Lx_mm / props.radiusOfGyrationXMm;
  const slendernessY = Ly_mm / props.radiusOfGyrationYMm;
  const governingSlenderness = Math.max(slendernessX, slendernessY);

  const Fe_Mpa = (Math.PI * Math.PI * E_Mpa) / Math.pow(governingSlenderness, 2);
  const lambdaC = Math.sqrt(Fy / Math.max(1e-3, Fe_Mpa));

  let Cr_Kn = 0;
  if (input.materialType === "steel") {
    if (input.standard === "AISC_360") {
      // AISC 360-22 Section E3
      let Fcr = 0;
      if (governingSlenderness <= 4.71 * Math.sqrt(E_Mpa / Fy) || lambdaC <= 1.5) {
        Fcr = Math.pow(0.658, Math.pow(lambdaC, 2)) * Fy;
      } else {
        Fcr = 0.877 * Fe_Mpa;
      }
      Cr_Kn = (phiC * Fcr * props.areaMm2) / 1e3;
    } else {
      // CSA S16:19 Cl. 13.3.1 Column formula: Cr = phi * A * Fy * (1 + lambda^(2n))^(-1/n), n = 1.34
      const n = 1.34;
      const factor = Math.pow(1 + Math.pow(lambdaC, 2 * n), -1 / n);
      Cr_Kn = (phiC * props.areaMm2 * Fy * factor) / 1e3;
    }
  } else {
    // CSA S157:17 Column curve
    const n = 1.0;
    const factor = Math.pow(1 + Math.pow(lambdaC, 2 * n), -1 / n);
    Cr_Kn = (phiC * props.areaMm2 * Fy * factor) / 1e3;
  }

  // 8. Factored Shear Resistance Vrx & Vry
  let Aw = 0;
  let Af = 0;
  if (input.sectionShape === "W_SHAPE") {
    Aw = d * tw;
    Af = 2 * bf * tf;
  } else if (input.sectionShape === "HSS_RECT") {
    Aw = 2 * d * tw;
    Af = 2 * bf * tf;
  } else if (input.sectionShape === "CHANNEL") {
    Aw = d * tw;
    Af = 2 * bf * tf;
  } else {
    Aw = props.areaMm2 / 2;
    Af = props.areaMm2 / 2;
  }

  // CSA S16 shear resistance V = phi * 0.66 * Aw * Fy
  const shearFactor = input.standard === "AISC_360" ? 0.60 : 0.66;
  const Vrx_Kn = (phiV * shearFactor * Aw * Fy) / 1e3;
  const Vry_Kn = (phiV * shearFactor * Af * Fy) / 1e3;

  // 9. Interaction checks
  const Cf = Math.max(0, input.factoredAxialCompressionKn);
  const Mfx = Math.max(0, input.factoredMomentMajorKnM);
  const Mfy = Math.max(0, input.factoredMomentMinorKnM);
  const Vfx = Math.max(0, input.factoredShearMajorKn);
  const Vfy = Math.max(0, input.factoredShearMinorKn);

  const ratioFlexureMajor = Mfx / Math.max(1e-3, Mrx_ltb);
  const ratioFlexureMinor = Mfy / Math.max(1e-3, Mry);
  const ratioAxial = Cf / Math.max(1e-3, Cr_Kn);
  const ratioShearMajor = Vfx / Math.max(1e-3, Vrx_Kn);
  const ratioShearMinor = Vfy / Math.max(1e-3, Vry_Kn);

  // Cross-section strength interaction: Cf/Cr + 0.85 Mfx/Mrx + 0.60 Mfy/Mry <= 1.0
  const ratioCrossSectionStrength = ratioAxial + 0.85 * (Mfx / Math.max(1e-3, phiB * Mpx)) + 0.60 * (Mfy / Math.max(1e-3, phiB * Mpy));

  // Overall stability interaction (CSA S16 Cl. 13.8.2 / AISC 360 H1-1):
  // Euler elastic buckling load Ce for moment amplification U1
  const Cex = (Math.PI * Math.PI * E_Mpa * props.momentOfInertiaXMm4) / (Math.pow(Lx_mm, 2) * 1e3); // kN
  const Cey = (Math.PI * Math.PI * E_Mpa * props.momentOfInertiaYMm4) / (Math.pow(Ly_mm, 2) * 1e3); // kN
  const U1x = Math.max(1.0, 1.0 / Math.max(0.01, 1 - Cf / Math.max(1, Cex)));
  const U1y = Math.max(1.0, 1.0 / Math.max(0.01, 1 - Cf / Math.max(1, Cey)));

  const ratioOverallStability = ratioAxial + (U1x * Mfx) / Math.max(1e-3, Mrx_ltb) + (U1y * Mfy) / Math.max(1e-3, Mry);
  const ratioBiaxialFlexure = ratioFlexureMajor + ratioFlexureMinor;

  const governingDCRatio = Math.max(
    ratioOverallStability,
    ratioCrossSectionStrength,
    ratioBiaxialFlexure,
    ratioShearMajor,
    ratioShearMinor,
  );
  const isAcceptable = governingDCRatio <= 1.005;

  // 10. Serviceability Deflection Check (Simply supported beam benchmark under service moment)
  // Approximate maximum deflection under midspan service moment M: Delta = (5/48) * (M * L^2) / (E * I)
  const span_mm = Math.max(Lb_mm, Math.max(Lx_mm, Ly_mm));
  const Msx_Nmm = Math.max(0, input.serviceMomentMajorKnM) * 1e6;
  const deflMajor_mm = (5 / 48) * (Msx_Nmm * Math.pow(span_mm, 2)) / Math.max(1, E_Mpa * props.momentOfInertiaXMm4);
  const allowableDefl_mm = span_mm / Math.max(1, input.serviceDeflectionSpanLimit);
  const isDeflectionAcceptable = deflMajor_mm <= allowableDefl_mm * 1.01;

  // 11. Notes & Warnings
  notes.push(`Section Class: ${classification.overallClass} (Flange: ${classification.flangeClass}, Web: ${classification.webClass}).`);
  notes.push(`Factored Flexural Resistance: Mrx = ${Mrx_ltb.toFixed(1)} kN·m (Mpx = ${Mpx.toFixed(1)} kN·m, LTB Mu = ${Mu_kNm > 9999 ? "N/A (Closed Box)" : Mu_kNm.toFixed(1) + " kN·m"}), Mry = ${Mry.toFixed(1)} kN·m.`);
  notes.push(`Factored Axial Resistance: Cr = ${Cr_Kn.toFixed(1)} kN (KL/r = ${governingSlenderness.toFixed(1)}, lambda_c = ${lambdaC.toFixed(2)}).`);
  notes.push(`Shear Resistance: Vrx = ${Vrx_Kn.toFixed(1)} kN, Vry = ${Vry_Kn.toFixed(1)} kN.`);

  if (governingSlenderness > 200) {
    warnings.push(`Slenderness ratio KL/r = ${governingSlenderness.toFixed(1)} exceeds recommended limit of 200 for compression members.`);
  }
  if (!isAcceptable) {
    warnings.push(`Governing interaction ratio ${governingDCRatio.toFixed(2)} exceeds allowable limit of 1.00. Increase section size or provide lateral bracing.`);
  }
  if (!isDeflectionAcceptable) {
    warnings.push(`Service deflection ${deflMajor_mm.toFixed(1)} mm exceeds L/${input.serviceDeflectionSpanLimit} limit (${allowableDefl_mm.toFixed(1)} mm).`);
  }

  return {
    standard: input.standard,
    materialType: input.materialType,
    materialGrade: input.materialGrade,
    sectionShape: input.sectionShape,
    sectionName: input.sectionName,
    properties: props,
    classification,
    resistanceFactorFlexure: phiB,
    resistanceFactorCompression: phiC,
    resistanceFactorShear: phiV,
    plasticMomentMajorKnM: Mpx,
    yieldMomentMajorKnM: Myx,
    elasticBucklingMomentMuKnM: Mu_kNm,
    factoredMomentResistanceMajorKnM: Mrx_ltb,
    plasticMomentMinorKnM: Mpy,
    yieldMomentMinorKnM: Myy,
    factoredMomentResistanceMinorKnM: Mry,
    eulerBucklingStressFeMpa: Fe_Mpa,
    columnSlendernessParameter: lambdaC,
    governingSlendernessRatio: governingSlenderness,
    factoredAxialResistanceKn: Cr_Kn,
    factoredShearResistanceMajorKn: Vrx_Kn,
    factoredShearResistanceMinorKn: Vry_Kn,
    ratioFlexureMajor,
    ratioFlexureMinor,
    ratioAxial,
    ratioAxialCompression: ratioAxial,
    ratioShearMajor,
    ratioShearMinor,
    ratioCrossSectionStrength,
    ratioOverallStability,
    ratioBiaxialFlexure,
    governingDemandCapacityRatio: governingDCRatio,
    isAcceptable,
    serviceDeflectionMajorMm: deflMajor_mm,
    allowableDeflectionMm: allowableDefl_mm,
    isDeflectionAcceptable,
    notes,
    warnings,
  };
}
