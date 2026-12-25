/**
 * Concrete Section and Material Variables — ACI 318-19 & CSA A23.3:19
 * Pure TypeScript calculation engine (SI units: mm, m, MPa, kN, kN·m, N/mm, mm²).
 *
 * Scope:
 * - Pairs concrete section geometry (x-x tab) with material constitutive variables (vars tab).
 * - Multi-family material constitutive laws: concrete (Hognestad parabola / Whitney stress block),
 *   mild reinforcement (bilinear elasto-plastic), and prestressing strand (Mattock / Power formula).
 * - Supported section shapes: Rectangular, Flanged T-beam, and Symmetrical/Asymmetrical I-girder.
 * - Transformed section analysis: gross concrete (Ag, Ig, yb, yt, Sb, St), uncracked transformed (Atr, Itr, yb,tr, Str),
 *   and cracked transformed section properties (c_cr, Icr).
 * - Prestress decompression and precompression stress distribution (bottom and top fiber).
 * - Cracking moment Mcr under combined precompression and concrete modulus of rupture fr.
 * - Serviceability limit state verification: extreme fiber concrete compressive/tensile stresses under
 *   applied service moment Mserv against allowable limits (sustained 0.45 f'c, total 0.60 f'c, Class U/T/C tensile).
 * - Ultimate flexural strength: bonded tendon stress fps, neutral axis depth c, nominal flexural resistance Mn,
 *   strength reduction factor phi / material factors (phi_c, phi_s, phi_p), factored resistance, and minimum
 *   flexural reinforcement check (phi*Mn >= 1.2*Mcr).
 *
 * References:
 * - ACI 318-19: "Building Code Requirements for Structural Concrete" (Chapters 19, 20, 22, 24)
 * - CSA A23.3:19: "Design of Concrete Structures" (Clauses 8, 10, 18)
 * - PCI Design Handbook: Precast and Prestressed Concrete (8th Edition)
 * - Linko-teq/Linkoteq_Excels: "Concrete Section and Material Variables"
 */

export type ConcreteCodeStandard = "ACI_318_19" | "CSA_A23_3_19";

export type ConcreteSectionShape = "rectangular" | "flanged-t" | "i-girder";

export type ConcreteSectionPreset =
  | "hollowcore-slab"
  | "bridge-i-girder"
  | "rc-t-beam"
  | "pt-transfer-beam";

export type ConcreteDensityCategory =
  | "normal-weight"
  | "sand-lightweight"
  | "all-lightweight";

export type ConcreteStressClass = "Class U (Uncracked)" | "Class T (Transition)" | "Class C (Cracked)";

export type ConcreteSectionInput = {
  /** Design standard: ACI 318-19 or CSA A23.3:19 */
  standard: ConcreteCodeStandard;
  /** Cross-section shape */
  shape: ConcreteSectionShape;

  // --- Geometry: Overall & Rectangular ---
  /** Overall depth h (mm). Range: 100 to 3000 mm. */
  totalDepthMm: number;
  /** Rectangular section width b, or web width bw for flanged/I shapes (mm). Range: 100 to 2500 mm. */
  widthMm: number;

  // --- Geometry: Flanges (used if shape is flanged-t or i-girder) ---
  /** Top flange width bf or btf (mm). Range: 100 to 3500 mm. */
  topFlangeWidthMm?: number;
  /** Top flange thickness hf or htf (mm). Range: 50 to 500 mm. */
  topFlangeThicknessMm?: number;
  /** Bottom flange width bbf (mm) for i-girder. Range: 100 to 2500 mm. */
  bottomFlangeWidthMm?: number;
  /** Bottom flange thickness hbf (mm) for i-girder. Range: 50 to 500 mm. */
  bottomFlangeThicknessMm?: number;

  // --- Concrete Material Variables (vars tab) ---
  /** Specified concrete cylinder compressive strength f'c (MPa). Range: 20 to 90 MPa. */
  concreteStrengthMpa: number;
  /** Concrete density category. Default: normal-weight. */
  densityCategory?: ConcreteDensityCategory;
  /** Concrete unit density wc (kg/m³). Default: 2400 kg/m³. Range: 1400 to 2600 kg/m³. */
  concreteDensityKgPerM3?: number;
  /** Lightweight modification factor lambda (ACI) or lambda factor (CSA). Range: 0.75 to 1.0. */
  concreteLambda?: number;

  // --- Mild Reinforcement Variables (vars tab) ---
  /** Specified yield strength of mild rebar fy (MPa). Default: 420 MPa. Range: 300 to 600 MPa. */
  rebarYieldStrengthMpa?: number;
  /** Modulus of elasticity of mild rebar Es (MPa). Default: 200,000 MPa. */
  rebarModulusMpa?: number;
  /** Tension mild rebar area As (mm²). Range: 0 to 20,000 mm². */
  tensionRebarAreaMm2?: number;
  /** Depth to centroid of tension mild rebar ds (mm). Range: 50 to totalDepthMm - 20 mm. */
  tensionRebarDepthMm?: number;
  /** Compression mild rebar area A's (mm²). Range: 0 to 15,000 mm². */
  compressionRebarAreaMm2?: number;
  /** Depth to centroid of compression mild rebar d's (mm). Range: 25 to totalDepthMm / 2 mm. */
  compressionRebarDepthMm?: number;

  // --- Prestressing Steel Variables (vars tab) ---
  /** Ultimate tensile strength of prestressing strand fpu (MPa). Default: 1860 MPa (270 ksi). */
  strandTensileStrengthMpa?: number;
  /** Modulus of elasticity of prestressing strand Ep (MPa). Default: 196,500 MPa (28,500 ksi). */
  strandModulusMpa?: number;
  /** Total area of prestressing strands Aps (mm²). Range: 0 to 15,000 mm². */
  prestressStrandAreaMm2?: number;
  /** Depth from top fiber to centroid of prestressing steel dp (mm). Range: 50 to totalDepthMm - 20 mm. */
  prestressStrandDepthMm?: number;
  /** Effective prestress after all losses fse (MPa). Default: 1100 MPa. Range: 0 to 0.80 * fpu. */
  effectivePrestressMpa?: number;

  // --- Applied Service & Factored Loading ---
  /** Applied service bending moment Mserv (kN·m). Range: 0 to 10,000 kN·m. */
  serviceMomentKnM: number;
  /** Applied factored ultimate bending moment Mu (kN·m). Range: 0 to 15,000 kN·m. */
  factoredMomentKnM: number;
};

