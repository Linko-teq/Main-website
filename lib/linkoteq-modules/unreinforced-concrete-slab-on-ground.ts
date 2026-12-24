/**
 * Unreinforced Concrete Slab on Ground — ACI 360R-06 / PCA Westergaard Plain Concrete Mechanics
 * Pure TypeScript calculation engine (SI units: mm, m, kN, kN/m, kPa, MPa, N/mm, mm²/m).
 *
 * Scope:
 * - Unreinforced (structural plain concrete) slabs-on-ground supported on uniform Winkler elastic subgrade.
 * - Flexural tension capacity governed by plain concrete modulus of rupture (ACI 360R-06 / ACI 318-19 Ch. 14).
 * - Westergaard stress formulations for concentrated wheel loads: Interior, Free/Unreinforced Edge, Corner.
 * - Warehouse rack post concentrated loads with plain concrete two-way punching shear (ACI 318-19 §14.5.3).
 * - Continuous aisle storage uniform loading and critical aisle width moment analysis (Hetenyi elastic beam).
 * - Subgrade deflection and maximum soil bearing contact pressure against allowable bearing capacity.
 * - Contraction joint spacing limits (24 to 36 times thickness, max 4.5 m) and panel aspect ratio control (ACI 360R-06 §5.2).
 * - Contraction sawcut depth recommendations (>= h/4, min 25-30 mm) and timing guidelines.
 * - Concrete drying shrinkage strain, expected joint opening, and aggregate interlock load transfer threshold checks.
 *
 * References:
 * - ACI 360R-06: "Design of Slabs-on-Ground" (Chapter 5: Plain Concrete Slabs)
 * - ACI 318-19: "Building Code Requirements for Structural Concrete" (Chapter 14: Plain Concrete)
 * - Portland Cement Association (PCA): "Concrete Floors on Ground" (EB075)
 * - Westergaard, H.M.: "Stresses in Concrete Pavements Computed by Theoretical Analysis"
 * - Hetenyi, M.: "Beams on Elastic Foundation"
 * - Linko-teq/Linkoteq_Excels: "Unreinforced Concrete Slab on Ground"
 */

export type UnreinforcedSlabPreset = "light-warehouse" | "commercial-retail" | "industrial-storage";

export type SubgradeSoilCategory =
  | "fine-grained-clay"
  | "silty-sand"
  | "well-graded-gravel"
  | "crushed-stone-base";

export type JointTransferCondition = "unreinforced-sawcut" | "doweled" | "isolation-free-edge";

export type UnreinforcedSlabInput = {
  /** Slab thickness, h (mm). Range: 100 to 450 mm. */
  slabThicknessMm: number;
  /** Concrete compressive cylinder strength, f'c (MPa). Range: 20 to 50 MPa. */
  concreteStrengthMpa: number;
  /** Modulus of subgrade reaction, k (MPa/m). Range: 10 to 250 MPa/m. (1 pci ≈ 0.2714 MPa/m). */
  subgradeModulusMpaPerM: number;
  /** Soil classification / subgrade base type. */
  subgradeCategory?: SubgradeSoilCategory;
  /** Concrete Poisson's ratio, nu. Default 0.15. Range: 0.10 to 0.25. */
  poissonRatio?: number;
  /** Plain concrete density, gamma_c (kN/m³). Default 23.5 kN/m³. */
  concreteDensityKnPerM3?: number;

  // --- Safety Factors ---
  /** Factor of safety for wheel / forklift loads. Default 1.70. (ACI 360R-06 recommends 1.7 to 2.0). */
  safetyFactorWheel?: number;
  /** Factor of safety for static post / column loads. Default 1.50. */
  safetyFactorPost?: number;
  /** Factor of safety for uniform aisle loads. Default 1.50. */
  safetyFactorUniform?: number;

  // --- Wheel Load Parameters ---
  /** Concentrated wheel load, P_wheel (kN). E.g. forklift wheel load. Range: 0 to 200 kN. */
  wheelLoadKn: number;
  /** Wheel contact footprint width, b_w (mm). E.g. 100 to 400 mm. */
  wheelContactWidthMm: number;
  /** Wheel contact footprint length, L_w (mm). E.g. 100 to 400 mm. */
  wheelContactLengthMm: number;
  /** Joint load condition at slab edge. */
  jointCondition?: JointTransferCondition;

  // --- Rack Post Load Parameters ---
  /** Concentrated rack post or column load, P_post (kN). Range: 0 to 250 kN. */
  postLoadKn: number;
  /** Post base plate width, B_p (mm). E.g. 100 to 350 mm. */
  basePlateWidthMm: number;
  /** Post base plate length, L_p (mm). E.g. 100 to 350 mm. */
  basePlateLengthMm: number;

  // --- Uniform Storage Aisle Loading ---
  /** Uniform surface load in storage bays, q (kPa). Range: 0 to 80 kPa. */
  uniformAisleLoadKpa: number;
  /** Width of clear aisle between loaded storage bays, W_aisle (mm). Range: 1000 to 5000 mm. */
  aisleWidthMm: number;

  // --- Soil Bearing & Joint Layout ---
  /** Allowable subgrade soil bearing capacity, q_allow (kPa). Default 150 kPa. */
  allowableSoilBearingKpa?: number;
  /** Longest dimension between contraction joints in slab panel, L_joint (m). E.g. 3.0 to 6.0 m. */
  jointSpacingLengthM: number;
  /** Short dimension between contraction joints in slab panel, W_joint (m). E.g. 3.0 to 6.0 m. */
  jointSpacingWidthM: number;
  /** Actual sawcut joint depth provided, d_saw (mm). E.g. 25 to 100 mm. */
  providedSawcutDepthMm: number;
  /** Concrete drying shrinkage strain, epsilon_sh. Default 0.0005 (500 microstrain). */
  shrinkageStrain?: number;
  /** Subgrade friction restraint coefficient, C_subgrade. Default 0.65. */
  subgradeRestraintFactor?: number;
};

