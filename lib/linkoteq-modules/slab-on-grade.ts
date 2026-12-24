/**
 * Slab-on-Grade Analysis — ACI 360R-10 / PCA Westergaard / Hetenyi Foundation Mechanics
 * Pure TypeScript calculation engine (SI units: mm, m, kN, kN/m, kPa, MPa, N/mm, mm²/m).
 *
 * Scope:
 * - Industrial concrete floor slabs-on-ground supported by elastic subgrade.
 * - Westergaard stress formulations for concentrated wheel loads: Interior, Edge (free or doweled), Corner.
 * - Heavy warehouse rack post loads with two-way punching shear and base plate footprint.
 * - Continuous aisle storage uniform loading and critical aisle width moment analysis.
 * - Linear partition / wall load flexural tension on elastic foundation.
 * - Subgrade deflection and maximum soil bearing contact pressure.
 * - Subgrade drag theory (ACI 360R-10 §6.5) for shrinkage and temperature reinforcement area.
 * - Contraction sawcut joint spacing and minimum sawcut depth recommendations.
 *
 * References:
 * - ACI 360R-10: "Guide to Design of Slabs-on-Ground"
 * - Portland Cement Association (PCA): "Concrete Floors on Ground" (EB075)
 * - Westergaard, H.M.: "Stresses in Concrete Pavements Computed by Theoretical Analysis"
 * - Hetenyi, M.: "Beams on Elastic Foundation"
 * - Linko-teq/Linkoteq_Excels: "Slab-on-Grade Analysis (Archive 1)" / GRDSLAB
 */

export type SlabOnGradePreset = "heavy-industrial" | "light-commercial" | "logistics-terminal";

export type RebarSize = "10M" | "15M" | "20M" | "#3" | "#4" | "#5" | "WWF-6x6-W2.9";

export const REBAR_AREAS: Record<RebarSize, number> = {
  "10M": 100,
  "15M": 200,
  "20M": 300,
  "#3": 71,
  "#4": 129,
  "#5": 200,
  "WWF-6x6-W2.9": 61, // mm²/m for 6x6 W2.9/W2.9 welded wire mesh
};

export type SlabOnGradeInput = {
  /** Slab thickness, h (mm). Range: 100 to 500 mm. */
  slabThickness: number;
  /** Concrete compressive strength, f'c (MPa). Range: 20 to 60 MPa. */
  fc: number;
  /** Modulus of subgrade reaction, k (MPa/m). 1 pci ≈ 0.2714 MPa/m. Range: 10 to 300 MPa/m. */
  subgradeModulus_k: number;
  /** Poisson's ratio of concrete, nu. Default 0.15. Range: 0.10 to 0.25. */
  poissonRatio?: number;
  /** Reinforced concrete unit weight, gamma_c (kN/m³). Default 24.0 kN/m³. */
  concreteDensity?: number;

  /** Factor of safety for dynamic wheel / forklift loads. Default 1.70. */
  safetyFactorWheel?: number;
  /** Factor of safety for stationary rack posts. Default 1.50. */
  safetyFactorPost?: number;
  /** Factor of safety for uniform aisle loads. Default 1.50. */
  safetyFactorUniform?: number;

  // --- Wheel Load Parameters ---
  /** Concentrated wheel load, P_wheel (kN). 0 to 250 kN. */
  wheelLoad: number;
  /** Wheel contact footprint width, b_w (mm). E.g. tire width 150-350 mm. */
  wheelContactWidth: number;
  /** Wheel contact footprint length, L_w (mm). E.g. contact length 150-400 mm. */
  wheelContactLength: number;
  /** Joint load transfer efficiency across doweled/keyed joint, eta (0.0 = free edge, 0.25 = PCA standard doweled joint). */
  jointLoadTransfer?: number;

  // --- Rack Post Load Parameters ---
  /** Concentrated post load from warehouse pallet racks, P_post (kN). 0 to 300 kN. */
  postLoad: number;
  /** Post base plate width, B_p (mm). E.g. 100 to 300 mm. */
  basePlateWidth: number;
  /** Post base plate length, L_p (mm). E.g. 100 to 300 mm. */
  basePlateLength: number;

  // --- Uniform Aisle Storage Loading ---
  /** Uniform surface load in storage bays, q_uniform (kPa). 0 to 100 kPa. */
  uniformLoad: number;
  /** Width of clear aisle between loaded storage bays, W_aisle (mm). E.g. 1500 to 4500 mm. */
  aisleWidth: number;

  // --- Linear Wall / Partition Loading ---
  /** Linear wall load on slab, P_wall (kN/m). 0 to 100 kN/m. */
  wallLineLoad: number;

  // --- Subgrade Soil Bearing & Joints ---
  /** Allowable subgrade soil bearing pressure, q_allowable (kPa). Default 150 kPa. */
  allowableSoilBearing?: number;
  /** Distance between contraction/sawcut joints, L_joint (m). E.g. 3.0 to 7.0 m. */
  jointSpacing: number;
  /** Subgrade friction coefficient, mu (1.5 for granular subbase, 1.0 with slip sheet / vapor retarder). Default 1.5. */
  subgradeFrictionCoeff?: number;
  /** Steel rebar yield strength, f_y (MPa). Default 400 MPa. */
  rebarYieldStrength?: number;
  /** Selected crack-control rebar designation. */
  rebarSize?: RebarSize;
  /** Rebar center-to-center spacing, s (mm). E.g. 200 to 450 mm. */
  rebarSpacing?: number;
};