export type ConcreteSectionOutput = {
  // --- Geometric Gross Section Properties ---
  grossAreaMm2: number;
  centroidBottomMm: number;
  centroidTopMm: number;
  grossInertiaMm4: number;
  sectionModulusBottomMm3: number;
  sectionModulusTopMm3: number;
  radiusOfGyrationMm: number;
  selfWeightKnPerM: number;

  // --- Material Constitutive Parameters ---
  concreteModulusEcMpa: number;
  modulusOfRuptureFrMpa: number;
  concreteCrushingStrainEpsCu: number;
  whitneyAlpha1: number;
  whitneyBeta1: number;
  modularRatioMildEsOverEc: number;
  modularRatioPrestressEpOverEc: number;
  rebarYieldStrain: number;

  // --- Transformed Section Properties ---
  transformedAreaMm2: number;
  transformedCentroidBottomMm: number;
  transformedCentroidTopMm: number;
  transformedInertiaMm4: number;
  transformedSectionModulusBottomMm3: number;
  transformedSectionModulusTopMm3: number;
  crackedNeutralAxisDepthMm: number;
  crackedInertiaMm4: number;

  // --- Prestressing Force & Decompression ---
  effectivePrestressForceKn: number;
  prestressEccentricityMm: number;
  precompressionStressBottomMpa: number;
  precompressionStressTopMpa: number;
  crackingMomentMcrKnM: number;

  // --- Service Limit State (under Mserv) ---
  topFiberServiceStressMpa: number;
  bottomFiberServiceStressMpa: number;
  allowableConcreteCompressionSustainedMpa: number;
  allowableConcreteCompressionTotalMpa: number;
  concreteStressClass: ConcreteStressClass;
  serviceCompressionUtilization: number;
  serviceTensionStressMpa: number;
  mildSteelServiceStressMpa: number;
  tendonServiceStressMpa: number;
  serviceStateOk: boolean;

  // --- Ultimate Limit State (Flexural Strength) ---
  ultimateTendonStressFpsMpa: number;
  neutralAxisDepthCMm: number;
  stressBlockDepthAMm: number;
  netTensileStrainEpsT: number;
  strengthReductionFactorPhi: number;
  nominalFlexuralResistanceMnKnM: number;
  factoredFlexuralResistanceMrKnM: number;
  flexuralDemandCapacityRatio: number;
  minimumFlexureSatisfied: boolean;
  minFlexuralResistanceThresholdKnM: number;
  ductilitySatisfied: boolean;
  overallStatus: "PASS" | "REVIEW";

  // --- Checks & Warnings ---
  governingCheck: string;
  assumptions: readonly string[];
  warnings: readonly string[];
};

export const PRESET_CONFIGS: Record<ConcreteSectionPreset, ConcreteSectionInput> = {
  "hollowcore-slab": {
    standard: "ACI_318_19",
    shape: "rectangular",
    totalDepthMm: 250,
    widthMm: 1200,
    concreteStrengthMpa: 40,
    densityCategory: "normal-weight",
    concreteDensityKgPerM3: 2400,
    concreteLambda: 1.0,
    rebarYieldStrengthMpa: 420,
    rebarModulusMpa: 200000,
    tensionRebarAreaMm2: 0,
    tensionRebarDepthMm: 210,
    compressionRebarAreaMm2: 0,
    compressionRebarDepthMm: 45,
    strandTensileStrengthMpa: 1860,
    strandModulusMpa: 196500,
    prestressStrandAreaMm2: 594, // 6 x 1/2" 270 ksi strands
    prestressStrandDepthMm: 205,
    effectivePrestressMpa: 1100,
    serviceMomentKnM: 65,
    factoredMomentKnM: 95,
  },
  "bridge-i-girder": {
    standard: "CSA_A23_3_19",
    shape: "i-girder",
    totalDepthMm: 1000,
    widthMm: 200, // web thickness
    topFlangeWidthMm: 600,
    topFlangeThicknessMm: 150,
    bottomFlangeWidthMm: 500,
    bottomFlangeThicknessMm: 200,
    concreteStrengthMpa: 50,
    densityCategory: "normal-weight",
    concreteDensityKgPerM3: 2400,
    concreteLambda: 1.0,
    rebarYieldStrengthMpa: 400,
    rebarModulusMpa: 200000,
    tensionRebarAreaMm2: 600,
    tensionRebarDepthMm: 940,
    compressionRebarAreaMm2: 400,
    compressionRebarDepthMm: 65,
    strandTensileStrengthMpa: 1860,
    strandModulusMpa: 196500,
    prestressStrandAreaMm2: 1386, // 14 x 1/2" strands
    prestressStrandDepthMm: 900,
    effectivePrestressMpa: 1150,
    serviceMomentKnM: 680,
    factoredMomentKnM: 1050,
  },
  "rc-t-beam": {
    standard: "ACI_318_19",
    shape: "flanged-t",
    totalDepthMm: 600,
    widthMm: 300, // web width
    topFlangeWidthMm: 900,
    topFlangeThicknessMm: 125,
    concreteStrengthMpa: 30,
    densityCategory: "normal-weight",
    concreteDensityKgPerM3: 2400,
    concreteLambda: 1.0,
    rebarYieldStrengthMpa: 420,
    rebarModulusMpa: 200000,
    tensionRebarAreaMm2: 2000, // 4 x #8 bars
    tensionRebarDepthMm: 535,
    compressionRebarAreaMm2: 500, // 2 x #6 bars
    compressionRebarDepthMm: 65,
    strandTensileStrengthMpa: 1860,
    strandModulusMpa: 196500,
    prestressStrandAreaMm2: 0, // non-prestressed RC
    prestressStrandDepthMm: 535,
    effectivePrestressMpa: 0,
    serviceMomentKnM: 160,
    factoredMomentKnM: 240,
  },
  "pt-transfer-beam": {
    standard: "ACI_318_19",
    shape: "rectangular",
    totalDepthMm: 1000,
    widthMm: 500,
    concreteStrengthMpa: 45,
    densityCategory: "normal-weight",
    concreteDensityKgPerM3: 2400,
    concreteLambda: 1.0,
    rebarYieldStrengthMpa: 420,
    rebarModulusMpa: 200000,
    tensionRebarAreaMm2: 1500,
    tensionRebarDepthMm: 930,
    compressionRebarAreaMm2: 1000,
    compressionRebarDepthMm: 70,
    strandTensileStrengthMpa: 1860,
    strandModulusMpa: 196500,
    prestressStrandAreaMm2: 1980, // 20 x 1/2" strands
    prestressStrandDepthMm: 880,
    effectivePrestressMpa: 1120,
    serviceMomentKnM: 1200,
    factoredMomentKnM: 1800,
  },
};

