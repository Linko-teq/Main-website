/**
 * Canadian Column Base Plate Design Engineering Calculation Engine
 *
 * Governing Standards:
 * - CAN/CSA S16-01 (Limit States Design of Steel Structures)
 *   Clause 10.8: Concrete Bearing Resistance; Clause 13: Member and Element Resistance;
 *   Table 6-7: Steel grades, nominal yield strengths, and plate thickness thresholds.
 * - CSA A23.3-94 & CSA A23.3:19 (Design of Concrete Structures)
 *   Clause 10.8: Bearing Resistance on Concrete;
 *   Clause 13.4.4 & 13.4.5: Two-Way Punching Shear Provisions;
 *   Clause 15.4: Base Plates and Footing Bearing / Column Load Transfer;
 *   Clause 15.4.2(c): Critical section offset for base plates resting on footings/slabs.
 *
 * Lineage & Provenance:
 * - Direct analytical parity against Halcrow Yolles / Joseph Fu Canadian engineering workbook:
 *   "From Joseph/CANADIAN BASEPLATE DESIGN.xls"
 *   Sheets: "Control Log", "On Cap - CF3", "On Footing or Slab", "Sections", "First pref thickness".
 *
 * Engineering Mechanics & Formulation:
 * 1. Base Plate Area & Confinement:
 *    - Base plate area A1 = B * D.
 *    - Under axial compression Cf and moment Mf with small eccentricity (e = Mf/Cf <= D/6),
 *      effective bearing area Ae1 = 2 * (D/2 - e) * B = (D - 2*e) * B.
 *    - Applied bearing stress sigma = (Cf * 1000) / Ae1 (MPa).
 *    - Supporting concrete area A2 is evaluated based on 1:2 spread (45-deg) from base plate edges
 *      to the physical boundaries of the concrete pedestal/cap or footing/slab.
 *    - Confinement factor k = sqrt(A2 / A1), strictly bounded by 1.0 <= k <= 2.0.
 *    - Concrete bearing resistance br = 0.85 * phi_c * f'c * k, with phi_c = 0.60 (CSA A23.3-94)
 *      or configurable (0.65 for CSA A23.3:19).
 *    - Bearing utilization: Ub = sigma / br.
 * 2. Flexural Thickness Requirements (Governing tp):
 *    - Effective column dimensions:
 *      * I-sections (W, WWF, User-I): deff = 0.95*d, beff = 0.80*b.
 *      * Box / HSS shapes: deff = d - 3*t, beff = b - 3*t.
 *    - Cantilever overhangs: m = (D - deff) / 2, n = (B - beff) / 2.
 *    - Classical cantilever solution: tp_cant = max(m, n) * sqrt((2 * sigma) / (phi * Fy)), phi = 0.90.
 *    - Fling (1970) yield-line solution:
 *      alpha = 2 * d / b;
 *      lambda = sqrt(0.75 + 1.0 / (4 * alpha^2)) - 1.0 / (2 * alpha);
 *      tp_fling = 0.43 * b * lambda * sqrt(sigma / (phi * Fy * (1.0 - lambda^2))).
 *    - Thornton (1990) solution:
 *      n' = sqrt(d * b) / 4.0; c = max(m, n, 1.0 * n');
 *      tp_thornton = c * sqrt((2 * sigma) / (phi * Fy)).
 *    - Box section 2-way bending inside HSS walls:
 *      La = beff, Lb = deff; aspect ratio m_box = min(La/Lb, Lb/La);
 *      Ca evaluated by linear interpolation from Navier / Timoshenko plate coefficients table;
 *      tp_box = sqrt((4 * Ca * sigma * min(La, Lb)^2) / (phi * Fy)).
 *    - Deflection limit recommendation: tp_defl = max(m, n) / 5.0.
 *    - Governing required thickness tp_req = max(tp_cant, tp_fling, tp_thornton, tp_box, tp_defl).
 *    - Selected preferred plate thickness tp from CISC Table 6-7 standard increments.
 *    - When tp > 65 mm, material yield strength is reduced per Table 6-7 (300W: 280 MPa; 350W: 320 MPa)
 *      and thickness is iteratively re-checked.
 * 3. Punching Shear Provisions (Footing or Slab Option):
 *    - Effective column dimensions at footing interface: e_col = b + (B - b)/2; f_col = d + (D - d)/2
 *      per CSA A23.3 Clause 15.4.2(c).
 *    - Effective footing depth dc = h_ftg - cover.
 *    - Critical shear perimeter bo at dc/2 from section: E = e_col + dc; F = f_col + dc; bo = 2*(E + F).
 *    - Concrete factored shear resistance vc = min(vc1, vc2, vc3):
 *      vc1 = (1.0 + 2.0 / beta_c) * 0.2 * lambda * phi_c * sqrt(f'c);
 *      vc2 = (alpha_s * dc / bo + 0.2) * lambda * phi_c * sqrt(f'c);
 *      vc3 = 0.4 * lambda * phi_c * sqrt(f'c).
 *    - Applied shear stress v = v_Cf + v_Mf:
 *      v_Cf = (Cf * 1000) / (bo * dc);
 *      gamma_v = 1.0 - 1.0 / (1.0 + (2.0 / 3.0) * sqrt(E / F));
 *      Ixx = (F * dc^3) / 6.0 + (dc * F^3) / 6.0 + 2.0 * (E * dc) * (F / 2.0)^2;
 *      v_Mf = (gamma_v * (Mf * 1e6) * (F / 2.0)) / Ixx;
 *      v = v_Cf + v_Mf.
 *    - Punching shear utilization: Up = v / vc.
 */

