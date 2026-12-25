/**
 * Shelf Angle Support Checks — CSA S16:19, CSA S304:14, AISC 360-22 & TMS 402-22
 * Pure TypeScript calculation engine (SI units: mm, MPa, kN, kN·m, mm⁴).
 *
 * Scope:
 * - Structural steel shelf angle (relief angle / lintel) supporting exterior brick veneer:
 *   - CSA S16:19 Clauses 11.2 (Classification), 13.4.1 (Shear), 13.5 (Flexure).
 *   - CSA S304:14 / S304-20 Clause 6.1.4.3 (Masonry shelf angle deflection limits: L/600 and 3.2 mm max).
 *   - AISC 360-22 Chapter F Section F10 (Single Angle Flexure) & Chapter G (Shear).
 *   - TMS 402/602-22 Building Code Requirements for Masonry Structures (Deflection limits).
 * - Geometric and cross-sectional properties for equal and unequal leg angles:
 *   - Area Ag, centroid (x_bar, y_bar), moments of inertia Ix and Iy.
 *   - Elastic section moduli Sxt, Sxb, governing Sx.
 *   - Plastic section modulus Zx (exact piecewise integration).
 *   - Radii of gyration rx, ry.
 * - Loading & design action analysis:
 *   - Masonry veneer cladding dead load based on supported wall height, thickness, and density.
 *   - Superimposed dead and live loads.
 *   - Simple single-span or multi-span continuous boundary conditions.
 *   - Factored moment demand Mf and factored shear demand Vf.
 * - Capacity evaluations and demand-capacity ratios:
 *   - Longitudinal flexural resistance Mr / phi*Mn.
 *   - Vertical leg shear resistance Vr / phi*Vn.
 *   - Outstanding horizontal leg transverse cantilever bending resistance Mr,toe (toe bending).
 *   - Serviceability midspan vertical deflection vs L/600 and 3.2 mm masonry cracking ceiling.
 *   - Outstanding leg tip deflection vs 1.6 mm limit.
 *   - Support bracket reaction Rf, overturning moment Mf,bracket, and anchor bolt shear/tension demands.
 *
 * References:
 * - CSA S16:19: "Design of Steel Structures", Clauses 11.2, 13.4.1, 13.5.
 * - CSA S304:14: "Design of Masonry Structures", Clause 6.1.4.
 * - AISC 360-22: "Specification for Structural Steel Buildings", Sections F10, G4.
 * - TMS 402/602-22: "Building Code Requirements and Specification for Masonry Structures".
 * - BIA Technical Note 28A: "Brick Veneer/Steel Stud Walls: Shelf Angles and Lintel Design".
 */

export type SteelStandard = "CSA_S16" | "AISC_360";

export type AiscDesignMethod = "LRFD" | "ASD";

export type SpanSupportCondition = "simple-span" | "continuous-span";

export type StandardSteelGrade =
  | "CSA_350W"
  | "CSA_300W"
  | "ASTM_A36"
  | "ASTM_A572_GR50"
  | "CUSTOM";

export type StandardAnglePreset =
  | "L127x89x9.5"
  | "L127x89x12.7"
  | "L152x102x9.5"
  | "L152x102x12.7"
  | "L178x102x9.5"
  | "L178x102x12.7"
  | "L203x102x12.7"
  | "CUSTOM";

export interface ShelfAngleInput {
  standard: SteelStandard;
  aiscMethod?: AiscDesignMethod; // default "LRFD"
  steelGrade: StandardSteelGrade;
  yieldStrengthFyMpa: number;
  elasticModulusEMpa: number; // default 200000 MPa

  // Angle Cross Section (mm)
  verticalLegDepthDMm: number; // vertical leg (d)
  horizontalLegWidthBMm: number; // horizontal leg (b)
  thicknessTMm: number; // leg thickness (t)

  // Span & Support Geometry
  spanLengthLMm: number; // span between bracket supports (L)
  supportCondition: SpanSupportCondition;

  // Masonry Veneer Cladding Parameters
  wallHeightM: number; // height of brick veneer supported (m)
  brickThicknessMm: number; // nominal brick thickness (e.g. 90 mm)
  brickDensityKnM3: number; // unit weight of masonry (e.g. 19.0 kN/m³)
  superimposedDeadLoadKnM: number; // flashing, insulation, mortar (kN/m)
  liveLoadKnM: number; // transient / live load (kN/m)