export type LimitStateCheck = {
  name: string;
  governingClause: string;
  demand: number;
  capacity: number;
  unit: string;
  utilization: number;
  status: "PASS" | "FAIL";
  description: string;
};

export type UnreinforcedSlabResults = {
  // Elastic Foundation & Concrete Material Parameters
  elasticModulusEcMpa: number;
  modulusOfRuptureFrMpa: number;
  flexuralRigidityDNmm: number;
  radiusRelativeStiffnessEllMm: number;
  foundationParameterLambdaMmInv: number;

  // Allowable Flexural Tensile Stresses
  allowableWheelTensileStressMpa: number;
  allowablePostTensileStressMpa: number;
  allowableUniformTensileStressMpa: number;

  // Wheel Load Analysis (Westergaard)
  wheelEquivalentRadiusAMm: number;
  wheelWestergaardRadiusB0Mm: number;
  wheelStressInteriorMpa: number;
  wheelStressEdgeFreeMpa: number;
  wheelStressEdgeJointMpa: number;
  wheelStressCornerMpa: number;
  wheelSubgradeDeflectionMm: number;
  wheelSubgradeSoilPressureKpa: number;
  jointLoadTransferEfficiency: number;

  // Rack Post Analysis
  postEquivalentRadiusAMm: number;
  postWestergaardRadiusB0Mm: number;
  postFlexuralStressMpa: number;
  punchingCriticalPerimeterB0Mm: number;
  punchingShearStressMpa: number;
  plainConcretePunchingCapacityMpa: number;

  // Uniform Aisle Storage Analysis
  criticalAisleWidthMm: number;
  peakAisleNegativeMomentKnMPerM: number;
  aisleFlexuralStressMpa: number;

  // Contraction Joint & Shrinkage Evaluation (ACI 360R-06)
  maxRecommendedJointSpacingM: number;
  panelAspectRatio: number;
  minimumRecommendedSawcutDepthMm: number;
  expectedJointOpeningMm: number;
  aggregateInterlockRetained: boolean;

  // Checks and Summary
  checks: LimitStateCheck[];
  maxUtilizationRatio: number;
  overallStatus: "PASS" | "FAIL";
  recommendations: string[];
};