export type CanadianSupportType = "CONCRETE_CAP" | "FOOTING_OR_SLAB";
export type CanadianSteelGrade = "300W" | "350W";
export type CanadianColumnShape =
  | "W"
  | "WWF"
  | "HS_SQUARE"
  | "HS_RECTANGULAR"
  | "USER_SPECIFIED_I"
  | "USER_SPECIFIED_HSS";

export type CanadianColumnLocation = "INTERIOR" | "EDGE" | "CORNER";

export interface CanadianColumnBasePlateInput {
  supportType: CanadianSupportType;
  columnShape: CanadianColumnShape;
  columnDesignation?: string;

  // Column cross-section dimensions (mm)
  depthDMm: number;
  flangeWidthBMm: number;
  flangeThicknessTMm: number;
  webThicknessWMm: number;

  // Factored loads (kN, kN-m)
  axialLoadCfKn: number;
  appliedMomentMfKnm: number;

  // Base plate dimensions (mm) & Grade
  plateWidthBMm: number; // Dimension B (perpendicular to depth D)
  plateLengthDMm: number; // Dimension D (parallel to depth D and moment Mf)
  steelGrade: CanadianSteelGrade;
  userSpecifiedThicknessTpMm?: number; // Optional manual override

  // Concrete support properties
  concreteStrengthFcMpa: number; // f'c (MPa)
  phiC?: number; // Resistance factor for concrete (default 0.60 per A23.3-94)
  phiS?: number; // Resistance factor for structural steel (default 0.90 per S16-01)

  // Cap dimensions (when supportType === "CONCRETE_CAP")
  capWidthCbMm?: number;
  capLengthCdMm?: number;
  capThicknessMm?: number;

  // Footing / Slab dimensions (when supportType === "FOOTING_OR_SLAB")
  footingWidthFbMm?: number;
  footingLengthFdMm?: number;
  footingThicknessMm?: number;
  concreteCoverMm?: number;
  columnLocation?: CanadianColumnLocation;
  concreteDensityLambda?: number; // default 1.0 normal density
}

export interface CanadianColumnBasePlateOutput {
  inputs: CanadianColumnBasePlateInput;
  eccentricityMm: number;
  isSmallEccentricity: boolean; // e <= D / 6
  eccentricityLimitMm: number; // D / 6
  fitsOnPlate: boolean;
  fitsOnSupport: boolean;

  // Effective dimensions & Cantilever overhangs
  deffMm: number;
  beffMm: number;
  cantileverOverhangMMm: number;
  cantileverOverhangNMm: number;
  maxCantileverMm: number;

  // Bearing stress & resistance
  basePlateAreaA1Mm2: number;
  effectiveBearingAreaAe1Mm2: number;
  supportingConcreteAreaA2Mm2: number;
  confinementFactorK: number;
  concreteBearingResistanceBrMpa: number;
  appliedBearingStressSigmaMpa: number;
  bearingUtilization: number;
  isBearingAdequate: boolean;

  // Base plate thickness flexure calculations (mm)
  yieldStrengthInitialMpa: number;
  yieldStrengthReducedMpa: number;
  isYieldStrengthReduced: boolean;
  thicknessCantileverMm: number;
  thicknessFlingMm: number;
  thicknessThorntonMm: number;
  thicknessBoxSectionMm: number | null; // null for non-box
  thicknessDeflectionRecommendationMm: number;
  governingRequiredThicknessMm: number;
  governingFlexureCriterion: "Cantilever" | "Fling" | "Thornton" | "BoxSection" | "Deflection";
  proposedPlateThicknessMm: number;
  isProposedPlateAdequate: boolean;