  // Brick Bearing & Standoff Details
  brickBearingWidthMm: number; // bearing width on horizontal leg (e.g. 65 mm)
  cavityStandoffMm: number; // distance from backup structure to angle back (e.g. 50 mm)
  bracketBoltSpacingMm: number; // vertical pitch of support bracket bolts (e.g. 100 mm)
  numberOfBoltsPerBracket: number; // 2 or 4 bolts per bracket
}

export interface SectionProperties {
  verticalLegDepthDMm: number;
  horizontalLegWidthBMm: number;
  thicknessTMm: number;
  areaAgMm2: number;
  weightKgPerM: number;
  weightKnPerM: number;
  centroidXBarMm: number; // from back of vertical leg
  centroidYBarMm: number; // from bottom of horizontal leg
  momentOfInertiaIxMm4: number; // about centroidal horizontal axis
  momentOfInertiaIyMm4: number; // about centroidal vertical axis
  elasticSectionModulusSxtMm3: number; // top fiber: Ix / (d - y_bar)
  elasticSectionModulusSxbMm3: number; // bottom fiber: Ix / y_bar
  governingSectionModulusSxMm3: number; // min(Sxt, Sxb)
  plasticSectionModulusZxMm3: number; // exact piecewise integration
  radiusOfGyrationRxMm: number;
  radiusOfGyrationRyMm: number;
}

export interface SectionClassification {
  verticalLegRatio: number; // d / t
  horizontalLegRatio: number; // b / t
  governingRatio: number; // max(d/t, b/t)
  class1Limit: number; // 145 / sqrt(Fy)
  class2Limit: number; // 170 / sqrt(Fy)
  class3Limit: number; // 200 / sqrt(Fy)
  csaSectionClass: "Class 1" | "Class 2" | "Class 3" | "Class 4 (Slender)";
  aiscCompactLimit: number; // 0.54 * sqrt(E / Fy)
  aiscNonCompactLimit: number; // 0.91 * sqrt(E / Fy)
  aiscClassification: "Compact" | "Noncompact" | "Slender";
}

export interface LoadingDemands {
  veneerDeadLoadKnM: number;
  angleSelfWeightKnM: number;
  totalServiceDeadLoadKnM: number;
  serviceLiveLoadKnM: number;
  totalServiceLoadKnM: number;
  factoredLoadWfKnM: number;
  factoredMomentDemandMfKnM: number;
  factoredShearDemandVfKn: number;
  cantileverEccentricityMm: number; // center of brick bearing from vertical leg
  transverseFactoredMomentMfToeKnMPerM: number; // toe bending per meter
}

export interface CapacityResults {
  // Flexural Capacity
  factoredMomentResistanceMrKnM: number;
  flexuralUtilizationRatio: number;
  flexuralPassed: boolean;

  // Shear Capacity
  shearAreaAwMm2: number;
  factoredShearResistanceVrKn: number;
  shearUtilizationRatio: number;
  shearPassed: boolean;

  // Outstanding Leg Transverse Bending
  transverseSectionModulusStoeMm3PerM: number;
  transversePlasticModulusZtoeMm3PerM: number;
  transverseMomentResistanceMrToeKnMPerM: number;
  transverseUtilizationRatio: number;
  transversePassed: boolean;

  // Serviceability Deflections
  serviceDeflectionDeltaSMm: number;
  spanRatioDeflectionLimitMm: number; // L / 600
  absoluteDeflectionLimitMm: number; // 3.2 mm (1/8 in)
  governingDeflectionLimitMm: number; // min(L/600, 3.2)
  deflectionUtilizationRatio: number;
  deflectionPassed: boolean;

  // Outstanding Leg Tip Deflection
  legTipDeflectionMm: number;
  legTipDeflectionLimitMm: number; // 1.6 mm (1/16 in)
  legTipDeflectionPassed: boolean;

  // Support Bracket Demand
  factoredSupportReactionRfKn: number;
  bracketOverturningMomentMfKnM: number;
  bracketBoltTensionDemandKn: number;
  bracketBoltShearDemandKn: number;

  // Overall Governing
  governingUtilizationRatio: number;
  governingCheck: "Flexure" | "Shear" | "Transverse Toe Bending" | "Vertical Deflection" | "Leg Tip Deflection";
  overallPassed: boolean;
}

export interface ShelfAngleOutput {
  input: ShelfAngleInput;
  section: SectionProperties;
  classification: SectionClassification;
  loading: LoadingDemands;
  capacity: CapacityResults;
  status: "PASS" | "REVIEW" | "FAIL";
  summaryText: string;
}

