/**
 * Effective Concrete Stiffness for SAP — ACI 318 & CSA A23.3 Rigorous Cracking & SAP2000 Modifiers
 * Pure TypeScript calculation engine (SI units: mm, m, kN, kN·m, MPa, mm²).
 *
 * Scope:
 * - Reinforced concrete frame elements (beams, columns, walls, slabs) under flexure and axial loads.
 * - Transformed uncracked and elastic cracked section properties (c_cr, I_ut, I_cr, A_cr).
 * - Modulus of rupture and cracking moment M_cr accounting for axial precompression P.
 * - Effective moment of inertia I_e via Bischoff (ACI 318-19 §24.2.3.5 / CSA A23.3-19) and Branson equations.
 * - Prescriptive code property modification factors (ACI 318-19 Table 6.6.3.1.1(a) and CSA A23.3:19 Cl. 10.14.1.2).
 * - Exact SAP2000 / ETABS Frame Section Property Modification Factors (f11 axial, f12/f13 shear, f22 torsion J, f33 major I33, f22 minor I22, mass 1.0, weight 1.0).
 *
 * References:
 * - ACI 318-19: "Building Code Requirements for Structural Concrete", Section 6.6.3.1.1, Section 24.2.3.5.
 * - CSA A23.3:19: "Design of Concrete Structures", Clause 9.8.2.3, Clause 10.14.1.2.
 * - Computers and Structures, Inc. (CSI): "SAP2000 / ETABS Analysis Reference Manual", Section Frame Section Property Modifiers.
 * - Bischoff, P.H.: "Reevaluation of Deflection Prediction for Concrete Beams Reinforced with Steel and FRP Bars", ASCE J. Struct. Eng.
 * - Branson, D.E.: "Deformation of Concrete Structures", McGraw-Hill.
 */

export type StandardCode = "ACI-318-19" | "CSA-A23.3-19";

export type MemberType = "beam" | "column" | "wall" | "slab";

export type EffectiveInertiaMethod = "bischoff" | "branson";

export type EffectiveStiffnessPreset = "typical-beam" | "interior-column" | "transfer-girder";

export type EffectiveStiffnessInput = {
  /** Cross-section width, b (mm). Range: 100 to 3000 mm. */
  b: number;
  /** Cross-section total depth, h (mm). Range: 100 to 4000 mm. */
  h: number;
  /** Concrete compressive strength, f'c (MPa). Range: 20 to 90 MPa. */
  fc: number;
  /** Reinforcing steel yield strength, fy (MPa). Default 400 MPa. Range: 300 to 600 MPa. */
  fy?: number;
  /** Steel elastic modulus, Es (MPa). Default 200000 MPa. */
  Es?: number;
  /** Concrete density modification factor, lambda. Default 1.0 (normal density). */
  lambda?: number;

  /** Tension reinforcement area, As (mm²). Range: 50 to 50000 mm². */
  As: number;
  /** Effective depth to tension steel, d (mm). Range: 0.5*h to h - 20 mm. */
  d: number;
  /** Compression reinforcement area, As' (mm²). Default 0 mm². */
  AsPrime?: number;
  /** Depth to compression steel, d' (mm). Default 60 mm. Range: 20 to 0.5*h mm. */
  dPrime?: number;

  /** Member structural role in model. Default "beam". */
  memberType?: MemberType;
  /** Governed design standard. Default "ACI-318-19". */
  standard?: StandardCode;
  /** Effective inertia calculation formulation. Default "bischoff". */
  method?: EffectiveInertiaMethod;

  /** Applied service bending moment, Ma (kN·m). Positive bending. >= 0. */
  Ma: number;
  /** Applied axial force, P (kN). Positive = compression, negative = tension. */
  P?: number;
};

export type CheckItem = {
  name: string;
  demand: number;
  capacity: number;
  ratio: number;
  units: string;
  status: "PASS" | "WARN" | "FAIL";
  note: string;
};

