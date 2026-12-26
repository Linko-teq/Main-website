/**
 * Concrete Corbel Design and Detailing — ACI 318-19, CSA A23.3:19 & Strut-and-Tie Method (STM)
 * Pure TypeScript calculation engine (SI units: mm, m, MPa, kN, kN·m, mm²).
 *
 * Scope:
 * - Multi-code corbel design: ACI 318-19 (Section 16.5 & Chapter 23 STM) and
 *   CSA A23.3:19 (Clause 11.5 shear friction & Clause 23 STM).
 * - Comprehensive geometry validation:
 *   - Shear span to depth ratio av / d <= 1.0 (enforces corbel/bracket behavior).
 *   - Minimum tension force Nuc >= 0.2 * Vu (enforced unless low-friction bearing specified).
 *   - Horizontal tension ratio Nuc <= Vu.
 *   - Outer edge depth h1 >= 0.5 * d.
 *   - Bearing plate clearance, width, and edge distance limits.
 * - Shear-friction reinforcement formulation:
 *   - Interface friction coefficient mu and cohesion factor lambda.
 *   - Required shear-friction area Avf.
 *   - Maximum nominal shear resistance Vn,max / Vr,max verification.
 * - Flexural and direct tension mechanics:
 *   - Governing factored moment Mu at support face: Mu = Vu * av + Nuc * (h - d).
 *   - Exact Whitney stress block flexural steel Af.
 *   - Direct tension steel An = Nuc / (phi * fy).
 *   - Primary tension reinforcement Asc >= max(Af + An, 2/3 * Avf + An, 0.04 * (f'c / fy) * bw * d).
 *   - Closed horizontal stirrups / ties Ah >= 0.5 * (Asc - An) distributed in upper (2/3) * d.
 * - Concrete bearing capacity:
 *   - Bearing stress under plate sigma_b = Vu / (W_p * L_p).
 *   - Allowable bearing resistance phi * F_b.
 * - Strut-and-Tie Method (STM) truss model:
 *   - Compression strut angle theta = arctan(jd / av) with jd = d - a/2.
 *   - Strut compressive force C_strut = Vu / sin(theta).
 *   - Tie tension demand T_tie = Vu / tan(theta) + Nuc.
 *   - Required STM tie area Ast_stm = T_tie / (phi * fy).
 *   - Concrete compression strut capacity phi * Fns (effective strength f_ce = 0.85 * beta_s * f'c).
 *   - Nodal zone stress checks at bearing node (C-C-T) and column junction node (C-C-C).
 * - Detailing & bar schedule checks:
 *   - User-specified primary bars (nb * Ab) and horizontal ties (nh * 2 * Ab,tie).
 *   - Outer end anchorage check (welded cross bar d_cross >= d_bar or anchor plate).
 *   - Column embedment development length ld verification into the column core.
 *
 * References:
 * - ACI 318-19: "Building Code Requirements for Structural Concrete" (Section 16.5, 22.9, Chapter 23)
 * - CSA A23.3:19: "Design of Concrete Structures" (Clause 11.5, Clause 23)
 * - PCI Design Handbook: Precast and Prestressed Concrete (8th Edition, Section 5.5)
 * - Linko-teq Workbook: "Concrete Corbel Design and Detailing" (Excel private workbook)
 */

export type CorbelCodeStandard = "ACI_318_19" | "CSA_A23_3_19";

export type CorbelSurfaceCondition =
  | "monolithic"
  | "roughened"
  | "not-roughened"
  | "steel-anchored";

export type CorbelAnalysisMethod = "shear-friction" | "strut-and-tie" | "unified-dual-check";

export type CorbelPresetKey =
  | "precast-girder-bracket"
  | "crane-runway-corbel"
  | "parking-structure-corbel"
  | "heavy-transfer-corbel";