/**
 * Validates input parameters within physical and code bounds.
 */
export function validateConcreteSectionInput(input: ConcreteSectionInput): void {
  if (!input) throw new Error("Missing calculation input");
  if (input.totalDepthMm < 100 || input.totalDepthMm > 3500) {
    throw new Error(`Total depth h must be between 100 mm and 3500 mm (got ${input.totalDepthMm})`);
  }
  if (input.widthMm < 100 || input.widthMm > 3000) {
    throw new Error(`Section / web width must be between 100 mm and 3000 mm (got ${input.widthMm})`);
  }
  if (input.concreteStrengthMpa < 20 || input.concreteStrengthMpa > 100) {
    throw new Error(`Concrete strength f'c must be between 20 MPa and 100 MPa (got ${input.concreteStrengthMpa})`);
  }
  if (input.shape === "flanged-t" || input.shape === "i-girder") {
    const bf = input.topFlangeWidthMm ?? input.widthMm;
    const hf = input.topFlangeThicknessMm ?? 100;
    if (bf < input.widthMm) {
      throw new Error(`Top flange width (${bf} mm) must be >= web width (${input.widthMm} mm)`);
    }
    if (hf <= 0 || hf >= input.totalDepthMm) {
      throw new Error(`Top flange thickness (${hf} mm) must be between 0 and total depth (${input.totalDepthMm} mm)`);
    }
  }
  if (input.shape === "i-girder") {
    const bbf = input.bottomFlangeWidthMm ?? input.widthMm;
    const hbf = input.bottomFlangeThicknessMm ?? 100;
    const htf = input.topFlangeThicknessMm ?? 100;
    if (bbf < input.widthMm) {
      throw new Error(`Bottom flange width (${bbf} mm) must be >= web width (${input.widthMm} mm)`);
    }
    if (htf + hbf >= input.totalDepthMm) {
      throw new Error(`Combined flange thickness (${htf + hbf} mm) must be < total depth (${input.totalDepthMm} mm)`);
    }
  }
  if (input.serviceMomentKnM < 0 || !Number.isFinite(input.serviceMomentKnM)) {
    throw new Error(`Service moment Mserv must be a non-negative finite number (got ${input.serviceMomentKnM})`);
  }
  if (input.factoredMomentKnM < 0 || !Number.isFinite(input.factoredMomentKnM)) {
    throw new Error(`Factored moment Mu must be a non-negative finite number (got ${input.factoredMomentKnM})`);
  }
}

/**
 * Calculates gross geometric cross-section properties.
 */
function computeGrossGeometry(input: ConcreteSectionInput): {
  grossAreaMm2: number;
  centroidBottomMm: number;
  centroidTopMm: number;
  grossInertiaMm4: number;
  sectionModulusBottomMm3: number;
  sectionModulusTopMm3: number;
  radiusOfGyrationMm: number;
  selfWeightKnPerM: number;
} {
  const h = input.totalDepthMm;
  const bw = input.widthMm;
  const densityKgPerM3 = input.concreteDensityKgPerM3 ?? 2400;
  const densityKnPerM3 = (densityKgPerM3 * 9.80665) / 1000;

  let area = 0;
  let firstMomentBottom = 0; // sum(Ai * yi) from bottom datum
  const rects: Array<{ w: number; h: number; yCentroid: number }> = [];

  if (input.shape === "rectangular") {
    area = bw * h;
    firstMomentBottom = area * (h / 2);
    rects.push({ w: bw, h, yCentroid: h / 2 });
  } else if (input.shape === "flanged-t") {
    const bf = input.topFlangeWidthMm ?? bw;
    const hf = input.topFlangeThicknessMm ?? 100;
    const hw = h - hf;

    // Web part (bottom to flange soffit)
    const aWeb = bw * hw;
    const yWeb = hw / 2;
    rects.push({ w: bw, h: hw, yCentroid: yWeb });

    // Top flange part
    const aFlange = bf * hf;
    const yFlange = hw + hf / 2;
    rects.push({ w: bf, h: hf, yCentroid: yFlange });

    area = aWeb + aFlange;
    firstMomentBottom = aWeb * yWeb + aFlange * yFlange;
  } else {
    // i-girder
    const btf = input.topFlangeWidthMm ?? bw;
    const htf = input.topFlangeThicknessMm ?? 100;
    const bbf = input.bottomFlangeWidthMm ?? bw;
    const hbf = input.bottomFlangeThicknessMm ?? 100;
    const hw = h - htf - hbf;

    // Bottom flange
    const aBot = bbf * hbf;
    const yBot = hbf / 2;
    rects.push({ w: bbf, h: hbf, yCentroid: yBot });

    // Web
    const aWeb = bw * hw;
    const yWeb = hbf + hw / 2;
    rects.push({ w: bw, h: hw, yCentroid: yWeb });

    // Top flange
    const aTop = btf * htf;
    const yTop = h - htf / 2;
    rects.push({ w: btf, h: htf, yCentroid: yTop });

    area = aBot + aWeb + aTop;
    firstMomentBottom = aBot * yBot + aWeb * yWeb + aTop * yTop;
  }

  const centroidBottom = firstMomentBottom / area;
  const centroidTop = h - centroidBottom;

  // Moment of inertia by parallel axis theorem
  let inertia = 0;
  for (const r of rects) {
    const iSelf = (r.w * Math.pow(r.h, 3)) / 12;
    const dy = r.yCentroid - centroidBottom;
    inertia += iSelf + r.w * r.h * Math.pow(dy, 2);
  }

  const sectionModulusBottom = inertia / centroidBottom;
  const sectionModulusTop = inertia / centroidTop;
  const radiusOfGyration = Math.sqrt(inertia / area);
  const selfWeightKnPerM = (area / 1e6) * densityKnPerM3;

  return {
    grossAreaMm2: area,
    centroidBottomMm: centroidBottom,
    centroidTopMm: centroidTop,
    grossInertiaMm4: inertia,
    sectionModulusBottomMm3: sectionModulusBottom,
    sectionModulusTopMm3: sectionModulusTop,
    radiusOfGyrationMm: radiusOfGyration,
    selfWeightKnPerM: selfWeightKnPerM,
  };
}