export type SapPropertyModifiers = {
  /** Cross-section axial area modifier (f11 / Area). Typically 1.0 for frame analysis or A_cr/A_g. */
  f11_axial: number;
  /** Shear area in local 2 direction modifier (f12 / A2). Default 1.0. */
  f12_shear2: number;
  /** Shear area in local 3 direction modifier (f13 / A3). Default 1.0. */
  f13_shear3: number;
  /** Torsional constant modifier (f22 / J). 0.20 per ACI 318 §6.6.4.4.1 cracked torsion. */
  f22_torsion_J: number;
  /** Moment of inertia about local 3 axis (major bending) modifier (f33 / I33). I_e / I_g. */
  f33_inertia_I33: number;
  /** Moment of inertia about local 2 axis (minor bending) modifier (f22 / I22). */
  f22_inertia_I22: number;
  /** Mass modifier. Strictly 1.0 to preserve seismic and dynamic mass. */
  massModifier: number;
  /** Weight modifier. Strictly 1.0 to preserve gravity dead loads. */
  weightModifier: number;
};

export type EffectiveStiffnessOutput = {
  // --- Material & Elastic Parameters ---
  fc: number;
  fy: number;
  Ec: number; // MPa
  Es: number; // MPa
  modularRatio_n: number;
  fr: number; // MPa

  // --- Gross Uncracked Properties ---
  Ag: number; // mm²
  Ig: number; // mm⁴
  yt: number; // mm
  Sg: number; // mm³
  radiusGyration_rg: number; // mm

  // --- Cracking & Axial Mechanics ---
  axialForce_P: number; // kN
  axialStress_sigmaP: number; // MPa (positive compression)
  effectiveRuptureStress: number; // MPa
  Mcr: number; // kN·m
  isCracked: boolean;

  // --- Transformed Uncracked Properties ---
  Aut: number; // mm²
  y_ut: number; // mm from top
  Iut: number; // mm⁴

  // --- Elastic Cracked Section Properties ---
  crackedNeutralAxis_c: number; // mm from top compression fiber
  crackedDepthRatio_k: number; // c / d
  Acr: number; // mm²
  Icr: number; // mm⁴
  crackedSectionModulus_Scr: number; // mm³ = Icr / (d - c)

  // --- Effective Moment of Inertia ---
  Ma: number; // kN·m
  effectiveInertiaMethod: EffectiveInertiaMethod;
  Ie_branson: number; // mm⁴
  Ie_bischoff: number; // mm⁴
  Ie_governing: number; // mm⁴
  effectiveStiffnessRatio_Ie_over_Ig: number; // Ie / Ig

  // --- Code Prescriptive Factors ---
  codePrescriptiveRatio: number; // e.g. 0.35 beam, 0.70 column
  prescriptiveCodeNote: string;

  // --- Service Stress & Strain State ---
  serviceConcreteStress: number; // MPa
  allowableConcreteStress: number; // MPa (0.45 f'c)
  serviceSteelStress: number; // MPa
  allowableSteelStress: number; // MPa (0.60 fy)
  serviceCurvature: number; // 1/m = Ma / (Ec * Ie)
  crackingCurvature: number; // 1/m = Mcr / (Ec * Ig)

  // --- SAP2000 Property Modifiers ---
  sapModifiers: SapPropertyModifiers;

  // --- Overall Status & Verification Checks ---
  checks: CheckItem[];
  overallStatus: "PASS" | "WARN" | "FAIL";
  maxUtilizationRatio: number;
};

export const EFFECTIVE_STIFFNESS_PRESETS: Record<EffectiveStiffnessPreset, EffectiveStiffnessInput> = {
  "typical-beam": {
    b: 350,
    h: 600,
    fc: 30,
    fy: 400,
    Es: 200000,
    lambda: 1.0,
    As: 1500, // 3-25M
    d: 540,
    AsPrime: 400, // 2-15M
    dPrime: 60,
    memberType: "beam",
    standard: "ACI-318-19",
    method: "bischoff",
    Ma: 150,
    P: 0,
  },
  "interior-column": {
    b: 500,
    h: 500,
    fc: 35,
    fy: 400,
    Es: 200000,
    lambda: 1.0,
    As: 1600, // 4-25M tension side
    d: 440,
    AsPrime: 1600, // 4-25M compression side
    dPrime: 60,
    memberType: "column",
    standard: "ACI-318-19",
    method: "bischoff",
    Ma: 120,
    P: 1500, // 1500 kN compression
  },
  "transfer-girder": {
    b: 600,
    h: 1000,
    fc: 40,
    fy: 400,
    Es: 200000,
    lambda: 1.0,
    As: 4000, // heavy flexural steel
    d: 910,
    AsPrime: 1200,
    dPrime: 90,
    memberType: "beam",
    standard: "ACI-318-19",
    method: "bischoff",
    Ma: 700,
    P: 0,
  },
};