  // Punching shear (null if CONCRETE_CAP)
  punchingShear?: {
    effectiveColWidthEMm: number;
    effectiveColDepthFMm: number;
    effectiveFootingDepthDcMm: number;
    critSectionWidthEMm: number;
    critSectionDepthFMm: number;
    criticalPerimeterBoMm: number;
    ratioLongToShortBetaC: number;
    concreteShearResistanceVc1Mpa: number;
    concreteShearResistanceVc2Mpa: number;
    concreteShearResistanceVc3Mpa: number;
    concreteShearResistanceVcMpa: number;
    shearStressFromAxialLoadMpa: number;
    momentShearFractionGammaV: number;
    polarMomentOfInertiaIxxMm4: number;
    shearStressFromMomentMpa: number;
    totalAppliedShearStressVMpa: number;
    punchingUtilization: number;
    isPunchingAdequate: boolean;
    isCriticalPerimeterContained: boolean;
  };

  // Status & warnings
  overallStatus: "PASS" | "WARNING" | "FAIL";
  warnings: string[];
  assumptions: string[];
  limitations: string[];
  traceability: string[];
}

/** Preferred plate thicknesses from CISC / CSA S16-01 Table 6-7 and Halcrow Yolles tool (mm). */
export const CANADIAN_PREFERRED_PLATE_THICKNESSES = [
  10, 12, 16, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 90, 100,
] as const;

/** Aspect ratio to Ca coefficient table for 2-way bending inside HSS walls (Navier/Timoshenko). */
export const HSS_BOX_PLATE_COEFFICIENTS = [
  { ratio: 0.0, ca: 0.1 },
  { ratio: 0.5, ca: 0.095 },
  { ratio: 0.55, ca: 0.088 },
  { ratio: 0.6, ca: 0.081 },
  { ratio: 0.65, ca: 0.074 },
  { ratio: 0.7, ca: 0.068 },
  { ratio: 0.75, ca: 0.061 },
  { ratio: 0.8, ca: 0.055 },
  { ratio: 0.85, ca: 0.05 },
  { ratio: 0.9, ca: 0.045 },
  { ratio: 0.95, ca: 0.04 },
  { ratio: 1.0, ca: 0.036 },
] as const;

export function interpolateHssBoxCa(ratio: number): number {
  const r = Math.max(0.0, Math.min(1.0, ratio));
  if (r <= 0.0) return 0.1;
  if (r >= 1.0) return 0.036;

  for (let i = 0; i < HSS_BOX_PLATE_COEFFICIENTS.length - 1; i++) {
    const p1 = HSS_BOX_PLATE_COEFFICIENTS[i];
    const p2 = HSS_BOX_PLATE_COEFFICIENTS[i + 1];
    if (r >= p1.ratio && r <= p2.ratio) {
      const frac = (r - p1.ratio) / (p2.ratio - p1.ratio);
      return p1.ca + frac * (p2.ca - p1.ca);
    }
  }
  return 0.036;
}

export function roundUpToPreferredThickness(reqMm: number): number {
  for (const t of CANADIAN_PREFERRED_PLATE_THICKNESSES) {
    if (t >= reqMm) return t;
  }
  return Math.ceil(reqMm / 5) * 5;
}

export function getCanadianYieldStrength(grade: CanadianSteelGrade, thicknessMm: number): number {
  if (grade === "300W") {
    return thicknessMm > 65 ? 280.0 : 300.0;
  }
  return thicknessMm > 65 ? 320.0 : 350.0;
}