export type LimitStateCheck = {
  name: string;
  demand: number;
  capacity: number;
  unit: string;
  utilizationRatio: number;
  status: "PASS" | "REVIEW" | "FAIL";
  note: string;
};

export type SlabOnGradeOutput = {
  // --- Section & Material Properties ---
  Ec: number; // MPa
  fr: number; // MPa
  rigidity_D: number; // N*mm
  radiusRelativeStiffness_ell: number; // mm
  foundationModulus_lambda: number; // 1/mm

  // --- Allowable Stresses ---
  allowableStressWheel: number; // MPa
  allowableStressPost: number; // MPa
  allowableStressUniform: number; // MPa

  // --- Wheel Load Checks ---
  wheelContactRadius_a: number; // mm
  wheelWestergaardRadius_b0: number; // mm
  wheelStressInterior: number; // MPa
  wheelStressEdgeFree: number; // MPa
  wheelStressEdgeDoweled: number; // MPa
  wheelStressCorner: number; // MPa
  wheelAllowableInteriorLoad: number; // kN
  wheelMaxSubgradeDeflection: number; // mm
  wheelSubgradeSoilPressure: number; // kPa

  // --- Post Load & Punching Shear Checks ---
  postContactRadius_a: number; // mm
  postWestergaardRadius_b0: number; // mm
  postStressInterior: number; // MPa
  postPunchingPerimeter_b0: number; // mm
  postPunchingShearStress: number; // MPa
  postPunchingShearCapacity: number; // MPa

  // --- Uniform Aisle & Wall Load Checks ---
  criticalAisleWidth: number; // mm
  aisleMoment: number; // kN*m/m
  aisleFlexuralStress: number; // MPa
  wallMoment: number; // kN*m/m
  wallFlexuralStress: number; // MPa

  // --- Reinforcement & Joint Detailing ---
  requiredRebarArea_As: number; // mm²/m
  providedRebarArea_As: number; // mm²/m
  maxRecommendedJointSpacing: number; // m
  recommendedSawcutDepth: number; // mm

  // --- Governing Checks & Verification ---
  checks: LimitStateCheck[];
  maxUtilizationRatio: number;
  overallStatus: "PASS" | "REVIEW" | "FAIL";
  warnings: string[];
};