export function validateEffectiveStiffnessInput(input: EffectiveStiffnessInput): void {
  if (typeof input.b !== "number" || isNaN(input.b) || input.b < 100 || input.b > 3000) {
    throw new Error(`Section width b must be between 100 and 3000 mm. Provided: ${input.b}`);
  }
  if (typeof input.h !== "number" || isNaN(input.h) || input.h < 100 || input.h > 4000) {
    throw new Error(`Section total depth h must be between 100 and 4000 mm. Provided: ${input.h}`);
  }
  if (typeof input.fc !== "number" || isNaN(input.fc) || input.fc < 20 || input.fc > 90) {
    throw new Error(`Concrete strength f'c must be between 20 and 90 MPa. Provided: ${input.fc}`);
  }
  const fy = input.fy ?? 400;
  if (typeof fy !== "number" || isNaN(fy) || fy < 300 || fy > 600) {
    throw new Error(`Steel yield strength fy must be between 300 and 600 MPa. Provided: ${fy}`);
  }
  const Es = input.Es ?? 200000;
  if (typeof Es !== "number" || isNaN(Es) || Es < 180000 || Es > 220000) {
    throw new Error(`Steel elastic modulus Es must be between 180000 and 220000 MPa. Provided: ${Es}`);
  }
  const lambda = input.lambda ?? 1.0;
  if (typeof lambda !== "number" || isNaN(lambda) || lambda < 0.70 || lambda > 1.0) {
    throw new Error(`Density factor lambda must be between 0.70 and 1.0. Provided: ${lambda}`);
  }
  if (typeof input.As !== "number" || isNaN(input.As) || input.As < 50 || input.As > 50000) {
    throw new Error(`Tension reinforcement As must be between 50 and 50000 mm². Provided: ${input.As}`);
  }
  if (typeof input.d !== "number" || isNaN(input.d) || input.d < 0.4 * input.h || input.d > input.h - 15) {
    throw new Error(`Effective depth d must be between 0.4*h and h - 15 mm. Provided: ${input.d}`);
  }
  const AsPrime = input.AsPrime ?? 0;
  if (typeof AsPrime !== "number" || isNaN(AsPrime) || AsPrime < 0 || AsPrime > 50000) {
    throw new Error(`Compression steel As' must be non-negative and <= 50000 mm². Provided: ${AsPrime}`);
  }
  const dPrime = input.dPrime ?? 60;
  if (typeof dPrime !== "number" || isNaN(dPrime) || dPrime < 15 || dPrime > 0.5 * input.h) {
    throw new Error(`Depth to compression steel d' must be between 15 and 0.5*h mm. Provided: ${dPrime}`);
  }
  if (typeof input.Ma !== "number" || isNaN(input.Ma) || input.Ma < 0) {
    throw new Error(`Applied service moment Ma must be non-negative. Provided: ${input.Ma}`);
  }
  const P = input.P ?? 0;
  if (typeof P !== "number" || isNaN(P) || P < -5000 || P > 50000) {
    throw new Error(`Axial load P must be between -5000 kN and 50000 kN. Provided: ${P}`);
  }
}