export const UNREINFORCED_SLAB_PRESETS: Record<UnreinforcedSlabPreset, UnreinforcedSlabInput> = {
  "light-warehouse": {
    slabThicknessMm: 150,
    concreteStrengthMpa: 28,
    subgradeModulusMpaPerM: 35,
    subgradeCategory: "silty-sand",
    poissonRatio: 0.15,
    concreteDensityKnPerM3: 23.5,
    safetyFactorWheel: 1.7,
    safetyFactorPost: 1.5,
    safetyFactorUniform: 1.5,
    wheelLoadKn: 14,
    wheelContactWidthMm: 160,
    wheelContactLengthMm: 180,
    jointCondition: "unreinforced-sawcut",
    postLoadKn: 20,
    basePlateWidthMm: 160,
    basePlateLengthMm: 160,
    uniformAisleLoadKpa: 15,
    aisleWidthMm: 2200,
    allowableSoilBearingKpa: 120,
    jointSpacingLengthM: 3.0,
    jointSpacingWidthM: 3.0,
    providedSawcutDepthMm: 40,
    shrinkageStrain: 0.0004,
    subgradeRestraintFactor: 0.65,
  },
  "commercial-retail": {
    slabThicknessMm: 175,
    concreteStrengthMpa: 30,
    subgradeModulusMpaPerM: 40,
    subgradeCategory: "well-graded-gravel",
    poissonRatio: 0.15,
    concreteDensityKnPerM3: 23.5,
    safetyFactorWheel: 1.7,
    safetyFactorPost: 1.5,
    safetyFactorUniform: 1.5,
    wheelLoadKn: 24,
    wheelContactWidthMm: 180,
    wheelContactLengthMm: 220,
    jointCondition: "unreinforced-sawcut",
    postLoadKn: 40,
    basePlateWidthMm: 180,
    basePlateLengthMm: 180,
    uniformAisleLoadKpa: 20,
    aisleWidthMm: 2400,
    allowableSoilBearingKpa: 150,
    jointSpacingLengthM: 3.5,
    jointSpacingWidthM: 3.5,
    providedSawcutDepthMm: 45,
    shrinkageStrain: 0.00038,
    subgradeRestraintFactor: 0.65,
  },
  "industrial-storage": {
    slabThicknessMm: 225,
    concreteStrengthMpa: 35,
    subgradeModulusMpaPerM: 55,
    subgradeCategory: "crushed-stone-base",
    poissonRatio: 0.15,
    concreteDensityKnPerM3: 23.5,
    safetyFactorWheel: 1.8,
    safetyFactorPost: 1.5,
    safetyFactorUniform: 1.5,
    wheelLoadKn: 38,
    wheelContactWidthMm: 220,
    wheelContactLengthMm: 260,
    jointCondition: "unreinforced-sawcut",
    postLoadKn: 65,
    basePlateWidthMm: 200,
    basePlateLengthMm: 200,
    uniformAisleLoadKpa: 30,
    aisleWidthMm: 2800,
    allowableSoilBearingKpa: 180,
    jointSpacingLengthM: 4.0,
    jointSpacingWidthM: 4.0,
    providedSawcutDepthMm: 60,
    shrinkageStrain: 0.00034,
    subgradeRestraintFactor: 0.65,
  },
};

export const DEFAULT_UNREINFORCED_SLAB_INPUT: UnreinforcedSlabInput =
  UNREINFORCED_SLAB_PRESETS["commercial-retail"];

export function validateUnreinforcedSlabInput(input: UnreinforcedSlabInput): string[] {
  const errors: string[] = [];
  if (input.slabThicknessMm < 100 || input.slabThicknessMm > 450) {
    errors.push("Slab thickness must be between 100 mm and 450 mm.");
  }
  if (input.concreteStrengthMpa < 15 || input.concreteStrengthMpa > 65) {
    errors.push("Concrete compressive strength f'c must be between 15 MPa and 65 MPa.");
  }
  if (input.subgradeModulusMpaPerM < 5 || input.subgradeModulusMpaPerM > 350) {
    errors.push("Subgrade reaction modulus k must be between 5 MPa/m and 350 MPa/m.");
  }
  if (input.wheelLoadKn < 0 || input.wheelLoadKn > 250) {
    errors.push("Concentrated wheel load must be between 0 kN and 250 kN.");
  }
  if (input.wheelContactWidthMm <= 0 || input.wheelContactLengthMm <= 0) {
    errors.push("Wheel contact dimensions must be positive.");
  }
  if (input.postLoadKn < 0 || input.postLoadKn > 300) {
    errors.push("Post load must be between 0 kN and 300 kN.");
  }
  if (input.basePlateWidthMm <= 0 || input.basePlateLengthMm <= 0) {
    errors.push("Post base plate dimensions must be positive.");
  }
  if (input.uniformAisleLoadKpa < 0 || input.uniformAisleLoadKpa > 120) {
    errors.push("Uniform aisle load must be between 0 kPa and 120 kPa.");
  }
  if (input.aisleWidthMm < 500 || input.aisleWidthMm > 8000) {
    errors.push("Aisle width must be between 500 mm and 8000 mm.");
  }
  if (input.jointSpacingLengthM <= 0 || input.jointSpacingWidthM <= 0) {
    errors.push("Joint spacing dimensions must be positive.");
  }
  if (input.providedSawcutDepthMm <= 0) {
    errors.push("Provided sawcut depth must be positive.");
  }
  return errors;
}

/**
 * Calculates Westergaard thick-plate equivalent shear radius b0.
 * In Westergaard thin plate theory, if contact radius a < 1.724 * h,
 * transverse shear stresses cause localized redistribution.
 */
export function calculateWestergaardB0(aMm: number, hMm: number): number {
  if (aMm < 1.724 * hMm) {
    return Math.sqrt(1.6 * Math.pow(aMm, 2) + Math.pow(hMm, 2)) - 0.675 * hMm;
  }
  return aMm;
}

/**
 * Pure calculation engine for unreinforced concrete slabs on ground.
 */