export function calculateCanadianColumnBasePlateDesign(
  input: CanadianColumnBasePlateInput,
): CanadianColumnBasePlateOutput {
  const warnings: string[] = [];
  const assumptions: string[] = [
    "Design complies with CAN/CSA S16-01 (Limit States Design of Steel Structures) and CSA A23.3-94 / A23.3:19.",
    "Column carries factored axial compression with small eccentricity (e <= D/6); bearing pressure is compressive across entire effective length (D - 2*e).",
    "Base plate is centered with respect to the supporting concrete cap, footing, or pedestal.",
    "Concrete bearing resistance accounts for confinement factor 1.0 <= k = sqrt(A2/A1) <= 2.0 per CSA S16-01 Clause 10.8.",
    "Steel yield strength is reduced for plate thickness exceeding 65 mm in accordance with CSA S16 Table 6-7.",
  ];
  const limitations: string[] = [
    "If eccentricity e > D/6, anchor bolt tension and non-linear partial bearing equilibrium must be accounted for by specialized base plate design.",
    "For base plates resting directly on footings/slabs, two-way punching shear check assumes the critical shear perimeter is contained within the footing.",
    "Development Preview under Linkoteq Role 4 engineering oversight; professional engineering stamped design required prior to fabrication.",
  ];
  const traceability: string[] = [];

  // Validation
  if (
    !Number.isFinite(input.depthDMm) ||
    !Number.isFinite(input.flangeWidthBMm) ||
    !Number.isFinite(input.flangeThicknessTMm) ||
    !Number.isFinite(input.webThicknessWMm) ||
    input.depthDMm <= 0 ||
    input.flangeWidthBMm <= 0 ||
    input.flangeThicknessTMm <= 0 ||
    input.webThicknessWMm <= 0
  ) {
    throw new Error("Invalid column section geometry: dimensions must be positive finite numbers.");
  }
  if (!Number.isFinite(input.plateWidthBMm) || !Number.isFinite(input.plateLengthDMm) || input.plateWidthBMm <= 0 || input.plateLengthDMm <= 0) {
    throw new Error("Invalid base plate geometry: width B and length D must be positive finite numbers.");
  }
  if (!Number.isFinite(input.axialLoadCfKn) || input.axialLoadCfKn <= 0) {
    throw new Error("Invalid axial load Cf: must be a positive finite compressive load.");
  }
  if (!Number.isFinite(input.appliedMomentMfKnm) || input.appliedMomentMfKnm < 0) {
    throw new Error("Invalid applied moment Mf: must be a non-negative finite value.");
  }
  if (!Number.isFinite(input.concreteStrengthFcMpa) || input.concreteStrengthFcMpa <= 0) {
    throw new Error("Invalid concrete strength f'c: must be a positive finite value.");
  }

  const phiC = input.phiC ?? 0.6;
  const phiS = input.phiS ?? 0.9;
  const isHss =
    input.columnShape === "HS_SQUARE" ||
    input.columnShape === "HS_RECTANGULAR" ||
    input.columnShape === "USER_SPECIFIED_HSS";

  // Eccentricity
  const e = (input.appliedMomentMfKnm / input.axialLoadCfKn) * 1000.0;
  const eLimit = input.plateLengthDMm / 6.0;
  const isSmallEccentricity = e <= eLimit + 1e-6;
  traceability.push(`Eccentricity e = (Mf / Cf) * 1000 = (${input.appliedMomentMfKnm} / ${input.axialLoadCfKn}) * 1000 = ${e.toFixed(2)} mm (D/6 = ${eLimit.toFixed(2)} mm).`);
  if (!isSmallEccentricity) {
    warnings.push("Eccentricity is too large (e > D/6). Plate size has to be increased or hand calculations are required to include tension force in anchor bolts.");
  }

  // Section fit on plate
  const fitsOnPlate = input.depthDMm <= input.plateLengthDMm + 1e-4 && input.flangeWidthBMm <= input.plateWidthBMm + 1e-4;
  if (!fitsOnPlate) {
    warnings.push("Section will not fit on base plate. Revise base plate dimensions.");
  }

  // Support dimensions and fit
  let supportWidth = 0;
  let supportLength = 0;
  let supportThickness = 0;
  if (input.supportType === "CONCRETE_CAP") {
    supportWidth = input.capWidthCbMm ?? 800;
    supportLength = input.capLengthCdMm ?? 800;
    supportThickness = input.capThicknessMm ?? 600;
    if (input.plateWidthBMm > supportWidth + 1e-4 || input.plateLengthDMm > supportLength + 1e-4) {
      warnings.push("Base plate is larger than cap. Revise dimensions.");
    }
  } else {
    supportWidth = input.footingWidthFbMm ?? 2000;
    supportLength = input.footingLengthFdMm ?? 2000;
    supportThickness = input.footingThicknessMm ?? 800;
    if (input.plateWidthBMm > supportWidth + 1e-4 || input.plateLengthDMm > supportLength + 1e-4) {
      warnings.push("Base plate is larger than footing. Revise dimensions.");
    }
  }
  const fitsOnSupport = input.plateWidthBMm <= supportWidth + 1e-4 && input.plateLengthDMm <= supportLength + 1e-4;

  // Effective column dimensions deff & beff
  let deff: number;
  let beff: number;
  if (isHss) {
    deff = Math.max(1.0, input.depthDMm - 3.0 * input.flangeThicknessTMm);
    beff = Math.max(1.0, input.flangeWidthBMm - 3.0 * input.flangeThicknessTMm);
  } else {
    deff = 0.95 * input.depthDMm;
    beff = 0.8 * input.flangeWidthBMm;
  }
  const m = (input.plateLengthDMm - deff) / 2.0;
  const n = (input.plateWidthBMm - beff) / 2.0;
  const maxOverhang = Math.max(m, n);
  traceability.push(`Effective column dimensions: deff = ${deff.toFixed(1)} mm, beff = ${beff.toFixed(1)} mm. Cantilever overhangs: m = ${m.toFixed(2)} mm, n = ${n.toFixed(2)} mm.`);

  // Base plate area & effective area Ae1
  const A1 = input.plateWidthBMm * input.plateLengthDMm;
  const Ae1 = 2.0 * (input.plateLengthDMm / 2.0 - e) * input.plateWidthBMm;
  const sigma = (input.axialLoadCfKn * 1000.0) / Math.max(1.0, Ae1);
  traceability.push(`Base plate area A1 = B * D = ${A1.toFixed(0)} mm². Effective bearing area Ae1 = (D - 2*e) * B = ${Ae1.toFixed(0)} mm².`);
  traceability.push(`Applied bearing stress sigma = (Cf * 1000) / Ae1 = ${sigma.toFixed(3)} MPa.`);

  // Supporting concrete area A2
  // Failure path exits support at depth = (support_dim - plate_dim) / (2 * 2) = (support_dim - plate_dim) / 4
  const depthEW = Math.max(0.0, (supportWidth - input.plateWidthBMm) / 4.0);
  const depthNS = Math.max(0.0, (supportLength - input.plateLengthDMm) / 4.0);
  const critDepth = Math.min(depthEW, depthNS, supportThickness);
  const widthEWAtCrit = Math.min(supportWidth, input.plateWidthBMm + 4.0 * critDepth);
  const widthNSAtCrit = Math.min(supportLength, input.plateLengthDMm + 4.0 * critDepth);
  const A2 = widthEWAtCrit * widthNSAtCrit;
  const kRaw = Math.sqrt(Math.max(1.0, A2 / A1));
  const k = Math.min(2.0, Math.max(1.0, kRaw));
  const br = 0.85 * phiC * input.concreteStrengthFcMpa * k;
  const bearingUtil = sigma / br;
  const isBearingAdequate = bearingUtil <= 1.0 + 1e-4;
  traceability.push(`Supporting area A2 = ${A2.toFixed(0)} mm² (crit depth = ${critDepth.toFixed(1)} mm). Confinement factor k = ${k.toFixed(3)}.`);
  traceability.push(`Concrete bearing resistance br = 0.85 * phi_c * f'c * k = ${br.toFixed(2)} MPa. Bearing utilization Ub = ${bearingUtil.toFixed(3)}.`);
  if (!isBearingAdequate) {
    warnings.push("Concrete resistance is not adequate.");
  }

  // Plate thickness calculations
  const FyInitial = getCanadianYieldStrength(input.steelGrade, 20.0);

  // 1. Classical Cantilever
  const tpCantilever = maxOverhang * Math.sqrt((2.0 * sigma) / (phiS * FyInitial));

  // 2. Fling (1970) Recommendation
  const alphaFling = (2.0 * input.depthDMm) / input.flangeWidthBMm;
  const lambdaFling = Math.sqrt(0.75 + 1.0 / (4.0 * alphaFling * alphaFling)) - 1.0 / (2.0 * alphaFling);
  const denomFling = phiS * FyInitial * Math.max(1e-4, 1.0 - lambdaFling * lambdaFling);
  const tpFling = 0.43 * input.flangeWidthBMm * lambdaFling * Math.sqrt(sigma / denomFling);

  // 3. Thornton (1990) Recommendation
  const nPrime = Math.sqrt(input.depthDMm * input.flangeWidthBMm) / 4.0;
  const cThornton = Math.max(m, n, 1.0 * nPrime);
  const tpThornton = cThornton * Math.sqrt((2.0 * sigma) / (phiS * FyInitial));

  // 4. Box section 2-way bending inside walls (HSS only)
  let tpBox: number | null = null;
  if (isHss) {
    const La = beff;
    const Lb = deff;
    const boxRatio = Math.min(La / Lb, Lb / La);
    const ca = interpolateHssBoxCa(boxRatio);
    const minL = Math.min(La, Lb);
    tpBox = Math.sqrt((4.0 * ca * sigma * minL * minL) / (phiS * FyInitial));
  }

  // 5. Deflection Recommendation
  const tpDeflection = maxOverhang / 5.0;

  type FlexureCriterion = "Cantilever" | "Fling" | "Thornton" | "BoxSection" | "Deflection";

  // Initial required thickness
  const thicknesses: Array<{ name: FlexureCriterion; val: number }> = [
    { name: "Cantilever", val: tpCantilever },
    { name: "Fling", val: tpFling },
    { name: "Thornton", val: tpThornton },
    { name: "Deflection", val: tpDeflection },
  ];
  if (tpBox !== null) {
    thicknesses.push({ name: "BoxSection", val: tpBox });
  }
  thicknesses.sort((a, b) => b.val - a.val);
  let governingCriterion: FlexureCriterion = thicknesses[0].name;
  let governingReqTp = thicknesses[0].val;

  let proposedTp = input.userSpecifiedThicknessTpMm ?? roundUpToPreferredThickness(governingReqTp);

  // Iterative check for thickness > 65 mm (yield strength reduction)
  let FyReduced = FyInitial;
  let isReduced = false;
  if (proposedTp > 65.0) {
    isReduced = true;
    FyReduced = getCanadianYieldStrength(input.steelGrade, proposedTp);
    warnings.push("Plate thickness is greater than 65 mm. The yield strength was reduced in accordance with pg 6-7 of CAN/CSA S16-01.");

    // Recalculate with reduced yield strength
    const tpCantR = maxOverhang * Math.sqrt((2.0 * sigma) / (phiS * FyReduced));
    const denomFlingR = phiS * FyReduced * Math.max(1e-4, 1.0 - lambdaFling * lambdaFling);
    const tpFlingR = 0.43 * input.flangeWidthBMm * lambdaFling * Math.sqrt(sigma / denomFlingR);
    const tpThornR = cThornton * Math.sqrt((2.0 * sigma) / (phiS * FyReduced));
    let tpBoxR: number | null = null;
    if (isHss) {
      const minL = Math.min(beff, deff);
      const ca = interpolateHssBoxCa(Math.min(beff / deff, deff / beff));
      tpBoxR = Math.sqrt((4.0 * ca * sigma * minL * minL) / (phiS * FyReduced));
    }
    const thR: Array<{ name: FlexureCriterion; val: number }> = [
      { name: "Cantilever", val: tpCantR },
      { name: "Fling", val: tpFlingR },
      { name: "Thornton", val: tpThornR },
      { name: "Deflection", val: tpDeflection },
    ];
    if (tpBoxR !== null) thR.push({ name: "BoxSection", val: tpBoxR });
    thR.sort((a, b) => b.val - a.val);
    governingCriterion = thR[0].name;
    governingReqTp = thR[0].val;
    if (!input.userSpecifiedThicknessTpMm) {
      proposedTp = roundUpToPreferredThickness(governingReqTp);
    }
  }

  const isProposedAdequate = proposedTp >= governingReqTp - 1e-4;
  traceability.push(`Flexural thickness criteria: Cantilever = ${tpCantilever.toFixed(2)} mm, Fling = ${tpFling.toFixed(2)} mm, Thornton = ${tpThornton.toFixed(2)} mm, Deflection = ${tpDeflection.toFixed(2)} mm${tpBox !== null ? `, Box = ${tpBox.toFixed(2)} mm` : ""}.`);
  traceability.push(`Governing required thickness = ${governingReqTp.toFixed(2)} mm (${governingCriterion}). Proposed thickness tp = ${proposedTp} mm.`);

  // Punching shear calculation for Footing / Slab option
  let punchingShear: CanadianColumnBasePlateOutput["punchingShear"] = undefined;
  if (input.supportType === "FOOTING_OR_SLAB") {
    const cover = input.concreteCoverMm ?? 100.0;
    const dc = Math.max(1.0, supportThickness - cover);
    if (cover >= supportThickness) {
      warnings.push("Concrete cover must be less than footing thickness.");
    }

    // CSA A23.3 Clause 15.4.2(c) effective column width
    const eCol = input.flangeWidthBMm + (input.plateWidthBMm - input.flangeWidthBMm) / 2.0;
    const fCol = input.depthDMm + (input.plateLengthDMm - input.depthDMm) / 2.0;

    // Critical section dimensions and perimeter bo
    const E = eCol + dc;
    const F = fCol + dc;
    const bo = 2.0 * (E + F);
    const betaC = Math.max(1.0, Math.max(E / F, F / E));
    const lambda = input.concreteDensityLambda ?? 1.0;
    const alphaS = input.columnLocation === "CORNER" ? 2.0 : input.columnLocation === "EDGE" ? 3.0 : 4.0;

    // Shear resistance components (Clause 13.4.4)
    const sqrtFc = Math.sqrt(input.concreteStrengthFcMpa);
    const vc1 = (1.0 + 2.0 / betaC) * 0.2 * lambda * phiC * sqrtFc;
    const vc2 = ((alphaS * dc) / bo + 0.2) * lambda * phiC * sqrtFc;
    const vc3 = 0.4 * lambda * phiC * sqrtFc;
    const vc = Math.min(vc1, vc2, vc3);

    // Applied shear stresses
    const vCf = (input.axialLoadCfKn * 1000.0) / (bo * dc);
    const gammaV = 1.0 - 1.0 / (1.0 + (2.0 / 3.0) * Math.sqrt(E / F));

    // Polar moment of inertia Ixx for critical section (SAFE formulation)
    const Ixx = (F * dc * dc * dc) / 6.0 + (dc * F * F * F) / 6.0 + 2.0 * (E * dc) * Math.pow(F / 2.0, 2);
    const vMf = (gammaV * (input.appliedMomentMfKnm * 1e6) * (F / 2.0)) / Math.max(1.0, Ixx);
    const totalV = vCf + vMf;
    const punchingUtil = totalV / Math.max(1e-4, vc);
    const isPunchingAdequate = punchingUtil <= 1.0 + 1e-4;

    // Check if perimeter is contained in footing
    const isContained = E <= supportWidth && F <= supportLength;
    if (!isContained) {
      warnings.push("Critical perimeter is outside of footing on one side. Design aid will not produce intended results for punching shear.");
    }
    if (!isPunchingAdequate) {
      warnings.push("Applied shear stress is too large.");
    }

    punchingShear = {
      effectiveColWidthEMm: eCol,
      effectiveColDepthFMm: fCol,
      effectiveFootingDepthDcMm: dc,
      critSectionWidthEMm: E,
      critSectionDepthFMm: F,
      criticalPerimeterBoMm: bo,
      ratioLongToShortBetaC: betaC,
      concreteShearResistanceVc1Mpa: vc1,
      concreteShearResistanceVc2Mpa: vc2,
      concreteShearResistanceVc3Mpa: vc3,
      concreteShearResistanceVcMpa: vc,
      shearStressFromAxialLoadMpa: vCf,
      momentShearFractionGammaV: gammaV,
      polarMomentOfInertiaIxxMm4: Ixx,
      shearStressFromMomentMpa: vMf,
      totalAppliedShearStressVMpa: totalV,
      punchingUtilization: punchingUtil,
      isPunchingAdequate,
      isCriticalPerimeterContained: isContained,
    };
    traceability.push(`Two-way punching shear: bo = ${bo.toFixed(0)} mm, vc = ${vc.toFixed(3)} MPa (vc1=${vc1.toFixed(3)}, vc2=${vc2.toFixed(3)}, vc3=${vc3.toFixed(3)}).`);
    traceability.push(`Applied shear: v_Cf = ${vCf.toFixed(3)} MPa, v_Mf = ${vMf.toFixed(3)} MPa, total v = ${totalV.toFixed(3)} MPa. Up = ${punchingUtil.toFixed(3)}.`);
  }

  // Overall status
  let overallStatus: CanadianColumnBasePlateOutput["overallStatus"] = "PASS";
  if (
    !isSmallEccentricity ||
    !fitsOnPlate ||
    !fitsOnSupport ||
    !isBearingAdequate ||
    !isProposedAdequate ||
    (punchingShear && (!punchingShear.isPunchingAdequate || !punchingShear.isCriticalPerimeterContained))
  ) {
    overallStatus = warnings.length > 0 ? "WARNING" : "FAIL";
  }

  return {
    inputs: input,
    eccentricityMm: e,
    isSmallEccentricity,
    eccentricityLimitMm: eLimit,
    fitsOnPlate,
    fitsOnSupport,
    deffMm: deff,
    beffMm: beff,
    cantileverOverhangMMm: m,
    cantileverOverhangNMm: n,
    maxCantileverMm: maxOverhang,
    basePlateAreaA1Mm2: A1,
    effectiveBearingAreaAe1Mm2: Ae1,
    supportingConcreteAreaA2Mm2: A2,
    confinementFactorK: k,
    concreteBearingResistanceBrMpa: br,
    appliedBearingStressSigmaMpa: sigma,
    bearingUtilization: bearingUtil,
    isBearingAdequate,
    yieldStrengthInitialMpa: FyInitial,
    yieldStrengthReducedMpa: FyReduced,
    isYieldStrengthReduced: isReduced,
    thicknessCantileverMm: tpCantilever,
    thicknessFlingMm: tpFling,
    thicknessThorntonMm: tpThornton,
    thicknessBoxSectionMm: tpBox,
    thicknessDeflectionRecommendationMm: tpDeflection,
    governingRequiredThicknessMm: governingReqTp,
    governingFlexureCriterion: governingCriterion,
    proposedPlateThicknessMm: proposedTp,
    isProposedPlateAdequate: isProposedAdequate,
    punchingShear,
    overallStatus,
    warnings,
    assumptions,
    limitations,
    traceability,
  };
}