export const STEEL_GRADE_PRESETS: Record<StandardSteelGrade, { name: string; fyMpa: number }> = {
  CSA_350W: { name: "CSA G40.21 350W (Fy = 350 MPa)", fyMpa: 350 },
  CSA_300W: { name: "CSA G40.21 300W (Fy = 300 MPa)", fyMpa: 300 },
  ASTM_A36: { name: "ASTM A36 (Fy = 250 MPa / 36 ksi)", fyMpa: 250 },
  ASTM_A572_GR50: { name: "ASTM A572 Gr. 50 (Fy = 345 MPa / 50 ksi)", fyMpa: 345 },
  CUSTOM: { name: "Custom Grade", fyMpa: 350 },
};

export const ANGLE_PRESETS: Record<
  StandardAnglePreset,
  { label: string; dMm: number; bMm: number; tMm: number }
> = {
  "L127x89x9.5": { label: "L127 x 89 x 9.5 (L5 x 3-1/2 x 3/8)", dMm: 127, bMm: 89, tMm: 9.5 },
  "L127x89x12.7": { label: "L127 x 89 x 12.7 (L5 x 3-1/2 x 1/2)", dMm: 127, bMm: 89, tMm: 12.7 },
  "L152x102x9.5": { label: "L152 x 102 x 9.5 (L6 x 4 x 3/8)", dMm: 152, bMm: 102, tMm: 9.5 },
  "L152x102x12.7": { label: "L152 x 102 x 12.7 (L6 x 4 x 1/2)", dMm: 152, bMm: 102, tMm: 12.7 },
  "L178x102x9.5": { label: "L178 x 102 x 9.5 (L7 x 4 x 3/8)", dMm: 178, bMm: 102, tMm: 9.5 },
  "L178x102x12.7": { label: "L178 x 102 x 12.7 (L7 x 4 x 1/2)", dMm: 178, bMm: 102, tMm: 12.7 },
  "L203x102x12.7": { label: "L203 x 102 x 12.7 (L8 x 4 x 1/2)", dMm: 203, bMm: 102, tMm: 12.7 },
  CUSTOM: { label: "Custom Angle Size", dMm: 152, bMm: 102, tMm: 9.5 },
};

export const SHELF_ANGLE_PRESETS: Record<string, ShelfAngleInput> = {
  "csa-standard-shelf": {
    standard: "CSA_S16",
    steelGrade: "CSA_300W",
    yieldStrengthFyMpa: 300,
    elasticModulusEMpa: 200000,
    verticalLegDepthDMm: 127,
    horizontalLegWidthBMm: 89,
    thicknessTMm: 9.5,
    spanLengthLMm: 1800,
    supportCondition: "simple-span",
    wallHeightM: 3.0,
    brickThicknessMm: 90,
    brickDensityKnM3: 19.0,
    superimposedDeadLoadKnM: 0.15,
    liveLoadKnM: 0.0,
    brickBearingWidthMm: 65,
    cavityStandoffMm: 50,
    bracketBoltSpacingMm: 100,
    numberOfBoltsPerBracket: 2,
  },
  "csa-heavy-shelf": {
    standard: "CSA_S16",
    steelGrade: "CSA_350W",
    yieldStrengthFyMpa: 350,
    elasticModulusEMpa: 200000,
    verticalLegDepthDMm: 152,
    horizontalLegWidthBMm: 102,
    thicknessTMm: 12.7,
    spanLengthLMm: 2100,
    supportCondition: "continuous-span",
    wallHeightM: 3.6,
    brickThicknessMm: 90,
    brickDensityKnM3: 19.0,
    superimposedDeadLoadKnM: 0.20,
    liveLoadKnM: 0.0,
    brickBearingWidthMm: 70,
    cavityStandoffMm: 50,
    bracketBoltSpacingMm: 120,
    numberOfBoltsPerBracket: 2,
  },
  "aisc-standard-shelf": {
    standard: "AISC_360",
    aiscMethod: "LRFD",
    steelGrade: "ASTM_A36",
    yieldStrengthFyMpa: 250,
    elasticModulusEMpa: 200000,
    verticalLegDepthDMm: 152,
    horizontalLegWidthBMm: 102,
    thicknessTMm: 9.5,
    spanLengthLMm: 1829, // 6 ft
    supportCondition: "simple-span",
    wallHeightM: 3.05, // 10 ft
    brickThicknessMm: 92, // 3.625 in
    brickDensityKnM3: 19.0,
    superimposedDeadLoadKnM: 0.15,
    liveLoadKnM: 0.0,
    brickBearingWidthMm: 65,
    cavityStandoffMm: 50,
    bracketBoltSpacingMm: 100,
    numberOfBoltsPerBracket: 2,
  },
  "csa-long-span-relief": {
    standard: "CSA_S16",
    steelGrade: "CSA_350W",
    yieldStrengthFyMpa: 350,
    elasticModulusEMpa: 200000,
    verticalLegDepthDMm: 178,
    horizontalLegWidthBMm: 102,
    thicknessTMm: 12.7,
    spanLengthLMm: 2400,
    supportCondition: "continuous-span",
    wallHeightM: 4.2,
    brickThicknessMm: 90,
    brickDensityKnM3: 19.0,
    superimposedDeadLoadKnM: 0.25,
    liveLoadKnM: 0.0,
    brickBearingWidthMm: 75,
    cavityStandoffMm: 60,
    bracketBoltSpacingMm: 150,
    numberOfBoltsPerBracket: 2,
  },
};