/**
 * Computes concrete and steel material constitutive parameters (vars tab).
 */
function computeMaterialParameters(input: ConcreteSectionInput): {
  concreteModulusEcMpa: number;
  modulusOfRuptureFrMpa: number;
  concreteCrushingStrainEpsCu: number;
  whitneyAlpha1: number;
  whitneyBeta1: number;
  modularRatioMildEsOverEc: number;
  modularRatioPrestressEpOverEc: number;
  rebarYieldStrain: number;
} {
  const fc = input.concreteStrengthMpa;
  const lambda = input.concreteLambda ?? 1.0;
  const densityKgPerM3 = input.concreteDensityKgPerM3 ?? 2400;
  const es = input.rebarModulusMpa ?? 200000;
  const ep = input.strandModulusMpa ?? 196500;
  const fy = input.rebarYieldStrengthMpa ?? 420;

  let ec = 0;
  let fr = 0;
  let alpha1 = 0.85;
  let beta1 = 0.85;
  let epsCu = 0.003;

  if (input.standard === "ACI_318_19") {
    epsCu = 0.003;
    if (input.densityCategory === "normal-weight" || densityKgPerM3 >= 2300) {
      ec = 4700 * Math.sqrt(fc);
    } else {
      ec = Math.pow(densityKgPerM3, 1.5) * 0.043 * Math.sqrt(fc);
    }
    fr = 0.62 * lambda * Math.sqrt(fc);
    alpha1 = 0.85;
    if (fc <= 28) {
      beta1 = 0.85;
    } else {
      beta1 = Math.max(0.65, 0.85 - (0.05 * (fc - 28)) / 7);
    }
  } else {
    // CSA A23.3:19
    epsCu = 0.0035;
    const densityRatio = densityKgPerM3 / 2300;
    ec = (3300 * Math.sqrt(fc) + 6900) * Math.pow(densityRatio, 1.5);
    fr = 0.60 * lambda * Math.sqrt(fc);
    alpha1 = Math.max(0.67, 0.85 - 0.0015 * fc);
    beta1 = Math.max(0.67, 0.97 - 0.0025 * fc);
  }

  const modularRatioMild = es / ec;
  const modularRatioPrestress = ep / ec;
  const rebarYieldStrain = fy / es;

  return {
    concreteModulusEcMpa: ec,
    modulusOfRuptureFrMpa: fr,
    concreteCrushingStrainEpsCu: epsCu,
    whitneyAlpha1: alpha1,
    whitneyBeta1: beta1,
    modularRatioMildEsOverEc: modularRatioMild,
    modularRatioPrestressEpOverEc: modularRatioPrestress,
    rebarYieldStrain: rebarYieldStrain,
  };
}

/**
 * Computes uncracked transformed section properties and cracked section properties.
 */
function computeTransformedSection(
  input: ConcreteSectionInput,
  gross: ReturnType<typeof computeGrossGeometry>,
  mat: ReturnType<typeof computeMaterialParameters>,
): {
  transformedAreaMm2: number;
  transformedCentroidBottomMm: number;
  transformedCentroidTopMm: number;
  transformedInertiaMm4: number;
  transformedSectionModulusBottomMm3: number;
  transformedSectionModulusTopMm3: number;
  crackedNeutralAxisDepthMm: number;
  crackedInertiaMm4: number;
} {
  const h = input.totalDepthMm;
  const nm1_s = Math.max(0, mat.modularRatioMildEsOverEc - 1);
  const nm1_p = Math.max(0, mat.modularRatioPrestressEpOverEc - 1);

  const as = input.tensionRebarAreaMm2 ?? 0;
  const ds = input.tensionRebarDepthMm ?? (h - 65);
  const aPrimeS = input.compressionRebarAreaMm2 ?? 0;
  const dPrimeS = input.compressionRebarDepthMm ?? 65;
  const aps = input.prestressStrandAreaMm2 ?? 0;
  const dp = input.prestressStrandDepthMm ?? (h - 75);

  const deltaAs = nm1_s * as;
  const deltaAPrimeS = nm1_s * aPrimeS;
  const deltaAps = nm1_p * aps;

  const atr = gross.grossAreaMm2 + deltaAs + deltaAPrimeS + deltaAps;

  // Centroid from bottom
  const yb_s = h - ds;
  const yb_prime_s = h - dPrimeS;
  const yb_p = h - dp;

  const firstMomentTr =
    gross.grossAreaMm2 * gross.centroidBottomMm +
    deltaAs * yb_s +
    deltaAPrimeS * yb_prime_s +
    deltaAps * yb_p;

  const ybTr = firstMomentTr / atr;
  const ytTr = h - ybTr;

  // Parallel axis theorem for uncracked transformed section
  let itr = gross.grossInertiaMm4 + gross.grossAreaMm2 * Math.pow(gross.centroidBottomMm - ybTr, 2);
  itr += deltaAs * Math.pow(yb_s - ybTr, 2);
  itr += deltaAPrimeS * Math.pow(yb_prime_s - ybTr, 2);
  itr += deltaAps * Math.pow(yb_p - ybTr, 2);

  const strBottom = itr / ybTr;
  const strTop = itr / ytTr;

  // --- Cracked Section Properties ---
  // Solve for cracked neutral axis depth kd = c_cr from top fiber
  // Equilibrium of first moments of tension-cracked section about neutral axis:
  // Concrete compression zone area above c_cr + (n - 1) * A's * (c_cr - d's) = n * As * (ds - c_cr) + n_p * Aps * (dp - c_cr)
  const ns = mat.modularRatioMildEsOverEc;
  const np = mat.modularRatioPrestressEpOverEc;
  const bw = input.widthMm;
  const bf = input.topFlangeWidthMm ?? bw;
  const hf = input.topFlangeThicknessMm ?? 100;

  // Bisection search for c_cr in range [10, h - 10]
  let cLow = 10;
  let cHigh = Math.min(h - 10, Math.max(ds, dp));
  let cCr = (cLow + cHigh) / 2;

  const momentDiff = (c: number): number => {
    let compMom = 0;
    if (input.shape === "flanged-t" || input.shape === "i-girder") {
      if (c <= hf) {
        compMom = (bf * Math.pow(c, 2)) / 2;
      } else {
        compMom = (bf * hf * (c - hf / 2)) + (bw * Math.pow(c - hf, 2)) / 2;
      }
    } else {
      compMom = (bw * Math.pow(c, 2)) / 2;
    }

    if (aPrimeS > 0 && c > dPrimeS) {
      compMom += (ns - 1) * aPrimeS * (c - dPrimeS);
    }

    const tensMom = ns * as * (ds - c) + np * aps * (dp - c);
    return compMom - tensMom;
  };

  for (let iter = 0; iter < 40; iter++) {
    cCr = (cLow + cHigh) / 2;
    const diff = momentDiff(cCr);
    if (Math.abs(diff) < 1e-4) break;
    if (diff > 0) {
      cHigh = cCr;
    } else {
      cLow = cCr;
    }
  }

  // Cracked moment of inertia Icr about neutral axis cCr
  let icr = 0;
  if (input.shape === "flanged-t" || input.shape === "i-girder") {
    if (cCr <= hf) {
      icr = (bf * Math.pow(cCr, 3)) / 3;
    } else {
      icr = (bf * Math.pow(hf, 3)) / 12 + bf * hf * Math.pow(cCr - hf / 2, 2) + (bw * Math.pow(cCr - hf, 3)) / 3;
    }
  } else {
    icr = (bw * Math.pow(cCr, 3)) / 3;
  }

  if (aPrimeS > 0 && cCr > dPrimeS) {
    icr += (ns - 1) * aPrimeS * Math.pow(cCr - dPrimeS, 2);
  }
  icr += ns * as * Math.pow(ds - cCr, 2);
  icr += np * aps * Math.pow(dp - cCr, 2);

  return {
    transformedAreaMm2: atr,
    transformedCentroidBottomMm: ybTr,
    transformedCentroidTopMm: ytTr,
    transformedInertiaMm4: itr,
    transformedSectionModulusBottomMm3: strBottom,
    transformedSectionModulusTopMm3: strTop,
    crackedNeutralAxisDepthMm: cCr,
    crackedInertiaMm4: icr,
  };
}