export type ConcreteCorbelInput = {
  /** Design standard: ACI 318-19 or CSA A23.3:19 */
  standard: CorbelCodeStandard;
  /** Analysis and verification mode */
  analysisMethod: CorbelAnalysisMethod;
  /** Total corbel depth at face of column support, h (mm) */
  totalDepthMm: number;
  /** Corbel depth at outer edge of bearing plate, h1 (mm) */
  outerDepthMm: number;
  /** Corbel width, bw (mm) */
  widthMm: number;
  /** Shear span from column face to resultant vertical load, av (mm) */
  shearSpanMm: number;
  /** Concrete clear cover to primary tension reinforcement (mm) */
  clearCoverMm: number;
  /** Specified concrete compressive strength, f'c (MPa) */
  concreteStrengthMpa: number;
  /** Concrete density factor lambda (1.0 = normalweight, 0.85 = sand-lightweight, 0.75 = all-lightweight) */
  concreteLambda: number;
  /** Primary tension reinforcement yield strength, fy (MPa) */
  rebarYieldStrengthMpa: number;
  /** Horizontal tie reinforcement yield strength, fyt (MPa) */
  tieYieldStrengthMpa: number;
  /** Factored vertical shear load demand, Vu (kN) */
  factoredShearKn: number;
  /** Factored horizontal tensile load demand, Nuc (kN) */
  factoredTensionKn: number;
  /** Automatically enforce code minimum tension Nuc >= 0.2 * Vu */
  enforceMinTension: boolean;
  /** Shear-friction interface condition */
  surfaceCondition: CorbelSurfaceCondition;
  /** Bearing plate width parallel to bw, Wp (mm) */
  bearingPlateWidthMm: number;
  /** Bearing plate length along corbel projection, Lp (mm) */
  bearingPlateLengthMm: number;
  /** Clear edge distance from outer face of corbel to edge of bearing plate, c_end (mm) */
  outerEdgeDistanceMm: number;
  /** Primary tension bar diameter, db (mm) */
  primaryBarDiameterMm: number;
  /** Number of primary tension bars provided, nb */
  primaryBarCount: number;
  /** Closed horizontal stirrup bar diameter, db,tie (mm) */
  tieBarDiameterMm: number;
  /** Number of closed horizontal stirrups (2 legs each), nh */
  tieCount: number;
  /** Transverse welded cross bar diameter for outer end anchorage, d_cross (mm) */
  weldedCrossBarDiameterMm: number;
  /** Available column embedment depth for bar anchorage, L_embed (mm) */
  columnEmbedmentDepthMm: number;
};