export const SLAB_ON_GRADE_PRESETS: Record<SlabOnGradePreset, SlabOnGradeInput> = {
  "heavy-industrial": {
    slabThickness: 220,
    fc: 32,
    subgradeModulus_k: 45, // ~165 pci
    poissonRatio: 0.15,
    concreteDensity: 24.0,
    safetyFactorWheel: 1.7,
    safetyFactorPost: 1.5,
    safetyFactorUniform: 1.5,
    wheelLoad: 38, // 38 kN (~8,500 lb wheel)
    wheelContactWidth: 200,
    wheelContactLength: 250,
    jointLoadTransfer: 0.30,
    postLoad: 45, // 45 kN (~10,000 lb rack post)
    basePlateWidth: 150,
    basePlateLength: 150,
    uniformLoad: 25, // 25 kPa storage
    aisleWidth: 2400,
    wallLineLoad: 12, // 12 kN/m partition
    allowableSoilBearing: 150,
    jointSpacing: 4.5,
    subgradeFrictionCoeff: 1.5,
    rebarYieldStrength: 400,
    rebarSize: "10M",
    rebarSpacing: 300, // 333 mm²/m
  },
  "light-commercial": {
    slabThickness: 150,
    fc: 25,
    subgradeModulus_k: 30, // ~110 pci
    poissonRatio: 0.15,
    concreteDensity: 24.0,
    safetyFactorWheel: 1.7,
    safetyFactorPost: 1.5,
    safetyFactorUniform: 1.5,
    wheelLoad: 16, // 16 kN light vehicle wheel
    wheelContactWidth: 160,
    wheelContactLength: 180,
    jointLoadTransfer: 0.25,
    postLoad: 18,
    basePlateWidth: 120,
    basePlateLength: 120,
    uniformLoad: 12,
    aisleWidth: 2000,
    wallLineLoad: 8,
    allowableSoilBearing: 120,
    jointSpacing: 3.5,
    subgradeFrictionCoeff: 1.0, // slip sheet
    rebarYieldStrength: 400,
    rebarSize: "WWF-6x6-W2.9",
    rebarSpacing: 150,
  },
  "logistics-terminal": {
    slabThickness: 280,
    fc: 35,
    subgradeModulus_k: 60, // ~220 pci
    poissonRatio: 0.15,
    concreteDensity: 24.0,
    safetyFactorWheel: 2.0, // high-repetition forklift traffic
    safetyFactorPost: 1.6,
    safetyFactorUniform: 1.5,
    wheelLoad: 60, // 60 kN heavy forklift wheel
    wheelContactWidth: 250,
    wheelContactLength: 300,
    jointLoadTransfer: 0.35,
    postLoad: 85, // high rack storage post
    basePlateWidth: 200,
    basePlateLength: 200,
    uniformLoad: 35,
    aisleWidth: 2600,
    wallLineLoad: 20,
    allowableSoilBearing: 200,
    jointSpacing: 5.0,
    subgradeFrictionCoeff: 1.5,
    rebarYieldStrength: 400,
    rebarSize: "15M",
    rebarSpacing: 300, // 667 mm²/m
  },
};

/**
 * Validates slab-on-grade analysis input parameters.
 * Throws an Error with a descriptive explanation if any parameter is outside valid physical or normative boundaries.
 */
export function validateSlabOnGradeInput(input: SlabOnGradeInput): void {
  if (!Number.isFinite(input.slabThickness) || input.slabThickness < 100 || input.slabThickness > 600) {
    throw new Error(`Invalid slabThickness ${input.slabThickness} mm. Must be between 100 mm and 600 mm.`);
  }
  if (!Number.isFinite(input.fc) || input.fc < 15 || input.fc > 80) {
    throw new Error(`Invalid concrete compressive strength fc ${input.fc} MPa. Must be between 15 MPa and 80 MPa.`);
  }
  if (!Number.isFinite(input.subgradeModulus_k) || input.subgradeModulus_k < 5 || input.subgradeModulus_k > 500) {
    throw new Error(`Invalid subgrade modulus k ${input.subgradeModulus_k} MPa/m. Must be between 5 MPa/m and 500 MPa/m.`);
  }
  if (input.poissonRatio !== undefined && (input.poissonRatio < 0.05 || input.poissonRatio > 0.30)) {
    throw new Error(`Invalid Poisson's ratio ${input.poissonRatio}. Must be between 0.05 and 0.30.`);
  }
  if (input.wheelLoad < 0 || input.wheelLoad > 500) {
    throw new Error(`Invalid wheelLoad ${input.wheelLoad} kN. Must be between 0 kN and 500 kN.`);
  }
  if (input.wheelLoad > 0) {
    if (input.wheelContactWidth <= 10 || input.wheelContactWidth > 1500) {
      throw new Error(`Invalid wheelContactWidth ${input.wheelContactWidth} mm. Must be between 10 mm and 1500 mm.`);
    }
    if (input.wheelContactLength <= 10 || input.wheelContactLength > 1500) {
      throw new Error(`Invalid wheelContactLength ${input.wheelContactLength} mm. Must be between 10 mm and 1500 mm.`);
    }
  }
  if (input.postLoad < 0 || input.postLoad > 600) {
    throw new Error(`Invalid postLoad ${input.postLoad} kN. Must be between 0 kN and 600 kN.`);
  }
  if (input.postLoad > 0) {
    if (input.basePlateWidth <= 10 || input.basePlateWidth > 1200) {
      throw new Error(`Invalid basePlateWidth ${input.basePlateWidth} mm. Must be between 10 mm and 1200 mm.`);
    }
    if (input.basePlateLength <= 10 || input.basePlateLength > 1200) {
      throw new Error(`Invalid basePlateLength ${input.basePlateLength} mm. Must be between 10 mm and 1200 mm.`);
    }
  }
  if (input.uniformLoad < 0 || input.uniformLoad > 200) {
    throw new Error(`Invalid uniformLoad ${input.uniformLoad} kPa. Must be between 0 kPa and 200 kPa.`);
  }
  if (input.aisleWidth <= 100 || input.aisleWidth > 20000) {
    throw new Error(`Invalid aisleWidth ${input.aisleWidth} mm. Must be between 100 mm and 20,000 mm.`);
  }
  if (input.wallLineLoad < 0 || input.wallLineLoad > 300) {
    throw new Error(`Invalid wallLineLoad ${input.wallLineLoad} kN/m. Must be between 0 kN/m and 300 kN/m.`);
  }
  if (input.jointSpacing <= 0.5 || input.jointSpacing > 20.0) {
    throw new Error(`Invalid jointSpacing ${input.jointSpacing} m. Must be between 0.5 m and 20.0 m.`);
  }
}