/**
 * Calculates geometric and cross-sectional properties for a single angle.
 */
export function calculateSectionProperties(
  d: number,
  b: number,
  t: number,
): SectionProperties {
  if (d <= 0 || b <= 0 || t <= 0 || t >= d || t >= b) {
    throw new Error(
      `Invalid angle geometry: d=${d}mm, b=${b}mm, t=${t}mm. Must satisfy d > t and b > t.`,
    );
  }

  // Cross-sectional Area (mm2)
  const areaAgMm2 = (d + b - t) * t;

  // Unit weight: steel density 7850 kg/m3 -> 7.85e-6 kg/mm3
  const weightKgPerM = areaAgMm2 * 0.00785;
  const weightKnPerM = weightKgPerM * (9.80665 / 1000);

  // Centroid calculations (from outer corner: bottom of horiz leg & back of vert leg)
  // Horizontal leg strip: b x t (center at y=t/2, x=b/2)
  // Vertical leg strip: (d - t) x t (center at y=t + (d-t)/2, x=t/2)
  const horizArea = b * t;
  const vertArea = (d - t) * t;

  const yBarHoriz = t / 2;
  const yBarVert = t + (d - t) / 2;
  const centroidYBarMm = (horizArea * yBarHoriz + vertArea * yBarVert) / areaAgMm2;

  const xBarHoriz = b / 2;
  const xBarVert = t / 2;
  const centroidXBarMm = (horizArea * xBarHoriz + vertArea * xBarVert) / areaAgMm2;

  // Moment of Inertia Ix (about horizontal axis through centroid)
  const ixHoriz = (b * Math.pow(t, 3)) / 12 + horizArea * Math.pow(centroidYBarMm - yBarHoriz, 2);
  const ixVert = (t * Math.pow(d - t, 3)) / 12 + vertArea * Math.pow(yBarVert - centroidYBarMm, 2);
  const momentOfInertiaIxMm4 = ixHoriz + ixVert;

  // Moment of Inertia Iy (about vertical axis through centroid)
  const iyHoriz = (t * Math.pow(b, 3)) / 12 + horizArea * Math.pow(xBarHoriz - centroidXBarMm, 2);
  const iyVert = ((d - t) * Math.pow(t, 3)) / 12 + vertArea * Math.pow(centroidXBarMm - xBarVert, 2);
  const momentOfInertiaIyMm4 = iyHoriz + iyVert;

  // Elastic Section Moduli (mm3)
  const distTop = d - centroidYBarMm;
  const distBottom = centroidYBarMm;
  const elasticSectionModulusSxtMm3 = momentOfInertiaIxMm4 / distTop;
  const elasticSectionModulusSxbMm3 = momentOfInertiaIxMm4 / distBottom;
  const governingSectionModulusSxMm3 = Math.min(
    elasticSectionModulusSxtMm3,
    elasticSectionModulusSxbMm3,
  );

  // Plastic Section Modulus Zx (exact piecewise integration)
  // Find plastic neutral axis ypna where area below = area above = Ag / 2
  const halfArea = areaAgMm2 / 2;
  let ypna: number;
  let zx = 0;

  if (horizArea >= halfArea) {
    // ypna is inside horizontal leg (ypna <= t)
    ypna = halfArea / b;
    // Part 1: bottom of horiz leg to ypna (width b, height ypna)
    const h1 = ypna;
    zx += b * h1 * (h1 / 2);
    // Part 2: ypna to t of horiz leg (width b, height t - ypna)
    const h2 = t - ypna;
    zx += b * h2 * (h2 / 2);
    // Part 3: vertical leg above t (width t, height d - t, center at t + (d-t)/2 - ypna)
    zx += (d - t) * t * (t + (d - t) / 2 - ypna);
  } else {
    // ypna is inside vertical leg (ypna > t)
    ypna = t + (halfArea - horizArea) / t;
    // Part 1: horizontal leg (below t): width b, height t, center distance ypna - t/2
    zx += b * t * (ypna - t / 2);
    // Part 2: vertical leg from t to ypna: width t, height ypna - t, center at (ypna - t)/2
    const h2 = ypna - t;
    zx += t * h2 * (h2 / 2);
    // Part 3: vertical leg from ypna to d: width t, height d - ypna, center at (d - ypna)/2
    const h3 = d - ypna;
    zx += t * h3 * (h3 / 2);
  }
  const plasticSectionModulusZxMm3 = zx;

  // Radii of gyration (mm)
  const radiusOfGyrationRxMm = Math.sqrt(momentOfInertiaIxMm4 / areaAgMm2);
  const radiusOfGyrationRyMm = Math.sqrt(momentOfInertiaIyMm4 / areaAgMm2);

  return {
    verticalLegDepthDMm: d,
    horizontalLegWidthBMm: b,
    thicknessTMm: t,
    areaAgMm2,
    weightKgPerM,
    weightKnPerM,
    centroidXBarMm,
    centroidYBarMm,
    momentOfInertiaIxMm4,
    momentOfInertiaIyMm4,
    elasticSectionModulusSxtMm3,
    elasticSectionModulusSxbMm3,
    governingSectionModulusSxMm3,
    plasticSectionModulusZxMm3,
    radiusOfGyrationRxMm,
    radiusOfGyrationRyMm,
  };
}