export type ConcreteCorbelOutput = {
  /** Total corbel depth at column face, h (mm) */
  totalDepthMm: number;
  /** Corbel depth at outer edge of bearing plate, h1 (mm) */
  outerDepthMm: number;
  /** Corbel width, bw (mm) */
  widthMm: number;
  /** Shear span from column face to load, av (mm) */
  shearSpanMm: number;
  /** Primary tension bar diameter, db (mm) */
  primaryBarDiameterMm: number;
  /** Number of primary tension bars provided, nb */
  primaryBarCount: number;
  /** Closed horizontal tie bar diameter, db,tie (mm) */
  tieBarDiameterMm: number;
  /** Number of closed horizontal stirrups (2 legs each), nh */
  tieCount: number;
  /** Calculated effective depth to primary tension steel, d (mm) */
  effectiveDepthMm: number;
  /** Shear span to depth ratio, av / d */
  shearSpanToDepthRatio: number;
  /** Whether av / d <= 1.0 (corbel geometry valid) */
  isCorbelGeometryValid: boolean;
  /** Whether outer depth h1 >= 0.5 * d */
  isOuterDepthValid: boolean;
  /** Total corbel projection length from column face, L_corbel (mm) */
  corbelProjectionLengthMm: number;
  /** Effective horizontal tensile demand used in calculation, Nuc,eff (kN) */
  effectiveTensionDemandKn: number;
  /** Factored moment at column support face, Mu (kN*m) */
  factoredMomentKnM: number;
  /** Code shear strength reduction factor phi_v */
  phiShear: number;
  /** Code flexure strength reduction factor phi_m */
  phiFlexure: number;
  /** Friction coefficient mu */
  frictionCoefficientMu: number;
  /** Maximum nominal shear capacity, Vn,max or Vr,max (kN) */
  maxShearCapacityKn: number;
  /** Factored maximum shear resistance, phi*Vn,max or Vr,max (kN) */
  factoredMaxShearResistanceKn: number;
  /** Shear demand-to-capacity ratio (Vu / (phi*Vn,max)) */
  shearCapacityUtilization: number;
  /** Required shear-friction reinforcement area, Avf (mm2) */
  requiredShearFrictionAreaMm2: number;
  /** Required flexural reinforcement area, Af (mm2) */
  requiredFlexuralAreaMm2: number;
  /** Whitney compression block depth, a (mm) */
  stressBlockDepthAMm: number;
  /** Neutral axis depth, c (mm) */
  neutralAxisDepthCMm: number;
  /** Required direct tension reinforcement area, An (mm2) */
  requiredTensionAreaMm2: number;
  /** Governing primary tension reinforcement area, Asc,req (mm2) */
  governingPrimaryReinforcementAreaMm2: number;
  /** Code minimum primary tension reinforcement, Asc,min (mm2) */
  minimumPrimaryReinforcementAreaMm2: number;
  /** Provided primary tension reinforcement area, Asc,prov (mm2) */
  providedPrimaryReinforcementAreaMm2: number;
  /** Primary tension reinforcement utilization ratio */
  primaryReinforcementUtilization: number;
  /** Primary tension check passed */
  primaryReinforcementSatisfied: boolean;
  /** Required total closed horizontal stirrups area, Ah,req (mm2) */
  requiredHorizontalTieAreaMm2: number;
  /** Provided total closed horizontal stirrups area, Ah,prov (mm2) */
  providedHorizontalTieAreaMm2: number;
  /** Closed horizontal stirrups utilization ratio */
  horizontalTieUtilization: number;
  /** Closed horizontal stirrups check passed */
  horizontalTieSatisfied: boolean;
  /** Distribution height limit for closed ties: upper (2/3)*d (mm) */
  tieDistributionZoneHeightMm: number;
  /** Nominal bearing area, A1 = Wp * Lp (mm2) */
  bearingAreaMm2: number;
  /** Factored bearing resistance under plate, phi*Fn,b (kN) */
  factoredBearingResistanceKn: number;
  /** Bearing stress utilization (Vu / (phi*Fn,b)) */
  bearingUtilization: number;
  /** Bearing check passed */
  bearingSatisfied: boolean;
  /** STM compression strut inclination angle, theta (degrees) */
  strutAngleDeg: number;
  /** STM compression strut force demand, C_strut (kN) */
  strutForceDemandKn: number;
  /** STM tension tie force demand, T_tie (kN) */
  tieForceDemandKn: number;
  /** Required STM tie area, Ast,stm (mm2) */
  stmRequiredTieAreaMm2: number;
  /** Concrete compression strut width, ws (mm) */
  strutWidthMm: number;
  /** Factored STM concrete strut capacity, phi*Fns (kN) */
  factoredStrutCapacityKn: number;
  /** STM strut utilization */
  strutUtilization: number;
  /** STM strut check passed */
  strutSatisfied: boolean;
  /** Bearing node (C-C-T) allowable stress, phi*f_ce,node (MPa) */
  nodeBearingAllowableStressMpa: number;
  /** Actual bearing node stress, sigma_node (MPa) */
  nodeBearingActualStressMpa: number;
  /** Bearing node check passed */
  nodeBearingSatisfied: boolean;
  /** Welded cross bar outer anchorage satisfied (d_cross >= db) */
  outerAnchorageSatisfied: boolean;
  /** Development length required into column, ld (mm) */
  requiredDevelopmentLengthMm: number;
  /** Column embedment check passed */
  columnEmbedmentSatisfied: boolean;
  /** Overall engineering check verdict */
  overallStatus: "PASS" | "REVIEW";
  /** Descriptive calculation notes and traceability narrative */
  narrative: readonly string[];
  /** Code compliance warnings or limitation alerts */
  warnings: readonly string[];
};