export function calculateUnreinforcedSlabOnGround(
  input: UnreinforcedSlabInput,
): UnreinforcedSlabResults {
  const validationErrors = validateUnreinforcedSlabInput(input);
  if (validationErrors.length > 0) {
    throw new Error(`Invalid unreinforced slab input: ${validationErrors.join("; ")}`);
  }

  const h = input.slabThicknessMm;
  const fc = input.concreteStrengthMpa;
  const k_MpaPerM = input.subgradeModulusMpaPerM;
  // Convert k to N/mm³ (1 MPa/m = 10^6 N/m³ = 10^-3 N/mm³)
  const k_NPerMm3 = k_MpaPerM * 1e-3;

  const nu = input.poissonRatio ?? 0.15;
  const FS_wheel = input.safetyFactorWheel ?? 1.7;
  const FS_post = input.safetyFactorPost ?? 1.5;
  const FS_uniform = input.safetyFactorUniform ?? 1.5;
  const q_allow = input.allowableSoilBearingKpa ?? 150;
  const jointCondition = input.jointCondition ?? "unreinforced-sawcut";
  const epsilon_sh = input.shrinkageStrain ?? 0.0005;
  const C_subgrade = input.subgradeRestraintFactor ?? 0.65;

  // 1. Elastic Foundation and Concrete Material Parameters
  // ACI 318 / CSA A23.3: Ec = 4700 * sqrt(f'c) (MPa)
  const Ec = 4700 * Math.sqrt(fc);
  // Modulus of rupture fr = 0.62 * sqrt(f'c) (MPa) per ACI 318-19 §19.2.3.1 / ACI 360R-06 §5.2
  const fr = 0.62 * Math.sqrt(fc);

  // Slab flexural rigidity D = Ec * h^3 / [12 * (1 - nu^2)] (N*mm)
  const D = (Ec * Math.pow(h, 3)) / (12 * (1 - Math.pow(nu, 2)));

  // Radius of relative stiffness ell = (D / k)^(1/4) (mm)
  const ell = Math.pow(D / k_NPerMm3, 0.25);

  // Characteristic foundation parameter lambda = 1 / (sqrt(2) * ell) (mm^-1)
  const lambda = 1 / (Math.SQRT2 * ell);

  // 2. Allowable Flexural Tensile Stresses (Plain Concrete)
  const allowableWheelTensileStressMpa = fr / FS_wheel;
  const allowablePostTensileStressMpa = fr / FS_post;
  const allowableUniformTensileStressMpa = fr / FS_uniform;

  // 3. Wheel Load Analysis (Westergaard Theory)
  const P_wheel_N = input.wheelLoadKn * 1000;
  const wheelFootprintArea = input.wheelContactWidthMm * input.wheelContactLengthMm;
  const wheelEquivalentRadiusA = Math.sqrt(wheelFootprintArea / Math.PI);
  const wheelWestergaardB0 = calculateWestergaardB0(wheelEquivalentRadiusA, h);

  // Interior load stress (Westergaard):
  // sigma_i = [3 * (1 + nu) * P / (2 * pi * h^2)] * [ln(2 * ell / b0) + 0.6159]
  let wheelStressInteriorMpa = 0;
  if (P_wheel_N > 0) {
    const factorI = (3 * (1 + nu) * P_wheel_N) / (2 * Math.PI * Math.pow(h, 2));
    wheelStressInteriorMpa = factorI * (Math.log((2 * ell) / wheelWestergaardB0) + 0.6159);
  }

  // Free edge load stress (Westergaard edge formula):
  // sigma_e,free = [3 * (1 + nu) * P / (pi * (3 + nu) * h^2)] * [ln(Ec*h^3 / (100*k*a^4)) + 1.84 - 4nu/3 + (1-nu)/2 + 1.18*(1+2nu)*(a/ell)]
  let wheelStressEdgeFreeMpa = 0;
  if (P_wheel_N > 0) {
    const factorE = (3 * (1 + nu) * P_wheel_N) / (Math.PI * (3 + nu) * Math.pow(h, 2));
    const termLog = Math.log((Ec * Math.pow(h, 3)) / (100 * k_NPerMm3 * Math.pow(wheelEquivalentRadiusA, 4)));
    const termMisc = 1.84 - (4 * nu) / 3 + (1 - nu) / 2 + 1.18 * (1 + 2 * nu) * (wheelEquivalentRadiusA / ell);
    wheelStressEdgeFreeMpa = factorE * (termLog + termMisc);
  }

  // Joint load transfer efficiency eta:
  // For unreinforced sawcut joints without dowels, load transfer relies purely on aggregate interlock.
  // In unreinforced slabs, aggregate interlock typically provides 10% to 15% transfer if joint opening is tight (<= 0.9 mm).
  // If isolation/free edge, eta = 0. If doweled, eta = 0.25.
  const expectedJointOpeningMm =
    C_subgrade * Math.max(input.jointSpacingLengthM, input.jointSpacingWidthM) * 1000 * epsilon_sh;
  const aggregateInterlockRetained = expectedJointOpeningMm <= 0.9;

  let jointLoadTransferEfficiency = 0;
  if (jointCondition === "doweled") {
    jointLoadTransferEfficiency = 0.25;
  } else if (jointCondition === "unreinforced-sawcut") {
    if (aggregateInterlockRetained) {
      // Linear degradation of aggregate interlock from 0.15 at tight joint to 0 at 0.9 mm opening
      jointLoadTransferEfficiency = Math.max(0, 0.15 * (1 - expectedJointOpeningMm / 0.9));
    } else {
      jointLoadTransferEfficiency = 0;
    }
  } else {
    jointLoadTransferEfficiency = 0;
  }

  const wheelStressEdgeJointMpa = wheelStressEdgeFreeMpa * (1 - jointLoadTransferEfficiency);

  // Corner load stress (Westergaard corner formula):
  // sigma_c = [3 * P / h^2] * [1 - ((a * sqrt(2)) / ell)^0.6]
  let wheelStressCornerMpa = 0;
  if (P_wheel_N > 0) {
    const termCorner = Math.pow((wheelEquivalentRadiusA * Math.SQRT2) / ell, 0.6);
    wheelStressCornerMpa = ((3 * P_wheel_N) / Math.pow(h, 2)) * Math.max(0, 1 - termCorner);
  }

  // Subgrade deflection under concentrated load: w_i = P / (8 * k * ell^2)
  const wheelSubgradeDeflectionMm = P_wheel_N > 0 ? P_wheel_N / (8 * k_NPerMm3 * Math.pow(ell, 2)) : 0;
  // Maximum soil contact pressure: q_soil = k * w_i = P / (8 * ell^2) in MPa -> kPa
  const wheelSubgradeSoilPressureKpa =
    P_wheel_N > 0 ? (P_wheel_N / (8 * Math.pow(ell, 2))) * 1000 : 0;

  // 4. Concentrated Post / Rack Column Loading
  const P_post_N = input.postLoadKn * 1000;
  const postBasePlateArea = input.basePlateWidthMm * input.basePlateLengthMm;
  const postEquivalentRadiusA = Math.sqrt(postBasePlateArea / Math.PI);
  const postWestergaardB0 = calculateWestergaardB0(postEquivalentRadiusA, h);

  let postFlexuralStressMpa = 0;
  if (P_post_N > 0) {
    const factorPost = (3 * (1 + nu) * P_post_N) / (2 * Math.PI * Math.pow(h, 2));
    postFlexuralStressMpa = factorPost * (Math.log((2 * ell) / postWestergaardB0) + 0.6159);
  }

  // Two-Way Punching Shear for Plain Concrete (ACI 318-19 §14.5.3 / ACI 360R-06 §5.4):
  // For plain concrete, effective depth d is the full slab thickness h (or h - cover/wear layer).
  // Critical section is located at h/2 from perimeter of base plate.
  const d_shear = h;
  const punchingCriticalPerimeterB0Mm =
    2 * (input.basePlateWidthMm + d_shear) + 2 * (input.basePlateLengthMm + d_shear);
  const punchingShearStressMpa =
    P_post_N > 0 && punchingCriticalPerimeterB0Mm > 0 ? P_post_N / (punchingCriticalPerimeterB0Mm * d_shear) : 0;

  // Plain concrete two-way shear capacity per ACI 318-19 §14.5.3.1:
  // Vc = (4/3) * lambda_c * sqrt(f'c) in psi -> 0.11 * sqrt(f'c) in MPa (nominal)
  // For allowable stress design (ASD) per ACI 360R-06, allowable shear stress v_allow = 0.11 * sqrt(f'c)
  // (with typical plain concrete safety factor embedded)
  const plainConcretePunchingCapacityMpa = 0.11 * Math.sqrt(fc);

  // 5. Continuous Aisle Storage Uniform Loading (Hetenyi Elastic Foundation)
  // Peak negative bending moment at center of aisle of width W_aisle between two loaded storage bays:
  // M_aisle = [q / (2 * lambda^2)] * exp(-lambda * W / 2) * sin(lambda * W / 2)
  // q in N/mm² (1 kPa = 10^-3 N/mm²), lambda in mm^-1 -> M_unit in N*mm/mm
  const q_NPerMm2 = input.uniformAisleLoadKpa * 1e-3;
  const W_half = (input.aisleWidthMm * lambda) / 2;
  const expTerm = Math.exp(-W_half);
  const sinTerm = Math.sin(W_half);
  const M_unit_Nmm_per_mm =
    lambda > 0 ? Math.abs((q_NPerMm2 / (2 * Math.pow(lambda, 2))) * expTerm * sinTerm) : 0;
  // Convert N*mm/mm to kN*m/m (1 N*mm/mm = 10^-3 kN*m/m):
  const peakAisleNegativeMomentKnMPerM = M_unit_Nmm_per_mm * 1e-3;

  // Bending stress in slab under uniform aisle moment: sigma_aisle = 6 * M_unit / h^2
  // M_unit in N*mm/mm, h in mm -> sigma in MPa (N/mm²)
  const aisleFlexuralStressMpa = (6 * M_unit_Nmm_per_mm) / Math.pow(h, 2);

  // Critical aisle width producing maximum negative bending moment: W_crit = pi / (sqrt(2) * lambda) = pi * ell
  const criticalAisleWidthMm = Math.PI * ell;

  // 6. Contraction Joint and Drying Shrinkage Evaluation (ACI 360R-06 §5.2)
  // Max recommended joint spacing: 24 * h to 36 * h, with practical ceiling of 4.5 m (15 ft)
  // For unreinforced slabs, ACI 360R-06 recommends 30 * h up to 4.5 m (4500 mm).
  const maxRecommendedJointSpacingM = Math.min((30 * h) / 1000, 4.5);
  const providedJointSpacingMaxM = Math.max(input.jointSpacingLengthM, input.jointSpacingWidthM);
  const providedJointSpacingMinM = Math.min(input.jointSpacingLengthM, input.jointSpacingWidthM);

  // Panel aspect ratio L / W (must be <= 1.25 recommended, max 1.50):
  const panelAspectRatio =
    providedJointSpacingMinM > 0 ? providedJointSpacingMaxM / providedJointSpacingMinM : 1.0;

  // Minimum sawcut depth: >= h / 4 (or min 25-30 mm) per ACI 360R-06 §5.2.1
  const minimumRecommendedSawcutDepthMm = Math.max(h / 4, 30);

  // 7. Limit State Checks Compilation
  const checks: LimitStateCheck[] = [];

  // Check 1: Wheel Interior Flexural Stress
  const utilWheelInterior =
    allowableWheelTensileStressMpa > 0 ? wheelStressInteriorMpa / allowableWheelTensileStressMpa : 0;
  checks.push({
    name: "Wheel Load — Interior Flexure",
    governingClause: "ACI 360R-06 §5.2 / Westergaard Interior Form.",
    demand: Number(wheelStressInteriorMpa.toFixed(3)),
    capacity: Number(allowableWheelTensileStressMpa.toFixed(3)),
    unit: "MPa",
    utilization: Number(utilWheelInterior.toFixed(3)),
    status: utilWheelInterior <= 1.0 ? "PASS" : "FAIL",
    description: `Bottom surface tensile stress under interior wheel load compared to allowable rupture stress (FS = ${FS_wheel}).`,
  });

  // Check 2: Wheel Edge Flexural Stress (Jointed or Free)
  const utilWheelEdge =
    allowableWheelTensileStressMpa > 0 ? wheelStressEdgeJointMpa / allowableWheelTensileStressMpa : 0;
  checks.push({
    name: "Wheel Load — Jointed / Edge Flexure",
    governingClause: "ACI 360R-06 §5.3 / Westergaard Edge Form.",
    demand: Number(wheelStressEdgeJointMpa.toFixed(3)),
    capacity: Number(allowableWheelTensileStressMpa.toFixed(3)),
    unit: "MPa",
    utilization: Number(utilWheelEdge.toFixed(3)),
    status: utilWheelEdge <= 1.0 ? "PASS" : "FAIL",
    description: `Edge flexural tensile stress with ${Math.round(jointLoadTransferEfficiency * 100)}% load transfer compared to allowable rupture stress.`,
  });

  // Check 3: Wheel Corner Flexural Stress
  const utilWheelCorner =
    allowableWheelTensileStressMpa > 0 ? wheelStressCornerMpa / allowableWheelTensileStressMpa : 0;
  checks.push({
    name: "Wheel Load — Corner Flexure",
    governingClause: "ACI 360R-06 §5.3 / Westergaard Corner Form.",
    demand: Number(wheelStressCornerMpa.toFixed(3)),
    capacity: Number(allowableWheelTensileStressMpa.toFixed(3)),
    unit: "MPa",
    utilization: Number(utilWheelCorner.toFixed(3)),
    status: utilWheelCorner <= 1.0 ? "PASS" : "FAIL",
    description: `Top surface corner tensile cracking stress under wheel contact compared to allowable rupture stress.`,
  });

  // Check 4: Rack Post Flexural Stress
  const utilPostFlexure =
    allowablePostTensileStressMpa > 0 ? postFlexuralStressMpa / allowablePostTensileStressMpa : 0;
  checks.push({
    name: "Rack Post Load — Flexural Tension",
    governingClause: "ACI 360R-06 §5.2 / Westergaard Post Form.",
    demand: Number(postFlexuralStressMpa.toFixed(3)),
    capacity: Number(allowablePostTensileStressMpa.toFixed(3)),
    unit: "MPa",
    utilization: Number(utilPostFlexure.toFixed(3)),
    status: utilPostFlexure <= 1.0 ? "PASS" : "FAIL",
    description: `Flexural tensile stress under warehouse rack post base plate compared to allowable rupture stress (FS = ${FS_post}).`,
  });

  // Check 5: Plain Concrete Two-Way Punching Shear
  const utilPunching =
    plainConcretePunchingCapacityMpa > 0 ? punchingShearStressMpa / plainConcretePunchingCapacityMpa : 0;
  checks.push({
    name: "Rack Post — Plain Concrete Punching Shear",
    governingClause: "ACI 318-19 §14.5.3 / ACI 360R-06 §5.4",
    demand: Number(punchingShearStressMpa.toFixed(3)),
    capacity: Number(plainConcretePunchingCapacityMpa.toFixed(3)),
    unit: "MPa",
    utilization: Number(utilPunching.toFixed(3)),
    status: utilPunching <= 1.0 ? "PASS" : "FAIL",
    description: `Plain concrete two-way punching shear stress on critical perimeter b0 at d/2 compared to nominal plain concrete shear capacity.`,
  });

  // Check 6: Uniform Aisle Negative Moment Flexural Stress
  const utilAisle =
    allowableUniformTensileStressMpa > 0 ? aisleFlexuralStressMpa / allowableUniformTensileStressMpa : 0;
  checks.push({
    name: "Aisle Storage — Top Surface Negative Flexure",
    governingClause: "ACI 360R-06 §5.2 / Hetenyi Elastic Foundation",
    demand: Number(aisleFlexuralStressMpa.toFixed(3)),
    capacity: Number(allowableUniformTensileStressMpa.toFixed(3)),
    unit: "MPa",
    utilization: Number(utilAisle.toFixed(3)),
    status: utilAisle <= 1.0 ? "PASS" : "FAIL",
    description: `Peak top-surface tensile stress in clear aisle between storage bays compared to allowable rupture stress (FS = ${FS_uniform}).`,
  });

  // Check 7: Subgrade Soil Bearing Pressure
  const utilSoilBearing = q_allow > 0 ? wheelSubgradeSoilPressureKpa / q_allow : 0;
  checks.push({
    name: "Subgrade Soil Contact Pressure",
    governingClause: "ACI 360R-06 §3.2 / Winkler Subgrade Formulation",
    demand: Number(wheelSubgradeSoilPressureKpa.toFixed(1)),
    capacity: Number(q_allow.toFixed(1)),
    unit: "kPa",
    utilization: Number(utilSoilBearing.toFixed(3)),
    status: utilSoilBearing <= 1.0 ? "PASS" : "FAIL",
    description: `Maximum subgrade soil bearing contact pressure directly beneath concentrated wheel load compared to allowable subgrade capacity.`,
  });

  // Check 8: Contraction Joint Spacing
  const utilJointSpacing =
    maxRecommendedJointSpacingM > 0 ? providedJointSpacingMaxM / maxRecommendedJointSpacingM : 0;
  checks.push({
    name: "Contraction Joint Spacing (30h limit)",
    governingClause: "ACI 360R-06 §5.2 / Table 5.1 (30h, max 4.5m)",
    demand: Number(providedJointSpacingMaxM.toFixed(2)),
    capacity: Number(maxRecommendedJointSpacingM.toFixed(2)),
    unit: "m",
    utilization: Number(utilJointSpacing.toFixed(3)),
    status: utilJointSpacing <= 1.0 ? "PASS" : "FAIL",
    description: `Longest panel joint spacing compared to ACI 360R-06 maximum recommended unreinforced joint spacing (30*h, capped at 4.5 m).`,
  });

  // Check 9: Panel Aspect Ratio
  const maxAspectRatio = 1.25;
  const utilAspectRatio = panelAspectRatio / maxAspectRatio;
  checks.push({
    name: "Panel Aspect Ratio (L / W <= 1.25)",
    governingClause: "ACI 360R-06 §5.2 / Aspect Ratio Recommendation",
    demand: Number(panelAspectRatio.toFixed(2)),
    capacity: Number(maxAspectRatio.toFixed(2)),
    unit: "ratio",
    utilization: Number(utilAspectRatio.toFixed(3)),
    status: panelAspectRatio <= 1.25 ? "PASS" : "FAIL",
    description: `Panel length-to-width aspect ratio. Rectangular panels exceeding 1.25 tend to form premature intermediate transverse cracks.`,
  });

  // Check 10: Contraction Joint Sawcut Depth
  const utilSawcutDepth =
    input.providedSawcutDepthMm > 0 ? minimumRecommendedSawcutDepthMm / input.providedSawcutDepthMm : 1.0;
  checks.push({
    name: "Contraction Joint Sawcut Depth (>= h/4)",
    governingClause: "ACI 360R-06 §5.2.1 / Sawcut Depth Rules",
    demand: Number(minimumRecommendedSawcutDepthMm.toFixed(1)),
    capacity: Number(input.providedSawcutDepthMm.toFixed(1)),
    unit: "mm",
    utilization: Number(utilSawcutDepth.toFixed(3)),
    status: input.providedSawcutDepthMm >= minimumRecommendedSawcutDepthMm ? "PASS" : "FAIL",
    description: `Provided contraction sawcut depth compared to ACI 360R-06 minimum recommended depth (>= h/4 or 30 mm).`,
  });

  // Check 11: Drying Shrinkage Joint Opening & Aggregate Interlock
  const maxAllowableJointOpening = 0.9; // mm
  const utilJointOpening = expectedJointOpeningMm / maxAllowableJointOpening;
  checks.push({
    name: "Aggregate Interlock Joint Opening (<= 0.9 mm)",
    governingClause: "ACI 360R-06 §6.2 / Aggregate Interlock Limit",
    demand: Number(expectedJointOpeningMm.toFixed(3)),
    capacity: Number(maxAllowableJointOpening.toFixed(3)),
    unit: "mm",
    utilization: Number(utilJointOpening.toFixed(3)),
    status: aggregateInterlockRetained ? "PASS" : "FAIL",
    description: `Estimated drying shrinkage contraction joint opening. If opening exceeds 0.9 mm (0.035 in), aggregate interlock load transfer is compromised.`,
  });

  const maxUtilizationRatio = Math.max(...checks.map((c) => c.utilization));
  const overallStatus: "PASS" | "FAIL" = checks.every((c) => c.status === "PASS") ? "PASS" : "FAIL";

  const recommendations: string[] = [];
  if (utilJointSpacing > 1.0) {
    recommendations.push(
      `Reduce joint spacing to <= ${maxRecommendedJointSpacingM.toFixed(1)} m (30*h) to prevent mid-panel random drying shrinkage cracking without reinforcement.`,
    );
  }
  if (panelAspectRatio > 1.25) {
    recommendations.push(
      `Adjust joint grid layout closer to square panels (L/W <= 1.25). Current aspect ratio (${panelAspectRatio.toFixed(2)}) increases corner and edge cracking risk.`,
    );
  }
  if (input.providedSawcutDepthMm < minimumRecommendedSawcutDepthMm) {
    recommendations.push(
      `Increase sawcut depth to >= ${minimumRecommendedSawcutDepthMm.toFixed(0)} mm (h/4) within 4 to 12 hours of placement to reliably induce crack initiation at the cut.`,
    );
  }
  if (!aggregateInterlockRetained) {
    recommendations.push(
      `Estimated joint opening (${expectedJointOpeningMm.toFixed(2)} mm) exceeds 0.9 mm; aggregate interlock cannot be relied upon across joints. Provide smooth dowels or shorten joint spacing.`,
    );
  }
  if (utilWheelEdge > 1.0) {
    recommendations.push(
      `Wheel load flexural tension at joint edge exceeds allowable stress. Provide dowels or thicken slab edge (turn-down slab edge) at isolation joints.`,
    );
  }
  if (utilPunching > 1.0) {
    recommendations.push(
      `Rack post two-way punching shear exceeds plain concrete capacity. Increase base plate dimensions (Bp, Lp) or thicken the slab beneath rack upright columns.`,
    );
  }
  if (recommendations.length === 0) {
    recommendations.push(
      "All unreinforced slab flexural, punching shear, subgrade bearing, and contraction joint layout checks satisfy ACI 360R-06 plain concrete provisions.",
    );
  }

  return {
    elasticModulusEcMpa: Ec,
    modulusOfRuptureFrMpa: fr,
    flexuralRigidityDNmm: D,
    radiusRelativeStiffnessEllMm: ell,
    foundationParameterLambdaMmInv: lambda,
    allowableWheelTensileStressMpa,
    allowablePostTensileStressMpa,
    allowableUniformTensileStressMpa,
    wheelEquivalentRadiusAMm: wheelEquivalentRadiusA,
    wheelWestergaardRadiusB0Mm: wheelWestergaardB0,
    wheelStressInteriorMpa,
    wheelStressEdgeFreeMpa,
    wheelStressEdgeJointMpa,
    wheelStressCornerMpa,
    wheelSubgradeDeflectionMm,
    wheelSubgradeSoilPressureKpa,
    jointLoadTransferEfficiency,
    postEquivalentRadiusAMm: postEquivalentRadiusA,
    postWestergaardRadiusB0Mm: postWestergaardB0,
    postFlexuralStressMpa,
    punchingCriticalPerimeterB0Mm,
    punchingShearStressMpa,
    plainConcretePunchingCapacityMpa,
    criticalAisleWidthMm,
    peakAisleNegativeMomentKnMPerM,
    aisleFlexuralStressMpa,
    maxRecommendedJointSpacingM,
    panelAspectRatio,
    minimumRecommendedSawcutDepthMm,
    expectedJointOpeningMm,
    aggregateInterlockRetained,
    checks,
    maxUtilizationRatio,
    overallStatus,
    recommendations,
  };
}