/**
 * Evaluates prestress decompression, precompression stresses, and cracking moment Mcr.
 */
function computePrestressAndCracking(
  input: ConcreteSectionInput,
  gross: ReturnType<typeof computeGrossGeometry>,
  mat: ReturnType<typeof computeMaterialParameters>,
): {
  effectivePrestressForceKn: number;
  prestressEccentricityMm: number;
  precompressionStressBottomMpa: number;
  precompressionStressTopMpa: number;
  crackingMomentMcrKnM: number;
} {
  const aps = input.prestressStrandAreaMm2 ?? 0;
  const fse = input.effectivePrestressMpa ?? 0;
  const peN = aps * fse;
  const peKn = peN / 1000;

  const dp = input.prestressStrandDepthMm ?? (input.totalDepthMm - 75);
  // Prestress eccentricity measured from centroid (positive downward below centroid)
  const ep = peN > 0 ? dp - gross.centroidTopMm : 0;

  let sigmaCpBot = 0;
  let sigmaCpTop = 0;

  if (peN > 0) {
    // Normal precompression stresses (compression positive)
    sigmaCpBot = peN / gross.grossAreaMm2 + (peN * ep) / gross.sectionModulusBottomMm3;
    sigmaCpTop = peN / gross.grossAreaMm2 - (peN * ep) / gross.sectionModulusTopMm3;
  }

  // Cracking moment Mcr: moment required to induce bottom fiber flexural tension equal to fr
  // Mcr / Sb = fr + sigmaCpBot  =>  Mcr = Sb * (fr + sigmaCpBot)
  const mcrNmm = gross.sectionModulusBottomMm3 * (mat.modulusOfRuptureFrMpa + sigmaCpBot);
  const mcrKnM = Math.max(0, mcrNmm / 1e6);

  return {
    effectivePrestressForceKn: peKn,
    prestressEccentricityMm: ep,
    precompressionStressBottomMpa: sigmaCpBot,
    precompressionStressTopMpa: sigmaCpTop,
    crackingMomentMcrKnM: mcrKnM,
  };
}

/**
 * Evaluates serviceability stresses under applied service moment Mserv.
 */