export const CANADIAN_BASE_PLATE_SECTIONS: Record<
  string,
  { depth: number; width: number; flangeT: number; webW: number; shape: CanadianColumnShape }
> = {
  W310x129: { depth: 318, width: 308, flangeT: 20.6, webW: 13.1, shape: "W" },
  W310x97: { depth: 308, width: 305, flangeT: 15.4, webW: 9.9, shape: "W" },
  W360x134: { depth: 356, width: 369, flangeT: 18.0, webW: 11.2, shape: "W" },
  WWF350x212: { depth: 350, width: 350, flangeT: 30.0, webW: 20.0, shape: "WWF" },
  WWF400x250: { depth: 400, width: 400, flangeT: 32.0, webW: 22.0, shape: "WWF" },
  HS200x200x13: { depth: 200, width: 200, flangeT: 13.0, webW: 13.0, shape: "HS_SQUARE" },
  HS254x152x9_5: { depth: 254, width: 152, flangeT: 9.5, webW: 9.5, shape: "HS_RECTANGULAR" },
};

export const CANADIAN_BASE_PLATE_PRESETS: Record<string, CanadianColumnBasePlateInput> = {
  "workbook-benchmark-cap": {
    supportType: "CONCRETE_CAP",
    columnShape: "W",
    columnDesignation: "W310x129",
    depthDMm: 318,
    flangeWidthBMm: 308,
    flangeThicknessTMm: 20.6,
    webThicknessWMm: 13.1,
    axialLoadCfKn: 3000,
    appliedMomentMfKnm: 200,
    plateWidthBMm: 400,
    plateLengthDMm: 400,
    steelGrade: "300W",
    userSpecifiedThicknessTpMm: 40,
    concreteStrengthFcMpa: 30,
    capWidthCbMm: 800,
    capLengthCdMm: 800,
    capThicknessMm: 600,
  },
  "workbook-benchmark-footing": {
    supportType: "FOOTING_OR_SLAB",
    columnShape: "WWF",
    columnDesignation: "WWF350x212",
    depthDMm: 350,
    flangeWidthBMm: 350,
    flangeThicknessTMm: 30.0,
    webThicknessWMm: 20.0,
    axialLoadCfKn: 3500,
    appliedMomentMfKnm: 175,
    plateWidthBMm: 450,
    plateLengthDMm: 450,
    steelGrade: "350W",
    userSpecifiedThicknessTpMm: 35,
    concreteStrengthFcMpa: 30,
    footingWidthFbMm: 2000,
    footingLengthFdMm: 2000,
    footingThicknessMm: 800,
    concreteCoverMm: 100,
    columnLocation: "INTERIOR",
  },
  "square-hss-cap": {
    supportType: "CONCRETE_CAP",
    columnShape: "HS_SQUARE",
    columnDesignation: "HS200x200x13",
    depthDMm: 200,
    flangeWidthBMm: 200,
    flangeThicknessTMm: 13.0,
    webThicknessWMm: 13.0,
    axialLoadCfKn: 1800,
    appliedMomentMfKnm: 80,
    plateWidthBMm: 350,
    plateLengthDMm: 350,
    steelGrade: "350W",
    concreteStrengthFcMpa: 35,
    capWidthCbMm: 700,
    capLengthCdMm: 700,
    capThicknessMm: 500,
  },
};