export function calculateEffectiveStiffness(input: EffectiveStiffnessInput): EffectiveStiffnessOutput {
  validateEffectiveStiffnessInput(input);

  const { b, h, fc, As, d, Ma } = input;
  const fy = input.fy ?? 400;
  const Es = input.Es ?? 200000;
  const lambda = input.lambda ?? 1.0;
  const AsPrime = input.AsPrime ?? 0;
  const dPrime = input.dPrime ?? 60;
  const memberType = input.memberType ?? "beam";
  const standard = input.standard ?? "ACI-318-19";
  const method = input.method ?? "bischoff";
  const P = input.P ?? 0; // kN, positive compression

  // 1. Concrete Elastic Properties
  // ACI 318: Ec = 4700 * sqrt(f'c) (MPa)
  // CSA A23.3: Ec = 4500 * sqrt(f'c) (MPa)
  const Ec = standard === "CSA-A23.3-19" ? 4500 * Math.sqrt(fc) : 4700 * Math.sqrt(fc);
  const modularRatio_n = Es / Ec;

  // Modulus of rupture
  // ACI 318: fr = 0.62 * lambda * sqrt(f'c) (MPa)
  // CSA A23.3: fr = 0.60 * lambda * sqrt(f'c) (MPa)
  const fr = (standard === "CSA-A23.3-19" ? 0.60 : 0.62) * lambda * Math.sqrt(fc);

  // 2. Gross Uncracked Properties
  const Ag = b * h; // mm²
  const Ig = (b * Math.pow(h, 3)) / 12; // mm⁴
  const yt = h / 2; // mm
  const Sg = (b * Math.pow(h, 2)) / 6; // mm³
  const radiusGyration_rg = h / Math.sqrt(12); // mm

  // 3. Cracking Moment under Axial Load
  // Axial stress (compression positive)
  const axialStress_sigmaP = (P * 1e3) / Ag; // MPa
  // Effective rupture capacity accounting for precompression
  const effectiveRuptureStress = fr + axialStress_sigmaP; // MPa
  // Cracking moment in kN·m: Mcr = (fr + sigmaP) * Ig / (yt * 1e6)
  const Mcr = effectiveRuptureStress > 0 ? (effectiveRuptureStress * Ig) / (yt * 1e6) : 0;
  const isCracked = Ma > Mcr;

  // 4. Transformed Uncracked Properties
  const nPrime = modularRatio_n - 1;
  const Aut = Ag + nPrime * As + nPrime * AsPrime;
  const y_ut = (Ag * yt + nPrime * As * d + nPrime * AsPrime * dPrime) / Aut;
  const Iut =
    Ig +
    Ag * Math.pow(y_ut - yt, 2) +
    nPrime * As * Math.pow(d - y_ut, 2) +
    nPrime * AsPrime * Math.pow(y_ut - dPrime, 2);

  // 5. Elastic Cracked Section Properties (c_cr = k*d)
  // Equilibrium of first moments about cracked neutral axis:
  // (b * c^2) / 2 + (n - 1) * AsPrime * (c - dPrime) = n * As * (d - c)
  // (b/2)*c^2 + [(n-1)*AsPrime + n*As]*c - [(n-1)*AsPrime*dPrime + n*As*d] = 0
  const quad_a = b / 2;
  const quad_b = nPrime * AsPrime + modularRatio_n * As;
  const quad_c = -(nPrime * AsPrime * dPrime + modularRatio_n * As * d);

  const discriminant = Math.pow(quad_b, 2) - 4 * quad_a * quad_c;
  const crackedNeutralAxis_c = (-quad_b + Math.sqrt(discriminant)) / (2 * quad_a);
  const crackedDepthRatio_k = crackedNeutralAxis_c / d;

  // Cracked moment of inertia:
  // Icr = (b * c^3)/3 + (n - 1)*AsPrime*(c - dPrime)^2 + n*As*(d - c)^2
  const Icr =
    (b * Math.pow(crackedNeutralAxis_c, 3)) / 3 +
    nPrime * AsPrime * Math.pow(crackedNeutralAxis_c - dPrime, 2) +
    modularRatio_n * As * Math.pow(d - crackedNeutralAxis_c, 2);

  const Acr = b * crackedNeutralAxis_c + nPrime * AsPrime + modularRatio_n * As;
  const crackedSectionModulus_Scr = Icr / (d - crackedNeutralAxis_c);

  // 6. Effective Moment of Inertia (Branson vs Bischoff)
  let Ie_branson = Ig;
  let Ie_bischoff = Ig;

  if (isCracked && Ma > 0) {
    const mRatio = Mcr / Ma;

    // Branson: Ie = (Mcr/Ma)^3 * Ig + [1 - (Mcr/Ma)^3] * Icr
    const mRatio3 = Math.pow(mRatio, 3);
    Ie_branson = mRatio3 * Ig + (1 - mRatio3) * Icr;
    Ie_branson = Math.min(Ig, Math.max(Icr, Ie_branson));

    // Bischoff: Ie = Icr / [1 - (1 - Icr/Ig) * (Mcr/Ma)^2]
    const mRatio2 = Math.pow(mRatio, 2);
    const denom = 1 - (1 - Icr / Ig) * mRatio2;
    if (denom > 0) {
      Ie_bischoff = Icr / denom;
      Ie_bischoff = Math.min(Ig, Math.max(Icr, Ie_bischoff));
    } else {
      Ie_bischoff = Ig;
    }
  }

  const Ie_governing = method === "branson" ? Ie_branson : Ie_bischoff;
  const effectiveStiffnessRatio_Ie_over_Ig = Ie_governing / Ig;

  // 7. Code Prescriptive Modifiers
  let codePrescriptiveRatio = 0.35;
  let prescriptiveCodeNote = "";

  if (standard === "ACI-318-19") {
    switch (memberType) {
      case "beam":
        codePrescriptiveRatio = 0.35;
        prescriptiveCodeNote = "ACI 318-19 Table 6.6.3.1.1(a): Beams I_eff = 0.35 I_g";
        break;
      case "column":
        codePrescriptiveRatio = 0.70;
        prescriptiveCodeNote = "ACI 318-19 Table 6.6.3.1.1(a): Columns I_eff = 0.70 I_g";
        break;
      case "wall":
        codePrescriptiveRatio = isCracked ? 0.35 : 0.70;
        prescriptiveCodeNote = `ACI 318-19 Table 6.6.3.1.1(a): Walls (${isCracked ? "Cracked" : "Uncracked"}) I_eff = ${codePrescriptiveRatio} I_g`;
        break;
      case "slab":
        codePrescriptiveRatio = 0.25;
        prescriptiveCodeNote = "ACI 318-19 Table 6.6.3.1.1(a): Flat plates and slabs I_eff = 0.25 I_g";
        break;
    }
  } else {
    // CSA A23.3:19
    switch (memberType) {
      case "beam":
        codePrescriptiveRatio = 0.35;
        prescriptiveCodeNote = "CSA A23.3:19 Cl. 10.14.1.2: Beams I_eff = 0.35 I_g";
        break;
      case "column": {
        // alpha_c = 0.5 + 0.6 * (Pf / (f'c * Ag)) <= 0.85
        const axialRatio = (P * 1e3) / (fc * Ag);
        const alpha_c = Math.min(0.85, Math.max(0.50, 0.50 + 0.60 * Math.max(0, axialRatio)));
        codePrescriptiveRatio = Number(alpha_c.toFixed(3));
        prescriptiveCodeNote = `CSA A23.3:19 Cl. 10.14.1.2: Columns alpha_c = ${codePrescriptiveRatio} (axial ratio ${(axialRatio * 100).toFixed(1)}%)`;
        break;
      }
      case "wall":
        codePrescriptiveRatio = isCracked ? 0.35 : 0.70;
        prescriptiveCodeNote = `CSA A23.3:19 Cl. 10.14.1.2: Walls (${isCracked ? "Cracked" : "Uncracked"}) I_eff = ${codePrescriptiveRatio} I_g`;
        break;
      case "slab":
        codePrescriptiveRatio = 0.20;
        prescriptiveCodeNote = "CSA A23.3:19 Cl. 9.8.2.3: Slabs I_eff = 0.20 I_g";
        break;
    }
  }

  // 8. Service Stresses and Curvatures
  // Service curvature phi = Ma / (Ec * Ie) (1/m)
  const serviceCurvature = Ma > 0 ? (Ma * 1e6) / (Ec * Ie_governing) * 1e3 : 0;
  const crackingCurvature = (Mcr * 1e6) / (Ec * Ig) * 1e3;

  // Stresses in section under service moment Ma:
  let serviceConcreteStress = 0;
  let serviceSteelStress = 0;
  if (isCracked && Ma > 0) {
    serviceConcreteStress = (Ma * 1e6 * crackedNeutralAxis_c) / Icr; // MPa
    serviceSteelStress = (modularRatio_n * Ma * 1e6 * (d - crackedNeutralAxis_c)) / Icr; // MPa
  } else if (Ma > 0) {
    serviceConcreteStress = (Ma * 1e6 * (h - y_ut)) / Iut;
    serviceSteelStress = (modularRatio_n * Ma * 1e6 * (d - y_ut)) / Iut;
  }
  const allowableConcreteStress = 0.45 * fc; // MPa
  const allowableSteelStress = 0.60 * fy; // MPa

  // 9. Minor Axis Inertia Estimation
  // For rectangular section, Ig_minor = (h * b^3) / 12
  const Ig_minor = (h * Math.pow(b, 3)) / 12;
  // If column or beam, minor axis ratio is typically code prescriptive or uncracked
  const I22_ratio = memberType === "column" ? codePrescriptiveRatio : isCracked ? 0.50 : 1.0;

  // 10. SAP2000 Property Modifiers Assembly
  const sapModifiers: SapPropertyModifiers = {
    f11_axial: 1.0, // Area modifier (1.0 standard frame analysis convention)
    f12_shear2: 1.0, // Shear area 2
    f13_shear3: 1.0, // Shear area 3
    f22_torsion_J: 0.20, // Cracked torsional stiffness factor per ACI 318 §6.6.4.4.1
    f33_inertia_I33: Number(effectiveStiffnessRatio_Ie_over_Ig.toFixed(4)), // Ie / Ig major bending
    f22_inertia_I22: Number(I22_ratio.toFixed(4)), // Ie / Ig minor bending
    massModifier: 1.0, // Strictly 1.0 for dynamic mass
    weightModifier: 1.0, // Strictly 1.0 for dead weight
  };

  // 11. Engineering Checks Table
  const checks: CheckItem[] = [];

  // Check 1: Minimum Flexural Reinforcement Ratio
  const rho_act = As / (b * d);
  const rho_min = (0.25 * Math.sqrt(fc)) / fy;
  const ur_rhoMin = rho_min / rho_act;
  checks.push({
    name: "Minimum Flexural Reinforcement (As,min)",
    demand: Number(rho_min.toFixed(5)),
    capacity: Number(rho_act.toFixed(5)),
    ratio: Number(ur_rhoMin.toFixed(3)),
    units: "ratio",
    status: ur_rhoMin <= 1.0 ? "PASS" : "WARN",
    note: ur_rhoMin <= 1.0 ? "Meets minimum steel ratio to prevent brittle cracking" : "Below nominal As,min threshold",
  });

  // Check 2: Maximum Flexural Reinforcement Ratio
  const rho_max = 0.025; // 2.5% practical limit
  const ur_rhoMax = rho_act / rho_max;
  checks.push({
    name: "Maximum Flexural Reinforcement (As,max)",
    demand: Number(rho_act.toFixed(5)),
    capacity: rho_max,
    ratio: Number(ur_rhoMax.toFixed(3)),
    units: "ratio",
    status: ur_rhoMax <= 1.0 ? "PASS" : "WARN",
    note: ur_rhoMax <= 1.0 ? "Within ductile reinforcement limits" : "Congested section exceeds 2.5% limit",
  });

  // Check 3: Cracking Moment Safety Margin
  const ur_cracking = Mcr > 0 ? Ma / Mcr : 1.0;
  checks.push({
    name: "Section Cracking Check (Ma / Mcr)",
    demand: Number(Ma.toFixed(1)),
    capacity: Number(Mcr.toFixed(1)),
    ratio: Number(ur_cracking.toFixed(3)),
    units: "kN·m",
    status: "PASS",
    note: isCracked ? "Section is cracked under service moment (Ma > Mcr)" : "Section remains uncracked (Ma <= Mcr)",
  });

  // Check 4: Service Concrete Compression Stress
  const ur_fc_service = serviceConcreteStress / allowableConcreteStress;
  checks.push({
    name: "Service Concrete Stress Limit (0.45 f'c)",
    demand: Number(serviceConcreteStress.toFixed(2)),
    capacity: Number(allowableConcreteStress.toFixed(2)),
    ratio: Number(ur_fc_service.toFixed(3)),
    units: "MPa",
    status: ur_fc_service <= 1.0 ? "PASS" : ur_fc_service <= 1.15 ? "WARN" : "FAIL",
    note: ur_fc_service <= 1.0 ? "Within elastic linear stress regime" : "High concrete compression stress",
  });

  // Check 5: Service Steel Tensile Stress
  const ur_fs_service = serviceSteelStress / allowableSteelStress;
  checks.push({
    name: "Service Steel Stress Limit (0.60 fy)",
    demand: Number(serviceSteelStress.toFixed(2)),
    capacity: Number(allowableSteelStress.toFixed(2)),
    ratio: Number(ur_fs_service.toFixed(3)),
    units: "MPa",
    status: ur_fs_service <= 1.0 ? "PASS" : ur_fs_service <= 1.15 ? "WARN" : "FAIL",
    note: ur_fs_service <= 1.0 ? "Within service crack-width control limit" : "High service steel tensile stress",
  });

  // Check 6: Effective Stiffness Range Bounds
  const Ie_lower_bound = Icr;
  const Ie_upper_bound = Ig;
  const isBounded = Ie_governing >= Ie_lower_bound * 0.999 && Ie_governing <= Ie_upper_bound * 1.001;
  checks.push({
    name: "Stiffness Bounding Check (Icr <= Ie <= Ig)",
    demand: Number((Ie_governing / 1e6).toFixed(1)),
    capacity: Number((Ig / 1e6).toFixed(1)),
    ratio: Number(effectiveStiffnessRatio_Ie_over_Ig.toFixed(3)),
    units: "ratio",
    status: isBounded ? "PASS" : "FAIL",
    note: `Ie = ${(Ie_governing / 1e6).toFixed(1)}×10⁶ mm⁴ (Icr = ${(Icr / 1e6).toFixed(1)}, Ig = ${(Ig / 1e6).toFixed(1)})`,
  });

  // Check 7: SAP Property Modifier Plausibility
  const isPlausibleModifier = sapModifiers.f33_inertia_I33 >= 0.10 && sapModifiers.f33_inertia_I33 <= 1.0;
  checks.push({
    name: "SAP2000 Modifier f33 Plausibility",
    demand: sapModifiers.f33_inertia_I33,
    capacity: 1.0,
    ratio: sapModifiers.f33_inertia_I33,
    units: "factor",
    status: isPlausibleModifier ? "PASS" : "WARN",
    note: `f33 = ${sapModifiers.f33_inertia_I33} suitable for SAP2000 / ETABS frame assignment`,
  });

  const maxUtilizationRatio = Math.max(
    ur_fc_service,
    ur_fs_service,
    ur_rhoMin <= 1.0 ? ur_rhoMin : 0.8,
  );

  let overallStatus: "PASS" | "WARN" | "FAIL" = "PASS";
  if (checks.some((c) => c.status === "FAIL")) {
    overallStatus = "FAIL";
  } else if (checks.some((c) => c.status === "WARN")) {
    overallStatus = "WARN";
  }

  return {
    fc,
    fy,
    Ec,
    Es,
    modularRatio_n,
    fr,
    Ag,
    Ig,
    yt,
    Sg,
    radiusGyration_rg,
    axialForce_P: P,
    axialStress_sigmaP,
    effectiveRuptureStress,
    Mcr,
    isCracked,
    Aut,
    y_ut,
    Iut,
    crackedNeutralAxis_c,
    crackedDepthRatio_k,
    Acr,
    Icr,
    crackedSectionModulus_Scr,
    Ma,
    effectiveInertiaMethod: method,
    Ie_branson,
    Ie_bischoff,
    Ie_governing,
    effectiveStiffnessRatio_Ie_over_Ig,
    codePrescriptiveRatio,
    prescriptiveCodeNote,
    serviceConcreteStress,
    allowableConcreteStress,
    serviceSteelStress,
    allowableSteelStress,
    serviceCurvature,
    crackingCurvature,
    sapModifiers,
    checks,
    overallStatus,
    maxUtilizationRatio,
  };
}