function computeServiceStresses(
  input: ConcreteSectionInput,
  gross: ReturnType<typeof computeGrossGeometry>,
  tr: ReturnType<typeof computeTransformedSection>,
  ps: ReturnType<typeof computePrestressAndCracking>,
  mat: ReturnType<typeof computeMaterialParameters>,
): {
  topFiberServiceStressMpa: number;
  bottomFiberServiceStressMpa: number;
  allowableConcreteCompressionSustainedMpa: number;
  allowableConcreteCompressionTotalMpa: number;
  concreteStressClass: ConcreteStressClass;
  serviceCompressionUtilization: number;
  serviceTensionStressMpa: number;
  mildSteelServiceStressMpa: number;
  tendonServiceStressMpa: number;
  serviceStateOk: boolean;
} {
  const mservNmm = input.serviceMomentKnM * 1e6;
  const fc = input.concreteStrengthMpa;

  // Stresses at top and bottom fibers (compression positive, tension negative)
  // sigma_top = sigmaCpTop + Mserv / St
  // sigma_bot = sigmaCpBot - Mserv / Sb
  const sigmaTop = ps.precompressionStressTopMpa + mservNmm / gross.sectionModulusTopMm3;
  const sigmaBot = ps.precompressionStressBottomMpa - mservNmm / gross.sectionModulusBottomMm3;

  // Allowable concrete compressive stress limits (ACI 318-19 §24.5.3 / CSA A23.3:19 Cl. 18.4)
  const allowableCompSustained = 0.45 * fc;
  const allowableCompTotal = 0.60 * fc;

  const serviceCompRatio = sigmaTop > 0 ? sigmaTop / allowableCompTotal : 0;

  // Bottom fiber tension (positive tension)
  const tensionStress = sigmaBot < 0 ? -sigmaBot : 0;

  // Concrete stress classification (ACI 318-19 §24.5.2.1)
  const limitU = 0.62 * (input.concreteLambda ?? 1.0) * Math.sqrt(fc);
  const limitT = 1.00 * (input.concreteLambda ?? 1.0) * Math.sqrt(fc);

  let stressClass: ConcreteStressClass = "Class U (Uncracked)";
  if (tensionStress <= limitU) {
    stressClass = "Class U (Uncracked)";
  } else if (tensionStress <= limitT) {
    stressClass = "Class T (Transition)";
  } else {
    stressClass = "Class C (Cracked)";
  }

  // Steel stresses under service load (uncracked transformed approximation)
  const as = input.tensionRebarAreaMm2 ?? 0;
  const ds = input.tensionRebarDepthMm ?? (input.totalDepthMm - 65);
  const aps = input.prestressStrandAreaMm2 ?? 0;
  const dp = input.prestressStrandDepthMm ?? (input.totalDepthMm - 75);
  const fse = input.effectivePrestressMpa ?? 0;

  let mildSteelServiceStress = 0;
  if (as > 0) {
    const yFromCentroid = ds - tr.transformedCentroidTopMm;
    mildSteelServiceStress = mat.modularRatioMildEsOverEc * (mservNmm / tr.transformedInertiaMm4) * yFromCentroid;
  }

  let tendonServiceStress = fse;
  if (aps > 0) {
    const yFromCentroid = dp - tr.transformedCentroidTopMm;
    tendonServiceStress = fse + mat.modularRatioPrestressEpOverEc * (mservNmm / tr.transformedInertiaMm4) * yFromCentroid;
  }

  const serviceOk = sigmaTop <= allowableCompTotal && tensionStress <= 1.25 * limitT;

  return {
    topFiberServiceStressMpa: sigmaTop,
    bottomFiberServiceStressMpa: sigmaBot,
    allowableConcreteCompressionSustainedMpa: allowableCompSustained,
    allowableConcreteCompressionTotalMpa: allowableCompTotal,
    concreteStressClass: stressClass,
    serviceCompressionUtilization: serviceCompRatio,
    serviceTensionStressMpa: tensionStress,
    mildSteelServiceStressMpa: mildSteelServiceStress,
    tendonServiceStressMpa: tendonServiceStress,
    serviceStateOk: serviceOk,
  };
}

/**
 * Computes ultimate flexural resistance Mn, factored resistance Mr / phi*Mn,
 * and code ductility/reinforcement limits.
 */