/**
 * Classifies angle section slenderness under CSA S16:19 and AISC 360-22.
 */
export function classifyAngleSection(
  d: number,
  b: number,
  t: number,
  fy: number,
  e: number,
): SectionClassification {
  const verticalLegRatio = d / t;
  const horizontalLegRatio = b / t;
  const governingRatio = Math.max(verticalLegRatio, horizontalLegRatio);

  const sqrtFy = Math.sqrt(fy);
  const class1Limit = 145 / sqrtFy;
  const class2Limit = 170 / sqrtFy;
  const class3Limit = 200 / sqrtFy;

  let csaSectionClass: SectionClassification["csaSectionClass"];
  if (governingRatio <= class1Limit) {
    csaSectionClass = "Class 1";
  } else if (governingRatio <= class2Limit) {
    csaSectionClass = "Class 2";
  } else if (governingRatio <= class3Limit) {
    csaSectionClass = "Class 3";
  } else {
    csaSectionClass = "Class 4 (Slender)";
  }

  // AISC 360-22 Table B4.1b Case 12 for Single Angles in flexure
  const aiscCompactLimit = 0.54 * Math.sqrt(e / fy);
  const aiscNonCompactLimit = 0.91 * Math.sqrt(e / fy);

  let aiscClassification: SectionClassification["aiscClassification"];
  if (horizontalLegRatio <= aiscCompactLimit) {
    aiscClassification = "Compact";
  } else if (horizontalLegRatio <= aiscNonCompactLimit) {
    aiscClassification = "Noncompact";
  } else {
    aiscClassification = "Slender";
  }

  return {
    verticalLegRatio,
    horizontalLegRatio,
    governingRatio,
    class1Limit,
    class2Limit,
    class3Limit,
    csaSectionClass,
    aiscCompactLimit,
    aiscNonCompactLimit,
    aiscClassification,
  };
}

/**
 * Evaluates masonry shelf angle demands and resistances.
 */