/**
 * Executes full engineering slab-on-grade analysis per ACI 360R-10 / PCA Westergaard formulations.
 */
export function calculateSlabOnGrade(input: SlabOnGradeInput): SlabOnGradeOutput {
  validateSlabOnGradeInput(input);

  const h = input.slabThickness; // mm
  const fc = input.fc; // MPa
  const k_MPam = input.subgradeModulus_k; // MPa/m
  const k_Nmm3 = k_MPam * 1e-3; // N/mm³ (since 1 MPa/m = 1 N/mm² / 1000 mm = 1e-3 N/mm³)
  const nu = input.poissonRatio ?? 0.15;
  const gamma_c = input.concreteDensity ?? 24.0; // kN/m³

  const fsWheel = input.safetyFactorWheel ?? 1.70;
  const fsPost = input.safetyFactorPost ?? 1.50;
  const fsUniform = input.safetyFactorUniform ?? 1.50;

  const lt = Math.min(Math.max(input.jointLoadTransfer ?? 0.25, 0.0), 0.5);
  const q_allowSoil = input.allowableSoilBearing ?? 150; // kPa
  const mu_subgrade = input.subgradeFrictionCoeff ?? 1.5;
  const fy = input.rebarYieldStrength ?? 400; // MPa

  // 1. Concrete material properties
  // Ec = 4700 * sqrt(f'c) (ACI 318 / ACI 360R)
  const Ec = 4700 * Math.sqrt(fc); // MPa (N/mm²)
  // Modulus of rupture: fr = 0.62 * sqrt(f'c) (MPa)
  const fr = 0.62 * Math.sqrt(fc);

  // Slab flexural rigidity: D = Ec * h^3 / [12 * (1 - nu^2)] (N*mm)
  const rigidity_D = (Ec * Math.pow(h, 3)) / (12 * (1 - Math.pow(nu, 2)));

  // Radius of relative stiffness: ell = (D / k)^(1/4) (mm)
  const ell = Math.pow(rigidity_D / k_Nmm3, 0.25);

  // Characteristic foundation parameter: lambda = (k / (4*D))^(1/4) = 1 / (sqrt(2) * ell) (1/mm)
  const lambda = 1 / (Math.SQRT2 * ell);

  // Allowable tensile stresses
  const allowableStressWheel = fr / fsWheel;
  const allowableStressPost = fr / fsPost;
  const allowableStressUniform = fr / fsUniform;

  // 2. Wheel Load Analysis
  const P_w_N = input.wheelLoad * 1e3; // N
  const wheelArea = input.wheelContactWidth * input.wheelContactLength; // mm²
  const wheelRadius_a = Math.sqrt(wheelArea / Math.PI); // mm

  // Westergaard equivalent contact radius b0 for thick plate shear correction
  // If a < 1.724*h: b0 = sqrt(1.6*a^2 + h^2) - 0.675*h, else b0 = a
  let wheelRadius_b0 = wheelRadius_a;
  if (wheelRadius_a < 1.724 * h) {
    wheelRadius_b0 = Math.sqrt(1.6 * Math.pow(wheelRadius_a, 2) + Math.pow(h, 2)) - 0.675 * h;
  }

  // A. Interior Wheel Stress (Westergaard)
  // sigma_i = [3 * (1 + nu) * P / (2 * pi * h^2)] * [ln(2 * ell / b0) + 0.6159]
  let wheelStressInterior = 0;
  let wheelAllowableInteriorLoad = 0;
  if (P_w_N > 0) {
    const factor_i = (3 * (1 + nu) * P_w_N) / (2 * Math.PI * Math.pow(h, 2));
    const bracket_i = Math.log((2 * ell) / wheelRadius_b0) + 0.6159;
    wheelStressInterior = factor_i * bracket_i;

    const unitFactor_i = (3 * (1 + nu)) / (2 * Math.PI * Math.pow(h, 2)) * bracket_i;
    wheelAllowableInteriorLoad = unitFactor_i > 0 ? (allowableStressWheel / unitFactor_i) / 1e3 : 0; // kN
  }

  // B. Free Edge Wheel Stress (Westergaard)
  // sigma_e = [3*(1+nu)*P / (pi*(3+nu)*h^2)] * [ ln(Ec*h^3 / (100 * k * a^4)) + 1.84 - (4*nu/3) + (1-nu)/2 + 1.18*(1+2*nu)*(a/ell) ]
  let wheelStressEdgeFree = 0;
  let wheelStressEdgeDoweled = 0;
  if (P_w_N > 0) {
    const factor_e = (3 * (1 + nu) * P_w_N) / (Math.PI * (3 + nu) * Math.pow(h, 2));
    const term1_e = Math.log((Ec * Math.pow(h, 3)) / (100 * k_Nmm3 * Math.pow(wheelRadius_a, 4)));
    const term2_e = 1.84 - (4 * nu) / 3 + (1 - nu) / 2 + 1.18 * (1 + 2 * nu) * (wheelRadius_a / ell);
    wheelStressEdgeFree = Math.max(factor_e * (term1_e + term2_e), 0);
    // Doweled joint load transfer: (1 - lt)
    wheelStressEdgeDoweled = wheelStressEdgeFree * (1 - lt);
  }

  // C. Corner Wheel Stress (Westergaard)
  // a1 = a * sqrt(2)
  // sigma_c = (3 * P / h^2) * [1 - (a1 / ell)^0.6]
  let wheelStressCorner = 0;
  if (P_w_N > 0) {
    const a1 = wheelRadius_a * Math.SQRT2;
    const bracket_c = 1 - Math.pow(Math.min(a1 / ell, 1.0), 0.6);
    wheelStressCorner = (3 * P_w_N / Math.pow(h, 2)) * Math.max(bracket_c, 0);
  }

  // Subgrade deflection & soil contact pressure under wheel
  // Interior deflection: w_i = P / (8 * k * ell^2)
  // Soil contact pressure: q_s = k * w_i = P / (8 * ell^2)
  const wheelMaxSubgradeDeflection = P_w_N > 0 ? P_w_N / (8 * k_Nmm3 * Math.pow(ell, 2)) : 0; // mm
  const wheelSubgradeSoilPressure = P_w_N > 0 ? (P_w_N / (8 * Math.pow(ell, 2))) * 1e3 : 0; // kPa (N/mm² * 1e3 = kPa)

  // 3. Post Load & Punching Shear Analysis
  const P_post_N = input.postLoad * 1e3; // N
  const postArea = input.basePlateWidth * input.basePlateLength;
  const postRadius_a = Math.sqrt(postArea / Math.PI);

  let postRadius_b0 = postRadius_a;
  if (postRadius_a < 1.724 * h) {
    postRadius_b0 = Math.sqrt(1.6 * Math.pow(postRadius_a, 2) + Math.pow(h, 2)) - 0.675 * h;
  }

  let postStressInterior = 0;
  if (P_post_N > 0) {
    const factor_p = (3 * (1 + nu) * P_post_N) / (2 * Math.PI * Math.pow(h, 2));
    const bracket_p = Math.log((2 * ell) / postRadius_b0) + 0.6159;
    postStressInterior = factor_p * bracket_p;
  }

  // Two-way punching shear perimeter around base plate
  // Critical section at d/2 = 0.5 * (0.85 * h) from face of plate (plain/unreinforced or dowel zone)
  const eff_d = 0.80 * h; // mm
  const postPunchingPerimeter_b0 = 2 * (input.basePlateWidth + eff_d) + 2 * (input.basePlateLength + eff_d); // mm
  // Nominal two-way shear strength of unreinforced plain concrete: vc = 0.17 * sqrt(f'c) (allowable service)
  const postPunchingShearCapacity = 0.17 * Math.sqrt(fc); // MPa
  const postPunchingShearStress = P_post_N > 0 && postPunchingPerimeter_b0 > 0
    ? P_post_N / (postPunchingPerimeter_b0 * eff_d)
    : 0; // MPa

  // 4. Uniform Storage Bay & Aisle Loading
  // Hetenyi continuous beam/plate on elastic foundation
  // Moment at center of aisle of width W_aisle between two semi-infinite uniform loaded storage areas:
  // M_aisle = [q / (2 * lambda^2)] * exp(-lambda * W_aisle / 2) * sin(lambda * W_aisle / 2)
  const q_Nmm2 = input.uniformLoad * 1e-3; // kPa = kN/m² = 1e-3 N/mm²
  const halfAisle = (input.aisleWidth / 2); // mm
  const arg = lambda * halfAisle;
  // Aisle moment per unit width (N*mm/mm = N)
  const aisleMoment_N = (q_Nmm2 / (2 * Math.pow(lambda, 2))) * Math.exp(-arg) * Math.sin(arg);
  const aisleMoment = (aisleMoment_N / 1e3); // kN*m/m (since N*mm/mm = N = 1e-3 kN = 1e-3 kN*m/m)
  // Flexural stress: sigma = 6 * |M| / h^2 (MPa)
  const aisleFlexuralStress = (6 * Math.abs(aisleMoment_N)) / Math.pow(h, 2);

  // Critical aisle width that maximizes flexural tension in the aisle:
  // arg_crit = pi / 4 => lambda * (W_crit / 2) = pi / 4 => W_crit = pi / (2 * lambda) = pi * ell * sqrt(2) / 2
  const criticalAisleWidth = Math.PI / (2 * lambda); // mm

  // 5. Linear Partition / Wall Load on Slab
  // Line load P_wall (kN/m = N/mm)
  // M_wall = P_wall / (4 * lambda) = P_wall * ell * sqrt(2) / 4 (N*mm/mm = N)
  const P_wall_Nmm = input.wallLineLoad; // kN/m = 1000 N / 1000 mm = 1 N/mm
  const wallMoment_N = (P_wall_Nmm * ell * Math.SQRT2) / 4; // N*mm/mm
  const wallMoment = wallMoment_N / 1e3; // kN*m/m
  const wallFlexuralStress = (6 * wallMoment_N) / Math.pow(h, 2); // MPa

  // 6. Subgrade Drag Reinforcement (ACI 360R-10 §6.5)
  // Subgrade drag equation for contraction crack control:
  // As = (mu * w * L) / (2 * fs)
  // where w = gamma_c * (h / 1000) (kPa), L = jointSpacing (m), fs = 0.67 * fy (MPa)
  const slabSelfWeight_kPa = gamma_c * (h / 1000); // kPa = kN/m²
  const fs_rebar = 0.67 * fy; // MPa
  // As in mm²/m: (mu * w[kN/m²] * L[m] * 1000) / (2 * fs[MPa])
  const requiredRebarArea_As = (mu_subgrade * slabSelfWeight_kPa * input.jointSpacing * 1000) / (2 * fs_rebar);

  // Provided steel area
  const rebarDesignation = input.rebarSize ?? "10M";
  const barArea = REBAR_AREAS[rebarDesignation] ?? 100;
  const barSpacing = input.rebarSpacing ?? 300;
  const providedRebarArea_As = (barArea * 1000) / barSpacing;

  // Recommended sawcut joint spacing (ACI 360R recommendation: 24 to 36 times slab thickness, max 5.5 m)
  const maxRecommendedJointSpacing = Math.min((30 * h) / 1000, 5.5); // m
  const recommendedSawcutDepth = Math.max(h / 4, 25); // mm

  // 7. Limit State Checks Assembly
  const checks: LimitStateCheck[] = [];

  // Check 1: Wheel interior stress
  if (input.wheelLoad > 0) {
    const ur_wheel_int = wheelStressInterior / allowableStressWheel;
    checks.push({
      name: "Wheel Load — Interior Flexural Tension",
      demand: wheelStressInterior,
      capacity: allowableStressWheel,
      unit: "MPa",
      utilizationRatio: ur_wheel_int,
      status: ur_wheel_int <= 1.0 ? "PASS" : ur_wheel_int <= 1.15 ? "REVIEW" : "FAIL",
      note: `Westergaard interior stress vs fr/FS=${allowableStressWheel.toFixed(2)} MPa (FS=${fsWheel.toFixed(2)}).`,
    });

    // Check 2: Wheel doweled edge stress
    const ur_wheel_edge = wheelStressEdgeDoweled / allowableStressWheel;
    checks.push({
      name: "Wheel Load — Doweled Joint Edge Flexure",
      demand: wheelStressEdgeDoweled,
      capacity: allowableStressWheel,
      unit: "MPa",
      utilizationRatio: ur_wheel_edge,
      status: ur_wheel_edge <= 1.0 ? "PASS" : ur_wheel_edge <= 1.15 ? "REVIEW" : "FAIL",
      note: `Edge stress with ${(lt * 100).toFixed(0)}% joint load transfer vs fr/FS. Free edge stress = ${wheelStressEdgeFree.toFixed(2)} MPa.`,
    });

    // Check 3: Wheel corner stress
    const ur_wheel_corner = wheelStressCorner / allowableStressWheel;
    checks.push({
      name: "Wheel Load — Corner Diagonal Tension",
      demand: wheelStressCorner,
      capacity: allowableStressWheel,
      unit: "MPa",
      utilizationRatio: ur_wheel_corner,
      status: ur_wheel_corner <= 1.0 ? "PASS" : ur_wheel_corner <= 1.15 ? "REVIEW" : "FAIL",
      note: "Top-surface diagonal tension across corner panel bisector.",
    });

    // Check 4: Soil contact bearing under wheel
    const ur_soil = wheelSubgradeSoilPressure / q_allowSoil;
    checks.push({
      name: "Subgrade Bearing Pressure — Wheel Load",
      demand: wheelSubgradeSoilPressure,
      capacity: q_allowSoil,
      unit: "kPa",
      utilizationRatio: ur_soil,
      status: ur_soil <= 1.0 ? "PASS" : ur_soil <= 1.15 ? "REVIEW" : "FAIL",
      note: `Direct contact soil pressure q_s = P / (8*l²) vs allowable ${q_allowSoil.toFixed(0)} kPa. Deflection = ${wheelMaxSubgradeDeflection.toFixed(2)} mm.`,
    });
  }

  // Check 5: Rack post flexural tension
  if (input.postLoad > 0) {
    const ur_post_flex = postStressInterior / allowableStressPost;
    checks.push({
      name: "Rack Post Load — Interior Flexural Tension",
      demand: postStressInterior,
      capacity: allowableStressPost,
      unit: "MPa",
      utilizationRatio: ur_post_flex,
      status: ur_post_flex <= 1.0 ? "PASS" : ur_post_flex <= 1.15 ? "REVIEW" : "FAIL",
      note: `Westergaard interior post stress vs fr/FS=${allowableStressPost.toFixed(2)} MPa (FS=${fsPost.toFixed(2)}).`,
    });

    // Check 6: Rack post punching shear
    const ur_post_punch = postPunchingShearStress / postPunchingShearCapacity;
    checks.push({
      name: "Rack Post — Two-Way Punching Shear",
      demand: postPunchingShearStress,
      capacity: postPunchingShearCapacity,
      unit: "MPa",
      utilizationRatio: ur_post_punch,
      status: ur_post_punch <= 1.0 ? "PASS" : ur_post_punch <= 1.15 ? "REVIEW" : "FAIL",
      note: `Critical perimeter b0=${postPunchingPerimeter_b0.toFixed(0)} mm at d/2 around base plate. Allowable vc = 0.17*sqrt(f'c).`,
    });
  }

  // Check 7: Aisle uniform storage flexure
  if (input.uniformLoad > 0) {
    const ur_uniform = aisleFlexuralStress / allowableStressUniform;
    checks.push({
      name: "Storage Aisle — Continuous Flexural Tension",
      demand: aisleFlexuralStress,
      capacity: allowableStressUniform,
      unit: "MPa",
      utilizationRatio: ur_uniform,
      status: ur_uniform <= 1.0 ? "PASS" : ur_uniform <= 1.15 ? "REVIEW" : "FAIL",
      note: `Aisle moment M=${aisleMoment.toFixed(2)} kN*m/m vs fr/FS=${allowableStressUniform.toFixed(2)} MPa. Critical aisle width = ${criticalAisleWidth.toFixed(0)} mm.`,
    });
  }

  // Check 8: Wall line load flexure
  if (input.wallLineLoad > 0) {
    const ur_wall = wallFlexuralStress / allowableStressPost;
    checks.push({
      name: "Partition Wall — Line Load Flexure",
      demand: wallFlexuralStress,
      capacity: allowableStressPost,
      unit: "MPa",
      utilizationRatio: ur_wall,
      status: ur_wall <= 1.0 ? "PASS" : ur_wall <= 1.15 ? "REVIEW" : "FAIL",
      note: `Hetenyi elastic foundation line moment M=${wallMoment.toFixed(2)} kN*m/m vs allowable flexure.`,
    });
  }

  // Check 9: Subgrade drag reinforcement
  const ur_rebar = requiredRebarArea_As / providedRebarArea_As;
  checks.push({
    name: "Subgrade Drag — Crack Control Reinforcement",
    demand: requiredRebarArea_As,
    capacity: providedRebarArea_As,
    unit: "mm²/m",
    utilizationRatio: ur_rebar,
    status: ur_rebar <= 1.0 ? "PASS" : ur_rebar <= 1.10 ? "REVIEW" : "FAIL",
    note: `ACI 360R-10 §6.5 subgrade drag requirement for ${input.jointSpacing.toFixed(1)} m joint spacing with mu=${mu_subgrade.toFixed(1)}.`,
  });

  // Check 10: Joint spacing recommendation
  const ur_joint = input.jointSpacing / maxRecommendedJointSpacing;
  checks.push({
    name: "Contraction Joint Spacing Limit",
    demand: input.jointSpacing,
    capacity: maxRecommendedJointSpacing,
    unit: "m",
    utilizationRatio: ur_joint,
    status: ur_joint <= 1.0 ? "PASS" : ur_joint <= 1.15 ? "REVIEW" : "FAIL",
    note: `Recommended max joint spacing 30*h (max 5.5 m) to suppress intermediate uncontrolled shrinkage cracking.`,
  });

  const maxUtilizationRatio = Math.max(...checks.map((c) => c.utilizationRatio));
  let overallStatus: "PASS" | "REVIEW" | "FAIL" = "PASS";
  if (checks.some((c) => c.status === "FAIL")) {
    overallStatus = "FAIL";
  } else if (checks.some((c) => c.status === "REVIEW")) {
    overallStatus = "REVIEW";
  }

  // Warnings
  const warnings: string[] = [];
  if (input.jointSpacing > maxRecommendedJointSpacing) {
    warnings.push(
      `Joint spacing (${input.jointSpacing.toFixed(1)} m) exceeds recommended limit (${maxRecommendedJointSpacing.toFixed(1)} m = 30*h). Random shrinkage cracking likely unless post-tensioned or heavily reinforced.`,
    );
  }
  if (wheelStressEdgeDoweled > allowableStressWheel && lt < 0.20) {
    warnings.push(
      `Edge stress under wheel load exceeds allowable. Consider increasing joint load transfer (steel dowels) or thickening slab edge.`,
    );
  }
  if (postPunchingShearStress > postPunchingShearCapacity) {
    warnings.push(
      `Rack post two-way punching shear exceeds unreinforced concrete capacity. Enlarge base plate or increase slab thickness.`,
    );
  }
  if (wheelSubgradeSoilPressure > q_allowSoil) {
    warnings.push(
      `Direct subgrade contact pressure (${wheelSubgradeSoilPressure.toFixed(1)} kPa) exceeds allowable bearing (${q_allowSoil.toFixed(0)} kPa). Compact subbase or increase slab thickness.`,
    );
  }

  return {
    Ec,
    fr,
    rigidity_D,
    radiusRelativeStiffness_ell: ell,
    foundationModulus_lambda: lambda,
    allowableStressWheel,
    allowableStressPost,
    allowableStressUniform,
    wheelContactRadius_a: wheelRadius_a,
    wheelWestergaardRadius_b0: wheelRadius_b0,
    wheelStressInterior,
    wheelStressEdgeFree,
    wheelStressEdgeDoweled,
    wheelStressCorner,
    wheelAllowableInteriorLoad,
    wheelMaxSubgradeDeflection,
    wheelSubgradeSoilPressure,
    postContactRadius_a: postRadius_a,
    postWestergaardRadius_b0: postRadius_b0,
    postStressInterior,
    postPunchingPerimeter_b0: postPunchingPerimeter_b0,
    postPunchingShearStress,
    postPunchingShearCapacity,
    criticalAisleWidth,
    aisleMoment,
    aisleFlexuralStress,
    wallMoment,
    wallFlexuralStress,
    requiredRebarArea_As,
    providedRebarArea_As,
    maxRecommendedJointSpacing,
    recommendedSawcutDepth,
    checks,
    maxUtilizationRatio,
    overallStatus,
    warnings,
  };
}