function computeUltimateStrength(
  input: ConcreteSectionInput,
  mat: ReturnType<typeof computeMaterialParameters>,
  ps: ReturnType<typeof computePrestressAndCracking>,
): {
  ultimateTendonStressFpsMpa: number;
  neutralAxisDepthCMm: number;
  stressBlockDepthAMm: number;
  netTensileStrainEpsT: number;
  strengthReductionFactorPhi: number;
  nominalFlexuralResistanceMnKnM: number;
  factoredFlexuralResistanceMrKnM: number;
  flexuralDemandCapacityRatio: number;
  minimumFlexureSatisfied: boolean;
  minFlexuralResistanceThresholdKnM: number;
  ductilitySatisfied: boolean;
  governingCheck: string;
} {
  const h = input.totalDepthMm;
  const bw = input.widthMm;
  const bf = (input.shape === "flanged-t" || input.shape === "i-girder")
    ? (input.topFlangeWidthMm ?? bw)
    : bw;
  const hf = input.topFlangeThicknessMm ?? 100;
  const fc = input.concreteStrengthMpa;
  const fy = input.rebarYieldStrengthMpa ?? 420;
  const es = input.rebarModulusMpa ?? 200000;
  const as = input.tensionRebarAreaMm2 ?? 0;
  const ds = input.tensionRebarDepthMm ?? (h - 65);
  const aPrimeS = input.compressionRebarAreaMm2 ?? 0;
  const dPrimeS = input.compressionRebarDepthMm ?? 65;
  const aps = input.prestressStrandAreaMm2 ?? 0;
  const dp = input.prestressStrandDepthMm ?? (h - 75);
  const fpu = input.strandTensileStrengthMpa ?? 1860;

  // Tendon stress at ultimate flexure fps (ACI 318-19 §20.3.2.3.1 / CSA A23.3:19 Cl. 18.2)
  let fps = 0;
  if (aps > 0) {
    const rhoP = aps / (bf * dp);
    const gammaP = 0.28; // low-relaxation strand
    const omegaP = (rhoP * fpu) / fc;
    const omega = (as * fy) / (bf * ds * fc);
    const omegaPrime = (aPrimeS * fy) / (bf * dPrimeS * fc);

    const reduction = (gammaP / mat.whitneyBeta1) * (omegaP + (ds / dp) * (omega - omegaPrime));
    fps = Math.min(fpu, fpu * Math.max(0.70, 1 - Math.max(0, reduction)));
  }

  // Tension force from mild steel and tendon
  const ts = as * fy;
  const tp = aps * fps;
  const totalTension = ts + tp;

  // Bisection to solve for neutral axis depth c such that Cc + Cs = Ts + Tp
  let cLow = 5;
  let cHigh = h;
  let c = (cLow + cHigh) / 2;

  const forceDiff = (cTry: number): number => {
    const aTry = mat.whitneyBeta1 * cTry;
    let cc = 0;
    if (aTry <= hf || input.shape === "rectangular") {
      cc = mat.whitneyAlpha1 * fc * bf * aTry;
    } else {
      cc = mat.whitneyAlpha1 * fc * (bf * hf + bw * (aTry - hf));
    }

    let cs = 0;
    if (aPrimeS > 0 && cTry > dPrimeS) {
      const epsPrimeS = mat.concreteCrushingStrainEpsCu * ((cTry - dPrimeS) / cTry);
      const fsPrime = Math.min(fy, Math.max(-fy, es * epsPrimeS));
      cs = aPrimeS * (fsPrime - mat.whitneyAlpha1 * fc);
    }

    return (cc + cs) - totalTension;
  };

  for (let iter = 0; iter < 50; iter++) {
    c = (cLow + cHigh) / 2;
    const diff = forceDiff(c);
    if (Math.abs(diff) < 1.0) break;
    if (diff > 0) {
      cHigh = c;
    } else {
      cLow = c;
    }
  }

  const a = mat.whitneyBeta1 * c;

  // Extreme tension reinforcement depth dt and strain epsT
  const dt = Math.max(ds, dp);
  const epsT = mat.concreteCrushingStrainEpsCu * ((dt - c) / c);

  // Concrete compressive resultant Cc and position from top fiber yc
  let cc = 0;
  let yc = a / 2;
  if (a <= hf || input.shape === "rectangular") {
    cc = mat.whitneyAlpha1 * fc * bf * a;
    yc = a / 2;
  } else {
    const cFlange = mat.whitneyAlpha1 * fc * (bf - bw) * hf;
    const cWeb = mat.whitneyAlpha1 * fc * bw * a;
    cc = cFlange + cWeb;
    yc = (cFlange * (hf / 2) + cWeb * (a / 2)) / (cFlange + cWeb);
  }

  // Compression rebar force
  let cs = 0;
  if (aPrimeS > 0 && c > dPrimeS) {
    const epsPrimeS = mat.concreteCrushingStrainEpsCu * ((c - dPrimeS) / c);
    const fsPrime = Math.min(fy, Math.max(-fy, es * epsPrimeS));
    cs = aPrimeS * (fsPrime - mat.whitneyAlpha1 * fc);
  }

  // Nominal flexural resistance Mn taken about tension centroid
  // Mn = Cc * (dt - yc) + Cs * (dt - d's) - Ts * (dt - ds) - Tp * (dt - dp)
  const mnNmm = cc * (dt - yc) + cs * (dt - dPrimeS) - ts * (dt - ds) - tp * (dt - dp);
  const mnKnM = Math.max(0, mnNmm / 1e6);

  // Strength reduction factor phi and factored resistance
  let phi = 0.90;
  let mrKnM = 0;

  if (input.standard === "ACI_318_19") {
    if (epsT >= 0.005) {
      phi = 0.90; // tension-controlled
    } else if (epsT <= 0.002) {
      phi = 0.65; // compression-controlled
    } else {
      phi = 0.65 + 0.25 * ((epsT - 0.002) / 0.003); // transition zone
    }
    mrKnM = phi * mnKnM;
  } else {
    // CSA A23.3:19
    // In CSA, material factors phi_c = 0.65, phi_s = 0.85, phi_p = 0.90
    // Factored resistance Mr:
    const phiC = 0.65;
    const phiS = 0.85;
    const phiP = 0.90;

    let ccFact = 0;
    if (a <= hf || input.shape === "rectangular") {
      ccFact = phiC * mat.whitneyAlpha1 * fc * bf * a;
    } else {
      const cFlangeFact = phiC * mat.whitneyAlpha1 * fc * (bf - bw) * hf;
      const cWebFact = phiC * mat.whitneyAlpha1 * fc * bw * a;
      ccFact = cFlangeFact + cWebFact;
    }
    const csFact = aPrimeS > 0 ? aPrimeS * phiS * fy : 0;
    const tsFact = as * phiS * fy;
    const tpFact = aps * phiP * fps;

    const mrNmm = ccFact * (dt - yc) + csFact * (dt - dPrimeS) - tsFact * (dt - ds) - tpFact * (dt - dp);
    mrKnM = Math.max(0, mrNmm / 1e6);
    phi = mrKnM > 0 && mnKnM > 0 ? mrKnM / mnKnM : 0.85;
  }

  const dcRatio = mrKnM > 0 ? input.factoredMomentKnM / mrKnM : 9.99;

  // Minimum reinforcement check (1.2 * Mcr)
  const minThresholdKnM = 1.2 * ps.crackingMomentMcrKnM;
  const minFlexureOk = mrKnM >= minThresholdKnM;

  // Ductility check: c / dt <= 0.375 (ACI tension-controlled) or c / d <= 0.50 (CSA Clause 10.5.2)
  const ductilityOk = input.standard === "ACI_318_19" ? epsT >= 0.004 : (c / dt) <= 0.50;

  let governingCheck = "Factored Flexural Resistance Mr >= Mu";
  if (dcRatio > 1.0) {
    governingCheck = `Flexural Capacity Exceeded (D/C = ${dcRatio.toFixed(2)} > 1.00)`;
  } else if (!minFlexureOk) {
    governingCheck = `Minimum Flexure Warning: Mr (${mrKnM.toFixed(1)} kN·m) < 1.2·Mcr (${minThresholdKnM.toFixed(1)} kN·m)`;
  } else if (!ductilityOk) {
    governingCheck = "Ductility Limitation: Section is compression-controlled or non-ductile";
  }

  return {
    ultimateTendonStressFpsMpa: fps,
    neutralAxisDepthCMm: c,
    stressBlockDepthAMm: a,
    netTensileStrainEpsT: epsT,
    strengthReductionFactorPhi: phi,
    nominalFlexuralResistanceMnKnM: mnKnM,
    factoredFlexuralResistanceMrKnM: mrKnM,
    flexuralDemandCapacityRatio: dcRatio,
    minimumFlexureSatisfied: minFlexureOk,
    minFlexuralResistanceThresholdKnM: minThresholdKnM,
    ductilitySatisfied: ductilityOk,
    governingCheck: governingCheck,
  };
}

/**
 * Main calculation engine entry point for Concrete Section and Material Variables.
 */