export function calculateShelfAngleSupport(input: ShelfAngleInput): ShelfAngleOutput {
  const d = input.verticalLegDepthDMm;
  const b = input.horizontalLegWidthBMm;
  const t = input.thicknessTMm;
  const l = input.spanLengthLMm;
  const fy = input.yieldStrengthFyMpa;
  const eMod = input.elasticModulusEMpa || 200000;
  const std = input.standard;
  const aiscMethod = input.aiscMethod ?? "LRFD";

  if (d <= 0 || b <= 0 || t <= 0) {
    throw new Error("Angle dimensions d, b, t must be strictly positive.");
  }
  if (t >= d || t >= b) {
    throw new Error(`Angle thickness t (${t}mm) must be less than leg dimensions d (${d}mm) and b (${b}mm).`);
  }
  if (l <= 0) {
    throw new Error(`Span length L (${l}mm) must be strictly positive.`);
  }
  if (fy <= 0 || eMod <= 0) {
    throw new Error("Material yield strength Fy and modulus E must be strictly positive.");
  }
  if (input.wallHeightM <= 0) {
    throw new Error("Supported wall height must be strictly positive.");
  }

  // Section Properties
  const section = calculateSectionProperties(d, b, t);
  const classification = classifyAngleSection(d, b, t, fy, eMod);

  // Loading Demands
  const veneerDeadLoadKnM = input.brickDensityKnM3 * (input.brickThicknessMm / 1000) * input.wallHeightM;
  const angleSelfWeightKnM = section.weightKnPerM;
  const totalServiceDeadLoadKnM = veneerDeadLoadKnM + (input.superimposedDeadLoadKnM || 0) + angleSelfWeightKnM;
  const serviceLiveLoadKnM = input.liveLoadKnM || 0;
  const totalServiceLoadKnM = totalServiceDeadLoadKnM + serviceLiveLoadKnM;

  // Factored Load (kN/m)
  let factoredLoadWfKnM: number;
  if (std === "CSA_S16") {
    // NBCC load combinations: 1.4D or 1.25D + 1.5L
    factoredLoadWfKnM = Math.max(1.4 * totalServiceDeadLoadKnM, 1.25 * totalServiceDeadLoadKnM + 1.5 * serviceLiveLoadKnM);
  } else {
    // ASCE 7 / IBC: 1.4D or 1.2D + 1.6L (LRFD) / D + L (ASD)
    if (aiscMethod === "ASD") {
      factoredLoadWfKnM = totalServiceDeadLoadKnM + serviceLiveLoadKnM;
    } else {
      factoredLoadWfKnM = Math.max(1.4 * totalServiceDeadLoadKnM, 1.2 * totalServiceDeadLoadKnM + 1.6 * serviceLiveLoadKnM);
    }
  }

  const spanM = l / 1000;
  let factoredMomentDemandMfKnM: number;
  let factoredShearDemandVfKn: number;

  if (input.supportCondition === "continuous-span") {
    // Continuous interior span: Mf = wf * L^2 / 10, Vf = 0.6 * wf * L
    factoredMomentDemandMfKnM = (factoredLoadWfKnM * Math.pow(spanM, 2)) / 10;
    factoredShearDemandVfKn = 0.6 * factoredLoadWfKnM * spanM;
  } else {
    // Simple span: Mf = wf * L^2 / 8, Vf = wf * L / 2
    factoredMomentDemandMfKnM = (factoredLoadWfKnM * Math.pow(spanM, 2)) / 8;
    factoredShearDemandVfKn = (factoredLoadWfKnM * spanM) / 2;
  }

  // Eccentricity of brick veneer on horizontal leg:
  // Center of brick bearing from back of vertical leg = t + (bearingWidth / 2)
  const bearingW = Math.min(input.brickBearingWidthMm || 65, b - t);
  const cantileverEccentricityMm = t + bearingW / 2;
  // Cantilever moment per meter length of horizontal leg (kN*m / m):
  const transverseFactoredMomentMfToeKnMPerM = factoredLoadWfKnM * (cantileverEccentricityMm / 1000);

  // Capacities:
  // 1. Longitudinal Flexural Resistance
  let factoredMomentResistanceMrKnM: number;
  const phiSteel = 0.90;

  if (std === "CSA_S16") {
    // CSA S16:19 Clause 13.5
    // Laterally supported angle in flexure:
    // Class 1 & 2: Mr = phi * min(Zx, 1.5 * Sx) * Fy
    // Class 3: Mr = phi * Sx * Fy
    // Class 4: Mr = phi * Seff * Fy
    if (classification.csaSectionClass === "Class 1" || classification.csaSectionClass === "Class 2") {
      const zEff = Math.min(section.plasticSectionModulusZxMm3, 1.5 * section.governingSectionModulusSxMm3);
      factoredMomentResistanceMrKnM = phiSteel * zEff * fy * 1e-6;
    } else if (classification.csaSectionClass === "Class 3") {
      factoredMomentResistanceMrKnM = phiSteel * section.governingSectionModulusSxMm3 * fy * 1e-6;
    } else {
      // Slender reduction
      const seff = section.governingSectionModulusSxMm3 * (classification.class3Limit / classification.governingRatio);
      factoredMomentResistanceMrKnM = phiSteel * seff * fy * 1e-6;
    }
  } else {
    // AISC 360-22 Section F10
    const myKnM = section.governingSectionModulusSxMm3 * fy * 1e-6;
    let mnKnM: number;
    if (classification.horizontalLegRatio <= classification.aiscCompactLimit) {
      mnKnM = 1.5 * myKnM;
    } else if (classification.horizontalLegRatio <= classification.aiscNonCompactLimit) {
      const lamRatio = classification.horizontalLegRatio / classification.aiscCompactLimit;
      mnKnM = myKnM * (1.5 - 0.93 * (lamRatio - 1));
    } else {
      const fcr = (0.71 * eMod) / Math.pow(classification.horizontalLegRatio, 2);
      mnKnM = fcr * section.governingSectionModulusSxMm3 * 1e-6;
    }
    mnKnM = Math.min(mnKnM, 1.5 * myKnM);

    if (aiscMethod === "ASD") {
      factoredMomentResistanceMrKnM = mnKnM / 1.67;
    } else {
      factoredMomentResistanceMrKnM = phiSteel * mnKnM;
    }
  }

  const flexuralUtilizationRatio = factoredMomentDemandMfKnM / factoredMomentResistanceMrKnM;
  const flexuralPassed = flexuralUtilizationRatio <= 1.0;

  // 2. Shear Resistance (vertical leg)
  const shearAreaAwMm2 = d * t;
  let factoredShearResistanceVrKn: number;

  if (std === "CSA_S16") {
    // CSA S16:19 Clause 13.4.1.1
    // Vr = 0.66 * phi * Aw * Fy for d/t <= 440 / sqrt(Fy)
    const shearLimit = 440 / Math.sqrt(fy);
    if (d / t <= shearLimit) {
      factoredShearResistanceVrKn = 0.66 * phiSteel * shearAreaAwMm2 * fy * 1e-3;
    } else {
      factoredShearResistanceVrKn = 0.66 * phiSteel * shearAreaAwMm2 * fy * (shearLimit / (d / t)) * 1e-3;
    }
  } else {
    // AISC 360-22 Section G4
    const vnKn = 0.60 * fy * shearAreaAwMm2 * 1e-3;
    if (aiscMethod === "ASD") {
      factoredShearResistanceVrKn = vnKn / 1.67;
    } else {
      factoredShearResistanceVrKn = 0.90 * vnKn;
    }
  }

  const shearUtilizationRatio = factoredShearDemandVfKn / factoredShearResistanceVrKn;
  const shearPassed = shearUtilizationRatio <= 1.0;

  // 3. Outstanding Horizontal Leg Transverse Cantilever Bending (Toe Bending per meter)
  const b1m = 1000; // mm
  const transverseSectionModulusStoeMm3PerM = (b1m * Math.pow(t, 2)) / 6;
  const transversePlasticModulusZtoeMm3PerM = (b1m * Math.pow(t, 2)) / 4;
  const transverseMomentResistanceMrToeKnMPerM =
    phiSteel * Math.min(transversePlasticModulusZtoeMm3PerM, 1.5 * transverseSectionModulusStoeMm3PerM) * fy * 1e-6;
  const transverseUtilizationRatio =
    transverseFactoredMomentMfToeKnMPerM / transverseMomentResistanceMrToeKnMPerM;
  const transversePassed = transverseUtilizationRatio <= 1.0;

  // 4. Serviceability Midspan Deflections
  // Under total service load:
  let serviceDeflectionDeltaSMm: number;
  if (input.supportCondition === "continuous-span") {
    // Continuous interior span: Delta = 1.5 * (w * L^4) / (384 * E * Ix) = 0.0039 * w * L^4 / (E * Ix)
    serviceDeflectionDeltaSMm =
      (1.5 * totalServiceLoadKnM * Math.pow(l, 4)) / (384 * eMod * section.momentOfInertiaIxMm4);
  } else {
    // Simple span: Delta = 5 * w * L^4 / (384 * E * Ix)
    serviceDeflectionDeltaSMm =
      (5 * totalServiceLoadKnM * Math.pow(l, 4)) / (384 * eMod * section.momentOfInertiaIxMm4);
  }

  // CSA S304:14 Clause 6.1.4.3 & TMS 402 masonry veneer deflection limits:
  const spanRatioDeflectionLimitMm = l / 600;
  const absoluteDeflectionLimitMm = 3.2; // 3.2 mm (1/8 in) max to prevent brick cracking
  const governingDeflectionLimitMm = Math.min(spanRatioDeflectionLimitMm, absoluteDeflectionLimitMm);
  const deflectionUtilizationRatio = serviceDeflectionDeltaSMm / governingDeflectionLimitMm;
  const deflectionPassed = deflectionUtilizationRatio <= 1.0;

  // 5. Outstanding Leg Tip Deflection (cantilever tip deflection)
  // Delta_tip = q_serv * e_bearing^3 / (3 * E * I_toe_unit)
  // I_toe_unit per mm = 1 * t^3 / 12
  const iToePerMm = Math.pow(t, 3) / 12;
  const qServPerMm = totalServiceLoadKnM / 1000; // N/mm
  const legTipDeflectionMm =
    (qServPerMm * Math.pow(cantileverEccentricityMm, 3)) / (3 * eMod * iToePerMm);
  const legTipDeflectionLimitMm = 1.6; // 1.6 mm (1/16 in)
  const legTipDeflectionPassed = legTipDeflectionMm <= legTipDeflectionLimitMm;

  // 6. Support Bracket Demand
  const factoredSupportReactionRfKn = input.supportCondition === "continuous-span"
    ? 1.2 * factoredShearDemandVfKn
    : 2 * factoredShearDemandVfKn;

  const totalBracketEccentricityMm = (input.cavityStandoffMm || 50) + cantileverEccentricityMm;
  const bracketOverturningMomentMfKnM = factoredSupportReactionRfKn * (totalBracketEccentricityMm / 1000);

  const boltSpacingM = (input.bracketBoltSpacingMm || 100) / 1000;
  const numBolts = Math.max(input.numberOfBoltsPerBracket || 2, 2);
  const bracketBoltTensionDemandKn = bracketOverturningMomentMfKnM / boltSpacingM;
  const bracketBoltShearDemandKn = factoredSupportReactionRfKn / numBolts;

  // Overall Evaluation
  const checks = [
    { ratio: flexuralUtilizationRatio, name: "Flexure" as const },
    { ratio: shearUtilizationRatio, name: "Shear" as const },
    { ratio: transverseUtilizationRatio, name: "Transverse Toe Bending" as const },
    { ratio: deflectionUtilizationRatio, name: "Vertical Deflection" as const },
    { ratio: legTipDeflectionMm / legTipDeflectionLimitMm, name: "Leg Tip Deflection" as const },
  ];
  checks.sort((a, b) => b.ratio - a.ratio);
  const governing = checks[0];

  const overallPassed =
    flexuralPassed &&
    shearPassed &&
    transversePassed &&
    deflectionPassed &&
    legTipDeflectionPassed;

  let status: ShelfAngleOutput["status"];
  if (overallPassed && governing.ratio <= 0.90) {
    status = "PASS";
  } else if (overallPassed && governing.ratio <= 1.0) {
    status = "REVIEW";
  } else {
    status = "FAIL";
  }

  const summaryText = overallPassed
    ? `Shelf Angle L${d}x${b}x${t} satisfies all strength, transverse toe bending, and CSA S304/TMS 402 deflection limits (Governing: ${governing.name} D/C = ${(governing.ratio * 100).toFixed(1)}%).`
    : `Shelf Angle L${d}x${b}x${t} EXCEEDS allowable design limit: ${governing.name} D/C = ${(governing.ratio * 100).toFixed(1)}% (Delta = ${serviceDeflectionDeltaSMm.toFixed(2)} mm vs allowable ${governingDeflectionLimitMm.toFixed(2)} mm).`;

  return {
    input,
    section,
    classification,
    loading: {
      veneerDeadLoadKnM,
      angleSelfWeightKnM,
      totalServiceDeadLoadKnM,
      serviceLiveLoadKnM,
      totalServiceLoadKnM,
      factoredLoadWfKnM,
      factoredMomentDemandMfKnM,
      factoredShearDemandVfKn,
      cantileverEccentricityMm,
      transverseFactoredMomentMfToeKnMPerM,
    },
    capacity: {
      factoredMomentResistanceMrKnM,
      flexuralUtilizationRatio,
      flexuralPassed,
      shearAreaAwMm2,
      factoredShearResistanceVrKn,
      shearUtilizationRatio,
      shearPassed,
      transverseSectionModulusStoeMm3PerM,
      transversePlasticModulusZtoeMm3PerM,
      transverseMomentResistanceMrToeKnMPerM,
      transverseUtilizationRatio,
      transversePassed,
      serviceDeflectionDeltaSMm,
      spanRatioDeflectionLimitMm,
      absoluteDeflectionLimitMm,
      governingDeflectionLimitMm,
      deflectionUtilizationRatio,
      deflectionPassed,
      legTipDeflectionMm,
      legTipDeflectionLimitMm,
      legTipDeflectionPassed,
      factoredSupportReactionRfKn,
      bracketOverturningMomentMfKnM,
      bracketBoltTensionDemandKn,
      bracketBoltShearDemandKn,
      governingUtilizationRatio: governing.ratio,
      governingCheck: governing.name,
      overallPassed,
    },
    status,
    summaryText,
  };
}