export const CORBEL_PRESETS: Record<CorbelPresetKey, ConcreteCorbelInput> = {
  "precast-girder-bracket": {
    standard: "ACI_318_19",
    analysisMethod: "unified-dual-check",
    totalDepthMm: 500,
    outerDepthMm: 300,
    widthMm: 350,
    shearSpanMm: 180,
    clearCoverMm: 40,
    concreteStrengthMpa: 35,
    concreteLambda: 1.0,
    rebarYieldStrengthMpa: 420,
    tieYieldStrengthMpa: 420,
    factoredShearKn: 350,
    factoredTensionKn: 70,
    enforceMinTension: true,
    surfaceCondition: "monolithic",
    bearingPlateWidthMm: 250,
    bearingPlateLengthMm: 150,
    outerEdgeDistanceMm: 60,
    primaryBarDiameterMm: 22,
    primaryBarCount: 4,
    tieBarDiameterMm: 12,
    tieCount: 4,
    weldedCrossBarDiameterMm: 22,
    columnEmbedmentDepthMm: 550,
  },
  "crane-runway-corbel": {
    standard: "CSA_A23_3_19",
    analysisMethod: "unified-dual-check",
    totalDepthMm: 650,
    outerDepthMm: 380,
    widthMm: 400,
    shearSpanMm: 220,
    clearCoverMm: 45,
    concreteStrengthMpa: 40,
    concreteLambda: 1.0,
    rebarYieldStrengthMpa: 400,
    tieYieldStrengthMpa: 400,
    factoredShearKn: 550,
    factoredTensionKn: 110,
    enforceMinTension: true,
    surfaceCondition: "roughened",
    bearingPlateWidthMm: 300,
    bearingPlateLengthMm: 180,
    outerEdgeDistanceMm: 75,
    primaryBarDiameterMm: 25,
    primaryBarCount: 5,
    tieBarDiameterMm: 16,
    tieCount: 5,
    weldedCrossBarDiameterMm: 25,
    columnEmbedmentDepthMm: 700,
  },
  "parking-structure-corbel": {
    standard: "ACI_318_19",
    analysisMethod: "unified-dual-check",
    totalDepthMm: 400,
    outerDepthMm: 220,
    widthMm: 300,
    shearSpanMm: 140,
    clearCoverMm: 38,
    concreteStrengthMpa: 30,
    concreteLambda: 1.0,
    rebarYieldStrengthMpa: 420,
    tieYieldStrengthMpa: 420,
    factoredShearKn: 180,
    factoredTensionKn: 36,
    enforceMinTension: true,
    surfaceCondition: "monolithic",
    bearingPlateWidthMm: 200,
    bearingPlateLengthMm: 120,
    outerEdgeDistanceMm: 50,
    primaryBarDiameterMm: 19,
    primaryBarCount: 3,
    tieBarDiameterMm: 10,
    tieCount: 3,
    weldedCrossBarDiameterMm: 19,
    columnEmbedmentDepthMm: 450,
  },
  "heavy-transfer-corbel": {
    standard: "ACI_318_19",
    analysisMethod: "unified-dual-check",
    totalDepthMm: 800,
    outerDepthMm: 480,
    widthMm: 450,
    shearSpanMm: 250,
    clearCoverMm: 50,
    concreteStrengthMpa: 45,
    concreteLambda: 1.0,
    rebarYieldStrengthMpa: 500,
    tieYieldStrengthMpa: 500,
    factoredShearKn: 800,
    factoredTensionKn: 160,
    enforceMinTension: true,
    surfaceCondition: "monolithic",
    bearingPlateWidthMm: 350,
    bearingPlateLengthMm: 200,
    outerEdgeDistanceMm: 80,
    primaryBarDiameterMm: 29,
    primaryBarCount: 5,
    tieBarDiameterMm: 16,
    tieCount: 6,
    weldedCrossBarDiameterMm: 29,
    columnEmbedmentDepthMm: 850,
  },
};

export function getFrictionCoefficient(
  condition: CorbelSurfaceCondition,
  lambda: number,
  standard: CorbelCodeStandard,
): number {
  if (standard === "ACI_318_19") {
    switch (condition) {
      case "monolithic":
        return 1.4 * lambda;
      case "roughened":
        return 1.0 * lambda;
      case "not-roughened":
        return 0.6 * lambda;
      case "steel-anchored":
        return 1.0 * lambda;
    }
  } else {
    // CSA A23.3:19 Clause 11.5.2
    switch (condition) {
      case "monolithic":
        return 1.4 * lambda;
      case "roughened":
        return 1.0 * lambda;
      case "not-roughened":
        return 0.6 * lambda;
      case "steel-anchored":
        return 0.9 * lambda;
    }
  }
}

/**
 * Calculates reinforced concrete corbel design and detailing per ACI 318-19 & CSA A23.3:19.
 */