export function calculateConcreteSectionAndMaterialVariables(
  input: ConcreteSectionInput,
): ConcreteSectionOutput {
  validateConcreteSectionInput(input);

  const gross = computeGrossGeometry(input);
  const mat = computeMaterialParameters(input);
  const tr = computeTransformedSection(input, gross, mat);
  const ps = computePrestressAndCracking(input, gross, mat);
  const srv = computeServiceStresses(input, gross, tr, ps, mat);
  const ult = computeUltimateStrength(input, mat, ps);

  const assumptions: string[] = [
    `Design standard: ${input.standard === "ACI_318_19" ? "ACI 318-19" : "CSA A23.3:19"}.`,
    `Section shape: ${input.shape} with overall depth h = ${input.totalDepthMm} mm.`,
    `Concrete compressive strength f'c = ${input.concreteStrengthMpa} MPa, Ec = ${mat.concreteModulusEcMpa.toFixed(0)} MPa.`,
    "Linear strain distribution across depth; perfect bond between concrete and steel assumed.",
    "Whitney equivalent rectangular stress block adopted for ultimate flexural compression zone.",
    "Service load analysis based on elastic beam theory and uncracked transformed section properties.",
  ];

  const warnings: string[] = [];
  if (ult.flexuralDemandCapacityRatio > 1.0) {
    warnings.push(`Factored flexural demand exceeds resistance: D/C = ${ult.flexuralDemandCapacityRatio.toFixed(2)} > 1.00.`);
  }
  if (!ult.minimumFlexureSatisfied) {
    warnings.push(
      `Minimum reinforcement requirement not satisfied: Mr (${ult.factoredFlexuralResistanceMrKnM.toFixed(1)} kN·m) < 1.2·Mcr (${ult.minFlexuralResistanceThresholdKnM.toFixed(1)} kN·m).`,
    );
  }
  if (!ult.ductilitySatisfied) {
    warnings.push("Section does not satisfy tension-controlled ductility limits (extreme steel strain eps_t is low).");
  }
  if (!srv.serviceStateOk) {
    warnings.push("Service limit state warning: extreme fiber stresses exceed allowable service limits under Mserv.");
  }
  if (srv.concreteStressClass === "Class C (Cracked)") {
    warnings.push("Concrete is cracked at bottom fiber under service load (Class C: ft > 1.0*sqrt(f'c)); verify crack widths.");
  }
  warnings.push("Beta engineering preview — normative clause verification pending. Not approved for stamped construction.");

  const overallPass =
    ult.flexuralDemandCapacityRatio <= 1.0 &&
    ult.ductilitySatisfied &&
    srv.serviceCompressionUtilization <= 1.0;

  return {
    grossAreaMm2: gross.grossAreaMm2,
    centroidBottomMm: gross.centroidBottomMm,
    centroidTopMm: gross.centroidTopMm,
    grossInertiaMm4: gross.grossInertiaMm4,
    sectionModulusBottomMm3: gross.sectionModulusBottomMm3,
    sectionModulusTopMm3: gross.sectionModulusTopMm3,
    radiusOfGyrationMm: gross.radiusOfGyrationMm,
    selfWeightKnPerM: gross.selfWeightKnPerM,

    concreteModulusEcMpa: mat.concreteModulusEcMpa,
    modulusOfRuptureFrMpa: mat.modulusOfRuptureFrMpa,
    concreteCrushingStrainEpsCu: mat.concreteCrushingStrainEpsCu,
    whitneyAlpha1: mat.whitneyAlpha1,
    whitneyBeta1: mat.whitneyBeta1,
    modularRatioMildEsOverEc: mat.modularRatioMildEsOverEc,
    modularRatioPrestressEpOverEc: mat.modularRatioPrestressEpOverEc,
    rebarYieldStrain: mat.rebarYieldStrain,

    transformedAreaMm2: tr.transformedAreaMm2,
    transformedCentroidBottomMm: tr.transformedCentroidBottomMm,
    transformedCentroidTopMm: tr.transformedCentroidTopMm,
    transformedInertiaMm4: tr.transformedInertiaMm4,
    transformedSectionModulusBottomMm3: tr.transformedSectionModulusBottomMm3,
    transformedSectionModulusTopMm3: tr.transformedSectionModulusTopMm3,
    crackedNeutralAxisDepthMm: tr.crackedNeutralAxisDepthMm,
    crackedInertiaMm4: tr.crackedInertiaMm4,

    effectivePrestressForceKn: ps.effectivePrestressForceKn,
    prestressEccentricityMm: ps.prestressEccentricityMm,
    precompressionStressBottomMpa: ps.precompressionStressBottomMpa,
    precompressionStressTopMpa: ps.precompressionStressTopMpa,
    crackingMomentMcrKnM: ps.crackingMomentMcrKnM,

    topFiberServiceStressMpa: srv.topFiberServiceStressMpa,
    bottomFiberServiceStressMpa: srv.bottomFiberServiceStressMpa,
    allowableConcreteCompressionSustainedMpa: srv.allowableConcreteCompressionSustainedMpa,
    allowableConcreteCompressionTotalMpa: srv.allowableConcreteCompressionTotalMpa,
    concreteStressClass: srv.concreteStressClass,
    serviceCompressionUtilization: srv.serviceCompressionUtilization,
    serviceTensionStressMpa: srv.serviceTensionStressMpa,
    mildSteelServiceStressMpa: srv.mildSteelServiceStressMpa,
    tendonServiceStressMpa: srv.tendonServiceStressMpa,
    serviceStateOk: srv.serviceStateOk,

    ultimateTendonStressFpsMpa: ult.ultimateTendonStressFpsMpa,
    neutralAxisDepthCMm: ult.neutralAxisDepthCMm,
    stressBlockDepthAMm: ult.stressBlockDepthAMm,
    netTensileStrainEpsT: ult.netTensileStrainEpsT,
    strengthReductionFactorPhi: ult.strengthReductionFactorPhi,
    nominalFlexuralResistanceMnKnM: ult.nominalFlexuralResistanceMnKnM,
    factoredFlexuralResistanceMrKnM: ult.factoredFlexuralResistanceMrKnM,
    flexuralDemandCapacityRatio: ult.flexuralDemandCapacityRatio,
    minimumFlexureSatisfied: ult.minimumFlexureSatisfied,
    minFlexuralResistanceThresholdKnM: ult.minFlexuralResistanceThresholdKnM,
    ductilitySatisfied: ult.ductilitySatisfied,
    overallStatus: overallPass ? "PASS" : "REVIEW",

    governingCheck: ult.governingCheck,
    assumptions: assumptions,
    warnings: warnings,
  };
}