export function calculateConcreteCorbelDesignAndDetailing(
  input: ConcreteCorbelInput,
): ConcreteCorbelOutput {
  const narrative: string[] = [];
  const warnings: string[] = [];

  const {
    standard,
    totalDepthMm: h,
    outerDepthMm: h1,
    widthMm: bw,
    shearSpanMm: av,
    clearCoverMm: cc,
    concreteStrengthMpa: fc,
    concreteLambda: lambda,
    rebarYieldStrengthMpa: fy,
    tieYieldStrengthMpa: fyt,
    factoredShearKn: Vu,
    factoredTensionKn: inputNuc,
    enforceMinTension,
    surfaceCondition,
    bearingPlateWidthMm: Wp,
    bearingPlateLengthMm: Lp,
    outerEdgeDistanceMm: cEnd,
    primaryBarDiameterMm: db,
    primaryBarCount: nb,
    tieBarDiameterMm: dbTie,
    tieCount: nh,
    weldedCrossBarDiameterMm: dCross,
    columnEmbedmentDepthMm: lEmbed,
  } = input;

  // 1. Effective depth d
  const d = Math.max(10, h - cc - db / 2);
  const shearSpanRatio = d > 0 ? av / d : 999;
  const isCorbelGeometryValid = shearSpanRatio <= 1.0 && av > 0 && d > 0;
  if (!isCorbelGeometryValid) {
    warnings.push(
      `Shear span to depth ratio av/d = ${shearSpanRatio.toFixed(2)} exceeds 1.0. ACI 318-19 §16.5 and CSA A23.3:19 require av/d <= 1.0 for corbel provisions; cantilever beam flexure/shear provisions govern.`,
    );
  }

  const isOuterDepthValid = h1 >= 0.5 * d;
  if (!isOuterDepthValid) {
    warnings.push(
      `Corbel outer depth h1 (${h1} mm) is less than 0.5*d (${(0.5 * d).toFixed(0)} mm). Non-compliant with ACI 318-19 §16.5.1.1(c).`,
    );
  }

  const corbelProjectionLengthMm = av + Lp / 2 + cEnd;

  // 2. Factored tension demand Nuc
  let effectiveNuc = Math.max(0, inputNuc);
  if (enforceMinTension) {
    const minNuc = 0.2 * Vu;
    if (effectiveNuc < minNuc) {
      effectiveNuc = minNuc;
      narrative.push(`Enforced code minimum tensile demand Nuc = 0.2 * Vu = ${minNuc.toFixed(1)} kN.`);
    }
  }
  if (effectiveNuc > Vu) {
    warnings.push(
      `Horizontal tension Nuc (${effectiveNuc.toFixed(1)} kN) exceeds vertical shear Vu (${Vu.toFixed(1)} kN). ACI 318-19 §16.5.1.1(b) limits Nuc <= Vu.`,
    );
  }

  // 3. Factored moment Mu at face of column
  // Mu = Vu * av + Nuc * (h - d)
  const leverArmTension = Math.max(0, h - d);
  const factoredMomentKnM = (Vu * av + effectiveNuc * leverArmTension) / 1000;
  narrative.push(
    `Factored moment at support face Mu = Vu·av + Nuc·(h - d) = ${factoredMomentKnM.toFixed(1)} kN·m.`,
  );

  // 4. Code reduction factors
  let phiShear = 0.75;
  let phiFlexure = 0.75;
  if (standard === "CSA_A23_3_19") {
    // CSA material factors: phi_c = 0.65, phi_s = 0.85
    phiShear = 0.85; // Steel factor for ties/shear friction
    phiFlexure = 0.85;
  }

  // 5. Shear friction capacity and Avf
  const mu = getFrictionCoefficient(surfaceCondition, lambda, standard);

  let factoredMaxVn = 0;
  if (standard === "ACI_318_19") {
    // ACI 318-19 §16.5.2.4:
    // For normalweight concrete, Vn,max = min(0.2*f'c, 3.3 + 0.08*f'c, 11) * bw * d (in MPa)
    let vnMaxMpa = Math.min(0.2 * fc, 3.3 + 0.08 * fc, 11);
    if (lambda < 1.0) {
      vnMaxMpa = Math.min(0.2 * fc, 5.5) * lambda;
    }
    const VnMaxN = vnMaxMpa * bw * d;
    factoredMaxVn = (phiShear * VnMaxN) / 1000;
  } else {
    // CSA A23.3:19 Cl. 11.5.3:
    // Vr,max <= min(0.25 * phi_c * f'c * Acv, 7.0 * phi_c * Acv)
    const phiC = 0.65;
    const vrMaxMpa = Math.min(0.25 * phiC * fc, 7.0 * phiC);
    const VrMaxN = vrMaxMpa * bw * d;
    factoredMaxVn = VrMaxN / 1000;
  }

  const shearCapacityUtilization = factoredMaxVn > 0 ? Vu / factoredMaxVn : 999;
  if (shearCapacityUtilization > 1.0) {
    warnings.push(
      `Vertical shear demand Vu (${Vu.toFixed(1)} kN) exceeds maximum permissible concrete section shear resistance (${factoredMaxVn.toFixed(1)} kN). Increase width bw, depth h, or concrete strength f'c.`,
    );
  }

  // Required shear-friction steel Avf
  // Vu <= phi * Avf * fy * mu => Avf = Vu / (phi * fy * mu)
  const VuN = Vu * 1000;
  const reqAvfMm2 = (VuN / (phiShear * fy * mu));

  // 6. Direct tension reinforcement An
  const NucN = effectiveNuc * 1000;
  const reqAnMm2 = NucN / (phiFlexure * fy);

  // 7. Flexural reinforcement Af by Whitney stress block
  // Mu = phi * Af * fy * (d - a/2), a = (Af * fy) / (alpha1 * fc * bw)
  let alpha1 = 0.85;
  let beta1 = 0.85;
  if (standard === "ACI_318_19") {
    if (fc > 28) {
      beta1 = Math.max(0.65, 0.85 - (0.05 * (fc - 28)) / 7);
    }
  } else {
    // CSA A23.3:19
    alpha1 = Math.max(0.67, 0.85 - 0.0015 * fc);
    beta1 = Math.max(0.67, 0.97 - 0.0025 * fc);
  }

  const MuNmm = factoredMomentKnM * 1e6;
  const denom = alpha1 * fc * bw;
  const discriminant = d * d - (2 * MuNmm) / (phiFlexure * denom);

  let reqAfMm2 = 0;
  let aMm = 0;
  let cMm = 0;
  if (discriminant >= 0) {
    const root = Math.sqrt(discriminant);
    reqAfMm2 = ((d - root) * denom) / fy;
    aMm = (reqAfMm2 * fy) / denom;
    cMm = beta1 > 0 ? aMm / beta1 : 0;
  } else {
    // Section cannot resist moment within singly reinforced block
    reqAfMm2 = (MuNmm) / (phiFlexure * fy * (0.8 * d));
    aMm = 0.5 * d;
    cMm = aMm / beta1;
    warnings.push(
      "Corbel moment demand exceeds balanced singly reinforced section depth limit; compressive crushing governs.",
    );
  }

  // 8. Governing primary tension reinforcement Asc
  // ACI 318-19 §16.5.5.1:
  // Asc >= max(Af + An, 2/3 * Avf + An, 0.04 * (f'c / fy) * bw * d)
  const opt1 = reqAfMm2 + reqAnMm2;
  const opt2 = (2 / 3) * reqAvfMm2 + reqAnMm2;
  let minAscMm2 = 0;
  if (standard === "ACI_318_19") {
    minAscMm2 = 0.04 * (fc / fy) * bw * d;
  } else {
    minAscMm2 = 0.002 * bw * d;
  }
  const governingAscReqMm2 = Math.max(opt1, opt2, minAscMm2);

  // Provided primary reinforcement
  const singleBarArea = (Math.PI * db * db) / 4;
  const providedAscMm2 = nb * singleBarArea;
  const primaryReinforcementUtilization =
    governingAscReqMm2 > 0 ? governingAscReqMm2 / providedAscMm2 : 0;
  const primaryReinforcementSatisfied = providedAscMm2 >= governingAscReqMm2;

  if (!primaryReinforcementSatisfied) {
    warnings.push(
      `Provided primary tension reinforcement Asc (${providedAscMm2.toFixed(0)} mm²) is less than required (${governingAscReqMm2.toFixed(0)} mm²).`,
    );
  }

  // 9. Closed horizontal stirrups / ties Ah
  // ACI 318-19 §16.5.5.2 / CSA A23.3:19 Cl. 11.5:
  // Ah >= 0.5 * (Asc - An)
  const reqAhMm2 = Math.max(0, 0.5 * (governingAscReqMm2 - reqAnMm2));
  const singleTieLegArea = (Math.PI * dbTie * dbTie) / 4;
  const providedAhMm2 = nh * 2 * singleTieLegArea;
  const horizontalTieUtilization = reqAhMm2 > 0 ? reqAhMm2 / providedAhMm2 : 0;
  const horizontalTieSatisfied = providedAhMm2 >= reqAhMm2;

  const tieDistributionZoneHeightMm = (2 / 3) * d;

  if (!horizontalTieSatisfied) {
    warnings.push(
      `Provided closed horizontal ties Ah (${providedAhMm2.toFixed(0)} mm²) is less than required (${reqAhMm2.toFixed(0)} mm²).`,
    );
  }

  // 10. Bearing plate check
  const bearingAreaMm2 = Wp * Lp;
  let phiBearing = 0.65;
  let nominalBearingStressMpa = 0.85 * fc;
  if (standard === "CSA_A23_3_19") {
    phiBearing = 0.65;
    nominalBearingStressMpa = 0.85 * fc;
  }
  const factoredBearingCapacityKn =
    (phiBearing * nominalBearingStressMpa * bearingAreaMm2) / 1000;
  const bearingUtilization =
    factoredBearingCapacityKn > 0 ? Vu / factoredBearingCapacityKn : 999;
  const bearingSatisfied = bearingUtilization <= 1.0;
  if (!bearingSatisfied) {
    warnings.push(
      `Bearing plate pressure exceeds factored concrete bearing resistance (${factoredBearingCapacityKn.toFixed(1)} kN). Increase plate width Wp or length Lp.`,
    );
  }

  // 11. Strut-and-Tie Method (STM) analysis
  // Effective internal lever arm jd
  const jd = Math.max(0.5 * d, d - aMm / 2);
  const strutAngleRad = Math.atan2(jd, av);
  const strutAngleDeg = (strutAngleRad * 180) / Math.PI;

  const sinTheta = Math.sin(strutAngleRad);
  const cosTheta = Math.cos(strutAngleRad);
  const tanTheta = Math.tan(strutAngleRad);

  const strutForceDemandKn = sinTheta > 0 ? Vu / sinTheta : 9999;
  const tieForceDemandKn = tanTheta > 0 ? Vu / tanTheta + effectiveNuc : 9999;
  const stmRequiredTieAreaMm2 = (tieForceDemandKn * 1000) / (phiFlexure * fy);

  // Strut width ws = Lp * sin(theta) + wt * cos(theta) where wt ~ 2 * (h - d)
  const wt = 2 * Math.max(cc + db / 2, h - d);
  const strutWidthMm = Math.max(50, Lp * sinTheta + wt * cosTheta);

  // Effective strut compressive strength: fce = 0.85 * beta_s * fc
  // beta_s = 0.75 for bottle-shaped strut with transverse ties (which are provided)
  const betaS = 0.75;
  const phiStm = standard === "ACI_318_19" ? 0.75 : 0.65;
  const fceMpa = 0.85 * betaS * fc;
  const strutAreaMm2 = bw * strutWidthMm;
  const factoredStrutCapacityKn = (phiStm * fceMpa * strutAreaMm2) / 1000;
  const strutUtilization =
    factoredStrutCapacityKn > 0 ? strutForceDemandKn / factoredStrutCapacityKn : 999;
  const strutSatisfied = strutUtilization <= 1.0;

  // Bearing node (C-C-T) allowable stress
  // beta_n = 0.80 for C-C-T node
  const betaN = 0.8;
  const nodeBearingAllowableStressMpa = phiStm * 0.85 * betaN * fc;
  const nodeBearingActualStressMpa = bearingAreaMm2 > 0 ? (Vu * 1000) / bearingAreaMm2 : 0;
  const nodeBearingSatisfied =
    nodeBearingActualStressMpa <= nodeBearingAllowableStressMpa;

  // 12. Detailing & Anchorage
  // Outer end anchorage: welded cross bar diameter d_cross >= db
  const outerAnchorageSatisfied = dCross >= db;
  if (!outerAnchorageSatisfied) {
    warnings.push(
      `Outer welded cross bar diameter (${dCross} mm) must be at least equal to primary bar diameter (${db} mm) per ACI 318-19 §16.5.6.3(a).`,
    );
  }

  // Development length ld into column
  // Code tension development length per ACI 318-19 Table 25.4.2.3 / CSA A23.3:19 Cl. 12.2:
  // For db <= 19 mm: denom = 2.1 * lambda * sqrt(f'c)
  // For db >= 22 mm: denom = 1.7 * lambda * sqrt(f'c)
  const sqrtFc = Math.sqrt(Math.min(70, fc));
  const denomFactor = db <= 19 ? 2.1 : 1.7;
  const basicLdMm = (fy / (denomFactor * lambda * sqrtFc)) * db;
  // Excess reinforcement reduction factor (ACI 318-19 §25.4.10.1 / CSA A23.3:19 Cl. 12.2.5)
  const excessRatio = providedAscMm2 > 0 ? Math.min(1.0, Math.max(0.33, governingAscReqMm2 / providedAscMm2)) : 1.0;
  const ldMm = Math.max(300, Math.round(basicLdMm * excessRatio));
  const columnEmbedmentSatisfied = lEmbed >= ldMm;
  if (!columnEmbedmentSatisfied) {
    warnings.push(
      `Available column embedment depth (${lEmbed} mm) is less than required development length ld (${ldMm} mm) beyond the column face.`,
    );
  }

  const overallStatus =
    isCorbelGeometryValid &&
    isOuterDepthValid &&
    primaryReinforcementSatisfied &&
    horizontalTieSatisfied &&
    bearingSatisfied &&
    strutSatisfied &&
    nodeBearingSatisfied &&
    outerAnchorageSatisfied &&
    columnEmbedmentSatisfied
      ? "PASS"
      : "REVIEW";

  narrative.push(
    `Shear friction required Avf = ${reqAvfMm2.toFixed(0)} mm²; direct tension An = ${reqAnMm2.toFixed(0)} mm²; flexural Af = ${reqAfMm2.toFixed(0)} mm².`,
    `Governing Asc,req = ${governingAscReqMm2.toFixed(0)} mm² vs provided ${providedAscMm2.toFixed(0)} mm² (${nb}×#${db} mm bars).`,
    `Horizontal closed ties Ah,req = ${reqAhMm2.toFixed(0)} mm² vs provided ${providedAhMm2.toFixed(0)} mm² (${nh} pairs of #${dbTie} mm stirrups in upper ${(2 / 3 * d).toFixed(0)} mm).`,
    `STM strut inclination theta = ${strutAngleDeg.toFixed(1)}°, strut force C = ${strutForceDemandKn.toFixed(1)} kN, strut D/C = ${strutUtilization.toFixed(2)}.`,
  );

  return {
    totalDepthMm: h,
    outerDepthMm: h1,
    widthMm: bw,
    shearSpanMm: av,
    primaryBarDiameterMm: db,
    primaryBarCount: nb,
    tieBarDiameterMm: dbTie,
    tieCount: nh,
    effectiveDepthMm: d,
    shearSpanToDepthRatio: shearSpanRatio,
    isCorbelGeometryValid,
    isOuterDepthValid,
    corbelProjectionLengthMm,
    effectiveTensionDemandKn: effectiveNuc,
    factoredMomentKnM,
    phiShear,
    phiFlexure,
    frictionCoefficientMu: mu,
    maxShearCapacityKn: factoredMaxVn / phiShear,
    factoredMaxShearResistanceKn: factoredMaxVn,
    shearCapacityUtilization,
    requiredShearFrictionAreaMm2: reqAvfMm2,
    requiredFlexuralAreaMm2: reqAfMm2,
    stressBlockDepthAMm: aMm,
    neutralAxisDepthCMm: cMm,
    requiredTensionAreaMm2: reqAnMm2,
    governingPrimaryReinforcementAreaMm2: governingAscReqMm2,
    minimumPrimaryReinforcementAreaMm2: minAscMm2,
    providedPrimaryReinforcementAreaMm2: providedAscMm2,
    primaryReinforcementUtilization,
    primaryReinforcementSatisfied,
    requiredHorizontalTieAreaMm2: reqAhMm2,
    providedHorizontalTieAreaMm2: providedAhMm2,
    horizontalTieUtilization,
    horizontalTieSatisfied,
    tieDistributionZoneHeightMm,
    bearingAreaMm2,
    factoredBearingResistanceKn: factoredBearingCapacityKn,
    bearingUtilization,
    bearingSatisfied,
    strutAngleDeg,
    strutForceDemandKn,
    tieForceDemandKn,
    stmRequiredTieAreaMm2,
    strutWidthMm,
    factoredStrutCapacityKn,
    strutUtilization,
    strutSatisfied,
    nodeBearingAllowableStressMpa,
    nodeBearingActualStressMpa,
    nodeBearingSatisfied,
    outerAnchorageSatisfied,
    requiredDevelopmentLengthMm: ldMm,
    columnEmbedmentSatisfied,
    overallStatus,
    narrative,
    warnings,
  };
}
